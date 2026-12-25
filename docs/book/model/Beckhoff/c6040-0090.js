/* Beckhoff C6040-0090: ultra-compact Industrial PC, 132 x 202 x 76 mm (measured with the mounting plate and the screw: 78 x 227 x 149 mm). Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   The two round dishes in the ribs, all colors and printed words follow the public product photo (the depth of the dishes is estimated); the name of the maker is left out. The holder with the mounting plate and the lamps are parts of their own. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: K, MODELS } = window.STModel, { GOLD, H, HOLE, Mesh, PI, at2, bk, circ, earth, mat, move, rot, rr, sheet, size } = K, { box, hull, rect, rj45, say } = bk;
/* x = from the left, y = up, z = to the front. Box: x -61..2.2, y 0..196, z 1..130 */
const ALU = mat('#dcdee0', .5, .4), BLACK = mat('#242629', 0, .45), RED = mat('#d2140f', 0, .45), METAL = mat('#b9bfc6', .6, .38), CON = mat('#17181b', 0, .45), BLUE = mat('#2f59b8', 0, .4), GAP = mat('#5f6267', .3, .6), FRAME = mat('#dfe2e3', .2, .42), GRN = mat('#3c8f45', 0, .3), YLW = mat('#a09a2c', 0, .3), DP = mat('#a0a2a4', .5, .42), TX = mat('#b9b9b7', .7, .35), L = -61, R = 2.2, F = 130, S = -17.4;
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
  /* ribs: at the left side, above and below. Two round dishes, 2.2 mm deep, go through the ribs of the left side */
  m.in(g => g.patch(rect(12.9, 115, 12, 184), .04, GAP), move(L, 0, 0), rot(1, -H));
  const side = z => { const d = z - 57.5, P = []; for (const c of [136, 58]) { const h = R => Math.sqrt(Math.max(0, R * R - d * d)), p = h(34.5), q = h(29.5); if (p > 0) P.push([-68.5, c + p], ...(q > 0 ? [[-66.3, c + q], [-66.3, c - q]] : [[-68.5 + 2.2 * p / h(1e-9 + Math.hypot(d, 18.6)) * .9, c]]), [-68.5, c - p]); } return P; };
  RIB.forEach(([a, b], i) => { const big = i === 13, x = i === 0 ? 1.8 : 0, e = big ? 1.8 : 0, P = [[L + .1, a - .25], [L + .1, b + .25], [-68.5, b - e], [-68.5, a + x]]; if (big || !i) m.in(g => g.slab(P.map(([p, z]) => [p, -z]).reverse(), 13.8, 182.2, ALU, { b: .3, b0: .3 }), rot(0, -H)); else m.slab([[L + .1, 12.4], [L + .1, 183.6], [-68.5, 182], ...side((a + b) / 2), [-68.5, 14]], a, b, ALU); for (const [y, s] of [[196, 1], [0, -1]]) m.in(g => { const u = q => -s * q, r = [u(a), u(b)].sort((p, q) => p - q); g.patch(rect(-47.5, -12.4, r[0] - .3, r[1] + .3), .05, GAP); g.slab(rect(-46.8, -13.1, ...r), -.1, 3, ALU, { nobot: 1, b: .3 }); }, move(0, y, 0), rot(0, -s * H)); });
  m.in(g => screw(g, 3.5, 4), move(-56.5, 191, F));
  /* network sockets: 3 x 2, the latches look outwards */
  J.forEach(y => [[-31.6, 1], [-18.8, -1]].forEach(([x, s]) => m.in(g => rj45(g, 0, 0, 0, s, FRAME, GRN, YLW), move(x, y, F + .15), size(.945, 1.07, 1))));
  /* USB: 3 x 2 */
  U.forEach(y => { m.slab(rect(-27.75, -13.05, y - 6.95, y + 6.95), F - 1, F + .15, CON, { nobot: 1, b: .1, holes: [-24.7, -16.2].map(x => ({ p: rect(x - 2.6, x + 2.6, y - 5.6, y + 5.6), d: 11, w: CON, f: HOLE })) }); box(m, -21.75, -19.15, y - 6.3, y + 6.3, F - 1, F + .4, FRAME, .2); box(m, -27.4, -13.4, y - 6.7, y - 6.1, F - 1, F + .3, FRAME, .1); [-24.7, -16.2].forEach(x => { box(m, x - 1.95, x - .15, y - 5.4, y + 5.4, F - 10, F - .8, BLUE, .2); for (let i = 0; i < 4; i++) box(m, x - .16, x - .05, y - 3.9 + i * 2.6 - .5, y - 3.9 + i * 2.6 + .5, F - 8, F - 1.4, GOLD); }); });
  /* DisplayPort: 2 */
  box(m, -26, -20.5, 6.5, 22.5, F, F + .35, DP, .3); m.slab(rect(-35.15, -12.25, 5.05, 23.95), F - 1, F + .15, DP, { nobot: 1, b: .1, holes: [-33.1, -18.1].map(x => ({ p: [[x, 6.3], [x + 3.1, 6.3], [x + 4.7, 7.9], [x + 4.7, 22.4], [x, 22.4]], d: 9, w: CON, f: HOLE })) }); [-33.1, -18.1].forEach(x => { box(m, x + 1.9, x + 2.7, 8.9, 20.9, F - 8, F - .7, CON, .1); });
  /* bed of the power plug, lamps */
  m.slab(rect(-20.95, -12.05, 160.25, 190.65), F - 1, F + .15, CON, { nobot: 1, holes: [{ p: rect(-19.4, -12.9, 164.8, 186.2), d: 11, w: CON, f: HOLE }, ...[188.4, 162.8].map(y => ({ p: circ(1.2, 18, -16, y), d: 4, w: GOLD, f: HOLE }))] }); [188.4, 162.8].forEach(y => m.slab(circ(1.85, 28, -16, y), F, F + .35, mat('#e2c636', .2, .4), { nobot: 1, holes: [{ p: circ(1.25, 28, -16, y), d: .35, w: GOLD, f: null }] })); [183, 178, 173, 168].forEach(y => box(m, -16.5, -15.5, y - .5, y + .5, F - 11, F - 1.5, METAL, .1));
  LAMP.forEach(y => box(m, S - 1.25, S + 1.25, y - 1.25, y + 1.25, F, F + .2, bk.LED1, .06));
  /* printed words in two columns */
  const k = mat('#e8eaea', 0, .5), w = (s, x, y, h = 1.65) => say(m, s, x, y, F + .1, h, 0, '#e8eaea'); m.slab(circ(2.3, 32, -7.4, 188.3), F + .04, F + .08, k, { nobot: 1, holes: [{ p: circ(2, 32, -7.4, 188.3), d: .04, f: null }] }); earth(m, -7.4, 188.5, F + .08, 2.9, k);
  [['P-S', -8.9, 183], ['PC-ON', -7.7, 178.4], ['24 V+', -7.9, 173.6], ['GND', -8.5, 168.6], ['X101', -8.3, 162], ['UPS-OCT', -6.7, LAMP[0]], ['PWR', -8.5, LAMP[1]], ['HDD', -8.5, LAMP[2]], ['TC', -9.2, LAMP[3]]].forEach(q => w(...q));
  [138.1, 120.4, 102.8, 81.4, 62.6, 43.8, 23.4].forEach((y, i) => [0, 1].forEach(j => { const x = -8 + j * 7; w(i < 3 ? 'LAN ' + (i * 2 + j + 1) : i < 6 ? 'USB' : 'DP', x - (i < 3 ? 0 : i < 6 ? .45 : 1.1), y); w('X ' + (102 + i * 2 + j), x, y - 2.4); }));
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
  return { parts: [{ mesh: made(body) }, { mesh: made(holder), id: 'holder' }, ...bk.glow(['ups', 'pwr', 'hdd', 'tc'].map((id, i) => [id, 'g', [S, LAMP[i], F + .2, 2.5, 2.5]]), B)], r: 142, mid: [0, 2, 0], sun: -1.45, view: [.55, .2], tags: [[[13, 78, 73], 'power'], [[12, 52, 73], 'leds'], [[4, 14, 73], 'network'], [[9, -43, 73], 'usb'], [[6, -83, 73], 'display'], [[-39, 0, 0], 'cooling'], [[0, 110, -72], 'holder']] };
};
})();
