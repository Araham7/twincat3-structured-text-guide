/* Beckhoff PS2001-2420-1001: power supply 24 V DC, 20 A with EtherCAT, 48 x 124 x 127 mm (measured with the plugs, their levers and the rail clip: 48 x 135.8 x 131.6 mm). Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   The CAD file has no trimmer and no round lamps: they follow the public product photo, their place is estimated. The two plugs and the lamps are parts of their own. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: K, MODELS } = window.STModel, { BLK, H, HOLE, Mesh, NICK, PI, bk, circ, earth, mat, move, pan, rot, size } = K, { box, hull, plate, rect, rj45, say } = bk;
/* x = from the left, y = up, z = to the front; y = 3.1 is the upper sheet and y = -120.9 the lower one */
const STL = mat('#a9adac', .35, .45), BLACK = mat('#1f2023', 0, .5), PLUG = mat('#2b2d31', 0, .42), PL2 = mat('#3a3c40', 0, .42), SILVER = mat('#c3c5c7', .25, .42), W = 48, TOP = 3.1, BOT = -120.9;
const F = [[139.1, -120.9], [141, -114], [142.7, -106], [143.9, -98.6], [145.5, -88.5], [146.5, -78], [147.2, -68], [147.3, -57], [147.1, -52.3], [146.7, -39.2], [146, -27.5], [144.5, -17], [143.5, -14], [141, -4], [139.1, 3.1]];
const front = y => { const i = Math.max(1, F.findIndex(p => p[1] >= y)), a = F[i - 1], b = F[i], t = (y - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), Math.atan2(b[0] - a[0], b[1] - a[1])]; };
const on = (m, x, y, f) => { const [z, a] = front(y); m.in(f, move(x, y, z), rot(0, a)); };
/* upper sheet s = 1 or lower sheet s = -1: local x = x, local z = outwards; q turns [z0, z1] to its place */
const sheet = (m, s, f) => m.in(f, move(0, s > 0 ? TOP : BOT, 0), rot(0, -s * H)), span = (s, x0, x1, a, b) => s > 0 ? rect(x0, x1, -b, -a) : rect(x0, x1, a, b);
function plug(m, s, x0, n) {
  const p = 6.35, x1 = x0 + n * p, Y = u => s > 0 ? TOP + u : BOT - u, side = (P, a, b, k, skip = []) => { const Q = P.map(([z, u]) => [z, Y(u)]); hull(m, s > 0 ? Q : Q.reverse(), a, b, k, s > 0 ? skip : skip.map(e => P.length - 2 - e)); };
  side([[120.4, -1], [136, -12.4], [141.1, -12.4], [143.3, -12.4], [143.3, -10.4], [142, -6.5], [141.6, -2], [138.2, .7], [134.2, .8], [131.2, 2.4], [123.4, 2.4], [121.2, 1.4], [120.4, .4]], x0, x1, PLUG, [9]);
  sheet(m, s, g => plate(g, span(s, x0, x1, 123.4, 131.2), 2.4, PLUG, Array.from({ length: n }, (_, i) => ({ p: circ(2.65, 24, x0 + (i + .5) * p, s * -127.2), d: 9, w: BLK, f: HOLE }))));
  for (let i = 0; i < n; i++) { const c = x0 + (i + .5) * p; side([[130.6, 3.5], [131.6, 2.8], [134.2, 3.2], [134.2, 4.6], [133.7, 5.7], [131, 5.87], [130.5, 5]], c - 3.08, c + 3.08, PL2); side([[133.6, 3], [141.4, -4.4], [143.3, -4.2], [143.5, -2.2], [142.4, -1], [134, 4.2]], c - 1.2, c + 1.2, PL2); box(m, c - 1.35, c + 1.35, Y(-9.4) - .01, Y(-9.4) + 1, 143.2, 143.36, HOLE); side([[143, -9], [143.36, -9], [143.36, -5], [143, -5]], c - 1.35, c + 1.35, HOLE); }
}
function body(m) {
  const n = F.length, P = [[26.2, BOT], ...F, [26.2, TOP]]; hull(m, P, 0, W, STL, [...Array(n + 1).keys()]);
  /* curved front in three colors, open where the two sockets are */
  m.in(g => { for (let i = 0; i + 1 < n; i++) { const a = F[i], b = F[i + 1], N = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l, (p[0] - q[0]) / l, 0]; }, N0 = N(F[Math.max(0, i - 1)], F[Math.min(n - 1, i + 1)]), N1 = N(a, F[Math.min(n - 1, i + 2)]), k = a[1] < -99 || a[1] >= -17 ? BLACK : SILVER; for (const [x0, x1] of i === 8 ? [[0, 7.1], [39, W]] : [[0, W]]) g.quad([...a, -x1], [...b, -x1], [...b, -x0], [...a, -x0], [N0, N1, N1, N0], k); } }, bk.SIDE);
  [15.05, 31.05].forEach(x => m.in(g => rj45(g, 0, 0, 0), move(x, -45.75, 146.95), rot(2, -H), size(.97, .97, 1)));
  box(m, 7.1, 39, -52.3, -39.2, 133, 133.5, BLACK);
  /* sheets with the air holes */
  for (const s of [1, -1]) sheet(m, s, g => {
    const hole = (a, b, c, d) => ({ p: span(s, a, b, c, d), d: .8, w: STL, f: HOLE }), X = Array.from({ length: 7 }, (_, i) => 3.67 + i * 6);
    g.patch(span(s, 2.2, 45.8, 25.5, 29.3), 0, STL); g.patch(span(s, 0, W, 135.9, 139.1), 0, STL); g.patch([[0, s * -29.3], [2.2, s * -29.3], [2.2, s * -27.1]].slice()[s > 0 ? 'slice' : 'reverse'](), 0, STL);
    for (let i = 0; i < 15; i++) plate(g, span(s, 0, W, 29.3 + i * 6, 35.3 + i * 6), 0, STL, X.map(x => hole(x, x + 5, 29.8 + i * 6, 34.8 + i * 6)));
    for (let i = 0; i < 3; i++) { const z = 119.3 + i * 6, e = i < 2 ? 5 : 3.6, z1 = i < 2 ? z + 6 : 135.9; plate(g, span(s, 0, W, z, z1), 0, STL, s > 0 ? [hole(3.6, 6.6, z + .5, z + .5 + e), hole(41.4, 44.4, z + .5, z + .5 + e)] : [hole(3.67, 8.67, z + .5, z + .5 + e), ...(i < 2 ? [] : [hole(35.1, 38.5, 131.8, 135.4), hole(39.5, 44.5, 131.8, 135.4)])]); }
    if (s < 0) pan(g, 37.8, 124.7, 0, 4, NICK);
  });
  /* back: flanges, brackets that hold the rail, long bar that opens them */
  [[TOP - 9, TOP], [BOT, BOT + 9]].forEach(([a, b]) => box(m, 2.2, 45.8, a, b, 25.5, 26.25, STL));
  for (const x of [1, 39.5]) { hull(m, [[27.2, -30.8], [23, -30.8], [23, -38], [15.7, -38], [15.7, -43], [17.3, -44.4], [19.6, -41.5], [20.4, -41.2], [20.4, -44], [19.8, -48], [21.2, -59], [20.5, -60], [20.5, -76.4], [18.6, -74.4], [15.7, -77], [15.7, -79.7], [23, -79.7], [23, -86.8], [27.2, -86.8]], x, x + 7.5, STL); [-34.5, -83].forEach(y => m.in(g => pan(g, 0, 0, 0, 3, NICK), move(x + 3.75, y, 23), rot(1, PI))); }
  hull(m, [[26.2, 4], [25, 5.6], [20.7, 5.6], [20.5, 4.5], [20.5, -76.9], [15.7, -76.9], [15.7, -124.1], [16.1, -124.5], [25, -124.5], [26.2, -120]], 18, 30, STL);
  [[6, -2.5], [38, -115.2]].forEach(([x, y]) => m.in(g => pan(g, 0, 0, 0, 3, NICK), move(x, y, 25.5), rot(1, PI)));
  /* trimmer and round lamps, printed words */
  on(m, 40.5, -22.6, g => { g.slab(circ(2.1, 24), 0, .15, BLACK, { nobot: 1 }); g.slab(circ(1.5, 20), 0, .3, NICK, { nobot: 1 }); g.box(0, 0, .3, 2.2, .45, .1, HOLE); });
  on(m, 40.5, -31, g => g.slab(circ(1.6, 24), 0, .3, bk.LED0, { nobot: 1, b: .1 })); on(m, 5.2, -57.6, g => g.slab(circ(1.5, 24), 0, .3, bk.LED0, { nobot: 1, b: .1 }));
  const w = (s, x, y, h, c, a = 0) => on(m, x, y, g => say(g, s, 0, 0, .06, h, a, c)), WH = '#dfe2e3';
  ['+', '+', '\u2013', '\u2013', '\u2013'].forEach((s, i) => w(s, 11.35 + i * 6.35, -12.3, 3.8, WH)); w('N', 17.5, -103.4, 4.6, WH); w('L', 23.9, -103.4, 4.6, WH); on(m, 30.2, -103, g => earth(g, 0, .2, .06, 3.4, mat('#dfe2e3', 0, .5)));
  w('AC 100\u2013240 V', 24, -107, 1.5, WH); w('DC 24 V 20 A', 24, -15.7, 1.5, WH); w('POWER SUPPLY', 4, -28, 2.9, bk.INK, H); w('24\u201328 V', 33.6, -22.6, 2.1, bk.INK); w('DC OK', 34.2, -31, 2.1, bk.INK); w('X1 IN', 15, -36.8, 2, bk.INK); w('X2 OUT', 31, -36.8, 2, bk.INK); w('EtherCAT Run', 14, -57.6, 2, bk.INK); w('LINK/ACT', 33, -54.8, 1.7, bk.INK); w('EtherCAT', 24, -72, 4.2, bk.INK); w('PS2001-2420-1001', 24, -92, 3.6, bk.INK);
}
MODELS.ps2001_2420_1001 = () => {
  const B = move(-24, 59, -80), made = f => { const m = new Mesh(); m.at(B); f(m); return m; }, L = [];
  for (const [id, x, y] of [['dcok', 40.5, -31], ['run', 5.2, -57.6]]) L.push({ mesh: made(m => on(m, x, y, g => g.slab(circ(1.6, 24), .3, .42, bk.LIT.g, { b: .08, nobot: 1 }))), id, thin: 1, off: true, glow: 1 });
  return { parts: [{ mesh: made(body) }, { mesh: made(m => plug(m, 1, 8.2, 5)), id: 'out' }, { mesh: made(m => plug(m, -1, 14.45, 3)), id: 'in' }, ...L], r: 92, mid: [0, 0, 0], sun: -.5, view: [-.55, .2], tags: [[[0, 66, 60], 'out'], [[0, -65, 60], 'in'], [[0, 13, 67], 'ethercat'], [[16.5, 28, 66], 'led'], [[16.5, 36.4, 65], 'trim'], [[0, 0, -62], 'rail']] };
};
})();
