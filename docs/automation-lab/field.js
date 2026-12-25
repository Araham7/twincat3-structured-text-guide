/* The field side of the automation lab: eight limit switches CNTD CLS-191, the rope tension sensor ATO-LC-ZL107 with its transmitter ATO-LCTR-DY510, and the pneumatic gripper SCHUNK PHL 50-060-S with valve, on a bench of their own at the left of the Beckhoff panel, wired to its terminals. Load it after the models and before lab.js. MIT License.
   Two terminals more than in the basic panel: a second EL1859 (inputs of the gripper, output of the valve) and a second EL9184 (24 V for the limit switches).
   EL1859 (first): 1 to 8 = LS1 to LS8. EL9184 (second): 1 to 8 = 24 V of LS1 to LS8. EL3072: 3 = +24 V over F4, 11 = 0 V, 13 = 4 to 20 mA, 9 = its ground. EL1859 (second): 1 button, 2 pressure switch, 3 jaws open, 4 jaws closed, 9 = valve. EL9184 (first): 3 to 5 = 24 V (the two magnetic switches share point 5 with a twin ferrule), 11 to 13 = 0 V; its points 1, 9 feed encoder 1, 2, 10 the IFB-EC box, and 6 to 8, 14 to 16 the encoders 2 to 4.
   The places, the lanes and the colors of the wires are chosen here. A picture for learning, not a circuit diagram for building. */
