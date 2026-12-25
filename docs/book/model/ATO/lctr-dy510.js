/* ATO-LCTR-DY510 (ATO-LCTR-OA): transmitter for load cells, 0-20 mV to 4-20 mA or 0-10 V, supply 18-30 V DC. Own model, written in code after the dimension drawing in the manual. No CAD data and no logo of the maker. Load it after viewer.js. MIT License.
   Overall 83 x 40, housing 57 long, slots 72 apart. Height 25 from the data of the shops, it is not in the manual; ears, slots and plugs (pitch 3.81) measured on the pictures of the manual.
   X = long side, Y = across, Z = up; Z = 0 is the plate below. Two plugs with screws, they can be pulled out: left (-X) 4 poles for the load cell S-, S+, E+, E-; right (+X) 5 poles I, P-, V, P-, P+.
   Models: 'ato_dy510', 'ato_dy510_open' = plugs pulled out. To move them: view.set('plug_cell', move(-15, 0, 0)), view.set('plug_out', move(15, 0, 0)) */
(() => {
'use strict';
const { DSCR, GOLD, H, HOLE, Mesh, NICK, PI, at2, circ, mat, move, on, pan, rot, rr, sheet } = window.STModel.kit;
const BLUE = mat('#1f95bf', .55, .42), BLUE2 = mat('#1b86ad', .55, .45), GREEN = mat('#4fa548', 0, .42), GREEN2 = mat('#3b8a38', 0, .5), INK = '#12313d', N = 3.81, ZB = 2.4;
const at = (n, i) => (i - (n - 1) / 2) * N;
/* plug: X = out of the housing, X = 0 is the face of the housing, Z = 0 is the lower side of the plug */
function plug(n) {
  const m = new Mesh(), w = n * N;
  for (let i = 0; i < n; i++) {
    const y = at(n, i);
    m.in(g => g.slab(at2(rr(6.6, N, 0), -3.3, 0), 0, 8.5, GREEN, { nobot: 1, holes: [{ p: at2(rr(3.9, 2.7, .15, 2), -2.9, 0), d: 6, w: GREEN2, f: HOLE }] }), move(0, y, 0), rot(1, H));   // opening for the wire
    m.in(g => { g.box(0, 0, 0, .5, 2.7, .5, NICK); }, move(4.2, y, 4.5));
    m.in(g => { g.slab(rr(7, N, 0), 6.6, 11, GREEN, { nobot: 1, holes: [{ p: circ(1.6, 24, -.6, 0), d: 1.4, w: GREEN2, f: HOLE }] }); g.patch(at2(rr(1.1, 2.1, 0), 2.45, 0), 11.03, HOLE); }, move(3.5, y, 0));
    m.in(g => { g.turn([[1.45, 0], [1.45, .5], [1.2, .7], [0, .7]], NICK, 22); g.box(0, 0, .7, 2.3, .45, .12, HOLE); }, move(2.9, y, 9.6), rot(2, .5 + i * .7));
    m.box(-3.6, y, 9.4, 6, 1.2, .8, GREEN);   // ribs, so that it fits only one way
  }
  m.in(g => g.slab([[0, 0], [1.5, 0], [0, 4.4]], -w / 2, w / 2, GREEN, {}), move(7, 0, 6.6), rot(0, H));   // sloping front
  m.box(-3.5, 0, 5.6, 7, w - .8, 7, GREEN, .2);
  for (let i = 0; i < n; i++) m.in(g => g.patch(rr(1.6, 1.6, 0), .02, HOLE), move(-7, at(n, i), 5.4), rot(1, -H));   // openings for the pins
  return m;
}
function transmitter(out = 0) {
  const b = new Mesh(), slot = x => at2(rr(3.8, 14, 1.9, 5), x, 0);
  sheet(b, rr(83, 28, 3, 5), 0, 1.5, BLUE2, [slot(-36), slot(36)]);
  /* housing: drawn aluminium with round upper edges, a socket with pins in each end */
  const o = [[-20, 1.5], [20, 1.5]]; for (let i = 0; i <= 6; i++) { const a = i / 6 * H; o.push([17 + 3 * Math.cos(a), 22 + 3 * Math.sin(a)]); } for (let i = 0; i <= 6; i++) { const a = H + i / 6 * H; o.push([-17 + 3 * Math.cos(a), 22 + 3 * Math.sin(a)]); }
  for (const s of [-1, 1]) b.in(m => {
    const n = s < 0 ? 4 : 5;
    m.in(g => g.slab(o, 0, 28.5, BLUE, { b: .25, nobot: 1, holes: [{ p: at2(rr(n * N + .6, 9.4, .4, 2), 0, ZB + 6), d: 8.6, w: GREEN2, f: GREEN2 }] }), rot(2, H), rot(0, H));
    for (let i = 0; i < n; i++) m.box(22.9, at(n, i), ZB + 5.4, 6, .9, .9, NICK);
    for (const y of [-15.8, 15.8]) m.in(g => pan(g, 0, 0, 0, 2.4), move(28.5, y, 12.7), rot(1, H));
    if (s < 0) for (const y of [-10, 10]) m.in(g => { g.turn([[1.7, .05], [1.7, .2], [1.2, .2]], GOLD, 20); g.patch(circ(1.3, 18), .12, GOLD); g.box(0, 0, .15, 1.9, .4, .1, HOLE); }, move(28.5, y, 17), rot(1, H));
  }, rot(2, s < 0 ? PI : 0));
  const t = (x, y, s, h) => b.text(s, x, y, 25.06, h, INK), line = (x, y, w, h) => b.patch(at2(rr(w, h, 0), x, y), 25.04, mat(INK, 0, .6));
  t(0, 14.6, 'WEIGHT TRANSMITTER', 3.4); line(0, 12, 47, .3);
  ['S-', 'S+', 'E+', 'E-'].forEach((s, i) => { const y = 5.7 - i * N; t(-20.4, y, s, 2); line(-25.2, y, 5, .25); line(-22.9, y, .9, .9); });
  ['I', 'P-', 'V', 'P-', 'P+'].forEach((s, i) => { const y = 7.6 - i * N; t(20.4, y, s, 2); line(25.2, y, 5, .25); line(22.9, y, .9, .9); });
  t(-12, 1.1, 'Load', 1.9); t(-12, -1.5, 'Cell', 1.9); t(11, 3.8, 'Output', 1.9); t(11, -5.7, 'Power', 1.9);
  /* the place of a plug is in its mesh, so that view.set moves it along X of the model */
  const put = (n, s) => { const p = plug(n), q = new Mesh(), M = on(rot(2, s < 0 ? PI : 0), move(28.5, 0, ZB)), v = p.v; for (let i = 0; i < v.length; i += 11) for (const j of [0, 3]) { const [x, y, z] = [v[i + j], v[i + j + 1], v[i + j + 2]], w = j ? 0 : 1; for (let r = 0; r < 3; r++) v[i + j + r] = M[r] * x + M[4 + r] * y + M[8 + r] * z + w * M[12 + r]; } q.v = v; return q; };
  return { up: 1, parts: [{ mesh: b, id: 'transmitter' }, { mesh: put(4, -1), id: 'plug_cell', base: move(-out, 0, 0) }, { mesh: put(5, 1), id: 'plug_out', base: move(out, 0, 0) }], r: 48 + out * .8, mid: [0, 0, 11], view: [-.45, .75], tags: [[[-35, 0, 14], 'cell'], [[35, 0, 14], 'out'], [[-29, -10, 19], 'span'], [[-29, 10, 19], 'zero']] };
}
Object.assign(window.STModel.MODELS, { ato_dy510: () => transmitter(), ato_dy510_open: () => transmitter(15) });
})();
