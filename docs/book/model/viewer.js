/* Small 3D viewer (WebGL) and the tools to build models in code. The models are in the folders of the makers beside this
   file: Baumer, SCHUNK, Leadshine, SEW. Load this file first, then the models. MIT License. */
window.STModel = (() => {
'use strict';
/* ---------- matrices, column by column ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const ID = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), move = (x, y, z) => { const m = ID(); m[12] = x; m[13] = y; m[14] = z; return m; }, size = (x, y, z) => { const m = ID(); m[0] = x; m[5] = y; m[10] = z; return m; };
const rot = (k, a) => { const c = Math.cos(a), s = Math.sin(a), m = ID(), i = (k + 1) % 3, j = (k + 2) % 3; m[i * 4 + i] = c; m[i * 4 + j] = s; m[j * 4 + i] = -s; m[j * 4 + j] = c; return m; };
const on = (...m) => m.reduce(mul), pt = (m, p) => [0, 1, 2, 3].map(r => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]);
const PI = Math.PI, H = PI / 2, TAU = PI * 2;
/* ---------- materials: color, metal 0..1, roughness 0..1 ---------- */
const mat = (c, metal, rough) => [...[1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255), metal, rough];
const TURN = mat('#e3e6e8', 1, .2), ALU = mat('#cfd3d6', 1, .36), CAST = mat('#94999e', .25, .62), CAST2 = mat('#868b90', .25, .62), STEEL = mat('#d6d9db', 1, .16), NICK = mat('#c3c6c6', 1, .24), DSCR = mat('#77797c', 1, .3), GOLD = mat('#e0b75c', 1, .22),
  PLA = mat('#3c3e44', 0, .5), PLA2 = mat('#33353a', 0, .5), BLK = mat('#1b1c1f', 0, .4), HOLE = mat('#08090a', 0, .9), RUB = mat('#202124', 0, .72), WHT = mat('#eceded', 0, .4), FIN = mat('#2b2c2f', .55, .42), PLATE = mat('#b9bdc0', 1, .32), GLASS = mat('#0c0d10', 0, .06), ORA = mat('#f07818', 0, .45), LG = mat('#38d860', 0, .25), LEDOFF = mat('#4a4f49', 0, .2), GREY = mat('#6d7175', 0, .6), BAND = mat('#303236', .1, .5), RED = mat('#a01c10', 0, .5), INK = mat('#33373b', 0, .6), PRN = mat('#d4d7da', 0, .5), BLU = mat('#2f5fc0', 0, .45);
/* ---------- outlines ---------- */
const rr = (w, h, r, s = 5) => { const o = []; if (!r) return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; for (let q = 0; q < 4; q++) for (let i = 0; i <= s; i++) { const a = (q - 1 + i / s) * H; o.push([(q < 2 ? 1 : -1) * (w / 2 - r) + r * Math.cos(a), (q === 1 || q === 2 ? 1 : -1) * (h / 2 - r) + r * Math.sin(a)]); } return o; };
const circ = (r, n = 32, x = 0, y = 0, a0 = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(a0 + i / n * TAU), y + r * Math.sin(a0 + i / n * TAU)]);
const at2 = (P, x, y) => P.map(p => [p[0] + x, p[1] + y]), area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const inset = (P, d) => { const n = P.length; return P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1, n1 = [u[1] / lu, -u[0] / lu], n2 = [v[1] / lv, -v[0] / lv], k = Math.max(.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] - (n1[0] + n2[0]) / k * d, p[1] - (n1[1] + n2[1]) / k * d]; }); };
/* flat face with holes: every hole is joined to the outline, then ears are cut */
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function fill(P, holes) {
  let L = P.slice(); const maxx = h => Math.max(...h.map(p => p[0]));
  for (const h of holes.map(h => area(h) > 0 ? h.slice().reverse() : h).sort((a, b) => maxx(b) - maxx(a))) {
    const mi = h.reduce((m, p, i) => p[0] > h[m][0] ? i : m, 0), M = h[mi]; let best = -1, bx = 1e9, I = null;
    for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; if ((a[1] <= M[1] && b[1] >= M[1]) && a[1] !== b[1]) { const x = a[0] + (M[1] - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); if (x >= M[0] - 1e-9 && x < bx) { bx = x; best = a[0] > b[0] ? i : (i + 1) % L.length; I = [x, M[1]]; } } }
    if (best < 0) continue; const T = L[best]; let ang = 9;
    if (Math.abs(T[1] - M[1]) > 1e-9) for (let i = 0; i < L.length; i++) { const p = L[i]; if (p[0] < M[0] || i === best) continue; const [t1, t2, t3] = cross(M, I, T) > 0 ? [M, I, T] : [M, T, I]; if (cross(t1, t2, p) >= 0 && cross(t2, t3, p) >= 0 && cross(t3, t1, p) >= 0) { const g = Math.abs(Math.atan2(p[1] - M[1], p[0] - M[0])); const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length]; if (g < ang && cross(a, p, b) < 0) { ang = g; best = i; } } }
    /* the same place can stand in the list twice (an earlier join): take the one that looks at the hole */
    const see = i => { const a = L[(i + L.length - 1) % L.length], p = L[i], b = L[(i + 1) % L.length], x = cross(a, p, M) > 1e-9, y = cross(p, b, M) > 1e-9; return cross(a, p, b) >= 0 ? x && y : x || y; }; if (!see(best)) { const o = L.findIndex((p, i) => p[0] === L[best][0] && p[1] === L[best][1] && see(i)); if (o >= 0) best = o; }
    L = [...L.slice(0, best + 1), ...h.slice(mi), ...h.slice(0, mi + 1), ...L.slice(best)];
  }
  const T = [], N = L.length, nx = L.map((_, i) => (i + 1) % N), pv = L.map((_, i) => (i + N - 1) % N); let left = N, i = 0, miss = 0;
  while (left > 2 && miss <= left) {
    const a = L[pv[i]], b = L[i], c = L[nx[i]], k = cross(a, b, c); let ear = k > 1e-12;
    if (ear) for (let j = nx[nx[i]]; j !== pv[i]; j = nx[j]) { const p = L[j]; if ((p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || (p[0] === c[0] && p[1] === c[1])) continue; if (cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0) { ear = false; break; } }
    if (ear || Math.abs(k) <= 1e-12) { if (ear) T.push([a, b, c]); nx[pv[i]] = nx[i]; pv[nx[i]] = pv[i]; left--; miss = 0; i = pv[i]; } else { i = nx[i]; miss++; }
  }
  return T;
}
/* ---------- shapes: 11 numbers for each corner (place, direction, color, metal, roughness) ---------- */
class Mesh {
  constructor() { this.v = []; this.d = []; this.m = ID(); }
  tri(a, b, c, na, nb, nc, k) { const M = this.m, v = this.v; for (const [p, n] of [[a, na], [b, nb], [c, nc]]) { const x = M[0] * n[0] + M[4] * n[1] + M[8] * n[2], y = M[1] * n[0] + M[5] * n[1] + M[9] * n[2], z = M[2] * n[0] + M[6] * n[1] + M[10] * n[2], l = Math.hypot(x, y, z) || 1; v.push(M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14], x / l, y / l, z / l, k[0], k[1], k[2], k[3], k[4]); } }
  quad(a, b, c, d, N, k) { this.tri(a, b, c, N[0], N[1], N[2], k); this.tri(a, c, d, N[0], N[2], N[3], k); }
  at(...m) { this.m = m.length ? on(...m) : ID(); return this; }
  in(f, ...m) { const o = this.m; this.m = on(o, ...m); f(this); this.m = o; return this; }
  /* turned part: outline [radius, z] around the z axis, with rounded shading where the bend is small */
  turn(o, k, seg = 64) {
    const N = []; for (let i = 0; i + 1 < o.length; i++) { const l = Math.hypot(o[i + 1][0] - o[i][0], o[i + 1][1] - o[i][1]) || 1; N.push([(o[i + 1][1] - o[i][1]) / l, (o[i][0] - o[i + 1][0]) / l]); }
    const mix = (i, j) => { const a = N[i], b = N[j]; return b && a[0] * b[0] + a[1] * b[1] > .86 ? [a[0] + b[0], a[1] + b[1]] : a; };
    for (let i = 0; i + 1 < o.length; i++) { const [r0, z0] = o[i], [r1, z1] = o[i + 1]; if (Math.hypot(r1 - r0, z1 - z0) < 1e-6) continue; const p = mix(i, i - 1).slice(), q = mix(i, i + 1).slice(); if (Math.abs(N[i][0]) < .02) { p[0] += r0 * .004; q[0] += r1 * .004; }   // a flat ring shines like a turned one
      
      for (let j = 0; j < seg; j++) { const a = j / seg * TAU, b = (j + 1) / seg * TAU, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); this.quad([r0 * ca, r0 * sa, z0], [r0 * cb, r0 * sb, z0], [r1 * cb, r1 * sb, z1], [r1 * ca, r1 * sa, z1], [[p[0] * ca, p[0] * sa, p[1]], [p[0] * cb, p[0] * sb, p[1]], [q[0] * cb, q[0] * sb, q[1]], [q[0] * ca, q[0] * sa, q[1]]], k); } } return this;
  }
  rod(r, z0, z1, k, seg = 28, bev = Math.min(r, z1 - z0) * .1) { return this.turn([[0, z0], [r - bev, z0], [r, z0 + bev], [r, z1 - bev], [r - bev * .3, z1 - bev * .3], [r - bev, z1], [0, z1]], k, seg); }
  wall(A, za, B, zb, k, up = 0, inside = 0) {
    const n = A.length, E = A.map((p, i) => { const q = A[(i + 1) % n], x = q[1] - p[1], y = p[0] - q[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }), nn = (i, j) => { const a = E[i], b = E[j], s = a[0] * b[0] + a[1] * b[1] > .72 ? [a[0] + b[0], a[1] + b[1]] : a, l = Math.hypot(...s) || 1; return [s[0] / l, s[1] / l, up]; };
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, p = nn(i, (i + n - 1) % n), q = nn(i, j); this.quad([...A[i], za], [...A[j], za], [...B[j], zb], [...B[i], zb], [p, q, q, p], inside && inside[i] || k); }
  }
  /* outline pulled from z0 to z1; e: b/b0 rounding on top/bottom, cone = light bends like on a turned face, holes [{p, d, w, f}] = outline, depth, wall, floor (null = open) */
  slab(P, z0, z1, k, e = {}) {
    const b = e.b || 0, b0 = e.b0 || 0, S = b > .5 ? 4 : 2, U = [0, 0, 1], D = [0, 0, -1]; this.wall(P, z0 + b0, P, z1 - b, k);
    const round = (bv, z, s) => { let q = P, y = z - s * bv; for (let i = 1; i <= S; i++) { const a = i / S * H, r = inset(P, bv * (1 - Math.cos(a))), zz = z - s * bv * (1 - Math.sin(a)), up = s * Math.tan((i - .5) / S * H); if (s > 0) this.wall(q, y, r, zz, k, up); else this.wall(r, zz, q, y, k, up); q = r; y = zz; } return q; };
    const top = b ? round(b, z1, 1) : P, bot = b0 ? round(b0, z0, -1) : P, F = e.face || k;
    if (!e.open) for (const t of fill(top, (e.holes || []).map(h => h.p))) { const u = p => e.cone ? [p[0] * e.cone, p[1] * e.cone, 1] : U; this.tri([...t[0], z1], [...t[1], z1], [...t[2], z1], u(t[0]), u(t[1]), u(t[2]), F); }
    if (!e.nobot) for (const t of fill(bot, [])) this.tri([...t[0], z0], [...t[2], z0], [...t[1], z0], D, D, D, k);
    for (const h of e.holes || []) { const q = area(h.p) > 0 ? h.p.slice().reverse() : h.p, w = h.w || k; let R = q; if (h.c) { R = inset(q, h.c); this.wall(R, z1 - h.c, q, z1, w, 1); } this.wall(R, z1 - h.d, R, z1 - (h.c || 0), w); if (h.f !== null) for (const t of fill(R.slice().reverse(), [])) this.tri([...t[0], z1 - h.d], [...t[1], z1 - h.d], [...t[2], z1 - h.d], U, U, U, h.f || w); }
    return this;
  }
  box(x, y, z, w, h, d, k, b = 0, r = 0) { return this.in(m => m.slab(rr(w, h, r, 4), -d / 2, d / 2, k, { b, b0: b }), move(x, y, z)); }
  /* flat patch lying on a surface */
  patch(P, z, k) { for (const t of fill(P, [])) this.tri([...t[0], z], [...t[1], z], [...t[2], z], [0, 0, 1], [0, 0, 1], [0, 0, 1], k); return this; }
  /* printed text: x, y = middle, h = height of the letters in mm */
  text(s, x, y, z, h, c = '#d9dcde', o = {}) { this.d.push({ s, h, c, o, m: on(this.m, move(x, y, z), rot(2, o.a || 0)) }); return this; }
  tube(P, r, k, seg = 12) {
    const L = [], cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), g = j => P[Math.max(0, Math.min(P.length - 1, j))]; for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < 14; j++) L.push([0, 1, 2].map(q => cat(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], j / 14))); L.push(P[P.length - 1]);
    let U = null; const R = L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = [0, 1, 2].map(q => b[q] - a[q]), l = Math.hypot(...d), D = d.map(x => x / l); let u = U || (Math.abs(D[1]) < .9 ? [0, 1, 0] : [1, 0, 0]); const s = u[0] * D[0] + u[1] * D[1] + u[2] * D[2]; u = u.map((x, q) => x - D[q] * s); const ul = Math.hypot(...u); U = u.map(x => x / ul); const V = [D[1] * U[2] - D[2] * U[1], D[2] * U[0] - D[0] * U[2], D[0] * U[1] - D[1] * U[0]], u0 = U; return Array.from({ length: seg + 1 }, (_, j) => { const t = j / seg * TAU; return [0, 1, 2].map(q => u0[q] * Math.cos(t) + V[q] * Math.sin(t)); }); });
    for (let i = 0; i + 1 < L.length; i++) for (let j = 0; j < seg; j++) { const A = R[i][j], B = R[i][j + 1], C = R[i + 1][j + 1], D = R[i + 1][j], w = (o, n) => o.map((x, q) => x + n[q] * r); this.quad(w(L[i], A), w(L[i], B), w(L[i + 1], C), w(L[i + 1], D), [A, B, C, D], k); } return this;
  }
}
/* ---------- parts that come again and again ---------- */
/* socket head screw seen from above, top at z = 0 */
const screw = (m, x, y, r, k = DSCR, depth = 0) => m.in(g => g.slab(circ(r, 28), -r * 1.4, 0, k, { b: r * .16, nobot: 1, holes: [{ p: circ(r * .5, 6), d: r * .9, w: k, f: HOLE }] }), move(x, y, -depth));
const pan = (m, x, y, z, r, k = NICK) => m.in(g => { g.turn([[r, 0], [r * .98, r * .25], [r * .8, r * .5], [r * .45, r * .66], [0, r * .7]], k, 28); g.box(0, 0, r * .68, r * 1.1, r * .22, r * .12, HOLE); g.box(0, 0, r * .68, r * .22, r * 1.1, r * .12, HOLE); }, move(x, y, z));
const bore = (x, y, r, d, w = ALU, n = 28) => ({ p: circ(r, n, x, y), d, w, f: HOLE, c: Math.min(.5, r * .2) });
/* signs, drawn because a phone may show such letters as an emoji */
const earth = (m, x, y, z, s, k) => { for (const [w, h, dy] of [[.12, .5, .25], [1, .12, 0], [.62, .12, -.22], [.26, .12, -.44]]) m.patch(at2(rr(w * s, h * s, 0), x, y + dy * s), z, k); };
const warn = (m, x, y, z, s, k) => { m.patch([[x - s * .55, y - s * .45], [x + s * .55, y - s * .45], [x, y + s * .52]], z, k).patch([[x - s * .07, y - s * .08], [x + s * .07, y - s * .08], [x + s * .09, y + s * .22], [x - s * .09, y + s * .22]], z + .05, HOLE).patch(circ(s * .08, 10, x, y - s * .24), z + .05, HOLE); };
/* thread: small rings */
const thread = (r, z0, z1, p = 1) => { const o = []; for (let z = z0; z < z1 - 1e-6; z += p) o.push([r - .45, z], [r, z + p * .5]); o.push([r - .45, z1]); return o; };
/* M12 socket (cable side: inner thread) and M12 plug (outer thread), standing on z = 0 */
const m12f = (m, k) => { m.turn([[7.6, 0], [7.4, 8.1], [7, 8.6], [6.1, 8.6], [5.9, 8.2], ...thread(5.9, 1.4, 7.8).reverse().map(([r, z]) => [r + .3, z])], k, 40); m.rod(4.4, 0, 7.2, BLK, 32, .4); for (let i = 0; i < 4; i++) m.in(g => g.patch(circ(.75, 14), 7.24, HOLE), move(2.6 * Math.cos(i * H + PI / 4), 2.6 * Math.sin(i * H + PI / 4), 0)); m.box(0, 4.2, 6.6, 1.5, 1, 1.4, BLK); };
const m12m = (m, k) => { m.turn([[7.2, 0], [7.2, 1.6], [6.3, 1.7], ...thread(6.1, 2, 12.4), [5.4, 12.9], [4.9, 12.9], [4.9, 4]], k, 40); m.turn([[4.9, 4.2], [0, 4.2]], BLK, 24); for (let i = 0; i < 4; i++) m.in(g => g.rod(.55, 4, 10.6, GOLD, 10, .2), move(2.6 * Math.cos(i * H + PI / 4), 2.6 * Math.sin(i * H + PI / 4), 0)); };
/* sheet metal from z0 to z1 with holes that are open on both sides */
const sheet = (m, P, z0, z1, k, holes = []) => { const f = Q => Q.map(([x, y]) => [x, -y]).reverse(), h = (L, d) => L.map(p => ({ p, d, w: k, f: null })); m.slab(P, z0, z1, k, { nobot: 1, holes: h(holes, z1 - z0) }); return m.in(g => g.slab(f(P), -z0 - .02, -z0, k, { nobot: 1, holes: h(holes.map(f), .02) }), rot(0, PI)); };
/* skin over a row of outlines [u, v, w] with the same number of points, counter-clockwise; used by the models in SEW/ */
function loft(m, R, k, ends = 0) {
  const n = R[0].length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], un = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const N = R.map((A, j) => A.map((p, i) => { const e = un(sub(A[(i + 1) % n], p)), g = q => un(sub((R[j + 1] || A)[q], (R[j - 1] || A)[q])); return [un(cr(e, g(i))), un(cr(e, g((i + 1) % n)))]; }));   // both ends of edge i
  const mix = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > .93 ? un([a[0] + b[0], a[1] + b[1], a[2] + b[2]]) : a;
  for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) { const h = (i + 1) % n, o = (i + n - 1) % n, s = q => [mix(N[q][i][0], N[q][o][1]), mix(N[q][i][1], N[q][h][0])], [a, b] = s(j), [d, c] = s(j + 1); m.quad(R[j][i], R[j][h], R[j + 1][h], R[j + 1][i], [a, b, c, d], k); }
  if (ends) m.patch(R[R.length - 1].map(p => [p[0], p[1]]), R[R.length - 1][0][2], k); return m;
}
const MODELS = {};   // filled by the files in the folders of the makers
/* ---------- viewer ---------- */
const VS = 'attribute vec3 p,n,c;attribute vec2 k;uniform mat4 M,V,S;varying vec3 N,C,P,Q;varying vec2 K;void main(){vec4 w=M*vec4(p,1.);P=w.xyz;N=mat3(M)*n;C=c;K=k;Q=(S*w).xyz*.5+.5;gl_Position=V*w;}';
/* a small studio: bright ceiling, two long soft boxes, dark floor; metals show it as a mirror, a rough surface blurs it */
const FS = `precision highp float;varying vec3 N,C,P,Q;varying vec2 K;uniform vec3 E,L;uniform mat3 U;uniform sampler2D D;uniform float G,Z;
float un(vec4 v){return dot(v,vec4(1.,1./255.,1./65025.,1./16581375.));}
float ha(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
float sh(float b,float w){float s=0.,a=ha(gl_FragCoord.xy)*6.283;for(int i=0;i<12;i++){float f=float(i),r=sqrt((f+.5)/12.)*w;vec2 o=vec2(cos(f*2.4+a),sin(f*2.4+a))*r;s+=step(Q.z-b,un(texture2D(D,Q.xy+o)));}return s/12.;}
float az(float a,float c,float w,float s){float d=abs(mod(a-c+3.1416,6.2832)-3.1416);return 1.-smoothstep(w-s,w+s,d);}
float bx(float v,float a,float b,float s){return smoothstep(a-s,a+s,v)-smoothstep(b-s,b+s,v);}
vec3 env(vec3 r,float g){float s=.04+g*.75,y=r.y;vec3 o=mix(vec3(.44,.44,.45),vec3(.95,.97,1.),smoothstep(-.45-s,.35+s,y));o*=1.-.45*exp(-y*y/(.02+s*.3))*(1.-g);float a=atan(r.x,r.z);
o+=vec3(1.5,1.48,1.44)*bx(y,.12,.86,s*.6)*az(a,.75,.5,s*.8);o+=vec3(1.0,1.04,1.1)*bx(y,-.1,.8,s*.6)*az(a,-1.15,.35,s*.8);o+=vec3(.75)*bx(y,.0,.7,s*.6)*(az(a,2.6,.3,s*.8)+az(a,-2.6,.3,s*.8));o+=vec3(1.1)*smoothstep(.86-s*.5,.95+s*.5,y);return o;}
vec3 tone(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 v=normalize(E-P);
if(G>.5){float d=length((Q.xy-.5)*2.),s=1.-sh(.004,.06);gl_FragColor=vec4(0.,0.,0.,s*.24*smoothstep(1.,.5,d));return;}
vec3 n=normalize(N);if(dot(n,v)<0.)n=-n;float me=K.x,g=K.y;vec3 k=C*C;
if(g>.6&&me<.5){vec3 c=floor(P*5.);float h=ha(c.xy+c.z*7.3);k*=.94+.12*h;}
vec3 l=normalize(L),h=normalize(l+v);float nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),s=nl>0.?sh(.0016+.003*(1.-nl),.0035):0.;
vec3 f0=mix(vec3(.04),k,me),F=f0+(max(vec3(1.-g),f0)-f0)*pow(1.-nv,5.);
vec3 nw=U*n,rw=U*reflect(-v,n);float a=g*g,a2=a*a,nh=max(dot(n,h),0.),q=nh*nh*(a2-1.)+1.,sp=min(a2/(3.1416*q*q)/(4.*mix(nl*nv,1.,a*.5)+.05),12.);
float ao=mix(.72,1.,s*smoothstep(0.,.45,nl)*.6+.4);vec3 am=mix(vec3(.34,.34,.36),vec3(.86,.88,.92),nw.y*.5+.5);
vec3 o=k*(1.-me)*(am*.72*ao+vec3(1.,.97,.93)*nl*s*1.15)+env(rw,g)*F*ao*(1.-.45*g)+F*sp*nl*s*vec3(1.,.97,.93)*.9;
if(Z>.5)o=k*1.5+pow(1.-nv,3.)*.25;gl_FragColor=vec4(sqrt(tone(o*.78)),1.);}`;
const ZF = 'precision highp float;varying vec3 Q;void main(){vec4 v=fract(Q.z*vec4(1.,255.,65025.,16581375.));v-=v.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=v;}';
const TV = 'attribute vec3 p;attribute vec2 t;uniform mat4 M,V;varying vec2 T;void main(){T=t;gl_Position=V*M*vec4(p,1.);gl_Position.z-=.00012*gl_Position.w;}', TF = 'precision mediump float;varying vec2 T;uniform sampler2D D;void main(){gl_FragColor=texture2D(D,T);if(gl_FragColor.a<.02)discard;}';
const SM = 2048;
/* all printed words of a model on one picture */
function words(parts) {
  const cv = document.createElement('canvas'), W = 1024, u = new Map(); cv.width = W; const x = cv.getContext('2d'), Z = 40, font = o => o.f === 'b' ? `700 ${Z}px ui-monospace,Menlo,Consolas,monospace` : `600 ${Z}px "Arial Narrow",Arial,sans-serif`; let px = 2, py = 2;
  for (const q of parts) for (const d of q.mesh.d) { const key = d.s + d.c + (d.o.f || ''); d.key = key; if (u.has(key)) continue; x.font = font(d.o); const w = Math.ceil(x.measureText(d.s).width) + 8; if (px + w > W) { px = 2; py += Z * 1.35; } u.set(key, { x: px, y: py, w, h: Z * 1.3, d }); px += w + 2; }
  cv.height = 2 ** Math.ceil(Math.log2(py + Z * 1.4)); for (const e of u.values()) { x.font = font(e.d.o); x.fillStyle = e.d.c; x.textBaseline = 'middle'; x.fillText(e.d.s, e.x + 4, e.y + e.h / 2); }
  for (const q of parts) { const v = []; for (const d of q.mesh.d) { const e = u.get(d.key), k = d.h / (Z * .72), w = e.w * k / 2, h = e.h * k / 2, U = e.x / W, X = (e.x + e.w) / W, A = e.y / cv.height, B = (e.y + e.h) / cv.height, R = d.o.round, n = R ? 10 : 1, P = (i, y, t) => { const a = i / n, x = -w + 2 * w * a; return [...pt(d.m, R ? [R * Math.sin(x / R), y, R * Math.cos(x / R) - R] : [x, y, 0]).slice(0, 3), U + (X - U) * a, t]; }; for (let i = 0; i < n; i++) { const c = [P(i, -h, B), P(i + 1, -h, B), P(i + 1, h, A), P(i, h, A)]; v.push(...c[0], ...c[1], ...c[2], ...c[0], ...c[2], ...c[3]); } }   // round: the words follow a cylinder
    q.t = new Float32Array(v); } return u.size ? cv : null;
}
class View {
  constructor(cv, model) {
    this.cv = cv; const g = this.g = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!g) { this.dead = true; return; }
    const D = this.D = MODELS[model](), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; };
    const prog = (v, f, A, L) => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, v)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); A.forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { this.dead = true; this.why = g.getShaderInfoLog(g.getAttachedShaders(p)[1]); } const o = { p }; for (const n of L) o[n] = g.getUniformLocation(p, n); return o; };
    this.pm = prog(VS, FS, ['p', 'n', 'c', 'k'], ['M', 'V', 'S', 'E', 'L', 'U', 'D', 'G', 'Z']); this.pz = prog(VS, ZF, ['p', 'n', 'c', 'k'], ['M', 'V', 'S']); this.pt = prog(TV, TF, ['p', 't'], ['M', 'V', 'D']); if (this.dead) return;
    const buf = v => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW); return b; }, pic = words(D.parts), up = this.up = D.up ? rot(0, -H) : ID(); let lo = 1e9, hi = 0; const kept = new Map();   // a mesh that several parts use is stored once
    D.parts.forEach(q => { const K = kept.get(q.mesh) || { v: new Float32Array(q.mesh.v) }, v = K.v; kept.set(q.mesh, K); q.m = q.base || ID(); if (!q.thin) for (let i = 0; i < v.length; i += 11) { const w = pt(mul(up, q.m), [v[i], v[i + 1], v[i + 2]]); if (w[1] < lo) lo = w[1]; } q.n = v.length / 11; q.b = K.b = K.b || buf(v); if (q.t.length) { q.tn = q.t.length / 5; q.tb = buf(q.t); } q.mesh = q.t = null; hi += q.n; }); this.corners = hi;
    if (pic) { this.tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.tx); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, pic); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); const a = g.getExtension('EXT_texture_filter_anisotropic'); if (a) g.texParameterf(g.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    /* light and its shadow picture, made once: only round parts turn */
    const iu = this.iu = D.up ? rot(0, H) : ID(), sun = .7 + (D.sun || 0), dir = [.65 * Math.sin(sun), .8, .65 * Math.cos(sun)], eu = this.eu = on(rot(1, -(D.sun || 0)), up), w3 = pt(iu, dir); this.L = w3.slice(0, 3); const R = D.r * 1.42, el = Math.asin(dir[1] / Math.hypot(...dir)), az = Math.atan2(dir[0], dir[2]), O = ID(); O[0] = O[5] = 1 / R; O[10] = -1 / (R * 1.6); this.S = on(O, rot(0, el), rot(1, -az), up, move(-D.mid[0], -D.mid[1], -D.mid[2]));
    this.dt = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.dt); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, SM, SM, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    const fb = g.createFramebuffer(), rb = g.createRenderbuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.dt, 0); g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, SM, SM); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb);
    g.enable(g.DEPTH_TEST); g.viewport(0, 0, SM, SM); g.clearColor(1, 1, 1, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(this.pz.p); g.uniformMatrix4fv(this.pz.V, false, this.S); g.uniformMatrix4fv(this.pz.S, false, this.S); for (const q of D.parts) if (!q.thin) this.part(q, this.pz); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(fb); g.deleteRenderbuffer(rb);
    const y = lo - .3, s = D.r * 2.2, m = pt(up, D.mid), c = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => pt(iu, [m[0] + a, y, m[2] + b]).slice(0, 3)), F = []; for (const i of [0, 1, 2, 0, 2, 3]) F.push(...c[i], 0, 1, 0, 0, 0, 0, 0, 1); this.floor = { b: buf(new Float32Array(F)), n: 6, m: ID() };
    [this.yaw, this.pitch] = D.view; this.zoom = 1; this.pan = [0, 0]; this.dirty = true; const pts = new Map(); let d0 = 0, m0 = null, slide = false; const two = () => { const [a, b] = [...pts.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]; }; cv.style.touchAction = 'none';
    cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch { /* old browser */ } pts.set(e.pointerId, [e.clientX, e.clientY]); slide = e.button > 0 || e.shiftKey; if (pts.size === 2) [d0, m0] = two(); };
    cv.oncontextmenu = e => e.preventDefault();
    cv.onpointermove = e => { const o = pts.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY]; if (pts.size === 1) { if (slide) this.shift(n[0] - o[0], n[1] - o[1]); else this.turn((n[0] - o[0]) * .009, (n[1] - o[1]) * .009); } pts.set(e.pointerId, n);
      if (pts.size === 2) { const [d, m] = two(); this.shift(m[0] - m0[0], m[1] - m0[1]); if (d0 > 10) this.scale(d / d0, m); d0 = d; m0 = m; } };   // two fingers: move and zoom
    cv.onpointerup = cv.onpointercancel = e => { pts.delete(e.pointerId); if (pts.size === 2) [d0, m0] = two(); }; cv.onwheel = e => { e.preventDefault(); this.scale(Math.exp(-e.deltaY * .0012), [e.clientX, e.clientY]); };
    cv.onkeydown = e => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (k) { e.preventDefault(); this.turn(...k); } else if (e.key === '+' || e.key === '=') this.scale(1.12); else if (e.key === '-') this.scale(1 / 1.12); };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; });
  }
  part(q, P) { const g = this.g; g.uniformMatrix4fv(P.M, false, q.m); g.bindBuffer(g.ARRAY_BUFFER, q.b); [[3, 0], [3, 12], [3, 24], [2, 36]].forEach(([n, o], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 44, o); }); g.drawArrays(g.TRIANGLES, 0, q.n); }
  turn(a, b) { this.yaw += a; this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch + b)); this.dirty = true; }
  /* distance of the eye, and millimetres for one pixel of the page in the middle of the model */
  dist() { const c = this.cv; return this.D.r * 3.4 * 1.12 / Math.min(1, c.clientWidth / c.clientHeight || 1) / this.zoom; }
  mm() { return 2 * this.dist() / 3.4 / (this.cv.clientHeight || 1); }
  shift(x, y) { const u = this.mm(), L = this.D.r * 1.3, f = v => Math.max(-L, Math.min(L, v)); this.pan = [f(this.pan[0] + x * u), f(this.pan[1] - y * u)]; this.dirty = true; }
  /* at = place on the page that stays under the fingers or the mouse */
  scale(k, at) {
    const u = this.mm(); this.zoom = Math.max(.5, Math.min(6, this.zoom * k)); this.dirty = true; if (!at) return;
    const q = this.cv.getBoundingClientRect(), g = 1 - this.mm() / u, w = this.mm(), x = at[0] - q.left - q.width / 2, y = at[1] - q.top - q.height / 2;
    this.shift(-(x * u * g) / w, -(y * u * g) / w);
  }
  home() { [this.yaw, this.pitch] = this.D.view; this.zoom = 1; this.pan = [0, 0]; this.dirty = true; }
  set(id, ...m) { const q = this.D.parts.find(x => x.id === id), n = on(...(q.base ? [q.base] : []), ...(m.length ? m : [ID()])); for (let i = 0; i < 16; i++) if (n[i] !== q.m[i]) { q.m = n; this.dirty = true; return; } }
  draw() {
    if (this.dead) return false; const c = this.cv, r = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (!w || !h) return false; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; this.dirty = true; } if (!this.dirty) return false; this.dirty = false;
    const g = this.g, D = this.D, f = 3.4, as = w / h, dist = D.r * f * 1.12 / Math.min(1, as) / this.zoom, near = Math.max(dist - D.r * 2.6, dist * .08), far = dist + D.r * 4, P = new Float32Array([f / as, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
    const W = on(rot(0, this.pitch), rot(1, this.yaw), this.up), V = this.V = on(P, move(this.pan[0], this.pan[1], -dist), W, move(-D.mid[0], -D.mid[1], -D.mid[2])), e = [0, 1, 2].map(i => W[i * 4 + 2] * dist - W[i * 4] * this.pan[0] - W[i * 4 + 1] * this.pan[1] + D.mid[i]), p = this.pm, u = this.eu;
    g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.disable(g.BLEND); g.useProgram(p.p); g.uniformMatrix4fv(p.V, false, V); g.uniformMatrix4fv(p.S, false, this.S); g.uniform3fv(p.E, e); g.uniform3fv(p.L, this.L); g.uniformMatrix3fv(p.U, false, [u[0], u[1], u[2], u[4], u[5], u[6], u[8], u[9], u[10]]); g.bindTexture(g.TEXTURE_2D, this.dt); g.uniform1i(p.D, 0); g.uniform1f(p.G, 0);
    for (const q of D.parts) if (!q.off) { g.uniform1f(p.Z, q.glow ? 1 : 0); this.part(q, p); } g.uniform1f(p.Z, 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); if (this.pitch > .02) { g.uniform1f(p.G, 1); this.part(this.floor, p); }
    if (this.tx) { const t = this.pt; g.useProgram(t.p); g.uniformMatrix4fv(t.V, false, V); g.bindTexture(g.TEXTURE_2D, this.tx); g.uniform1i(t.D, 0); g.disableVertexAttribArray(2); g.disableVertexAttribArray(3); for (const q of D.parts) if (q.tb && !q.off) { g.uniformMatrix4fv(t.M, false, q.m); g.bindBuffer(g.ARRAY_BUFFER, q.tb); g.vertexAttribPointer(0, 3, g.FLOAT, false, 20, 0); g.vertexAttribPointer(1, 2, g.FLOAT, false, 20, 12); g.drawArrays(g.TRIANGLES, 0, q.tn); } } g.depthMask(true); return true;
  }
  hide(id, off) { const q = this.D.parts.find(x => x.id === id); if (!!q.off !== off) { q.off = off; this.dirty = true; } }
  spot(p) { const q = pt(this.V, p); return [(q[0] / q[3] + 1) / 2 * this.cv.clientWidth, (1 - q[1] / q[3]) / 2 * this.cv.clientHeight]; }
  free() { const g = this.g; if (!g) return; this.dead = true; g.getExtension('WEBGL_lose_context')?.loseContext(); }
}
return { View, MODELS, move, rot, size, kit: { ALU, BAND, BLK, BLU, CAST, CAST2, DSCR, FIN, GLASS, GOLD, GREY, H, HOLE, ID, INK, LEDOFF, LG, Mesh, NICK, ORA, PI, PLA, PLA2, PLATE, PRN, RED, RUB, STEEL, TAU, TURN, WHT, at2, bore, circ, earth, fill, inset, loft, m12f, m12m, mat, move, on, pan, pt, rot, rr, screw, sheet, size, thread, warn } };   // kit: the tools for the files in the folders of the makers
})();
