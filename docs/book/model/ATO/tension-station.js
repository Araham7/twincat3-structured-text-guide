/* Complete system: the rope tension sensor ATO-LC-ZL107 with its transmitter ATO-LCTR-DY510 on the Beckhoff base panel (PC C6040-0090, UPS CU8130-0240, power supply PS2001-2420-1001, EK1100, EL6070, EL9550-0012, EL3072, EK1110) and a switch board with plug. Load it after Beckhoff/beckhoff-system.js, lc-zl107.js, lctr-dy510.js and tension-set.js. MIT License.
   The wires of the panel come from beckhoff-system.js. New here: the transmitter gets its 24 V from the EL3072 itself, + from point 3 over a small fuse F4 and 0 V from point 11; signal I to point 13, its ground to point 9. The places, the fuse and the colors of these wires are chosen here. A picture for learning, not a circuit diagram for building.
   X = to the right, Y = up, Z = to the front, the plate is at Z = 0. Model: 'ato_tension_station' */
(() => {
'use strict';
const { BLK, H, HOLE, ID, Mesh, NICK, RUB, bk, circ, earth, mat, move, on, pan, rot, tension: T, zl107Cable } = window.STModel.kit, M = window.STModel.MODELS;
const EX = -187.7, R2 = -108, RZ = 7.5, TX = -188, TY = -288, FX = -88, R3 = -288, SX = -120, SY = -505, SZ = 40, BX = -420, BY = -190, N = 3.81, WZ = 5.3, JX = TX - 75, CB = -286;
const RAIL = mat('#aeb4b8', .8, .35), PL = mat('#c9cecf', .5, .5), DB = move(BX - T.BX, BY - T.BY, -2.5 - T.WALL), PX = BX + 17, MX = -309;
/* moves the end of the mains cable at the plug forward by d; the end at the panel stays */
const slant = d => { const m = move(0, 0, 0), k = d / (PX - MX); m[2] = k; m[14] = -k * MX; return m; };
const el = (p, z = 0) => { const i = (p - 1) % 8, y = [27.15, 19.75, 12.95, 2.05, -4.95, -15.45, -22.45, -29.45][i], f = i < 1 ? 56.4 : i < 3 ? 54.4 : i < 5 ? 52.4 : 50.4; return [EX + (p > 8 ? 7.8 : 2.6), R2 + y, RZ + f + z]; };
function station() {
  const D = bk.system(['el3072'], true), parts = D.parts, list = D.wires, put = (name, base) => M[name]().parts.forEach(p => parts.push({ ...p, id: p.id, base: on(base, ...(p.base ? [p.base] : [])) }));
  put('ato_zl107', move(SX, SY, SZ)); put('ato_dy510', move(TX, TY, 0));
  /* rope, and two arrows that show its pull: view.set('pull_r', size(k, 1, 1)) */
  parts.push({ mesh: zl107Cable(), id: 'rope', base: move(SX, SY, SZ) });
  for (const e of [1, -1]) { const m = new Mesh(), k = mat('#e0341f', 0, .45); m.in(g => g.turn([[0, 0], [2.6, 0], [2.6, 34], [7, 34], [0, 50]], k, 28), rot(1, e * H)); parts.push({ mesh: m, id: e > 0 ? 'pull_r' : 'pull_l', thin: 1, base: move(SX + e * 178, SY + 4.5, SZ + 13.5) }); }
  /* short rail for F4, flat screws of the transmitter, way in for the cable of the sensor, earth screw for its shield */
  const p = new Mesh(); p.box(FX, R3, .7, 34, 27, 1.4, RAIL); [-1, 1].forEach(s => { p.box(FX, R3 + s * 13, 3.7, 34, 1, 7.4, RAIL); p.box(FX, R3 + s * 15.2, RZ - .5, 34, 4.6, 1, RAIL); });
  [-36, 36].forEach(x => p.in(g => { g.turn([[3.2, 0], [3.1, .45], [2.6, .7], [0, .7]], NICK, 30); g.box(0, 0, .7, 3, .55, .08, HOLE); g.box(0, 0, .7, .55, 3, .08, HOLE); }, move(TX + x, TY, 1.5)));
  p.box(CB, -343.75, 16, 20, 2.5, 32, PL, .3); p.in(g => { g.rod(6, -5, 0, BLK, 6, .4); g.rod(5.2, 0, 6, BLK, 20, .5); }, move(CB, -345, 14), rot(0, H));
  const gx = JX + 22, gy = TY - 40; p.in(g => { g.turn([[5, 0], [5, .8], [0, .8]], NICK, 28); earth(g, 11, 0, .1, 8, mat('#2b2e31', 0, .6)); }, move(gx, gy, 0)); pan(p, gx, gy, 1.8, 3.4); parts.push({ mesh: p, id: 'extra' });
  T.fuse().forEach(q => parts.push({ ...q, base: on(move(FX - T.FX, R3 - T.R1, -T.PZ), q.base) })); T.board().forEach(q => parts.push({ ...q, base: on(DB, q.base) }));
  /* cables outside: sensor to panel, panel to plug */
  { const m = new Mesh(); T.pipe(m, [[SX, SY + 78, SZ - 66], [SX, SY + 92, SZ - 66], [SX - 22, SY + 112, -16], [SX - 80, SY + 120, 0], [CB + 18, SY + 124, 8], [CB, -362, 14], [CB, -340, 14], [CB, -312, 13], [JX - 14, TY - 2, 11], [JX - 5, TY, 7.6], [JX, TY, 6.4]], 2.5, RUB); m.in(g => g.rod(2.75, 0, 9, mat('#0f1012', 0, .7), 20, .3), move(JX - 8, TY, WZ + 1.8), rot(1, H)); parts.push({ mesh: m, id: 'cable' }); }
  const cz = -2.5 + 40.6 + 12, main = [[MX, -398, 24], [MX, -420, 24], [MX - 8, -444, 26], [MX - 40, -462, 33], [PX + 14, -436, cz - 4], [PX + 1, -390, cz], [PX, -340, cz], [PX, -280, cz], [PX, BY - 34, cz]];
  { const m = new Mesh(); T.pipe(m, main, 4.6, mat('#202124', 0, .5), 24); parts.push({ mesh: m, id: 'w_AC' }); }
  /* the wires of the sensor */
  /* back = the way P begins at the end that is called "to" */
  const add = (id, net, from, to, w, P, r, ends, back) => { const q = T.wire(id, r, P, ends), L = back ? P.slice().reverse() : P; parts.push({ ...q, id: 'w_' + w }); list.push({ id: 'w_' + w, net, from, to, a: L[0], b: L[L.length - 1], L, r }); };
  const x0 = TX - 37, x1 = TX + 37, q = i => TY + 7.62 - i * N, R = [1, 0, 0];
  [['s_minus', 'S-', 'white'], ['s_plus', 'S+', 'green'], ['e_plus', 'E+', 'red'], ['e_minus', 'E-', 'black']].forEach(([id, n, t], i) => { const y = TY + 5.715 - i * N, s = 1.5 - i; add(id, id, `Sensor: ${t} wire`, 'Transmitter: ' + n, id, [[JX - 4, TY + s * .8, WZ + 1], [JX + 4, TY + s * 1.7, WZ + 1.5], [JX + 19, TY + (y - TY) * 1.5, WZ + 3], [x0 - 9, y, WZ], [x0 + 3, y, WZ]], .8); });
  { const m = new Mesh(), P = [[JX - 4, TY, WZ + 1.5], [JX + 5, TY - 3, WZ + 5], [JX + 14, TY - 12, WZ + 5], [gx + 2, gy + 22, WZ + 1], [gx + .6, gy + 9, 1.7], [gx, gy + 5.4, 1.7]]; T.pipe(m, P, .55, mat('#c2c7cb', .8, .4), 12); m.in(g => { g.slab(circ(3.9, 32), 0, .7, NICK, { b: .1 }); g.box(0, 5.2, .75, 1.9, 4, 1.5, NICK, .3, .6); }, move(gx, gy, .85)); parts.push({ mesh: m, id: 'w_shield' }); list.push({ id: 'w_shield', net: 'shield', from: 'Sensor cable: shield', to: 'earth screw on the plate', a: P[0], b: P[5], L: P, r: .55 }); }
  const s = i => [[x1 - 3, q(i), WZ], [x1 + 5, q(i), WZ]], f = i => [[[x1, q(i), WZ], R]], up = (p, o, y) => [[EX + o, y, 60], [el(p)[0], el(p)[1] - 9, RZ + 68], el(p, 5), el(p, -4)];
  add('out_i', 'out_i', 'Transmitter: I', 'EL3072: 13 (Ch 1, I)', 'out_i', [...s(0), [x1 + 9, q(0) + 2, WZ + 2], [x1 + 8, TY + 30, 30], [EX + 25, -238, 54], ...up(13, 17, -190)], 1, f(0));
  add('out_gnd', 'out_gnd', 'Transmitter: P- (upper)', 'EL3072: 9 (GND)', 'out_gnd', [...s(1), [x1 + 13, q(1) + 2, WZ + 2], [x1 + 14, TY + 30, 30], [EX + 31, -238, 54], [EX + 24, -190, 60], [EX + 17, -120, 74], ...up(9, 13, -95).slice(1)], 1, f(1));
  add('pow_minus', 'pow_minus', 'Transmitter: P- (lower)', 'EL3072: 11 (0 V)', 'pow_minus', [...s(3), [x1 + 15, q(3), WZ + 2], [x1 + 22, q(3) + 18, 20], [x1 + 21, TY + 34, 38], [EX + 38, -238, 60], [EX + 31, -190, 68], [EX + 24, -130, 80], ...up(11, 13, -110).slice(1)], 1, f(3));
  add('pow_plus', 'pow_plus', 'F4', 'Transmitter: P+', 'pow_plus', [...s(4), [x1 + 18, q(4) - 4, WZ + 3], [FX - 16, R3 - 38, 16], [FX - 4, R3 - 47, 24], [FX, R3 - 38, 27.5], [FX, R3 - 21, 27.5]], 1, [...f(4), [[FX, R3 - 28.4, 27.5], [0, -1, 0]]], 1);
  add('psu_plus', 'pow_plus', 'EL3072: 3 (+24 V)', 'F4', 'el_f4', [[FX, R3 + 21, 27.5], [FX, R3 + 38, 27.5], [FX - 6, -236, 50], [FX - 22, -205, 62], [EX + 30, -170, 84], [EX + 8, -118, 88], [el(3)[0], el(3)[1] - 9, RZ + 72], el(3, 5), el(3, -4)], 1, [[[FX, R3 + 28.4, 27.5], [0, 1, 0]]], 1);
  list.push({ id: 'w_AC', net: 'k', from: 'Switch board: socket', to: 'panel: cable entry', a: main[8], b: main[0], L: main.slice().reverse(), r: 4.6 });
  return { ...D, parts, wires: list, r: 480, mid: [-60, -135, 40], sun: -.35, view: [.2, .12], tags: [] };
}
window.STModel.kit.tensionStation = { slant };
M.ato_tension_station = station;
})();
