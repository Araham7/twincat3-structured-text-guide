/* Complete system: eight limit switches CLS-191 with cable glands on the Beckhoff base panel (PC C6040-0090, UPS CU8130-0240, power supply PS2001-2420-1001, EK1100, EL6070, EL9550-0012, EL1859, EL9184, EK1110) and a switch board with plug. Load it after Beckhoff/beckhoff-system.js, the files of ATO (switch board) and cable-gland-m20.js. MIT License.
   Switch n: 24 V from EL9184 point n over a brown wire to 11 (NC), from 12 over a black wire to EL1859 point n (input n). The places, the lanes and the colors of these wires are chosen here. A picture for learning, not a circuit diagram for building.
   Everything of switch n is a part of its own (ls<n>., en<n>., strip<n>, cable<n>, w_b<n>, w_s<n>), so a page can show one to eight switches.
   X = to the right, Y = up, Z = to the front, the plate is at Z = 0. Model: 'cntd_limit_station' */
(() => {
'use strict';
const K = window.STModel.kit, M = window.STModel.MODELS, { Mesh, bk, gland, mat, move, on, tension: T } = K;
const R2 = -108, RZ = 7.5, BX = -420, BY = -190, SY = -720, PX = BX + 17, MX = -309, SX = i => -330 + i * 92, EX = i => -258 + i * 31;
const PL = mat('#c9cecf', .5, .5), WALL = mat('#8d959b', .5, .5), BROWN = mat('#7a4a26', 0, .42), BLACK = mat('#15161a', 0, .4), SHEATH = mat('#3b3e43', 0, .6), SLEEVE = mat('#e8e9e6', 0, .45), DB = move(BX - T.BX, BY - T.BY, -2.5 - T.WALL);
const Y = [27.15, 19.75, 12.95, 2.05, -4.95, -15.45, -22.45, -29.45], F = [56.4, 54.4, 54.4, 52.4, 52.4, 50.4, 50.4, 50.4];
/* wire in the panel, from the cable to the terminal point: up, along its own lane, up in front of the terminals, into the point. n = 0 to 7, c = 0 black to EL1859, 1 brown to EL9184 */
function inside(n, c) {
  const s = c ? -1.3 : 1.3, x = [-185.1, -173.1][c], lane = -307 + n * 6.4 + c * 3.2, z = RZ + 64 + (7 - n) * 2.4, e = EX(n), y = R2 + Y[n], f = RZ + F[n];
  return bk.bend([[e + s, -324, 14], [e + s, lane, 14], [e + s, lane, 26], [x, lane, 26], [x, lane, z], [x, y, z], [x, y, f - 4]], 4);
}
const outside = n => bk.bend([[SX(n), SY + 10, 15], [SX(n), SY - 62, 15], [SX(n) + 33, SY - 62, 15], [SX(n) + 33, SY + 172, 15], [EX(n), -392, 14], [EX(n), -322, 14]], 16);
function station() {
  const D = bk.system(['el1859', 'el9184'], true), parts = D.parts, list = D.wires, one = M.cntd_cls191_wired().parts.filter(p => p.id !== 'sheath'), G = one.filter(p => /^gl_/.test(p.id)), add = p => parts.push(p);
  T.board().forEach(q => add({ ...q, base: on(DB, q.base) }));
  { const cz = -2.5 + 40.6 + 12, L = [[MX, -398, 24], [MX, -420, 24], [MX - 8, -444, 26], [MX - 40, -462, 33], [PX + 14, -436, cz - 4], [PX + 1, -390, cz], [PX, -340, cz], [PX, -280, cz], [PX, BY - 34, cz]], m = new Mesh(); T.pipe(m, L, 4.6, mat('#202124', 0, .5), 24); add({ mesh: m, id: 'w_AC' }); list.push({ id: 'w_AC', net: 'k', from: 'Switch board: socket', to: 'panel: cable entry', a: L[8], b: L[0], L: L.slice().reverse(), r: 4.6 }); }
  /* steel strip that carries the switches, one piece for each, with their numbers, and the ledge of the panel for eight cables */
  { const m = new Mesh(); m.box(-149, -343.75, 14, 256, 2.5, 34, PL, .3); for (let i = 0; i < 8; i++) { const q = new Mesh(); q.box(SX(i), SY + 38, -3.2, 92, 96, 6.4, WALL); q.text('LS' + (i + 1), SX(i) - 31, SY + 72, .04, 6, '#ffffff'); add({ mesh: q, id: 'strip' + (i + 1) }); m.text('' + (i + 1), EX(i), -336, 3.6, 7, '#22262a'); } add({ mesh: m, id: 'ledge' }); }
  for (let i = 0; i < 8; i++) {
    const n = i + 1, B = move(SX(i), SY, 0), A = move(EX(i), -345, -1); one.forEach(p => add({ ...p, id: `ls${n}.${p.id}`, base: on(B, ...(p.base ? [p.base] : [])) })); G.forEach(p => add({ ...p, id: `en${n}.${p.id}`, base: on(A, p.base) }));
    const C = outside(i), m = new Mesh(); bk.skin(m, C, 3.3, SHEATH, 16); add({ mesh: m, id: 'cable' + n });
    [[1, 'b', BROWN], [0, 's', BLACK]].forEach(([c, k, col]) => {
      const L = inside(i, c), w = new Mesh(), e = L[L.length - 1]; bk.skin(w, L, .95, col, 9); bk.skin(w, [[e[0], e[1], e[2] + 3], [e[0], e[1], e[2] + 11]], 1.3, SLEEVE, 12); add({ mesh: w, id: `w_${k}${n}` });
      const core = gland.line(c ? -1 : 1, 2).map(p => [p[0] + SX(i), p[1] + SY, p[2]]), P = [...L.slice().reverse(), ...C.slice().reverse(), ...core], at = P[P.length - 1]; if (!c) P.reverse();
      list.push(c ? { id: 'w_b' + n, net: 'br', from: `EL9184: ${n} (+24 V)`, to: `LS${n}: 11`, a: e, b: at, L: P, r: 2.3 } : { id: 'w_s' + n, net: 'sig', from: `LS${n}: 12`, to: `EL1859: ${n} (input ${n})`, a: at, b: e, L: P, r: 2.3 });
    });
  }
  return { ...D, parts, wires: list, r: 560, mid: [-60, -270, 40], sun: -.35, view: [.2, .12], tags: [] };
}
K.limitStation = { SX, SY, EX }; M.cntd_limit_station = station;
})();
