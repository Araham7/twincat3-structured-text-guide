/* Small 3D viewer (WebGL) with simplified models of an encoder, a force/torque sensor and a servo drive with motor.
   The models are drawn by this program from the public dimensions; they are no CAD data of the makers. MIT License. */
window.STModel = (() => {
'use strict';
/* ---------- matrices, column by column ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const ID = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), move = (x, y, z) => { const m = ID(); m[12] = x; m[13] = y; m[14] = z; return m; }, size = (x, y, z) => { const m = ID(); m[0] = x; m[5] = y; m[10] = z; return m; };
const rot = (k, a) => { const c = Math.cos(a), s = Math.sin(a), m = ID(), i = (k + 1) % 3, j = (k + 2) % 3; m[i * 4 + i] = c; m[i * 4 + j] = s; m[j * 4 + i] = -s; m[j * 4 + j] = c; return m; };
const on = (...m) => m.reduce(mul), pt = (m, p) => [0, 1, 2, 3].map(r => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]);
/* ---------- shapes: 9 numbers for each corner (place, direction, color) ---------- */
const hex = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255);
class Mesh {
  constructor() { this.v = []; this.m = ID(); }
  tri(a, b, c, na, nb, nc, k) { const M = this.m; for (const [p, n] of [[a, na], [b, nb], [c, nc]]) { const q = pt(M, p); let d = [0, 1, 2].map(r => M[r] * n[0] + M[4 + r] * n[1] + M[8 + r] * n[2]); const l = Math.hypot(...d) || 1; this.v.push(q[0], q[1], q[2], d[0] / l, d[1] / l, d[2] / l, ...k); } }
  quad(a, b, c, d, n, k, N) { const [na, nb, nc, nd] = N || [n, n, n, n]; this.tri(a, b, c, na, nb, nc, k); this.tri(a, c, d, na, nc, nd, k); }
  at(...m) { this.m = m.length ? on(...m) : ID(); return this; }
  /* turned part: outline [radius, z], goes around the z axis */
  turn(o, color, seg = 48) {
    const k = hex(color); for (let i = 0; i + 1 < o.length; i++) {
      const [r0, z0] = o[i], [r1, z1] = o[i + 1], l = Math.hypot(r1 - r0, z1 - z0); if (l < 1e-6) continue; const nr = (z1 - z0) / l, nz = (r0 - r1) / l;
      for (let j = 0; j < seg; j++) { const a = j / seg * 2 * Math.PI, b = (j + 1) / seg * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); this.quad([r0 * ca, r0 * sa, z0], [r0 * cb, r0 * sb, z0], [r1 * cb, r1 * sb, z1], [r1 * ca, r1 * sa, z1], 0, k, [[nr * ca, nr * sa, nz], [nr * cb, nr * sb, nz], [nr * cb, nr * sb, nz], [nr * ca, nr * sa, nz]]); }
    } return this;
  }
  rod(r, z0, z1, color, seg = 24, bev = Math.min(r, z1 - z0) * .08) { return this.turn([[0, z0], [r - bev, z0], [r, z0 + bev], [r, z1 - bev], [r - bev, z1], [0, z1]], color, seg); }
  /* flat outline (convex), pulled from z0 to z1 with a small chamfer */
  slab(P, z0, z1, color, bev = 0) {
    const k = hex(color), n = P.length, cx = P.reduce((s, p) => s + p[0], 0) / n, cy = P.reduce((s, p) => s + p[1], 0) / n, inn = P.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1; return [x - (x - cx) / l * bev, y - (y - cy) / l * bev]; });
    const ring = (A, za, B, zb, up) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n, d = [P[j][1] - P[i][1], P[i][0] - P[j][0]], l = Math.hypot(...d) || 1; this.quad([...A[i], za], [...A[j], za], [...B[j], zb], [...B[i], zb], [d[0] / l, d[1] / l, up], k); } };
    if (bev) { ring(inn, z0, P, z0 + bev, -1); ring(P, z0 + bev, P, z1 - bev, 0); ring(P, z1 - bev, inn, z1, 1); } else ring(P, z0, P, z1, 0);
    for (let i = 1; i + 1 < n; i++) { this.tri([...inn[0], z1], [...inn[i], z1], [...inn[i + 1], z1], [0, 0, 1], [0, 0, 1], [0, 0, 1], k); this.tri([...inn[0], z0], [...inn[i + 1], z0], [...inn[i], z0], [0, 0, -1], [0, 0, -1], [0, 0, -1], k); } return this;
  }
  box(x, y, z, w, h, d, color, bev = 0) { const m = this.m; this.m = mul(m, move(x, y, z)); this.slab(rr(w, h, 0), -d / 2, d / 2, color, bev); this.m = m; return this; }
}
const rr = (w, h, r, s = 5) => { const o = []; if (!r) return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; for (let q = 0; q < 4; q++) for (let i = 0; i <= s; i++) { const a = (q - 1 + i / s) * Math.PI / 2 - (q ? 0 : 0); o.push([(q === 0 || q === 1 ? 1 : -1) * (w / 2 - r) + r * Math.cos(a), (q === 1 || q === 2 ? 1 : -1) * (h / 2 - r) + r * Math.sin(a)]); } return o; };
const cut = (r, d, s = 40) => { const a0 = Math.acos(d / r), o = []; for (let i = 0; i <= s; i++) { const a = a0 + i / s * 2 * (Math.PI - a0); o.push([r * Math.cos(a), r * Math.sin(a)]); } return o; };   // round shaft with a flat
/* ---------- models: millimetres ---------- */
const AL = '#c9ced3', AL2 = '#9aa2a9', DK = '#2c3238', BK = '#17191c', ST = '#dfe4e8', GO = '#c8a24a', BL = '#1f5f9e', OR = '#e2701f', GN = '#1fa556';
const m12 = (g, z0, dir, code) => { g.turn([[0, z0], [8, z0], [8, z0 + 3], [7, z0 + 3], [7, z0 + 13], [5.4, z0 + 13], [5.4, z0 + 5], [0, z0 + 5]], ST, 24); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78, m = g.m; g.m = mul(m, move(Math.cos(a) * 2.6, Math.sin(a) * 2.6, 0)); g.rod(.6, z0 + 5, z0 + 11, GO, 8); g.m = m; } };
function encoder() {   /* 58 mm housing, clamping flange, shaft 10 x 20 mm with a flat */
  const b = new Mesh(), s = new Mesh();
  b.turn([[0, 0], [5.6, 0], [5.6, 1], [18, 1], [18, 4], [27.5, 4], [29, 5.5], [29, 13], [28.3, 13.6], [28.3, 14.6], [29, 15.2], [29, 46], [26, 49.5], [0, 49.5]].map(([r, z]) => [r, -z]).reverse(), DK, 72);
  b.turn([[29.05, -13.2], [29.05, -5.5], [27.55, -3.95], [18.05, -3.95]], AL, 72); b.turn([[18.05, -4], [18.05, -.95], [5.7, -.95]], AL, 60);
  for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + .4; b.at(move(Math.cos(a) * 24, Math.sin(a) * 24, 0)).turn([[0, -9], [1.9, -9], [1.9, -3.9]], BK, 14); }
  [-1, 0, 1].forEach((k, i) => { b.at(move(0, 0, -36 + i * 0), rot(2, k * .72), rot(0, -Math.PI / 2)); b.box(0, 0, 28.2, 17, 17, 4, DK, .8); m12(b, 29.5); });
  b.at(move(0, 0, -49.6)); b.box(0, 8, 0, 30, 14, .4, '#e9ecee'); b.box(0, 8, -.15, 26, 1.2, .4, '#8a9299'); b.box(-5, 5, -.15, 16, 1.2, .4, '#8a9299'); b.box(-3, 11, -.15, 20, 2, .4, '#3a4148');
  [[-9, GN], [-3, GN], [3, '#d03a2a']].forEach(([x, c]) => b.at(move(x, -12, -49.4)).rod(1.5, -.6, .4, c, 12)); b.at();
  s.slab(cut(5, 4), 0, 20, ST, .5); s.rod(5, -1, 4, ST, 28); s.box(4.15, 0, 13, .5, 1.4, 12, OR);
  return { parts: [{ mesh: b }, { mesh: s, id: 'shaft' }], r: 44, mid: [0, 0, -16], view: [.75, .35], tags: [[[0, 0, 20], 'shaft'], [[20, 20, -9], 'flange'], [[0, 42, -36], 'conn'], [[0, -12, -50], 'led']] };
}
function fts() {   /* ring of 70 mm, 42 mm high */
  const b = new Mesh(), t = new Mesh(); b.turn([[0, 0], [33.5, 0], [35, 1.5], [35, 19.2], [34.2, 20], [0, 20]], DK, 80); b.turn([[35.05, 6], [35.05, 9]], AL2, 80); b.turn([[32.6, 20], [32.6, 24]], BK, 64);
  t.turn([[0, 22.4], [34.2, 22.4], [35, 23.2], [35, 40.5], [33.5, 42], [16, 42], [16, 40], [0, 40]], AL, 80);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .2; t.at(move(Math.cos(a) * 26, Math.sin(a) * 26, 0)); t.rod(2.4, 41.4, 42.15, BK, 16); } t.at(move(26 * Math.cos(.72), 26 * Math.sin(.72), 0)).rod(1.8, 41.4, 42.2, '#5b646c', 14); t.at();
  b.at(rot(0, Math.PI / 2), rot(1, 0)); b.at(move(0, 0, 10), rot(1, Math.PI / 2)); b.box(0, 0, 35.5, 16, 16, 4, DK, .8); m12(b, 37); b.at();
  t.box(0, 28, 42.1, 1.2, 9, .3, OR); t.box(28, 0, 42.1, 9, 1.2, .3, OR);
  const arrow = c => { const a = new Mesh(); a.rod(1.5, 0, 24, c, 16, .1); a.turn([[0, 24], [3.6, 24], [0, 34]], c, 20); return a; }, ringm = c => { const a = new Mesh(); const R = 14, N = 40; for (let i = 0; i < N; i++) { const p = i / N * 4.6, q = (i + 1) / N * 4.6, k = hex(c); for (let j = 0; j < 8; j++) { const u = j / 8 * 6.283, w = (j + 1) / 8 * 6.283, P = (x, y) => [(R + 1.2 * Math.cos(y)) * Math.cos(x), (R + 1.2 * Math.cos(y)) * Math.sin(x), 1.2 * Math.sin(y)], n = (x, y) => [Math.cos(y) * Math.cos(x), Math.cos(y) * Math.sin(x), Math.sin(y)]; a.quad(P(p, u), P(q, u), P(q, w), P(p, w), 0, k, [n(p, u), n(q, u), n(q, w), n(p, w)]); } } a.at(rot(2, 4.6), move(R, 0, 0), rot(0, -Math.PI / 2)).turn([[0, 0], [3.4, 0], [0, 9]], c, 16); return a; };
  const X = '#e0452f', Y = '#1f9d4d', Z = '#2b74d6';
  return { parts: [{ mesh: b }, { mesh: t, id: 'tool' }, { mesh: arrow(X), id: 'fx' }, { mesh: arrow(Y), id: 'fy' }, { mesh: arrow(Z), id: 'fz' }, { mesh: ringm(X), id: 'mx' }, { mesh: ringm(Y), id: 'my' }, { mesh: ringm(Z), id: 'mz' }], r: 54, mid: [0, 0, 30], view: [-.7, .5], up: 1, tags: [[[-22, -24, 42], 'tool'], [[-28, -20, 4], 'robot'], [[50, 0, 10], 'cable']] };
}
function drive() {   /* drive 40 x 168 x 156 mm and a motor with an 80 mm flange */
  const b = new Mesh(), m = new Mesh(), s = new Mesh(); b.at(move(-85, 0, 0));
  b.box(0, 0, 0, 40, 168, 130, '#e6e8ea', 1.4); b.box(0, 0, -71, 40, 168, 14, AL2, 1); for (let i = 0; i < 9; i++) b.box(20.6, -64 + i * 16, -20, 1.4, 5, 70, '#b9bfc4');
  b.box(0, 58, 66, 30, 26, 3, '#101418', .8); b.box(0, 63, 67.6, 20, 9, .6, '#0b2a16'); [-7.5, -2.5, 2.5, 7.5].forEach(x => { b.box(x, 65.2, 68, 3, .8, .4, '#48e07a'); b.box(x, 63, 68, 3, .8, .4, '#48e07a'); b.box(x - 1.4, 64, 68, .8, 2.4, .4, '#48e07a'); }); [-9, -3, 3, 9].forEach(x => b.box(x, 51, 67.6, 3.6, 3, 1, '#59636b', .3));
  b.box(-8, 32, 66, 14, 15, 3, BK, .5); b.box(9, 32, 66, 14, 15, 3, BK, .5); b.box(-8, 31, 67.6, 10, 9, .8, '#4a5157'); b.box(9, 31, 67.6, 10, 9, .8, '#4a5157'); [[-12, GN], [5, GN]].forEach(([x, c]) => b.box(x, 41.5, 66.5, 2, 1.4, 2, c));
  b.box(0, 8, 66.5, 30, 20, 4, BL, .6); b.box(0, -13, 66, 18, 12, 3, BK, .5); b.box(0, -28, 66, 22, 9, 3, '#d9a514', .5); b.box(0, -56, 67, 34, 40, 6, '#1d6b3d', .8); for (let i = 0; i < 6; i++) b.box(-13.5 + i * 5.4, -50, 70.6, 3.6, 10, 1, '#0e3a20');
  b.box(0, 90, -60, 14, 14, 8, AL2, .6); b.box(0, -90, -60, 14, 14, 8, AL2, .6); b.at();
  const M = [move(60, -42, -10)]; m.at(...M); m.slab(rr(80, 80, 9), -8, 0, AL, .6); m.turn([[0, 0], [35, 0], [35, 3], [12, 3], [12, 2.6]], AL, 60); m.slab(rr(76, 76, 12), -76, -8, BK, .8); m.slab(rr(74, 74, 14), -91, -76.2, '#24282c', 2);
  for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { m.at(...M, move(x * 31.8, y * 31.8, 0)); m.rod(3.3, -8.2, .15, '#5b646c', 16); } m.at(...M, move(0, 40, -58)); m.box(0, 4, 0, 26, 10, 26, BK, 1); m.at(...M, move(-6, 45, -58), rot(0, -Math.PI / 2)); m.rod(5.5, 0, 10, '#3a4148', 18); m.at(...M, move(8, 45, -58), rot(0, -Math.PI / 2)); m.rod(4, 0, 9, OR, 16); m.at(...M); m.box(38.2, 0, -42, .5, 30, 44, '#e9ecee');
  s.at(rot(0, 0)); s.rod(9.5, 2, 35, ST, 40); s.box(0, 9, 19, 6, 3.4, 25, AL2, .3); s.rod(26, 35, 41, '#d5dadf', 60); s.at(move(17, 0, 0)); s.rod(4, 40.6, 41.5, OR, 24); s.at(); s.rod(5, 41, 44, '#59636b', 20);
  /* the cable from the drive to the motor */
  const P = [[-85, -76, 74], [-85, -96, 92], [-50, -104, 60], [10, -60, 0], [40, 20, -40], [54, 24, -66], [54, 14, -68]], C = [BK, OR]; const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  [0, 1].forEach(w => { const L = []; for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < 10; k++) { const g = j => P[Math.max(0, Math.min(P.length - 1, j))]; L.push([0, 1, 2].map(q => cat(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], k / 10) + (q ? 0 : w * 13))); } const k = hex(C[w]), R = w ? 2.2 : 3.4; for (let i = 0; i + 1 < L.length; i++) for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283, c = (j + 1) / 8 * 6.283, d = [0, 1, 2].map(q => L[i + 1][q] - L[i][q]), l = Math.hypot(...d), D = d.map(x => x / l), u = Math.abs(D[2]) < .9 ? [D[1], -D[0], 0] : [0, D[2], -D[1]], ul = Math.hypot(...u), U = u.map(x => x / ul), V = [D[1] * U[2] - D[2] * U[1], D[2] * U[0] - D[0] * U[2], D[0] * U[1] - D[1] * U[0]], n = t => [0, 1, 2].map(q => U[q] * Math.cos(t) + V[q] * Math.sin(t)), p = (o, t) => n(t).map((x, q) => o[q] + x * R); b.quad(p(L[i], a), p(L[i], c), p(L[i + 1], c), p(L[i + 1], a), 0, k, [n(a), n(c), n(c), n(a)]); } });
  return { parts: [{ mesh: b }, { mesh: m }, { mesh: s, id: 'shaft', base: move(60, -42, -10) }], r: 128, mid: [-14, -6, 0], view: [-.5, .28], tags: [[[-85, 60, 68], 'disp'], [[-93, 34, 68], 'ecat'], [[-85, 8, 70], 'cn1'], [[-85, -28, 68], 'sto'], [[-85, -58, 72], 'power'], [[60, -8, -58], 'motor'], [[60, -42, 34], 'shaft']] };
}
const MODELS = { enc: encoder, fts, drive };
/* ---------- viewer ---------- */
const VS = 'attribute vec3 p,n,c;uniform mat4 M,V;varying vec3 N,C,P;void main(){vec4 w=M*vec4(p,1.);P=w.xyz;N=mat3(M)*n;C=c;gl_Position=V*w;}';
const FS = 'precision mediump float;varying vec3 N,C,P;uniform vec3 E;void main(){vec3 n=normalize(N),e=normalize(E-P);if(dot(n,e)<0.)n=-n;vec3 l=normalize(vec3(.45,.8,.65)),h=normalize(l+e);float d=max(dot(n,l),0.),s=pow(max(dot(n,h),0.),42.),r=pow(1.-max(dot(n,e),0.),3.);vec3 k=C*C;vec3 o=k*(mix(vec3(.30,.31,.34),vec3(.62,.65,.70),n.y*.5+.5)+vec3(1.0,.96,.9)*d*.85)+vec3(s*.22)+vec3(.55,.62,.7)*r*.16;gl_FragColor=vec4(sqrt(o),1.);}';
class View {
  constructor(cv, model) {
    this.cv = cv; const g = this.g = cv.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'low-power' }); if (!g) { this.dead = true; return; }
    const D = this.D = MODELS[model](), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); g.useProgram(p);
    this.L = {}; for (const k of ['M', 'V', 'E']) this.L[k] = g.getUniformLocation(p, k); this.A = ['p', 'n', 'c'].map(k => g.getAttribLocation(p, k));
    D.parts.forEach(q => { const v = new Float32Array(q.mesh.v); q.n = v.length / 9; q.b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, q.b); g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW); q.mesh = null; q.m = q.base || ID(); }); g.enable(g.DEPTH_TEST);
    [this.yaw, this.pitch] = D.view; this.zoom = 1; this.pose = {}; this.dirty = true; const pts = new Map(); let d0 = 0; cv.style.touchAction = 'none';
    cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch { /* old browser */ } pts.set(e.pointerId, [e.clientX, e.clientY]); d0 = 0; };
    cv.onpointermove = e => { const o = pts.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY]; if (pts.size === 1) this.turn((n[0] - o[0]) * .009, (n[1] - o[1]) * .009); pts.set(e.pointerId, n); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0) this.scale(d / d0); d0 = d; } };
    cv.onpointerup = cv.onpointercancel = e => { pts.delete(e.pointerId); d0 = 0; }; cv.onwheel = e => { e.preventDefault(); this.scale(Math.exp(-e.deltaY * .0012)); };
    cv.onkeydown = e => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (k) { e.preventDefault(); this.turn(...k); } else if (e.key === '+' || e.key === '=') this.scale(1.12); else if (e.key === '-') this.scale(1 / 1.12); };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; });
  }
  turn(a, b) { this.yaw += a; this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch + b)); this.dirty = true; }
  scale(k) { this.zoom = Math.max(.5, Math.min(4, this.zoom * k)); this.dirty = true; }
  home() { [this.yaw, this.pitch] = this.D.view; this.zoom = 1; this.dirty = true; }
  set(id, ...m) { const q = this.D.parts.find(x => x.id === id), n = on(...(q.base ? [q.base] : []), ...(m.length ? m : [ID()])); for (let i = 0; i < 16; i++) if (n[i] !== q.m[i]) { q.m = n; this.dirty = true; return; } }
  draw() {
    if (this.dead) return false; const c = this.cv, r = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (!w || !h) return false; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; this.dirty = true; } if (!this.dirty) return false; this.dirty = false;
    const g = this.g, D = this.D, f = 2.6, as = w / h, dist = D.r * f * 1.12 / Math.min(1, as) / this.zoom, near = dist * .05, far = dist * 4, P = new Float32Array([f / as, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
    const up = D.up ? rot(0, -Math.PI / 2) : ID(), R = on(rot(0, this.pitch), rot(1, this.yaw), up, move(-D.mid[0], -D.mid[1], -D.mid[2])), V = this.V = on(P, move(0, 0, -dist), R); const W = on(rot(0, this.pitch), rot(1, this.yaw), up), e = [0, 1, 2].map(i => W[i * 4 + 2] * dist + D.mid[i]);
    g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(this.p); g.uniformMatrix4fv(this.L.V, false, V); g.uniform3fv(this.L.E, e);
    for (const q of D.parts) { if (q.off) continue; g.uniformMatrix4fv(this.L.M, false, q.m); g.bindBuffer(g.ARRAY_BUFFER, q.b); this.A.forEach((a, i) => { g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 3, g.FLOAT, false, 36, i * 12); }); g.drawArrays(g.TRIANGLES, 0, q.n); } return true;
  }
  hide(id, off) { const q = this.D.parts.find(x => x.id === id); if (!!q.off !== off) { q.off = off; this.dirty = true; } }
  spot(p) { const q = pt(this.V, p); return [(q[0] / q[3] + 1) / 2 * this.cv.clientWidth, (1 - q[1] / q[3]) / 2 * this.cv.clientHeight]; }
  free() { const g = this.g; if (!g) return; this.dead = true; g.getExtension('WEBGL_lose_context')?.loseContext(); }
}
return { View, MODELS, move, rot, size };
})();
