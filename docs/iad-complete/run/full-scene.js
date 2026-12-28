/* Collects the parts of the full 3D model by the link they sit on. The cables are cut where they pass a joint inside its hollow shaft.
   Only bake.js uses it, on a computer; the page run.html loads the light result (iad-run.bin). MIT License. */
(() => {
'use strict';
const S = window.STModel, { Mesh, ID, move, on, rot, size, circ, rr, mat, PI, TAU } = S.kit, IAD = S.IAD, { CONFIG: C, D, M, K, PLACE } = IAD;
const X2 = C.arm1.forward, X3 = X2 + C.arm2.length, RAD = PI / 180;
/* one buffer: 20 bytes for a corner = place, direction + roughness, color + metal. Large triangles first: they alone make the shadow */
const pack = L => {
  let n = 0; for (const [v] of L) n += v.length / 11; const wire = new Uint8Array(n), b = new ArrayBuffer(n * 20), f = new Float32Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b); let o = 0, big = 0;
  for (const pass of [1, 0]) { for (const [v, m, w = 0] of L) for (let i = 0; i < v.length; i += 33) {
    const P = [0, 11, 22].map(j => { const x = v[i + j], y = v[i + j + 1], z = v[i + j + 2]; return m ? [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]] : [x, y, z]; });
    const e = (a, c) => (a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2 + (a[2] - c[2]) ** 2, l = Math.max(e(P[0], P[1]), e(P[1], P[2]), e(P[2], P[0])); if ((l > 900) !== !!pass) continue;
    for (let j = 0; j < 3; j++) { const q = i + j * 11, a = v[q + 3], c = v[q + 4], d = v[q + 5]; f.set(P[j], o * 5); const N = m ? [m[0] * a + m[4] * c + m[8] * d, m[1] * a + m[5] * c + m[9] * d, m[2] * a + m[6] * c + m[10] * d] : [a, c, d]; for (let k = 0; k < 3; k++) i8[o * 20 + 12 + k] = N[k] * 127; i8[o * 20 + 15] = v[q + 10] * 127; for (let k = 0; k < 3; k++) u8[o * 20 + 16 + k] = v[q + 6 + k] * 255; u8[o * 20 + 19] = v[q + 9] * 255; wire[o] = w; o++; }
  } if (pass) big = o; } return { data: b, n, big, wire };
};
/* parts that are wires get a number, 1 and up: a tap on the picture finds it again */
const WP = [''], num = id => { if (!/^cab_[wx](\d{3}|ec)|^cable_|^air_supply|^tool(Wires|Hoses)|^x40_lid|^cab_door_[lr]$/.test(id || '')) return 0; let i = WP.indexOf(id); if (i < 0) i = WP.push(id) - 1; return i; };
/* printed words: [text, color, font], and for every group rows of [number of the text, height, radius, matrix]; the page paints them */
const wordBook = () => { const S0 = [], at = new Map(), G = {}; return { S: S0, G, add(g, L, m) { for (const d of L || []) { const o = d.o || {}, k = [d.s, d.c, o.f || ''], q = k.join('|'); let i = at.get(q); if (i === undefined) { i = S0.push(k) - 1; at.set(q, i); } const M0 = m ? on(m, d.m) : d.m; (G[g] = G[g] || []).push(i, +d.h.toFixed(2), +(o.round || 0).toFixed(2), ...[0, 1, 2, 4, 5, 6, 8, 9, 10].map(j => +M0[j].toFixed(3)), ...[12, 13, 14].map(j => +M0[j].toFixed(2))); } } }; };
const mesh = f => { const m = new Mesh(); f(m); return m.v; };
/* points that change less than e are left out */
const thin = (P, e) => { const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1; const go = (a, b) => { let d = e, w = -1; const A = P[a], B = P[b], u = B.map((x, i) => x - A[i]), l = Math.hypot(...u) || 1; for (let i = a + 1; i < b; i++) { const q = P[i].map((x, j) => x - A[j]), t = Math.max(0, Math.min(1, (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) / l / l)), r = Math.hypot(...q.map((x, j) => x - u[j] * t)); if (r > d) { d = r; w = i; } } if (w > 0) { keep[w] = 1; go(a, w); go(w, b); } }; go(0, P.length - 1); return P.filter((_, i) => keep[i]); };
/* the link a point of a cable belongs to, in the drawn pose */
const YH = D.hc - D.h2, YC = YH - C.pose.z, linkOf = ([x, y, z]) => {
  const r1 = Math.hypot(x, z), r2 = Math.hypot(x - X2, z), r3 = Math.hypot(x - X3, z);
  if ((x > X3 - 150 && y < D.mastTop + D.hc + 5) || (r3 < 34 && y < 2650)) return 'mast'; if ((r1 < 700 && y < 2600) || y < 1300) return 'column';
  if (r2 < 34) return y > 2500 ? 'arm2' : 'arm1'; return x > X2 - 5 && y > 2500 ? 'arm2' : 'arm1';
};
IAD.fullScene = () => {
  IAD.split = 1; IAD.moving = 1; const parts = IAD.system(), W = IAD.wires.W, link = { x40: [], column: [], arm1: [], arm2: [], mast: [], slide: [], chain: [] }, single = {}, c = C.chain;
  const in40 = p => Math.abs(p[0] - 40) < 117 && Math.abs(p[1] - 680) < 167 && p[2] > 205 && p[2] < 424, back = l => l === 'x40' ? back('column') : move(-PLACE[l][12], -PLACE[l][13], -PLACE[l][14]), SPIN = { j1DriverPulley: 1, j2DriverPulley: 1, j3DriverPulley: 1, winchDrum: 1, tool_jaw_a: 1, tool_jaw_b: 1, tool_finger_a: 1, tool_finger_b: 1 };
  /* limit switches and their cams keep their fine shape; levers and rollers move */ const fine = { column: [], arm1: [], arm2: [], mast: [], slide: [] }, sw = {};
  const book = wordBook(), book2 = wordBook(), lid = [];
  for (const p of parts) {
    if (p.off || p.thin || /^(cable_|rope_(drum|lead|mast)|tool_box)/.test(p.id)) continue; const l = p.link, m = on(back(l), p.base || ID()), v = p.mesh.v;
    { const q = /^(lim.+)_(lever|roller)$/.exec(p.id); if (q) { sw[q[2]] = sw[q[2]] || pack([[v]]); if (q[2] === 'lever') (sw.at = sw.at || {})[q[1]] = { link: l, base: m }; continue; } if (/^lim(J|Z)|^j1Lug$/.test(p.id)) { fine[l].push([v, m]); continue; } }
    if (!SPIN[p.id]) book.add(p.id === 'x40_lid' ? 'lid' : l, p.mesh.d, m); if (p.id === 'x40_lid') { lid.push([v, m, num(p.id)]); continue; }
    if (SPIN[p.id]) { single[p.id] = { link: l, base: m, ...pack([[v]]) }; continue; }
    if (p.id === 'harness') { const cut = {}; for (let i = 0; i < v.length; i += 33) { const x = v[i], y = v[i + 1], z = v[i + 2], j = Math.hypot(x - X3, z) < 200 ? 'arm2' : Math.hypot(x - X2, z) < 200 || x < -600 ? 'arm1' : 'column'; (cut[j] = cut[j] || []).push(...v.slice(i, i + 33)); } for (const j in cut) link[j].push([cut[j], back(j)]); continue; }
    link[/^x40_/.test(p.id) ? 'x40' : l].push([v, m, num(p.id)]);
  }
  /* cables */
  const inside = {}, way = {}; for (const [i, [, k, r]] of Object.entries(IAD.CABLES)) {
    const P = W[i].filter(Boolean); let at = P.map(p => in40(p) ? 'x40' : linkOf(p)); const lane = c.lanes[i];
    if (lane !== undefined) { const X = X3 + c.x + lane, a = P.findIndex(p => Math.abs(p[0] - X) < 6 && Math.abs(p[2] - c.zm) < 5 && p[1] < YC + c.arm + 14), b = P.findIndex((p, j) => j > a && Math.abs(p[2] - c.zf) < 5 && p[1] > YH + c.fix - 14); at = at.map((q, j) => j <= a ? 'slide' : j < b ? '' : q); inside[i] = [lane, r, M[k]]; }
    way[i] = [];
    /* number of the wire, printed on white sleeves */ { const q = new Mesh(); K.marks(q, W[i].filter(Boolean), r, IAD.codeOf(i)); const n = q.d.length / 3, len = q.v.length / n; for (let j = 0; j < n; j++) { const D0 = q.d.slice(j * 3, j * 3 + 3), l = linkOf(D0[0].m.slice(12, 15)); if (inside[i] && l === 'mast') continue; link[l].push([q.v.slice(j * len, j * len + len), back(l), num('cable_' + i)]); book.add(l, D0, back(l)); } }
    for (let a = 0; a < P.length;) { let b = a; while (b + 1 < P.length && at[b + 1] === at[a]) b++; const L = P.slice(a, Math.min(P.length, b + 2)); /* the way of the cable, for the line over the picture: points of the link, or the lane in the chain */ if (at[a]) { const B0 = back(at[a]); way[i].push([at[a] === 'x40' ? 'column' : at[a], thin(L, 2.5).flatMap(p => [0, 1, 2].map(k => +(p[k] + B0[12 + k]).toFixed(1)))]); } else way[i].push(['chain', lane]); if (at[a] && L.length > 1) link[at[a]].push([mesh(m => K.skin(m, thin(L, at[a] === 'x40' ? .12 : r > 5 ? 1.2 : .8), r, k === 'pe' ? M.green : M[k], at[a] === 'x40' ? 14 : r > 5 ? 9 : 7)), back(at[a]), num('cable_' + i)]); a = b + 1; }
  }
  /* cable chain: one link with its pieces of the four lines; b = lowest point of the loop, its length stays the same */
  const F = c.fix, la = PI * c.r, tot = C.limits.z[1] - c.arm + 30 + la, n = Math.round(tot / c.pitch), one = pack([[mesh(m => IAD.chainLink(m))], ...Object.entries(inside).map(([i, [a, r, k]]) => [mesh(m => K.cyl(m, r, c.pitch + 5, k, a, 0, 0, 'y', 8)), null, num('cable_' + i)])]);
  /* rope on the drum: a helix that turns with it; only the part that is wound up is drawn */
  const g = C.winch.groove, Rc = D.drumR + D.rr, z0 = -C.winch.drumL / 2 + 9, U = 24, most = Math.ceil((C.winch.deadTurns + (C.limits.z[1] - 200) / (TAU * Rc)) * U), seg = 5, hv = [];
  { const at = (i, a) => { const f = -i / U * TAU, x = Math.cos(a), y = Math.sin(a), R = Rc + D.rr * x; return [[R * Math.cos(f), R * Math.sin(f), z0 + i / U * g + D.rr * y], [x * Math.cos(f), x * Math.sin(f), y]]; }; for (let i = 0; i < most; i++) for (let j = 0; j < seg; j++) { const A = j / seg * TAU, B = (j + 1) / seg * TAU, q = [at(i, A), at(i + 1, A), at(i + 1, B), at(i, B)]; for (const e of [0, 1, 2, 0, 2, 3]) hv.push(...q[e][0], ...q[e][1], ...M.rope); } }
  const helix = (() => { const n = hv.length / 11, b = new ArrayBuffer(n * 20), f = new Float32Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b); for (let i = 0; i < n; i++) { const v = i * 11; f.set(hv.slice(v, v + 3), i * 5); for (let k = 0; k < 3; k++) { i8[i * 20 + 12 + k] = hv[v + 3 + k] * 127; u8[i * 20 + 16 + k] = hv[v + 6 + k] * 255; } i8[i * 20 + 15] = hv[v + 10] * 127; u8[i * 20 + 19] = hv[v + 9] * 255; } return { data: b, n, big: 0 }; })();
  const stick = pack([[mesh(m => m.turn([[D.rr, 0], [D.rr, 1]], M.rope, 10))]]);
  /* cabinet from outside, compressor and air parts; the doors with all that sits on them; what is inside goes to a file of its own */
  const cab = IAD.cabinet().filter(p => !p.off && !p.thin && !/^air_cable|^cab_lids/.test(p.id)), item = p => [p.mesh.v, p.base, num(p.id)], onDoor = p => /^cab_(door_[lr]$|labels|filter|q0|s2|fan)/.test(p.id), out = p => /^(cab_body|cab_hinges|air_)/.test(p.id);
  const DO = IAD.DOORS, sideOf = {}; for (const w of IAD.WIRES) if (DO.side(w)) sideOf[w[0]] = DO.side(w); const isWire = p => /^cab_[wx](\d{3}|ec)/.test(p.id), sway = p => isWire(p) ? sideOf[p.id.slice(5, 8)] || 0 : /^cab_door(hose|clamp)/.test(p.id) ? -1 : 0;
  const right = p => /^cab_(door_r|filter)/.test(p.id), doors = cab.filter(p => onDoor(p)), room = cab.filter(out).map(item), inner = cab.filter(p => !out(p) && !doors.includes(p) && p.id !== 'cab_door_lugs');
  for (const p of cab) (out(p) ? book : doors.includes(p) ? book : book2).add(out(p) ? 'room' : doors.includes(p) ? right(p) ? 'doorR' : 'doorL' : 'cabin', sway(p) ? [] : p.mesh.d, p.base);
  /* wires to the doors: the piece at the plate stands still, the piece on the door turns with it, the piece between is made for four angles */
  const still = [], ride = { '-1': [], 1: [] }, hose = [[], [], [], []]; { const lug = cab.find(p => p.id === 'cab_door_lugs'); if (lug) for (const s of [-1, 1]) { const v = []; for (let i = 0; i < lug.mesh.v.length; i += 33) if ((lug.mesh.v[i] < 0) === (s < 0)) v.push(...lug.mesh.v.slice(i, i + 33)); ride[s].push([v, lug.base, 0]); } }
  for (const p of inner.filter(sway)) { const s = sway(p), n = num(p.id), v = p.mesh.v, base = p.base || ID(), A = [], Z = [], H = [[], [], [], []]; for (let i = 0; i < v.length; i += 33) { const q = [0, 11, 22].map(j => S.kit.pt(base, [v[i + j], v[i + j + 1], v[i + j + 2]]).slice(0, 3)), u = p.id === 'cab_doorclamp' ? Array(3).fill(S.kit.pt(base, [v[i], v[i + 1], v[i + 2]])[2] < C.cabinet.at[1] ? 0 : 1) : q.map(DO.part), t = v.slice(i, i + 33); if (Math.max(...u) < 1e-3) A.push(...t); else if (Math.min(...u) > .999) Z.push(...t); else H.forEach((o, k) => { for (let j = 0; j < 3; j++) { const T = DO.turn(s, DO.most * (k + 1) / 4 * u[j]), x = DO.bend(q[j], s, DO.most * (k + 1) / 4), w = v.slice(i + j * 11, i + j * 11 + 11), R = on(T, base), d = [0, 1, 2].map(c => R[c] * w[3] + R[4 + c] * w[4] + R[8 + c] * w[5]); o.push(x[0], x[1], x[2], ...d, ...w.slice(6)); } }); } still.push([A, base, n]); ride[s].push([Z, base, n]); H.forEach((o, k) => hose[k].push([o, null, n])); }
  const doorL = pack(doors.filter(p => !right(p)).map(item)), doorR = pack(doors.filter(right).map(item)), cabin = { cabin: pack(inner.filter(p => !isWire(p) && !sway(p)).map(item)), cabwire: pack([...inner.filter(p => isWire(p) && !sway(p)).map(item), ...still]), rideL: pack(ride[-1]), rideR: pack(ride[1]), ...Object.fromEntries(hose.map((L, k) => ['hose' + k, pack(L)])) };
  /* the way of every connection from START to END: the piece in the cabinet (place in the room) and the cable, 1 = the cable is run backwards */
  const W0 = Object.fromEntries(Object.keys(IAD.CABLES).map(i => [i, W[i].filter(Boolean)])), [CX, CZ] = C.cabinet.at, PL = on(move(CX, 0, CZ), move(0, 152, -168.5)), far = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  const field = c => { const P = W0[c]; if (!P) return null; const n = P.length - 1, off = p => Math.max(Math.abs(p[0] - CX) - 640, Math.abs(p[2] - CZ) - 300), m = /^ec([1-5])$/.exec(c), end = q => q.back ? q.P[0] : q.P[q.P.length - 1]; let turn = off(P[0]) > off(P[n]); if (m) { const e = end(field('ec' + (m[1] - 1))); turn = far(P[0], e) > far(P[n], e); } if (c === 'ft') { const e = end(field('ec4')); turn = far(P[0], e) < far(P[n], e); } return { P, back: turn }; };
  const wires = {}; for (const w of [...IAD.WIRES, ['A1', , , , , 'a1'], ['A2', , , , , 'a2']]) { const q = IAD.WAYS.find(x => x.id === w[0]), f = w[5] && field(w[5]), o = []; if (q) o.push(['room', thin(q.L.map(p => S.kit.pt(PL, p).slice(0, 3)), 1).flat().map(x => +x.toFixed(1))]); if (f) { const A = f.back ? f.P[f.P.length - 1] : f.P[0], c = ['cable', w[5], f.back ? 1 : 0]; if (q) { const L = q.L.map(p => S.kit.pt(PL, p).slice(0, 3)); if (far(L[L.length - 1], A) < far(L[0], A)) o.push(c); else o.unshift(['cable', w[5], f.back ? 0 : 1]); } else o.push(c); } wires[w[0]] = o; }
  /* pallet with the boxes, table: the sizes of simulator/iad.h */
  const wood = mat('#b98a55', 0, .8), wood2 = mat('#a27546', 0, .85), top = mat('#8d99a3', .3, .5), leg = mat('#39434b', .3, .5);
  room.push([mesh(m => { for (let i = 0; i < 6; i++) K.box(m, 660, 22, 92, wood, 0, 139, -284 + i * 113.6); for (const x of [-290, 0, 290]) { K.box(m, 100, 22, 660, wood2, x, 11, 0); for (const z of [-280, 0, 280]) K.box(m, 98, 106, 98, wood2, x, 75, z); } }), move(2300, 0, -1250)],
    [mesh(m => { K.box(m, 660, 40, 660, top, 0, 680, 0); for (const x of [-290, 290]) for (const z of [-290, 290]) K.box(m, 60, 660, 60, leg, x, 330, z); for (const z of [-290, 290]) K.box(m, 520, 40, 30, leg, 0, 200, z); }), move(1500, 0, 2300)]);
  /* lift platform for the operator, 1 mm high here */ const step = pack([[mesh(m => { for (const x of [-330, 330]) for (const z of [-260, 260]) K.box(m, 50, 1, 50, leg, x, .5, z); K.box(m, 700, 1, 30, top, 0, .5, 262); K.box(m, 700, 1, 30, top, 0, .5, -262); })]]), plate = pack([[mesh(m => { K.box(m, 780, 30, 640, mat('#e3b012', .1, .5), 0, -15, 0); K.box(m, 740, 4, 600, leg, 0, 0, 0); })]]);
  const box = k => pack([[mesh(m => { K.box(m, 119, 100, 119, mat(k, 0, .75), 0, 50, 0); K.box(m, 119.6, 101, 26, mat('#d9c08f', 0, .5), 0, 50, 0); K.box(m, 60, 40, 119.8, mat('#f3f1ea', 0, .7), 0, 52, 0); })]]);
  const boxes = [box('#c79a62'), box('#5f9f6d'), box('#c25a4a')];
  /* what is drawn for one pose: list of [buffer, matrix, corners] */
  const B = Object.fromEntries(Object.entries(link).filter(([, L]) => L.length).map(([k, L]) => [k, pack(L)])); B.room = pack(room);
  for (const k in fine) if (fine[k].length) B['sw_' + k] = pack(fine[k]);
  B.doorL = doorL; B.doorR = doorR; B.lid = pack(lid); return { book, book2,  WP, wires, way, cabin, B, step, top: plate, parts, sw, single, helix, stick, one, boxes, links: n, U, seg, most };
};
})();
