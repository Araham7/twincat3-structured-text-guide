/* ATO-LC-ZL107 (DYZL-107): tension sensor for wire rope with three pulleys, 0-100 kg. Own model, written in code after the public dimension drawing. No CAD data and no logo of the maker. Load it after viewer.js. MIT License.
   Plate 140 x 65 x 10.5, housing 42, pulleys 36 with a 7 mm groove, 4 holes 4.5 on 56 x 52. Not on the drawing, measured on the picture of it: place of the outer pulleys (55.3 / -9.5), bottom of the groove 28, cable gland.
   X = along the rope, Y = up, Z = out of the pulley side; Z = 0 is the front of the plate. The rope runs over the outer pulleys and under the middle one.
   A 6 mm rope comes in and goes out at Y = 7.5, Z = 13.5. Models: 'ato_zl107' = sensor, 'ato_zl107_rope' = with a steel wire rope 6 mm; the rope, its eyes and sleeves are not part of the sensor */
(() => {
'use strict';
const { ALU, BLK, H, HOLE, Mesh, NICK, PI, RUB, STEEL, TURN, circ, mat, move, pan, rot, rr } = window.STModel.kit;
const PX = 55.3, PY = -9.5, GZ = 13.5, GR = 14, PLATE = mat('#b4b7b8', .75, .46), BODY = mat('#c3c6c8', .9, .3), SEAL = mat('#2a2b2e', .1, .6);
function pulley() {   /* its axis is Z, z = 0 is the middle of the groove */
  const m = new Mesh(); m.turn([[11, -6.5], [17.6, -6.5], [18, -6.1], [18, -3.5], [GR, -3.5], [GR, 3.5], [18, 3.5], [18, 6.1], [17.6, 6.5], [11.4, 6.5], [11, 6.1], [11, 4.6]], TURN, 72);
  m.turn([[11, 4.6], [9.2, 4.6], [9.2, 4.2]], STEEL, 48).turn([[9.2, 4.2], [6, 4.2]], SEAL, 40).turn([[6, 4.2], [6, 4.8], [3.4, 4.8]], STEEL, 32); pan(m, 0, 0, 4.8, 3.9, NICK); m.turn([[0, -6.4], [11, -6.4]], SEAL, 32); return m;
}
function sensor() {
  const b = new Mesh(), hole = (x, y) => [{ p: circ(3.75, 28, x, y), d: 6, w: PLATE, f: PLATE, c: .3 }], F = [[28, 26], [-28, 26], [-28, -26], [28, -26]];
  b.slab([[-51, -32.5], [51, -32.5], [70, -20], [70, 20], [51, 32.5], [-51, 32.5], [-70, 20], [-70, -20]], -10.5, 0, PLATE, { b: .6, b0: .6, holes: F.flatMap(([x, y]) => hole(x, y)) });
  F.forEach(([x, y]) => { b.in(m => m.patch(circ(2.25, 20), -5.95, HOLE), move(x, y, 0)); b.in(m => m.patch(circ(2.25, 20), 0, HOLE), move(x, y, -10.54), rot(1, PI)); });
  b.in(m => m.turn([[21, 0], [21, 77.2], [20.2, 78], [0, 78]], BODY, 72), move(0, 0, -10.5), rot(1, PI));
  /* cable gland on the housing, with a spring against bending */
  b.in(m => { m.turn([[5.2, 0], [5.2, 6]], NICK, 28); m.slab(circ(5.2, 6), 6, 14, NICK, { b: .5 }); m.turn([[4.6, 14], [4.6, 20], [3.8, 21], [0, 21]], NICK, 28); const o = []; for (let z = 21; z < 41; z += 1.3) o.push([3.1, z], [3.7, z + .65]); o.push([3.1, 41]); m.turn(o, STEEL, 18); m.rod(2.5, 20, 62, RUB, 18, .1); }, move(0, 20, -66), rot(0, -H));
  /* axles of the pulleys; the outer ones have a washer and a nut M8 behind the plate */
  b.in(m => m.rod(6, -.1, 7.1, STEEL, 28, .2), move(0, 0, 0));
  [1, -1].forEach(s => { b.in(m => { m.turn([[8.5, 0], [8.5, 4.4], [6.6, 4.5], [6.6, 7.1]], STEEL, 36); }, move(s * PX, PY, 0)); b.in(m => { m.turn([[8, 0], [8, 1.6], [4, 1.6]], NICK, 32); m.slab(circ(7.5, 6), 1.6, 8.4, NICK, { b: .6 }); m.rod(4, 8, 17, STEEL, 24, .5); }, move(s * PX, PY, -10.5), rot(1, PI)); });
  const p = pulley(); return [{ mesh: b, id: 'sensor' }, { mesh: p, id: 'pulley1', base: move(-PX, PY, GZ) }, { mesh: p, id: 'pulley2', base: move(0, 0, GZ) }, { mesh: p, id: 'pulley3', base: move(PX, PY, GZ) }];
}
/* the way of a rope with diameter d from X = -L to L: straight between the pulleys, round on them. Close points, so that it stays exact */
function way(d = 6, L = 100) {
  const R = GR + d / 2, a = Math.asin(2 * R / Math.hypot(PX, PY)) - Math.atan2(-PY, PX), P = [[-L, PY + R]], arc = (x, y, s, e) => { const n = Math.ceil(Math.abs(e - s) / .05); for (let i = 0; i <= n; i++) { const t = s + (e - s) * i / n; P.push([x + R * Math.cos(t), y + R * Math.sin(t)]); } };
  arc(-PX, PY, H, H - a); arc(0, 0, -H - a, -H + a); arc(PX, PY, H + a, H); P.push([L, PY + R]); return P.map(([x, y]) => [x, y, GZ]);
}
/* steel wire rope 6 mm along a flat way P (all points with the same Z): six twisted strands, every strand of small wires. s0 = where the twist starts; it gives the length back */
const WIRE = [mat('#c9ced2', .85, .3), mat('#a4abb0', .85, .36), mat('#7c8388', .8, .45), mat('#43484c', .5, .6)];
function strands(m, P, s0 = 0, step = 1.25) {
  const Q = [], S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const T = S[S.length - 1], n = Math.ceil(T / step); for (let i = 0, k = 0; i <= n; i++) { const s = T * i / n; while (k < P.length - 2 && S[k + 1] < s) k++; const f = (s - S[k]) / (S[k + 1] - S[k] || 1); Q.push([P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f, s]); }
  const F = Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), z = P[0][2], N = 12;
  for (let q = 0; q < 6; q++) {
    const ring = Q.map(([x, y, s], i) => { const w = q / 6 * PI * 2 + (s + s0) / 40 * PI * 2, [nx, ny] = F[i], c = Math.cos(w), d = Math.sin(w), o = [x + nx * 1.98 * c, y + ny * 1.98 * c, z + 1.98 * d]; return Array.from({ length: N + 1 }, (_, j) => { const t = w + j / N * PI * 2, e = Math.cos(t), g = Math.sin(t), v = [nx * e, ny * e, g]; return [o.map((u, r) => u + v[r] * 1.04), v]; }); });
    for (let i = 0; i < n; i++) for (let j = 0; j < N; j++) { if (j > 4 && j < 7) continue; const A = ring[i][j], B = ring[i][j + 1], C = ring[i + 1][j + 1], D = ring[i + 1][j]; m.quad(A[0], B[0], C[0], D[0], [A[1], B[1], C[1], D[1]], j === 4 || j === 7 ? WIRE[3] : j === 3 || j === 8 ? WIRE[2] : WIRE[(j + Math.floor((s0 + Q[i][2]) / 2.5)) & 1]); }
  } return T;
}
/* the whole rope: over the pulleys, at both ends an eye with a thimble and a pressed sleeve */
function rope(L = 122) {
  const m = new Mesh(), Y = PY + GR + 3, len = strands(m, way(6, L)), r = 11.5, D = 33, SL = mat('#b9bdc0', .75, .42), TH = mat('#cfd4d7', .9, .28);
  for (const e of [1, -1]) m.in(g => {
    /* eye in its own numbers: x = away from the sensor, the second end comes back 6 mm below */
    const yc = -3, b = Math.asin((r - 3) / D), P = [[0, 0, 0]], n = 44; for (let i = 0; i <= n; i++) { const t = H + b - (PI + 2 * b) * i / n; P.push([D + r * Math.cos(t), yc + r * Math.sin(t), 0]); } P.push([0, -6, 0]); strands(g, P, len);
    const I = []; for (let i = 0; i <= n; i++) { const t = H + b - (PI + 2 * b) * i / n; I.push([t, 0]); }
    const at = (t, q, z) => [D + q * Math.cos(t), yc + q * Math.sin(t), z], prof = [[r - 1.6, -4.1], [r - 3.4, -3.2], [r - 3.4, 3.2], [r - 1.6, 4.1], [r - 2.4, 4.3], [r - 4.6, 3.4], [r - 4.6, -3.4], [r - 2.4, -4.3]], tip = [[D - 25, yc]];
    /* thimble: a steel channel round the inside of the eye, its legs run together at the tip */
    const E = I.map(([t]) => t), pts = q => [[D - 23.5, yc + 1.2, q[1]], ...E.map(t => at(t, q[0], q[1])), [D - 23.5, yc - 1.2, q[1]]], R = prof.map(pts);
    for (let k = 0; k < prof.length; k++) { const A = R[k], B = R[(k + 1) % prof.length]; for (let i = 0; i + 1 < A.length; i++) { const u = A[i + 1].map((x, w) => x - A[i][w]), v = B[i].map((x, w) => x - A[i][w]), c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...c) || 1, N = c.map(x => -x / l); g.quad(A[i], A[i + 1], B[i + 1], B[i], [N, N, N, N], TH); } }
    /* pressed sleeve over both ropes, with the marks of the tool */
    g.in(q => { q.slab(rr(8.6, 14.4, 4.2, 7), -20, 4, SL, { b: .9, b0: .9 }); for (let i = 0; i < 3; i++) q.slab(rr(8.9, 14.7, 4.3, 7), -16.5 + i * 7, -14 + i * 7, TH, { b: .15, b0: .15 }); }, move(0, yc, 0), rot(1, H));
    g.in(q => strands(q, [[-23, -6, 0], [-19, -6, 0]]), move(0, 0, 0)); g.in(q => q.patch(circ(2.9, 18), 0, WIRE[2]), move(-23, -6, 0), rot(1, -H));
  }, move(e * L, Y, GZ), ...(e < 0 ? [rot(1, PI)] : []));
  return m;
}
window.STModel.kit.zl107Rope = way; window.STModel.kit.zl107Cable = rope;
const M = parts => ({ parts, r: 92, mid: [0, 8, -28], view: [-.5, .3], tags: [[[-PX, PY, 21], 'pulley'], [[0, 0, 21], 'measure'], [[45, 25, 0], 'plate'], [[0, 10, -80], 'housing'], [[0, 62, -66], 'cable']] });
window.STModel.MODELS.ato_zl107 = () => M(sensor());
window.STModel.MODELS.ato_zl107_rope = () => { return { ...M([...sensor(), { mesh: rope(), id: 'rope' }]), r: 125 }; };
})();
