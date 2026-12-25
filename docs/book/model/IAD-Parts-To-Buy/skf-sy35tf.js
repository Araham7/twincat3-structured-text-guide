/* SKF SY 35 TF: pillow block for a shaft of 35, 160 long, 45 wide, 93 high, middle 47.6 above the base, holes 126 apart. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, circ, H, PI, HOLE, sheet }, shop: { C, mesh, model } } = window.STModel;
const arc = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * PI / 180; return [r * Math.cos(t), 47.6 + r * Math.sin(t)]; });
const unit = mesh(m => {
  m.in(g => { const slot = x => [...circ(6, 24, x, 0)].map(([u, v]) => [u + Math.sign(u - x) * 3.5, v]); sheet(g, [[-80, -22.5], [80, -22.5], [80, 22.5], [-80, 22.5]], 0, 18, C.iron, [slot(-63), slot(63)]); }, rot(0, -H));
  m.in(g => g.slab([[-48, 17], [48, 17], ...arc(45.4, -5, 185, 36)], -13.5, 13.5, C.iron, { b: 2, b0: 2, holes: [] }));
  [1, -1].forEach(q => m.in(g => { g.turn([[36, 13.4], [35.4, 14.6], [25, 13.9]], C.iron, 60); g.turn([[33, 14.5], [24, 15]], C.seal, 48); }, move(0, 47.6, 0), rot(0, q > 0 ? 0 : PI)));
  m.in(g => { g.turn([[17.5, -17.5], [23.4, -17.5], [23.4, 25.4], [17.5, 25.4], [17.5, -17.5]], C.steel, 56); [0, 2 * PI / 3].forEach(a => g.in(k => { k.rod(3, 0, .4, C.dark, 20); k.patch(circ(1.7, 6), .5, HOLE); }, rot(2, a), move(23.2, 0, 20.5), rot(1, H))); }, move(0, 47.6, 0));
  m.in(g => { g.rod(4, 0, 4, C.zinc, 6); g.rod(2.4, 4, 9, C.zinc, 16); }, move(20, 87, 0), rot(1, .45), rot(0, -H)); for (const a of [0, PI]) m.in(g => g.text('SY 35 TF', 0, 8.8, 22.6, 6, '#dfe3e6'), rot(1, a));
});
model('skf_sy35tf', () => [{ id: 'unit', mesh: unit }]);
})();
