/* SEW-EURODRIVE MOVIDRIVE modular: complete drive systems with 1, 2, 3 and 4 axes, put together from the models in this folder. Line choke, line filter, power supply module with the axis modules at its right (the largest first), braking resistor, gear motors, cables. The parts have their real size; the mounting plate, the places on it and the cables are chosen here, this is no wiring plan. No CAD file and no logo of the maker. Load it after viewer.js and all other files of this folder. MIT License. */
(() => {
'use strict';
const { H, ID, Mesh, mat, move, on, rot, rr } = window.STModel.kit, MO = window.STModel.MODELS;
const WALL = rot(0, H);   // a part that stands on its base is now on the wall
const TOP = 185, BENCH = -585, MID = 52;   // height of the shelf and of the bench, middle of the plate; y = 0 and z = 0 are the mounting point of the modules
/* axis: axis module, gear motor, half height of the flange, x of the gear motor where its block stands and half height there */
const AXES = [['0080', 'sew_p5cg42', 72.5, 300, 59.5], ['0040', 'sew_p5cg32', 59, 262, 48.5], ['0020', 'sew_p5cg22', 48.5, 258, 48.5], ['0020', 'sew_p5cg22', 48.5, 258, 48.5]];
function sewSystem(n) {
  const parts = [], b = new Mesh(), c = new Mesh(), tags = [], made = {}, motors = [];
  const PLATE = mat('#dfe2e0', 0, .55), ALU = mat('#c4c9cc', .8, .4), DUCT = mat('#a3a8aa', 0, .6), DUCT2 = mat('#8f9597', 0, .6), WOOD = mat('#6b7278', 0, .7), RUB = mat('#25282b', 0, .75), COP = mat('#c98b52', 1, .3), WHT = mat('#f3f4f2', 0, .5);
  const ORG = mat('#e8701a', 0, .5), BLK = mat('#1d1f22', 0, .55), PE = mat('#5d9f2c', 0, .5), RD = mat('#c62d20', 0, .5), GRN = mat('#2f8f5a', 0, .5), TIN = mat('#d5d9db', 1, .28), GAP = mat('#15181b', 0, .8);
  const use = (key, at, id) => { const D = made[key] || (made[key] = MO[key]()); D.parts.forEach(q => parts.push({ mesh: q.mesh, base: on(at, q.base || ID()), ...(q.id ? { id: q.id + id } : {}) })); return D; };
  const box = (x0, x1, y0, y1, z0, z1, k, r = 0) => b.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, k, r);
  /* mounting plate on two feet, shelf for the resistor, bench */
  box(MID - 390, MID + 390, BENCH, TOP, -3, 0, PLATE); box(MID - 390, MID + 390, TOP - 3, TOP, 0, 112, PLATE); [-1, 1].forEach(s => { const x = MID + s * 389; box(x - 1.5, x + 1.5, TOP - 40, TOP, 0, 112, PLATE); });
  box(MID - 430, MID + 430, BENCH - 22, BENCH, -30, 800, WOOD, 2);
  /* two cable ducts with slots */
  const duct = y => { box(MID - 375, MID + 375, y, y + 40, 0, 50, DUCT, .6); for (let x = MID - 368; x < MID + 370; x += 12.5) { box(x, x + 5, y - .3, y + 7, 12, 50.3, DUCT2); box(x, x + 5, y + 33, y + 40.3, 12, 50.3, DUCT2); } }; duct(125); duct(-510);
  const label = (s, x, y, z, h, w) => { box(x - w / 2, x + w / 2, y - h, y + h, z - 1, z + .4, WHT); b.text(s, x, y, z + .7, h, '#202428'); };
  /* choke above the filter: its terminals look down to the line side of the filter */
  const XL = -112, YC = 20, YF = -215; use('sew_nd0300_503', on(move(XL, YC, 0), WALL)); use('sew_nf0420_513', on(move(XL, YF, 0), rot(2, -H), WALL));
  use('sew_mdp90a_0100', ID()); use('sew_bw047_010_t', move(MID - 374, TOP, 56));
  label('ND0300', XL, 145, 50, 8, 58); label('MDP90A', 15, 145, 50, 8, 56); label('NF0420', XL, -490, 50, 8, 58); label('BW047', MID + 300, TOP - 14, 112, 8, 60);
  tags.push([[XL, YC, 145], 'choke'], [[XL, YF, 97], 'filter'], [[15, -181, 250], 'supply'], [[MID, TOP + 120, 60], 'resistor']);
  /* mains: cable, wires to the choke, choke to filter, filter to power supply */
  c.tube([[XL - 95, 128, 26], [XL - 96, 80, 40], [XL - 94, -20, 80], [XL - 82, -58, 110], [XL - 66, -62, 120]], 7, BLK, 12);
  const W = [['#7a4a2a', -46, -34], ['#22252a', -6, 6], ['#8b9196', 34, 46]].map(([k, i, o]) => [mat(k, 0, .5), i, o]);
  W.forEach(([k, i, o], j) => { c.tube([[XL - 68, -62, 118 + j * 3], [XL - 50 + j * 14, -66 - j * 3, 124 + j * 2], [XL + i, -52, 123], [XL + i, -22, 122.5]], 2.2, k, 8); c.tube([[XL + o, -22, 122.5], [XL + o, -48, 121], [XL + o * .5, -72, 98], [XL - 9 + j * 9 + 7, -92, 74], [XL - 9 + j * 9 + 7, -100, 72]], 2.2, k, 8); });
  c.tube([[XL + 6, YF - 126, 72], [XL + 6, YF - 160, 74], [XL + 22, YF - 200, 84], [XL + 70, YF - 214, 92], [-12, YF - 206, 92], [6, YF - 186, 84], [6.5, -372, 77], [6.5, -358, 76.5]], 6.5, BLK, 12);
  /* braking resistor: from below the power supply around the left side to the gland */
  c.tube([[6.5, -358, 102.5], [6.5, -378, 104], [2, -412, 112], [-14, -440, 78], [-22, -458, 38], [-22, -478, 28]], 5.5, BLK, 12);
  box(-30, -14, -470.2, -469.6, 20, 37, GAP); c.tube([[MID + 340, 150, 26], [MID + 372, 154, 40], [MID + 384, 175, 128], [MID + 372, TOP + 34, 140], [MID + 346.5, TOP + 43, 122], [MID + 346.5, TOP + 43, 102]], 5.5, BLK, 12);
  /* rail for the protective conductors */
  box(-60, 45 + 60 * n + 30, -545, -533, 8, 13, COP, .4); [-50, 45 + 60 * n + 20].forEach(x => box(x - 5, x + 5, -547, -531, 0, 8, RUB));
  /* protective conductor: ring lug under the screw of the module, down along the wall, through the duct, clamp on the copper rail */
  const earth = (x, y, z, front) => {
    b.in(m => { m.turn([[4.2, 0], [6.6, 0], [6.6, 1.2], [4.2, 1.2], [4.2, 0]], TIN, 28); m.box(0, -9, .6, 6, 6, 1.2, TIN); }, move(x, y, z)); b.in(m => m.rod(3.1, 0, 10, TIN, 16, .3), move(x, y - 10, z + 1.6), rot(0, H));
    const d = front ? 30 : 14; c.tube(front ? [[x, y - 18, z + 1.6], [x, y - 40, z + 1.6], [x, y - 72, z - 12], [x, -446, d + 34], [x, -462, d + 3], [x, -478, d]] : [[x, y - 18, z + 1.6], [x, y - 34, z + .6], [x, y - 60, d], [x, -450, d], [x, -478, d]], 2.6, PE, 10);
    box(x - 4.5, x + 4.5, -470.2, -469.6, d - 5, d + 5, GAP); box(x - 4.5, x + 4.5, -510.4, -509.8, 9, 20, GAP);
    c.tube([[x, -505, 15], [x, -518, 15], [x, -526, 15], [x, -536, 15]], 2.6, PE, 10); box(x - 5.5, x + 5.5, -546, -532, 12.5, 18.5, ALU, .5); b.in(m => { m.rod(2.6, 0, 1.6, TIN, 18, .3); m.box(0, 0, 1.6, 3.8, .7, .2, GAP); }, move(x, -541, 18.4));
  };
  earth(28, -350.3, 133.4, 1);
  /* axes */
  for (let i = 0; i < n; i++) {
    const [amps, motor, hf, xb, hb] = AXES[i], X = 60 * (i + 1), mx = MID + (i - (n - 1) / 2) * 195, my = BENCH + 14 + hf, mz = 775;
    use('sew_mda90a_' + amps, move(X, 0, 0)); label('-' + amps, X + 15, 145, 50, 8, 52); label('AXIS ' + (i + 1), X + 15, -490, 50, 8, 52); earth(X + 15, -359, 20.5);
    const at = on(move(mx, my, mz), rot(1, H)), D = use(motor, at, i + 1), J = (x, y, z) => [mx + z, my + y, mz - x]; motors.push({ id: 'shaft' + (i + 1), base: at, ratio: D.ratio, drive: amps });
    /* block under the gear motor, and its number on the bench */
    { const w = 2 * hb - 20; box(mx - w / 2, mx + w / 2, BENCH, my - hb + 1, mz - xb - 34, mz - xb + 34, RUB, 1); box(mx - hf * .7, mx + hf * .7, BENCH, my - hf * .82, mz - 48, mz - 20, RUB, 1); }
    b.in(m => { m.slab(rr(74, 22, 2), 0, .5, WHT, {}); m.text('AXIS ' + (i + 1), 0, 0, .8, 12, '#202428'); }, move(mx, BENCH, mz + 6), rot(0, -H));
    /* hybrid cable: from the plug of the motor to the lower side of the axis module */
    const q = J(...PLUG[motor]), X2 = X + 6;
    c.tube([q, [q[0], q[1], q[2] - 40], [q[0] + (X2 - q[0]) * .03, q[1] - 20, q[2] - 80], [q[0] + (X2 - q[0]) * .15, BENCH + 40, q[2] - 130], [q[0] + (X2 - q[0]) * .5, BENCH + 12, 210], [X2 + 4, BENCH + 36, 128], [X2 + 2, -500, 104], [X2, -430, 92], [X2, -378, 91], [X2, -358, 91]], 6.2, ORG, 12);
    c.tube([[X2, -436, 98], [X2, -420, 100], [X2 - 1, -402, 118], [X2 - 3, -378, 145], [X2 - 3, -358, 148.5]], 3, ORG, 10);
    b.in(m => m.turn([[6, 0], [7.6, 1], [10, 9], [10, 27], [9.2, 29], [0, 29]], BLK, 28), move(X2 + .6, -454, 95.5), rot(0, -H));   // sleeve where the thin branch leaves the hybrid cable
    /* module bus on top: from X30 OUT of the module at the left to X30 IN */
    const y0 = i ? -10.5 : -16.1, u = X - 60 + .1; [[u, y0, 177, RD], [X + .1, -10.5, 155, BLK]].forEach(([x, y, z, k]) => c.box(x, y + 9, z, 11, 20, 8.5, k, .8, 1));
    c.tube([[u, y0 + 18, 177], [u, 36, 177], [u + 12, 60, 173], [X - 12, 61, 159], [X, 38, 155], [X, 6, 155]], 3, GRN, 10);
    tags.push([[X + 15, -159, 264], 'axis' + (i + 1)], [[mx, my + hb, mz - xb], 'motor' + (i + 1)]);
  }
  parts.push({ mesh: b }, { mesh: c });
  return { axes: n, motors, parts, r: 600, mid: [MID, -235, 330], view: [-.42, .24], tags };
}
/* where the cable leaves the plug of the motor */
const PLUG = { sew_p5cg42: [306, 94.3, 16], sew_p5cg32: [270, 79.9, 15.5], sew_p5cg22: [266, 79.9, 15.5] };
for (let n = 1; n <= 4; n++) MO['sew_system_' + n] = () => sewSystem(n);
})();
