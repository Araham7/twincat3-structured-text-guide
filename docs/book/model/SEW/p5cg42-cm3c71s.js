/* Simplified model, written in code. The sizes were measured on the CAD file that SEW-EURODRIVE offers for download; that file and the logo of the maker are not included. Load it after viewer.js. MIT License. */
(() => {
'use strict';
const { H, Mesh, PI, TAU, circ, loft, mat, move, on, rot, rr } = window.STModel.kit;
const AX = on(rot(1, H), rot(2, H)), pol = (r, g) => [r * Math.cos(g * PI / 180), r * Math.sin(g * PI / 180)], four = Q => [0, 1, 2, 3].flatMap(q => Q.map(([u, v, ...w]) => [[u, v], [-v, u], [-u, -v], [v, -u]][q].concat(w)));
/* angled plug SD1 of the CM3C motors on its square body, which starts at z = 67.9; x points to the rear */
function sewPlug(m, RD) {
  m.slab(rr(28, 28, 2.7, 5), 67.9, 74.8, RD, { nobot: 1 });
  m.slab(four([[14, 8.8], ...Array.from({ length: 8 }, (_, i) => { const p = pol(3, -62 - i * 23.6); return [11.3 + p[0], 11.3 + p[1]]; }), [8.9, 14]]), 74.8, 78, RD, { nobot: 1 });
  m.turn([[13.6, 78], [13.6, 81.2]], RD, 64);
  const R1 = 13.6, R2 = 13.25, z0 = 94.33, n = 48; for (let i = 0; i < n; i++) { const Y = [i, i + 1].map(j => -R2 * Math.cos(j / n * PI)), X = Y.map(y => Math.sqrt(R1 * R1 - y * y)), Z = Y.map(y => Math.sqrt(R2 * R2 - y * y)), q = (P, N) => m.quad(...P, N, RD);
    const N = Y.map((y, j) => [-X[j] / R1, y / R1, 0]), M = N.map(v => [-v[0], v[1], 0]), U = Y.map((y, j) => [0, y / R2, Z[j] / R2]), V = U.map(v => [0, v[1], -v[2]]);
    q([[-X[1], Y[1], 81], [-X[0], Y[0], 81], [-X[0], Y[0], z0 + Z[0]], [-X[1], Y[1], z0 + Z[1]]], [N[1], N[0], N[0], N[1]]);   // front of the upright tube, up to the top
    q([[X[0], Y[0], 81], [X[1], Y[1], 81], [X[1], Y[1], z0 - Z[1]], [X[0], Y[0], z0 - Z[0]]], [M[0], M[1], M[1], M[0]]);   // its back, up to the level tube
    q([[-X[0], Y[0], z0 + Z[0]], [21.8, Y[0], z0 + Z[0]], [21.8, Y[1], z0 + Z[1]], [-X[1], Y[1], z0 + Z[1]]], [U[0], U[0], U[1], U[1]]);   // level tube, upper half
    q([[X[1], Y[1], z0 - Z[1]], [21.8, Y[1], z0 - Z[1]], [21.8, Y[0], z0 - Z[0]], [X[0], Y[0], z0 - Z[0]]], [V[1], V[1], V[0], V[0]]); }
  [1, -1].forEach(t => { for (let i = -3; i < 3; i++) { const p = [i, i + 1].map(j => { const a = t * H + j * .077; return [R1 * Math.cos(a), R1 * Math.sin(a), Math.cos(a), Math.sin(a)]; }), f = k => [p[k][2], p[k][3], 0]; m.quad([p[0][0], p[0][1], 81], [p[1][0], p[1][1], 81], [p[1][0], p[1][1], z0 + 2], [p[0][0], p[0][1], z0 + 2], [f(0), f(1), f(1), f(0)], RD); } });   // the upright tube is a little wider: its two sides
  const T = [[7.55, 105.2], [5.75, 107.9], [5, 108.45], [1.7, 108.93], [-1.7, 108.93], [-5, 108.45], [-5.75, 107.9], [-7.55, 105.2]], ring = (q, z) => T.map(([y, t]) => [y, z || t, q * Math.sqrt(184.96 - y * y)]); m.in(g => { const A = ring(-1), B = ring(1), n = (p, q) => { const x = p[1] - q[1], y = q[0] - p[0], l = -Math.hypot(x, y); return [x / l, y / l, 0]; }; for (let i = 0; i < 7; i++) { const u = n(A[i], A[i + 1]); g.quad(A[i], B[i], B[i + 1], A[i + 1], [u, u, u, u], RD); [[B, 1], [A, -1]].forEach(([C, d]) => { const p = C[i], q = C[i + 1], w = [0, 0, d], e = [p, [p[0], 100, p[2]], [q[0], 100, q[2]], q]; g.quad(...(d > 0 ? e.reverse() : e), [w, w, w, w], RD); }); } }, AX);
  m.in(g => g.turn([[13.25, 21.8], [11, 21.8], [10.8, 22], [10.8, 24.3], [11, 24.5], [11.55, 24.5], [11.55, 25.7], [12.25, 25.7], [12.25, 27.4], [11.5, 27.4], [11.5, 38.6], [10.8, 39.3], [10.8, 40.3], [10, 40.3], [10, 57.1], [0, 57.1]], RD, 56), move(0, 0, 94.33), AX);
}
/* SEW-EURODRIVE P5CG42 planetary gear unit with servo motor CM3C71S; shaft axis = X, output flange at x = 0, all in mm */
function sewP5CG42() {
  const b = new Mesh(), s = new Mesh(), RD = mat('#cc0605', 0, .42), GR = mat('#a1a1a0', .35, .5), BK = mat('#2a292a', .2, .45), LT = mat('#a9a9a9', .9, .33);
  const ST = rot(0, -H), FL = rot(0, PI), AT = (x, ...q) => on(ST, AX, move(0, 0, x), ...q);
  /* output flange: bore 40, 11 x M6 and a 6 mm pin hole on a 63 mm circle; it is the part that turns */
  const hole = (r, g, d) => ({ p: circ(r, 24, ...pol(31.5, -g)), d, w: LT, f: LT });
  s.at(FL); s.slab(circ(40, 96), -5.8, 0, LT, { b: .8, nobot: 1, holes: [{ p: circ(20, 72), d: 7, w: LT, f: LT }, hole(3, 35, 6), ...[12.5, 57.5, 80, 125, 170, 192.5, 215, 237.5, 260, 305, 350].map(g => hole(2.5, g, 14))] });
  s.at(); s.turn([[40.4, 6.2], [42.2, 6.2], [42.5, 7]], LT, 96); s.turn([[40, 5.8], [40.4, 6.2]], LT, 96);
  /* black gear housing: collar 110, flange 145 with 8 x 5.5 on 135, ring 119 */
  b.at(AT(0)); b.turn([[42.5, 7], [53.5, 7], [54.5, 7.95], [54.9, 15.9], [55, 18.5], [55, 26.5], [54.8, 27.2], [54.8, 28.1], [56, 29]], BK, 96);
  const eight = Array.from({ length: 8 }, (_, i) => ({ p: circ(2.75, 24, ...pol(67.5, i * 45)), d: 4, w: BK, f: null }));
  b.slab(circ(72.5, 120), 33, 37, BK, { b: .4, nobot: 1, holes: eight }).at(AT(0, FL)).slab(circ(72.5, 120), -33, -29, BK, { b: .4, nobot: 1, holes: eight }).at(AT(0));
  b.turn([[61.6, 37], [60.6, 37.1], [59.8, 37.9], [59.8, 38.7], [60, 39.5], [60, 51], [59.5, 51], [59.5, 66]], BK, 96); b.turn([[59.5, 66], [59.8, 66], [59.8, 113.5]], GR, 96);
  /* adapter 126 mm and motor flange 120 mm: squares whose corners lie on a circle of 153 mm */
  const sq = (h, c, w) => four([0, 1, 2, 3, 4].map(i => { const a = Math.atan2(c, h), g = a + (H - 2 * a) * i / 4, r = Math.hypot(h, c); return [r * Math.cos(g), r * Math.sin(g), w]; })), flat = P => P.map(p => [p[0], p[1]]);
  loft(b, [sq(63, 33.8, 113.5), sq(63, 43.4, 118.4)], GR); loft(b, [sq(63, 43.4, 118.4), sq(63, 43.4, 136.65)], GR); loft(b, [sq(63, 43.4, 136.65), sq(60, 47.5, 139.65)], GR); loft(b, [sq(60, 47.5, 139.65), sq(60, 47.5, 152.15)], RD, 1); b.at(AT(0, FL)).patch(flat(sq(63, 33.8)), -113.5, GR).at(AT(0));
  [1, 3, 5, 7].forEach(g => b.in(m => { m.turn([[6, 0], [6, 1.6], [5.1, 1.6]], RD, 28); m.slab(circ(5.11, 28), 1.6, 7.6, RD, { b: .6, nobot: 1, holes: [{ p: circ(4, 6), d: 3, w: RD, f: RD }] }); }, move(...pol(67.5, g * 45), 152.15)));
  /* motor housing: four slightly round sides and a groove along each corner. x, half width, then the points a, b, c of a corner */
  const sec = (x, E, ax, ay, bx, by, cx, cy) => four([...[0, 1, 2, 3].map(i => [E - (E - ay) * (i / 4) ** 2, ax * i / 4]), [ay, ax], [by, bx], ...Array.from({ length: 9 }, (_, i) => { const r = 1.0588 * (cy - cx), c = cx + r, g = -93.1 - i * 10.475; return [c + r * Math.cos(g * PI / 180), c + r * Math.sin(g * PI / 180)]; }), [bx, by], [ax, ay], ...[3, 2, 1].map(i => [ax * i / 4, E - (E - ay) * (i / 4) ** 2])]).map(p => [p[0], p[1], x || 363.5 - (p[0] ** 2 + p[1] ** 2) / 1600]);
  const S0 = sec(234.15, 59, 32.6, 57.7, 37, 55, 37.5, 45.5), S1 = sec(234.25, 59.01, 34, 57.6, 37, 55.7, 37.4, 47.7);
  loft(b, [sec(152.15, 59, 32.6, 57.7, 37, 55, 37.5, 45.5), S0], RD); loft(b, [S0, S1], RD);
  loft(b, [S1, sec(238, 59.3, 34.1, 57.8, 37.2, 55.9, 37.6, 47.7), sec(250, 59.95, 34.3, 58.6, 38, 56.3, 38.5, 47.7), sec(262, 60.95, 34.6, 59.5, 38.8, 56.8, 39.3, 47.8), sec(268.6, 61.42, 34.7, 59.9, 39.3, 57, 39.8, 47.8), sec(280, 61.6, 35, 60.1, 39.5, 57.2, 40, 48), sec(290, 61.54, 34.8, 60, 39.4, 57.1, 39.9, 47.9), sec(300, 61.25, 34.5, 59.8, 39.1, 56.8, 39.6, 47.6), sec(320, 60.65, 33.8, 59.2, 38.6, 56.2, 39.1, 47.1), sec(345, 59.93, 32.8, 58.6, 37.9, 55.4, 38.4, 46.4), sec(0, 59.2, 32.6, 57.9, 37.2, 55.1, 37.7, 45.7)], RD);
  /* end cap: narrow, with the screws of the housing beside it */
  const cap = (x, y0, y1, y2, z2, y3, z3, z4) => { const Q = [[y0, 0], [y0 - .3 * (y0 - y1), 16], [y1, 30], [y2, z2], [y3, z3], [y3 * .5, z4 - (z4 - z3) * .25], [0, z4]], q = [...Q, ...Q.slice(0, 6).reverse().map(([u, v]) => [-u, v])]; return [...q, ...q.slice(1, 12).map(([u, v]) => [-u, -v])].map(p => [...p, x]); };
  loft(b, [cap(360.6, 39.3, 38.4, 37.2, 55.1, 32.6, 57.9, 59.2), cap(374.5, 38.58, 37.85, 36.5, 54.7, 32.4, 57.2, 58.51)], RD, 1);
  [1, -1].forEach(q => { const z = (y, v) => 363.5 - (y * y + v * v) / 1600, Y = [38, 44, 50, 55, 59.3], V = [-37.2, -32.6, -24.45, -16.3, 0, 16.3, 24.45, 32.6, 37.2], lim = v => Math.abs(v) > 32.6 ? 57.9 - (Math.abs(v) - 32.6) * .609 : 59.2 - 1.3 * (v / 32.6) ** 2; for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { const P = (a, c) => { const y = Math.min(Y[a], lim(V[c])); return [q * y, V[c], z(y, V[c])]; }, A = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], u = [0, 0, 1]; q > 0 ? b.quad(...A, [u, u, u, u], RD) : b.quad(...A.reverse(), [u, u, u, u], RD); }
    [1, -1].forEach(t => { const A = [[37.3, 37.2], [55.1, 37.2], [45.7, 37.7], [42.5, 38.6], [40, 40], [38.6, 42.5], [37.7, 45.7]], e = p => [q * p[0], t * p[1], z(p[0], p[1])], u = [0, 0, 1]; for (let i = 1; i < 6; i++) { const T = [e(A[0]), e(A[i]), e(A[i + 1])]; q * t > 0 ? b.tri(...T, u, u, u, RD) : b.tri(T[0], T[2], T[1], u, u, u, RD); } b.in(m => { m.turn([[4.25, -.9], [4.25, 0], [3.8, 0], [3.7, .9], [3.1, 1.7], [1.9, 2.2]], RD, 28); m.patch(circ(1.9, 28), 2.2, RD); }, move(q * 52.47, t * 22.27, 361.9)); }); });
  /* plug socket SD1 on top: foot, square body, angled plug to the rear. From here x, y, z as in the drawing, z = up */
  const foot = []; [[261.85, -28.25, -90], [261.85, 28.25, 0], [239.85, 26.9, 90], [239.85, -26.9, 180]].forEach(([x, y, g]) => { for (let i = 0; i <= 5; i++) { const p = pol(4, g + i * 18); foot.push([x + p[0], y + p[1]]); } });
  b.at(ST); b.slab(foot, 56, 67.9, RD, { nobot: 1 });
  b.in(m => sewPlug(m, RD), move(250.7, -15.97, 0));
  /* lifting eye on one side; round places of 24 mm for it on two others */
  b.in(m => { m.turn([[10, 0], [10, 6], [9.4, 6.2], [2.4, 8.2]], RD, 40); const n = 48, k = 14, P = (i, j) => { const a = i / n * TAU, c = j / k * TAU, r = 14.05 + 3.95 * Math.cos(c); return [r * Math.cos(a), 3.95 * Math.sin(c), 18 + r * Math.sin(a)]; }, Q = (i, j) => { const a = i / n * TAU, c = j / k * TAU; return [Math.cos(c) * Math.cos(a), Math.sin(c), Math.cos(c) * Math.sin(a)]; }; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const e = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]; m.quad(...e.map(p => P(...p)), e.map(p => Q(...p)), RD); } }, move(252.7, -59, 0), rot(0, H));
  [2, 3].forEach(q => b.in(m => { const h = x => 59.2 + Math.max(0, x - 236) * .072, P = []; for (let i = -9; i <= 9; i++) { const a = i / 9 * 1.75, x = 252.7 + 12 * Math.cos(a), v = 12 * Math.sin(a); P.push([x, v, h(x) - v * v / 760]); } m.tube(P, .3, RD, 6); }, rot(0, [H, 0, -H, PI][q])));
  /* ratio: motor turns for one turn of the output flange (part 'shaft') */
  return { ratio: 100, parts: [{ mesh: b }, { mesh: s, id: 'shaft', base: AT(0) }], r: 205, mid: [187, 10, 0], view: [.7, .35], tags: [[[0, 25, 25], 'shaft'], [[33, 60, 35], 'flange'], [[90, 60, 0], 'gear'], [[300, 60, 0], 'motor'], [[300, 104, 16], 'plug'], [[252, 0, 92], 'eye']] };
}
window.STModel.kit.sewPlug = sewPlug;   // used by p5cg32-cm3c63s.js
window.STModel.MODELS.sew_p5cg42 = sewP5CG42;
})();
