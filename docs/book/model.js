/* Small 3D viewer (WebGL) with models of an encoder, a force/torque sensor and a servo drive with motor.
   The models are written in code after the public dimension drawings of the makers: sizes, connectors and
   colors of the parts are right, logos and styling are left out. No CAD data of the makers is used. MIT License. */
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
/* ---------- models: millimetres ---------- */
function encoder() {   /* after the dimension drawing: flange 58, collar 36, shaft 10 x 20 with a flat, housing 60 x 78 x 40.4 */
  const b = new Mesh(), s = new Mesh(), B = rot(2, PI);   // turned over: the connectors look up
  b.at(B); /* flange, turned: z = 0 is the front of the collar */
  b.turn([[6.2, -4.6], [6.2, -2.2], [7, -2.2], [7, -1.6], [10.6, -1.6], [10.6, -.5], [11.1, 0], [17.3, 0], [18, -.7], [18, -10]], TURN, 96); b.turn([[5.1, -3], [9, -3], [9.4, -1.5], [10.6, -1.5]], BLK, 64); b.turn([[9.2, -1.3], [8.4, -.9], [7.6, -1.3]], STEEL, 64);
  b.in(m => { const hs = []; for (let i = 0; i < 3; i++) { const a = H + i * TAU / 3; hs.push(bore(24 * Math.cos(a), 24 * Math.sin(a), 1.35, 6, TURN, 20), bore(24 * Math.cos(a + .349), 24 * Math.sin(a + .349), 1.8, 6, TURN, 20)); } m.slab(circ(29, 96), -3, 0, TURN, { b: .4, b0: .4, holes: hs, cone: .006 }); }, move(0, 0, -10)); b.turn([[26.5, -16.2], [26.5, -13]], TURN, 96); b.turn([[27.6, -16.4], [27.6, -15.4], [26.5, -15.4]], ALU, 96);
  /* housing: round above, straight below */
  const arch = (r, y) => { const o = [[-r, y], [r, y]]; for (let i = 0; i <= 40; i++) { const a = i / 40 * PI; o.push([r * Math.cos(a), r * Math.sin(a)]); } return o; };
  b.in(m => { m.slab(arch(29.3, -32.6), 0, 40.4, CAST, { b: 1.6, b0: .7, holes: [{ p: circ(11.4, 48), d: .9, w: CAST, f: CAST2, c: .4 }, bore(0, -20.4, 2.9, 1.3, CAST2, 28)] }); m.in(g => { g.slab(circ(10.7, 48), -1.4, -.1, CAST2, { b: .3 }); pan(g, 0, -20.4, -1.2, 2.3, NICK); earth(g, 5.8, -20.4, .06, 2.6, INK); }, move(0, 0, 40.4)); }, move(0, 0, -16.4), rot(1, PI));
  /* connection box with rounded corners, a joint line and four screws */
  b.in(m => { m.slab(rr(58.6, 39.2, 2), -.4, .5, HOLE, {}); }, move(0, -32.9, -36.7), rot(0, H));
  b.in(m => {   // here z looks out of the connector side, x across, y along the shaft
    const P = rr(60, 40.4, 3.2, 6), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], bite = []; for (let q = 0; q < 4; q++) { const [sx, sy] = c[q], X = sx * 30, Y = sy * 20.2, r = 7, arc = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * H; arc.push([X - sx * (r - 3 + 3 * Math.sin(a) - 0), Y - sy * (r - 3 + 3 * Math.cos(a))]); } const e = q % 2 ? [[X - sx * r, Y], ...arc.slice().reverse(), [X, Y - sy * r]] : [[X, Y - sy * r], ...arc, [X - sx * r, Y]]; bite.push(...e); } m.slab(P, 0, 9.6, CAST, { b: .3, b0: .3 }); m.slab(bite, 9.5, 15.8, CAST, { b: .9, nobot: 1 }); c.forEach(([x, y]) => { m.slab(at2(circ(2.9, 24), x * 26.7, y * 16.9), 9.5, 10.2, CAST2, {}); pan(m, x * 26.7, y * 16.9, 10.2, 2.4); });
    m.in(g => m12f(g, CAST), move(18.5, 11.85, 15.7)); m.in(g => m12f(g, CAST), move(-18.5, 11.85, 15.7)); m.in(g => m12m(g, NICK), move(0, 1.35, 15.7));   // two network sockets, one supply plug
    m.in(g => { g.slab(circ(8.7, 48), 0, 1.1, ALU, { b: .5, nobot: 1, holes: [{ p: rr(13, 1.7, .4, 2).map(([x, y]) => [x * .8 - y * .6, x * .6 + y * .8]), d: .9, w: ALU, f: DSCR }] }); }, move(0, 18.6 - 0, 15.7), move(0, 0, 0), size(.98, .98, 1));
    [[18, LG], [13, LG], [-13, LG], [-18, LEDOFF]].forEach(([x, k]) => m.in(g => { g.turn([[1.9, 0], [1.9, .25], [1.4, .25]], CAST2, 24); g.turn([[1.4, .1], [1, .55], [0, .75]], k, 24); }, move(x, -2.3 - 0, 15.7)));
    m.text('PORT 1', 18.5, 2.3, 15.85, 1.7, '#3b3f43').text('PORT 2', -18.5, 2.3, 15.85, 1.7, '#3b3f43').text('10-30 V', 0, -8.8, 15.85, 1.7, '#3b3f43');
  }, move(0, -33, -36.6), rot(0, H));
  /* side: clamp screw and type label */
  [1, -1].forEach(q => b.in(m => { m.slab(circ(3.6, 32), -1.4, .25, CAST2, { b: .2, nobot: 1, holes: [{ p: circ(2.7, 28), d: .5, w: CAST2, f: CAST2 }] }); screw(m, 0, 0, 2.4, NICK, -.1); }, move(q * 29.3, -8, -22), rot(1, q * H)));
  b.in(m => { m.slab(rr(27, 14, 1), 0, .15, mat('#d9dcde', 0, .5), {}); [['ENCODER', 4, 2.5], ['18 bit ST / 16 bit MT', .2, 1.9], ['10 ... 30 VDC   IP65', -3.6, 1.9]].forEach(([s, y, h]) => m.text(s, 0, -y, .22, h, '#23282c', { a: PI })); }, move(-29.4, -18.5, -40), rot(1, -H));
  /* shaft 10 mm with a flat of 15 mm */
  const cut = (r, d, n = 44) => { const a0 = Math.acos(d / r), o = []; for (let i = 0; i <= n; i++) { const a = a0 + i / n * 2 * (PI - a0); o.push([r * Math.cos(a), r * Math.sin(a)]); } return o; };
  s.rod(5, -3, 5, STEEL, 48, .1); s.slab(cut(5, 4), 5, 20, STEEL, { b: .6 }); s.box(4, 0, 12.6, .12, 1.6, 13, ORA); s.box(2, 0, 20, 3.2, 1.1, .12, ORA);
  return { parts: [{ mesh: b }, { mesh: s, id: 'shaft' }], r: 56, mid: [0, 20, -17], sun: -.75, view: [.72, .42], tags: [[[0, 0, 20], 'shaft'], [[-20, -20, -10], 'flange'], [[-18, 58, -28], 'conn'], [[-18, 49, -42], 'led']] };
}
function sensor(b, t) {   /* after the dimension drawing: 70 x 42 mm; z = 0 robot side, z = 42 tool side, connector at -X */
  const pol = (r, g) => [r * Math.cos(g * PI / 180), r * Math.sin(g * PI / 180)], R = 35;
  /* robot side with the electronics, 24 mm high, with a milled pocket for the connector */
  const notch = []; { const w = 8.7, d = 31.4, a = Math.asin(w / R); for (let i = 0; i <= 96; i++) { const q = PI + a + i / 96 * (TAU - 2 * a); notch.push([R * Math.cos(q), R * Math.sin(q)]); } notch.push([-d, w], [-d, -w]); }
  b.in(m => { const h = [bore(0, 0, 5, 4, ALU, 40)]; [22.5, 97, 142, -22.5, -97, -142].forEach(g => h.push({ p: circ(2.9, 26, ...pol(12, g)), d: 3, w: ALU, f: HOLE })); [60, -60].forEach(g => h.push({ p: circ(2, 20, ...pol(12, g)), d: 3, w: ALU, f: HOLE })); [22.5, 90, 157.5, -22.5, -90, -157.5].forEach(g => h.push(bore(...pol(30, g), 1.4, 5, ALU, 18))); [0, 180].forEach(g => h.push(bore(...pol(30, g), 2.5, 2, ALU, 24))); m.slab(circ(R, 96), -4.4, 0, ALU, { b: .6, nobot: 1, holes: h, cone: .004 }); [22.5, 97, 142, -22.5, -97, -142].forEach(g => screw(m, ...pol(12, g), 2.6, DSCR, .8)); [60, -60].forEach(g => screw(m, ...pol(12, g), 1.8, DSCR, .8)); }, rot(0, PI));
  b.slab(notch, 4.4, 18.4, ALU, { open: 1, nobot: 1 }); b.slab(circ(R, 96), 18.4, 24.1, ALU, { b: .25 }); b.patch(circ(R - .01, 96), 4.4, ALU);
  /* the connector: M8, 6 pins, on the flat of the pocket */
  b.in(m => { m.slab(circ(5.6, 6), 0, 2.6, NICK, { b: .5 }); m.turn([[4.3, 2.6], [4.3, 3.4], ...thread(4, 3.6, 10.6, .8), [3.4, 11.4], [3, 11.4], [3, 5]], NICK, 36); m.turn([[3, 9.6], [0, 9.6]], BLK, 24); for (let i = 0; i < 6; i++) m.in(g => g.rod(.32, 9, 11, GOLD, 8, .1), move(...pol(i < 5 ? 1.75 : 0, i * 72 + 18), 0)); [-4.3, 0, 4.3].forEach((x, i) => m.in(g => { g.turn([[1.2, 0], [1.2, .15], [1, .2]], ALU, 20); g.turn([[1, .1], [.6, .4], [0, .5]], i === 1 ? LG : LG, 20); }, move(x, -7, 0))); }, move(-31.4, 0, 11.4), rot(1, -H), rot(2, H * 0));
  b.in(m => { [['POWER', 4.3], ['COM', 0], ['STATUS', -4.3]].forEach(([s, y]) => m.text(s, 0, y, 0, 2.5, '#3a3e42', { round: 35.1 })); }, rot(2, PI + .47), move(35.12, 0, 11.4), rot(1, H), rot(2, H));
  b.in(m => { m.text('F/T 070', 0, 1.6, 0, 3.4, '#3a3e42', { round: 35.1 }).text('1200 N  28 Nm  IP67', 0, -3, 0, 2.1, '#3a3e42', { round: 35.1 }); }, rot(2, PI - .95), move(35.1, 0, 12), rot(1, H), rot(2, H));
  b.turn([[34.5, 24.1], [34.7, 24.6], [34.7, 34.6], [34.5, 35]], BAND, 96);   // soft ring over the measuring body
  /* tool side: bore 31.5, 4 x M6 on 50 mm, two pins, six screws */
  { const h = [{ p: circ(15.75, 72), d: 6.2, w: ALU, f: ALU, c: .5 }]; [45, 135, 225, 315].forEach(g => h.push(bore(...pol(25, g), 2.7, 6, ALU, 28))); [0, 180].forEach(g => h.push(bore(...pol(25, g), 3, 6, ALU, 28))); [22.7, -22.7, 90, -90, 157.3, -157.3].forEach(g => h.push({ p: circ(2.95, 28, ...pol(28.2, g)), d: 3.4, w: ALU, f: HOLE, c: .25 })); [67, 113].forEach(g => h.push(bore(...pol(28.2, g), 1.5, 4, ALU, 18))); t.slab(circ(R, 96), 35, 42, ALU, { b: .6, b0: .25, holes: h, cone: .004 }); [22.7, -22.7, 90, -90, 157.3, -157.3].forEach(g => t.in(m => screw(m, ...pol(28.2, g), 2.65, DSCR, .7), move(0, 0, 42))); }
  t.text('X', 21.2, 0, 42.1, 2.4, '#3a3e42', { a: -H }).text('Y', 0, 20.4, 42.1, 2.4, '#3a3e42');
}
function fts() {
  const b = new Mesh(), t = new Mesh(); sensor(b, t);
  const kx = mat('#e0452f', 0, .35), ky = mat('#1f9d4d', 0, .35), kz = mat('#2b74d6', 0, .35), arrow = k => { const a = new Mesh(); a.rod(1.5, 0, 24, k, 20, .1); a.turn([[0, 24], [3.6, 24], [0, 34]], k, 28); return a; };
  const ringm = k => { const a = new Mesh(), r = 14, N = 40; for (let i = 0; i < N; i++) { const p = i / N * 4.6, q = (i + 1) / N * 4.6; for (let j = 0; j < 10; j++) { const u = j / 10 * TAU, w = (j + 1) / 10 * TAU, P = (x, y) => [(r + 1.2 * Math.cos(y)) * Math.cos(x), (r + 1.2 * Math.cos(y)) * Math.sin(x), 1.2 * Math.sin(y)], n = (x, y) => [Math.cos(y) * Math.cos(x), Math.cos(y) * Math.sin(x), Math.sin(y)]; a.quad(P(p, u), P(q, u), P(q, w), P(p, w), [n(p, u), n(q, u), n(q, w), n(p, w)], k); } } a.at(rot(2, 4.6), move(r, 0, 0), rot(0, -H)).turn([[0, 0], [3.4, 0], [0, 9]], k, 20); return a; };
  return { parts: [{ mesh: b }, { mesh: t, id: 'tool' }, { mesh: arrow(kx), id: 'fx', thin: 1 }, { mesh: arrow(ky), id: 'fy', thin: 1 }, { mesh: arrow(kz), id: 'fz', thin: 1 }, { mesh: ringm(kx), id: 'mx', thin: 1 }, { mesh: ringm(ky), id: 'my', thin: 1 }, { mesh: ringm(kz), id: 'mz', thin: 1 }], r: 50, mid: [0, 0, 31], sun: -1.05, view: [1.02, .46], up: 1, floor: 0, tags: [[[-18, 26, 42], 'tool'], [[-26, -24, 3], 'robot'], [[-43, 0, 11], 'cable']] };
}
function ifb() {   /* interface box after the catalog drawing: 32.5 x 105.5 x 84 mm, on a 35 mm rail; with cable and sensor */
  const b = new Mesh(), X0 = -52, W = 32.5, H0 = 105.5, HH = H0 / 2, ZF = 42, CASE = mat('#c4c8cb', .35, .46), FR = mat('#d3d6d8', .3, .5), GRN = mat('#2f9a4a', 0, .45), led = [], x = v => v - W / 2, y = v => HH - v, INK2 = '#3f4448';
  /* case: an extruded profile with grooves on top, front and back plate with four screws */
  const P = [[-W / 2, -HH], [W / 2, -HH], [W / 2, HH - 1.6]]; for (let i = 0; i < 7; i++) { const c = W / 2 - 3 - i * 4.4; P.push([c + 1.5, HH - .4], [c + .7, HH - .4], [c + .5, HH - 1.7], [c - .5, HH - 1.7], [c - .7, HH - .4], [c - 1.5, HH - .4]); } P.push([-W / 2, HH - 1.6]);
  b.at(move(X0, 0, 0)); b.slab(P, -ZF + 2, ZF - 2, CASE, { open: 1 }); [[-W / 2 - .05, -1], [W / 2 + .05, 1]].forEach(([q, d]) => [-HH + 3, HH - 5].forEach(v => b.box(q, v, 0, .3, 1, 78, mat('#a9adb1', .35, .5)))); b.box(0, 0, -ZF + 1, W, H0, 2, CASE, .4, 1.2);
  b.in(f => {
    const rj = v => ({ p: [[-6.2, -7], [6.2, -7], [6.2, 7], [-6.2, 7]].map(p => [p[0] + x(16), p[1] + y(v)]), d: 13, w: BLK, f: HOLE });
    f.slab(rr(W, H0, 1.2, 5), -2, 0, FR, { b: .5, nobot: 1, holes: [rj(57), rj(76), { p: at2(rr(9.6, 12.4, .5), x(18.6), y(94.4)), d: 6, w: GRN, f: HOLE }] });
    [[4.6, 5], [W - 4.6, 5], [4.6, H0 - 5], [W - 4.6, H0 - 5]].forEach(([p, q]) => pan(f, x(p), y(q), 0, 2.7));
    [37, 86].forEach(v => f.box(0, y(v), .02, W - .6, .28, .06, mat('#6f757a', 0, .6)));
    /* antenna socket, only for Bluetooth */
    f.in(g => { g.slab(circ(4.4, 6), 0, 2.2, GOLD, { b: .3 }); g.turn([[3.2, 2.2], [3.2, 3.4], ...thread(3.1, 3.6, 10.4, .7), [2.5, 10.8], [2, 10.8], [2, 6]], GOLD, 32); g.turn([[2, 10], [0, 10]], WHT, 20); g.rod(.45, 9, 10.6, GOLD, 10, .1); }, move(x(10.4), y(12.6), 0)); f.text('ANT', x(3), y(12.6), .1, 1.8, INK2, { a: H });
    /* sensor socket M12 with the plug of the cable */
    f.in(g => { g.slab(circ(9, 6, 0, 0, .3), 0, 2.6, NICK, { b: .5 }); g.turn([[7.2, 2.6], [7.2, 9], [6.7, 9.5], [5.6, 9.5]], NICK, 40); g.turn([[6.5, 9.2], [7.4, 9.6], [7.4, 17], [6.8, 17.6], [6.3, 17.6]], NICK, 22); g.turn([[6.3, 17], [6.3, 29], [5.8, 30], [4.4, 39], [3.4, 42], [3, 42]], RUB, 36); }, move(x(12.6), y(28), 0)); f.text('SENSOR', x(3), y(28), .1, 1.8, INK2, { a: H });
    /* lamps: [x, y, name, color, where the word stands] */
    const L = [['status', 20.6, 9.6, 'STATUS', 1], ['com', 20.6, 14.8, 'COM', 1], ['sys', 14.6, 40.6, 'SYS', -1], ['rdy', 20.6, 40.6, 'RDY', 1], ['run', 14.6, 45.4, 'RUN/MS', -1], ['err', 20.6, 45.4, 'ERR/NS', 1]];
    L.forEach(([id, px, py, n, sd]) => { const X = x(px), Y = y(py); f.in(g => { g.turn([[1.5, 0], [1.5, .3], [1.25, .3]], GREY, 22); g.turn([[1.25, .2], [.8, .55], [0, .7]], LEDOFF, 22); }, move(X, Y, 0)); f.text(n, X + sd * (2.5 + n.length * .56), Y, .1, 1.5, INK2); led.push([id, X, Y, 1.35, .74]); });
    /* two network sockets with link and activity lamps */
    [['in', 57, 'IN'], ['out', 76, 'OUT']].forEach(([id, v, n]) => { const X = x(16), Y = y(v); [[-6.5, 0, .7, 14.8], [6.5, 0, .7, 14.8], [0, 7.2, 13.6, .7], [0, -7.2, 13.6, .7]].forEach(([dx, dy, w, h]) => f.box(X + dx, Y + dy, .1, w, h, .7, NICK, .1)); for (let i = 0; i < 8; i++) f.box(X - 4.8, Y - 4 + i * 1.15, -4.4, 1.6, .5, 7, GOLD); f.box(X + 5, Y, -3, 1.6, 6, 6, HOLE); [[5.6, 'l'], [-5.6, 'a']].forEach(([dy, k]) => { f.box(X + 5, Y + dy, -.2, 2, 2.2, .6, LEDOFF, .1); led.push([k + id, X + 5, Y + dy, 0, .16]); }); f.text(n, x(27.4), Y, .1, 2.5, INK2).text('LINK', x(26.6), Y + 5.7, .1, 1.4, INK2).text('ACT', x(26.2), Y - 5.7, .1, 1.4, INK2); });
    /* supply: green terminal with its plug */
    f.box(x(18.6), y(94.4), 4.4, 9, 11.6, 11, GRN, .5); [91.6, 97.2].forEach((v, i) => { f.in(g => g.rod(1.5, 0, .3, DSCR, 18, .05), move(x(18.6), y(v), 9.85)); f.box(x(18.6), y(v), 10.1, 2.2, .4, .2, HOLE); f.text(i ? 'GND' : '24V', x(27.4), y(v), .1, 2.1, INK2); });
  }, move(0, 0, ZF));
  b.in(g => { g.slab(rr(48, 30, 1), 0, .18, mat('#dfe2e4', 0, .5), {}); g.text('INTERFACE BOX', 0, 9.4, .26, 3.5, '#202428').text('IFB-EC   ID 1603604', 0, 3.4, .26, 2.7, '#202428').text('EtherCAT', 0, -1.6, .26, 2.7, '#202428').text('12 / 24 / 48 V', 0, -6.4, .26, 2.7, '#202428').text('0.4 / 0.2 / 0.1 A', 0, -10.8, .26, 2.7, '#202428'); }, move(W / 2, -10, -4), rot(1, H));
  /* rail 35 mm with the clip behind the box */
  { const yc = 70.25 - 17.5 - HH, zb = -ZF; b.box(0, yc, zb - 1.6, 22, 44, 3, mat('#8c9195', .8, .4), .3); [1, -1].forEach(q => { b.box(0, yc + q * 18.4, zb - 4.4, 20, 4, 3.4, mat('#8c9195', .8, .4), .3); b.box(6, yc + q * 15.2, zb - 4.1, 92, 4.6, 1, STEEL, .1); b.box(6, yc + q * 13, zb - 7.4, 92, 1, 7.4, STEEL, .1); }); b.box(6, yc, zb - 10.8, 92, 26.6, 1, STEEL, .1); for (let i = 0; i < 4; i++) b.in(g => g.patch(rr(13, 5.4, 2.6, 6), .02, HOLE), move(-28 + i * 23, yc, zb - 10.28)); }
  b.at();
  /* two wires of the supply */
  ['#c8322a', '#2a56b8'].forEach((c, i) => b.tube([[X0 + x(18.6) - 1.5, y(91.6 + i * 5.6) - .4, ZF + 9], [X0 + x(18.6) - 2, y(93 + i * 5) - 1, ZF + 17], [X0 + x(17) - 3 * i, y(110) - 6, ZF + 22], [X0 + x(12) - 3 * i, y(122), ZF + 14], [X0 + x(9) - 3 * i, y(124.5), ZF - 6], [X0 + x(7) - 3 * i, y(124.8), -ZF - 14]], 1.05, mat(c, 0, .5), 8));
  /* the sensor lies in front to the right, its plug looks to the box */
  const S = [move(58, -HH - 17.5, 34), rot(0, -H), rot(2, -.5)], a = new Mesh(), t = new Mesh(); a.m = on(...S); sensor(a, t);
  const at = p => pt(on(...S), p).slice(0, 3); a.in(g => { g.turn([[4.9, 5], [4.9, 11.4], [4.4, 12], [3.6, 12]], NICK, 22); g.box(0, 0, 16, 10, 10, 10, RUB, 1.6, 2.4); g.in(k => k.turn([[4.6, 3], [4.6, 8], [3.7, 16], [3.2, 18], [3, 18]], RUB, 28), move(0, 0, 16), rot(1, H)); }, move(-31.4, 0, 11.4), rot(1, -H));
  const q0 = at([-47.4, 0, 27]), q1 = at([-47.4, 0, 33]), q2 = at([-48, 0, 46]), C0 = [X0 + x(12.6), y(28)]; b.tube([[...C0, ZF + 40], [...C0, ZF + 46], [C0[0] + 6, C0[1] + 3, ZF + 57], [C0[0] + 25, C0[1] + 3, ZF + 58], [C0[0] + 47, C0[1] - 9, ZF + 38], [C0[0] + 58, C0[1] - 22, ZF + 6], [q2[0] - 4, q2[1] + 16, q2[2] + 1], [q2[0] - .5, q2[1] + 6, q2[2]], q1, q0], 3, RUB, 14);
  /* name flag on the cable */
  b.at(move(C0[0] + 25, C0[1] + 3, ZF + 57), rot(1, .12)); b.in(g => g.turn([[3, -1.6], [3.7, -1.6], [3.7, 1.6], [3, 1.6]], WHT, 26), rot(1, H - .15)); b.box(0, -5.6, 0, 1.4, 5.4, .5, WHT, .1); b.box(0, -13, 0, 31, 11, .6, WHT, .1); [0, Math.PI].forEach(r => b.in(g => g.text('FTS C-M8-M12-15', 0, -10.9, .34, 2.5, '#202428').text('15 m   ID 1608058', 0, -15.3, .34, 2.4, '#202428'), rot(1, r))); b.at();
  const lamp = ([id, X, Y, r, h]) => [LG, mat('#ff4a30', 0, .25), mat('#ffc21c', 0, .25)].slice(0, r ? 3 : 1).map((k, i) => { const m = new Mesh(); m.at(move(X0 + X, Y, ZF)); if (r) m.turn([[r, .1], [r, .3], [r * .7, h - .1], [0, h]], k, 22); else m.box(0, 0, h, 1.9, 2.1, .1, k); return { mesh: m, id: id + i, thin: 1, off: true, glow: 1 }; });
  return { parts: [{ mesh: b }, { mesh: a }, { mesh: t, base: on(...S) }, ...led.flatMap(lamp)], r: 90, mid: [2, -11, 14], sun: -.35, view: [.34, .26], tags: [[[X0 + x(10.4), y(12.6), ZF + 10], 'ant'], [[X0 + x(12.6), y(28), ZF + 20], 'sens'], [[X0 + x(27), y(43), ZF], 'leds'], [[X0 + x(16), y(57), ZF], 'net'], [[X0 + x(16), y(76), ZF], 'net2'], [[X0 + x(18.6), y(94.4), ZF + 9], 'pwr'], [[X0 + 38, 12, -50], 'rail'], [[C0[0] + 40, C0[1] - 3, ZF + 48], 'cable'], [at([0, 0, 42]), 'fts']] };
}
function drive() {   /* drive 40 x 168 x 155 mm, motor with 80 mm flange (shaft 19 x 35, key 6) */
  const b = new Mesh(), m = new Mesh(), s = new Mesh(), W = 40, Y = 84, ZF = 72, ZM = -28, ZB = -80, X0 = -88, A = move(X0, 0, 0), T1 = '#d4d7da';
  const y = v => Y - v, x = v => v - W / 2;   // millimetres from the top and from the left of the front, as in the drawing
  /* front panel with real openings */
  b.at(A); b.in(f => {
    const rj = (cx, q) => ({ p: [[-5.8, -7], [5.8, -7], [5.8, 7], [-5.8, 7]].map(p => [p[0] + cx, p[1] + y(43.5)]), d: 13, w: BLK, f: HOLE }), rnd = (w, h, r, cx, cy) => at2(rr(w, h, r, 5), cx, cy);
    f.slab(rr(W, 168, 1.2, 4), -14, 0, PLA, { b: .9, nobot: 1, holes: [{ p: rnd(9.4, 3.6, 1.7, x(12.4), y(30.7)), d: 5, w: NICK, f: HOLE }, rj(x(14)), rj(x(27.4)), { p: rnd(9.6, 20.4, 1.4, x(14.2), y(70.4)), d: 1.2, w: NICK, f: BLK }, { p: rnd(15, 10, .8, x(14), y(94)), d: 6, w: BLK, f: HOLE }, { p: rnd(11, 58, .5, x(14.6), y(129)), d: 7, w: BLK, f: HOLE }, { p: rnd(10.4, 20.6, .6, x(33), y(154)), d: 3.4, w: PLA2, f: PLA2 }] });
    /* display with five digits behind dark glass, five buttons */
    f.box(0, y(10), .1, 31, 11, .5, GLASS, .15, .8); for (let i = 0; i < 5; i++) f.text('8', -10 + i * 5, y(10), .42, 6.4, '#3a1512', { f: 'b' }).text('-', -10 + i * 5, y(10), .46, 6.4, '#ff5a3c', { f: 'b' });
    ['M', H, 0, PI, 'S'].forEach((q, i) => { const X = x(9.3 + i * 6.1); f.in(g => g.slab(rr(3.7, 4.6, .7, 4), -.4, 1.2, i ? i === 4 ? ORA : BLK : BLU, { b: .4, nobot: 1 }), move(X, y(19.6), 0)); if (i % 4) f.in(g => g.patch([[-.8, -.6], [.8, -.6], [0, .8]], 0, WHT), move(X, y(19.6), 1.26), rot(2, q)); else f.text(q, X, y(19.6), 1.26, 2.3, '#f3f4f5'); });
    f.box(0, y(25.2), -.03, W + .02, .5, .2, HOLE);
    f.in(g => { g.box(0, 0, -2.6, 6.6, .8, 4, BLK, .1); }, move(x(12.4), y(30.7), 0)); f.text('PC', x(4.2), y(30.7), .1, 2.1, T1);  warn(f, x(33), y(30.7), .06, 4, PRN);
    /* network sockets: metal shell, eight contacts, lamps */
    [14, 27.4].forEach((c, q) => { const X = x(c), S = q ? 1 : -1; [[-6.1, 0, .6, 14.4], [6.1, 0, .6, 14.4], [0, 7.1, 12.8, .6], [0, -7.1, 12.8, .6]].forEach(([dx, dy, w, h]) => f.box(X + dx, y(43.5) + dy, .05, w, h, .6, NICK, .1)); for (let i = 0; i < 8; i++) f.box(X - S * 4.6, y(43.5) - 4 + i * 1.15, -4.4, 1.6, .5, 7, GOLD); f.box(X + S * 4.9, y(43.5), -3, 1.6, 6, 6, HOLE); f.box(X + S * 4.8, y(43.5) + 5.6, -.2, 1.9, 2, .5, LG, .1); f.box(X + S * 4.8, y(43.5) - 5.6, -.2, 1.9, 2, .5, q ? LEDOFF : LG, .1); });
    f.text('IN', x(4), y(42), .1, 2, T1).text('CN3', x(4), y(46), .1, 1.8, T1).text('OUT', x(37), y(42), .1, 1.8, T1).text('CN4', x(37), y(46), .1, 1.8, T1);
    /* CN1: high-density D-sub with 15 contacts, long side upright */
    f.in(g => { const D = rr(9.6, 31, 2.4, 6), sh = [[-3.2, -8.8], [2.6, -7.9], [3.4, -7], [3.4, 7], [2.6, 7.9], [-3.2, 8.8], [-4, 8], [-4, -8]]; g.slab(D, 0, .9, NICK, { b: .3, holes: [{ p: inset(sh, -.2), d: .9, w: NICK, f: BLK }] }); g.wall(sh, .5, sh, 5.4, NICK); g.wall(inset(sh, .45).reverse(), .5, inset(sh, .45).reverse(), 5.4, NICK); for (const t of fill(sh, [inset(sh, .45)])) g.tri([...t[0], 5.4], [...t[1], 5.4], [...t[2], 5.4], [0, 0, 1], [0, 0, 1], [0, 0, 1], NICK); g.slab(inset(sh, .5), 0, 5, BLK, { b: .2 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) g.in(h => h.patch(circ(.5, 10), 5.04, HOLE), move(-2.3 + r * 2, -4.9 + i * 2.35 + (r === 1 ? 1.1 : 0), 0)); [-12.6, 12.6].forEach(v => g.in(h => h.slab(circ(2.5, 6), .8, 5.6, NICK, { b: .3, holes: [bore(0, 0, 1.3, 3, NICK, 18)] }), move(0, v, 0))); }, move(x(14.2), y(70.4), 0)); f.text('CN1', x(4.4), y(70.4), .1, 2.1, T1);
    /* CN2: encoder socket */
    f.in(g => { const D = [[-5.4, -3], [-4, -4], [4, -4], [5.4, -3], [5.4, 3], [4, 4], [-4, 4], [-5.4, 3]]; g.slab(D, -5, .8, NICK, { b: .2, holes: [{ p: inset(D, .7), d: 4.6, w: NICK, f: BLK }] }); g.box(0, 0, -1.8, 7, 1.7, 4, WHT, .1); for (let i = 0; i < 3; i++) [-1, 1].forEach(q => g.box(-2.2 + i * 2.2, q * .95, -1.8, .9, .25, 3.6, GOLD)); }, move(x(14), y(94), 0)); f.text('CN2', x(29), y(94), .1, 2.1, T1); f.patch(circ(1.6, 24, x(5.2), y(101)), .06, HOLE);
    /* power terminal with eleven pins */
    ['L1C', 'L2C', 'L1', 'L2', 'P+', 'Br', 'N', 'U', 'V', 'W', 'PE'].forEach((n, i) => { const v = y(129) + 25 - i * 5, u = [2, 3, 7, 8, 9].includes(i); f.box(x(14.6), v, -3.6, 1.1, 1.1, 6, NICK, .15); f.box(x(14.6), v + 2.5, -4, 10.8, .7, 5.6, BLK, .1); f.box(x(24.4), v, .06, 5.4, 4.6, .16, u ? BLU : WHT); f.text(n, x(24.4), v, .2, n.length > 2 ? 2 : 2.4, u ? '#ffffff' : '#202428'); });
    /* two earth screws on a metal plate */
    f.box(x(33), y(154), -3, 9.4, 19.6, 1, NICK, .2); [149.2, 158.8].forEach(v => pan(f, x(33), y(v), -2.5, 3.6)); earth(f, x(33), y(140), .06, 3.4, PRN);
  }, move(0, 0, ZF));
  /* housing behind the front */
  const half = ZF - 14 - ZM, zc = (ZF - 14 + ZM) / 2, slot = (g, cx, cy, w = 5.4, h = 1.5) => g.patch(at2(rr(w, h, h / 2 - .01, 4), cx, cy), .07, HOLE);
  b.in(f => { f.slab(at2(rr(half + .02, 163, 0), 0, -2.5), -39.9, 0, PLA, { b: .5 }); for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) slot(f, -22 + c * 7.6 + (r % 2) * 3.8, 66 - r * 4.4); for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) slot(f, 0 + c * 7.6 + (r % 2) * 3.8, -46 - r * 4.4); [0, 1].forEach(q => { const v = q ? 44 : -38; f.box(0, v + 3, .05, half - 5, .35, .12, HOLE); });
    f.slab(at2(rr(50, 46, 1), 0, 3), 0, .2, mat('#c8cbce', 0, .5), {}); f.text('AC SERVO DRIVE', 0, 20, .28, 3.6, '#202428').text('400 W   2.5 A', 0, 13, .28, 3, '#202428').text('1PH 200-240 VAC', 0, 7.6, .28, 2.6, '#202428').text('EtherCAT  CoE  STO', 0, 2.4, .28, 2.6, '#202428').text('WAIT 10 MIN', 3, -8, .28, 3.4, '#a01c10').text('AFTER POWER OFF', 0, -13, .28, 2.8, '#a01c10'); warn(f, -14, -7.8, .26, 5.4, RED); }, move(W / 2, 0, zc), rot(1, H));
  /* top: vents, CN5 and CN6 (STO) */
  b.in(f => { f.slab(at2(rr(W - .1, half, 0), .03, 0), -5.2, 0, PLA, { b: .5, holes: [[-24.5, 11, 13], [-9.4, 13, 8]].map(([v, w, h]) => ({ p: at2(rr(w + 2, h + 2, .6), -3, v), d: 5, w: PLA2, f: null })) }); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) slot(f, -12 + c * 7 + (r % 2) * 3.5, 2 + r * 4.6 - 0); [[-24.5, 'CN5', 11, 13], [-9.4, 'CN6', 13, 8]].forEach(([v, n, w, h]) => { f.slab(at2(rr(w + 2, h + 2, .6), -3, v), -4, .5, PLA2, { b: .2, holes: [{ p: at2(rr(w, h, .3), -3, v), d: 4, w: BLK, f: HOLE }] }); const nx = n === 'CN5' ? 2 : 4, ny = n === 'CN5' ? 6 : 2; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) f.box(-3 + (i - (nx - 1) / 2) * (nx === 2 ? 4 : 3), v + (j - (ny - 1) / 2) * (ny === 6 ? 1.9 : 3.2), -2, nx === 2 ? .7 : 1.6, nx === 2 ? .7 : 1.6, 3, nx === 2 ? GOLD : WHT); f.text(n, 9.6, v, .14, 2.6, T1); }); f.text('STO', 9.6, -13, .14, 2.2, T1); }, move(0, Y, zc), rot(0, -H));
  /* heat sink: upright fins, mounting plate with a hole above and a slot below */
  { const n = 8, z0 = ZB + 5, z1 = ZM - 1; b.box(-15, 0, (z0 + z1) / 2, 9, 162, z1 - z0, FIN, .3); for (let i = 0; i < n; i++) b.box(4, 0, z0 + 2 + i * (z1 - z0 - 3) / (n - 1), 31, 160, 1.5, FIN, .35); }
  b.in(f => { const P = [[-20, -76], [-9, -76], [-9, -88], [-5.6, -88], [-5.6, -82.4], [-2.4, -82.4], [-2.4, -88], [2, -88], [2, -76], [20, -76], [20, 88], [2, 88], [-20, 88]]; f.slab(P, 0, 4, PLATE, { b: .3, holes: [{ p: circ(2.6, 28, 12, 82), d: 4.1, w: PLATE, f: null }] }); }, move(0, 0, ZB));
  b.at();
  /* motor */
  const M = [move(66, -44, -6)]; m.at(...M); const oct = (w, c) => [[-w + c, -w], [w - c, -w], [w, -w + c], [w, w - c], [w - c, w], [-w + c, w], [-w, w - c], [-w, -w + c]];
  m.slab(rr(80, 80, 7, 6), -8.1, 0, ALU, { b: .6, b0: .4, cone: .003, holes: [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([p, q]) => ({ p: circ(3.25, 28, p * 31.8, q * 31.8), d: 8.2, w: ALU, f: HOLE, c: .4 })) });
  m.turn([[35, 0], [35, 2.6], [34.6, 3], [27.5, 3], [27, 2.6], [27, 1], [18.4, 1], [18, .6], [18, -1.5], [10.6, -1.5]], TURN, 96); m.turn([[17.6, -1], [16, -.4], [12.2, -.4], [11, -1.2], [9.6, -1.2]], BLK, 64); m.turn([[15.2, -.36], [14.4, -.1], [13.6, -.36]], STEEL, 64);
  m.slab(oct(38.6, 9.5), -62, -8.1, ALU, { b0: .3 }); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([p, q]) => m.in(g => g.rod(3.4, -8.4, -8.1 - 0, DSCR, 20, .1), move(p * 31.8, q * 31.8, 0)));
  m.slab(oct(38.2, 9), -91, -62.2, BLK, { b0: 2.4 }); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([p, q]) => m.in(g => screw(g, 0, 0, 2.2, DSCR), move(p * 30, q * 30, -90.8), rot(0, PI)));
  /* both plugs of the motor on top */
  m.in(g => { g.slab(rr(27, 21, 3), 0, 7, BLK, { b: 1.2 }); g.slab(rr(17, 13, 2), 6, 13, BLK, { b: .8 }); [-1, 1].forEach(q => pan(g, q * 11, 7, 6.8, 1.6)); }, move(0, 38.4, -47), rot(0, -H)); m.in(g => { g.slab(rr(25, 15, 2.4), 0, 6, BLK, { b: 1 }); g.slab(rr(14, 10, 2), 5, 12, BLK, { b: .8 }); [-1, 1].forEach(q => pan(g, q * 9.6, 0, 5.8, 1.5)); }, move(0, 38, -78), rot(0, -H));
  m.in(g => { g.slab(rr(44, 40, 1.4), 0, .18, mat('#d5d8da', 0, .45), {}); g.text('AC SERVO MOTOR', 0, 14, .26, 3.4, '#202428').text('750 W   220 VAC', 0, 7, .26, 3, '#202428').text('2.39 Nm   4.1 A', 0, 1.6, .26, 3, '#202428').text('3000 rpm   23 bit', 0, -3.8, .26, 3, '#202428').text('IP67   CL. F', 0, -9.2, .26, 3, '#202428'); }, move(38.6, -2, -35), rot(1, H)); m.in(g => { g.slab(rr(44, 40, 1.4), 0, .18, mat('#d5d8da', 0, .45), {}); g.text('AC SERVO MOTOR', 0, 14, .26, 3.4, '#202428').text('750 W   220 VAC', 0, 7, .26, 3, '#202428').text('2.39 Nm   4.1 A', 0, 1.6, .26, 3, '#202428').text('3000 rpm   23 bit', 0, -3.8, .26, 3, '#202428').text('IP67   CL. F', 0, -9.2, .26, 3, '#202428'); }, move(-38.6, -2, -35), rot(1, -H));
  /* shaft: 19 mm, key 6 mm, thread M5 in the end */
  s.turn([[9.6, -1.4], [9.5, 34], [8.7, 35]], STEEL, 72); { const h = [{ p: circ(2.5, 24), d: 8, w: STEEL, f: HOLE, c: .8 }]; s.in(g => g.slab(circ(8.72, 72), -1, 0, TURN, { nobot: 1, holes: h }), move(0, 0, 35)); } s.in(g => g.slab(rr(6, 25, 3, 8), 0, 5.6, NICK, { b: .3 }), move(0, 6.4, 19), rot(0, -H)); s.patch(at2(rr(1.8, 5, .4), 0, -5.8), 35.06, ORA); s.box(0, -9.46, 24, 1.8, .16, 18, ORA);
  /* cables with their plugs */
  b.in(g => { g.box(0, 0, 7, 12.4, 8.4, 15, BLK, .8, 1); g.box(0, 0, 17, 9, 6.6, 6, RUB, .8, 1); }, move(X0 + x(14), y(94), ZF)); b.tube([[X0 + x(14), y(94), ZF + 18], [X0 + x(14), y(97), ZF + 30], [X0 + 2, y(124), ZF + 38], [X0 + 22, y(165), ZF + 22], [X0 + 62, y(172), ZF - 18], [X0 + 92, y(140), ZB + 14], [X0 + 120, y(92), ZB - 16], [66, 20, -90], [66, 8, -84], [66, 4, -84]], 2.7, RUB);
  b.in(g => { g.box(0, 0, 4, 9.6, 20.6, 14, BLK, .6); }, move(X0 + x(14.6), y(129) - 17.5, ZF)); ['#d93025', '#f2f2f2', '#2f6fd8', '#8ebf2f'].forEach((c, i) => b.tube([[X0 + x(14.6), y(129) - 10 - i * 5, ZF + 9], [X0 + x(15), y(129) - 11 - i * 5, ZF + 18], [X0 + x(19), y(129) - 21 - i * 3, ZF + 25], [X0 + x(26), y(129) - 33 - i * 1.4, ZF + 24], [X0 + x(32), y(129) - 39, ZF + 21]], 1.15, mat(c, 0, .5), 8)); b.tube([[X0 + x(27), y(129) - 34, ZF + 24.5], [X0 + x(36), y(129) - 41, ZF + 18], [X0 + 48, y(176), ZF - 6], [X0 + 80, y(160), ZF - 60], [X0 + 104, y(110), ZB + 14], [X0 + 130, y(82), ZB + 14], [66, 24, -56], [66, 12, -53], [66, 7, -53]], 3.8, RUB, 14);
  return { parts: [{ mesh: b }, { mesh: m }, { mesh: s, id: 'shaft', base: move(66, -44, -6) }], r: 128, mid: [-14, 6, 0], view: [-.52, .3], floor: -89, tags: [[[X0 + 8, y(10), ZF], 'disp'], [[X0 + 10, y(44), ZF], 'ecat'], [[X0 + 0, y(70), ZF], 'cn1'], [[X0, Y, 24], 'sto'], [[X0 + 2, y(129), ZF], 'power'], [[66, 4, -60], 'motor'], [[66, -44, 29], 'shaft']] };
}
const MODELS = { enc: encoder, fts, ifb, drive };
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
    const buf = v => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW); return b; }, pic = words(D.parts), up = this.up = D.up ? rot(0, -H) : ID(); let lo = 1e9, hi = 0;
    D.parts.forEach(q => { const v = new Float32Array(q.mesh.v); q.m = q.base || ID(); if (!q.thin) for (let i = 0; i < v.length; i += 11) { const w = pt(mul(up, q.m), [v[i], v[i + 1], v[i + 2]]); if (w[1] < lo) lo = w[1]; } q.n = v.length / 11; q.b = buf(v); if (q.t.length) { q.tn = q.t.length / 5; q.tb = buf(q.t); } q.mesh = q.t = null; hi += q.n; }); this.corners = hi;
    if (pic) { this.tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.tx); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, pic); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); const a = g.getExtension('EXT_texture_filter_anisotropic'); if (a) g.texParameterf(g.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    /* light and its shadow picture, made once: only round parts turn */
    const iu = this.iu = D.up ? rot(0, H) : ID(), sun = .7 + (D.sun || 0), dir = [.65 * Math.sin(sun), .8, .65 * Math.cos(sun)], eu = this.eu = on(rot(1, -(D.sun || 0)), up), w3 = pt(iu, dir); this.L = w3.slice(0, 3); const R = D.r * 1.42, el = Math.asin(dir[1] / Math.hypot(...dir)), az = Math.atan2(dir[0], dir[2]), O = ID(); O[0] = O[5] = 1 / R; O[10] = -1 / (R * 1.6); this.S = on(O, rot(0, el), rot(1, -az), up, move(-D.mid[0], -D.mid[1], -D.mid[2]));
    this.dt = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.dt); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, SM, SM, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    const fb = g.createFramebuffer(), rb = g.createRenderbuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.dt, 0); g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, SM, SM); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb);
    g.enable(g.DEPTH_TEST); g.viewport(0, 0, SM, SM); g.clearColor(1, 1, 1, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(this.pz.p); g.uniformMatrix4fv(this.pz.V, false, this.S); g.uniformMatrix4fv(this.pz.S, false, this.S); for (const q of D.parts) if (!q.thin) this.part(q, this.pz); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(fb); g.deleteRenderbuffer(rb);
    const y = lo - .3, s = D.r * 2.2, m = pt(up, D.mid), c = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => pt(iu, [m[0] + a, y, m[2] + b]).slice(0, 3)), F = []; for (const i of [0, 1, 2, 0, 2, 3]) F.push(...c[i], 0, 1, 0, 0, 0, 0, 0, 1); this.floor = { b: buf(new Float32Array(F)), n: 6, m: ID() };
    [this.yaw, this.pitch] = D.view; this.zoom = 1; this.dirty = true; const pts = new Map(); let d0 = 0; cv.style.touchAction = 'none';
    cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch { /* old browser */ } pts.set(e.pointerId, [e.clientX, e.clientY]); d0 = 0; };
    cv.onpointermove = e => { const o = pts.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY]; if (pts.size === 1) this.turn((n[0] - o[0]) * .009, (n[1] - o[1]) * .009); pts.set(e.pointerId, n); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0) this.scale(d / d0); d0 = d; } };
    cv.onpointerup = cv.onpointercancel = e => { pts.delete(e.pointerId); d0 = 0; }; cv.onwheel = e => { e.preventDefault(); this.scale(Math.exp(-e.deltaY * .0012)); };
    cv.onkeydown = e => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (k) { e.preventDefault(); this.turn(...k); } else if (e.key === '+' || e.key === '=') this.scale(1.12); else if (e.key === '-') this.scale(1 / 1.12); };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; });
  }
  part(q, P) { const g = this.g; g.uniformMatrix4fv(P.M, false, q.m); g.bindBuffer(g.ARRAY_BUFFER, q.b); [[3, 0], [3, 12], [3, 24], [2, 36]].forEach(([n, o], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 44, o); }); g.drawArrays(g.TRIANGLES, 0, q.n); }
  turn(a, b) { this.yaw += a; this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch + b)); this.dirty = true; }
  scale(k) { this.zoom = Math.max(.5, Math.min(6, this.zoom * k)); this.dirty = true; }
  home() { [this.yaw, this.pitch] = this.D.view; this.zoom = 1; this.dirty = true; }
  set(id, ...m) { const q = this.D.parts.find(x => x.id === id), n = on(...(q.base ? [q.base] : []), ...(m.length ? m : [ID()])); for (let i = 0; i < 16; i++) if (n[i] !== q.m[i]) { q.m = n; this.dirty = true; return; } }
  draw() {
    if (this.dead) return false; const c = this.cv, r = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (!w || !h) return false; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; this.dirty = true; } if (!this.dirty) return false; this.dirty = false;
    const g = this.g, D = this.D, f = 3.4, as = w / h, dist = D.r * f * 1.12 / Math.min(1, as) / this.zoom, near = Math.max(dist - D.r * 2.6, dist * .08), far = dist + D.r * 4, P = new Float32Array([f / as, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
    const W = on(rot(0, this.pitch), rot(1, this.yaw), this.up), V = this.V = on(P, move(0, 0, -dist), W, move(-D.mid[0], -D.mid[1], -D.mid[2])), e = [0, 1, 2].map(i => W[i * 4 + 2] * dist + D.mid[i]), p = this.pm, u = this.eu;
    g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.disable(g.BLEND); g.useProgram(p.p); g.uniformMatrix4fv(p.V, false, V); g.uniformMatrix4fv(p.S, false, this.S); g.uniform3fv(p.E, e); g.uniform3fv(p.L, this.L); g.uniformMatrix3fv(p.U, false, [u[0], u[1], u[2], u[4], u[5], u[6], u[8], u[9], u[10]]); g.bindTexture(g.TEXTURE_2D, this.dt); g.uniform1i(p.D, 0); g.uniform1f(p.G, 0);
    for (const q of D.parts) if (!q.off) { g.uniform1f(p.Z, q.glow ? 1 : 0); this.part(q, p); } g.uniform1f(p.Z, 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); if (this.pitch > .02) { g.uniform1f(p.G, 1); this.part(this.floor, p); }
    if (this.tx) { const t = this.pt; g.useProgram(t.p); g.uniformMatrix4fv(t.V, false, V); g.bindTexture(g.TEXTURE_2D, this.tx); g.uniform1i(t.D, 0); g.disableVertexAttribArray(2); g.disableVertexAttribArray(3); for (const q of D.parts) if (q.tb && !q.off) { g.uniformMatrix4fv(t.M, false, q.m); g.bindBuffer(g.ARRAY_BUFFER, q.tb); g.vertexAttribPointer(0, 3, g.FLOAT, false, 20, 0); g.vertexAttribPointer(1, 2, g.FLOAT, false, 20, 12); g.drawArrays(g.TRIANGLES, 0, q.tn); } } g.depthMask(true); return true;
  }
  hide(id, off) { const q = this.D.parts.find(x => x.id === id); if (!!q.off !== off) { q.off = off; this.dirty = true; } }
  spot(p) { const q = pt(this.V, p); return [(q[0] / q[3] + 1) / 2 * this.cv.clientWidth, (1 - q[1] / q[3]) / 2 * this.cv.clientHeight]; }
  free() { const g = this.g; if (!g) return; this.dead = true; g.getExtension('WEBGL_lose_context')?.loseContext(); }
}
return { View, MODELS, move, rot, size };
})();
