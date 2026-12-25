/* ATO-LCTR-DY510 (ATO-LCTR-OA): transmitter for load cells, 0-20 mV to 4-20 mA or 0-10 V, supply 18-30 V DC. Own model, written in code after the dimension drawing in the manual. No CAD data and no logo of the maker. Load it after viewer.js. MIT License.
   Overall 83 x 40, housing 57 long, slots 72 apart. Height 25 from the data of the shops, it is not in the manual; ears, slots and terminals measured on the pictures of the manual.
   X = long side, Y = across, Z = up; Z = 0 is the plate below. Left (-X): load cell S-, S+, E+, E-. Right (+X): I, P-, V, P-, P+. Model: 'ato_dy510' */
(() => {
'use strict';
const { DSCR, GOLD, H, HOLE, Mesh, PI, circ, mat, move, on, pan, rot, rr, sheet, at2 } = window.STModel.kit;
const BLUE = mat('#1f95bf', .55, .42), BLUE2 = mat('#1b86ad', .55, .45), GREEN = mat('#2f8f3f', 0, .45), INK = '#12313d', N = 3.81;
function terminal(m, n) {   /* z = out of the housing, y = along the screws, x = down */
  const w = n * N; m.slab(rr(12, w, .5, 2), 0, 8.5, GREEN, { b: .2, nobot: 1 });
  for (let i = 0; i < n; i++) m.patch(at2(rr(3.4, 2.7, .2), 2.2, (i - (n - 1) / 2) * N), 8.54, HOLE);   // openings for the wires
  for (let i = 0; i < n; i++) m.in(g => { g.turn([[1.55, .3], [1.55, .5], [0, .5]], DSCR, 18); g.box(0, 0, .5, 2.6, .5, .1, HOLE); }, move(-6, (i - (n - 1) / 2) * N, 4.6), rot(1, -H));
}
function transmitter() {
  const b = new Mesh(), slot = x => at2(rr(3.8, 14, 1.9, 5), x, 0);
  sheet(b, rr(83, 28, 3, 5), 0, 1.5, BLUE2, [slot(-36), slot(36)]);
  /* housing: drawn aluminium with round upper edges */
  const o = [[-20, 1.5], [20, 1.5]]; for (let i = 0; i <= 6; i++) { const a = i / 6 * H; o.push([17 + 3 * Math.cos(a), 22 + 3 * Math.sin(a)]); } for (let i = 0; i <= 6; i++) { const a = H + i / 6 * H; o.push([-17 + 3 * Math.cos(a), 22 + 3 * Math.sin(a)]); }
  b.in(m => m.slab(o, -28.5, 28.5, BLUE, { b: .25, b0: .25 }), rot(2, H), rot(0, H));
  /* both ends: terminals, two screws, on the left also the two adjusting screws */
  for (const s of [-1, 1]) b.in(m => {
    m.in(g => terminal(g, s < 0 ? 4 : 5), move(17.2, 0, 0)); for (const y of [-15.8, 15.8]) pan(m, 12.3, y, 0, 2.4);
    if (s < 0) for (const y of [-10, 10]) m.in(g => { g.turn([[1.7, .05], [1.7, .2], [1.2, .2]], GOLD, 20); g.patch(circ(1.3, 18), .12, GOLD); g.box(0, 0, .15, 1.9, .4, .1, HOLE); }, move(8, y, 0));
  }, move(s * 28.5, 0, 25), rot(1, s * H), s < 0 ? rot(2, PI) : rot(2, 0));
  const t = (x, y, s, h) => b.text(s, x, y, 25.06, h, INK), line = (x, y, w, h) => b.patch(at2(rr(w, h, 0), x, y), 25.04, mat(INK, 0, .6));
  t(0, 14.6, 'WEIGHT TRANSMITTER', 3.4); line(0, 12, 47, .3);
  ['S-', 'S+', 'E+', 'E-'].forEach((s, i) => { const y = 5.7 - i * N; t(-20.4, y, s, 2); line(-25.2, y, 5, .25); line(-22.9, y, .9, .9); });
  ['I', 'P-', 'V', 'P-', 'P+'].forEach((s, i) => { const y = 7.6 - i * N; t(20.4, y, s, 2); line(25.2, y, 5, .25); line(22.9, y, .9, .9); });
  t(-12, 1.1, 'Load', 1.9); t(-12, -1.5, 'Cell', 1.9); t(11, 3.8, 'Output', 1.9); t(11, -5.7, 'Power', 1.9);
  return { up: 1, parts: [{ mesh: b, id: 'transmitter' }], r: 48, mid: [0, 0, 11], view: [-.45, .75], tags: [[[-37, 0, 17], 'cell'], [[37, 0, 17], 'out'], [[-29, -10, 21], 'span'], [[-29, 10, 21], 'zero']] };
}
window.STModel.MODELS.ato_dy510 = transmitter;
})();
