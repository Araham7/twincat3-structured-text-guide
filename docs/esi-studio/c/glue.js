/* esi-wasm.js - same names as esi.js, but the work is done by the C parser (c/esi.c, compiled to WebAssembly).
 * This file only carries data between the page and C. Built by c/build-web.sh: do not edit. */
const ESI = (() => {
  const enc = new TextEncoder(), dec = new TextDecoder();
  let X;                                                    /* the C functions */
  const stub = new Proxy({}, { get: (_, k) => k === 'proc_exit' ? () => { throw new Error('out of memory'); } : () => 0 });
  const bin = atob(WASM), code = Uint8Array.from(bin, c => c.charCodeAt(0));
  const ready = WebAssembly.instantiate(code, { wasi_snapshot_preview1: stub }).then(r => { X = r.instance.exports; X._initialize?.(); });
  const mem = () => new Uint8Array(X.memory.buffer);        /* memory can grow: ask every time */
  const room = n => { const p = X.w_alloc(n) >>> 0; if (!p) throw new Error('out of memory: open fewer files at once'); return p; };   /* >>> 0: addresses above 2 GB */
  const put = b => { const p = room(b.length || 1); mem().set(b, p); return p; };
  const str = s => put(enc.encode(String(s ?? '') + '\0'));
  const ints = L => { const p = room(L.length * 4 || 4); new Int32Array(X.memory.buffer, p, L.length).set(L); return p; };
  const json = () => { const m = mem(), p = X.w_text() >>> 0; return JSON.parse(dec.decode(m.subarray(p, m.indexOf(0, p)))); };
  /* C memory is freed when the page no longer holds the object */
  const bin_ = typeof FinalizationRegistry === 'function' ? new FinalizationRegistry(h => X.w_close(h)) : null;
  const hidden = (o, v) => Object.defineProperty(o, '_c', { value: v, writable: true });
  const own = (o, h) => { bin_?.register(o, h); return o; };
  const hex = (v, n = 4) => v == null ? '?' : v.toString(16).toUpperCase().padStart(n, '0');

  async function unzip(b) {
    await ready; const p = put(b);
    try {
      if (!X.w_unzip(p, b.length)) throw new Error('not a zip file');
      const L = json().map(e => e.error ? e : { name: e.name, data: mem().slice(e.ptr, e.ptr + e.len) }); X.w_unzip_done(); return L;
    } finally { X.w_free(p); }
  }
  /* GB2312, Shift-JIS, EUC-KR ...: the browser knows these letters, C gets UTF-8 */
  function toUtf8(b) {
    const m = String.fromCharCode(...b.subarray(0, 200)).match(/encoding\s*=\s*["']([\w.:-]+)/i);
    if (!m || /^(utf|us-ascii|ascii|iso-?8859-?1$|latin-?1$|(windows-|cp)1252)/i.test(m[1])) return b;
    try { return enc.encode(new TextDecoder(m[1]).decode(b).replace(m[1], 'utf-8')); } catch { return b; }
  }
  async function open(name, src, tick) {
    await ready; const bytes = toUtf8(src); const n = str(name), p = put(bytes), h = X.w_open(n, p, bytes.length); X.w_free(n); X.w_free(p);
    X.w_file(h); const j = json();
    const f = own({ name: j.name, size: src.length, kind: j.kind, vendor: { id: j.vid, name: j.vendor }, refs: j.refs,
      warn: j.warn.map(([line, m]) => ({ line, m })), groups: j.groups.map(([type, name]) => ({ type, name })), dict: null }, h);
    hidden(f, h);
    f.devices = j.devices.map((d, k) => hidden({ file: f, ...d, hidden: !!d.hidden, old: !!d.old, slots: !!d.slots }, k));
    f.modules = j.modules.map(m => ({ file: f, ...m }));
    tick?.(1); return f;
  }
  /* every PDO holds its owner, so the C memory lives as long as any PDO is in use (the page copies objects) */
  const tag = (L, h, owner) => L.forEach((p, k) => { p.who ||= undefined; p.ex = p.ex.map(i => ({ i })); hidden(p, [h, k, owner]); });
  function device(D, files = []) {
    const fh = D.file._c, hs = ints(files.map(f => f._c)), h = X.w_device(fh, D._c, hs, files.length);
    X.w_device_json(h); const j = json();
    const d = own({ ...D, ...j, hidden: D.hidden, old: D.old, slots: undefined, file: D.file, vendor: D.file.vendor }, h);
    hidden(d, h); d.files = files.slice();                  /* keeps their C memory alive */
    tag(d.pdos, h, d);
    d.sm = j.sm.map(m => ({ ...m, def: m.size }));
    d.sets.forEach((s, k) => hidden(s, [h, k]));
    if (!j.eeprom) d.eeprom = null;
    if (j.slotInfo) {
      X.w_fits(h, hs, files.length); const fits = json();
      d.slots = j.slotInfo; delete d.slotInfo; d.slots.L.forEach((s, i) => { hidden(s, i); s.mods = fits[i].map(([f, k]) => (f < 0 ? D.file : files[f]).modules[k]); });
    }
    X.w_free(hs); return d;
  }
  /* changes the entries of d.pdos; d.added = [[name of the PDO, [entries that are not in the file]], ...] */
  function full(d, on) {
    if (!X.w_full(d._c, on ? 1 : 0)) return d; X.w_device_json(d._c); const L = json().pdos;
    d.added = []; d.pdos.forEach((p, k) => { if (on) { const n = L[k].entries.filter(e => !p.entries.some(q => q.index === e.index && q.sub === e.sub)); if (n.length) d.added.push([p.name, n]); } p.entries = L[k].entries; });
    return d;
  }
  /* on: a SEW module gets the entries that all functions need; m.added as above, m.gone = [[name of the PDO, [entries to take out]], ...] */
  function moduleIn(d, slot, nth, M, on) {
    const h = X.w_module(d._c, slot._c, nth, slot.mods.indexOf(M)); X.w_module_json(h); const m = { ...json(), mod: M };
    if (on && X.w_full_mod(d._c, h)) {
      X.w_module_json(h); const L = json().pdos, less = (a, b) => a.map((p, k) => [p.name, p.entries.filter(e => !b[k].entries.some(q => q.index === e.index && q.sub === e.sub))]).filter(p => p[1].length);
      m.added = less(L, m.pdos); m.gone = less(m.pdos, L); m.pdos = L;
    }
    const owner = own({ dev: d }, h); tag(m.pdos, h, owner); return m;
  }
  const pdosOf = (d, mods = []) => { const M = [].concat(...mods.map(m => m.pdos)); return d.pdos.filter(p => !(p.byMod && M.some(q => q.dir === p.dir && q.index === p.index))).concat(M); };
  const objects = (d, mods = []) => d.objects.concat(...mods.map(m => m.dict)).sort((a, b) => a.index - b.index);
  const start = P => new Set(P.filter(p => p.def));
  /* run a C function that reads or changes the on/off flags of a list of PDOs */
  function withList(P, on, fn) {
    const L = ints(P.flatMap(p => [p._c[0], p._c[1]])), F = put(Uint8Array.from(P, p => +on.has(p)));
    try { return fn(L, P.length, F); } finally { X.w_free(L); X.w_free(F); }
  }
  const chosen = (P, F) => { const m = mem(); return new Set(P.filter((_, i) => m[F + i])); };
  const toggle = (P, on, p) => withList(P, on, (L, n, F) => { X.w_toggle(L, n, F, P.indexOf(p)); return chosen(P, F); });
  const useSet = (P, set) => withList(P, new Set(), (L, n, F) => { X.w_use_set(set._c[0], L, n, set._c[1], F); return chosen(P, F); });
  function image(d, on, mods = []) {
    const P = pdosOf(d, mods);
    return withList(P, on, (L, n, F) => {
      X.w_image(d._c, L, n, F); const j = json();
      const img = { in: j.in, out: j.out, rows: j.rows.map(([p, e, at]) => ({ p: P[p], e: P[p].entries[e], at })), sm: d.sm.map((m, i) => ({ ...m, now: j.smNow[i] })) };
      return hidden(img, { P, on: new Set(on) });
    });
  }
  function st(d, img, o = {}) {
    return withList(img._c.P, img._c.on, (L, n, F) => {
      const box = str(o.box), net = str(o.net); X.w_st(d._c, L, n, F, box, net, o.bare ? 1 : 0); X.w_free(box); X.w_free(net); return json();
    });
  }
  const gen = (d, img, o = {}) => withList(img._c.P, img._c.on, (L, n, F) => { const box = str(o.box), net = str(o.net); X.w_gen(d._c, L, n, F, box, net, (o.settings ? 1 : 0) | (o.parts ?? 7) << 1); X.w_free(box); X.w_free(net); return json(); });
  const check = (d, on, mods = []) => withList(pdosOf(d, mods), on, (L, n, F) => { X.w_check(d._c, L, n, F); return json(); });
  const value = o => o.value;
  return { ready, open, unzip, device, full, moduleIn, pdosOf, objects, start, toggle, useSet, image, st, gen, check, value, hex };
})();
if (typeof module !== 'undefined') module.exports = ESI;