window.STField = (() => {
'use strict';
const K = window.STModel.kit, M = window.STModel.MODELS, { H, HOLE, Mesh, NICK, bk, circ, gland, mat, move, on, pan, rot, tension: T } = K;
const ROW = ['el1918', 'el1859', 'el3072', 'el5102', 'el9184', 'el1859', 'el9184'], BE = -585, BK = [-790, 60, 4], Z0 = 20;
/* the first column of points of each terminal, in numbers of the panel */
const COL = { di: -173.1, ai: -161.1, p24: -125.1, di2: -113.1, p24b: -101.1 }, R2 = -108, RZ = 7.5, PY = [27.15, 19.75, 12.95, 2.05, -4.95, -15.45, -22.45, -29.45], PF = [56.4, 54.4, 54.4, 52.4, 52.4, 50.4, 50.4, 50.4];
/* the stations of the book, without their own panel and board: only the things in the field */
function field(name) { const s = bk.system, b = T.board; bk.system = () => ({ parts: [], wires: [] }); T.board = () => []; try { return M[name]().parts; } finally { bk.system = s; T.board = b; } }
const LSX = i => -1934 + i * 92, LSY = 160, GD = [-1774, 300, 10], SX = -1945, SY = -472, SZ = 70, DX = -2062, DY = -72, FX = -1990;
const DARK = mat('#26292c', 0, .5), BOARD = mat('#dfe3e4', .1, .6), ST = mat('#8d9599', .6, .4), WOOD = mat('#b9a586', 0, .6), RB = mat('#33383b', 0, .7), LEDGE = mat('#c9cecf', .5, .5), SHEATH = mat('#3b3e43', 0, .6), SLEEVE = mat('#e8e9e6', 0, .45), RAIL = mat('#aeb4b8', .8, .35);
const ARROW = mat('#e0341f', 0, .42), HOSEB = mat('#2f6fb8', 0, .4);
const COLOR = { br: mat('#7a4a26', 0, .42), sig: mat('#15161a', 0, .4), v0: mat('#2b5fb0', 0, .42), out: mat('#e07b1c', 0, .42), v24: mat('#c8201c', 0, .42), ma: mat('#e8821e', 0, .42), gnd: mat('#8a9096', 0, .45), white: mat('#f2f2ee', 0, .45), green: mat('#1f9d4d', 0, .42), red: mat('#d42a22', 0, .42), black: mat('#17181a', 0, .4) };
/* a generator: it stops between the groups, so that the page can show what is ready */
function* make(add) {
  let m = new Mesh();
  const g = (p, k, base) => add({ ...p, k, base: p.base ? on(base, p.base) : base }), box = (x0, x1, y0, y1, z0, z1, k, b = 0) => m.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, k, b), skin = (L, r, k, seg = 14) => { const q = new Mesh(); bk.skin(q, L, r, k, seg); add({ mesh: q, id: 'w_x', k: 'field' }); };
  /* bench and board */
  box(-2325, -1234, BE - 22, BE, -30, 420, WOOD, 2); for (const x of [-2280, -1262]) box(x - 15, x + 15, BE, 352, -32, -1, ST, 1); box(-2280, -1262, BE, BE + 10, -30, 60, ST, 1); box(-2318, -1236, -345, 352, -1, 3, BOARD, .5);
  const plate = (t, x, y, w, h = 13) => { m.box(x, y, 4, w, h + 9, 2, mat('#f3f4f2', 0, .5), .3); m.text(t, x, y, 5.1, h, '#202428'); };
  plate('LIMIT SWITCHES', -1612, 334, 190); plate('TENSION SENSOR', -2082, 6, 150, 11); plate('PNEUMATIC GRIPPER', -1510, -58, 190, 11);
  add({ mesh: m, k: 'field' }); m = new Mesh();
  /* limit switches with their glands */
  const LD = move(LSX(0) + 330, LSY + 720, 10); field('cntd_limit_station').filter(p => /^(ls\d\.|strip\d)/.test(p.id || '')).forEach(p => g({ ...p, off: p.off || /link_/.test(p.id) }, 'ls', LD));
  yield;
  /* gripper with its air parts; the handle and the force sensor stay away, because the force sensor of the lab stands on the other bench */
  field('schunk_gripper_station').filter(p => /^(frame|jaw_|finger_|phl$|box$|air$|hand$|needle$|lamp_|btn$|more$|w_H[RAB]$)/.test(p.id || '')).forEach(p => g({ ...p, id: p.id, off: p.id === 'box' ? false : /^lamp_/.test(p.id) ? !/_(ps|y1|b1)$/.test(p.id) : p.off, thin: p.id === 'box' ? 0 : p.thin }, 'grip', on(move(...GD), p.id === 'needle' ? on(p.base, rot(2, -162 * K.PI / 180), K.ID()) : K.ID())));
  { const x = 290 + 96 + GD[0], y = -500 + GD[1]; m.box(x, y - 34.5, 110 + GD[2], 16, 111, 16, ST, 1); m.box(x, y - 88, 110 + GD[2], 46, 4, 40, ST, .5); }
  yield;
  /* rope tension sensor, hanging in its rope between two stands */
  M.ato_zl107().parts.forEach(p => g(p, 'zl', move(SX, SY, SZ))); add({ mesh: K.zl107Cable(), k: 'zl', base: move(SX, SY, SZ) });
  /* transmitter, fuse F4 on a short rail */
  M.ato_dy510().parts.forEach(p => g(p, 'dy', move(DX, DY, 3))); T.fuse().forEach(q => g(q, 'f4', move(FX - T.FX, DY - T.R1, 3 - T.PZ)));
  box(FX - 15, FX + 15, DY - 13.5, DY + 13.5, 3, 4.4, RAIL); for (const s of [-1, 1]) { box(FX - 15, FX + 15, DY + s * 13 - .5, DY + s * 13 + .5, 3, 10.4, RAIL); box(FX - 15, FX + 15, DY + s * 15.2 - 2.3, DY + s * 15.2 + 2.3, 9.5, 10.5, RAIL); } [-36, 36].forEach(x => pan(m, DX + x, DY, 4.5, 3.4)); m.text('F4', FX, DY - 40, 3.3, 8, '#22262a');
  yield;
  /* ---------- 14 cables: entry in the panel, lane, device ---------- */
  const EN = k => -268 + k * 29, up = k => -1141 - k * 7, lo = k => -348 - k * 7, hi = k => 86 - k * 7.4, G = (x, y, z) => [x + GD[0], y + GD[1], z + GD[2]], W = [];
  for (let k = 0; k < 8; k++) { const n = 8 - k, x = LSX(n - 1); W.push([k, 3.3, [[x, hi(k), Z0], [x, LSY - 40, Z0 + 5], [x, LSY + 8, 25]], 10, [['p24b', n, 'br'], ['di', n, 'sig']]]); }
  const QX = DX + 100; W.push([8, 3.3, [[QX, hi(8), Z0], [QX, DY + 44, Z0]], 12, [['ai', 3, 'v24'], ['ai', 11, 'v0'], ['ai', 13, 'ma'], ['ai', 9, 'gnd']]]);
  const TOP = (x, y) => [G(x, 0, 0)[0], G(0, y, 0)[1], 46];
  W.push([9, 3, [[TOP(-150)[0], hi(9), Z0], [TOP(-150)[0], -128, Z0], [TOP(-150)[0], -132, 46], TOP(-150, -464)], 10, [['p24', 4, 'br'], ['di2', 2, 'sig']]]);
  W.push([10, 3, [[TOP(-118)[0], hi(10), Z0], [TOP(-118)[0], -128, Z0], [TOP(-118)[0], -132, 46], TOP(-118, -476)], 10, [['di2', 9, 'out'], ['p24', 11, 'v0']]]);
  const S = K.gripperStation; [[11, S.B2, 6], [12, S.B1, 4]].forEach(([k, b, dz], i) => { const x = -1790 + i * 14; W.push([k, 1.8, [[x, hi(k), Z0], [x, -104 - i * 4, Z0], [x + 4, -118, 124], [x + 14, -176, 196], [x + 36, -300, 196], G(56 + i * 8, b[1], S.FZ + dz), G(90, b[1], S.FZ), G(b[0] - 12, b[1], S.FZ)], 14, [['p24', 5, 'br', i ? .95 : -.95], ['di2', 4 - i, 'sig'], ['p24', 13 - i, 'v0']]]); });
  { const x = 386 + GD[0]; W.push([13, 3, [[x, hi(13), Z0], [x, -46, Z0], [x, -52, 62], [x, -168, 62], [x, -168, 106]], 9, [['p24', 3, 'br'], ['di2', 1, 'sig']]]); }
  /* a wire that goes up in front takes a lower lane, so that no wire goes through another */
  const rank = new Map(W.flatMap(w => w[4]).sort((a, b) => (a[1] - 1) % 8 - (b[1] - 1) % 8).map((c, i) => [c, i]));
  for (const [k, r, tail, R, cores] of W) {
    const e = EN(k), ex = e + BK[0], C = bk.bend([[ex, -262, Z0 - 2], [ex, lo(k), Z0], [up(k), lo(k), Z0], [up(k), hi(k), Z0], ...tail], R); skin(C, r, SHEATH); gland.gland().forEach(p => g(p, 'gl', on(move(...BK), move(e, -345, -1))));
    cores.forEach((q0, j) => { const [t, p, c, dx = 0] = q0, i = (p - 1) % 8, x = COL[t] + (p > 8 ? 5.2 : 0) + dx, lane = -314 + rank.get(q0) * 2.55, z = RZ + 64 + (7 - i) * 2.4, y = R2 + PY[i], s = e + (j - (cores.length - 1) / 2) * 2.2, f = q => q.map((v, a) => v + BK[a]); skin(bk.bend([[s, -324, 14], [s, lane, 14], [s, lane, 26], [x, lane, 26], [x, lane, z], [x, y, z], [x, y, RZ + PF[i] - 4]], 4).map(f), .95, COLOR[c], 7); skin([[x, y, RZ + PF[i] - 1], [x, y, RZ + PF[i] + 7]].map(f), 1.3, SLEEVE, 10); });
  }
  m.box(BK[0] - 79.5, -343.75 + BK[1], 14 + BK[2], 412, 2.5, 34, LEDGE, .3);
  for (const y of [-210, -40]) { box(-1240, -1134, y - 5, y + 5, Z0 - 6, Z0 - 4, ST); box(-1240, -1134, y - 5, y + 5, Z0 + 4, Z0 + 5.5, ST, .3); }
  yield;
  /* rope tension: two arrows that pull the rope to both sides; view: pull_r, pull_l, they grow with the force */
  for (const s of [1, -1]) { const q = new Mesh(); q.turn([[0, 0], [4.6, 0], [4.6, 70], [13, 70], [0, 100]], ARROW, 32); add({ mesh: q, id: s > 0 ? 'pull_r' : 'pull_l', k: 'field', base: on(move(SX + s * 60, SY + 47, SZ + 13.5), rot(1, s * H)) }); }
  { const q = new Mesh(); q.turn([[0, -9], [9, -9], [9, 9], [0, 9]], ARROW, 32); q.text('F', 0, 0, 9.1, 12, '#ffffff'); add({ mesh: q, k: 'field', base: move(SX + 34, SY + 47, SZ + 13.5) }); add({ mesh: q, k: 'field', base: move(SX - 34, SY + 47, SZ + 13.5) }); }
  /* air compressor on the floor beside the bench, its hose to the hand valve, its mains cable to a switch board of its own */
  { const CB = move(-2700, BE - 22, 150), w = p => p.map((v, i) => v + [-2700, BE - 22, 150][i]); M.air_compressor().parts.forEach(p => g(p, 'comp', CB));
    const o = w(K.compressorOut), h = [-2127, 80 - 300, 46], q = new Mesh(); T.pipe(q, [o, [o[0] + 34, o[1], o[2]], [-2352, -312, 172], [-2312, -300, 118], [-2284, -236, 60], [-2262, h[1], h[2]], [-2200, h[1], h[2]], h], 4, HOSEB, 20); q.in(a => { a.rod(6.4, -6, 14, DARK, 28, .6); }, move(...o), rot(1, H)); T.pipe(q, [[-2057, h[1], h[2]], [-2042, h[1], h[2]]], 4, HOSEB, 18); add({ mesh: q, k: 'field' });
    const S0 = [-2235, 40], DB = move(S0[0] - T.BX, S0[1] - T.BY, 3 - T.WALL); T.board().forEach(p => g({ ...p, off: false }, 'sock', DB)); const pz = 3 + 40.6 + 12, a = w(K.compressorMains), c = new Mesh(); T.pipe(c, [[S0[0] + 17, S0[1] - 34, pz], [S0[0] + 16, S0[1] - 70, pz], [S0[0] - 4, S0[1] - 130, pz - 4], [-2300, -150, 60], [-2370, -250, 90], [-2480, -205, 130], [a[0] - 60, a[1] + 34, a[2]], [a[0] - 22, a[1] + 2, a[2]], a], 4.2, DARK, 18); add({ mesh: c, k: 'field' }); }
  /* the mains cable of the panel goes on through the bench */
  { const x = BK[0] - 309, q = new Mesh(); bk.skin(q, bk.bend([[x, -338, 28], [x, -354, 34], [x, -470, 34], [x, BE + 50, 14], [x, BE - 2, 12]], 26), 4.6, mat('#202124', 0, .5), 14); add({ mesh: q, k: 'field' }); m.in(a => { a.rod(9, 0, 5, DARK, 24, .8); a.rod(7, 5, 14, DARK, 24, 1.4); }, move(x, BE, 12), rot(0, -H)); }
  /* the two terminals that have to be bought: an orange sign above them */
  { const x = BK[0] - 103.7, y = BK[1] + R2 + 61, z = BK[2] + RZ + 50, O = mat('#f07a13', 0, .45); m.box(x, y + 5, z, 23.6, 10, 1.6, O, .3); m.text('ADD-ON', x, y + 5, z + .95, 4.6, '#ffffff'); }
  /* sensor to transmitter: cable around the air plate, four cores and the shield on an earth screw */
  const N = 3.81, z = 8.3, jx = DX - 74; skin(bk.bend([[SX, SY + 62, SZ - 66], [SX, -352, 14], [-2142, -352, 14], [-2142, DY, 14], [jx, DY, 11]], 14), 2.5, SHEATH); { const q = new Mesh(); q.in(a => a.rod(2.75, 0, 9, DARK, 20, .3), move(jx - 5, DY, 11), rot(1, H)); add({ mesh: q, k: 'field' }); }
  ['white', 'green', 'red', 'black'].forEach((c, i) => { const y = DY + 5.715 - i * N; skin(bk.bend([[jx + 2, DY + 1.5 - i, 11], [jx + 14, DY + (y - DY) * 1.7, 13], [DX - 46, y, z], [DX - 34, y, z]], 5), .8, COLOR[c], 8); });
  const ey = DY - 34; m.in(q => { q.turn([[5, 0], [5, .8], [0, .8]], NICK, 28); }, move(jx + 16, ey, 3)); pan(m, jx + 16, ey, 4.6, 3.4); skin(bk.bend([[jx + 2, DY - 2, 12], [jx + 8, DY - 12, 12], [jx + 16, ey + 12, 7], [jx + 16, ey + 3, 4.2]], 5), .55, RAIL, 8);
  /* transmitter side: I, ground, 0 V, and + over the fuse F4 */
  const px = DX + 37, pin = i => DY + 7.62 - i * N, J = DY + 46; [[0, 'ma', 3], [1, 'gnd', 1], [3, 'v0', -1]].forEach(([i, c, d], j) => skin(bk.bend([[px - 3, pin(i), z], [px + 8 + j * 3, pin(i), z], [px + 8 + j * 3, DY + 20 + j * 2, 16], [QX - 14 + j * 2, J + 4, 18], [QX + d * .7, J + 4, Z0]], 5), 1, COLOR[c], 8));
  skin(bk.bend([[px - 3, pin(4), z], [px + 7, pin(4), z], [px + 9, DY - 44, 14], [FX, DY - 50, 24], [FX, DY - 24, 30.5]], 6), 1, COLOR.v24, 8); skin(bk.bend([[FX, DY + 24, 30.5], [FX, DY + 42, 28], [QX - 2, J + 6, Z0]], 6), 1, COLOR.v24, 8);
  /* stands of the rope */
for (const s of [-1, 1]) { const x = SX + s * 164, y = SY + 7.5; m.box(x, (BE + y + 14) / 2, SZ - 14, 16, y + 14 - BE, 16, ST, 1); m.box(x, BE + 3, SZ - 14, 60, 6, 80, ST, .8); m.in(q => { q.rod(4.2, -8, 24, NICK, 24, .5); q.rod(8, 24, 27, NICK, 28, .5); q.rod(8, 3, 6, NICK, 28, .5); }, move(x, y, SZ)); }
  add({ mesh: m, k: 'field' });
}
return { ROW, make, LSX, LSY, GD, SX, SY, SZ, DX, DY };
})();
