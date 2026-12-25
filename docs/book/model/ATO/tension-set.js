/* Rope tension sensor ATO-LC-ZL107 with its transmitter ATO-LCTR-DY510, a 24 V power supply PS2001-2420-1001, a fuse, the analog input EL3072 and a switch board with plug and socket, all wired. Load it after viewer.js, Beckhoff/housing.js, Beckhoff/el3072.js, Beckhoff/ps2001-2420-1001.js, lc-zl107.js and lctr-dy510.js. MIT License.
   Sensor side after the wiring picture of the maker: red E+, black E-, green S+, white S-, and the bare shield wire. Transmitter after its manual, EL3072 after its manual: point 13 = current input of channel 1, point 9 = its ground. The fuse, the plate and the colors of the other wires are chosen here.
   X = along the rope, Y = up, Z = to the front. Every wire is its own part, see window.STModel.kit.tensionWires. Model: 'ato_tension_set' */
(() => {
'use strict';
const { GOLD, RED, at2, BLK, DSCR, PI, TAU, WHT, H, HOLE, Mesh, NICK, RUB, circ, earth, mat, move, on, pan, rot, rr, zl107Cable } = window.STModel.kit, M = window.STModel.MODELS, { hull, plate } = window.STModel.kit.bk;
const SX = -75, SY = 32.5, PZ = -60, RZ = PZ + 7.5, R1 = 190, TX = 165, TY = 70, EX = 150, FX = 236, PS = 255, N = 3.81, WZ = PZ + 5.3, paint = c => mat(c, 0, .45);
const CELL = [['s_minus', 'S-', '#f2f2ee'], ['s_plus', 'S+', '#1f9d4d'], ['e_plus', 'E+', '#d42a22'], ['e_minus', 'E-', '#17181a']], OUT = [['out_i', 'I', '#e8821e'], ['out_gnd', 'P-', '#8a9096']], POW = [['pow_plus', 'P+', '#c8201c'], ['pow_minus', 'P-', '#2a63c4'], ['psu_plus', '+', '#c8201c']], MAINS = [['ac_l', 'L', '#6b3f22'], ['ac_n', 'N', '#4d8fd6'], ['ac_pe', 'PE', '#3f9a3a']];
window.STModel.kit.tensionWires = { cell: CELL, out: OUT, power: POW, mains: MAINS };
const color = Object.fromEntries([...CELL, ...OUT, ...POW, ...MAINS].map(w => [w[0], w[2]])), TAPE = mat('#dfe2e4', 0, .5);
/* turn a tool that points along Z to the direction d and put it at p */
const aim = (p, d) => { const l = Math.hypot(...d), [x, y, z] = d.map(v => v / l); return on(move(...p), rot(1, Math.atan2(x, z)), rot(0, -Math.asin(y))); };
/* tube with closed ends */
const pipe = (m, P, r, k, seg = 16) => { const n = P.length - 1, d = (a, b) => a.map((v, i) => v - b[i]); m.tube(P, r, k, seg); m.in(g => g.patch(circ(r, seg), 0, k), aim(P[0], d(P[0], P[1]))).in(g => g.patch(circ(r, seg), 0, k), aim(P[n], d(P[n], P[n - 1]))); return m; };
/* wire; ends = [place, direction out of the terminal]: a ferrule with a light sleeve sits there */
const wire = (id, r, P, ends = []) => { const m = pipe(new Mesh(), P, r, paint(color[id])); ends.forEach(([p, d]) => m.in(g => g.turn([[r * .9, -.2], [r * 1.3, 0], [r * 1.3, 3.6], [r * 1.18, 4], [r * .9, 4]], TAPE, 20), aim(p, d))); return { mesh: m, id }; };
const put = (name, id, ...at) => M[name]().parts.map(p => ({ ...p, id: p.id && id + p.id, base: on(...at, ...(p.base ? [p.base] : [])) }));
/* Fuse terminal for a glass fuse 5 x 20 with a lever, size after a common one: 6.2 wide, 57.8 high, 73 deep on the rail. Own shape, no maker. Here y = 0 is the middle of the rail and z = 0 the plate.
   Open the lever: view.set('fuse_lever', rot(0, 1.3)) */
function fuse() {
  const b = new Mesh(), l = new Mesh(), W = 6.2, K = mat('#8f979c', 0, .5), K2 = mat('#5f666b', 0, .6), L = mat('#202225', 0, .42), x0 = -W / 2, x1 = W / 2;
  const half = [[36, 28.9], [9.5, 28.9], [8.2, 21.6], [2.4, 21], [2.4, 18.9], [5.2, 16.4], [6.3, 16.4], [6.6, 17.8], [7.6, 17.8]], P = [...half.map(([z, y]) => [z, -y]).reverse(), [41.5, -27.4], [44, -25], [44, -14.6], [50, -14], [50, 14], [44, 14.6], [44, 25], [41.5, 27.4], ...half];
  hull(b, P, x0, x1, K, [7, 10, 12, 14, 17]);
  /* top and bottom: the way in for the wire. Shoulders: the two screws */
  for (const s of [1, -1]) {
    b.in(g => g.slab(rr(W, 26.5, 0), -.01, 0, K, { nobot: 1, holes: [{ p: circ(2.35, 28, 0, s * -4.75), d: 9, w: K2, f: HOLE, c: .35 }] }), move(0, s * 28.9, 22.75), rot(0, -s * H));
    b.in(g => { plate(g, rr(W, 10.4, 0), 0, K, [{ p: circ(2.3, 28), d: 3, w: K2, f: HOLE, c: .25 }]); g.turn([[2.15, -3], [2.15, -1.1], [1.95, -.9], [0, -.9]], NICK, 26); g.box(0, 0, -.9, 3.9, .55, .12, HOLE); }, move(0, s * 19.8, 44));
  }
  /* seat of the fuse with its two springs, seen when the lever is open */
  plate(b, rr(W, 28, 0), 50, K, [{ p: rr(5.5, 22.4, .3, 2), d: 6, w: K2, f: K2 }]);
  for (const s of [1, -1]) for (const x of [-2.62, 2.62]) b.box(x, s * 8.2, 46.8, .24, 4, 4.8, NICK);
  /* lever: all places from its axis at y = -12.4, z = 52 */
  const Q = [[50.15, -13.4], [66, -13.4], [70.2, -11.6], [72.6, -8.2], [73, -6], [73, 8], [72.2, 10.6], [68.5, 11.6], [67.6, 13.4], [50.15, 13.4]].map(([z, y]) => [z - 52, y + 12.4]), wide = 2.95;
  hull(l, Q, -wide, wide, L);
  for (let i = 0; i < 4; i++) l.box(0, 23.1 + .95, 5.4 + i * 2.1, 5.2, .5, .7, L);   // grip for the finger
  l.box(0, 13.4, 21.05, 5, 11, .3, WHT, .08); l.in(g => g.text('F 0.5A', 0, 0, 0, 2.4, '#17191b'), move(0, 13.4, 21.24), rot(2, H));
  /* glass fuse 5 x 20 in the lever */
  l.in(g => { g.rod(2.3, -5.5, 5.5, mat('#cfe0e2', 0, .05), 28, 0); g.rod(2.5, -10, -5, NICK, 28, .25); g.rod(2.5, 5, 10, NICK, 28, .25); for (const a of [0, H, PI, -H]) g.in(q => q.box(2.31, 0, 0, .06, .22, 10, mat('#7d8488', .6, .4)), rot(2, a)); }, move(0, 12.4, -4.6), rot(0, -H));
  for (const s of [1, -1]) l.box(0, 12.4 + s * 3.6, -2.05, 3.4, .8, .7, L);
  return [{ mesh: b, id: 'fuse', base: move(FX, R1, PZ) }, { mesh: l, id: 'fuse_lever', base: move(FX, R1 - 12.4, PZ + 52) }];
}
/* Switch board on the wall with an Indian 3-pin socket 16 A and its plug (type M), because the breaker before the PS2001 must not be smaller than 10 A. Pins: line and neutral 7.06 x 18.6, 25.4 apart, earth 8.71 x 28.6, 28.6 above them; seen from the front line is at the right. Board, switch and body of the plug are own shapes.
   Switch off: view.set('board_switch', rot(0, -.26)). Plug out: view.set('plug_ac', move(0, 0, d)) and the cable with it: view.set('ac_cable', slant(d)) */
const BX = 400, BY = 150, WALL = PZ - 2, SOX = 17, PX = BX + SOX, CX = PS + 24, CZ = RZ + 80, PIN = [['pe', 0, 16.2, 4.36, 28.6], ['n', -12.7, -12.4, 3.53, 18.6], ['l', 12.7, -12.4, 3.53, 18.6]];
const slant = d => { const m = move(0, 0, 0), k = d / (PX - CX); m[2] = k; m[14] = -k * CX; return m; };
window.STModel.kit.tensionPlug = { slant };
function board() {
  const b = new Mesh(), k = new Mesh(), p = new Mesh(), lamp = new Mesh(), W1 = mat('#f1f1ee', 0, .38), W2 = mat('#e4e4e0', 0, .45), W3 = mat('#fafaf8', 0, .3), IN = mat('#b9bab6', 0, .6), DK = mat('#1d1e21', 0, .5), F = 39.6;
  b.slab(rr(112, 88, 5), 0, 32, W2, { b: .8 });
  b.slab(rr(120, 96, 6), 32, 38, W1, { b: 1.6, b0: .4, holes: [{ p: at2(rr(80, 52, 1.5, 3), 0, 0), d: 6, w: IN, f: null }] });
  for (const x of [-50, 50]) b.in(g => { g.turn([[2.6, 0], [2.4, .5], [1.6, .8], [0, .9]], NICK, 26); g.box(0, 0, .86, 3.2, .5, .1, HOLE); }, move(x, 0, 38));
  /* switch: frame, rocker with a red line, neon lamp */
  b.slab(at2(rr(25.4, 51.4, .8, 3), -27, 0), 32, F, W3, { b: .4, nobot: 1, holes: [{ p: at2(rr(19, 34, .6, 2), -27, -5), d: 3, w: IN, f: DK }, { p: at2(rr(9, 4.2, .6, 2), -27, 19), d: 1, w: IN, f: mat('#5a1512', 0, .3) }] });
  k.slab(rr(18.4, 33.2, 1.2, 3), -1.6, 3.4, W3, { b: .8 }); k.box(0, -11.5, 3.42, 6, 1.1, .1, RED);
  lamp.box(0, 0, 0, 8.6, 3.8, .7, mat('#ff4a2c', 0, .3), .2, .5);
  /* socket */
  b.slab(at2(rr(51.4, 51.4, .8, 3), 13, 0), 32, F, W3, { b: .4, nobot: 1, holes: [{ p: at2(rr(40, 44, 8.5, 6), SOX, 0), d: 7.5, w: IN, f: null }] });
  b.slab(at2(rr(41, 45, 9, 6), SOX, 0), F - .1, F + 1, W3, { b: .4, nobot: 1, holes: PIN.map(([, x, y, R]) => ({ p: circ(R + .45, 32, SOX + x, y), d: 8.4, w: mat('#3a3b3d', 0, .7), f: HOLE, c: 0 })) });
  b.text('L', SOX + 14.5, -5.2, F + 1.05, 3, '#4a4d50').text('N', SOX - 14.5, -5.2, F + 1.05, 3, '#4a4d50').text('16A 240V~', SOX, -4, F + 1.05, 2.3, '#4a4d50'); earth(b, SOX + 10.4, 14.5, F + 1.05, 4.4, mat('#4a4d50', 0, .5));
  /* plug: z = 0 is the face of the socket */
  PIN.forEach(([, x, y, R, l]) => p.in(g => g.turn([[0, -l], [R * .55, -l], [R, -l + R * .5], [R, .5]], GOLD, 28), move(x, y, 0)));
  p.slab(rr(38, 43, 10, 7), 0, 7, DK, { b: .8, b0: .4 }); p.slab(rr(34.5, 39.5, 9.5, 7), 7, 27, DK, { b: 3.4, nobot: 1 });
  for (const e of [-1, 1]) for (let i = 0; i < 5; i++) p.box(e * 17.25, -7 + i * 3.5, 15, 1.3, 1.5, 12, DK, .3);
  p.in(g => { g.turn([[2.9, 0], [2.7, .3], [0, .3]], DSCR, 26); g.box(0, 0, .32, 4.2, .7, .1, HOLE); }, move(0, 0, 27)); p.text('16A 250V~', 0, 9.5, 27.04, 2.5, '#a9adb0');
  p.in(g => { const o = [[7, 0], [7, 5]]; for (let i = 0; i < 5; i++) { const R = 6.8 - i * .22; o.push([R, 5 + i * 2.6], [R, 6.6 + i * 2.6], [R - 1, 6.7 + i * 2.6], [R - 1, 7.5 + i * 2.6]); } o.push([4.6, 18]); g.turn(o, DK, 32); }, move(0, -18, 12), rot(0, H));
  return [{ mesh: b, id: 'board', base: move(BX, BY, WALL) }, { mesh: k, id: 'board_switch', base: on(move(BX - 27, BY - 5, WALL + F - .4), rot(0, .13)) }, { mesh: lamp, id: 'board_lamp', thin: 1, off: true, glow: 1, base: move(BX - 27, BY + 19, WALL + F - .5) }, { mesh: p, id: 'plug_ac', base: move(PX, BY, WALL + F + 1) }];
}
function set() {
  const parts = [...put('ato_zl107', '', move(SX, SY, 0)), ...put('ato_dy510', '', move(TX, TY, PZ)), ...put('ps2001_2420_1001', 'ps_', move(PS + 24, R1 - .1, RZ + 59.5)), ...put('el3072', 'el_', move(EX + 4.6, R1 + 13.8, RZ + 27))];
  parts.push({ mesh: zl107Cable(), id: 'rope', base: move(SX, SY, 0) });
  /* plate with rail, screws of the transmitter, earth screw for the shield, fuse */
  const p = new Mesh(), G = mat('#c9cdcf', .3, .5), RAIL = mat('#aeb4b8', .8, .35), GREY = mat('#cfd2d0', 0, .5);
  p.box(205, 147, PZ - 1, 260, 290, 2, G, .4, 3); p.box(205, R1, PZ + .7, 244, 27, 1.4, RAIL); [-1, 1].forEach(s => { p.box(205, R1 + s * 13, PZ + 3.7, 244, 1, 7.4, RAIL); p.box(205, R1 + s * 15.2, RZ - .5, 244, 4.6, 1, RAIL); });
  [-36, 36].forEach(x => p.in(g => { g.turn([[3.2, 0], [3.1, .45], [2.6, .7], [0, .7]], NICK, 30); g.box(0, 0, .7, 3, .55, .08, HOLE); g.box(0, 0, .7, .55, 3, .08, HOLE); }, move(TX + x, TY, PZ + 1.5))); /* flat heads, the plugs are just above them */  p.in(g => { g.turn([[5, 0], [5, .8], [0, .8]], NICK, 28); earth(g, 0, 11, .1, 8, mat('#2b2e31', 0, .6)); }, move(100, 28, PZ)); pan(p, 100, 28, PZ + 1.8, 3.4); parts.push({ mesh: p, id: 'plate' });
  parts.push(...fuse());
  /* cable of the sensor, 5 mm: up out of the gland and over to the plate */
  const JX = 90, c = new Mesh(); pipe(c, [[SX, SY + 78, -66], [SX, SY + 96, -66], [SX + 20, SY + 114, -62], [SX + 58, SY + 98, -40], [SX + 100, 92, -28], [SX + 135, TY + 6, -40], [JX - 14, TY, WZ + 4], [JX, TY, WZ + 1]], 2.5, RUB); c.in(g => g.rod(2.75, 0, 9, mat('#0f1012', 0, .7), 20, .3), move(JX - 8, TY, WZ + 1.8), rot(1, H)); parts.push({ mesh: c, id: 'cable' });
  const x0 = TX - 37, x1 = TX + 37; CELL.forEach(([id], i) => { const y = TY + 5.715 - i * N, s = 1.5 - i; parts.push(wire(id, .8, [[JX - 4, TY + s * .8, WZ + 1], [JX + 4, TY + s * 1.7, WZ + 1.5], [JX + 19, TY + (y - TY) * 1.5, WZ + 3], [x0 - 9, y, WZ], [x0 + 3, y, WZ]])); });
  { const m = new Mesh(); pipe(m, [[JX - 4, TY, WZ + 1.5], [JX + 5, TY - 3, WZ + 5], [JX + 12, TY - 14, WZ + 5], [JX + 13, 44, WZ + 1], [100.6, 37, PZ + 1.7], [100, 33.4, PZ + 1.7]], .55, mat('#c2c7cb', .8, .4), 12); m.in(g => { g.slab(circ(3.9, 32), 0, .7, NICK, { b: .1 }); g.box(0, 5.2, .75, 1.9, 4, 1.5, NICK, .3, .6); }, move(100, 28, PZ + .85)); parts.push({ mesh: m, id: 'shield' }); }
  const q = i => TY + 7.62 - i * N, el = (y, z) => [EX + 7.8, R1 + y, RZ + z];
  /* signal to the EL3072: I to point 13, P- to point 9 */
  parts.push(wire('out_i', 1, [[x1 - 3, q(0), WZ], [x1 + 5, q(0), WZ], [x1 + 11, q(0) + .8, WZ + 1.5], [x1 + 20, q(0) + 12, WZ + 22], [x1 + 19, 135, 5], [EX + 8.5, 172, 22], [EX + 7.8, R1 - 4.95, 18], [...el(-4.95, 49)]], [[[x1, q(0), WZ], [1, 0, 0]]]));
  parts.push(wire('out_gnd', 1, [[x1 - 3, q(1), WZ], [x1 + 5, q(1), WZ], [x1 + 13, q(1) + .8, WZ + 1.5], [x1 + 27, q(1) + 14, WZ + 24], [x1 + 27, 140, 14], [EX + 17, 190, 34], [EX + 9, R1 + 27.15, 27], [...el(27.15, 53)]], [[[x1, q(1), WZ], [1, 0, 0]]]));
  /* 24 V: power supply + over the fuse to P+, power supply - to P- */
  const out = i => [PS + 8.2 + (i + .5) * 6.35, R1 + 59, RZ + 106.7], inn = i => [PS + 14.45 + (i + .5) * 6.35, R1 - 60, RZ + 106.7], a = out(0), b = out(2);
  parts.push(wire('psu_plus', 1.2, [a, [a[0], a[1] + 14, a[2]], [a[0] - 6, a[1] + 25, a[2] - 14], [FX + 6, R1 + 78, 6], [FX, R1 + 52, RZ + 20.3], [FX, R1 + 36, RZ + 20], [FX, R1 + 21, RZ + 20]], [[[FX, R1 + 28.4, RZ + 20], [0, 1, 0]], [[a[0], a[1] - 1, a[2]], [0, 1, 0]]]));
  parts.push(wire('pow_plus', 1, [[x1 - 3, q(4), WZ], [x1 + 5, q(4), WZ], [x1 + 14, q(4), WZ], [FX - 5, q(4) + 8, WZ + 4], [FX, 110, RZ + 12], [FX, 140, RZ + 19.6], [FX, R1 - 36, RZ + 20], [FX, R1 - 21, RZ + 20]], [[[x1, q(4), WZ], [1, 0, 0]], [[FX, R1 - 28.4, RZ + 20], [0, -1, 0]]]));
  parts.push(wire('pow_minus', 1, [[x1 - 3, q(3), WZ], [x1 + 5, q(3), WZ], [x1 + 16, q(3), WZ + 1], [FX + 4, q(3) + 3, WZ + 16], [FX + 12, 100, WZ + 22], [FX + 12, 180, WZ + 24], [FX + 12, R1 + 60, -8], [FX + 24, R1 + 92, 24], [b[0] - 4, R1 + 92, b[2] - 6], [b[0], b[1] + 16, b[2]], b], [[[x1, q(3), WZ], [1, 0, 0]], [[b[0], b[1] - 1, b[2]], [0, 1, 0]]]));
  /* 230 V from the switch board */
  MAINS.forEach(([id], i) => {
    const t = inn(id === 'ac_n' ? 0 : id === 'ac_l' ? 1 : 2), c = [CX + [0, -1.75, 1.75][i], CZ + [1.55, -1.4, -1.4][i]];
    const w = wire(id, 1.45, [t, [t[0], t[1] - 14, t[2]], [(t[0] + c[0]) / 2, 96, (t[2] + c[1]) / 2 + 3], [c[0], 78, c[1]], [c[0], 62, c[1]]], [[[t[0], t[1] + 1, t[2]], [0, -1, 0]]]);
    if (id === 'ac_pe') { const v = w.mesh.v, y = paint('#e8c81e'); for (let q = 0; q < 4 * 14 * 16; q++) if (q % 8 < 3) for (let n = 0; n < 6; n++) for (let j = 0; j < 3; j++) v[(q * 6 + n) * 11 + 6 + j] = y[j]; }   // earth is green and yellow
    parts.push(w);
  });
  /* mains cable to the plug: below the plate and up again. Its two ends stand straight, so slant() moves only the end at the plug */
  { const m = new Mesh(), z = WALL + 40.6 + 12; pipe(m, [[CX, 68, CZ], [CX, 50, CZ], [CX + 1, 30, CZ], [CX + 14, 6, CZ - 6], [CX + 48, -10, CZ - 16], [CX + 92, -6, z + 10], [PX - 14, 18, z + 3], [PX - 1, 50, z], [PX, 80, z], [PX, BY - 34, z]], 4.6, BLK, 28); parts.push({ mesh: m, id: 'ac_cable' }); }
  parts.push(...board());
  return { parts, r: 250, mid: [140, 140, -20], sun: -.9, view: [-.22, .16], tags: [] };
}
M.ato_tension_set = set;
window.STModel.kit.tension = { ALL: [...CELL, ...OUT, ...POW, ...MAINS], BX, BY, FX, PX, PZ, R1, WALL, board, fuse, pipe, wire };
})();
