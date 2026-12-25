/* Beckhoff CU8130-0240: battery-backed UPS, 24 V DC, 30 Wh, 100 x 100 x 88 mm. Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Case, brushed aluminum front with the connectors, dark battery cover (a part of its own, it can be taken off), lamps. Colors and printed words follow the public product photo; the name of the maker is left out. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: K, MODELS } = window.STModel, { GOLD, H, HOLE, Mesh, NICK, PI, at2, bk, circ, earth, mat, move, pan, rot, rr } = K, { box, hull, plate, rect, say } = bk;
const CASE = mat('#434241', .15, .5), WHITE = mat('#cfd1d2', .6, .34), DARK = mat('#3e3d3c', 0, .52), DIN = mat('#2c2e31', 0, .5), RED = mat('#b3301f', 0, .45), CON = mat('#3c3e40', 0, .5), BLACK = mat('#141517', 0, .5), HOLEK = mat('#101112', 0, .6), TONGUE = mat('#eceae4', 0, .4), METAL = mat('#cfd5da', .7, .3), TX = mat('#b9b9b7', .7, .35), Y0 = -3.5, Y1 = 96.5;
/* star hole of a screw head */
const star = r => Array.from({ length: 24 }, (_, i) => { const q = r * (.86 + .14 * Math.cos(i * PI / 2)); return [q * Math.cos(i * PI / 12), q * Math.sin(i * PI / 12)]; });
/* outline [x, z] pulled along y */
const up = (m, P, y0, y1, k, e) => m.in(g => g.slab(P.map(([x, z]) => [x, -z]).reverse(), y0, y1, k, e), rot(0, -H));
const SCREWS = [[51, 92.5], [81, .3]];
function body(m) {
  /* bent sheet, open at the front, above and below */
  const arc = (x, z, r, a) => Array.from({ length: 7 }, (_, i) => [x + r * Math.cos(a + i / 6 * H), z + r * Math.sin(a + i / 6 * H)]);
  up(m, [[91.6, 72.6], [91.6, -2.4], ...arc(89.7, -2.4, 1.9, -H).reverse(), ...arc(.1, -2.4, 1.9, PI).reverse(), [-1.8, 72.6], [-5, 72.6], ...arc(-.3, -2.7, 4.7, PI), ...arc(90.3, -2.7, 4.7, -H), [95, 72.6]], Y0, Y1, CASE);
  /* white box: its upper and lower faces have air slots at both edges */
  const z0 = -4.2, z1 = 72.2, x0 = -1.75, x1 = 40.7; m.slab(at2(rr(x1 - x0, 99.4, 1.2, 3), (x0 + x1) / 2, 46.5), 10, z1, WHITE, { b: .5, nobot: 1, holes: [{ p: rect(5.05, 15.8, 53.2, 65.7), d: 13, w: METAL, f: BLACK }, { p: rect(4.55, 27.45, 3.4, 48.2), d: 4, w: CON, f: CON }] });
  box(m, x0, x1, Y0 + .3, Y1 - .3, z0, 10, WHITE);
  for (const s of [1, -1]) for (let i = 0; i < 7; i++) for (const e of [0, 1]) { const z = -1.5 + i * 10.6, P = e ? [[x1, z - 2.4], [x1, z + 2.4], [37, z + 1.7], [37, z - 1.7]] : [[x0, z + 2.4], [x0, z - 2.4], [2, z - 1.7], [2, z + 1.7]]; if (z + 2.4 < 70) m.in(g => g.patch(s > 0 ? P.map(([x, w]) => [x, -w]).reverse() : P, .03, HOLE), move(0, s > 0 ? Y1 - .3 : Y0 + .3, 0), rot(0, -s * H)); }
  /* lamps, USB-B socket */
  [80.4, 75.4, 70.3].forEach(y => box(m, 4.45, 5.95, y - .75, y + .75, z1 - .1, z1 + .15, bk.LED1, .05));
  m.slab(rect(4.75, 16.1, 52.9, 66), z1 - .1, z1 + .05, HOLEK, { nobot: 1, holes: [{ p: rect(5.1, 15.75, 53.25, 65.65), d: .15, w: HOLEK, f: null }] }); m.slab(rect(5.05, 15.8, 53.2, 65.7), z1 - .3, z1 + .12, METAL, { nobot: 1, holes: [{ p: [[6.4, 55], [12.2, 55], [14.2, 57], [14.2, 61.9], [12.2, 63.9], [6.4, 63.9]], d: 9, w: BLACK, f: BLACK }] }); box(m, 8.7, 11.9, 56.7, 62.3, z1 - 9, z1 - 1, TONGUE, .3); [58.3, 60.8].forEach(y => box(m, 8.4, 8.72, y - .45, y + .45, z1 - 8, z1 - 1.3, GOLD));
  [[8, 11.7, 63.9, 65.5], [8, 11.7, 53.4, 55], [14.2, 15.6, 57.7, 61.2]].forEach(q => box(m, ...q, z1, z1 + .22, METAL, .1));
  /* 18-pin connector */
  const pins = [], X = [7.6, 22.8]; for (let i = 0; i < 9; i++) for (const x of X) pins.push([x, 41.1 - i * 3.81]);
  m.slab(rect(4.6, 27.4, 3.45, 48.15), z1 - .4, z1 + .25, CON, { nobot: 1, b: .15, holes: [...pins.map(([x, y]) => ({ p: rect(x - 2.35, x + 3.4, y - 1.65, y + 1.65), d: 7, w: BLACK, f: BLACK })), ...X.flatMap(x => [45.6, 6.1].map(y => ({ p: circ(1.22, 18, x, y), d: 3, w: CON, f: HOLE }))), ...[45.8, 5.9].map(y => ({ p: rect(11.75, 17.75, y - 1.4, y + 1.4), d: 3, w: CON, f: HOLE }))] });
  pins.forEach(([x, y], i) => { m.slab(circ(1.12, 18, x, y), z1 - 7, z1 - 2.4, BLACK, { nobot: 1, holes: [{ p: circ(.85, 18, x, y), d: 2, w: METAL, f: BLACK }] }); box(m, x - .32, x + .32, y - .32, y + .32, z1 - 7, z1 - 1, METAL, .1); box(m, x + 1.55, x + 2.15, y - 1.6, y + 1.6, z1 - 7, z1 - .4, CON); say(m, '' + (i % 2 ? i / 2 + 9.5 : i / 2 + 1), i % 2 ? 18.2 : 13.2, y, z1 + .28, 2.4, 0, '#e4e6e6'); });
  /* printed words: beside every pin its name, '' = functional earth */
  const w = (s, x, y, h) => say(m, s, x, y, z1 + .03, h), fe = (x, y) => { const k = mat('#2b2d2f', 0, .5); m.slab([...arc(x, y - .55, 1.3, 0), ...arc(x, y - .55, 1.3, H), ...[...arc(x, y - .55, 1.16, 0), ...arc(x, y - .55, 1.16, H)].reverse()], z1, z1 + .03, k, { nobot: 1 }); earth(m, x, y + .1, z1 + .04, 1.9, k); };
  w('Uin', 8.5, 80.4, 1.75); w('Uout', 9, 75.4, 1.75); w('DIAG', 9.3, 70.3, 1.75); w('X101', 9.1, 51.1, 1.8); w('X102', 9.1, .9, 1.8); w('CU8130-0240', 10.7, 85.8, 2.05);
  ['Uin', '0V', '', 'U1out', '0V', '', 'U2out', '0V', ''].forEach((s, i) => { const y = 41.1 - i * 3.81; if (s) w(s, s.length > 3 ? 1.75 : 2.75, y, 1.4); else fe(2.4, y); });
  [['P SHDN', 31.1], ['UPS EN', 31], ['NC', 29.6], ['NC', 29.6], ['P FAIL', 30.6], ['0V', 29.7], ['UPS RDY', 31.5], ['0V', 29.7], ['', 30.1]].forEach(([s, x], i) => { const y = 41.1 - i * 3.81; if (s) w(s, x, y, 1.5); else fe(x, y); });
  /* screws at both sides */
  [[-5, -H], [95, H]].forEach(([x, a]) => [86, 7].forEach(y => m.in(g => g.slab(circ(2.75, 24), -.1, .02, NICK, { nobot: 1, holes: [{ p: circ(1.1, 6), d: .1, w: NICK, f: HOLE }] }), move(x, y, 47), rot(1, a))));
  /* back: two holders for the rail and two red springs */
  for (const x of [4, 56]) {
    const c = 3, f = (P, a, b) => m.in(g => g.slab(P.map(([p, q]) => [-p, q]).reverse(), -b, -a, DIN, { b: .3 }), rot(1, PI));
    f([[x + c, -3.3], [x + 30 - c, -3.3], [x + 30, -.3], [x + 30, 11], [x, 11], [x, -.3]], -15.4, -7.3); f(rect(x, x + 30, 11, 51), -11.4, -7.3); f([[x, 51], [x + 30, 51], [x + 30, 61.7], [x + 30 - c, 64.7], [x + c, 64.7], [x, 61.7]], -15.4, -7.3);
    for (const q of [x + 3, x + 17]) hull(m, [[-11.4, 51], [-15.3, 51], [-13.2, 48], [-11.4, 50]], q, q + 10, DIN);
    for (const [q, y] of [[x + 6, 57.7], [x + 24, 57.7], [x + 15, 3.7]]) m.in(g => pan(g, 0, 0, 0, 3.8, DARK), move(q, y, -12.75), rot(1, PI));
  }
  const arch = (y, s) => { const T = [[0, -7.6], [7.2, -7.6], [9.5, -8.6], [14, -11.6], [18.3, -13.9], [21.3, -14.4], [23.6, -13.6], [25.4, -10.8], [26.6, -7.7], [27.4, -7.6]], Q = T.map(([a, z]) => [z, y + s * a]), I = Q.map(([z, a]) => [z - .35, a]); const P = [...I, ...Q.slice().reverse()]; hull(m, s > 0 ? P.reverse() : P, 39, 51, RED); m.in(g => pan(g, 0, 0, 0, 2.6, NICK), move(45, y + s * 2.6, -7.95), rot(1, PI)); };
  arch(2.7, 1); arch(64.6, -1);
}
function cover(m) {
  /* the two screws sit in round notches of the edge */
  const y0 = -3.2, y1 = 96.2, notch = (x, y, e, a) => Array.from({ length: 19 }, (_, i) => { const t = a - (e + i / 18 * (PI - 2 * e)); return [x + 4.7 * Math.cos(t), y + 4.7 * Math.sin(t)]; }), [A, C] = SCREWS;
  m.slab(rect(40.9, 91.3, y0, y1), -4.2, 71, DARK, { b0: .5 }); m.slab([[40.9, y0], ...notch(...C, Math.asin((y0 - C[1]) / 4.7), PI), [91.3, y0], [91.3, y1], ...notch(...A, -Math.asin((y1 - A[1]) / 4.7), 0), [40.9, y1]], 71, 72.6, DARK, { nobot: 1, b: .3 });
  SCREWS.forEach(([x, y]) => { m.in(g => g.slab(circ(3.6, 30), 0, 1.7, TX, { b: .3, nobot: 1, holes: [{ p: star(2), d: 1.2, w: TX, f: HOLE }] }), move(x, y, 71)); });
  [[0, 0, '#575655'], [-.22, .22, '#242423'], [-.1, .1, '#3b3a39']].forEach(([a, b, c], i) => { say(m, '30', 79 + a, 32 + b, 72.62 + i * .02, 24, 0, c); say(m, 'Wh', 84.3 + a, 11.5 + b, 72.62 + i * .02, 7.9, 0, c); });
}
MODELS.cu8130_0240 = () => {
  const B = move(-45, -46.5, -28.6), made = f => { const m = new Mesh(); m.at(B); f(m); return m; };
  return { parts: [{ mesh: made(body) }, { mesh: made(cover), id: 'cover' }, ...bk.glow([['uin', 'l'], ['uout', 'l'], ['diag', 'l']].map(([id, c], i) => [id, c, [5.2, [80.4, 75.4, 70.3][i], 72.35, 1.5, 1.5]]), B)], r: 80, mid: [0, 0, 0], sun: -.5, view: [-.55, .2], tags: [[[-40, 28.8, 44], 'leds'], [[-34.5, 12.9, 44], 'usb'], [[-29, -20.7, 44], 'x102'], [[21, 0, 44], 'battery'], [[0, -16, -44], 'rail']] };
};
})();
