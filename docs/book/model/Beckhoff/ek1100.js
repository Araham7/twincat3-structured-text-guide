/* Beckhoff EK1100: EtherCAT coupler with two RJ45 sockets, 44 x 100 x 68 mm (rounded by the maker; measured: 44.1 x 98.8 x 67 mm). Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Colors, labels and the places of the eight lamps follow the public product photo and the manual, because the CAD file is from 2008 and shows only four round lamps; the window has the place it has on the newer EL terminals (CAD files from 2021). The release tab on the right has the size of the tab of the EL terminals; the depth of the E-bus contacts is estimated.
   Load it after viewer.js. MIT License. */
(() => {
'use strict';
const { BLK, GOLD, H, HOLE, Mesh, NICK, PI, STEEL, TAU, at2, circ, earth, mat, move, on, rot, rr, size } = window.STModel.kit;
const CASE = mat('#dcddda', 0, .48), IN = mat('#c4c6c4', 0, .6), YEL = mat('#dc9016', 0, .45), RED = mat('#c8202c', 0, .5), BLUE = mat('#4f93d2', 0, .5), PE = mat('#b0a02c', 0, .5), ORA = mat('#cc6a12', 0, .5), LED0 = mat('#5d7d3a', 0, .3), LIT = mat('#74cc34', 0, .25), LED1 = mat('#39424a', 0, .3), WIN = mat('#aeb4b6', 0, .5), INK = '#17191b';
/* here x = from the left, y = up, z = to the front, in the numbers of the drawing. The middle of the 35 mm rail is at y = -7.8, its front at z = -20.5 */
const O = move(-24.55, -6, -6.6), SIDE = rot(1, -H), TOP = rot(0, -H), LOW = rot(0, H);
const box = (m, x0, x1, y0, y1, z0, z1, k, b = 0) => m.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, k, b);
const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/* body with the side view P = [z, y], counter-clockwise, from x0 to x1; edges in skip stay open: a plate with holes comes there */
function hull(m, P, x0, x1, k, skip = []) {
  const n = P.length, E = P.map((p, i) => { const q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; }), mix = (i, j) => { const a = E[i], b = E[j]; return a[0] * b[0] + a[1] * b[1] > .9 ? [a[0] + b[0], a[1] + b[1], 0] : [...a, 0]; };
  m.in(g => { P.forEach((p, i) => { if (skip.includes(i)) return; const j = (i + 1) % n, q = P[j], u = mix(i, (i + n - 1) % n), v = mix(i, j); g.quad([...p, -x1], [...q, -x1], [...q, -x0], [...p, -x0], [u, v, v, u], k); }); g.patch(P, -x0, k); }, SIDE);
  m.in(g => g.patch(P.map(([z, y]) => [-z, y]).reverse(), x1, k), rot(1, H));
}
/* flat plate with holes: only its front and the holes */
const plate = (m, P, z, k, holes) => m.slab(P, z - .01, z, k, { nobot: 1, holes });
/* one row of spring terminals: a square hole for the screwdriver and a round one for the wire; y = middle of the round hole */
const key = (x, y, e = 0) => { const R = 2 + e, q = 1 + e, C = (R * R + 4 - q * q) / (4 * R), a = PI - Math.acos((q * q + 4 - R * R) / (4 * q)), b = 2 * Math.acos(C), n = 20, c = 8, o = []; for (let i = 0; i <= n; i++) { const t = H + b / 2 + i / n * (TAU - b); o.push([x + R * Math.cos(t), y + R * Math.sin(t)]); } for (let i = 0; i <= c; i++) { const t = H - a + i / c * 2 * a; o.push([x + q * Math.cos(t), y + 2 + q * Math.sin(t)]); } return o; };
function clamps(m, xs, y, z, R) {
  plate(m, R, z, CASE, xs.flatMap(x => [{ p: rect(x - 1.85, x + 1.85, y + 3.5, y + 7.2), d: 9, w: BLK, f: HOLE }, { p: key(x, y, .38), d: .5, w: CASE, f: null }]));
  xs.forEach(x => { plate(m, key(x, y, .38), z - .5, CASE, [{ p: key(x, y), d: 10.5, w: BLK, f: HOLE }]); box(m, x - .85, x + .85, y - 1.75, y - .1, z - 11, z - 3, NICK, .2); box(m, x - .75, x + .75, y, y + 2.6, z - 11, z - 1.2, BLK, .4); box(m, x - 1.84, x + 1.84, y + 3.51, y + 4.6, z - 9, z - 1.6, NICK, .1); });
}
/* narrow printed letters, a = turned */
const say = (m, s, x, y, z, h, a = 0) => m.in(g => g.text(s, 0, 0, 0, h, INK), move(x, y, z), rot(2, a), size(.68, 1, 1));
/* colored label on the slope above a row; from = [z, y] of the lower edge, to = of the upper edge */
function label(m, x, from, to, k, s, w = 4.5) {
  m.in(g => { g.box(0, 0, .1, w, 4.3, .4, k, .1); if (s === 'pe') earth(g, 0, 0, .33, 2.6, mat('#17191b', 0, .5)); else say(g, s, 0, 0, .34, 2.75); }, move(x, (from[1] + to[1]) / 2, (from[0] + to[0]) / 2), rot(0, Math.atan2(to[0] - from[0], to[1] - from[1])));
}
/* RJ45 socket, latch at the left, contacts at the right; x, y = middle of the frame, z = its front */
function rj45(m, y, z) {
  const P = [[19.9, 6.1], [12.9, 6.1], [12.9, 3.4], [11.4, 3.4], [11.4, 2.4], [9.7, 2.4], [9.7, -2.4], [11.4, -2.4], [11.4, -3.4], [12.9, -3.4], [12.9, -6.1], [19.9, -6.1]].map(([a, b]) => [a, y + b]);
  m.slab(at2(rr(13.4, 16.2, .3, 2), 16, y), z - 1.7, z, mat('#b9bfc6', .5, .42), { b: .15, nobot: 1, holes: [{ p: P, d: 13, w: BLK, f: HOLE }] });
  m.slab(at2(rr(14.1, 17.1, .4, 2), 16, y), z - .2, z - .15, HOLE, { nobot: 1, holes: [{ p: at2(rr(13.3, 16.1, .3, 2), 16, y), d: .05, f: null }] });
  for (let i = 0; i < 8; i++) m.in(g => g.box(0, 0, 0, .35, .5, 8.5, GOLD), move(18.55, y - 3.57 + i * 1.02, z - 6), rot(1, -.32));
  [5.5, -5.5].forEach(d => box(m, 10.6, 12.3, y + d - 1.6, y + d + 1.6, z - .2, z + .2, LED0, .08));
}
/* side view of the spring terminals: four steps, [z, y] */
const STEP = [[29.9, -39.8], [29.9, -23.4], [31.9, -18.7], [31.9, -5], [33.9, -.3], [33.9, 13.4], [35.9, 18.1], [35.9, 29.4], [37.9, 34.1], [37.9, 45.95], [39.3, 46], [39.5, 46.2], [39.5, 51], [37.5, 52.2]];
/* the eight lamps in their window: [id, x, y] */
const ROW = i => 44.25 - i * 2.57, LAMP = [['us', 38.2, ROW(0)], ['up', 43.1, ROW(0)], ['ebus', 38.2, ROW(1)], ['run', 43.1, ROW(1)]];
function ek1100() {
  const b = new Mesh(), d = new Mesh(); b.at(O); d.at(O, move(0, 8.05, -17.55), SIDE);
  /* left part with the sockets, middle part with the curved front; behind them only a frame */
  const slots = (x0, x1, L, f) => L.map(z => ({ p: rect(x0, x1, ...[f(z), f(z + 4.4)].sort((p, q) => p - q)), d: 1.4, w: IN, f: HOLE })), up = z => -z, id = z => z, A = [-15.4, -7.4], B = [...A, .6, 8.6, 16.6, 24.6];
  hull(b, [[-20.1, -43.4], [1.6, -43.4], [1.6, 55.4], [-20.1, 55.4]], 5, 25, CASE, [0, 1, 2]);
  const arc = Array.from({ length: 13 }, (_, i) => { const y = -41.8 + i / 12 * 62.4; return [40.1 - 310.9 + Math.sqrt(310.9 ** 2 - (y - 22.5) ** 2), y]; });
  hull(b, [[-20.1, -43.4], [31.5, -43.4], [32.7, -42.9], ...arc, [39.2, 21.6], [39.2, 22.8], [40.1, 23.7], [40.1, 55.1], [39.8, 55.4], [-20.1, 55.4]], 25, 34.6, CASE, [0, 20]);
  b.in(m => { plate(m, rect(5, 25, -1.6, 20.1), 55.4, CASE, slots(6.9, 23, A, up)); plate(m, rect(25, 34.6, -39.8, 20.1), 55.4, CASE, slots(26, 30.1, B, up)); }, TOP);
  b.in(m => { plate(m, rect(5, 25, -20.1, 1.6), 43.4, CASE, slots(6.9, 23, A, id)); plate(m, rect(25, 34.6, -20.1, 31.5), 43.4, CASE, slots(26, 30.1, B.slice(0, 5), id)); }, LOW);
  const Y = [28.9, -.6]; plate(b, rect(5, 25, -43.4, 55.4), 1.6, CASE, Y.map(y => ({ p: at2(rr(14.1, 17.1, .4, 2), 16, y), d: 1.7, w: HOLE, f: null }))); Y.forEach(y => rj45(b, y, 1.6));
  box(b, 5, 34.6, 54.1, 55.4, -26.9, -20.1, CASE); box(b, 5, 34.6, -43.4, -42.1, -26.9, -20.1, CASE); box(b, 5, 6.3, 9.9, 54.1, -26.9, -20.1, CASE); box(b, 5, 6.3, -42.1, -25.5, -26.9, -20.1, CASE);
  /* part with the spring terminals; the gap for the rail is 35.4 mm high */
  hull(b, [[-26.9, -40.8], [28.2, -40.8], ...STEP, [-26.9, 52.2], [-26.9, 9.9], [-20.5, 9.9], [-20.5, -25.5], [-26.9, -25.5]], 34.6, 46.3, CASE, [2, 4, 6, 8, 10]);
  /* key and slot that hold the next terminal */
  box(b, 34.6, 36, 52.2, 55.4, -26.9, 33.9, CASE); box(b, 36, 39.8, 53.7, 55.4, -26.9, 33.9, CASE); box(b, 45, 46.3, 52.2, 53.7, -26.9, 33.9, CASE);
  box(b, 34.6, 36, -43.4, -40.8, -26.9, 27.9, CASE); box(b, 36, 39.8, -43.4, -42.2, -26.9, 27.9, CASE); box(b, 45, 46.3, -42.2, -40.8, -26.9, 27.9, CASE);
  const xs = [37, 42], S = STEP; [[-31.6, 0], [-13.2, 2], [5.2, 4], [21.2, 6]].forEach(([y, i]) => clamps(b, xs, y, S[i][0], rect(34.6, 46.3, S[i][1], S[i + 1][1])));
  [[1, PE, 'pe', 'pe'], [3, BLUE, '\u2013', '\u2013'], [5, RED, '+', '+'], [7, RED, '24V', '0V']].forEach(([i, k, s, t]) => { label(b, 37.6, S[i], S[i + 1], k, s); label(b, 42.6, S[i], S[i + 1], t === '0V' ? BLUE : k, t); });
  box(b, 35.35, 39.85, 46.3, 50.7, 39.4, 39.75, ORA, .1); box(b, 40.35, 44.85, 46.3, 50.7, 39.4, 39.75, ORA, .1); say(b, 'X0', 37.6, 48.6, 39.8, 2.9); say(b, '00', 42.6, 48.6, 39.8, 2.9);
  /* window with the lamps */
  plate(b, rect(34.6, 46.3, 34.1, 45.95), 37.9, CASE, [{ p: rect(36.2, 45, 35, 45.8), d: .8, w: WIN, f: WIN }]);
  for (let i = 0; i < 4; i++) { const y = ROW(i), k = i < 2 ? LED0 : LED1; box(b, 37.2, 44.1, y - .95, y + .95, 37, 37.4, LED1); [38.2, 43.1].forEach(x => box(b, x - 1, x + 1, y - .95, y + .95, 37.2, 37.6, k, .06)); }
  /* release tab, E-bus contacts */
  box(b, 44.8, 46.35, -15, -5.4, 26, 33.3, YEL, .3); for (let i = 0; i < 6; i++) box(b, 46.2, 46.6, 22.7 + i * 3.94, 23.7 + i * 3.94, 20, 29, GOLD, .1);
  /* back: stops for the rail, slider of the lock */
  hull(b, [[-20, 7.9], [-20, 12.1], [-26.3, 12.1], [-26.3, 9.9]], 7.5, 11.1, IN); hull(b, [[-20, -23.3], [-26.3, -25.3], [-26.3, -27.4], [-20, -27.4]], 7.5, 11.1, IN); hull(b, [[-20.4, 1.2], [-26.5, -.8], [-26.5, -14.8], [-20.4, -16.8]], 41.4, 46.3, CASE);
  hull(b, [[-20.4, 1.3], [-22.9, 1.3], ...Array.from({ length: 9 }, (_, i) => [-24.6 + 1.7 * (i / 4 - 1) ** 2, 1.3 - i * 2.25]), [-20.4, -16.7]], 5.3, 6.4, CASE);
  b.in(m => m.slab([[-38.6, -18.9], [-22.8, -18.9], [-22.8, -16], ...Array.from({ length: 9 }, (_, i) => { const a = -1.25 + i / 8 * 2.5; return [-23.7 + 3.1 * Math.cos(a), -13.05 + 3.1 * Math.sin(a)]; }), [-22.8, -10.1], [-22.8, 3.3], [-38.6, 3.3]], 20.4, 21.5, STEEL, { nobot: 1, holes: [{ p: circ(1.65, 20, -23.75, -13.05), d: 1, w: STEEL, f: HOLE }] }), rot(1, PI));
  /* yellow disc at the left side that locks the coupler on the rail; around its middle, so that it can turn */
  const pie = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [r * Math.cos(a), r * Math.sin(a)]; }), a0 = .54, a1 = 2.5;
  d.slab(circ(5.25, 40), -5, -2.5, YEL, { b: .3, holes: [{ p: circ(1.75, 24), d: 1, w: YEL, f: IN }] }); d.slab([...pie(6.3, a0, a1, 14), ...pie(5, a0, a1, 14).reverse()], -5, -3.2, YEL, {}); d.slab([...pie(7.2, a0, a1, 14), ...pie(6.2, a0, a1, 14).reverse()], -5, -2.5, YEL, { b: .2 }); d.slab([...pie(7.2, 4.3, 4.58, 3), ...pie(5, 4.3, 4.58, 3).reverse()], -5, -2.5, YEL, { b: .2 });
  b.in(m => say(m, 'EK1100', 0, 0, .05, 2.6, H), move(32.2, -32, 35.33), rot(0, .176)); say(b, 'EtherCAT', 30, 39.5, 40.15, 3.1, H);
  /* lamps that are on: us, up, ebus, run; x1 and x2 = link of the two sockets */
  const lit = [...LAMP.map(([i, x, y]) => [i, x, y, 37.62, 1.9, 1.8]), ...Y.map((y, i) => ['x' + (i + 1), 11.45, y + 5.5, 1.82, 1.6, 3.1])].map(([i, x, y, z, w, h]) => { const m = new Mesh(); m.at(O).box(x, y, z + .03, w, h, .08, LIT); return { mesh: m, id: i, thin: 1, off: true, glow: 1 }; });
  const tag = (x, y, z, n) => [[x - 24.55, y - 6, z - 6.6], n];
  return { parts: [{ mesh: b }, { mesh: d, id: 'lock' }, ...lit], r: 63, mid: [0, 0, 0], sun: -1.15, view: [.5, .22], tags: [tag(16, 28.9, 2, 'x1'), tag(16, -.6, 2, 'x2'), tag(40.6, 39.2, 38, 'leds'), tag(39.5, 24, 36, 'us'), tag(39.5, 8, 34, 'up'), tag(39.5, -10, 32, 'up0'), tag(39.5, -29, 30, 'pe'), tag(3, 8, -17.5, 'lock'), tag(20, -7.8, -24, 'rail')] };
}
window.STModel.MODELS.ek1100 = ek1100;
})();
