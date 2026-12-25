/* Complete system: the pneumatic gripper SCHUNK PHL 50-060-S with force sensor and handle on the Beckhoff base panel (PC C6040-0090, UPS CU8130-0240, power supply PS2001-2420-1001, EK1100, EL6070, EL9550-0012, EL1859, EL9184, EK1110) and a switch board with plug. Load it after Beckhoff/beckhoff-system.js, the files of ATO (switch board), CNTD/cable-gland-m20.js, SCHUNK/fts-070.js, SCHUNK/phl50.js, IAD/tool.js and Air/compressor.js. MIT License.
   Air: compressor, hand valve, filter with pressure regulator, pressure switch, 5/2 valve with one coil and spring. At rest the valve gives air to port B (closes), with 24 V on the coil to port A (opens). Hand valve, regulator, pressure switch, valve, button and magnetic switches are own usual shapes, not after a product.
   EL1859: 1 button, 2 pressure switch, 3 jaws open, 4 jaws fully closed, 9 = output 1 for the coil. EL9184: 1 to 4 = +24 V, 9 to 11 = 0 V. The force sensor needs its own EtherCAT box, which is not shown here. The places, the lanes and the colors of these wires are chosen here. A picture for learning, not a circuit diagram for building.
   X = to the right, Y = up, Z = to the front, the plate is at Z = 0. Moving parts: hand, btn, needle, jaw_a, jaw_b, finger_a, finger_b. Model: 'schunk_gripper_station' */
