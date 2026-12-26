/* SCHUNK PHL 50-060-S (ID 1462599): pneumatic long-stroke parallel gripper, 60 mm stroke per jaw, springs close it when the air is gone. Own model, written in code after the public dimension drawing and product photo: 416.4 x 132 x 114.5 mm. No CAD data and no logo of the maker. The color of the spring housings is chosen here. Load it after viewer.js. MIT License.
   Z = 0 is the side that is screwed to the machine, the jaws end at Z = 114.5. X = the way of the jaws. Air: A opens, B closes, both G1/4, at both ends. Seen from either end with the jaws down, A is left and B is right (drawing of the maker, main view); the pair that is not used is closed with screw plugs. Drawn open.
   view.set('jaw_a', move(s, 0, 0)) and view.set('jaw_b', move(-s, 0, 0)) close the jaws, s = 0 to 60 mm. Model: 'schunk_phl50' */
(() => {
'use strict';
const { ALU, BLK, DSCR, H, HOLE, Mesh, NICK, PI, bore, circ, mat, move, rot, rr, screw } = window.STModel.kit;
const TAN = mat('#a89d83', .6, .42), CAP = mat('#26282b', 0, .42), CAP2 = mat('#1b1c1e', 0, .5), JAW = mat('#303337', .3, .4), RAIL = mat('#c2c7ca', .9, .25), BLUE = mat('#0d4f86', 0, .35), CAR = mat('#54595e', .6, .35);
const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], hex = (m, x, y, r, k = DSCR) => screw(m, x, y, r, k, -.6);
/* a section in Y and Z pulled along X from a to b */
const bar = (m, P, a, b, k, e = {}) => m.in(g => g.slab(P, 0, b - a, k, e), move(a, 0, 0), rot(1, H), rot(2, H));
const oct = (y0, y1, z0, z1, c) => [[y0 + c, z0], [y1 - c, z0], [y1, z0 + c], [y1, z1 - c], [y1 - c, z1], [y0 + c, z1], [y0, z1 - c], [y0, z0 + c]];
function body() {
  const m = new Mesh(), S = [[-64.5, 0], [64.5, 0], [64.5, 26.2], [62.3, 26.2], [62.3, 28.4], [64.5, 28.4], [64.5, 31.2], [62.3, 31.2], [62.3, 33.4], [64.5, 33.4], [64.5, 62], [58, 68], [-58, 68], [-64.5, 62], [-64.5, 33.4], [-62.3, 33.4], [-62.3, 31.2], [-64.5, 31.2], [-64.5, 28.4], [-62.3, 28.4], [-62.3, 26.2], [-64.5, 26.2]];
  bar(m, S, -125.7, 125.7, TAN);
  /* end plates with six screws, spring housings with the air ports */
  [-1, 1].forEach(s => m.in(g => {
    bar(g, oct(-66, 66, 0, 68, 4), 125.7, 143.7, CAP, { b: .8, b0: .4 }); g.in(q => { [[-58, 7], [58, 7], [0, 7], [-58, 61], [58, 61], [0, 61]].forEach(([y, z]) => q.in(h => { h.slab(circ(4.6, 28), 0, 4.6, DSCR, { b: .5, nobot: 1, holes: [{ p: circ(2.3, 6), d: 2.6, w: DSCR, f: HOLE }] }); }, move(y, z, 0))); }, move(143.7, 0, 0), rot(1, H), rot(2, H));
    [-30.2, 30.2].forEach(y => bar(g, oct(y - 29.8, y + 29.8, .4, 60.7, 17), 143.7, 208.2, CAP2, { b: 1.2 }));
    g.in(q => [[-32.5, 'B'], [32.5, 'A']].forEach(([y, t]) => { q.in(h => { h.slab(circ(9.5, 40), 0, 3, NICK, { b: .5, nobot: 1, holes: [bore(0, 0, 5.9, 2.6, NICK, 28)] }); }, move(y, 30.4, 0)); q.text(t, y, 13, .03, 7, '#d9dcde', { a: PI }); }), move(208.2, 0, 0), rot(1, H), rot(2, H));
  }, rot(2, s < 0 ? PI : 0)));
  /* side to the machine: strip with the holes, ring for centring, small holes for hose-free air */
  m.in(g => { g.slab(rect(-125, 125, -14, 14), 0, .35, TAN, { nobot: 1 }); [-107, 107].forEach(x => g.in(q => { q.turn([[6, .37], [4.2, .4]], ALU, 30); q.patch(circ(4.2, 24), .39, HOLE); }, move(x, 0, 0))); [-69, 69, -88, 88, -50, 50].forEach((x, i) => g.in(q => q.patch(circ(i < 2 ? 4 : 3.2, 24), .39, HOLE), move(x, 0, 0))); [-40, 40].forEach(x => [-9.5, 9.5].forEach(y => g.in(q => q.patch(circ(2.1, 16), .39, HOLE), move(x, y, 0)))); g.turn([[21, .36], [21, .9], [19.5, 1.1], [0, 1.1]], ALU, 48); g.in(q => q.patch(circ(1.6, 14), 1.13, HOLE), move(0, 0, 0)); }, rot(0, PI));
  /* blue field without the logo */
  [0, 1].forEach(i => m.in(g => { g.slab(rr(52, 15, 7.5), 0, .5, BLUE, { b: .2, nobot: 1 }); g.text('PHL 50-060-S', 0, 0, .54, 5, '#ffffff'); }, rot(2, i * PI), move(0, -64.5, 48), rot(0, H), rot(2, PI)));
  /* two rails, 270 mm, and the pinion housing between them */
  const R = [[-11.5, 68], [11.5, 68], [11.5, 73], [8.5, 76], [8.5, 79], [11.5, 82], [11.5, 86.1], [-11.5, 86.1], [-11.5, 82], [-8.5, 79], [-8.5, 76], [-11.5, 73]];
  [-33.5, 33.5].forEach(y => { bar(m, R.map(([a, z]) => [a + y, z]), -135, 135, RAIL, { b: .3, b0: .3 }); for (let x = -120; x <= 120; x += 30) m.in(g => { g.patch(circ(4.6, 24), 0, HOLE); }, move(x, y, 86.13)); });
  m.box(0, 0, 69.5, 150, 8, 3, CAP); return m;
}
/* jaw_a at Y = +33.5 opens to -X: plate 210 x 56 x 18.5 on two carriages, 8 x M6 at 35 x 20 mm, 2 sleeves of 10 mm; jaw_b is the same turned by half a turn */
function jaw() {
  const m = new Mesh(), h = [], X = [-52.5, -17.5, 17.5, 52.5]; X.forEach(x => [-12, 8].forEach(y => h.push({ p: circ(3.2, 24, x, y), d: 12, w: JAW, f: HOLE, c: .5 })));
  m.in(g => {
    const C = [[-23.5, 70], [-12.6, 70], [-12.6, 87.2], [12.6, 87.2], [12.6, 70], [23.5, 70], [23.5, 96], [-23.5, 96]]; [[-101, -24], [24, 101]].forEach(([a, b]) => { bar(g, C, a + 4, b - 4, CAR, { b: .3, b0: .3 }); [[a, a + 4], [b - 4, b]].forEach(([p, q]) => bar(g, C.map(([y, z]) => [y * .985, Math.max(z, 70.4)]), p, q, CAP, {})); });
    g.slab(rect(-105, 105, -28, 28), 96, 114.5, JAW, { b: .6, b0: .3, holes: h }); [-92, -70, 0, 70, 92].filter(x => x).forEach(x => [-20, -2, 16].forEach(y => { if (Math.abs(x) > 80 || y !== 5) screw(g, x, y, 3.9, NICK, -114.5 + 5.4); })); [-16, 12].forEach(y => g.in(q => { q.turn([[5, .03], [3.4, .3], [1.4, .3]], NICK, 28); q.patch(circ(1.4, 6), .29, HOLE); }, move(0, y, 114.5)));
  }, move(-30, 33.5, 0)); return m;
}
const parts = () => { const j = jaw(); return [{ mesh: body(), id: 'phl' }, { mesh: j, id: 'jaw_a' }, { mesh: j, id: 'jaw_b', base: rot(2, PI) }]; };
window.STModel.kit.phl50 = parts;
window.STModel.MODELS.schunk_phl50 = () => ({ parts: parts(), r: 215, mid: [0, 0, 57], sun: -.4, view: [2.6, .5], up: 1, tags: [] });
})();
