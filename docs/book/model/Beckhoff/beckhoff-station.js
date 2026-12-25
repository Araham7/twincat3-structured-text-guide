/* A station of Beckhoff EtherCAT Terminals on one 35 mm rail: EK1100, EL6070, EL9550-0012, EL1918, EL1859, EL3072, EL5102, EL9184, EK1110. It only puts the models of this folder side by side. MIT License.
   Load it after the other files of this folder. */
(() => {
'use strict';
const { kit: { HOLE, Mesh, STEEL, move, on, rr, bk }, MODELS } = window.STModel, { EL, box, ek1100, ek1110, glow, terminal } = bk;
/* ROW = the terminals from left to right, end = with EK1110 at the right; x0 = place of the first terminal */
function station(ROW, end = true) {
  const w = 46.3 + ROW.reduce((s, k) => s + (EL[k].w || 12), 0) + (end ? 46.6 : 0), x0 = -w / 2 + 46.3, B = move(x0, -13.8, -27), parts = [], tags = [], mesh = (id, base) => { const m = new Mesh(); m.at(base); parts.push({ mesh: m, ...(id ? { id } : {}) }); return m; }, tag = (x, y, z, n) => tags.push([[x0 + x, y - 13.8, z - 27], n]);
  /* rail with slots */
  const r = mesh('', B); [1, -1].forEach(s => { box(r, -75, 175, s > 0 ? 12.5 : -17.5, s > 0 ? 17.5 : -12.5, -1, 0, STEEL); box(r, -75, 175, s > 0 ? 12.5 : -13.5, s > 0 ? 13.5 : -12.5, -7.5, -.9, STEEL); }); box(r, -75, 175, -13.4, 13.4, -7.5, -6.5, STEEL); for (let x = -65; x < 170; x += 25) r.in(g => g.patch(rr(15, 6.2, 3.1, 5), 0, HOLE), move(x, 0, -6.48));
  const A = on(B, move(-46.3, 7.8, 20.5)); parts.push(...glow(ek1100(mesh('ek1100', A), mesh('ek1100_lock', A)).map(([i, ...q]) => ['ek1100_' + i, ...q]), A)); tag(-22, 63, 60, 'ek1100');
  let x = 0; for (const k of ROW) { const o = EL[k], C = on(B, move(x, 0, 0)), m = mesh(k, C), p = o.draw ? o.draw(m) : terminal(m, o); if (o.more) { o.more(mesh(k + '_cover', C)); Object.assign(parts[parts.length - 1], { off: true, thin: 1 }); } parts.push(...glow(o.lit.map(([i, c, j]) => [k + '_' + i, c, p[j]]), C)); tag(x + (o.w || 12) / 2, 63, 60, k); x += o.w || 12; }
  if (end) { const Z = on(B, move(x, 0, 0)); parts.push(...glow(ek1110(mesh('ek1110', Z), mesh('ek1110_lock', Z)).map(([i, ...q]) => ['ek1110_' + i, ...q]), Z)); tag(x + 24, 63, 60, 'ek1110'); }
  return { x0, parts, r: 122, mid: [0, 0, 0], sun: -.6, view: [.28, .22], tags };
}
bk.station = station; MODELS.beckhoff_station = () => station(['el6070', 'el9550_0012', 'el1918', 'el1859', 'el3072', 'el5102', 'el9184']);
})();
