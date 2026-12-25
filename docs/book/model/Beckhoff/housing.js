/* Beckhoff: tools and the housing that the EtherCAT Terminals share, 12 x 100 x 68 mm (measured: 14.8 x 100 x 67.8 mm with the keys at the left side; 69 mm deep with 16 terminal points). Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Two fronts: 8 terminal points with colored labels, or 16 small ones with a name plate. The CAD files are plain grey and leave out the lamps, the power contacts and the E-bus contacts: they follow the public product photos, as all colors, lamps and printed signs do; their depth is estimated, and the E-bus contacts stick out 1 mm at the right side. The name of the maker is left out.
   Load it after viewer.js and before the other files of this folder. MIT License. */
(() => {
'use strict';
const K = window.STModel.kit, { BLK, GOLD, H, HOLE, ID, Mesh, NICK, PI, TAU, at2, circ, earth, mat, move, rot, rr, size } = K;
const CASE = mat('#dcddda', 0, .48), IN = mat('#c4c6c4', 0, .6), YEL = mat('#d99204', 0, .45), ORA = mat('#c4761f', 0, .5), RED = mat('#b51c2b', 0, .5), BLUE = mat('#4a8cca', 0, .5), PE = mat('#9c861c', 0, .5), GRY = mat('#a5a29d', 0, .5), LED0 = mat('#8fae24', 0, .3), LED1 = mat('#4c5258', 0, .3), OFF = mat('#23282a', 0, .3), WIN = mat('#bcc0c0', 0, .5), SLATE = mat('#4d5659', 0, .5), PIT = mat('#8d9089', 0, .55), SQ = mat('#474d49', 0, .6), DARK = mat('#5f6566', .2, .5), PITS = mat('#2f3536', 0, .6), CONT = mat('#cfbf8c', .3, .4), INK = '#17191b', STEELY = mat('#bcc3c8', .35, .42);
const LIT = { g: mat('#58b444', 0, .25), r: mat('#d8363e', 0, .25), y: mat('#e0c848', 0, .25), l: mat('#b0ff34', 0, .2) }, SIDE = rot(1, -H);
/* x = from the left, y = up, z = to the front */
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
/* keyhole: circle R with a small circle q, d above it; e = wider */
const key = (x, y, [R0, q0, d], e = 0) => { const R = R0 + e, q = q0 + e, a = PI - Math.acos((q * q + d * d - R * R) / (2 * d * q)), b = 2 * Math.acos((R * R + d * d - q * q) / (2 * d * R)), n = 18, c = 7, o = []; for (let i = 0; i <= n; i++) { const t = H + b / 2 + i / n * (TAU - b); o.push([x + R * Math.cos(t), y + R * Math.sin(t)]); } for (let i = 0; i <= c; i++) { const t = H - a + i / c * 2 * a; o.push([x + q * Math.cos(t), y + d + q * Math.sin(t)]); } return o; };
/* one row of spring terminals: a square hole for the screwdriver and a round one for the wire. y = middle of the round hole, R = outline of the face, f = [keyhole, x and y of the square, half its size], slot = more holes, g = one color for the inside, without the metal springs */
function clamps(m, xs, y, z, R, f, k = CASE, slot = [], g = 0) {
  const [h, dx, dy, s] = f;
  plate(m, R, z, k, [...xs.flatMap(x => [{ p: rect(x + dx - s, x + dx + s, y + dy - s, y + dy + s), d: g ? 4 : 9, w: g || DARK, f: g || PITS }, { p: key(x, y, h, .35), d: .5, w: k, f: null }]), ...slot]);
  xs.forEach(x => { plate(m, key(x, y, h, .35), z - .5, k, [{ p: key(x, y, h), d: g ? 4 : 10.5, w: g || DARK, f: g || HOLE }]); if (g) return; box(m, x - .85, x + .85, y - 1.75, y - .1, z - 11, z - 3, NICK, .2); box(m, x - .75, x + .75, y, y + 2.6, z - 11, z - 1.2, DARK, .4); box(m, x + dx - s + .01, x + dx + s - .01, y + dy - s + .01, y + dy - s + 1.1, z - 9, z - 1.6, NICK, .1); });
}
/* place where the power contact of the next terminal goes in */
const slot = (x, y, k = CASE) => ({ p: rect(x, x + 2.4, y - .6, y + .6), d: 3, w: k, f: IN });
/* narrow printed letters, a = turned */
const say = (m, s, x, y, z, h, a = 0, c = INK) => m.in(g => g.text(s, 0, 0, 0, h, c), move(x, y, z), rot(2, a), size(.68, 1, 1));
/* label on the slope from [z, y] of the lower edge to [z, y] of the upper edge */
function label(m, x, from, to, k, s, w = 4.5, h = 2.75) {
  /* the slope looks down, so it gets a lighter color */
  k = k.map((c, i) => i < 3 ? Math.min(1, c * 1.22) : c); m.in(g => { g.box(0, 0, .1, w, 4.2, .4, k, .1); if (s === 'pe') earth(g, 0, 0, .33, 2.6, mat('#17191b', 0, .5)); else if (s) say(g, s, 0, 0, .34, h); }, move(x, (from[1] + to[1]) / 2, (from[0] + to[0]) / 2), rot(0, Math.atan2(to[0] - from[0], to[1] - from[1])));
}
/* RJ45 socket; x, y = middle of the frame, z = its front, s = 1: latch at the left, contacts at the right; s = -1: the other way round. fr = color of the frame, up and lo = its two lamps */
function rj45(m, x, y, z, s = 1, fr = STEELY, up = LED0, lo = LED0) {
  const P = [[3.9, 6.1], [-3.1, 6.1], [-3.1, 3.4], [-4.6, 3.4], [-4.6, 2.4], [-6.3, 2.4], [-6.3, -2.4], [-4.6, -2.4], [-4.6, -3.4], [-3.1, -3.4], [-3.1, -6.1], [3.9, -6.1]].map(([a, b]) => [x + s * a, y + b]), F = (e, r) => at2(rr(13.4 + e, 16.2 + e, r, 2), x, y);
  m.slab(F(0, .3), z - 1.7, z, fr, { b: .15, nobot: 1, holes: [{ p: P, d: 13, w: BLK, f: HOLE }] });
  m.slab(F(.8, .4), z - .2, z - .15, HOLE, { nobot: 1, holes: [{ p: F(-.1, .3), d: .05, f: null }] });
  for (let i = 0; i < 8; i++) m.in(g => g.box(0, 0, 0, .35, .5, 8.5, GOLD), move(x + s * 2.55, y - 3.57 + i * 1.02, z - 6), rot(1, -.32 * s));
  [5.5, -5.5].forEach(d => box(m, x - s * 4.55 - .85, x - s * 4.55 + .85, y + d - 1.6, y + d + 1.6, z - .2, z + .2, d > 0 ? up : lo, .08));
}
/* window with 4 x 2 lamps, x = its left edge, y = middle, z = bottom of the window; e and c = color of a lamp that is off and of the bar between two lamps. It gives the places of the 8 lamps, row by row */
function lamps8(m, x, y, z, e = OFF, c = LED1) {
  const o = []; for (let i = 0; i < 4; i++) { const Y = y + 3.86 - i * 2.62; box(m, x + 1, x + 7.5, Y - .95, Y + .95, z - .2, z + .3, c); for (const X of [x + 2, x + 6.5]) { box(m, X - 1, X + 1, Y - .95, Y + .95, z, z + .5, e, .06); o.push([X, Y, z + .52, 1.9, 1.8]); } } return o;
}
/* lamps that are on: [id, color, [x, y, z, w, h]] */
const glow = (L, base) => L.map(([id, c, [x, y, z, w, h]]) => { const m = new Mesh(); m.box(x, y, z + .03, w, h, .08, LIT[c]); return { mesh: m, id, thin: 1, off: true, glow: 1, base }; });
/* ---------- EtherCAT Terminal ---------- */
/* here y = 0 is the middle of the 35 mm rail and z = 0 its front */
const F8 = [[2.1, 1.1, 2.1], .15, 5.8, 1.87], X8 = [2.5, 7.5], Y8 = [-23.7, -5.3, 13.1, 29.1], Y16 = [-29.45, -22.45, -15.45, -4.95, 2.05, 12.95, 19.75, 27.15];
/* the hollow for a label between two steps, a = depth of the lower step, y = its end */
const pocket = (a, y) => [[a, y], [a - .5, y + .3], [a - 1.4, y + .5], [a + .4, y + 4.8], [a + .7, y + 4.8], [a + 1.2, y + 4.3], [a + 2, y + 4.4]], BACK = [[-6.4, 60], [-6.4, 22], [-7.1, 20.7], [-7.4, 19.7], [-6.9, 18.2], [-5.4, 17.7], [0, 17.7], [0, -17.7], [-5.4, -17.7], [-6.9, -18.2], [-7.4, -19.7], [-7.1, -20.7], [-6.4, -22]];
/* o: k color of the case, hd = 16 points, name, bz = [color, text, text], rows = labels from top to bottom, num = numbers at the 8 points, back and frame = colors behind and around the 16 lamps, off = a lamp that is off, sq = inside of the points, sfx = sign after each number, latch = color of the release tab, blank = no lamps, in = contacts at the left side. It gives the places of the lamps */
function terminal(m, o) {
  const k = o.k || CASE, pits = o.pit || PIT, sq = o.sq || SQ, x2 = o.sfx || '', TAG = [3.2, 8.4], L = 48.4, T = 54.4;
  const steps = o.hd ? [[50.4, -32, -11.1], [52.4, -10.3, 6.5], [54.4, 7.2, 24.1], [56.4, 24.9, 31.6], [58.4, 32.3, 54.2]] : [[50.4, -32, -15.4], [52.4, -11, 3], [54.4, 7.4, 21.4], [56.4, 25.8, 37.4], [58.4, 41.8, 54.2]], P = [[-6.4, -32.4]], skip = [], hollow = [];
  P.push([49.7, -32.4]);
  steps.forEach(([z, a, b], i) => { skip.push(P.length); P.push([z, a]); if (o.hd && i < 4) P.push([z, b]); else { P.push(...pocket(z, b).slice(0, i < 4 ? 6 : 7)); hollow.push([z, b]); } });
  P.push([60.4, 59.2], [59.4, 60], ...BACK); hull(m, P, 0, 12, k, skip);
  hollow.forEach(([a, y]) => [0, 11.5].forEach(x => hull(m, [[a - 1.4, y], [a, y], [a - .2, y + .9], [a + .5, y + 3.4], [a + 1.9, y + 4.1], [a + 2, y + 4.4], [a + .5, y + 4.9]], x, x + .5, k)));
  hull(m, [[.01, 9], [-6, 7], [-6, -7], [.01, -9]], 6.8, 12, k);
  /* keys and slots that join the terminals, above and below */
  const V = (x0, x1, y0, y1, t) => { box(m, x0, x1, y0, y1, -6.4, T, k, .1); const q = o.hd && x0 > 8 && x0 < 9 ? .1 : 0; box(m, x0, x1, 27.6 - y1 + q, 27.6 - y0, -6.4, L, k, .1); };
  V(-2.8, -1.7, 60.8, 63.8); V(-1.8, o.hd ? 1.2 : 5, 62.4, 63.8); V(0, 1.2, 59.9, 62.5); if (o.hd) { V(6.8, 8.4, 59.9, 63.4); V(8.3, 10.5, 59.9, 60.6); V(10.5, 12, 59.9, 62.1); } else { V(7, 10.5, 59.9, 60.6); V(10.4, 12, 59.9, 62.2); }
  /* contacts: E-bus at the right side, power at the left side */
  for (let i = 0; i < 6; i++) box(m, 11.5, 13, 29.95 + i * 4, 31.9 + i * 4, 43, 51, CONT, .3);
  if (o.in !== 0) [9.2, -9.3].forEach(y => box(m, -2.6, .1, y - .4, y + .4, 43, 49.5, GOLD, .1));
  /* label in front, name plate, lamps */
  const [bk, t1, t2] = o.bz || [GRY], tp = [57, 54.7], tq = [58.8, 59]; TAG.forEach((x, j) => label(m, x, tp, tq, bk, j ? t2 : t1, 4.6, 2.35));
  const top = steps[4], face = rect(0, 12, top[1], top[2]); let out = [];
  if (o.hd) hull(m, [[57.9, 59.8], [60.3, 59.5], [61.5, 63], [61.4, 63.7], [60.9, 63.8], [60.5, 62.9]], 0, 9, k);
  if (o.hd) {
    if (o.name) m.in(g => say(g, o.name, 0, 0, .06, 2.5), move(4.7, 61.25, 60.9), rot(0, .33));
    plate(m, face, 58.4, k, [{ p: rect(2.9, 9.7, 32.5, 53.6), d: .9, w: k, f: o.frame || SLATE }]);
    if (!o.blank) { box(m, 3.8, 8.95, 32.9, 53.15, 57.4, 57.62, o.back || WIN); for (let i = 0; i < 16; i++) { const c = i > 7, X = c ? 8.07 : 4.68, Y = 52.15 - (i % 8) * 2.6; box(m, X - .87, X + .87, Y - .93, Y + .93, 57.4, 57.75, o.off || OFF, .06); out.push([X, Y, 57.78, 1.66, 1.78]); say(m, (i + 1) + x2, c ? 10.75 : 1.9, Y, 58.43, 1.3); } }
    /* 16 terminal points */
    steps.slice(0, 4).forEach(([z, a, b]) => { const Y = Y16.filter(y => y > a && y < b), h = Y.flatMap(y => [2.6, 7.8].flatMap((x, j) => [{ p: rect(x - 1.4 + (j ? -.1 : 0), x + (j ? 1 : 1.05), y + 2.25, y + 4.4), d: 5, w: sq, f: sq }, { p: circ(2.02, 24, x, y), d: .35, w: k, f: null }]));
      plate(m, rect(0, 12, a, b), z, k, [...h, ...[9.2, -9.3].filter(y => y > a && y < b).map(y => slot(9.5, y, k))]);
      Y.forEach(y => [2.6, 7.8].forEach((x, j) => { plate(m, circ(2.02, 24, x, y), z - .35, k, [{ p: circ(1.82, 24, x, y), d: 1.7, w: pits, f: pits }]); box(m, x - .7, x + .7, y - .7, y + .7, z - 2.6, z - 1.7, sq); const i = 8 - Y16.indexOf(y) + j * 8; say(m, i + x2, x - 2.05, y + 2.05, z + .03, 1.25); })); });
    box(m, 10.9, 11.95, -2.4, 1.95, 46.4, 53.2, o.latch || YEL, .1);
  } else {
    plate(m, face, 58.4, k, [{ p: rect(1, 10.1, 42.9, 53.7), d: .5, w: WIN, f: WIN }]); out = lamps8(m, 1.7, 48.35, 57.9, o.off, o.bar);
      Y8.forEach((y, i) => { const [z, a, b] = steps[i]; clamps(m, X8, y, z, rect(0, 12, a, b), F8, k, [9.2, -9.3].filter(q => q > a && q < b).map(q => slot(9.5, q, k)), o.plain); if (o.num) X8.forEach((x, j) => say(m, '' + (4 - i + j * 4), x - 1.55, y + 2.75, z + .03, 1.35)); const r = (o.rows || [])[3 - i] || [], q = [[z - 1.4, b + .5], [z + .4, b + 4.8]]; TAG.forEach((x, j) => { const s = r[j]; label(m, x, ...q, s === '24V' || s === '+' ? RED : s === '0V' || s === '\u2013' ? BLUE : o.free || GRY, s, 4.6, 2.35); }); });
      box(m, 10.55, 11.95, -6.8, 2.75, 46.4, 53, o.latch || YEL); box(m, 10.55, 11.95, -6.8, -.9, 53, 53.5, o.latch || YEL, .1); [[-6.6, -2.2], [-.5, 1.4]].forEach(([a, b]) => box(m, 10.2, 10.6, a, b, 46.4, 52.45, HOLE)); if (o.name) say(m, o.name, o.nx || 3.6, -27.9, 50.43, 2.1);
  }
  return out;
}
/* one terminal alone */
const EL = {}, OF = [-4.6, -13.8, -27], tag = (x, y, z, n) => [[x + OF[0], y + OF[1], z + OF[2]], n];
const solo = o => () => { const b = new Mesh(), B = move(...OF), extra = o.more ? new Mesh() : null; b.at(B); const p = o.draw ? o.draw(b) : terminal(b, o); if (extra) { extra.at(B); o.more(extra); } return { parts: [{ mesh: b }, ...(extra ? [{ mesh: extra, id: 'cover', off: true, thin: 1 }] : []), ...glow(o.lit.map(([id, c, i]) => [id, c, p[i]]), B)], r: 62, mid: [o.wide || 0, 0, 0], sun: -.5, view: [-.55, .2], tags: [tag(6, 43, 58, 'leds'), tag(5, 5, 54, 'points'), tag(6, 57, 59, 'label'), tag(6, 0, -5, 'rail'), ...(o.in === 0 ? [] : [tag(-2, 9.2, 46, 'power')])] }; };
Object.assign(K, { bk: { BLUE, CASE, CONT, EL, F8, GRY, IN, INK, LED0, LED1, LIT, OFF, ORA, PE, RED, SIDE, STEELY, WIN, Y8, YEL, box, clamps, glow, hull, key, label, lamps8, plate, rect, rj45, say, slot, solo, terminal } });
})();