(() => {
'use strict';
const K = window.STModel.kit, M = window.STModel.MODELS, { ALU, DSCR, H, HOLE, Mesh, NICK, PI, bk, circ, gland, mat, move, on, pan, rot, rr, tension: T } = K;
const R2 = -108, RZ = 7.5, BX = -420, BY = -190, PX = BX + 17, MX = -309, TX = 290, TY = -500, TZ = 20, AY = -520, AZ = 36, DB = move(BX - T.BX, BY - T.BY, -2.5 - T.WALL), TB = on(move(TX, TY, TZ), rot(1, -H));
const PL = mat('#c9cecf', .5, .5), WALL = mat('#8d959b', .5, .5), SHEATH = mat('#3b3e43', 0, .6), SLEEVE = mat('#e8e9e6', 0, .45), BLK = mat('#202326', 0, .45), GREY = mat('#565c61', .1, .5), LG = mat('#d7dadb', .1, .45), RED = mat('#c5281f', 0, .4), GREEN = mat('#1f8a45', 0, .4), YEL = mat('#e8b820', 0, .4), BLUEH = mat('#2f6fb8', 0, .4), BLACKH = mat('#202326', 0, .4), BRASS = mat('#b99a52', .9, .35), BOWL = mat('#9fb4bd', .1, .12), FACE = mat('#f7f7f4', 0, .5), WOOD = mat('#a98a63', 0, .75);
const CORE = { br: mat('#7a4a26', 0, .42), sig: mat('#15161a', 0, .4), v0: mat('#2b5fb0', 0, .42), out: mat('#e07b1c', 0, .42) };
const Y = [27.15, 19.75, 12.95, 2.05, -4.95, -15.45, -22.45, -29.45], F = [56.4, 54.4, 54.4, 52.4, 52.4, 50.4, 50.4, 50.4];
/* tool numbers to numbers of the panel */
const at = (x, y, z) => [TX - z, TY + y, TZ + x];
/* the five cables: way outside the panel, from the gland to the device, and their cores [id, kind, terminal, point] */
const FZ = TZ + 90 + 64.5 + 2.6, GY = TY - 125, B1 = [TX - 118, GY - 27.3], B2 = [TX - 62, GY - 32.3];
const CABLE = [
  ['ps', -240, 3, [[-240, -441, 14], [-150, -441, 14], [-150, -441, AZ], [-150, -462, AZ]], 9, [['psp', 'br', 'EL9184', 2, 'Pressure switch: 1'], ['pss', 'sig', 'EL1859', 2, 'Pressure switch: 2']]],
  ['y1', -196, 3, [[-196, -430, 14], [-118, -430, 14], [-118, -430, AZ], [-118, -474, AZ]], 9, [['y1s', 'out', 'EL1859', 9, 'Valve coil: 1'], ['y1m', 'v0', 'EL9184', 9, 'Valve coil: 2']]],
  ['b2', -152, 1.7, [[-152, -420, 14], [-12, -420, 14], [-10, -424, 120], [6, -470, 186], [30, -600, 186], [52, B2[1], FZ + 6], [90, B2[1], FZ], [B2[0] - 12, B2[1], FZ]], 14, [['b2p', 'br', 'EL9184', 4, 'Magnetic switch B2: +'], ['b2s', 'sig', 'EL1859', 4, 'Magnetic switch B2: signal'], ['b2m', 'v0', 'EL9184', 11, 'Magnetic switch B2: 0 V']]],
  ['b1', -108, 1.7, [[-108, -411, 14], [2, -411, 14], [4, -416, 116], [20, -468, 178], [40, -596, 180], [60, B1[1], FZ + 4], [90, B1[1], FZ], [B1[0] - 12, B1[1], FZ]], 14, [['b1p', 'br', 'EL9184', 3, 'Magnetic switch B1: +'], ['b1s', 'sig', 'EL1859', 3, 'Magnetic switch B1: signal'], ['b1m', 'v0', 'EL9184', 10, 'Magnetic switch B1: 0 V']]],
  ['s1', -64, 3, [[-64, -402, 14], [120, -402, 14], [136, -400, 58], [TX + 96, -400, 58], [TX + 96, TY + 32, 58], [TX + 96, TY + 32, 98]], 14, [['s1p', 'br', 'EL9184', 1, 'Button: 13'], ['s1s', 'sig', 'EL1859', 1, 'Button: 14']]]];
/* wire in the panel, from the cable to the terminal point: up, along its own lane, up in front of the terminals, into the point */
function inside(e, term, p, k) { const i = (p - 1) % 8, x = (term === 'EL1859' ? -185.1 : -173.1) + (p > 8 ? 5.2 : 0), lane = -307 + k * 3.6, z = RZ + 64 + (7 - i) * 2.4, y = R2 + Y[i]; return bk.bend([[e, -324, 14], [e, lane, 14], [e, lane, 26], [x, lane, 26], [x, lane, z], [x, y, z], [x, y, RZ + F[i] - 4]], 4); }
const cyl = (m, x, y, z, r, a, b, k, dir = 0, e = .5) => m.in(g => g.rod(r, a, b, k, 36, e), move(x, y, z), dir === 'y' ? rot(0, -H) : dir === 'x' ? rot(1, H) : rot(0, 0));
/* push-in fitting at p, pointing along +x, -x, +y or -y */
const fit = (m, p, d) => m.in(g => { g.slab(circ(8, 6), 0, 5, NICK, { b: .5 }); g.rod(6.2, 5, 15, BLACKH, 28, .6); g.rod(5, 15, 18, BLUEH, 28, .4); }, move(...p), d === 'x' ? rot(1, H) : d === '-x' ? rot(1, -H) : d === 'y' ? rot(0, -H) : rot(0, H));
function air() {
  const m = new Mesh(), hand = new Mesh(), needle = new Mesh(), P = [];
  m.box(-157.5, -532.5, -3.2, 375, 165, 6.4, WALL, .4); [[-337, -458], [22, -458], [-337, -607], [22, -607]].forEach(([x, y]) => pan(m, x, y, 0, 4, NICK));
  /* hand valve: lever along the hose = open */
  m.box(-318, AY, AZ / 2, 22, 18, AZ, GREY, .6); m.box(-318, AY, AZ, 40, 30, 30, BRASS, 1.2); fit(m, [-338, AY, AZ], '-x'); fit(m, [-298, AY, AZ], 'x'); cyl(m, -318, AY, AZ, 8, 15, 21, NICK);
  hand.box(13, 0, 24.5, 50, 14, 5, RED, 1.4, 2); hand.in(g => g.rod(9, 21, 28, RED, 32, .8)); P.push({ mesh: hand, id: 'hand', base: move(-318, AY, AZ) });
  /* filter and pressure regulator with gauge */
  m.box(-245, AY, AZ / 2, 26, 26, AZ, GREY, .6); m.box(-245, AY, AZ, 46, 42, 44, LG, 1.4, 2.2); fit(m, [-268, AY, AZ], '-x'); fit(m, [-222, AY, AZ], 'x');
  m.in(g => g.turn([[17.5, 0], [18.4, 3], ...Array.from({ length: 9 }, (_, i) => [i % 2 ? 18.4 : 17.4, 5 + i * 2]), [18, 24], [16.5, 26], [0, 26]], BLK, 40), move(-245, AY + 21, AZ), rot(0, -H));
  m.in(g => { g.turn([[20, 0], [20, 8], [18, 9], [18, 48], [15, 57], [8, 61], [5, 61], [5, 68], [0, 68]], BOWL, 40); }, move(-245, AY - 21, AZ), rot(0, H));
  m.in(g => { g.rod(5, 0, 6, BRASS, 20, .3); g.turn([[18, 5], [19, 6], [19, 14], [17.6, 15], [17.2, 14.2], [0, 14.2]], NICK, 48); g.patch(circ(17, 44), 14.3, FACE); /* dial 0 to 10 bar over 270 degrees: a line every 0.2 bar, longer at 1 bar, a number every 2 bar; green = the range of the gripper, 4 to 6.5 bar, red = above it */
    const turn = b => (225 - b * 27) * PI / 180, arc = (a, b, r0, r1, k) => { for (let q = a; q < b - .01; q += .25) { const p = [turn(q), turn(Math.min(b, q + .25))], c = (r, t) => [r * Math.cos(t), r * Math.sin(t)]; g.patch([c(r0, p[1]), c(r1, p[1]), c(r1, p[0]), c(r0, p[0])], 14.34, k); } }; arc(4, 6.5, 15.5, 16.5, GREEN); arc(6.5, 10, 15.5, 16.5, RED);
    for (let i = 0; i <= 50; i++) { const big = i % 5 === 0, l = i % 10 === 0 ? 3 : big ? 2.4 : 1.3; g.in(q => q.box(15.4 - l / 2, 0, 14.4, l, big ? .42 : .2, .08, BLK), rot(2, turn(i / 5))); }
    for (let b = 0; b <= 10; b += 2) g.text('' + b, 9.9 * Math.cos(turn(b)), 9.9 * Math.sin(turn(b)), 14.46, 3.5, '#17191b'); g.text('bar', 0, -9.2, 14.46, 2.9, '#17191b'); }, move(-245, AY, AZ + 22));
  needle.box(5.2, 0, .55, 17, .55, .25, BLK); needle.box(-3.4, 0, .55, 3.4, 1.5, .25, BLK); needle.rod(1.7, 0, 1.1, NICK, 24, .3); P.push({ mesh: needle, id: 'needle', base: on(move(-245, AY, AZ + 36.5), rot(2, 225 * PI / 180)) });
  /* tee with the pressure switch on top */
  m.box(-150, AY, AZ / 2, 14, 14, AZ, GREY, .4); m.box(-150, AY, AZ, 24, 24, 24, NICK, 1); fit(m, [-162, AY, AZ], '-x'); fit(m, [-150, AY - 12, AZ], '-y'); m.in(g => { g.slab(circ(11, 6), 0, 7, NICK, { b: .6 }); g.rod(11.5, 7, 32, LG, 40, .6); g.rod(9, 32, 40, BLK, 36, .6); g.rod(5.4, 40, 48, BLK, 6, .6); }, move(-150, AY + 12, AZ), rot(0, -H)); m.in(g => g.text('P', 0, 0, 0, 9, '#22262a'), move(-150, AY + 32, AZ + 11.6));
  /* valve 5/2: coil at the left, spring at the right; 4 and 2 on top, 5, 1 and 3 below */
  m.box(-48, AY, AZ / 2, 80, 22, AZ, GREY, .6); m.box(-48, AY, AZ, 100, 30, 34, ALU, 1.2, 1.5); m.box(8, AY, AZ, 12, 28, 32, BLK, 1, 1.5); m.box(-101, AY, AZ, 6, 26, 30, BLK, .6); m.box(-118, AY, AZ, 28, 30, 32, BLK, 1.4, 2); m.box(-118, AY + 25, AZ, 24, 20, 24, GREY, 1, 1.5); cyl(m, -118, AY + 35, AZ, 5.6, 0, 9, BLK, 'y'); cyl(m, -48, AY, AZ + 17, 3.4, 0, 1.6, NICK);
  [[-60, '4'], [-36, '2']].forEach(([x, n]) => { fit(m, [x, AY + 15, AZ], 'y'); m.text(n, x, AY + 9, AZ + 17.06, 6, '#22262a'); }); [[-72, '5'], [-48, '1'], [-24, '3']].forEach(([x, n], i) => { m.text(n, x, AY - 9.5, AZ + 17.06, 6, '#22262a'); if (i === 1) fit(m, [x, AY - 15, AZ], '-y'); else m.in(g => { g.slab(circ(6.4, 6), 0, 4, BRASS, { b: .4 }); g.turn([[5.6, 4], [5.6, 15], [3.6, 18], [0, 18]], BRASS, 28); }, move(x, AY - 15, AZ), rot(0, H)); });
  P.unshift({ mesh: m, id: 'air' });
  const lamp = (id, k, p, r) => { const g = new Mesh(); g.in(q => q.turn([[r, 0], [r, .5], [r * .6, 1], [0, 1.1]], mat(k, 0, .3), 22), move(...p)); P.push({ mesh: g, id, thin: 1, off: true, glow: 1 }); };
  lamp('lamp_y1', '#ffb020', [-118, AY + 27, AZ + 12], 3); lamp('lamp_ps', '#35d060', [-150, AY + 48, AZ + 8.8], 2.4); lamp('lamp_b1', '#ffb020', [B1[0] + 7, B1[1], FZ + 1.5], 1.3); lamp('lamp_b2', '#ffb020', [B2[0] + 7, B2[1], FZ + 1.5], 1.3);
  return P;
}
/* air hoses: id, color, way */
/* the compressor stands on the floor below the air parts */
const CX = -170, CY = -1130, CZ = 130, OUT = K.compressorOut.map((v, i) => v + [CX, CY, CZ][i]), MAINS = K.compressorMains.map((v, i) => v + [CX, CY, CZ][i]);
const HOSE = [
  ['HP', BLUEH, 'Compressor', 'Filter and regulator', [OUT, [OUT[0] + 30, OUT[1], OUT[2]], [OUT[0] + 34, OUT[1] + 60, OUT[2] - 60], [70, CY + 446, 34], [-418, CY + 446, 34], [-418, AY, AZ], [-353, AY, AZ]], [[-283, AY, AZ], [-268, AY, AZ]]],
  ['HR', BLUEH, 'Filter and regulator', 'Valve: 1', [[-207, AY, AZ], [-176, AY, AZ]], [[-150, AY - 27, AZ], [-150, AY - 72, AZ], [-48, AY - 72, AZ], [-48, AY - 30, AZ]]],
  ['HA', BLACKH, 'Valve: 4', 'Gripper: port A (opens)', [[-60, AY + 30, AZ], [-60, -446, AZ + 4], [-8, -434, 120], [26, -462, 142.5], [50, -596, 142.5], [58, -628, 142.5], [58, -642, 142.5]]],
  ['HB', BLUEH, 'Valve: 2', 'Gripper: port B (closes)', [[-36, AY + 30, AZ], [-36, -458, AZ + 2], [2, -450, 70], [30, -476, 77.5], [50, -596, 77.5], [58, -628, 77.5], [58, -642, 77.5]]]];
function station() {
  const D = bk.system(['el1859', 'el9184'], true), parts = D.parts, list = D.wires, add = p => parts.push(p);
  T.board().forEach(q => add({ ...q, base: on(DB, q.base) }));
  { const cz = -2.5 + 40.6 + 12, L = [[MX, -398, 24], [MX, -420, 24], [MX - 8, -444, 26], [MX - 40, -462, 33], [PX + 14, -436, cz - 4], [PX + 1, -390, cz], [PX, -340, cz], [PX, -280, cz], [PX, BY - 34, cz]], m = new Mesh(); T.pipe(m, L, 4.6, mat('#202124', 0, .5), 24); add({ mesh: m, id: 'w_AC' }); list.push({ id: 'w_AC', net: 'k', from: 'Switch board: socket', to: 'panel: cable entry', a: L[8], b: L[0], L: L.slice().reverse(), r: 4.6 }); }
  M.iad_tool().parts.filter(p => !/^hose_/.test(p.id)).forEach(p => add({ ...p, base: on(TB, ...(p.base ? [p.base] : [])) })); air().forEach(add);
  /* on the tool: elbows of the two ports, button at the right of the handle, the two magnetic switches in the grooves; a table for the box */
  { const m = new Mesh(); [57.5, 122.5].forEach((x, i) => { m.in(g => { g.slab(circ(9.6, 6), 0, 7, NICK, { b: .6 }); g.rod(7.4, 7, 18, BLACKH, 28, .6); }, move(...at(x, -155.4, 211.2)), rot(1, -H)); m.in(g => { g.rod(7.4, -7.4, 9, BLACKH, 28, .6); g.rod(6, 9, 13, i ? BLACKH : BLUEH, 28, .5); }, move(...at(x, -155.4, 232)), rot(0, -H)); });
    /* the ports at the other end are joined to these inside: closed with screw plugs */
    [57.5, 122.5].forEach(x => m.in(g => { g.slab(circ(9.4, 6), 0, 6, BRASS, { b: .7, nobot: 1, holes: [{ p: circ(4, 6), d: 4, w: BRASS, f: HOLE }] }); }, move(...at(x, -155.4, -211.2)), rot(1, H)));
    m.box(TX + 96, TY + 33, TZ + 90, 34, 24, 34, LG, 2, 3); m.in(g => g.turn([[11, 0], [11, 3], [9.6, 3.6], [9.6, 1.4], [0, 1.4]], NICK, 32), move(TX + 96, TY + 45, TZ + 90), rot(0, -H)); cyl(m, TX + 96, TY + 32, TZ + 73, 5.4, -9, 0, BLK);
    [B1, B2].forEach(([x, y], i) => { m.box(x, y, FZ, 24, 4, 3, BLK, .5, .8); m.text('B' + (i + 1), x - 3, y, FZ + 1.55, 2.8, '#ffffff'); });
    m.box(TX, TY - 380, TZ + 90, 210, 9, 170, WOOD, 1); add({ mesh: m, id: 'more' }); }
  /* compressor with a switch board of its own, and the legs of the table */
  M.air_compressor().parts.forEach(p => add({ ...p, base: move(CX, CY, CZ) })); { const S = [-566, BY], pz = -2.5 + 40.6 + 12, m = new Mesh(); T.board().forEach(q => add({ ...q, id: 'c_' + q.id, base: on(move(S[0] - T.BX, S[1] - T.BY, -2.5 - T.WALL), q.base) }));
    T.pipe(m, [[S[0] + 17, S[1] - 34, pz], [S[0] + 17, S[1] - 80, pz], [S[0] + 14, -420, 60], [-540, -600, 92], [-470, -678, 140], [MAINS[0] - 90, MAINS[1] + 32, MAINS[2]], [MAINS[0] - 24, MAINS[1] + 3, MAINS[2]], MAINS], 4.2, BLK, 18); add({ mesh: m, id: 'c_cable' });
    const l = new Mesh(); for (const x of [-92, 92]) for (const z of [-72, 72]) l.box(TX + x, (CY + TY - 384) / 2, TZ + 90 + z, 14, TY - 384 - CY, 14, WALL, .8); add({ mesh: l, id: 'legs' }); }
  { const m = new Mesh(); m.in(g => g.turn([[8.6, -2], [8.6, 5], [7.4, 6.4], [0, 6.6]], GREEN, 32), rot(0, -H)); add({ mesh: m, id: 'btn', base: move(TX + 96, TY + 47, TZ + 90) }); }
  for (const [id, k, from, to, ...way] of HOSE) { const m = new Mesh(), P = way.map(w => bk.bend(w, 26)), L = P.flat(); P.forEach(p => bk.skin(m, p, 4, k, 18)); add({ mesh: m, id: 'w_' + id }); list.push({ id: 'w_' + id, net: id === 'HA' ? 'ha' : 'hb', from, to, a: L[0], b: L[L.length - 1], L, r: 4 }); }
  { const m = new Mesh(); m.box(-149, -343.75, 14, 256, 2.5, 34, PL, .3); add({ mesh: m, id: 'ledge' }); }
  /* a wire that goes up in front takes a lower lane, so that no wire goes through another */
  const rank = new Map(CABLE.flatMap(c => c[5]).sort((a, b) => (a[3] - 1) % 8 - (b[3] - 1) % 8).map((c, i) => [c[0], i]));
  for (const [id, e, r, way, R, cores] of CABLE) {
    const A = move(e, -345, -1); gland.gland().forEach(p => add({ ...p, id: `en_${id}.${p.id}`, base: on(A, p.base) }));
    const C = bk.bend([[e, -322, 14], ...way], R), m = new Mesh(); bk.skin(m, C, r, SHEATH, 16); add({ mesh: m, id: 'cable_' + id });
    cores.forEach(([w, kind, term, p, name], j) => {
      const L = inside(e + (j - (cores.length - 1) / 2) * 2.2, term, p, rank.get(w)), g = new Mesh(), t = L[L.length - 1]; bk.skin(g, L, .95, CORE[kind], 9); bk.skin(g, [[t[0], t[1], t[2] + 3], [t[0], t[1], t[2] + 11]], 1.3, SLEEVE, 12); add({ mesh: g, id: 'w_' + w });
      const P = [...L.slice().reverse(), ...C.slice(1)], end = P[P.length - 1], out = kind === 'br' || kind === 'out', T1 = `${term}: ${p} (${term === 'EL9184' ? kind === 'br' ? '+24 V' : '0 V' : p > 8 ? 'output ' + (p - 8) : 'input ' + p})`; if (!out) P.reverse();
      list.push({ id: 'w_' + w, net: kind, from: out ? T1 : name, to: out ? name : T1, a: out ? t : end, b: out ? end : t, L: P, r: 2 });
    });
  }
  return { ...D, parts, wires: list, r: 760, mid: [-20, -430, 60], sun: -.35, view: [.2, .12], tags: [] };
}
K.gripperStation = { TX, TY, TZ, AY, AZ, B1, B2, FZ, at }; M.schunk_gripper_station = station;
})();
