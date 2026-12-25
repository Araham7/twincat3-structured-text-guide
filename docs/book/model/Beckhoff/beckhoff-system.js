/* A complete control panel with the Beckhoff parts of this folder: C6040-0090, CU8130-0240, PS2001-2420-1001, the terminal station and the two cables C9900-K903 (5 m) and ZK1090-9191-1020 (2 m), with all wires. Own model, written in code; it puts the other models of this folder together. MIT License.
   Every wire ends in the hole of its terminal point. The connections follow the public manuals: UPS and PC with one shielded cable (CU8130-0240, "Connection via UPS-OCT"), EL9550-0012 to EK1100 (EL9xxx, "Application example"), pins of X101 and X102, network port LAN 2 (C6040). Circuit breakers, terminal blocks, ducts and plate are usual ones, not after a product. The places on the plate are chosen here with the free space that the manuals ask for.
   This is a picture for learning, not a circuit diagram for building. Load it after the other files of this folder. */
(() => {
'use strict';
const { kit: { H, HOLE, ID, Mesh, NICK, STEEL, TAU, bk, circ, earth, mat, move, on, pan, rot, rr }, MODELS } = window.STModel, { END, box, rj45plug, say } = bk;
/* x = to the right, y = up, z = to the front; the plate is at z = 0. R1, R2 = middle of the rails, RZ = their front */
const R1 = 110, R2 = -108, RZ = 7.5, XS = -211.7, PS = -185, UP = 14, PC = [281.5, 10, 15], DEEP = 48;
const DUCT = { H1: [218, 256], H2: [-20, 18], H3: [-228, -190], VL: [-326, -292], VM: [-32, 0], VR: [126, 160] };
const V24 = mat('#c3261d', 0, .42), V0 = mat('#24408c', 0, .42), LB = mat('#6fb0dc', 0, .42), BR = mat('#6d4426', 0, .42), GN = mat('#3f9a35', 0, .42), YE = mat('#ead12c', 0, .42), BK = mat('#202124', 0, .5), BRN = mat('#80521c', 0, .4), BKW = mat('#26272a', 0, .35), BRAID = mat('#a9aeb2', .9, .36), TIN = mat('#c8cccf', 1, .3), GREEN = mat('#399444', 0, .5), PLATE = mat('#c9cecf', .5, .5), GRAY = mat('#a9aeb0', 0, .6), LG = mat('#e2e4e1', 0, .5), DG = mat('#2b2f33', 0, .5), MBL = mat('#4b86c6', 0, .5), RED = mat('#d8202c', 0, .35);
const COL = { v24: V24, v0: V0, n: LB, l: BR, brn: BRN, blk: BKW, sh: BRAID };
const sub = (a, b) => a.map((v, i) => v - b[i]), len = a => Math.hypot(...a), un = a => { const l = len(a) || 1; return a.map(v => v / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* line with round corners of radius r; short = corners that had to be made smaller */
let short = [];
function bend(P, r) {
  const o = [P[0]]; for (let i = 1; i + 1 < P.length; i++) {
    const p = P[i], a = un(sub(P[i - 1], p)), b = un(sub(P[i + 1], p)), t = Math.PI - Math.acos(Math.max(-1, Math.min(1, dot(a, b)))); if (t < .03) { o.push(p); continue; }
    const room = Math.min(len(sub(P[i - 1], p)) * (i > 1 ? .5 : 1), len(sub(P[i + 1], p)) * (i + 2 < P.length ? .5 : 1)), d = Math.min(r * Math.tan(t / 2), room), q = d / Math.tan(t / 2); if (q < r - .5) short.push([+q.toFixed(1), r, p.map(Math.round)]);
    const c = un(a.map((v, k) => v + b[k])), m = p.map((v, k) => v + c[k] * q / Math.cos(t / 2)), u = un(sub(p.map((v, k) => v + a[k] * d), m)), w = un(sub(a.map((v, k) => -v), u.map(v => v * dot(a.map(x => -x), u)))), n = Math.max(2, Math.ceil(t / .32)); for (let j = 0; j <= n; j++) { const s = t * j / n; o.push(m.map((v, k) => v + q * (u[k] * Math.cos(s) + w[k] * Math.sin(s)))); }
  } o.push(P[P.length - 1]); return o.filter((p, i) => !i || len(sub(p, o[i - 1])) > .01);
}
/* round skin along the line L; k = color or, for the protective conductor, 'pe' = green and yellow */
function skin(m, L, r, k, seg = 8) {
  let U = null; const R = L.map((p, i) => { const D = un(sub(L[Math.min(L.length - 1, i + 1)], L[Math.max(0, i - 1)])); let u = U || (Math.abs(D[1]) < .9 ? [0, 1, 0] : [1, 0, 0]); const s = dot(u, D); U = u = un(u.map((v, q) => v - D[q] * s)); const V = cr(D, u); return Array.from({ length: seg + 1 }, (_, j) => { const t = j / seg * TAU; return u.map((v, q) => v * Math.cos(t) + V[q] * Math.sin(t)); }); }), at = (i, n) => L[i].map((v, q) => v + n[q] * r);
  for (let i = 0; i + 1 < L.length; i++) for (let j = 0; j < seg; j++) { const N = [R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j]]; m.quad(at(i, N[0]), at(i, N[1]), at(i + 1, N[2]), at(i + 1, N[3]), N, k === 'pe' ? (j % 4 === 1 ? YE : GN) : k); }
}
const total = L => L.reduce((s, p, i) => i ? s + len(sub(p, L[i - 1])) : 0, 0);
/* the part of the line L from a to b mm */
function piece(L, a, b) { const o = []; let s = 0; for (let i = 0; i + 1 < L.length; i++) { const d = len(sub(L[i + 1], L[i])), P = t => L[i].map((v, k) => v + (L[i + 1][k] - v) * t); if (s + d > a && s < b) { if (!o.length) o.push(P(Math.max(0, (a - s) / d))); o.push(P(Math.min(1, (b - s) / d))); } s += d; } return o; }
/* turns of a cable on the plate: from the lowest point, anticlockwise, to the highest one; S = [step inwards, layer] of every turn */
function ring(cx, cy, R, z, d, S) { const n = 32, o = [], N = S.length; for (let i = 1; i < (N - .5) * n; i++) { const k = Math.floor(i / n), f = i / n - k, t = f < .55 || k === N - 1 ? 0 : (f - .55) / .45, s = t * t * (3 - 2 * t), [a, b] = S[k], [e, g] = S[Math.min(N - 1, k + 1)], r = R - (a + (e - a) * s) * d, w = -H + i / n * TAU; o.push([cx + r * Math.cos(w), cy + r * Math.sin(w), z + (b + (g - b) * s) * d]); } return o; }
/* ---------- terminal points: [place of the hole, direction out of it] ---------- */
const el = (n, p) => { const i = (p - 1) % 4; return [[XS + n * 12 + (p > 4 ? 7.5 : 2.5), R2 + [29.1, 13.1, -5.3, -23.7][i], RZ + [56.4, 54.4, 52.4, 50.4][i]], [0, 0, 1]]; };
const ek = p => { const i = (p - 1) % 4; return [[XS - 46.3 + (p > 4 ? 42 : 37), R2 + 7.8 + [21.2, 5.2, -13.2, -31.6][i], RZ + 20.5 + [35.9, 33.9, 31.9, 29.9][i]], [0, 0, 1]]; };
const psu = (s, i) => s > 0 ? [[PS + 8.2 + (i + .5) * 6.35, R1 + 58.9 + 5.5, RZ + 106.7], [0, 1, 0]] : [[PS + 14.45 + (i + .5) * 6.35, R1 + 58.9 - 123.3, RZ + 106.7], [0, -1, 0]];
const ups = p => [[UP + 7.6, R1 - 31 + 41.1 - (p - 1) * 3.81, RZ + 11.4 + 72.2], [0, 0, 1]], pc = p => [[PC[0] - 16, PC[1] + 163 + p * 5, PC[2] + 141], [0, 0, 1]];
const MCB = { F0: [-228, -210], F1: [-108], F2: [-90], F3: [-72] }, BLOCK = { L: [-281, R1], N: [-273, R1], PE1: [-265, R1], PE2: [-257, R1], PE3: [-249, R1], M1: [-55, R1], M2: [-47, R1], E1: [14, R2], E2: [22, R2], E3: [30, R2], E4: [38, R2], G1: [116, R1], G2: [-58, R2] };
const mcb = (n, s, i = 0) => [[MCB[n][i], R1 + s * 42, 30], [0, s, 0]], blk = (n, s) => [[BLOCK[n][0], BLOCK[n][1] + s * 24, 30], [0, s, 0]];
/* ---------- all wires: id, color, radius, [from, to] in words, terminal points, way; u, z = place in the ducts ---------- */
const LANE = { L2: [28.5, 25.2], N2: [25, 28.4], PE2: [14.5, 22], PE3: [4, 25.2], P1: [25, 9.2], P2: [18, 15.6], M3: [4, 9.2], P4: [28.5, 6], M1: [21.5, 22], PE4: [32, 25.2], P5: [14.5, 15.6], P6: [18, 31.6], M5: [4, 18.8], M2: [14.5, 22], PE5: [11, 9.2], PE6: [18, 6], PE7: [28.5, 12.4], PE8: [4, 25.2], PE1: [14.5, 22] };
function wires() {
  const W = [], lane = id => LANE[id] || [0, 0], add = (id, net, r, from, to, a, b, way, o = {}) => {
    const [u, z] = lane(id), h = (d, x) => [x, DUCT[d][0] + u, z], v = (d, y) => [DUCT[d][0] + (d === 'VM' ? u * .9 : u), y, z], out = (t, d) => t[0].map((q, i) => q + t[1][i] * d), P = [out(a, -6), ...way({ h, v, a: d => out(a, d), b: d => out(b, d), z, u }), out(b, -6)];
    W.push({ id, net, r, from, to, L: bend(P, o.R || Math.max(5, r * 4)), a: a[0], b: b[0], ...o });
  };
  const xa = t => t[0][0], cross = (h1, d, h2) => (a, b) => q => [q.h(h1, xa(a)), [q.v(d, 0)[0], q.h(h1, 0)[1], q.z], [q.v(d, 0)[0], q.h(h2, 0)[1], q.z], q.h(h2, xa(b))];
  /* mains 100 to 240 V AC */
  { const a = blk('L', 1), b = mcb('F0', 1), c = blk('N', 1), d = mcb('F0', 1, 1); add('L1', 'l', 1.4, 'X1: L', 'F0: 1', a, b, () => [[xa(a), 192, 30], [xa(b), 192, 30]]); add('N1', 'n', 1.4, 'X1: N', 'F0: N', c, d, () => [[xa(c), 184, 30], [xa(c), 184, 41], [xa(d), 184, 41], [xa(d), 172, 30]]); }
  const down = (a, b, D = 16) => q => [q.h('H2', xa(a)), q.h('H2', xa(b)), q.b(D)];
  [['L2', 'l', 'F0: 2', 'PS2001: L', mcb('F0', -1), 1], ['N2', 'n', 'F0: N', 'PS2001: N', mcb('F0', -1, 1), 0], ['PE2', 'pe', 'X1: PE', 'PS2001: PE', blk('PE2', -1), 2]].forEach(([id, n, f, t, a, i]) => { const b = psu(-1, i); add(id, n, 1.4, f, t, a, b, down(a, b)); });
  { const a = blk('PE3', -1), b = blk('E1', 1); add('PE3', 'pe', 1.4, 'X1: PE', 'XPE', a, b, q => [q.h('H2', xa(a)), q.h('H2', xa(b))]); }
  /* 24 V DC from the power supply */
  const top = (a, b) => q => [q.a(16), q.h('H1', xa(a)), q.h('H1', xa(b))];
  { const p = [0, 1, 2, 3, 4].map(i => psu(1, i)), f1 = mcb('F1', 1), f2 = mcb('F2', 1), f3 = mcb('F3', 1), m1 = blk('M1', 1);
    add('P1', 'v24', 1.4, 'PS2001: +', 'F1: 1', p[0], f1, top(p[0], f1)); add('P2', 'v24', 1.4, 'PS2001: +', 'F2: 1', p[1], f2, top(p[1], f2)); add('P3', 'v24', 1.4, 'F2: 1', 'F3: 1', [[-87, R1 + 42, 30], [0, 1, 0]], f3, () => [[-87, 172, 30], [-72, 172, 30]]);
    add('M3', 'v0', 1.4, 'PS2001: \u2013', 'X2: 0 V', p[4], m1, top(p[4], m1));
    /* UPS: input */
    const pin = (n, d, x) => q => [q.h('H2', x), [x, 30, RZ + 83.6 + d], [x, ups(n)[0][1] - 26 + n * 6, RZ + 83.6 + d], q.b(d)], u1 = ups(1), u2 = ups(2), u3 = ups(3), f1b = mcb('F1', -1);
    add('P4', 'v24', 1.4, 'F1: 2', 'CU8130: 1 (Uin)', f1b, u1, q => [q.h('H2', xa(f1b)), ...pin(1, 20, 0)(q)]);
    add('M1', 'v0', 1.4, 'PS2001: \u2013', 'CU8130: 2 (0 V)', p[2], u2, q => [q.a(16), q.h('H1', xa(p[2])), [q.v('VM', 0)[0], q.h('H1', 0)[1], q.z], [q.v('VM', 0)[0], q.h('H2', 0)[1], q.z], ...pin(2, 17, 6.5)(q)]);
    const e2 = blk('E2', 1); add('PE4', 'pe', 1.4, 'CU8130: 3 (PE)', 'XPE', u3, e2, q => [q.a(14), [13, u3[0][1] - 8, RZ + 105.1], [13, 30, RZ + 105.1], [22, q.h('H2', 0)[1], q.z]]);
    /* EL9550-0012: system supply 4 and 8, field supply 6 and 3 */
    const low = (b, d) => q => [q.h('H3', xa(b)), [xa(b), R2 - 62, b[0][2] + d], q.b(d)], far = (a, b, d) => q => [q.h('H2', xa(a)), [q.v('VM', 0)[0], q.h('H2', 0)[1], q.z], [q.v('VM', 0)[0], q.h('H3', 0)[1], q.z], ...low(b, d)(q)];
    const f2b = mcb('F2', -1), f3b = mcb('F3', -1), m1b = blk('M1', -1), E = p => el(1, p);
    add('P5', 'v24', 1.3, 'F2: 2', 'EL9550: 4 (system)', f2b, E(4), far(f2b, E(4), 9)); add('P6', 'v24', 1.3, 'F3: 2', 'EL9550: 6 (field)', f3b, E(6), far(f3b, E(6), 17)); add('M5', 'v0', 1.3, 'X2: 0 V', 'EL9550: 3 (field)', m1b, E(3), far(m1b, E(3), 15));
    add('M2', 'v0', 1.3, 'PS2001: \u2013', 'EL9550: 8 (system)', p[3], E(8), q => [q.a(16), q.h('H1', xa(p[3])), [q.v('VM', 0)[0], q.h('H1', 0)[1], q.z], [q.v('VM', 0)[0], q.h('H3', 0)[1], q.z], ...low(E(8), 9)(q)]);
    /* filtered system supply back to the coupler */
    [['P7', 'v24', 1, -9, 14], ['M4', 'v0', 5, 9, 14]].forEach(([id, n, p, s, d]) => { const a = el(1, p), b = ek(p); add(id, n, 1.2, `EL9550: ${p}`, `EK1100: ${p}`, a, b, () => [[xa(a), a[0][1], a[0][2] + 9], [xa(a) - 3, a[0][1] + s, a[0][2] + d], [xa(b) + 3, a[0][1] + s, a[0][2] + d], [xa(b), b[0][1], b[0][2] + 9]]); });
  }
  /* protective earth: 0 V to PE, both rails, plate, PC */
  { const a = blk('M2', -1), b = blk('E3', 1); add('PE5', 'pe', 1.4, 'X2: 0 V', 'XPE', a, b, q => [q.h('H2', xa(a)), q.h('H2', xa(b))]); }
  { const a = blk('G1', -1), b = blk('E4', 1); add('PE6', 'pe', 1.4, 'rail 1', 'XPE', a, b, q => [q.h('H2', xa(a)), q.h('H2', xa(b))]); }
  { const a = blk('G2', -1), b = blk('E1', -1); add('PE7', 'pe', 1.4, 'rail 2', 'XPE', a, b, q => [q.h('H3', xa(a)), q.h('H3', xa(b))]); }
  { const a = blk('E2', -1), b = [[60, -262, 6], [0, 1, 0]]; add('PE8', 'pe', 1.4, 'XPE', 'plate', a, b, q => [q.h('H3', xa(a)), q.h('H3', 60), [60, -242, 6]], { lug: [60, -270, 0] }); }
  { const S = [PC[0] - 56.5, PC[1] + 191, PC[2] + 131], a = [[S[0] - 8, S[1] + 2, S[2] + 2.6], [-1, 0, 0]], b = blk('E4', -1); add('PE1', 'pe', 2.1, 'C6040: PE screw', 'XPE', a, b, q => [[S[0] - 28, S[1] + 2, S[2] + 2.6], q.v('VR', 176), [q.v('VR', 0)[0], q.h('H3', 0)[1], q.z], q.h('H3', xa(b))]); }
  /* mains cable from outside */
  [['LX', 'l', 'L', 2, 22.5, 6], ['NX', 'n', 'N', -2, 22.5, -4], ['PX', 'pe', 'PE1', 0, 26, 1]].forEach(([id, n, t, d, z, y]) => { const a = [[-309 + d, -40, z], [0, 1, 0]], b = blk(t, -1), e = z + d * -4 + (d ? 0 : 9); add(id, n, 1.4, 'mains', 'X1: ' + (t === 'PE1' ? 'PE' : t), a, b, () => [[-309 + d, -28, z], [-309 + d * 2, -18, e], [-309 + d * 2, y, e], [xa(b), y, e]]); });
  return W;
}
/* ---------- the two cables with their real length ---------- */
const CAB = { K: [71.252, [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1], [0, 2], [1, 2], [2, 2], [2, 3]]], Z: [40.679, [[0, 0], [0, 1]]] };
function power() {
  const [R, S] = CAB.K, X = 138, z = 13, C = [252, -148], d = 6.5, zt = z + S[S.length - 1][1] * d, rt = R - S[S.length - 1][0] * d, a = [26, 62, 108], b = [214, 190, 178];
  const L = [...bend([a, [26, 14, 106], [42, -2, z], [X, -2, z], [X, C[1] - R, z], [C[0], C[1] - R, z]], 47), ...ring(...C, R, z, d, S), ...bend([[C[0], C[1] + rt, zt], [X, C[1] + rt, zt], [X, 146, zt], [172, 190, 176], b], 47)];
  /* free ends, 85 mm: brown = + 24 V, black = 0 V, shield = earth */
  const free = (t, q, c, e, f) => bend([q, ...e, t[0].map((v, i) => v + t[1][i] * f), t[0].map((v, i) => v - t[1][i] * 6)], 6), P = [];
  [[4, 'brn', 16, 25], [5, 'blk', 12, 26], [6, 'sh', 8, 27]].forEach(([p, k, f, x]) => { const t = ups(p); P.push([k, free(t, a, k, [[x - 1, 78, 106], [t[0][0] + (p - 4) * 3.2, t[0][1] - 9, t[0][2] + f]], f)]); });
  [[2, 'brn', 3], [1, 'blk', -3]].forEach(([p, k, y]) => { const t = pc(p); P.push([k, free(t, b, k, [[236, 189 + y, 182]], 18)]); }); const s = [PC[0] - 56.5, PC[1] + 191, PC[2] + 131]; P.push(['sh', bend([b, [222, 192, 176], [230, 188, 164], [s[0] + 3, s[1] - 14, s[2] + 5], [s[0] + 1, s[1] - 7, s[2] + 4.2]], 5)]);
  return { L, P, len: total(L) + 170 };
}
const EKX = [XS - 30.3, R2 + 36.7, RZ + 22.1], LAN2 = [PC[0] - 18.8, PC[1] + 129.8, PC[2] + 130.2], TIP = 14.6;
function net() {
  const [R, S] = CAB.Z, C = [252, -284], d = 6.6, z = 46, X = 151, zt = z - S[S.length - 1][1] * d, p = 43.8 - TIP;
  const L = [...bend([[LAN2[0], LAN2[1], LAN2[2] + p], [LAN2[0], LAN2[1], LAN2[2] + p + 36], [186, 112, 206], [X, 62, z], [X, C[1] - R, z], [C[0], C[1] - R, z]], 33), ...ring(...C, R, z, -d, S.map(([a, b]) => [-a, b])), ...bend([[C[0], C[1] + R, zt], [X, C[1] + R, zt], [X, -14, zt], [EKX[0] + 60, -14, zt], [EKX[0], 2, 98], [EKX[0], EKX[1], 98], [EKX[0], EKX[1], EKX[2] + p]], 33)];
  return { L, len: total(L) + 87.6 };
}
/* ---------- things that are not from the maker ---------- */
function things(b, W, C, f3) {
  box(b, -335, 345, -345, 275, -2.5, 0, PLATE); [[-325, 265], [335, 265], [-325, -335], [335, -335]].forEach(([x, y]) => b.in(m => pan(m, 0, 0, 0, 5, STEEL), move(x, y, 0)));
  const rail = (x0, x1, y) => { [1, -1].forEach(s => { const [a, c] = s > 0 ? [12.5, 17.5] : [-17.5, -12.5]; box(b, x0, x1, y + a, y + c, RZ - 1, RZ, STEEL); box(b, x0, x1, y + (s > 0 ? 12.5 : -13.5), y + (s > 0 ? 13.5 : -12.5), 0, RZ - .9, STEEL); }); box(b, x0, x1, y - 13.4, y + 13.4, 0, 1, STEEL); }; rail(-289, -40, R1); rail(4, 123, R1); rail(4, 118, R2);
  /* ducts without their covers; a finger stands only where no wire goes through */
  const All = [...W.map(w => [w.L, w.r]), ...C], hit = (ax, at, c) => All.some(([L, r]) => L.some((p, i) => { if (!i) return false; const q = L[i - 1], s = p[ax] - at, t = q[ax] - at; if (s * t > 0 || p[ax] === q[ax]) return false; const f = t / (t - s), o = 1 - ax; return q[2] + (p[2] - q[2]) * f < DEEP + r + 8 && Math.abs(q[o] + (p[o] - q[o]) * f - c) < 4 + r * 1.8; }));
  const wall = (ax, at, from, to, gaps = []) => { for (let c = from + 6; c < to - 3; c += 12.5) if (!gaps.some(([a, e]) => c > a - 5 && c < e + 5) && !hit(ax, at, c)) { if (ax) box(b, c - 4, c + 4, at - .8, at + .8, 1.6, DEEP, GRAY); else box(b, at - .8, at + .8, c - 4, c + 4, 1.6, DEEP, GRAY); } };
  const VS = [DUCT.VL, DUCT.VM, DUCT.VR], HS = [DUCT.H1, DUCT.H2, DUCT.H3], x0 = DUCT.VL[0], x1 = DUCT.VR[1], y0 = -340, y1 = DUCT.H1[1];
  HS.forEach(([a, c], i) => { box(b, x0, x1, a, c, 0, 1.6, GRAY); wall(1, a, x0, x1, i === 2 ? [DUCT.VL, DUCT.VR] : VS); wall(1, c, x0, x1, i ? VS : []); });
  VS.forEach(([a, c], i) => { const y = i === 1 ? DUCT.H3[0] : y0; box(b, a, c, y, y1, .1, 1.7, GRAY); wall(0, a, y, y1, i ? HS : []); wall(0, c, y, y1, i < 2 ? HS : []); });
  /* circuit breakers */
  const lever = (b, x, w, n, t) => { box(b, x - w / 2, x + w / 2, R1 - 42, R1 + 42, RZ, 52, LG, .5); box(b, x - w / 2, x + w / 2, R1 - 22, R1 + 22, 52, 70, LG, .8); b.in(m => say(m, n, x, R1 + 16, 70.1, 6)); say(b, t, x, R1 - 15, 70.1, 3.2); };
  lever(b, -219, 35.6, 'F0', 'L  N'); lever(b, -108, 17.6, 'F1', 'UPS'); lever(b, -90, 17.6, 'F2', 'Us'); if (f3) lever(f3, -72, 17.6, 'F3', 'Up');
  Object.values(MCB).flat().filter(x => f3 || x !== -72).forEach(x => { const c = x === -72 ? f3 : b;  box(c, x - 4.5, x + 4.5, R1 - 3, R1 + 9, 70, 78, DG, .8); for (const s of [1, -1]) { c.in(m => { m.rod(3, 0, .6, STEEL, 16, .1); m.box(0, 0, .6, 4.4, .8, .2, HOLE); }, move(x, R1 + s * 33, 52)); c.in(m => m.patch(circ(3, 16), .05, HOLE), move(x, R1 + s * 42, 30), rot(0, -s * H)); } });
  /* terminal blocks */
  for (const [n, [x, y]] of Object.entries(BLOCK)) { const k = /[EG]/.test(n) ? GN : n === 'N' || n[0] === 'M' ? MBL : mat('#b9bdbc', 0, .5); box(b, x - 3.8, x + 3.8, y - 24, y + 24, RZ, 44, k, .5); box(b, x - 3.8, x + 3.8, y - 13, y + 13, 44, 54, k === GN ? YE : k, .5); say(b, n[0] === 'M' ? '0V' : k === GN ? 'PE' : n, x, y, 54.1, 4); for (const s of [1, -1]) { b.in(m => m.patch(circ(2.6, 16), .05, HOLE), move(x, y + s * 24, 30), rot(0, -s * H)); box(b, x - 1.8, x + 1.8, y + s * 18 - 1.8, y + s * 18 + 1.8, 44, 44.1, HOLE); } }
  box(b, -57, -45, R1 - 8, R1 - 5, 54, 55, V0); [[-289, R1], [-241.5, R1], [6.5, R2], [45.5, R2]].forEach(([x, y]) => box(b, x - 3, x + 3, y - 22, y + 22, RZ, 40, DG, .5));
  /* stud for the earth of the plate */
  b.in(m => { m.rod(6, 0, 1.4, TIN, 24, .2); m.rod(5, 1.4, 5.4, STEEL, 6, .3); m.rod(2.6, 5.4, 9, STEEL, 16, .3); }, move(60, -270, 0)); earth(b, 60, -285, .1, 9, DG);
}
const lug = (m, x, y, z, a) => m.in(g => { g.turn([[2.6, 0], [4.8, 0], [4.8, .9], [2.6, .9], [2.6, 0]], TIN, 24); g.box(6.2, 0, .5, 4, 3.6, 1, TIN); }, move(x, y, z), rot(2, a));
/* io = terminals after EL6070 and EL9550-0012, end = with EK1110, which also closes the row at the right. Without io the panel holds only what TwinCAT 3 needs to run: fuse F3 and the field supply are then left out */
function system(io, end) {
  short = []; const field = ['P3', 'P6', 'M5'], width = io.reduce((s, k) => s + (bk.EL[k].w || 12), 0); BLOCK.G2[0] = width > 72 ? -40.4 : -58; const parts = [], b = new Mesh(), W = wires().filter(w => io.length || !field.includes(w.id)), f3 = io.length ? new Mesh() : null, K = power(), Z = net(), put = (n, T, D = MODELS[n]()) => D.parts.forEach(q => parts.push({ ...q, id: q.id ? n + '.' + q.id : n, base: on(T, q.base || ID()) }));
  put('ps2001_2420_1001', move(PS + 24, R1 + 58.9 - 59, RZ - 20.5 + 80)); put('cu8130_0240', move(UP + 45, R1 - 31 + 46.5, RZ + 11.4 + 28.6)); put('c6040_0090', move(PC[0] - 29.5, PC[1] + 98, PC[2] + 58)); { const D = bk.station(['el6070', 'el9550_0012', ...io], end); put('beckhoff_station', move(XS - D.x0, R2 + 13.8, RZ + 27), D); }
  const bare = K.L, mains = bend([[-309, -400, 24], [-309, -36, 24]], 5); things(b, W, [[bare, 3.2], [Z.L, 3.3], [mains, 4.6]], f3); skin(b, mains, 4.6, BK, 14); b.in(m => { m.rod(9, -7, 0, BK, 6, .5); m.rod(8, 0, 8, BK, 20, .6); }, move(-309, -345, 24), rot(0, H)); box(b, -321, -297, -345, -342.5, 0, 40, PLATE);
  parts.unshift({ mesh: b, id: 'panel' }); if (f3) parts.push({ mesh: f3, id: 'f3' });
  const cuff = (m, L, r) => { const t = total(L); skin(m, piece(L, 5.6, 11), r + .45, LG, 10); skin(m, piece(L, t - 11, t - 5.6), r + .45, LG, 10); };
  for (const w of W) { const m = new Mesh(); skin(m, w.L, w.r, w.net === 'pe' ? 'pe' : COL[w.net]); if (!/X$/.test(w.id) && w.id !== 'PE1') cuff(m, w.L, w.r); if (w.id === 'PE1') lug(m, PC[0] - 56.5, PC[1] + 191, PC[2] + 134.1, H * 2 - .2); if (w.lug) lug(m, ...w.lug.slice(0, 2), 9, H); parts.push({ mesh: m, id: 'w_' + w.id }); }
  { const m = new Mesh(), t = total(K.L); skin(m, K.L, 3.15, BK, 12); skin(m, piece(K.L, 0, 37), 3.8, BKW, 14); skin(m, piece(K.L, t - 37, t), 3.8, BKW, 14); K.P.forEach(([k, L]) => { skin(m, L, 1.05, COL[k]); if (k !== 'sh' || L[L.length - 1][0] < 100) { const q = total(L); skin(m, piece(L, q - 15, q - 5.5), 1.55, RED, 12); } }); lug(m, PC[0] - 56.5, PC[1] + 191, PC[2] + 135.1, -H + .1); [.4, 2.5, 4.6].forEach(a => m.in(g => g.box(CAB.K[0] - 6.5, 0, 14, 24, 5, 34, DG, .8), move(252, -148, 11), rot(2, a))); { const [x, y, z] = pc(2)[0]; box(m, x - 3.2, x + 3.2, PC[1] + 165, PC[1] + 186, z - 18, z, BK, .4); box(m, x - 4.2, x + 4.2, PC[1] + 160.6, PC[1] + 190.4, z - 10.6, z - 7, BK, .4); [1, 2, 3, 4].forEach(p => m.in(g => g.patch(circ(1.7, 16), .03, HOLE), move(...pc(p)[0]))); } parts.push({ mesh: m, id: 'w_K903' }); }
  { const m = new Mesh(); skin(m, Z.L, 3.25, GREEN, 12); m.in(rj45plug, move(LAN2[0], LAN2[1], LAN2[2] - TIP), rot(2, -H), rot(0, 0), rot(1, -H)); m.in(rj45plug, move(EKX[0], EKX[1], EKX[2] - TIP), rot(2, H), rot(1, -H)); [.4, 2.5, 4.6].forEach(a => m.in(g => g.box(CAB.Z[0], 0, 12, 10, 5, 30, DG, .8), move(252, -284, 28), rot(2, a))); parts.push({ mesh: m, id: 'w_ZK1090' }); }
  /* what the power contacts carry inside the terminals, from EL9550-0012 to EL9184: only to be shown when it is explained */
  if (io.length) { const m = new Mesh(); [[9.2, V24], [-9.3, V0]].forEach(([y, k]) => { box(m, XS + 24, XS + 23 + width, R2 + y - 1.3, R2 + y + 1.3, RZ + 62, RZ + 63.5, k); for (let x = 30; x < 24 + width; x += 12) m.in(g => g.rod(2.4, 0, 1, k, 20, .1), move(XS + x, R2 + y, RZ + 63.2)); }); parts.push({ mesh: m, id: 'bus', off: true, thin: 1, glow: 1 }); }
  const list = W.map(({ id, net, from, to, L, a, b: e }) => ({ id: 'w_' + id, net, from, to, a, b: e, L, len: total(L) }));
  list.push({ id: 'w_K903', net: 'k', from: 'CU8130: 4, 5, 6 (U1out, 0 V, shield)', to: 'C6040: 24 V+, GND, PE screw', a: ups(5)[0], b: pc(2)[0], L: K.L, len: K.len, ends: K.P }, { id: 'w_ZK1090', net: 'z', from: 'C6040: LAN 2 (X103)', to: 'EK1100: X1 IN', a: LAN2, b: EKX, L: Z.L, len: Z.len });
  return { parts, wires: list, short, r: 420, mid: [5, -35, 60], sun: -.35, view: [.22, .14], tags: [[[PS + 24, 190, 120], 'ps'], [[UP + 45, 185, 100], 'ups'], [[245, 232, 145], 'pc'], [[-165, -40, 70], 'station'], [[-219, 158, 70], 'f0'], [[-90, 158, 70], 'f'], [[26, -78, 54], 'xpe'], [[252, -148, 45], 'k903'], [[252, -284, 45], 'zk1090']] };
}
MODELS.beckhoff_system = () => system(['el1918', 'el1859', 'el3072', 'el5102', 'el9184'], true); MODELS.beckhoff_basic = () => system([], true); bk.system = system;
Object.assign(bk, { CAB, LANE, bend, net, power, skin, wires });
})();
