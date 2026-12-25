/* ATO-LCTR-DY510 (ATO-LCTR-OA): transmitter for load cells, 0-20 mV to 4-20 mA or 0-10 V, supply 18-30 V DC. Own model, written in code after the dimension drawing in the manual. No CAD data and no logo of the maker. Load it after viewer.js. MIT License.
   Overall 83 x 40, housing 57 long, slots 72 apart. Height 25 from the data of the shops, it is not in the manual; ears, slots and plugs (pitch 3.81) measured on the pictures of the manual.
   X = long side, Y = across, Z = up; Z = 0 is the plate below. Two plugs with screws, they can be pulled out: left (-X) 4 poles for the load cell S-, S+, E+, E-; right (+X) 5 poles I, P-, V, P-, P+.
   The two small brass screws beside the left plug: SPAN and ZERO. Turn to the left = more, to the right = less.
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
  /* housing: drawn aluminium with round edges, a socket with pins in each end */
  const o = at2(rr(40, 23.7, 3, 6), 0, 13.15), print = mat('#1c3c49', 0, .6);
  for (const s of [-1, 1]) b.in(m => {
    const n = s < 0 ? 4 : 5;
    m.in(g => g.slab(o, 0, 28.5, BLUE, { b: .25, nobot: 1, holes: [{ p: at2(rr(n * N + .6, 9.4, .4, 2), 0, ZB + 6), d: 8.6, w: GREEN2, f: GREEN2 }] }), rot(2, H), rot(0, H));
    for (let i = 0; i < n; i++) m.box(22.9, at(n, i), ZB + 5.4, 6, .9, .9, NICK);
    for (const y of [-15.6, 15.6]) m.in(g => pan(g, 0, 0, 0, 2.7), move(28.5, y, 12.7), rot(1, H));
    /* only on the side of the load cell: SPAN at the left and ZERO at the right, as seen from the front of this side (manual, page 1) */
    if (s < 0) for (const [y, word] of [[-9.8, 'SPAN'], [11.9, 'ZERO']]) { m.in(g => { g.patch(circ(1.45, 22), .02, HOLE); g.patch(circ(1.1, 20), .05, GOLD); g.box(0, 0, .06, 2.1, .4, .06, HOLE); }, move(28.5, y, 16.3), rot(1, H)); m.in(g => g.text(word, 0, 0, 0, 2.3, INK), move(28.56, y, 21.2), rot(1, H), rot(2, H)); }
  }, rot(2, s < 0 ? PI : 0));
  /* printed on the top, after the picture in the manual */
  const t = (x, y, s, h) => b.text(s, x, y, 25.06, h, INK), line = (x, y, w, h) => b.patch(at2(rr(w, h, 0), x, y), 25.04, print), hor = (x0, x1, y) => line((x0 + x1) / 2, y, x1 - x0, .28), ver = (x, y0, y1) => line(x, (y0 + y1) / 2, .28, y1 - y0);
  const frame = (x0, x1, y0, y1) => { hor(x0, x1, y0); hor(x0, x1, y1); ver(x0, y0, y1); ver(x1, y0, y1); }, L = i => 5.715 - i * N, Q = i => 7.62 - i * N;
  t(0, 14.8, 'WEIGHT TRANSMITTER', 3); hor(-23, 23, 12.4);
  ['S-', 'S+', 'E+', 'E-'].forEach((s, i) => { t(-21.4, L(i), s, 1.9); hor(-27.6, -24.4, L(i)); line(-24.4, L(i), .9, .9); });
  ['I', 'P-', 'V', 'P-', 'P+'].forEach((s, i) => { t(21.4, Q(i), s, 1.9); hor(24.4, 27.6, Q(i)); line(24.4, Q(i), .9, .9); });
  frame(-18, -11.2, -2.8, 2.8); t(-14.6, 1.2, 'Load', 1.7); t(-14.6, -1.3, 'Cell', 1.7); hor(-19.4, -14.6, L(0)); ver(-14.6, 2.8, L(0)); hor(-19.4, -14.6, L(3)); ver(-14.6, L(3), -2.8);
  frame(9, 18, Q(1) - 1.45, Q(1) + 1.45); t(13.5, Q(1), 'Output', 1.8); hor(13.5, 19.8, Q(0)); ver(13.5, Q(1) + 1.45, Q(0)); hor(13.5, 19.8, Q(2)); ver(13.5, Q(2), Q(1) - 1.45);
  const pw = (Q(3) + Q(4)) / 2; frame(9, 17, pw - 1.2, pw + 1.2); t(13, pw, 'Power', 1.7); hor(13, 19.4, Q(3)); ver(13, pw + 1.2, Q(3)); hor(13, 19.4, Q(4)); ver(13, Q(4), pw - 1.2);
  /* the place of a plug is in its mesh, so that view.set moves it along X of the model */
  const put = (n, s) => { const p = plug(n), q = new Mesh(), M = on(rot(2, s < 0 ? PI : 0), move(28.5, 0, ZB)), v = p.v; for (let i = 0; i < v.length; i += 11) for (const j of [0, 3]) { const [x, y, z] = [v[i + j], v[i + j + 1], v[i + j + 2]], w = j ? 0 : 1; for (let r = 0; r < 3; r++) v[i + j + r] = M[r] * x + M[4 + r] * y + M[8 + r] * z + w * M[12 + r]; } q.v = v; return q; };
  return { up: 1, parts: [{ mesh: b, id: 'transmitter' }, { mesh: put(4, -1), id: 'plug_cell', base: move(-out, 0, 0) }, { mesh: put(5, 1), id: 'plug_out', base: move(out, 0, 0) }], r: 48 + out * .8, mid: [0, 0, 11], sun: -1.4, view: [.75, .55], tags: [[[-35, 0, 14], 'cell'], [[35, 0, 14], 'out'], [[-29, 9.8, 16.3], 'span'], [[-29, -11.9, 16.3], 'zero']] };
}
Object.assign(window.STModel.MODELS, { ato_dy510: () => transmitter(), ato_dy510_open: () => transmitter(15) });
})();
