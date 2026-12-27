/* esi.js - reads EtherCAT device descriptions (ESI, ETG.2000) of any maker. No library, no upload: everything stays in the browser.
 * Copyright (c) 2026 Araham Abeddin. MIT License.
 *
 *   const f = await ESI.open(name, bytes)       one .xml file -> { kind, vendor, groups, devices, modules, dict, warn }
 *   const L = await ESI.unzip(bytes)            the files of a .zip
 *   const d = ESI.device(f.devices[0], files)   everything about one device: SM, PDO, DC, start list, objects, slots
 *   const p = ESI.image(d, on, mods)            the process image with the byte offsets
 *   const c = ESI.st(d, p, options)             variables for Structured Text, linked with TcLinkTo */
const ESI = (() => {
  /* ---------- XML: small, fast and forgiving ---------- */
  const ENT = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
  const unent = s => s.indexOf('&') < 0 ? s : s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => { if (e[0] !== '#') return ENT[e] || m; const c = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return c && c < 0x110000 ? String.fromCodePoint(c) : m; });
  const local = n => { const i = n.indexOf(':'); return i < 0 ? n : n.slice(i + 1); };
  const lineOf = (s, i) => { let n = 1; for (let k = s.indexOf('\n'); k >= 0 && k < i; k = s.indexOf('\n', k + 1)) n++; return n; };
  /* The end of an element that starts at i, without building it. An element with the same name may be inside. */
  function endOf(s, i, name) {
    const re = new RegExp(`<!--|<!\\[CDATA\\[|<(/?)(?:[\\w.-]+:)?${name}(?=[\\s/>])[^>]*>`, 'g'); re.lastIndex = i; let depth = 0, m;
    while ((m = re.exec(s))) {
      if (m[0] === '<!--') { const e = s.indexOf('-->', m.index); if (e < 0) return -1; re.lastIndex = e + 3; } else if (m[0] === '<![CDATA[') { const e = s.indexOf(']]>', m.index); if (e < 0) return -1; re.lastIndex = e + 3; }
      else if (m[1]) { if (--depth <= 0) return re.lastIndex; } else if (!m[0].endsWith('/>')) depth++; else if (!depth) return re.lastIndex;
    }
    return -1;
  }
  /* Nodes are { n: name, a: attributes, c: children, t: text }. big(node, parent) = true: the element is kept as a slice [from, to] and not built. */
  function xml(s, from, to, warn, big) {
    const root = { n: '#', a: {}, c: [], t: '' }, st = [root]; let i = from;
    while (i < to) {
      const cur = st[st.length - 1]; let j = s.indexOf('<', i); if (j < 0 || j >= to) j = to;
      if (j > i) cur.t += unent(s.slice(i, j)); if (j >= to) break;
      const c = s.charCodeAt(j + 1);
      if (c === 33) {   // <!
        if (s.startsWith('<!--', j)) { const e = s.indexOf('-->', j + 4); if (e < 0) { warn(j, 'comment is not closed'); break; } i = e + 3; }
        else if (s.startsWith('<![CDATA[', j)) { const e = s.indexOf(']]>', j); if (e < 0) { warn(j, 'CDATA is not closed'); break; } cur.t += s.slice(j + 9, e); i = e + 3; }
        else { const b = s.indexOf('[', j), g = s.indexOf('>', j); i = (b > 0 && b < g ? s.indexOf(']>', b) + 1 : g) + 1; if (i <= j) break; }
        continue;
      }
      if (c === 63) { const e = s.indexOf('?>', j); if (e < 0) break; i = e + 2; continue; }
      if (c === 47) {   // </
        const e = s.indexOf('>', j); if (e < 0) break; const n = local(s.slice(j + 2, e).trim()); let k = st.length - 1; while (k > 0 && st[k].n !== n) k--;
        if (!k) warn(j, `</${n}> has no opening tag`); else { if (k < st.length - 1) warn(j, `<${st[st.length - 1].n}> is not closed`); st.length = k; } i = e + 1; continue;
      }
      if (!((c > 64 && c < 91) || (c > 96 && c < 123) || c === 95 || c > 127)) { warn(j, 'a loose "<" in the text'); cur.t += '<'; i = j + 1; continue; }
      let e = s.indexOf('>', j); if (e < 0) { warn(j, 'tag is not closed'); break; }
      let tag = s.slice(j + 1, e);
      if (tag.indexOf('"') >= 0 || tag.indexOf("'") >= 0) for (let q = 0; q < 50; q++) { const o = tag.replace(/"[^"]*"|'[^']*'/g, ''); if (!/["']/.test(o)) break; const e2 = s.indexOf('>', e + 1); if (e2 < 0) break; e = e2; tag = s.slice(j + 1, e); }   // ">" inside a value
      const self = tag.endsWith('/'), sp = tag.search(/[\s/]/), raw = sp < 0 ? tag : tag.slice(0, sp), node = { n: local(raw), a: {}, c: [], t: '' };
      if (sp > 0) for (const m of tag.slice(sp).matchAll(/([^\s=/]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) node.a[local(m[1])] = unent(m[2] ?? m[3] ?? m[4]);
      let up = cur; if (st.length > 2 && cur.t && cur.t.trim()) { warn(j, `<${cur.n}> is not closed`); st.pop(); up = st[st.length - 1]; }   // ESI has no element with both text and children
      up.c.push(node); i = e + 1; if (self) continue;
      if (big && big(node, up)) { let z = endOf(s, j, node.n); if (z < 0) { warn(j, `<${node.n}> is not closed`); z = to; } node.at = [j, z]; i = z; continue; }
      st.push(node);
    }
    if (st.length > 1) warn(to, `file ends before </${st[1].n}>`);
    return root;
  }
  /* ---------- bytes to text: UTF-8, UTF-16, ISO-8859-1, whatever the file says ---------- */
  function decode(b, warn) {
    if (b[0] === 0xFF && b[1] === 0xFE || b[0] === 60 && b[1] === 0) return new TextDecoder('utf-16le').decode(b);
    if (b[0] === 0xFE && b[1] === 0xFF || b[0] === 0 && b[1] === 60) return new TextDecoder('utf-16be').decode(b);
    const head = String.fromCharCode(...b.subarray(0, 200)), m = head.match(/encoding\s*=\s*["']([\w.:-]+)/i), want = (m ? m[1] : 'utf-8').toLowerCase();
    if (!/^utf-?(8|16)$/.test(want)) try { return new TextDecoder(want).decode(b); } catch { warn(0, `unknown encoding ${want}`); }
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { warn(0, 'the file says UTF-8 but is not; read as Windows-1252'); return new TextDecoder('windows-1252').decode(b); }
  }
  /* ---------- zip ---------- */
  async function unzip(b, deep = 0) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength), out = []; let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('not a zip file');
    let p = v.getUint32(e + 16, true);
    for (let k = v.getUint16(e + 10, true); k > 0 && p + 46 <= b.length && v.getUint32(p, true) === 0x02014b50; k--) {
      const flag = v.getUint16(p + 8, true), how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true), path = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl)), name = path.split(/[\\/]/).pop(); p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
      if (!/\.(xml|esi|zip)$/i.test(name) || /__MACOSX/.test(path)) continue; if (flag & 1) { out.push({ name, error: 'locked with a password' }); continue; }
      const d = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = b.subarray(d, d + size);
      try {
        const data = how === 0 ? raw : how === 8 ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) : null;
        if (!data) out.push({ name, error: `zip method ${how} is not supported` }); else if (/\.zip$/i.test(name)) { if (deep < 3) out.push(...await unzip(data, deep + 1)); } else out.push({ name, data });
      } catch (x) { out.push({ name, error: String(x.message || x) }); }
    }
    return out;
  }
  /* ---------- helpers for the tree ---------- */
  const one = (n, k) => n && n.c.find(x => x.n === k), all = (n, k) => n ? n.c.filter(x => x.n === k) : [], path = (n, ...k) => k.reduce((a, b) => one(a, b), n), txt = n => n ? n.t.trim().replace(/\s+/g, ' ') : '', get = (n, k) => txt(one(n, k));
  const num = s => { if (s == null) return null; s = String(s).trim(); if (/^[#0]x[0-9a-f]+$/i.test(s)) return parseInt(s.slice(2), 16); if (/^-?\d+$/.test(s)) return parseInt(s, 10); if (/^[0-9a-f]+h$/i.test(s)) return parseInt(s, 16); return null; };
  const yes = s => /^(1|true)$/i.test(s || ''), hex = (v, n = 4) => v == null ? '?' : v.toString(16).toUpperCase().padStart(n, '0');
  const name = (n, k = 'Name') => { const L = all(n, k); return txt(L.find(x => x.a.LcId === '1033') || L.find(x => !x.a.LcId) || L.find(x => x.a.LcId === '9') || L[0]); };
  /* ---------- one file ---------- */
  async function open(fname, bytes, tick) {
    const f = { name: fname, size: bytes.length, kind: '', vendor: { id: null, name: '' }, groups: [], devices: [], modules: [], dict: null, refs: [], warn: [] }; let s = '';
    const warn = (i, m) => { if (f.warn.length < 60) f.warn.push({ line: s ? lineOf(s, i) : 0, m }); };
    s = decode(bytes, warn); const at = s.search(/<(?:[\w.-]+:)?EtherCAT(Info|Module|Dict)[\s>]/); if (at < 0) { f.warn.push({ line: 0, m: /EtherCATConfig/.test(s.slice(0, 4000)) ? 'this is an ENI file (configuration of a whole network), not an ESI file' : 'this is not an ESI file' }); return f; }
    const doc = xml(s, at, s.length, warn, (n, p) => (n.n === 'Device' && p.n === 'Devices') || (n.n === 'Module' && p.n === 'Modules')), R = doc.c.find(x => /^EtherCAT(Info|Module|Dict)$/.test(x.n)); f.kind = R.n;
    if (R.n === 'EtherCATDict') { f.dict = one(R, 'Dictionary'); return f; }
    const V = one(R, 'Vendor'); f.vendor = { id: num(get(V, 'Id')), name: name(V) }; if (f.vendor.id == null) f.warn.push({ line: 0, m: 'Vendor ID is missing' });
    f.refs = all(R, 'InfoReference').map(txt); const D = one(R, 'Descriptions');
    f.groups = all(one(D, 'Groups'), 'Group').map(g => ({ type: get(g, 'Type'), name: name(g) || get(g, 'Type') })); let t = Date.now(), k = 0;
    const dev = all(one(D, 'Devices'), 'Device'), mod = [...all(one(D, 'Modules'), 'Module'), ...all(one(R, 'Modules'), 'Module')], total = dev.length + mod.length;
    const pause = async () => { k++; if (tick && Date.now() - t > 40) { tick(k / total); await new Promise(r => setTimeout(r)); t = Date.now(); } };
    const gone = new Set();
    for (const n of dev) {
      if (!n.at) continue; const x = xml(s, n.at[0], n.at[1], warn).c[0], T = one(x, 'Type') || { a: {}, t: '' }, pc = num(T.a.ProductCode);
      f.devices.push({ file: f, src: () => [s, n.at], type: txt(T), pc, rev: num(T.a.RevisionNo), name: name(x) || txt(T), group: get(x, 'GroupType'), phys: x.a.Physics || '', hidden: yes(x.a.Invisible), old: false, np: x.c.filter(c => /^[RT]xPdo$/.test(c.n)).length, slots: !!one(x, 'Slots') });
      for (const h of all(x, 'HideType')) gone.add(`${num(h.a.ProductCode) ?? pc}/${num(h.a.RevisionNo)}`); await pause();
    }
    for (const n of mod) { if (!n.at) continue; const x = xml(s, n.at[0], n.at[1], warn).c[0], T = one(x, 'Type') || { a: {}, t: '' }; f.modules.push({ file: f, src: () => [s, n.at], type: txt(T), ident: num(T.a.ModuleIdent), cls: T.a.ModuleClass || '', name: name(x) || txt(T) }); await pause(); }
    for (const d of f.devices) if (gone.has(`${d.pc}/${d.rev}`)) d.old = true;
    return f;
  }
  /* ---------- PDO ---------- */
  const pdoOf = p => ({
    dir: p.n === 'RxPdo' ? 'out' : 'in', index: num(get(p, 'Index')), slotIdx: yes(one(p, 'Index')?.a.DependOnSlot), name: name(p) || `PDO ${hex(num(get(p, 'Index')))}`, sm: num(p.a.Sm), fixed: yes(p.a.Fixed), must: yes(p.a.Mandatory), byMod: yes(p.a.OverwrittenByModule), over: num(p.a.OSFac),
    ex: all(p, 'Exclude').map(e => ({ i: num(txt(e)), s: yes(e.a.DependOnSlot) })),
    entries: all(p, 'Entry').map(e => { const I = one(e, 'Index'), i = num(txt(I)); return { index: i, slotIdx: yes(I?.a.DependOnSlot), sub: num(get(e, 'SubIndex')) ?? 0, bits: num(get(e, 'BitLen')) ?? 0, name: name(e), type: get(e, 'DataType'), note: name(e, 'Comment'), pad: !i }; }),
  });
  const initOf = (box, src, shift = 0) => { const o = []; for (const p of box ? box.c : []) for (const c of all(p, 'InitCmd')) { const I = one(c, 'Index'); let i = num(txt(I)); if (i != null && yes(I?.a.DependOnSlot)) i += shift; o.push({ how: p.n, when: all(c, 'Transition').map(txt).join(' '), index: i, sub: num(get(c, 'SubIndex')), idn: get(c, 'IDN'), data: get(c, 'Data'), note: name(c, 'Comment'), src }); } return o; };
  /* ---------- object dictionary ---------- */
  function dictOf(D, shift = 0) {
    const T = new Map(), out = []; for (const t of all(one(D, 'DataTypes'), 'DataType')) T.set(get(t, 'Name'), t);
    const base = n => { const t = T.get(n); return t && !one(t, 'SubItem') && !one(t, 'ArrayInfo') ? get(t, 'BaseType') || n : n; }, en = n => all(T.get(n), 'EnumInfo').map(e => [num(get(e, 'Enum')), name(e, 'Text')]);
    const inf = I => ({ def: get(I, 'DefaultValue') || get(I, 'DefaultString') || '', data: get(I, 'DefaultData'), min: get(I, 'MinValue') || get(I, 'MinData'), max: get(I, 'MaxValue') || get(I, 'MaxData') });
    for (const o of all(one(D, 'Objects'), 'Object')) {
      const ty = get(o, 'Type'), I = one(o, 'Info'), F = one(o, 'Flags'), X = one(o, 'Index'), r = { index: (num(txt(X)) ?? 0) + (yes(X?.a.DependOnSlot) ? shift : 0), name: name(o), type: ty, bits: num(get(o, 'BitSize')), acc: get(F, 'Access'), map: get(F, 'PdoMapping'), ...inf(I), enum: en(ty), subs: [] }, names = all(I, 'SubItem'); let k = 0;
      const add = (sub, nm, type, bits, FF) => { const q = names[k++], nn = q ? name(q) : ''; r.subs.push({ sub, name: nn && !/^(elements)$/i.test(nn) ? nn : nm, type: base(type), bits, acc: get(FF, 'Access') || r.acc, map: get(FF, 'PdoMapping'), ...inf(q ? one(q, 'Info') : null), enum: en(type) }); };
      for (const u of all(T.get(ty), 'SubItem')) {
        const ut = get(u, 'Type'), A = T.get(ut), ai = one(A, 'ArrayInfo'), bits = num(get(u, 'BitSize')), i = num(get(u, 'SubIdx'));
        if (ai && i == null) { const lo = num(get(ai, 'LBound')) ?? 1, n = Math.min(num(get(ai, 'Elements')) ?? 0, 255); for (let q = 0; q < n; q++) add(lo + q, `SubIndex ${String(lo + q).padStart(3, '0')}`, get(A, 'BaseType') || ut, n ? Math.round((num(get(A, 'BitSize')) ?? bits ?? 0) / n) : 0, one(u, 'Flags')); }
        else add(i ?? k, name(u), ut, bits, one(u, 'Flags'));
      }
      r.type = base(ty); out.push(r);
    }
    return out;
  }
  /* The value of DefaultData: bytes, the low byte first. */
  function value(o) {
    if (o.def) return o.def; const h = (o.data || '').replace(/\s/g, ''); if (!h || h.length % 2 || !/^[0-9a-f]+$/i.test(h)) return o.data || ''; const b = Uint8Array.from(h.match(/../g), x => parseInt(x, 16)), t = (o.type || '').toUpperCase(), v = new DataView(b.buffer);
    if (/STRING/.test(t)) return new TextDecoder('windows-1252').decode(b).replace(/\0+$/, ''); if (t === 'REAL' && b.length === 4) return String(+v.getFloat32(0, true).toPrecision(7)); if (t === 'LREAL' && b.length === 8) return String(v.getFloat64(0, true)); if (b.length > 8) return h;
    let n = 0n; for (let i = b.length - 1; i >= 0; i--) n = n << 8n | BigInt(b[i]); if (/^(SINT|INT|DINT|LINT|INT\d+)$/.test(t)) n = BigInt.asIntN(b.length * 8, n); return String(n);
  }
  /* ---------- everything about one device ---------- */
  function device(D, files = []) {
    const warn = [], [s, a] = D.src(), x = xml(s, a[0], a[1], () => {}).c[0], T = one(x, 'Type'), I = one(x, 'Info'), M = one(x, 'Mailbox'), S = one(x, 'Slots'), tcs = [path(x, 'Info', 'VendorSpecific', 'TwinCAT'), path(x, 'VendorSpecific', 'TwinCAT')], base = p => p.split(/[\\/]/).pop().toLowerCase(), W = m => { if (!warn.includes(m)) warn.push(m); };
    const d = { ...D, node: x, vendor: D.file.vendor, url: name(x, 'URL'), note: name(x, 'Comment'), serial: T?.a.SerialNo || '', ebus: num(path(I, 'Electrical', 'EBusCurrent')?.t), warn };
    d.groupName = D.file.groups.find(g => g.type === D.group)?.name || D.group;
    d.profile = all(x, 'Profile').flatMap(p => [get(p, 'ProfileNo'), ...all(p, 'ChannelInfo').map(c => get(c, 'ProfileNo'))]).map(v => num(v)).filter(v => v != null).filter((v, i, L) => L.indexOf(v) === i);
    d.sm = all(x, 'Sm').map((m, i) => { const t = txt(m).toLowerCase(), k = num(m.a.ControlByte); return { no: i, kind: /mbox|mailbox/.test(t) ? (/in/.test(t.replace('mbox', '').replace('mailbox', '')) ? 'mbin' : 'mbout') : /output/.test(t) ? 'out' : /input/.test(t) ? 'in' : k != null ? ((k & 2 ? 'mb' : '') + (k & 4 ? 'out' : 'in')) : ['mbout', 'mbin', 'out', 'in'][i] || '', start: num(m.a.StartAddress), min: num(m.a.MinSize), max: num(m.a.MaxSize), def: num(m.a.DefaultSize), ctrl: k, on: m.a.Enable == null || !/^(0|false|#x0+)$/i.test(m.a.Enable), virt: yes(m.a.Virtual) }; });
    d.fmmu = all(x, 'Fmmu').map(txt); d.pdos = x.c.filter(c => /^[RT]xPdo$/.test(c.n)).map(pdoOf);
    for (const p of d.pdos) { p.def = p.sm != null || p.must; if (p.sm == null) p.sm = d.sm.find(m => m.kind === p.dir)?.no ?? null; else if (d.sm.length && !d.sm[p.sm]) W(`PDO ${hex(p.index)}h points to SM ${p.sm}, which does not exist`); }
    d.mailbox = M ? M.c.filter(c => /^(AoE|EoE|CoE|FoE|SoE|VoE)$/.test(c.n)).map(c => ({ n: c.n, a: c.a })) : [];
    d.init = initOf(M, 'device');
    d.dc = all(one(x, 'Dc'), 'OpMode').map(o => ({ name: get(o, 'Name'), desc: name(o, 'Desc'), assign: num(get(o, 'AssignActivate')), t0: num(get(o, 'CycleTimeSync0')), f0: num(one(o, 'CycleTimeSync0')?.a.Factor), s0: num(get(o, 'ShiftTimeSync0')), t1: num(get(o, 'CycleTimeSync1')), f1: num(one(o, 'CycleTimeSync1')?.a.Factor), s1: num(get(o, 'ShiftTimeSync1')), sm: all(o, 'Sm').map(m => ({ no: num(m.a.No), pdo: all(m, 'Pdo').map(p => num(txt(p))) })).filter(m => m.pdo.length) }));
    d.sets = tcs.flatMap(t => all(t, 'AlternativeSmMapping')).map(m => ({ name: name(m), def: yes(m.a.Default), sm: all(m, 'Sm').map(q => ({ no: num(q.a.No), pdo: all(q, 'Pdo').map(p => num(txt(p))) })) })).filter(m => m.name && m.sm.length);
    const E = one(x, 'Eeprom'); d.eeprom = E ? { size: num(get(E, 'ByteSize')), config: get(E, 'ConfigData'), boot: get(E, 'BootStrap') } : null;
    /* objects: in the file or in a separate dictionary file */
    d.dict = []; for (const p of all(x, 'Profile')) { const q = one(p, 'Dictionary'); if (q) d.dict.push(...dictOf(q)); for (const r of all(p, 'DictionaryFile').map(txt)) { const f = files.find(f => f.dict && base(f.name) === base(r)); if (f) d.dict.push(...dictOf(f.dict)); else W(`dictionary file "${base(r)}" is not loaded: the object list is not complete`); } }
    /* slots */
    if (S) {
      const pool = files.concat(files.includes(D.file) ? [] : [D.file]).filter(f => f.vendor.id === D.file.vendor.id || f === D.file).flatMap(f => f.modules); let at = 0;
      d.slots = { inc: num(S.a.SlotPdoIncrement) ?? 0, iinc: num(S.a.SlotIndexIncrement) ?? 0, max: num(S.a.MaxSlotCount), L: all(S, 'Slot').map(q => {
        const id = all(q, 'ModuleIdent').map(m => ({ i: num(txt(m)), def: yes(m.a.Default) })), cl = all(q, 'ModuleClass').map(c => get(c, 'Class')), max = num(q.a.MaxInstances) ?? 1, r = { name: name(q), min: num(q.a.MinInstances) ?? 0, max, first: at, inc: num(q.a.SlotPdoIncrement), iinc: num(q.a.SlotIndexIncrement), def: id.find(m => m.def)?.i ?? null, need: id.length, classes: cl };
        at += max; const seen = new Set(); r.mods = pool.filter(m => (id.some(q => q.i === m.ident) || cl.includes(m.cls) && m.cls) && !seen.has(m.ident) && seen.add(m.ident)); if (!r.mods.length) W(`no module found for slot "${r.name || r.first}": load the module file of ${D.file.vendor.name || 'the maker'} too`); return r; }) };
      for (const r of D.file.refs) if (r && d.slots.L.some(q => !q.mods.length) && !files.some(f => base(f.name) === base(r))) W(`the file refers to "${base(r)}", which is not loaded`);
    }
    for (const p of d.pdos) { const seen = new Set(); for (const e of p.entries) if (!e.pad) { const w = width(e.type); if (w && w !== e.bits) W(`${hex(p.index)}h "${e.name}": ${e.type} has ${w} bits, but the file says ${e.bits}`); if (seen.has(e.name)) W(`${hex(p.index)}h: the name "${e.name}" is there twice, a link by name is not clear`); seen.add(e.name); } }
    return d;
  }
  /* A module in a slot: its PDOs, moved to the place of the slot. */
  function moduleIn(d, slot, nth, M) {
    const [s, a] = M.src(), x = xml(s, a[0], a[1], () => {}).c[0], pos = slot.first + nth, pi = pos * (slot.inc ?? d.slots.inc), ii = pos * (slot.iinc ?? d.slots.iinc), who = `Module ${pos + 1} (${M.type || M.name})`;
    return { pos, who, mod: M, init: initOf(one(x, 'Mailbox'), who, ii), dict: all(x, 'Profile').flatMap(p => all(p, 'Dictionary').flatMap(q => dictOf(q, ii))).map(o => ({ ...o, who })), pdos: x.c.filter(c => /^[RT]xPdo$/.test(c.n)).map(pdoOf).map(p => { if (p.slotIdx && p.index != null) p.index += pi; p.ex = p.ex.map(e => ({ i: e.s ? e.i + pi : e.i })); for (const e of p.entries) if (e.slotIdx && e.index) e.index += ii; p.def = p.sm != null || p.must; if (p.sm == null) p.sm = d.sm.find(m => m.kind === p.dir)?.no ?? null; p.who = who; return p; }) };
  }
  /* A device PDO marked OverwrittenByModule gives way to the PDO of a fitted module with the same index. */
  const pdosOf = (d, mods = []) => { const M = [].concat(...mods.map(m => m.pdos)); return d.pdos.filter(p => !(p.byMod && M.some(q => q.dir === p.dir && q.index === p.index))).concat(M); };
  /* The objects of the device and of the fitted modules, in the order of the index. */
  const objects = (d, mods = []) => d.dict.concat(...mods.map(m => m.dict)).sort((a, b) => a.index - b.index);
  const start = P => new Set(P.filter(p => p.def));
  /* Switch a PDO on or off; PDOs that exclude each other go off. */
  function toggle(P, on, p) { const o = new Set(on); if (o.has(p)) { if (!p.must) o.delete(p); return o; } for (const q of [...o]) if (q.dir === p.dir && (p.ex.some(e => e.i === q.index) || q.ex.some(e => e.i === p.index))) o.delete(q); o.add(p); return o; }
  function useSet(P, set) { const o = new Set(); for (const m of set.sm) for (const i of m.pdo) { const p = P.find(q => q.index === i); if (p) o.add(p); } const no = new Set(set.sm.map(m => m.no)); for (const p of P) if (p.def && !no.has(p.sm)) o.add(p); return o; }
  function image(d, on, mods = []) {
    const P = pdosOf(d, mods).filter(p => on.has(p)), pos = {}, rows = []; for (const p of P) { let b = pos[p.dir + p.sm] ?? 0; for (const e of p.entries) { rows.push({ p, e, at: b }); b += e.bits; } pos[p.dir + p.sm] = b; }
    const sum = k => Object.entries(pos).filter(([q]) => q.startsWith(k)).reduce((a, [, b]) => a + Math.ceil(b / 8), 0); return { rows, in: sum('in'), out: sum('out'), sm: d.sm.map(m => ({ ...m, now: Math.ceil((pos[m.kind + m.no] || 0) / 8) })) };
  }
  /* ---------- Structured Text ---------- */
  const W1 = { BOOL: 1, BIT: 1, SINT: 8, USINT: 8, BYTE: 8, INT: 16, UINT: 16, WORD: 16, DINT: 32, UDINT: 32, DWORD: 32, REAL: 32, LINT: 64, ULINT: 64, LWORD: 64, LREAL: 64 };
  function width(t) { t = (t || '').toUpperCase().trim(); if (W1[t]) return W1[t]; const m = t.match(/^(?:BIT|BITARR|U?INT|UNSIGNED|INTEGER)(\d+)$/); return m ? +m[1] : 0; }
  function stType(t, bits) {
    t = (t || '').toUpperCase().trim(); if (t === 'BIT' || t === 'BIT1') t = 'BOOL'; const m = t.match(/^(U?)INT(8|16|32|64)$/); if (m) t = m[1] + { 8: 'SINT', 16: 'INT', 32: 'DINT', 64: 'LINT' }[m[2]];
    if (W1[t] === bits) return t; const a = t.match(/^ARRAY\s*\[\s*(\d+)\s*\.\.\s*(\d+)\s*\]\s*OF\s+(\w+)$/); if (a && W1[a[3]] * (a[2] - a[1] + 1) === bits) return `ARRAY[${a[1]}..${a[2]}] OF ${a[3]}`;
    return bits === 1 ? 'BOOL' : { 8: 'BYTE', 16: 'WORD', 32: 'DWORD', 64: 'LWORD' }[bits] || (bits && bits % 8 === 0 ? `ARRAY[0..${bits / 8 - 1}] OF BYTE` : null);
  }
  const ident = s => s.replace(/%/g, ' Percent ').normalize('NFKD').replace(/[^\w]+/g, ' ').trim().split(/[ _]+/).map(w => w && w[0].toUpperCase() + w.slice(1)).join('') || 'Entry';
  function st(d, img, o = {}) {
    const box = o.box || `Box 1 (${d.type || d.name})`, net = o.net || 'Device 1 (EtherCAT)', L = [], notes = [], used = new Set(), cnt = new Map(), all = img.rows.filter(r => !r.e.pad), safe = new Set(all.map(r => r.p).filter(p => { const any = q => p.entries.some(e => q.test(e.name)); return /fsoe/i.test(p.name) || any(/fsoe/i) || any(/crc/i) && any(/conn(ection)? ?id/i); })), R = all.filter(r => !safe.has(r.p)); for (const r of R) { const k = ident(r.e.name.split('__').pop()).toLowerCase(); cnt.set(k, (cnt.get(k) || 0) + 1); }
    const names = new Map(), q = s => s.replace(/\$/g, '$$$$').replace(/'/g, "$'"); let last = null; for (const r of R) { const k = r.p.index + '^' + r.e.name; names.set(k, (names.get(k) || 0) + 1); }
    for (const r of [...R.filter(r => r.p.dir === 'in'), ...R.filter(r => r.p.dir === 'out')]) {
      const { p, e } = r; if (p !== last) { if (last) L.push(''); L.push(`    // ${p.dir === 'in' ? 'Inputs' : 'Outputs'}: ${p.who ? p.who + ', ' : ''}${p.name} (16#${hex(p.index)})`); last = p; }
      const t = stType(e.type, e.bits), short = e.name.split('__').pop(), ch = (p.name.match(/(?:channel|ch\.?)\s*(\d+)/i) || [])[1], k = ident(short); let n = (t === 'BOOL' ? 'b' : /REAL$/.test(t || '') ? 'f' : /^ARRAY/.test(t || '') ? 'a' : 'n') + k; if (cnt.get(k.toLowerCase()) > 1) n += ch ? `_Ch${ch}` : ''; const b0 = n; for (let i = 2; used.has(n.toLowerCase()); i++) n = `${b0}_${i}`; used.add(n.toLowerCase());
      const link = `TIID^${net}^${box}^${p.who ? p.who + '^' : ''}${p.name}^${e.name.split('__').join('^')}`, why = !e.name ? 'no name in the ESI file' : !t ? `${e.type || e.bits + ' bits'} has no matching PLC type` : names.get(p.index + '^' + e.name) > 1 ? 'the name is there twice' : '', c = why ? '    // ' : '    ';
      if (why) { L.push(`${c}${hex(e.index)}:${hex(e.sub, 2)} ${e.name || ''}: ${why}, link it by hand`); notes.push(`${e.name || hex(e.index)}: ${why}`); continue; }
      const note = `${hex(e.index)}:${hex(e.sub, 2)}`; L.push(`${c}{attribute 'TcLinkTo' := '${q(link)}'}`, `${c}${n} AT %${p.dir === 'in' ? 'I' : 'Q'}* : ${t};   // ${note}`);
    }
    if (all.length > R.length) { if (R.length) L.push(''); L.push(`    // ${all.length - R.length} safety entries (FSoE) are left out: they belong to the safety controller (TwinSAFE), not to the PLC`); }
    const body = L.join('\n'); return { code: o.bare ? body : `{attribute 'qualified_only'}\nVAR_GLOBAL\n${body}\nEND_VAR\n`, notes, count: used.size - notes.length };
  }
  return { open, unzip, device, moduleIn, pdosOf, objects, start, toggle, useSet, image, st, value, hex, num, stType, xml };
})();
if (typeof module !== 'undefined') module.exports = ESI;
