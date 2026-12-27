/* IAD that moves: the parts of the 3D model, sorted by the link they sit on, and the place of every link for the joints J1, J2, J3 and the height of the slide.
   Rope, drum, cable chain and jaws move too; the cables are cut where they pass a joint inside its hollow shaft. Load it after the other IAD files. MIT License. */
(() => {
'use strict';
const S = window.STModel, { Mesh, ID, move, on, rot, size, circ, rr, mat, PI, TAU } = S.kit, IAD = S.IAD, { CONFIG: C, D, M, K, PLACE } = IAD;
const X2 = C.arm1.forward, X3 = X2 + C.arm2.length, RAD = PI / 180;
/* one buffer: 20 bytes for a corner = place, direction + roughness, color + metal. Large triangles first: they alone make the shadow */
const pack = L => {
  let n = 0; for (const [v] of L) n += v.length / 11; const b = new ArrayBuffer(n * 20), f = new Float32Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b); let o = 0, big = 0;
  for (const pass of [1, 0]) { for (const [v, m] of L) for (let i = 0; i < v.length; i += 33) {
    const P = [0, 11, 22].map(j => { const x = v[i + j], y = v[i + j + 1], z = v[i + j + 2]; return m ? [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]] : [x, y, z]; });
    const e = (a, c) => (a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2 + (a[2] - c[2]) ** 2, l = Math.max(e(P[0], P[1]), e(P[1], P[2]), e(P[2], P[0])); if ((l > 900) !== !!pass) continue;
    for (let j = 0; j < 3; j++) { const q = i + j * 11, a = v[q + 3], c = v[q + 4], d = v[q + 5]; f.set(P[j], o * 5); const N = m ? [m[0] * a + m[4] * c + m[8] * d, m[1] * a + m[5] * c + m[9] * d, m[2] * a + m[6] * c + m[10] * d] : [a, c, d]; for (let k = 0; k < 3; k++) i8[o * 20 + 12 + k] = N[k] * 127; i8[o * 20 + 15] = v[q + 10] * 127; for (let k = 0; k < 3; k++) u8[o * 20 + 16 + k] = v[q + 6 + k] * 255; u8[o * 20 + 19] = v[q + 9] * 255; o++; }
  } if (pass) big = o; } return { data: b, n, big };
};
const mesh = f => { const m = new Mesh(); f(m); return m.v; };
/* points that change less than e are left out */
const thin = (P, e) => { const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1; const go = (a, b) => { let d = e, w = -1; const A = P[a], B = P[b], u = B.map((x, i) => x - A[i]), l = Math.hypot(...u) || 1; for (let i = a + 1; i < b; i++) { const q = P[i].map((x, j) => x - A[j]), t = Math.max(0, Math.min(1, (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) / l / l)), r = Math.hypot(...q.map((x, j) => x - u[j] * t)); if (r > d) { d = r; w = i; } } if (w > 0) { keep[w] = 1; go(a, w); go(w, b); } }; go(0, P.length - 1); return P.filter((_, i) => keep[i]); };
/* the link a point of a cable belongs to, in the drawn pose */
const YH = D.hc - D.h2, YC = YH - C.pose.z, linkOf = ([x, y, z]) => {
  const r1 = Math.hypot(x, z), r2 = Math.hypot(x - X2, z), r3 = Math.hypot(x - X3, z);
  if ((x > X3 - 150 && y < D.mastTop + D.hc + 5) || (r3 < 34 && y < 2650)) return 'mast'; if ((r1 < 700 && y < 2600) || y < 1300) return 'column';
  if (r2 < 34) return y > 2500 ? 'arm2' : 'arm1'; return x > X2 - 5 && y > 2500 ? 'arm2' : 'arm1';
};
IAD.scene = () => {
  IAD.split = 1; IAD.moving = 1; const parts = IAD.system(), W = IAD.wires.W, link = { column: [], arm1: [], arm2: [], mast: [], slide: [], chain: [] }, single = {}, c = C.chain;
  const back = l => move(-PLACE[l][12], -PLACE[l][13], -PLACE[l][14]), SPIN = { j1DriverPulley: 1, j2DriverPulley: 1, j3DriverPulley: 1, winchDrum: 1, tool_jaw_a: 1, tool_jaw_b: 1, tool_finger_a: 1, tool_finger_b: 1 };
  for (const p of parts) {
    if (p.off || p.thin || /^(cable_|rope_(drum|lead|mast)|tool_box)/.test(p.id)) continue; const l = p.link, m = on(back(l), p.base || ID()), v = p.mesh.v;
    if (SPIN[p.id]) { single[p.id] = { link: l, base: m, ...pack([[v]]) }; continue; }
    if (p.id === 'harness') { const cut = {}; for (let i = 0; i < v.length; i += 33) { const x = v[i], y = v[i + 1], z = v[i + 2], j = Math.hypot(x - X3, z) < 200 ? 'arm2' : Math.hypot(x - X2, z) < 200 || x < -600 ? 'arm1' : 'column'; (cut[j] = cut[j] || []).push(...v.slice(i, i + 33)); } for (const j in cut) link[j].push([cut[j], back(j)]); continue; }
    link[l].push([v, m]);
  }
  /* cables */
  const inside = {}; for (const [i, [, k, r]] of Object.entries(IAD.CABLES)) {
    const P = W[i].filter(Boolean); let at = P.map(linkOf); const lane = c.lanes[i];
    if (lane !== undefined) { const X = X3 + c.x + lane, a = P.findIndex(p => Math.abs(p[0] - X) < 6 && Math.abs(p[2] - c.zm) < 5 && p[1] < YC + c.arm + 14), b = P.findIndex((p, j) => j > a && Math.abs(p[2] - c.zf) < 5 && p[1] > YH + c.fix - 14); at = at.map((q, j) => j <= a ? 'slide' : j < b ? '' : q); inside[i] = [lane, r, M[k]]; }
    for (let a = 0; a < P.length;) { let b = a; while (b + 1 < P.length && at[b + 1] === at[a]) b++; const L = P.slice(a, Math.min(P.length, b + 2)); if (at[a] && L.length > 1) link[at[a]].push([mesh(m => K.skin(m, thin(L, r > 5 ? 1.2 : .8), r, k === 'pe' ? M.green : M[k], r > 5 ? 9 : 7)), back(at[a])]); a = b + 1; }
  }
  /* cable chain: one link with its pieces of the four lines; b = lowest point of the loop, its length stays the same */
  const F = c.fix, la = PI * c.r, zc = (c.zm + c.zf) / 2, tot = C.limits.z[1] - c.arm + 30 + la, n = Math.round(tot / c.pitch), one = pack([[mesh(m => { IAD.chainLink(m); for (const [a, r, k] of Object.values(inside)) K.cyl(m, r, c.pitch + 5, k, a, 0, 0, 'y', 8); })]]);
  const chain = z => { const Z = z - D.hc + D.h2 + c.arm, b = (F + Z - (F + C.limits.z[1] - c.arm + 30)) / 2, l1 = Z - b, o = []; for (let i = 0; i < n; i++) { const q = (i + .5) * tot / n, [y, zz, a] = q < l1 ? [-D.h2 + Z - q, c.zm, 0] : q < l1 + la ? [-D.h2 + b - c.r * Math.sin((q - l1) / c.r), zc + c.r * Math.cos((q - l1) / c.r), (q - l1) / c.r] : [-D.h2 + b + q - l1 - la, c.zf, PI]; o.push(on(move(c.x, y, zz), rot(0, a))); } return o; };
  /* rope on the drum: a helix that turns with it; only the part that is wound up is drawn */
  const g = C.winch.groove, Rc = D.drumR + D.rr, z0 = -C.winch.drumL / 2 + 9, U = 40, most = Math.ceil((C.winch.deadTurns + (C.limits.z[1] - 200) / (TAU * Rc)) * U), seg = 6, hv = [];
  { const at = (i, a) => { const f = -i / U * TAU, x = Math.cos(a), y = Math.sin(a), R = Rc + D.rr * x; return [[R * Math.cos(f), R * Math.sin(f), z0 + i / U * g + D.rr * y], [x * Math.cos(f), x * Math.sin(f), y]]; }; for (let i = 0; i < most; i++) for (let j = 0; j < seg; j++) { const A = j / seg * TAU, B = (j + 1) / seg * TAU, q = [at(i, A), at(i + 1, A), at(i + 1, B), at(i, B)]; for (const e of [0, 1, 2, 0, 2, 3]) hv.push(...q[e][0], ...q[e][1], ...M.rope); } }
  const wound = z => C.winch.deadTurns + (C.limits.z[1] - (D.hc - D.h2 - z)) / (TAU * Rc), helix = (() => { const n = hv.length / 11, b = new ArrayBuffer(n * 20), f = new Float32Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b); for (let i = 0; i < n; i++) { const v = i * 11; f.set(hv.slice(v, v + 3), i * 5); for (let k = 0; k < 3; k++) { i8[i * 20 + 12 + k] = hv[v + 3 + k] * 127; u8[i * 20 + 16 + k] = hv[v + 6 + k] * 255; } i8[i * 20 + 15] = hv[v + 10] * 127; u8[i * 20 + 19] = hv[v + 9] * 255; } return { data: b, n, big: 0 }; })();
  const stick = pack([[mesh(m => m.turn([[D.rr, 0], [D.rr, 1]], M.rope, 10))]]), between = (a, b) => { const d = b.map((x, i) => x - a[i]), l = Math.hypot(...d), w = d.map(x => x / l), s = Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0], u = [s[1] * w[2] - s[2] * w[1], s[2] * w[0] - s[0] * w[2], s[0] * w[1] - s[1] * w[0]], q = Math.hypot(...u), e = u.map(x => x / q), v = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]]; return new Float32Array([...e, 0, ...v, 0, ...d, 0, ...a, 1]); };
  /* cabinet closed, compressor and air parts; the inside of the cabinet is on the other page */
  const room = IAD.cabinet().filter(p => !p.off && !p.thin && /^(cab_(body|door_|fan|filter|q0|s2|labels|hinges)|air_)/.test(p.id) && !/_term$|^cab_door(hose|clamp)|^air_cable/.test(p.id)).map(p => [p.mesh.v, p.base]);
  /* pallet with the boxes, table: the sizes of simulator/iad.h */
  const wood = mat('#b98a55', 0, .8), wood2 = mat('#a27546', 0, .85), top = mat('#8d99a3', .3, .5), leg = mat('#39434b', .3, .5);
  room.push([mesh(m => { for (let i = 0; i < 6; i++) K.box(m, 660, 22, 92, wood, 0, 139, -284 + i * 113.6); for (const x of [-290, 0, 290]) { K.box(m, 100, 22, 660, wood2, x, 11, 0); for (const z of [-280, 0, 280]) K.box(m, 98, 106, 98, wood2, x, 75, z); } }), move(2300, 0, -1250)],
    [mesh(m => { K.box(m, 660, 40, 660, top, 0, 680, 0); for (const x of [-290, 290]) for (const z of [-290, 290]) K.box(m, 60, 660, 60, leg, x, 330, z); for (const z of [-290, 290]) K.box(m, 520, 40, 30, leg, 0, 200, z); }), move(1500, 0, 2300)]);
  const box = k => pack([[mesh(m => { K.box(m, 119, 100, 119, mat(k, 0, .75), 0, 50, 0); K.box(m, 119.6, 101, 26, mat('#d9c08f', 0, .5), 0, 50, 0); K.box(m, 60, 40, 119.8, mat('#f3f1ea', 0, .7), 0, 52, 0); })]]);
  const boxes = [box('#c79a62'), box('#5f9f6d'), box('#c25a4a')];
  /* what is drawn for one pose: list of [buffer, matrix, corners] */
  const B = Object.fromEntries(Object.entries(link).filter(([, L]) => L.length).map(([k, L]) => [k, pack(L)])); B.room = pack(room);
  const frames = (q1, q2, q3, z) => { const arm1 = on(move(0, D.hc, 0), rot(1, q1 * RAD)), arm2 = on(arm1, move(X2, 0, 0), rot(1, q2 * RAD)), mast = on(arm2, move(X3 - X2, 0, 0), rot(1, q3 * RAD)); return { column: ID(), arm1, arm2, mast, slide: on(mast, move(D.carrX, z - D.hc, 0)) }; };
  const list = (s, F) => {
    const o = [[B.room, ID()]]; for (const k of ['column', 'arm1', 'arm2', 'mast', 'slide']) o.push([B[k], F[k]]);
    const turns = wound(s.q[3]), da = PI / 2 + turns * TAU, T = C.teeth, dyn = { j1DriverPulley: rot(1, s.q[0] * RAD * T.j1b / T.j1a), j2DriverPulley: rot(1, s.q[1] * RAD * T.j2b / T.j2a), j3DriverPulley: rot(1, s.q[2] * RAD * T.j3b / T.j3a), winchDrum: rot(2, da) }, jaw = move(60 * s.jaw, 0, 0);
    for (const k in single) o.push([single[k], on(F[single[k].link], single[k].base, dyn[k] || jaw)]);
    o.push([helix, on(F.arm1, move(-C.arm1.rear, D.drumY, 0), rot(2, da)), Math.min(helix.n, Math.round(turns * U) * seg * 6)], [stick, on(F.arm1, between([-C.arm1.rear, D.yR, z0 + turns * g], [C.arm1.guideAt, D.yR, 0]))], [stick, on(F.mast, between([0, D.A3y, 0], [0, s.q[3] - D.hc + 236, 0]))]);
    for (const m of chain(s.q[3])) o.push([one, on(F.mast, m)]); s.box.forEach((b, i) => o.push([boxes[i], on(move(b[0], b[2], -b[1]), rot(1, b[3] * RAD))])); return o;
  };
  return { frames, list, triangles: Object.values(B).reduce((a, b) => a + b.n / 3, 0), big: Object.values(B).reduce((a, b) => a + b.big / 3, 0) };
};
IAD.packMesh = v => pack([[v]]);
})();
