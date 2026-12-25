/* Beckhoff C6040-0090: ultra-compact Industrial PC, 132 x 202 x 76 mm (measured with the mounting plate and the screw: 78 x 227 x 149 mm). Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   The two fans behind the ribs follow the public product photo, their depth is estimated; the printed words are simplified. The holder with the mounting plate and the lamps are parts of their own. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: K, MODELS } = window.STModel, { GOLD, H, HOLE, Mesh, PI, at2, bk, circ, mat, move, rot, rr, sheet, size } = K, { box, hull, rect, rj45, say } = bk;
/* x = from the left, y = up, z = to the front. Box: x -61..2.2, y 0..196, z 1..130 */
const ALU = mat('#d3d5d6', .55, .4), BLACK = mat('#242629', 0, .45), RED = mat('#d2140f', 0, .45), METAL = mat('#b9bfc6', .6, .38), CON = mat('#17181b', 0, .45), BLUE = mat('#1f57d6', 0, .4), FAN = mat('#303337', 0, .55), TX = mat('#b9b9b7', .7, .35), L = -61, R = 2.2, F = 130, S = -17.4;
const star = r => Array.from({ length: 24 }, (_, i) => { const q = r * (.86 + .14 * Math.cos(i * PI / 2)); return [q * Math.cos(i * PI / 12), q * Math.sin(i * PI / 12)]; });
const screw = (m, r, h) => m.slab(circ(r, 30), 0, h, TX, { b: .3, nobot: 1, holes: [{ p: star(r * .55), d: h * .7, w: TX, f: HOLE }] });
/* depth of the ribs, [from, to] */
const RIB = [[13.6, 17.4], ...Array.from({ length: 12 }, (_, i) => [21.2 + i * 6.57, 23.8 + i * 6.57]), [100, 114.6]];
function body(m) {
  /* front: silver, black strip, red ends, with the openings of the connectors */
  const hole = (a, b, c, d) => ({ p: rect(a, b, c, d), d: 1, w: CON, f: null }), J = [129.8, 112.2, 94.6], U = [73.8, 55, 36.2];
  const holes = [hole(-38, -12.4, 85.8, 138.8), ...U.map(y => hole(-27.8, -13, y - 7, y + 7)), hole(-35.2, -12.2, 5, 24), hole(-21, -12, 160.2, 190.7)];
  m.slab(rect(L, R, 0, 196), F - 1, F, ALU, { nobot: 1, holes }); m.slab(rect(L, R, 0, 196), 1, F - 1, ALU, { open: 1 });
  /* the black strip lies on the front, in pieces around the connectors */
  [[S, R, 0, 5], [-12.2, R, 5, 24], [S, R, 24, 29.2], [-13, R, 29.2, 43.2], [S, R, 43.2, 48], [-13, R, 48, 62], [S, R, 62, 66.8], [-13, R, 66.8, 80.8], [S, R, 80.8, 85.8], [-12.4, R, 85.8, 138.8], [S, R, 138.8, 160.2], [-12, R, 160.2, 190.7], [S, R, 190.7, 196]].forEach(q => m.patch(rect(...q), F + .03, BLACK));
  [[0, 5], [190.8, 196]].forEach(q => m.patch(rect(S + .1, -1, ...q), F + .06, RED));
  /* right side black; above and below: black and red */
  m.in(g => g.patch(rect(-F, -1, 0, 196), R + .03, BLACK), rot(1, H));
  for (const s of [1, -1]) m.in(g => { const q = (a, b, c, d, w, k) => g.patch(s > 0 ? rect(a, b, -d, -c) : rect(a, b, c, d), w, k); q(-12.4, R, 1, 13, .03, BLACK); q(-1, R, 13, F, .03, BLACK); q(-12.4, -1, 13, 115, .03, RED); q(S, -1, 115, F, .03, RED); m.in(t => say(t, 'C6040', 0, 0, .08, 5), move(-5, s * -101, 0), rot(2, s > 0 ? H : -H)); }, move(0, s > 0 ? 196 : 0, 0), rot(0, -s * H));
  /* ribs: at the left side, above and below; two fans behind them */
  m.in(g => { g.patch(rect(12.9, 115, 12, 184), .04, CON); [55, 141].forEach(y => { g.slab(circ(39, 56, 57.5, y), .04, .5, FAN, { nobot: 1, b: .3 }); g.slab(circ(34, 48, 57.5, y), .4, .56, HOLE, { nobot: 1 }); for (let i = 0; i < 9; i++) g.in(t => t.slab([[13, -5], [32, -11], [33, 3], [13, 4]], .5, 1.4, FAN, { nobot: 1 }), move(57.5, y, 0), rot(2, i * PI * 2 / 9)); g.slab(circ(14, 32, 57.5, y), .5, 1.6, FAN, { nobot: 1, b: .4 }); }); }, move(L, 0, 0), rot(1, -H));
  RIB.forEach(([a, b], i) => { const big = i === 13, x = i === 0 ? 1.8 : 0, e = big ? 1.8 : 0, P = [[L + .1, a - .25], [L + .1, b + .25], [-68.5, b - e], [-68.5, a + x]]; m.in(g => g.slab(P.map(([p, z]) => [p, -z]).reverse(), 13.8, 182.2, ALU, { b: .3, b0: .3 }), rot(0, -H)); for (const [y, s] of [[196, 1], [0, -1]]) m.in(g => { const u = q => -s * q, r = [u(a), u(b)].sort((p, q) => p - q); g.patch(rect(-47.5, -12.4, r[0] - .3, r[1] + .3), .05, CON); g.slab(rect(-46.8, -13.1, ...r), -.1, 3, ALU, { nobot: 1, b: .3 }); }, move(0, y, 0), rot(0, -s * H)); });
  m.in(g => screw(g, 3.5, 4), move(-56.5, 191, F));
  /* network sockets: 3 x 2, the latches look outwards */
  J.forEach(y => [[-31.6, 1], [-18.8, -1]].forEach(([x, s]) => m.in(g => rj45(g, 0, 0, 0, s), move(x, y, F + .15), size(.945, 1.07, 1))));
  /* USB: 3 x 2 */
  U.forEach(y => { m.slab(rect(-27.75, -13.05, y - 6.95, y + 6.95), F - 1, F + .15, METAL, { nobot: 1, b: .1, holes: [-24.7, -16.2].map(x => ({ p: rect(x - 2.6, x + 2.6, y - 5.6, y + 5.6), d: 11, w: METAL, f: HOLE })) }); [-24.7, -16.2].forEach(x => { box(m, x - 1.95, x - .15, y - 5.4, y + 5.4, F - 10, F - .8, BLUE, .2); for (let i = 0; i < 4; i++) box(m, x - .16, x - .05, y - 3.9 + i * 2.6 - .5, y - 3.9 + i * 2.6 + .5, F - 8, F - 1.4, GOLD); }); });
  /* DisplayPort: 2 */
  m.slab(rect(-35.15, -12.25, 5.05, 23.95), F - 1, F + .15, METAL, { nobot: 1, b: .1, holes: [-33.1, -18.1].map(x => ({ p: [[x, 6.3], [x + 3.1, 6.3], [x + 4.7, 7.9], [x + 4.7, 22.4], [x, 22.4]], d: 9, w: CON, f: HOLE })) }); [-33.1, -18.1].forEach(x => { box(m, x + 1.9, x + 2.7, 8.9, 20.9, F - 8, F - .7, CON, .1); });
  /* bed of the power plug, lamps */
  m.slab(rect(-20.95, -12.05, 160.25, 190.65), F - 1, F + .15, CON, { nobot: 1, holes: [{ p: rect(-19.4, -12.9, 164.8, 186.2), d: 11, w: CON, f: HOLE }, ...[188.4, 162.8].map(y => ({ p: circ(1.2, 18, -16, y), d: 4, w: GOLD, f: HOLE }))] }); [183, 178, 173, 168].forEach(y => box(m, -16.5, -15.5, y - .5, y + .5, F - 11, F - 1.5, GOLD, .1));
  LAMP.forEach(y => box(m, S - 1.25, S + 1.25, y - 1.25, y + 1.25, F, F + .2, bk.LED1, .06));
  const w = (s, x, y, h) => say(m, s, x, y, F + .1, h, 0, '#e8eaea'); ['PWR', 'TC', 'HDD', 'U1'].forEach((s, i) => w(s, -12.4, LAMP[i], 1.9)); J.forEach(y => w('LAN', -7.6, y, 2.4)); U.forEach(y => w('USB', -7.6, y, 2.4)); w('DP', -7.6, 14.5, 2.4); w('24 V DC', -5.2, 175.5, 2);
}
const LAMP = [156.2, 152.2, 148.2, 144.2];
function holder(m) {
  /* frame at the right side with two arms to the back */
  const O = [[-112, 12], [-11, 12], [-1, 17], [15, 17], [15, 38], [-1, 37.8], [-25.5, 27], [-95, 27], [-100, 31], [-100, 165], [-95, 169], [-25.5, 169], [-1, 158.2], [15, 158], [15, 179], [-1, 179], [-11, 184], [-112, 184], [-115, 181], [-115, 15]];
  m.in(g => { g.slab(O, R + .05, 9.5, BLACK, { b: .5 }); for (const y of [21, 175]) for (const z of [21, 105]) g.in(t => screw(t, 3, .5), move(-z, y, 9)); }, rot(1, H));
  box(m, -42.8, 2.3, 17, 179, -10, -6.9, BLACK);
  /* plate with a keyhole above and a slot below, 215 mm apart */
  const key = [...Array.from({ length: 19 }, (_, i) => { const a = PI - .56 + PI / 2 * 0 + (i / 18) * (PI + 1.12); return [-29.5 + 3.9 * Math.cos(a), 201 + 3.9 * Math.sin(a)]; }), ...Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [-29.5 + 2.1 * Math.cos(a), 208 + 2.1 * Math.sin(a)]; })];
  const slot = Array.from({ length: 9 }, (_, i) => { const a = PI - i / 8 * PI; return [-29.5 + 2.1 * Math.cos(a), -7 + 2.1 * Math.sin(a)]; });
  const at = (a, b) => [[a, -13], [-31.6, -13], ...slot, [-27.4, -13], [b, -13], [b, 214], [a, 214]]; sheet(m, at(L, R), -15, -13.5, BLACK, [key]); sheet(m, at(-51.5, R), -13.5, -10, BLACK, [key]);
  m.in(g => g.slab([[-51.5, 10], [-51.5, 13.5], [L, 13.5]], -13, 214, BLACK), rot(0, -H));
}
MODELS.c6040_0090 = () => {
  const B = move(29.5, -98, -58), made = f => { const m = new Mesh(); m.at(B); f(m); return m; };
  return { parts: [{ mesh: made(body) }, { mesh: made(holder), id: 'holder' }, ...bk.glow(['pwr', 'tc', 'hdd', 'u1'].map((id, i) => [id, 'g', [S, LAMP[i], F + .2, 2.5, 2.5]]), B)], r: 142, mid: [0, 2, 0], sun: -.5, view: [.55, .2], tags: [[[13, 78, 73], 'power'], [[12, 52, 73], 'leds'], [[4, 14, 73], 'network'], [[9, -43, 73], 'usb'], [[6, -83, 73], 'display'], [[-39, 0, 0], 'cooling'], [[0, 110, -72], 'holder']] };
};
})();
