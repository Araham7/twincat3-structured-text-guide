/* IAD that moves: the operator. He walks to the handle, reaches for it, closes his fingers round both grips, works, opens the hands and steps back.
   No library, no recorded clips: every step is calculated. The figure and its pictures are in operator-data.js. MIT License.
   Inside: metres, Y up. The rest pose is a T: he looks to +Z, the left arm shows to +X. A bone i is turned by D[i] (3 x 3, rows) and sits at p[i]. */
(() => {
'use strict';
const IAD = window.STModel.IAD, { pt } = window.STModel.kit, PI = Math.PI;
const mul = (a, b) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; }, all = (...m) => m.reduce(mul), T = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], cols = (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], col = (m, i) => [m[i], m[3 + i], m[6 + i]];
const X = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, Y = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, Z = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = v => Math.hypot(v[0], v[1], v[2]), unit = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, off = (v, n) => add(v, n, -dot(v, n)), lerp3 = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ease = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); }, soft = x => { x = clamp(x); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const curve = (pts, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const a = pts[i], b = pts[i + 1]; return mix(a[1], b[1], soft((x - a[0]) / (b[0] - a[0]))); };
/* turn between two rotations: t = 0 gives a, 1 gives b */
const axis = m => { const c = clamp((m[0] + m[4] + m[8] - 1) / 2, -1, 1), a = Math.acos(c); if (a < 1e-5) return [[1, 0, 0], 0]; return [unit([m[7] - m[5], m[2] - m[6], m[3] - m[1]]), a]; }, about = (n, a) => { const c = Math.cos(a), s = Math.sin(a), k = 1 - c, [x, y, z] = n; return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k]; };
const slerp = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const [n, w] = axis(mul(b, T(a))); return mul(about(n, w * t), a); };
/* slow, never repeating movement of a living body */
const drift = (t, k) => Math.sin(t * .73 + k * 2.1) * .5 + Math.sin(t * 1.31 + k * 4.7) * .3 + Math.sin(t * .29 + k) * .5;
/* things he does not walk through: [x, z, radius]; and the pallet and the table for the feet: [x, z, half side] */
const ROUND = [[0, 0, .85], [2.3, -1.25, .72], [1.5, 2.3, .72]], FLAT = [[2.3, -1.25, .33], [1.5, 2.3, .33]], FINGERS = ['Index', 'Middle', 'Ring', 'Pinky'], RAD = .0196;
class Operator {
  constructor(d = window.IAD_OPERATOR) {
    this.par = d.par; this.nb = d.par.length; this.bind = d.pos; this.R = d.T; this.A = d.A; this.id = Object.fromEntries(d.names.map((n, i) => [n, i])); this.D = this.R.map(() => [1, 0, 0, 0, 1, 0, 0, 0, 1]); this.p = this.R.map(r => r.slice()); this.bones = new Float32Array(this.nb * 12); const id = this.id, R = this.R;
    this.legs = ['Left', 'Right'].map((s, i) => ({ s, side: i ? -1 : 1, up: id[s + 'UpLeg'], lo: id[s + 'Leg'], ft: id[s + 'Foot'], toe: id[s + 'ToeBase'], arm: id[s + 'Arm'], fore: id[s + 'ForeArm'], hand: id[s + 'Hand'], sho: id[s + 'Shoulder'] })); const l = this.legs[0];
    this.L1 = len(sub(R[l.lo], R[l.up])); this.L2 = len(sub(R[l.ft], R[l.lo])); this.U1 = len(sub(R[l.fore], R[l.arm])); this.U2 = len(sub(R[l.hand], R[l.fore])); this.AH = R[l.ft][1]; this.ball = R[l.toe][2] - R[l.ft][2]; this.heel = .06; this.hipH = R[0][1]; this.hipW = R[l.up][0];
    /* the closed hand: turn of every finger bone, and where the rod lies, seen from the wrist */
    this.grip = this.legs.map(({ s, side }) => Object.entries(d.grip).map(([n, m]) => [id[n.replace('Left', s)], side > 0 ? m : m.map((x, i) => (i % 3 === 0) !== (i < 3) ? -x : x), n])); const mid = FINGERS.reduce((a, f) => a + R[id['LeftHand' + f + '1']][2] / 4, 0) - R[l.hand][2]; this.rod = this.legs.map(q => [d.bar[0] * q.side, d.bar[1], mid]);
    this.look = { y: 0, p: 0 }; this.reset(3.35, .95, -PI / 2); this.gap = [1000, 1000];
  }
  reset(x, z, yaw) {
    Object.assign(this, { x, z, yaw, vx: 0, vz: 0, w: 0, ph: 0, go: false, legYaw: 0, back: 1, low: 0, lean: 0, side: 0, t: 0, drop: .012, arm: [0, 0], elb: [.25, .25], amp: 0, duty: .62, fw: 1, pull: 0, yp: yaw, bow: 0, push: [0, 0, 0], reach: [0, 0], close: [0, 0], phi: [0, 0], shift: [0, 0], miss: [0, 0], mid: null, vm: [0, 0], stay: 0 });
    this.f = this.legs.map(l => { const q = this.home(l, yaw, .1); return { P: q, yaw: yaw + l.side * .14, S: null, air: false, u: 0, s: .5, pitch: 0, toe: 0, A: [q[0], this.AH, q[2]] }; });
  }
  home(l, yaw, w, x = this.x, z = this.z) { const c = Math.cos(yaw), s = Math.sin(yaw), a = l.side * w, b = -.015; return [x + c * a + s * b, 0, z - s * a + c * b]; }
  get near() { return this.close[0] > .97 && this.close[1] > .97; }
  /* slide = matrix of the slide (mm); want: true = take the handle, false = let go and stand back; push = force of the hands in the world, -1..1 */
  tick(dt, slide, want, push = [0, 0, 0]) {
    dt = Math.min(dt, .05); const g = this.legs.map(l => pt(slide, [90, 8, 169 * l.side]).slice(0, 3).map(x => x / 1000)), out = unit([slide[0], 0, slide[2]]), mid = lerp3(g[0], g[1], .5), K = r => 1 - Math.exp(-r * dt); this.t += dt;
    /* the left hand takes the grip on his left: he looks against "out" */ const left = cross([0, 1, 0], out.map(x => -x)); if (dot(sub(g[0], g[1]), left) < 0) g.reverse(); this.g = g; this.out = out;
    if (this.mid) { this.vm[0] += ((mid[0] - this.mid[0]) / dt - this.vm[0]) * K(9); this.vm[1] += ((mid[2] - this.mid[2]) / dt - this.vm[1]) * K(9); } this.mid = mid; for (let i = 0; i < 3; i++) this.push[i] += (push[i] - this.push[i]) * K(6);
    const busy = this.reach[0] > .3 || this.reach[1] > .3, h = mid[1], stand = curve([[.5, .50], [1.05, .45], [1.45, .46], [1.7, .43], [1.9, .38]], h), goal = want || busy ? add(mid, out, stand) : add(add(mid, out, 1.28), left, .22), to = Math.hypot(goal[0] - this.x, goal[2] - this.z), home = Math.atan2(-out[0], -out[2]);
    /* round the things that stand in the way */
    let aim = goal, best = 9; if (!busy) for (const [cx, cz, r0] of [...ROUND, [mid[0] - out[0] * .12, mid[2] - out[2] * .12, .3]]) { const sx = goal[0] - this.x, sz = goal[2] - this.z, L = sx * sx + sz * sz, r = Math.min(r0, Math.hypot(goal[0] - cx, goal[2] - cz) - .03); if (L < .04) break; const u = ((cx - this.x) * sx + (cz - this.z) * sz) / L; if (u < .02 || u > .98 || u > best) continue; const nx = this.x + sx * u - cx, nz = this.z + sz * u - cz, q = Math.hypot(nx, nz); if (q >= r) continue; best = u; const w = q > .02 ? [nx / q, nz / q] : [-sz / Math.sqrt(L), sx / Math.sqrt(L)]; aim = [cx + w[0] * (r + .22), 0, cz + w[1] * (r + .22)]; }
    let vx, vz, face; if (busy) { vx = this.vm[0] + (goal[0] - this.x) * 2.4; vz = this.vm[1] + (goal[2] - this.z) * 2.4; face = home; } else { const ax = aim[0] - this.x, az = aim[2] - this.z, l = Math.hypot(ax, az) || 1, v = to < (this.stay ? .16 : .05) ? 0 : Math.min(want ? 1.28 : 1.0, aim === goal ? Math.max(.16, to * 1.7) : 1.28); this.stay = v ? 0 : 1; vx = ax / l * v; vz = az / l * v; face = to < .75 || (!want && to < 1.6) ? Math.atan2(mid[0] - this.x, mid[2] - this.z) : null; if (want && to < .5) face = home; }
    { const v = Math.hypot(vx, vz); if (v > 1.4) { vx *= 1.4 / v; vz *= 1.4 / v; } }
    /* hands: reach, close, work, open, take back */
    const slow = 1 + .6 * clamp((h - 1.35) / .4), ready = want && to < .17 && Math.abs(wrap(home - this.yaw)) < .3 && Math.hypot(this.vx, this.vz) < .45;
    for (let i = 0; i < 2; i++) { if (want && (ready || this.reach[i] > .02)) { if (i === 0 || this.reach[0] > .16) this.reach[i] = Math.min(1, this.reach[i] + dt / (.95 * slow)); if (this.reach[i] > .86 && this.miss[i] < .004) this.close[i] = Math.min(1, this.close[i] + dt / .34); } else { this.close[i] = Math.max(0, this.close[i] - dt / .26); if (this.close[i] < .3 && (i === 1 || this.close[1] < .2)) this.reach[i] = Math.max(0, this.reach[i] - dt / (1.1 * slow)); } }
    const n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n; i++) this.walk(dt / n, vx, vz, face); this.pose(dt); this.write(); return this.gap;
  }
  walk(dt, wx, wz, face) {
    const K = r => 1 - Math.exp(-r * dt), m = Math.hypot(wx, wz), dir = Math.atan2(wx, wz), turn = m > .05 ? wrap(dir - this.yaw) : 0; let vd = m; if (face === null) vd *= clamp(Math.cos(turn * .8), .12, 1); else if (Math.abs(turn) > .7) vd = Math.min(vd, .8);
    const gd = face !== null || m < .05 ? dir : this.yaw + clamp(turn, -.5, .5), r = vd > Math.hypot(this.vx, this.vz) ? 4.5 : 7; this.vx += (Math.sin(gd) * vd - this.vx) * K(r); this.vz += (Math.cos(gd) * vd - this.vz) * K(r);
    const e = wrap((face !== null ? face : m > .05 ? dir : this.yaw) - this.yaw), wd = clamp(e * 4.5, -2.6, 2.6); this.w += (wd - this.w) * K(9); this.yaw = wrap(this.yaw + this.w * dt); this.x += this.vx * dt; this.z += this.vz * dt; this.gait(dt, Math.hypot(this.vx, this.vz));
  }
  /* which foot stands, which one swings, and to what place */
  gait(dt, sp) {
    const K = r => 1 - Math.exp(-r * dt), rel = sp > .1 ? wrap(Math.atan2(this.vx, this.vz) - this.yaw) : 0; if (sp > .1) { if (this.back > 0 ? Math.abs(rel) > 1.92 : Math.abs(rel) < 1.7) this.back = -this.back; } else this.back = 1;
    const a = this.back > 0 ? rel : wrap(rel - PI), want = clamp(a, -.8, .8) * soft(sp / .6); this.legYaw += (want - this.legYaw) * K(6); this.fw = this.back * Math.cos(a - this.legYaw); let L = .72 + .52 * sp; if (this.back < 0 || Math.abs(a) > .6) L *= .8;
    const duty = this.duty = mix(.72, .62, clamp(sp / 1.1)); this.amp += (clamp(sp / 1.05) - this.amp) * K(8); const moving = sp > .1, hw = mix(.1, .085, this.amp) + .04 * Math.abs(this.legYaw) + .05 * this.low; let f = moving ? sp / L : 0;
    const err = this.f.map((q, i) => { const h = this.home(this.legs[i], this.yaw, .105 + .05 * this.low); return Math.hypot(h[0] - q.P[0], h[2] - q.P[2]) + .16 * Math.abs(wrap(this.yaw + this.legs[i].side * .14 - q.yaw)); });
    if (!moving) f = this.f.some(q => q.air) || Math.max(...err) > .13 ? .95 : 0; else f = Math.max(f, Math.min(1.1, Math.abs(this.w) * .3), .52);
    if (f && !this.go) { const i = moving ? (((this.f[0].P[0] - this.f[1].P[0]) * this.vx + (this.f[0].P[2] - this.f[1].P[2]) * this.vz) < 0 ? 0 : 1) : err[0] > err[1] ? 0 : 1; this.ph = duty + .001 - i * .5 + 1; } this.go = f > 0; if (!f) { this.f.forEach(q => { q.s = .3; }); return; } this.ph = (this.ph + f * dt) % 1;
    this.f.forEach((q, i) => {
      const l = this.legs[i], ph = (this.ph + i * .5) % 1; if (!(q.air ? ph > .3 : ph >= duty)) { if (q.air) { q.air = false; q.P = q.T.slice(); } q.s = ph / duty; q.lift = 0; return; }
      if (!q.air) { q.air = true; q.S = { P: q.P.slice(), yaw: q.yaw }; q.u = 0; q.T = null; } const u = q.u += (1 - q.u) * clamp(f * dt / Math.max(1e-6, 1 - ph + f * dt)), tr = (1 - ph) / f, st = moving ? duty / f : 0, ly = this.yaw + clamp(this.w * tr, -.8, .8) + this.legYaw, G = this.home(l, ly, hw, this.x + this.vx * tr, this.z + this.vz * tr); G[0] += this.vx * st * .5; G[2] += this.vz * st * .5;
      for (const [cx, cz, r] of FLAT) { const x = G[0] - cx, z = G[2] - cz, w = r + .13; if (Math.abs(x) < w && Math.abs(z) < w) { if (Math.abs(x) > Math.abs(z)) G[0] = cx + Math.sign(x) * w; else G[2] = cz + Math.sign(z) * w; } }
      if (q.T) { const k = K(9 + 60 * u * u); for (const n of [0, 2]) G[n] = mix(q.T[n], G[n], k); } q.T = G; const e = soft(u) * .55 + u * .45; q.P = [mix(q.S.P[0], G[0], e), 0, mix(q.S.P[2], G[2], e)]; q.yaw = q.S.yaw + wrap(ly + l.side * .13 - q.S.yaw) * soft(u); q.lift = mix(.028, .048, this.amp) * Math.sin(PI * Math.pow(u, .8));
    });
  }
  /* heel up is plus */
  sole(q) { const F = this.fw; let p; if (q.air) p = F > 0 ? curve([[0, .78], [.16, .95], [.62, -.1], [.86, -.36], [1, -.3]], q.u) * F : curve([[0, -.12], [.4, .3], [1, .42]], q.u) * -F; else p = F > 0 ? curve([[0, -.3], [.14, 0], [.52, 0], [1, .78]], q.s) * F : curve([[0, .42], [.3, 0], [.8, 0], [1, -.12]], q.s) * -F; return p * this.amp; }
  leg(l, H, A, F, pole) {
    const v = sub(A, H), d = len(v), mx = this.L1 + this.L2 - .0008, dd = clamp(d, .2, mx), n = unit(v), c = clamp((this.L1 ** 2 + dd * dd - this.L2 ** 2) / (2 * this.L1 * dd), -1, 1), s = Math.sqrt(1 - c * c), q = unit(cross(n, pole)), k = add(add(H, n, this.L1 * c), q, this.L1 * s), a = add(H, n, dd), R = this.R;
    const B = (a, b, z) => { const y = unit(sub(a, b)), x = unit(cross(y, z)); return cols(x, y, cross(x, y)); }; this.D[l.up] = mul(B(H, k, q), T(B(R[l.up], R[l.lo], [0, 0, 1]))); this.D[l.lo] = mul(B(k, a, q), T(B(R[l.lo], R[l.ft], [0, 0, 1]))); this.D[l.ft] = F; this.p[l.up] = H; this.p[l.lo] = k; this.p[l.ft] = a;
  }
  pose(dt) {
    const K = r => 1 - Math.exp(-r * dt), { id, D, p, R, par, amp: am, t } = this, c = Math.cos(this.yaw), s = Math.sin(this.yaw), sp = Math.hypot(this.vx, this.vz), idle = 1 - am, held = (this.reach[0] + this.reach[1]) / 2, hold = ease(held), fwd = [s, 0, c], lft = [c, 0, -s];
    const put = i => { const a = par[i]; p[i] = add(p[a], ap(D[a], sub(R[i], R[a]))); };
    /* how deep he has to go for this height of the handle: first the back, then the knees */
    const u = soft((1.12 - this.mid[1]) / .64) * hold; this.low += (u * .72 - this.low) * K(3.2); this.bow += (u * .62 - this.bow) * K(3.2); const pf = dot(this.push, fwd) * hold, ps = dot(this.push, lft) * hold;
    const cy = this.ph * 2 * PI, half = this.duty * PI, swing = Math.cos(cy - half), twice = Math.cos(2 * (cy - half)); this.drop += (mix(.012, .03, am) + .40 * this.low + .012 * Math.abs(pf) - this.drop) * K(10); let hipY = this.hipH - this.drop + am * .016 * twice + .002 * idle * Math.sin(t * 1.7);
    const sway = am * .021 * swing + idle * .011 * drift(t * .8, 1) + ps * .035, fore = pf * .03 - .16 * this.low + this.shift[0], px = this.x + c * (sway + this.shift[1]) + s * fore, pz = this.z - s * (sway + this.shift[1]) + c * fore, ly = this.yaw + this.legYaw, F = this.f;
    F.forEach(f => { const q = this.sole(f); f.pitch += (q - f.pitch) * K(40); const a = f.pitch, C = Math.cos(a), S = Math.sin(a), b = a > 0 ? -this.ball : this.heel, dz = S * this.AH + C * b - b, dy = C * this.AH - S * b - this.AH; f.A = [f.P[0] + Math.sin(f.yaw) * dz, this.AH + dy + (f.air ? f.lift || 0 : 0), f.P[2] + Math.cos(f.yaw) * dz]; f.toe = f.air ? a * soft(f.u * 3) * .8 : a > 0 ? 0 : a; });
    /* hips */
    const rel = F.map(f => (f.A[0] - this.x) * s + (f.A[2] - this.z) * c), dl = clamp(rel[0] - rel[1], -.9, .9), dir = this.back > 0 ? 1 : -1; this.lean += ((.05 * dir * am + .5 * this.low + this.bow + pf * .11 + .05 * hold - this.lean) * K(5)); this.side += (clamp(-this.w * sp * .022, -.12, .12) - ps * .05 - this.side) * K(6);
    const wy = this.yaw + this.legYaw * .72 - dl * .2 * am + idle * .03 * drift(t * .6, 3); this.yp += wrap(wy - this.yp) * K(12); const yp = this.yp, roll = am * .05 * swing + this.side * .5 + idle * .018 * drift(t * .8, 1), Lp = this.lean * .5, HP = all(Y(yp), Z(roll), X(Lp)), P = [px, hipY, pz];
    let low = 0; F.forEach((f, i) => { if (f.air) return; const o = ap(HP, sub(R[this.legs[i].up], R[0])), dx = P[0] + o[0] - f.A[0], dz = P[2] + o[2] - f.A[2], mx = this.L1 + this.L2 - .004; low = Math.max(low, P[1] + o[1] - f.A[1] - Math.sqrt(Math.max(.09, mx * mx - dx * dx - dz * dz))); }); this.pull = Math.max(low, this.pull * (1 - K(12))); P[1] -= this.pull; D[0] = HP; p[0] = P;
    /* back, neck, head. The eyes lead: to the grip before he takes it, to the tool while he works */
    const yc = this.yaw + this.legYaw * .12 + dl * .2 * am + idle * .02 * drift(t * .5, 6), br = .013 * Math.sin(t * 1.75) + .004 * Math.sin(t * 3.5 + .6); ['Spine', 'Spine1', 'Spine2'].forEach((n, i) => { const w = (i + 1) / 3, k = id[n]; put(k); D[k] = all(Y(yp + wrap(yc - yp) * w), Z(roll * (1 - w * 1.35) + this.side * w), X(mix(Lp, this.lean, w) + br * w)); });
    put(id.Neck); const eye = add(p[id.Neck], [0, .14, 0]), work = this.close[0] * this.close[1], see = lerp3([this.mid[0], this.mid[1] + .02, this.mid[2]], add([this.mid[0], this.mid[1] - .30, this.mid[2]], [this.vm[0], 0, this.vm[1]], .8), work), far = sub(see, eye), dist = Math.hypot(far[0], far[2]), walks = clamp(sp / .8) * (1 - hold) * clamp((dist - 1.2) / 1.2);
    const ty = clamp(wrap(Math.atan2(far[0], far[2]) - yc) * (1 - walks * .75), -1.05, 1.05) + .10 * drift(t * .42, 9) * (1 - .55 * hold), tp = clamp(-Math.atan2(far[1], Math.max(.25, dist)) * mix(.58, .15, walks) + .03 * drift(t * .5, 11), -.5, .8); this.look.y += (ty - this.look.y) * K(5.5); this.look.p += (tp - this.look.p) * K(5.5);
    const hy = this.look.y, hp = Math.max(this.look.p, this.lean * .25); D[id.Neck] = all(Y(yc + hy * .4), Z(this.side * .4), X(mix(this.lean, hp, .5))); put(id.Head); D[id.Head] = all(Y(yc + hy), Z(this.side * .25 + .02 * drift(t * .4, 4)), X(hp));
    /* arms */
    const ch = id.Spine2; let need = [0, 0], cnt = 0;
    this.legs.forEach((l, i) => {
      const S = l.side; let a = -clamp(rel[i] + .02, -.75, .75) * .9 * am * dir, e = mix(.22, .30 + .34 * Math.max(0, a), am) + .03 * idle * drift(t * .7, 13 + i), ab = .15 + .02 * idle * drift(t * .5, 15 + i); a += idle * .03 * drift(t * .8, 17 + i); this.arm[i] += (a - this.arm[i]) * K(12); this.elb[i] += (e - this.elb[i]) * K(12); const A = this.arm[i], E = Math.max(.06, this.elb[i]);
      /* hanging or swinging arm */ put(l.sho); D[l.sho] = mul(D[ch], all(Y(-S * .1 * A), Z(S * .015 * br * 60))); put(l.arm); D[l.arm] = all(D[l.sho], X(-(A + this.lean * .9)), Z(-S * (PI / 2 - ab))); put(l.fore); D[l.fore] = mul(D[l.arm], all(Y(-S * E), X(.22))); put(l.hand); D[l.hand] = mul(D[l.fore], all(X(.16), Z(-S * .05), Y(-S * .10)));
      const r = this.reach[i], cl = this.close[i]; if (r > 0) {
        const w = mix(ease(r), soft(r), .5), W0 = p[l.hand], el = p[l.fore], g = this.g[i], o = this.out, f = o.map(x => -x), b = unit(sub(this.g[1 - i], g));   // b = along the rod to the middle, the side of the thumb
        /* the hand turns round the rod until the wrist is nearly straight */
        const fa = this.W && this.W[i] ? sub(this.W[i], this.E[i]) : [f[0], .2, f[2]], ph = clamp(Math.atan2(fa[1], dot(fa, f)) + .16, -1.35, 1.0); this.phi[i] += wrap(ph - this.phi[i]) * K(r < .1 ? 60 : 5); const C = Math.cos(this.phi[i]), N = Math.sin(this.phi[i]), h = [f[0] * C, N, f[2] * C], hx = h.map(x => x * S), H = cols(hx, cross(b, hx), b);
        /* it comes from behind, open like a C, and then closes */
        const palm = col(H, 1), G = add(g, ap(H, this.rod[i]), -1), side = ease(w / .66), last = ease((w - .5) / .5); let W = add(add(lerp3(W0, G, side), h, -.175 * ease(w / .4) * (1 - last)), palm, .008 * (1 - cl) * side); { const arc = Math.sin(PI * clamp(w / .66)), up = clamp((G[1] - p[l.arm][1] + .25) / .45); W[1] += .05 * arc; W = add(add(W, fwd, .1 * up * arc), lft, S * .16 * up * arc); } /* the rod comes in between the thumb and the fingers; on the way back first straight back, then down */ const HO = slerp(D[l.hand], mul(about(b, -.16 * (1 - cl) * S * 0), H), ease(r * 1.75));
        /* shoulder helps when it is far or high */
        const s0 = p[l.arm], v0 = sub(W, s0), far = clamp((len(v0) / (this.U1 + this.U2) - .8) / .25), hi = clamp((W[1] - s0[1] + .05) / .45); D[l.sho] = mul(about(unit(cross(lft, fwd)), S * .0), mul(all(about(fwd, S * (.10 * far + .30 * hi) * w), about([0, 1, 0], -S * .16 * far * w)), D[l.sho])); put(l.arm);
        /* on its way the hand keeps clear of the chest */ { const q = sub(W, p[l.arm]), k = len(q), m = .25; if (k < m + .08) { const e = 1 - ease((r - .8) / .2), to = m + (k - m) * .35 + .02; if (k < to) W = add(W, unit(add(q, fwd, .12)), (to - k) * e); } } const s1 = p[l.arm], v = sub(W, s1), mx = this.U1 + this.U2 - .002, d = clamp(len(v), .12, mx), n = unit(v), k = clamp((this.U1 ** 2 + d * d - this.U2 ** 2) / (2 * this.U1 * d), -1, 1), z = Math.sqrt(1 - k * k), q0 = off(sub(el, s0), unit(sub(W0, s0))), pole = add(add([0, -1, 0], lft, S * mix(.42, .75, hi)), fwd, -.30 + .2 * hi), q = unit(off(lerp3(unit(q0), unit(pole), w), n)), EL = add(add(s1, n, this.U1 * k), q, this.U1 * z), WR = add(s1, n, d);
        const ua = unit(sub(EL, s1)), fo = unit(sub(WR, EL)), fx = ua.map(x => x * S), gx = fo.map(x => x * S), Ya = unit(cross(add(fo, q, -1e-3), fx)); /* Ya = axis of the elbow, up in the T pose */ { /* the shoulder swings from the hanging arm; a part of the turn of the elbow stays in the elbow, so that the sleeve stays smooth */ const hang = D[l.arm], d0 = col(hang, 0).map(x => x * S), sa = cross(d0, ua), sl = len(sa), SW = sl < 1e-4 ? hang : mul(about(sa.map(x => x / sl), Math.atan2(sl, dot(d0, ua))), hang), a0 = col(SW, 1), tu = Math.atan2(dot(cross(a0, Ya), fx), dot(a0, Ya)); D[l.arm] = mul(about(fx, tu * .6), SW); } p[l.fore] = EL; let FO = cols(gx, Ya, cross(gx, Ya));
        /* half of the turn of the hand happens in the forearm */ const hz = off(col(HO, 2), gx), fz = col(FO, 2), tw = Math.atan2(dot(cross(fz, hz), gx), dot(fz, hz)); FO = mul(about(gx, clamp(tw, -2.4, 2.4) * .55), FO); D[l.fore] = FO; p[l.hand] = WR; D[l.hand] = HO; this.miss[i] = len(sub(WR, W)); (this.W = this.W || [])[i] = WR; (this.E = this.E || [])[i] = EL; this.gap[i] = r < .5 ? 1000 : len(sub(add(WR, ap(HO, this.rod[i])), g)) * 1000 + (1 - cl) * 100;
        if (r > .5) { const ex = len(v) / mx - .97; if (ex > 0) { need[0] += dot(n, fwd) * ex; need[1] += dot(n, lft) * ex; } cnt++; }
      } else this.gap[i] = 1000;
      /* fingers: hanging, opening for the rod, closed round it one after the other */
      const open = ease(clamp(r * 2)) * (1 - ease(cl)), live = .04 * drift(t * .6, 20 + i);
      for (const [b, G, n] of this.grip[i]) { const j = +n.slice(-1), th = n.includes('Thumb'), k = FINGERS.findIndex(q => n.includes(q)); put(b); let m; if (th) { const g = [.1, .2, .25][j - 1]; m = all(Y(S * g * .6), Z(-S * g * .5)); } else { const cu = (.30 + live + .04 * k) * (1 - .55 * open) * [.75, 1.05, .8][j - 1]; m = Z(-S * cu); } const cc = th ? (j === 1 ? ease(clamp(cl * 1.18 - .09)) : ease(clamp(cl * 2.2 - .06))) : ease(clamp(cl * 1.35 - .1 * k)), pre = ease(clamp(r * 2.2 - .1)); if (th && pre > 0) m = slerp(m, j === 1 ? mul(Z(-S * .13), G) : slerp([1, 0, 0, 0, 1, 0, 0, 0, 1], G, .12), pre); D[b] = mul(D[par[b]], cc > 0 ? slerp(m, G, cc) : m); }
    });
    /* arms too short: the body follows a little */ this.shift[0] = clamp(this.shift[0] + (cnt ? need[0] * 6 * dt - this.shift[0] * .25 * dt : -this.shift[0] * K(4)), -.10, .16); this.shift[1] = clamp(this.shift[1] + (cnt ? need[1] * 6 * dt - this.shift[1] * .25 * dt : -this.shift[1] * K(4)), -.1, .1);
    F.forEach((f, i) => { const l = this.legs[i]; put(l.up); const y = ly + wrap(f.yaw - ly) * .55 + (.22 * this.low + .05) * l.side; this.leg(l, p[l.up], f.A, all(Y(f.yaw), X(f.pitch)), [Math.cos(y), 0, -Math.sin(y)]); put(l.toe); D[l.toe] = all(Y(f.yaw), X(f.toe)); });
  }
  /* 3 x 4 matrices from the figure as it was modelled to the picture, in mm */
  write() { const o = this.bones; for (let i = 0; i < this.nb; i++) { const m = mul(this.D[i], this.A[i]), r = this.bind[i], p = this.p[i], k = i * 12; for (let j = 0; j < 3; j++) { const a = j * 3; o[k + j * 4] = m[a] * 1000; o[k + j * 4 + 1] = m[a + 1] * 1000; o[k + j * 4 + 2] = m[a + 2] * 1000; o[k + j * 4 + 3] = (p[j] - m[a] * r[0] - m[a + 1] * r[1] - m[a + 2] * r[2]) * 1000; } } }
}
IAD.Operator = Operator;
})();
