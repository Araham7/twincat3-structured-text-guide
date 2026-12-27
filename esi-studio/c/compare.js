/* node compare.js ../esi-viewer/esi.js ./esi files... : C and JavaScript must give the same answer */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const [lib, bin, ...paths] = process.argv.slice(2), REF = require(path.resolve(lib));
let ESI = REF;
const n = v => v == null ? null : +v, s = v => v ?? '';
const init = L => L.map(o => ({ how: o.how, when: o.when, index: n(o.index), sub: n(o.sub), idn: o.idn, data: o.data, note: o.note, src: o.src }));
const pdo = L => L.map(p => ({ dir: p.dir, index: n(p.index), slotIdx: n(p.slotIdx), name: p.name, sm: n(p.sm), fixed: n(p.fixed), must: n(p.must), byMod: n(p.byMod), over: n(p.over), def: n(p.def), who: s(p.who), ex: p.ex.map(e => n(e.i)), entries: p.entries.map(e => ({ index: n(e.index), slotIdx: n(e.slotIdx), sub: e.sub, bits: e.bits, name: e.name, type: e.type, note: e.note, pad: n(e.pad) })) }));
const val = o => ({ def: o.def, data: o.data, min: o.min, max: o.max, value: ESI.value(o) });
const obj = L => L.map(o => ({ index: o.index, name: o.name, type: o.type, bits: n(o.bits), acc: o.acc, map: o.map, ...val(o), who: s(o.who), enum: o.enum, subs: o.subs.map(q => ({ sub: q.sub, name: q.name, type: q.type, bits: n(q.bits), acc: q.acc, map: q.map, ...val(q), enum: q.enum })) }));
function result(d, mods) {
  const P = ESI.pdosOf(d, mods), on = ESI.start(P), img = ESI.image(d, on, mods), st = ESI.st(d, img), idx = set => P.map((p, i) => set.has(p) ? i : -1).filter(i => i >= 0);
  return { in: img.in, out: img.out, rows: img.rows.map(r => r.at), smNow: img.sm.map(m => m.now), code: st.code, notes: st.notes, count: st.count, toggles: P.map(p => idx(ESI.toggle(P, on, p))), sets: d.sets.map(x => idx(ESI.useSet(P, x))) };
}
const item = d => ({ type: d.type, pc: n(d.pc), rev: n(d.rev), name: d.name, group: d.group, phys: d.phys, hidden: n(d.hidden), old: n(d.old), np: d.np, slots: n(d.slots) });
function device(D, files) {
  const d = ESI.device(D, files), fitted = [];
  if (d.slots) for (const sl of d.slots.L) for (const M of sl.mods) { const m = ESI.moduleIn(d, sl, 0, M); fitted.push({ pos: m.pos, who: m.who, pdos: pdo(m.pdos), init: init(m.init), dict: obj(m.dict), result: result(d, [m]) }); }
  const sm = L => L.map(m => ({ no: n(m.no), pdo: m.pdo.map(n) }));
  return { ...item(D), url: d.url, note: d.note, serial: d.serial, ebus: n(d.ebus), groupName: d.groupName, profile: d.profile,
    sm: d.sm.map(m => ({ no: m.no, kind: m.kind, start: n(m.start), min: n(m.min), max: n(m.max), size: n(m.def), ctrl: n(m.ctrl), on: n(m.on), virt: n(m.virt) })),
    fmmu: d.fmmu, pdos: pdo(d.pdos), mailbox: d.mailbox.map(m => ({ n: m.n, a: m.a })), init: init(d.init),
    dc: d.dc.map(q => ({ name: q.name, desc: q.desc, assign: n(q.assign), t0: n(q.t0), f0: n(q.f0), s0: n(q.s0), t1: n(q.t1), f1: n(q.f1), s1: n(q.s1), sm: sm(q.sm) })),
    sets: d.sets.map(x => ({ name: x.name, def: n(x.def), sm: sm(x.sm) })), ...(d.eeprom ? { eeprom: { size: n(d.eeprom.size), config: d.eeprom.config, boot: d.eeprom.boot } } : {}),
    objects: obj(ESI.objects(d)), warn: d.warn, default: result(d, []), fitted };
}
async function dump(L) {
  ESI = L;
  const files = [];
  for (const p of paths) {
    const b = new Uint8Array(fs.readFileSync(p));
    if (/\.zip$/i.test(p)) { for (const e of await ESI.unzip(b)) if (!e.error) files.push(await ESI.open(e.name, e.data)); }
    else files.push(await ESI.open(path.basename(p), b));
  }
  return JSON.parse(JSON.stringify(files.map(f => ({ name: f.name, kind: f.kind, vid: n(f.vendor.id), vendor: f.vendor.name, warn: f.warn.map(w => [w.line, w.m]), groups: f.groups.map(g => [g.type, g.name]), refs: f.refs, modules: f.modules.map(m => ({ type: m.type, ident: n(m.ident), cls: m.cls, name: m.name })), devices: f.devices.map(d => device(d, files)) }))));
}
(async () => {
  const js = await dump(REF);
  const c = bin.endsWith('.js') ? await dump(require(path.resolve(bin))) : JSON.parse(cp.execFileSync(path.resolve(bin), ['--json', ...paths], { maxBuffer: 1 << 29 }));
  for (const f of c) for (const d of f.devices) delete d.slotInfo;
  let bad = 0, count = 0;
  (function eq(a, b, at) {
    if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) eq(a[k], b[k], at + '.' + k); return; }
    count++; if (a !== b && bad++ < 8) console.log('DIFF', at, '\n  js', JSON.stringify(a)?.slice(0, 160), '\n  c ', JSON.stringify(b)?.slice(0, 160));
  })(js, c, '$');
  const dev = c.reduce((a, f) => a + f.devices.length, 0);
  console.log(`${c.length} files, ${dev} devices, ${count} values compared, ${bad} different`); process.exit(bad ? 1 : 0);
})();
