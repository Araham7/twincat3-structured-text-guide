/* Cable gland M20 x 1.5 of nylon for cables of 6 to 12 mm, and the limit switch CLS-191 with it, wired with two cores. Own model, written in code after the usual sizes in data sheets: thread 9 mm long, wrench 24 mm, 27 mm high below the thread. No maker. Load it after viewer.js and cls-191.js. MIT License.
   Here the axis is Z and Z = 0 is the lower side of the switch; the thread points up. kit.gland.AT brings it to the opening of the CLS-191.
   Parts: 'gl_body' thread with rubber ring and claws, 'gl_seal' rubber that grips the cable, 'gl_cap' cap nut. All move along the axis.
   The two cores: brown = 24 V to 11, black = signal from 12. The colors are chosen here. kit.gland.cores(q): q = 0 straight, 1 = out of the front, 2 = on the screws.
   Models: 'cable_gland_m20', 'cable_gland_m20_open', 'cntd_cls191_wired' */
(() => {
'use strict';
const { H, Mesh, PI, TAU, circ, cls191, mat, move, on, rot } = window.STModel.kit;
const NYL = mat('#26282c', 0, .4), NYL2 = mat('#1d1f22', 0, .45), RUBB = mat('#55595f', 0, .8), ORING = mat('#111214', 0, .6), SHEATH = mat('#3b3e43', 0, .6), BROWN = mat('#7a4a26', 0, .42), BLACK = mat('#15161a', 0, .4), SLEEVE = [mat('#e8e9e6', 0, .45), mat('#e8e9e6', 0, .45)], TIN = mat('#cfd3d6', 1, .25), AT = on(move(0, 0, 15), rot(0, -H));
const rings = (z0, z1, R) => { const o = []; for (let z = z0; z + 1.5 <= z1 + .01; z += 1.5) o.push([R - .75, z], [R, z + .55], [R, z + .8], [R - .75, z + 1.4]); return o; };
function body() {
  const m = new Mesh(); m.turn([[7.2, 9], [7.2, -12.5], [9, -12.5], ...rings(-12.4, -6.4, 10), [9.2, -6.2]], NYL, 44); m.turn([[9.2, -1.2], ...rings(-.4, 8.6, 9.95), [9, 8.7], [8.6, 9], [7.2, 9]], NYL, 48);
  m.slab(circ(13.86, 6, 0, 0, PI / 6), -6.3, -1.2, NYL, { b: .5, b0: .5 }); const o = []; for (let i = 0; i <= 10; i++) { const a = -H + i / 10 * PI; o.push([11 + .75 * Math.cos(a), -.55 + .75 * Math.sin(a)]); } m.turn(o, ORING, 44);
  for (let i = 0; i < 12; i++) m.in(g => { g.box(0, 0, 0, 1.7, 3.7, 9.6, NYL2, .2); }, rot(2, i / 12 * TAU), move(8.3, 0, -17), rot(1, .07));
  return m;
}
function seal() { const m = new Mesh(); m.turn([[3.4, -9], [3.4, -21], [6.6, -21], [7.1, -20.4], [7.1, -11.6], [6.6, -9], [3.4, -9]], RUBB, 40); return m; }
function cap() {
  const m = new Mesh(), P = circ(13.86, 6, 0, 0, PI / 6); m.slab(P, -19, -7.2, NYL, { b: .9, b0: .2, holes: [{ p: circ(10.3, 40), d: 11, w: NYL2, f: NYL2, c: .3 }] });
  m.turn([[6.4, -20], [6.4, -27], [7.4, -27], [9.2, -26.4], [10.9, -24.6], [11.9, -21.8], [12, -19]], NYL, 48); return m;
}
/* ---------- cable with two cores, in the numbers of the switch: X, Y = up, Z = to the front ---------- */
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), WAY = e => [[[1.1, 7, 15], [1.1, 12, 15], [1.1, 17, 15], [1.2, 21.5, 15], [1.2, 26, 15]], [[1.1, 7, 15], [1.3, 11.3, 17.4], [1.9, 13.6, 22.4], [2.6, 15, 27.6], [3.2, 17, 32]], [[1.1, 7, 15], [2.4, 11.2, 17.6], [5.4, 13.8, 22.4], [6.9, 17.2, 24.7], [6.9, 22.6, 23.9]]].map(P => P.map(([x, y, z]) => [x * e, y, z]));
const curve = P => { const g = j => P[Math.max(0, Math.min(P.length - 1, j))], c = (a, b, d, e, t) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t), o = []; for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < 12; j++) o.push([0, 1, 2].map(q => c(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], j / 12))); o.push(P[P.length - 1]); return o; };
const line = (e, q) => { const W = WAY(e), k = Math.min(1, Math.floor(q)); return curve(W[k].map((p, i) => lerp(p, W[k + 1][i], q - k))); };
/* piece of a line from s0 to s1 mm, n points */
const piece = (L, s0, s1, n) => { const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(...L[i].map((v, k) => v - L[i - 1][k]))); const T = S[S.length - 1], at = s => { s = Math.max(0, Math.min(T, s)); let i = 1; while (i < L.length - 1 && S[i] < s) i++; return lerp(L[i - 1], L[i], (s - S[i - 1]) / (S[i] - S[i - 1] || 1)); }; return Array.from({ length: n }, (_, i) => at((s0 < 0 ? T + s0 : s0) + ((s1 <= 0 ? T + s1 : s1) - (s0 < 0 ? T + s0 : s0)) * i / (n - 1))); };
function cores(q) { const m = new Mesh(); [[-1, BROWN, 0], [1, BLACK, 1]].forEach(([e, k, i]) => { const L = line(e, q); m.tube(piece(L, 0, -6.4, 6), 1, k, 10); m.tube(piece(L, -7, -4, 3), 1.22, SLEEVE[i], 12); m.tube(piece(L, -4.2, 0, 3), .48, TIN, 8); }); return m; }
function sheath(P = [[0, 10, 15], [0, -8, 15], [0, -30, 15], [0, -52, 14], [5, -76, 8], [20, -96, -2], [40, -104, -8]]) { const m = new Mesh(); m.tube(P, 3.3, SHEATH, 24); m.in(g => { g.patch(circ(3.3, 24), 0, mat('#8d9197', 0, .7)); }, move(0, 10, 15), rot(0, -H)); return m; }
const gland = (b = 0, s = 0, c = 0) => [{ mesh: body(), id: 'gl_body', base: on(AT, move(0, 0, b)) }, { mesh: seal(), id: 'gl_seal', base: on(AT, move(0, 0, s)) }, { mesh: cap(), id: 'gl_cap', base: on(AT, move(0, 0, c)) }];
window.STModel.kit.gland = { AT, cores, gland, line, sheath };
const G = o => ({ parts: gland(0, o * -14, o * -30), r: 30 + o * 14, mid: [0, -9 - o * 14, 15], sun: -.6, view: [-.6, .15], tags: [[[0, 6, 25], 'thread'], [[0, -.5, 27], 'ring'], [[0, -15 - 14 * o, 22], 'seal'], [[0, -18 - 30 * o, 27], 'cap']] });
Object.assign(window.STModel.MODELS, { cable_gland_m20: () => G(0), cable_gland_m20_open: () => G(1), cntd_cls191_wired: () => { const D = window.STModel.MODELS.cntd_cls191(); return { ...D, parts: [...D.parts.filter(p => p.id !== 'ring'), ...gland(), { mesh: sheath(), id: 'sheath' }, { mesh: cores(2), id: 'cores' }], r: 160, mid: [0, 32, 20] }; } });
})();
