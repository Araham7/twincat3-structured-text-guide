/* Beckhoff EK1100: EtherCAT coupler with two RJ45 sockets, 44 x 100 x 68 mm (rounded by the maker; measured: 44.1 x 98.8 x 67 mm). Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Colors, labels and the places of the eight lamps follow the public product photo and the manual, because the CAD file is from 2008 and shows only four round lamps; the window has the place it has on the newer EL terminals (CAD files from 2021). The release tab on the right has the size of the tab of the EL terminals; the depth of the power contacts and the E-bus contacts is estimated.
   Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: { GOLD, H, HOLE, Mesh, PI, STEEL, at2, circ, mat, move, on, rot, rr, bk }, MODELS } = window.STModel;
const { BLUE, CASE, IN, ORA, PE, RED, SIDE, WIN, YEL, box, clamps, glow, hull, label, lamps8, plate, rect, rj45, say, slot } = bk;
/* here x = from the left, y = up, z = to the front, in the numbers of the drawing. The middle of the 35 mm rail is at y = -7.8, its front at z = -20.5 */
const LK = mat('#c98a10', 0, .45), O = move(-24.55, -6, -6.6), TOP = rot(0, -H), LOW = rot(0, H);
/* side view of the spring terminals: four steps, [z, y] */
const S = [[29.9, -39.8], [29.9, -23.4], [31.9, -18.7], [31.9, -5], [33.9, -.3], [33.9, 13.4], [35.9, 18.1], [35.9, 29.4], [37.9, 34.1], [37.9, 45.95], [39.3, 46], [39.5, 46.2], [39.5, 51], [37.5, 52.2]];
/* part with the RJ45 sockets (Y = their middles) and part with the curved front; behind them only a frame. EK1110 uses it as a mirror image */
function sockets(b, Y, rj = []) {
  const slots = (x0, x1, L, f) => L.map(z => ({ p: rect(x0, x1, ...[f(z), f(z + 4.4)].sort((p, q) => p - q)), d: 1.4, w: IN, f: HOLE })), up = z => -z, id = z => z, A = [-15.4, -7.4], B = [...A, .6, 8.6, 16.6, 24.6];
  hull(b, [[-20.1, -43.4], [1.6, -43.4], [1.6, 55.4], [-20.1, 55.4]], 5, 25, CASE, [0, 1, 2]);
  const arc = Array.from({ length: 13 }, (_, i) => { const y = -41.8 + i / 12 * 62.4; return [40.1 - 310.9 + Math.sqrt(310.9 ** 2 - (y - 22.5) ** 2), y]; });
  hull(b, [[-20.1, -43.4], [31.5, -43.4], [32.7, -42.9], ...arc, [39.2, 21.6], [39.2, 22.8], [40.1, 23.7], [40.1, 55.1], [39.8, 55.4], [-20.1, 55.4]], 25, 34.6, CASE, [0, 20]);
  b.in(m => { plate(m, rect(5, 25, -1.6, 20.1), 55.4, CASE, slots(6.9, 23, A, up)); plate(m, rect(25, 34.6, -39.8, 20.1), 55.4, CASE, slots(26, 30.1, B, up)); }, TOP);
  b.in(m => { plate(m, rect(5, 25, -20.1, 1.6), 43.4, CASE, slots(6.9, 23, A, id)); plate(m, rect(25, 34.6, -20.1, 31.5), 43.4, CASE, slots(26, 30.1, B.slice(0, 5), id)); }, LOW);
  plate(b, rect(5, 25, -43.4, 55.4), 1.6, CASE, Y.map(y => ({ p: at2(rr(14.1, 17.1, .4, 2), 16, y), d: 1.7, w: HOLE, f: null }))); Y.forEach(y => rj45(b, 16, y, 1.6, 1, ...rj));
  box(b, 5, 34.6, 54.1, 55.4, -26.9, -20.1, CASE); box(b, 5, 34.6, -43.4, -42.1, -26.9, -20.1, CASE); box(b, 5, 6.3, 9.9, 54.1, -26.9, -20.1, CASE); box(b, 5, 6.3, -42.1, -25.5, -26.9, -20.1, CASE);
  /* back: stops for the rail, spring */
  hull(b, [[-20, 7.9], [-20, 12.1], [-26.3, 12.1], [-26.3, 9.9]], 7.5, 11.1, IN); hull(b, [[-20, -23.3], [-26.3, -25.3], [-26.3, -27.4], [-20, -27.4]], 7.5, 11.1, IN);
  hull(b, [[-20.4, 1.3], [-22.9, 1.3], ...Array.from({ length: 9 }, (_, i) => [-24.6 + 1.7 * (i / 4 - 1) ** 2, 1.3 - i * 2.25]), [-20.4, -16.7]], 5.3, 6.4, CASE);
}
/* yellow disc that locks the coupler on the rail; around its middle, so that it can turn. It lies from z = -5 to -2.5 */
function lock(d, YEL = LK) {
  const pie = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [r * Math.cos(a), r * Math.sin(a)]; }), a0 = .54, a1 = 2.5;
  d.slab(circ(5.25, 40), -5, -2.5, YEL, { b: .3, holes: [{ p: circ(1.75, 24), d: 1, w: YEL, f: IN }] }); d.slab([...pie(6.3, a0, a1, 14), ...pie(5, a0, a1, 14).reverse()], -5, -3.2, YEL, {}); d.slab([...pie(7.2, a0, a1, 14), ...pie(6.2, a0, a1, 14).reverse()], -5, -2.5, YEL, { b: .2 }); d.slab([...pie(7.2, 4.3, 4.58, 3), ...pie(5, 4.3, 4.58, 3).reverse()], -5, -2.5, YEL, { b: .2 });
}
const LOCK = on(move(0, 8.05, -17.55), SIDE), Y = [28.9, -.6];
function draw(b, d) {
  sockets(b, Y); d.in(lock, LOCK);
  /* part with the spring terminals; the gap for the rail is 35.4 mm high */
  hull(b, [[-26.9, -40.8], [28.2, -40.8], ...S, [-26.9, 52.2], [-26.9, 9.9], [-20.5, 9.9], [-20.5, -25.5], [-26.9, -25.5]], 34.6, 46.3, CASE, [2, 4, 6, 8, 10]);
  /* key and slot that hold the next terminal */
  box(b, 34.6, 36, 52.2, 55.4, -26.9, 33.9, CASE); box(b, 36, 39.8, 53.7, 55.4, -26.9, 33.9, CASE); box(b, 45, 46.3, 52.2, 53.7, -26.9, 33.9, CASE);
  box(b, 34.6, 36, -43.4, -40.8, -26.9, 27.9, CASE); box(b, 36, 39.8, -43.4, -42.2, -26.9, 27.9, CASE); box(b, 45, 46.3, -42.2, -40.8, -26.9, 27.9, CASE);
  [[-31.6, 0, -35.5], [-13.2, 2, -17.2], [5.2, 4, 1.4], [21.2, 6]].forEach(([y, i, p]) => clamps(b, [37, 42], y, S[i][0], rect(34.6, 46.3, S[i][1], S[i + 1][1]), [[2, 1, 2], .05, 5.35, 1.85], CASE, p ? [slot(43.8, p)] : []));
  [[1, PE, 'pe', 'pe'], [3, BLUE, '\u2013', '\u2013'], [5, RED, '+', '+'], [7, RED, '24V', '0V']].forEach(([i, k, s, t]) => { label(b, 37.7, S[i], S[i + 1], k, s, 4.6, 2.35); label(b, 42.8, S[i], S[i + 1], t === '0V' ? BLUE : k, t, 4.6, 2.35); });
  box(b, 35.35, 39.85, 46.3, 50.7, 39.4, 39.75, ORA, .1); box(b, 40.35, 44.85, 46.3, 50.7, 39.4, 39.75, ORA, .1); say(b, 'X0', 37.6, 48.6, 39.8, 2.5); say(b, '00', 42.6, 48.6, 39.8, 2.5);
  /* window with the lamps, release tab, E-bus contacts, slider of the lock */
  plate(b, rect(34.6, 46.3, 34.1, 45.95), 37.9, CASE, [{ p: rect(36.2, 45, 35, 45.8), d: .8, w: WIN, f: WIN }]); const p = lamps8(b, 36.3, 40.39, 37.1);
  box(b, 44.8, 46.35, -15, -5.4, 26, 33.3, YEL, .3); for (let i = 0; i < 6; i++) box(b, 46.1, 47.3, 22.25 + i * 3.94, 24.2 + i * 3.94, 21, 29, bk.CONT, .3);
  hull(b, [[-20.4, 1.2], [-26.5, -.8], [-26.5, -14.8], [-20.4, -16.8]], 41.4, 46.3, CASE);
  b.in(m => m.slab([[-38.6, -18.9], [-22.8, -18.9], [-22.8, -16], ...Array.from({ length: 9 }, (_, i) => { const a = -1.25 + i / 8 * 2.5; return [-23.7 + 3.1 * Math.cos(a), -13.05 + 3.1 * Math.sin(a)]; }), [-22.8, -10.1], [-22.8, 3.3], [-38.6, 3.3]], 20.4, 21.5, STEEL, { nobot: 1, holes: [{ p: circ(1.65, 20, -23.75, -13.05), d: 1, w: STEEL, f: HOLE }] }), rot(1, PI));
  b.in(m => say(m, 'EK1100', 0, 0, .05, 2.6, H), move(32.2, -32, 35.33), rot(0, .176)); say(b, 'EtherCAT', 30, 39.5, 40.15, 3.1, H);
  /* lamps: us, up, ebus, run; x1 and x2 = link of the two sockets */
  return [['us', 'g', p[0]], ['up', 'g', p[1]], ['ebus', 'g', p[2]], ['run', 'g', p[3]], ...Y.map((y, i) => ['x' + (i + 1), 'g', [11.45, y + 5.5, 1.82, 1.6, 3.1]])];
}
const tag = (x, y, z, n) => [[x - 24.55, y - 6, z - 6.6], n];
MODELS.ek1100 = () => { const b = new Mesh(), d = new Mesh(); b.at(O); d.at(O); const L = draw(b, d); return { parts: [{ mesh: b }, { mesh: d, id: 'lock' }, ...glow(L, O)], r: 63, mid: [0, 0, 0], sun: -1.15, view: [.5, .22], tags: [tag(16, 28.9, 2, 'x1'), tag(16, -.6, 2, 'x2'), tag(40.6, 40.4, 38, 'leds'), tag(39.5, 24, 36, 'us'), tag(39.5, 8, 34, 'up'), tag(39.5, -10, 32, 'up0'), tag(39.5, -29, 30, 'pe'), tag(3, 8, -17.5, 'lock'), tag(20, -7.8, -24, 'rail')] }; };
Object.assign(bk, { ek1100: draw, lock, sockets });   // used by ek1110.js and beckhoff-station.js
})();
