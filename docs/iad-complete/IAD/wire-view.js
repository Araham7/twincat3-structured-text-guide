/* IAD: the viewer of the complete machine. It adds to the viewer of the book: no limit for the zoom, the picture turns and grows round the point under the finger, one finger can also move the picture, and a chosen wire shines through everything while the rest turns pale. Load it after iad-system.js. */
(() => {
'use strict';
const S = window.STModel, { kit: { on, move, rot, pt, ID } } = S, F = 3.4;
const BV = 'attribute vec3 p,n;uniform mat4 M,V;uniform float R;varying float D;void main(){vec4 w=M*vec4(p,1.);vec4 q=V*w;vec3 m=normalize(mat3(M)*n);D=q.w;gl_Position=V*vec4(w.xyz+m*R*q.w,1.);}';
const HF = 'precision highp float;varying float D;uniform vec4 K;void main(){gl_FragColor=vec4(K.rgb*K.a,K.a);}';
/* number of the part and distance from the eye, in the four bytes of a pixel */
const IF = 'precision highp float;varying float D;uniform vec4 K;void main(){float d=clamp(D/K.w,0.,.99998)*256.,a=floor(d);gl_FragColor=vec4(K.x/255.,K.y/255.,a/255.,floor(fract(d)*256.)/255.);}';
const FV = 'attribute vec3 p;uniform mat4 M,V,S;varying vec3 P,Q;void main(){vec4 w=M*vec4(p,1.);P=w.xyz;Q=(S*w).xyz*.5+.5;gl_Position=V*w;}';
const QV = 'attribute vec3 p;void main(){gl_Position=vec4(p.xy,0.,1.);}', QF = 'precision mediump float;void main(){gl_FragColor=vec4(0.);}';
const isWire = i => /^cab_[wx](\d{3}|ec|m)|^cable_|^air_cable|^air_supply|^tool(Wires|Hoses)/.test(i || '');
S.IAD.isWire = isWire;
if (S.View) S.IAD.View = class extends S.View {
  constructor(cv, model) {
    super(cv, model); if (this.dead) return; const g = this.g, D = this.D;
    const prog = (v, f, L) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'p'); g.bindAttribLocation(p, 1, 'n'); g.linkProgram(p); const o = { p }; L.forEach(n => { o[n] = g.getUniformLocation(p, n); }); return o; };
    this.ph = prog(BV, HF, ['M', 'V', 'R', 'K']); this.pi = prog(BV, IF, ['M', 'V', 'R', 'K']); this.pq = prog(QV, QF, []);
    this.qb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.qb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), g.STATIC_DRAW);
    const N = this.N = 41; this.ft = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.ft); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    this.fb = g.createFramebuffer(); const rb = g.createRenderbuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.ft, 0); g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, N, N); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb); g.bindFramebuffer(g.FRAMEBUFFER, null);
    D.parts.forEach(q => { q.wire = isWire(q.id); }); this.floors = {}; this.cover = null; this.line = true;
    { const y = -.3, R = 16500, c = [[-R, -R], [R, -R], [R, R], [-R, R]], v = []; for (const i of [0, 2, 1, 0, 3, 2]) v.push(c[i][0], y, c[i][1], 0, 1, 0, 0, 0, 0, 0, 1); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); this.ground = { b, n: 6, m: ID() }; }
    this.lit = null; this.one = 'turn'; this.hands();
  }
  /* floor covering: number in IAD.FLOORS, and the yellow line; the shader is made when it is chosen the first time */
  floorOf(i, line) {
    const g = this.g, f = S.IAD.FLOORS[i]; this.line = !!line; this.dirty = true; if (!f) { this.cover = null; return true; }
    if (!this.floors[i]) { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, FV], [g.FRAGMENT_SHADER, S.IAD.floorShader(f.t, f.lift)]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.error('floor', g.getProgramInfoLog(p), g.getShaderInfoLog(g.getAttachedShaders(p)[1])); this.cover = null; return false; } const o = { p }; ['M', 'V', 'S', 'E', 'D', 'O', 'A'].forEach(n => { o[n] = g.getUniformLocation(p, n); }); this.floors[i] = o; }
    this.cover = this.floors[i]; return true;
  }
  /* parts that shine; null = all as usual */
  focus(ids) { this.lit = ids ? new Set(ids) : null; this.dirty = true; }
  cams() {
    const c = this.cv, D = this.D, as = c.width / c.height || 1, dist = this.dist(), near = dist * .12, far = dist + 24000, P = new Float32Array([F / as, 0, 0, 0, 0, F, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]), W = this.W = on(rot(0, this.pitch), rot(1, this.yaw), this.up);
    this.V = on(P, move(this.pan[0], this.pan[1], -dist), W, move(-D.mid[0], -D.mid[1], -D.mid[2])); this.far = far; return { W, dist };
  }
  /* what lies under a place of the page: nearest part, nearest wire within the finger, and the point in the room */
  look(x, y) {
    if (this.dead) return null; this.cams(); const g = this.g, c = this.cv, N = this.N, b = c.getBoundingClientRect(), r = c.width / b.width, X = Math.round((x - b.left) * r), Y = Math.round((b.bottom - y) * r), h = N >> 1, p = this.pi, P = this.D.parts, all = [];
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(h - X, h - Y, c.width, c.height); g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthMask(true); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(p.p); g.uniformMatrix4fv(p.V, false, this.V); g.uniform1f(p.R, 0);
    P.forEach((q, i) => { if (!this.shown(q) || (this.lit && !q.wire)) return; g.uniform4f(p.K, (i + 1) & 255, (i + 1) >> 8, 0, this.far); this.part(q, p); });
    const a = new Uint8Array(N * N * 4); g.readPixels(0, 0, N, N, g.RGBA, g.UNSIGNED_BYTE, a); g.bindFramebuffer(g.FRAMEBUFFER, null);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = (j * N + i) * 4, k = a[o] + a[o + 1] * 256; if (k) all.push([Math.hypot(i - h, j - h), P[k - 1], (a[o + 2] + a[o + 3] / 256) / 256 * this.far, i - h, j - h]); }
    all.sort((u, v) => u[0] - v[0]); this.dirty = true; if (!all.length) return null; const n = all[0], w = all.find(q => q[1].wire), u = n[2] * 2 / F / c.height, e = [(X + n[3] - c.width / 2) * u, (Y + n[4] - c.height / 2) * u, -n[2]];
    return { part: n[1], wire: w && w[1], eye: e, off: n[0] };
  }
  /* the point under the finger becomes the middle of the turn and of the zoom; the picture stays the same */
  hold(x, y) {
    const k = this.look(x, y); if (!k) return null; const { W, dist } = this.cams(), e = k.eye, v = [e[0] - this.pan[0], e[1] - this.pan[1], e[2] + dist], D = this.D, p = [0, 1, 2].map(i => D.mid[i] + W[i * 4] * v[0] + W[i * 4 + 1] * v[1] + W[i * 4 + 2] * v[2]); const z = this.zoom * dist / -e[2]; if (!isFinite(z) || -e[2] < 1) return k; D.mid = p; this.pan = [e[0], e[1]]; this.zoom = z; this.dirty = true; return k;
  }
  shift(x, y) { const u = this.mm(); this.pan = [this.pan[0] + x * u, this.pan[1] - y * u]; this.dirty = true; }
  scale(k, at) {
    const u = this.mm(), d = this.dist(), n = Math.max(6, Math.min(45000, d / k)); this.zoom *= d / n; this.dirty = true; const w = this.mm(), q = this.cv.getBoundingClientRect(), g = 1 - w / u, x = at ? at[0] - q.left - q.width / 2 : 0, y = at ? at[1] - q.top - q.height / 2 : 0; this.shift(-(x * u * g) / w, -(y * u * g) / w);
  }
  middle() { const q = this.cv.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }
  hands() {
    const cv = this.cv, T = new Map(); let d0 = 0, m0, tap = null, slide = false, last = 0; const two = () => { const [a, b] = [...T.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]; };
    cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch { /* old browser */ } T.set(e.pointerId, [e.clientX, e.clientY]); slide = e.button > 0 || e.shiftKey; if (T.size === 1) { tap = { x: e.clientX, y: e.clientY, t: performance.now(), k: this.hold(e.clientX, e.clientY), far: false }; } else { tap = null; if (T.size === 2) { [d0, m0] = two(); this.hold(...m0); } } };
    cv.onpointermove = e => { const o = T.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY]; if (tap && !tap.far) { if (Math.hypot(n[0] - tap.x, n[1] - tap.y) < 7) return; tap.far = true; }
      if (T.size === 1) { if (slide || this.one === 'move') this.shift(n[0] - o[0], n[1] - o[1]); else this.turn((n[0] - o[0]) * .009, (n[1] - o[1]) * .009); } T.set(e.pointerId, n); if (T.size === 2) { const [d, m] = two(); this.shift(m[0] - m0[0], m[1] - m0[1]); if (d0 > 10) this.scale(d / d0, m); d0 = d; m0 = m; } };
    cv.onpointerup = e => { T.delete(e.pointerId); if (tap && !tap.far && performance.now() - tap.t < 600 && this.ontap) this.ontap(tap.k); tap = null; if (T.size === 2) [d0, m0] = two(); }; cv.onpointercancel = e => { T.delete(e.pointerId); tap = null; };
    cv.onwheel = e => { e.preventDefault(); const t = performance.now(); if (t - last > 250) this.hold(e.clientX, e.clientY); last = t; this.scale(Math.exp(-e.deltaY * .0016), [e.clientX, e.clientY]); };
    cv.onkeydown = e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { e.preventDefault(); if (e.shiftKey) this.shift(-k[0] * 40, -k[1] * 40); else this.turn(k[0] * .12, k[1] * .12); } else if (e.key === '+' || e.key === '=') this.scale(1.2); else if (e.key === '-') this.scale(1 / 1.2); };
  }
  shown(q) { return this.lit && this.lit.has(q.id) ? true : !q.off; }
  draw() {
    if (this.dead) return false; const c = this.cv, r = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (!w || !h) return false; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; this.dirty = true; } if (!this.dirty) return false; this.dirty = false;
    const g = this.g, D = this.D, { W, dist } = this.cams(), V = this.V, e = [0, 1, 2].map(i => W[i * 4 + 2] * dist - W[i * 4] * this.pan[0] - W[i * 4 + 1] * this.pan[1] + D.mid[i]), p = this.pm, u = this.eu, lit = this.lit;
    const solid = L => { g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthMask(true); g.useProgram(p.p); g.uniformMatrix4fv(p.V, false, V); g.uniformMatrix4fv(p.S, false, this.S); g.uniform3fv(p.E, e); g.uniform3fv(p.L, this.L); g.uniformMatrix3fv(p.U, false, [u[0], u[1], u[2], u[4], u[5], u[6], u[8], u[9], u[10]]); g.bindTexture(g.TEXTURE_2D, this.dt); g.uniform1i(p.D, 0); g.uniform1f(p.G, 0); for (const q of L) { g.uniform1f(p.Z, q.glow || (lit && lit.has(q.id)) ? 1 : 0); this.part(q, p); } g.uniform1f(p.Z, 0); };
    const text = L => { if (!this.tx) return; const t = this.pt; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); g.enable(g.CULL_FACE); g.useProgram(t.p); g.uniformMatrix4fv(t.V, false, V); g.bindTexture(g.TEXTURE_2D, this.tx); g.uniform1i(t.D, 0); g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); g.disableVertexAttribArray(2); g.disableVertexAttribArray(3); for (const q of L) if (q.tb) { g.uniformMatrix4fv(t.M, false, q.m); g.bindBuffer(g.ARRAY_BUFFER, q.tb); g.vertexAttribPointer(0, 3, g.FLOAT, false, 20, 0); g.vertexAttribPointer(1, 2, g.FLOAT, false, 20, 12); g.drawArrays(g.TRIANGLES, 0, q.tn); } g.disable(g.CULL_FACE); g.depthMask(true); };
    const pale = a => { g.useProgram(this.pq.p); g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendColor(0, 0, 0, a); g.blendFunc(g.ZERO, g.CONSTANT_ALPHA); g.bindBuffer(g.ARRAY_BUFFER, this.qb); g.enableVertexAttribArray(0); for (const i of [1, 2, 3]) g.disableVertexAttribArray(i); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0); g.drawArrays(g.TRIANGLES, 0, 3); g.enable(g.DEPTH_TEST); g.depthMask(true); g.clear(g.DEPTH_BUFFER_BIT); };
    const base = () => { const k = this.cover; if (e[1] < 1) return; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); if (!k) { g.uniform1f(p.G, 1); this.part(this.floor, p); } else { g.useProgram(k.p); g.uniformMatrix4fv(k.V, false, V); g.uniformMatrix4fv(k.S, false, this.S); g.uniform3fv(k.E, e); g.bindTexture(g.TEXTURE_2D, this.dt); g.uniform1i(k.D, 0); g.uniform1f(k.O, this.line ? 1 : 0); g.uniform1f(k.A, 2 / F / h); this.part(this.ground, k); } g.depthMask(true); };
    g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); const all = D.parts.filter(q => !q.off);
    if (!lit) { solid(all); base(); text(all); return true; }
    const A = all.filter(q => !q.wire), B = all.filter(q => q.wire && !lit.has(q.id)), C = D.parts.filter(q => lit.has(q.id));
    solid(A); if (this.cover) base(); text(A); pale(.5); solid(B); pale(.5);
    /* light round the chosen wire, then the wire */
    const k = this.ph; for (const [px, a] of [[9, .3], [4.5, .75]]) { g.useProgram(k.p); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.uniformMatrix4fv(k.V, false, V); g.uniform1f(k.R, px * r / 2 * 2 / F / h); g.uniform4f(k.K, 1, a > .5 ? .84 : .55, a > .5 ? .1 : 0, a); for (const q of C) this.part(q, k); g.clear(g.DEPTH_BUFFER_BIT); }
    solid(C); text(C); return true;
  }
  spot(p) { const q = pt(this.V, p); return q[3] <= 0 ? null : [(q[0] / q[3] + 1) / 2 * this.cv.clientWidth, (1 - q[1] / q[3]) / 2 * this.cv.clientHeight]; }
};
})();
