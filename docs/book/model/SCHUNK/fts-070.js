/* SCHUNK FTS 070: force/torque sensor. Own model, written in code after the public dimension drawing. No CAD data and no logo of the maker. Load it after viewer.js. MIT License. */
(() => {
'use strict';
const { thread, ALU, BAND, BLK, DSCR, GOLD, H, HOLE, LG, Mesh, NICK, PI, TAU, bore, circ, mat, move, rot, screw } = window.STModel.kit;
function sensor(b, t) {   /* after the dimension drawing: 70 x 42 mm; z = 0 robot side, z = 42 tool side, connector at -X */
  const pol = (r, g) => [r * Math.cos(g * PI / 180), r * Math.sin(g * PI / 180)], R = 35;
  /* robot side with the electronics, 24 mm high, with a milled pocket for the connector */
  const notch = []; { const w = 8.7, d = 31.4, a = Math.asin(w / R); for (let i = 0; i <= 96; i++) { const q = PI + a + i / 96 * (TAU - 2 * a); notch.push([R * Math.cos(q), R * Math.sin(q)]); } notch.push([-d, w], [-d, -w]); }
  b.in(m => { const h = [bore(0, 0, 5, 4, ALU, 40)]; [22.5, 97, 142, -22.5, -97, -142].forEach(g => h.push({ p: circ(2.9, 26, ...pol(12, g)), d: 3, w: ALU, f: HOLE })); [60, -60].forEach(g => h.push({ p: circ(2, 20, ...pol(12, g)), d: 3, w: ALU, f: HOLE })); [22.5, 90, 157.5, -22.5, -90, -157.5].forEach(g => h.push(bore(...pol(30, g), 1.4, 5, ALU, 18))); [0, 180].forEach(g => h.push(bore(...pol(30, g), 2.5, 2, ALU, 24))); m.slab(circ(R, 96), -4.4, 0, ALU, { b: .6, nobot: 1, holes: h, cone: .004 }); [22.5, 97, 142, -22.5, -97, -142].forEach(g => screw(m, ...pol(12, g), 2.6, DSCR, .8)); [60, -60].forEach(g => screw(m, ...pol(12, g), 1.8, DSCR, .8)); }, rot(0, PI));
  b.slab(notch, 4.4, 18.4, ALU, { open: 1, nobot: 1 }); b.slab(circ(R, 96), 18.4, 24.1, ALU, { b: .25 }); b.patch(circ(R - .01, 96), 4.4, ALU);
  /* the connector: M8, 6 pins, on the flat of the pocket */
  b.in(m => { m.slab(circ(5.6, 6), 0, 2.6, NICK, { b: .5 }); m.turn([[4.3, 2.6], [4.3, 3.4], ...thread(4, 3.6, 10.6, .8), [3.4, 11.4], [3, 11.4], [3, 5]], NICK, 36); m.turn([[3, 9.6], [0, 9.6]], BLK, 24); for (let i = 0; i < 6; i++) m.in(g => g.rod(.32, 9, 11, GOLD, 8, .1), move(...pol(i < 5 ? 1.75 : 0, i * 72 + 18), 0)); [-4.3, 0, 4.3].forEach((x, i) => m.in(g => { g.turn([[1.2, 0], [1.2, .15], [1, .2]], ALU, 20); g.turn([[1, .1], [.6, .4], [0, .5]], i === 1 ? LG : LG, 20); }, move(x, -7, 0))); }, move(-31.4, 0, 11.4), rot(1, -H), rot(2, H * 0));
  b.in(m => { [['POWER', 4.3], ['COM', 0], ['STATUS', -4.3]].forEach(([s, y]) => m.text(s, 0, y, 0, 2.5, '#3a3e42', { round: 35.1 })); }, rot(2, PI + .47), move(35.12, 0, 11.4), rot(1, H), rot(2, H));
  b.in(m => { m.text('F/T 070', 0, 1.6, 0, 3.4, '#3a3e42', { round: 35.1 }).text('1200 N  28 Nm  IP67', 0, -3, 0, 2.1, '#3a3e42', { round: 35.1 }); }, rot(2, PI - .95), move(35.1, 0, 12), rot(1, H), rot(2, H));
  b.turn([[34.5, 24.1], [34.7, 24.6], [34.7, 34.6], [34.5, 35]], BAND, 96);   // soft ring over the measuring body
  /* tool side: bore 31.5, 4 x M6 on 50 mm, two pins, six screws */
  { const h = [{ p: circ(15.75, 72), d: 6.2, w: ALU, f: ALU, c: .5 }]; [45, 135, 225, 315].forEach(g => h.push(bore(...pol(25, g), 2.7, 6, ALU, 28))); [0, 180].forEach(g => h.push(bore(...pol(25, g), 3, 6, ALU, 28))); [22.7, -22.7, 90, -90, 157.3, -157.3].forEach(g => h.push({ p: circ(2.95, 28, ...pol(28.2, g)), d: 3.4, w: ALU, f: HOLE, c: .25 })); [67, 113].forEach(g => h.push(bore(...pol(28.2, g), 1.5, 4, ALU, 18))); t.slab(circ(R, 96), 35, 42, ALU, { b: .6, b0: .25, holes: h, cone: .004 }); [22.7, -22.7, 90, -90, 157.3, -157.3].forEach(g => t.in(m => screw(m, ...pol(28.2, g), 2.65, DSCR, .7), move(0, 0, 42))); }
  t.text('X', 21.2, 0, 42.1, 2.4, '#3a3e42', { a: -H }).text('Y', 0, 20.4, 42.1, 2.4, '#3a3e42');
}
/* arrows for the forces and rings for the torques; base = place of the sensor */
function arrows(base) {
  const kx = mat('#e0452f', 0, .35), ky = mat('#1f9d4d', 0, .35), kz = mat('#2b74d6', 0, .35), arrow = k => { const a = new Mesh(); a.rod(1.5, 0, 24, k, 20, .1); a.turn([[0, 24], [3.6, 24], [0, 34]], k, 28); return a; };
  const ringm = k => { const a = new Mesh(), r = 14, N = 40; for (let i = 0; i < N; i++) { const p = i / N * 4.6, q = (i + 1) / N * 4.6; for (let j = 0; j < 10; j++) { const u = j / 10 * TAU, w = (j + 1) / 10 * TAU, P = (x, y) => [(r + 1.2 * Math.cos(y)) * Math.cos(x), (r + 1.2 * Math.cos(y)) * Math.sin(x), 1.2 * Math.sin(y)], n = (x, y) => [Math.cos(y) * Math.cos(x), Math.cos(y) * Math.sin(x), Math.sin(y)]; a.quad(P(p, u), P(q, u), P(q, w), P(p, w), [n(p, u), n(q, u), n(q, w), n(p, w)], k); } } a.at(rot(2, 4.6), move(r, 0, 0), rot(0, -H)).turn([[0, 0], [3.4, 0], [0, 9]], k, 20); return a; };
  return [{ mesh: arrow(kx), id: 'fx', thin: 1 }, { mesh: arrow(ky), id: 'fy', thin: 1 }, { mesh: arrow(kz), id: 'fz', thin: 1 }, { mesh: ringm(kx), id: 'mx', thin: 1 }, { mesh: ringm(ky), id: 'my', thin: 1 }, { mesh: ringm(kz), id: 'mz', thin: 1 }].map(q => ({ ...q, ...(base ? { base } : {}) }));
}
function fts() {
  const b = new Mesh(), t = new Mesh(); sensor(b, t);
  return { parts: [{ mesh: b }, { mesh: t, id: 'tool' }, ...arrows()], r: 50, mid: [0, 0, 31], sun: -1.05, view: [1.02, .46], up: 1, floor: 0, tags: [[[-18, 26, 42], 'tool'], [[-26, -24, 3], 'robot'], [[-43, 0, 11], 'cable']] };
}
window.STModel.MODELS.fts = fts;
Object.assign(window.STModel.kit, { sensor, ftsArrows: arrows });   // used by ifb-ec.js
})();
