/* SEW-EURODRIVE MOVIDRIVE modular: complete drive systems with 1, 2, 3 and 4 axes, put together from the models in this folder. Fuses, line contactor, line choke, line filter, 24 V supply, power supply module with the axis modules at its right (the largest first), braking resistor, gear motors, cables. The SEW parts have their real size; fuses, contactor and 24 V supply are drawn in a usual size, not after a product. The order of the parts, the connections behind the covers and the 100 mm of free space follow the operating instructions 33349126 and 29134250; the places on the plate and the ways of the cables are chosen here, this is no wiring plan. No CAD file and no logo of the maker. Load it after viewer.js and all other files of this folder. MIT License. */
(() => {
'use strict';
const { H, ID, Mesh, mat, move, on, rot, rr } = window.STModel.kit, MO = window.STModel.MODELS;
const WALL = rot(0, H);   // a part that stands on its base is now on the wall
const TOP = 330, BENCH = -585, MID = 52;   // height of the roof and of the bench, middle of the plate; y = 0 and z = 0 are the mounting point of the modules
/* axis: axis module, gear motor, half height of the flange, x of the gear motor where its block stands and half height there */
const AXES = [['0080', 'sew_p5cg42', 72.5, 300, 59.5], ['0040', 'sew_p5cg32', 59, 262, 48.5], ['0020', 'sew_p5cg22', 48.5, 258, 48.5], ['0020', 'sew_p5cg22', 48.5, 258, 48.5]];
function sewSystem(n) {
  const parts = [], b = new Mesh(), c = new Mesh(), tags = [], made = {}, motors = [];
  const PLATE = mat('#c6cccf', .55, .5), ROOF = mat('#d9dcda', 0, .5), ALU = mat('#c4c9cc', .8, .4), DUCT = mat('#a3a8aa', 0, .6), DUCT2 = mat('#8f9597', 0, .6), WOOD = mat('#6b7278', 0, .7), RUB = mat('#25282b', 0, .75), COP = mat('#c98b52', 1, .3), WHT = mat('#f3f4f2', 0, .5);
  const ORG = mat('#e8701a', 0, .5), BLK = mat('#1d1f22', 0, .55), PE = mat('#5d9f2c', 0, .5), RD = mat('#c62d20', 0, .5), GRN = mat('#2f8f5a', 0, .5), TIN = mat('#d5d9db', 1, .28), GAP = mat('#15181b', 0, .8), PEB = mat('#9fb86a', .6, .4), MARK = mat('#ff7a1a', 0, .45);
  const use = (key, at, id) => { const D = made[key] || (made[key] = MO[key]()); D.parts.forEach(q => parts.push({ mesh: q.mesh, base: on(at, q.base || ID()), ...(q.id ? { id: q.id + (id || parts.length) } : {}) })); return D; };
  const box = (x0, x1, y0, y1, z0, z1, k, r = 0) => b.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, k, r);
  /* galvanized mounting plate, roof of the cabinet above it (the resistor gets hot: it stands outside, far from the plastic ducts), bench */
  box(MID - 390, MID + 390, BENCH, TOP - 3, -3, 0, PLATE); box(MID - 392, MID + 392, TOP - 3, TOP, -4, 170, ROOF); box(MID - 392, MID + 392, TOP - 26, TOP - 3, 168, 170, ROOF);
  { const x = MID, y = TOP - 14; box(x - 62, x + 62, y - 9, y + 9, 169, 170.5, mat('#f2c21a', 0, .5)); b.text('HOT  250 \u00b0C', x, y, 170.8, 10, '#202428'); }
  box(MID - 430, MID + 430, BENCH - 22, BENCH, -30, 800, WOOD, 2);
  /* two cable ducts with slots */
  const duct = y => { box(MID - 375, MID + 375, y, y + 40, 0, 50, DUCT, .6); for (let x = MID - 368; x < MID + 370; x += 12.5) { box(x, x + 5, y - .3, y + 7, 12, 50.3, DUCT2); box(x, x + 5, y + 33, y + 40.3, 12, 50.3, DUCT2); } }; duct(125); duct(-510);
  const label = (s, x, y, z, h, w) => { box(x - w / 2, x + w / 2, y - h, y + h, z - 1, z + .4, WHT); b.text(s, x, y, z + .7, h, '#202428'); };
  /* choke above the filter: its terminals look down to the line side of the filter */
  const XL = -112, YC = 20, YF = -215; use('sew_nd0300_503', on(move(XL, YC, 0), WALL)); use('sew_nf0420_513', on(move(XL, YF, 0), rot(2, -H), WALL));
  use('sew_mdp90a_0100', ID()); use('sew_bw047_010_t', move(MID - 374, TOP, 56));
  label('ND0300', XL, 145, 50, 8, 58); label('MAINS', -285, 145, 50, 8, 56); label('MDP90A', 15, 145, 50, 8, 56); label('NF0420', XL, -490, 50, 8, 58); label('BW047', MID + 300, TOP - 14, 170, 8, 60);
  tags.push([[XL, YC, 145], 'choke'], [[XL, YF, 97], 'filter'], [[15, -181, 250], 'supply'], [[MID, TOP + 120, 60], 'resistor']);
  /* mains: cable, wires to the choke, choke to filter, filter to power supply */
  const F = -300, FB = -250, K = -290, PS = -280, LB = mat('#e4e6e3', 0, .5), DG = mat('#2b2f33', 0, .5), DBL = mat('#27408f', 0, .5), LED = mat('#38d860', 0, .25), rail = (x0, x1, y) => { box(x0, x1, y - 17.5, y + 17.5, 0, 1.2, ALU); box(x0, x1, y - 13, y + 13, 1.2, 7, ALU); };
  const face = (t, x, y, z, h, k = '#202428') => b.text(t, x, y, z, h, k), gland = (x, z) => { b.in(m => { m.rod(12, 0, 7, RUB, 6, .6); m.rod(12, -11, -3, RUB, 6, .6); }, move(x, TOP, z), rot(0, -H)); };
  /* fuses F1 for the line and F2 for the 24 V supply, contactor K1, 24 V supply */
  rail(-335, -225, 60); rail(-335, -240, -62); rail(-335, -240, -212);
  const fuse = (x, n, name) => { for (let i = 0; i < n; i++) { const u = x + (i - (n - 1) / 2) * 17.8; box(u - 8.7, u + 8.7, 18, 102, 7, 52, LB, .6); box(u - 8.7, u + 8.7, 38, 82, 52, 68, LB, .8); box(u - 5, u + 5, 54, 68, 68, 76, DG, .8); [26, 94].forEach(y => b.in(m => { m.rod(3, 0, .8, TIN, 16, .1); m.box(0, 0, .8, 4.4, .8, .2, GAP); }, move(u, y, 52))); } face(name, x - (n - 1) * 8.9, 75.5, 68.4, 6); };
  fuse(F, 3, 'F1'); fuse(FB, 2, 'F2');
  box(K - 22.5, K + 22.5, -102, -22, 7, 62, DG, .8); box(K - 22.5, K + 22.5, -90, -34, 62, 88, LB, 1); box(K - 9, K + 9, -70, -52, 88, 90, DG, .5); face('K1', K, -43, 88.4, 7); [-15, 0, 15].forEach(u => [-28, -96].forEach(y => b.in(m => { m.rod(3.4, 0, .8, TIN, 16, .1); m.box(0, 0, .8, 5, .8, .2, GAP); }, move(K + u, y, 62))));
  box(PS - 27, PS + 27, -274, -150, 7, 110, mat('#aeb5b9', .6, .45), .8); box(PS - 27, PS + 27, -274, -150, 110, 118, DG, .8); face('24 V DC', PS, -196, 118.4, 9, '#f1f3f4'); box(PS - 14, PS - 9, -218, -213, 118, 119, LED); for (let i = 0; i < 4; i++) [-160, -264].forEach(y => box(PS - 21 + i * 14 - 4, PS - 21 + i * 14 + 4, y - 4, y + 4, 118, 118.6, GAP));
  /* mains cable through the roof into the duct, down to F1 and F2 */
  gland(-324, 28); c.tube([[-324, TOP + 90, 28], [-324, TOP + 20, 28], [-324, TOP - 20, 28], [-318, 250, 28], [-309, 200, 28], [-309, 163, 28]], 7.5, BLK, 12); box(-319, -299, 164.7, 165.3, 17, 39, GAP);
  const COL = ['#7a4a2a', '#22252a', '#8b9196'].map(k => mat(k, 0, .5)), BL = mat('#4a90d9', 0, .5);
  COL.forEach((k, j) => { const x = F + (j - 1) * 17.8, y = K + (j - 1) * 15; c.tube([[x, 128, 38], [x, 118, 40], [x, 108, 44], [x, 97, 50]], 2.4, k, 8); c.tube([[x, 23, 50], [x, 8, 54], [y, -8, 62], [y, -26, 62]], 2.4, k, 8); });
  [[COL[0], -8.9], [BL, 8.9]].forEach(([k, d], j) => { const x = FB + d; c.tube([[x, 128, 38], [x, 118, 40], [x, 108, 44], [x, 97, 50]], 1.8, k, 8); c.tube([[x, 23, 50], [x, 6, 52], [-255 + j * 6, -20, 40], [-255 + j * 6, -105, 40], [PS + 7 + j * 14, -128, 80], [PS + 7 + j * 14, -140, 114], [PS + 7 + j * 14, -158, 118]], 1.8, k, 8); });
  /* 24 V: from the supply through the lower duct to X5 of the power supply module, behind its cover */
  [0, 1].forEach(j => { const x = PS - 21 + j * 14, u = -46 + j * 5, a = -9 + j * 4.5; c.tube([[x, -266, 118], [x, -284, 118], [x, -320, 80], [x, -400, 32], [x, -478, 30]], 1.9, DBL, 8); c.tube([[u, -478, 40], [u, -462, 46], [u + 4, -440, 120], [a - 8, -412, 205], [a, -372, 238], [a, -338, 240], [a, j ? -290 : -280, 239], [a, j ? -268 : -258, 238], [3.8, j ? -262 : -251, 233]], 1.9, DBL, 8); box(x - 4, x + 4, -470.2, -469.6, 26, 34, GAP); }); box(-50, -37, -470.2, -469.6, 36, 44, GAP);
  const W = [['#7a4a2a', -46, -34], ['#22252a', -6, 6], ['#8b9196', 34, 46]].map(([k, i, o]) => [mat(k, 0, .5), i, o]);
  W.forEach(([k, i, o], j) => { c.tube([[K + (j - 1) * 15, -97, 62], [K + (j - 1) * 15, -114, 66], [K + 22 + j * 7, -128 + j * 3, 84], [XL - 100 + j * 5, -112 + j * 5, 116], [XL + i - 26, -80 + j * 4, 128], [XL + i, -52, 124], [XL + i, -22, 122.5]], 2.4, k, 8); c.tube([[XL + o, -22, 122.5], [XL + o, -48, 121], [XL + o * .5, -72, 98], [XL - 9 + j * 9 + 7, -92, 74], [XL - 9 + j * 9 + 7, -100, 72]], 2.2, k, 8); });
  c.tube([[XL + 6, YF - 126, 72], [XL + 6, YF - 160, 74], [XL + 22, YF - 200, 84], [XL + 70, YF - 214, 92], [-12, YF - 206, 92], [6, YF - 186, 84], [6.5, -372, 77], [6.5, -358, 76.5]], 6.5, BLK, 12);
  /* braking resistor: from below the power supply around the left side to the gland */
  c.tube([[6.5, -358, 102.5], [6.5, -378, 104], [2, -412, 112], [-14, -440, 78], [-22, -458, 38], [-22, -478, 28]], 5.5, BLK, 12);
  box(-30, -14, -470.2, -469.6, 20, 37, GAP); gland(MID + 346.5, 140);
  c.tube([[MID + 346.5, TOP + 43, 102], [MID + 346.5, TOP + 43, 118], [MID + 346.5, TOP + 34, 136], [MID + 346.5, TOP, 140], [MID + 346.5, TOP - 50, 134], [MID + 346.5, 215, 60], [MID + 346.5, 185, 30], [MID + 346.5, 163, 28]], 5.5, BLK, 12); box(MID + 338, MID + 355, 164.7, 165.3, 20, 36, GAP);
  /* rail for the protective conductors */
  box(-60, 45 + 60 * n + 30, -545, -533, 8, 13, COP, .4); [-50, 45 + 60 * n + 20].forEach(x => { box(x - 6, x + 6, -548, -530, 0, 8, ALU); b.in(m => m.rod(4.5, 0, 3, TIN, 6, .3), move(x, -539, 13)); });   // metal feet: the rail is joined to the plate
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
    const at = on(move(mx, my, mz), rot(1, H)), D = use(motor, at, i + 1), J = (x, y, z) => [mx + z, my + y, mz - x]; motors.push({ id: 'shaft' + (i + 1), mark: 'mark' + (i + 1), ratio: D.ratio, drive: amps });
    /* orange line on the output flange, so that its angle can be seen; it turns with the flange */
    { const m = new Mesh(), r = [40, 31.5, 20, 20][i], f = D.parts.find(q => q.id === 'shaft'); m.box(0, r * .76, -.5, r * .16, r * .44, 1, MARK, .2); parts.push({ mesh: m, id: 'mark' + (i + 1), base: on(at, f.base) }); }
    /* block under the gear motor, and its number on the bench */
    { const w = 2 * hb - 20; box(mx - w / 2, mx + w / 2, BENCH, my - hb + 1, mz - xb - 34, mz - xb + 34, RUB, 1); box(mx - hf * .7, mx + hf * .7, BENCH, my - hf * .82, mz - 48, mz - 20, RUB, 1); }
    b.in(m => { m.slab(rr(74, 22, 2), 0, .5, WHT, {}); m.text('AXIS ' + (i + 1), 0, 0, .8, 12, '#202428'); }, move(mx, BENCH, mz + 6), rot(0, -H));
    /* hybrid cable: from the plug of the motor to the lower side of the axis module */
    const q = J(...PLUG[motor]), X2 = X + 6;
    c.tube([q, [q[0], q[1], q[2] - 40], [q[0] + (X2 - q[0]) * .03, q[1] - 20, q[2] - 80], [q[0] + (X2 - q[0]) * .15, BENCH + 40, q[2] - 130], [q[0] + (X2 - q[0]) * .5, BENCH + 12, 210], [X2 + 4, BENCH + 36, 128], [X2 + 2, -500, 104], [X2, -430, 92], [X2, -378, 91], [X2, -358, 91]], 6.2, ORG, 12);
    c.tube([[X2, -436, 98], [X2, -420, 100], [X2 - 1, -402, 118], [X2 - 3, -378, 145], [X2 - 3, -358, 148.5]], 3, ORG, 10);
    b.in(m => m.turn([[6, 0], [7.6, 1], [10, 9], [10, 27], [9.2, 29], [0, 29]], BLK, 28), move(X2 + .6, -454, 95.5), rot(0, -H));   // sleeve where the thin branch leaves the hybrid cable
    /* module bus on top: from X30 OUT of the module at the left to X30 IN */
    const y0 = i ? -10.5 : -16.1, u = X - 60 + .1; [[u, y0, 155, RD], [X + .1, -10.5, 177, BLK]].forEach(([x, y, z, k]) => c.box(x, y + 9, z, 11, 20, 8.5, k, .8, 1));
    c.tube([[u, y0 + 18, 155], [u, 36, 155], [u + 12, 60, 159], [X - 12, 61, 173], [X, 38, 177], [X, 6, 177]], 3, GRN, 10);
    /* data line of the motor (MOVILINK DDI, coaxial) to X16 */
    c.tube([[X2 + 2, -436, 97], [X2 + 4, -418, 102], [X + 24, -398, 116], [X + 32, -376, 113], [X + 32, -352, 110]], 1.8, BLK, 8); b.in(m => { m.rod(4.4, 0, 11, mat('#d8b25a', 1, .28), 20, .5); m.rod(3, 11, 17, BLK, 16, .4); }, move(X + 32, -339, 110), rot(0, H));
    /* bars behind the covers from the module at the left: X5 (24 V and GND), PE, X4 (DC link) */
    { const z = 231 + (i % 2) * 1.6, bar = (y, x, h, t, k) => { box(X - 60 + x - h / 2, X + x + h / 2, y - h / 2, y + h / 2, z, z + t, k, .3); }; bar(-250, 3.8, 7, 1.4, TIN); bar(-261, 3.8, 7, 1.4, TIN); bar(-277, 3.8, 10, 1.4, PEB); bar(-298, 16.7, 17, 1.5, COP); bar(-325, 16.7, 17, 1.5, COP); }
    tags.push([[X + 15, -159, 264], 'axis' + (i + 1)], [[mx, my + hb, mz - xb], 'motor' + (i + 1)]);
  }
  for (let i = 0; i <= n; i++) [[-250, 3.8, 2.8], [-261, 3.8, 2.8], [-277, 3.8, 3.8], [-298, 16.7, 5.4], [-325, 16.7, 5.4]].forEach(([y, x, w]) => b.in(m => { m.rod(w, -3, 2.4, TIN, 20, .4); [0, H].forEach(a => m.box(0, 0, 2.4, a ? .9 : w * 1.3, a ? w * 1.3 : .9, .3, GAP)); }, move(60 * i + x, y, 234)));
  b.text('+UZ', 34, -298, 232, 5, '#e8eaeb').text('-UZ', 34, -325, 232, 5, '#e8eaeb');
  tags.push([[F, 60, 76], 'fuse'], [[K, -62, 90], 'contactor'], [[PS, -212, 118], 'dc24']);
  parts.push({ mesh: b }, { mesh: c });
  return { axes: n, motors, parts, r: 675, mid: [MID, -165, 330], view: [-.42, .24], tags };
}
/* where the cable leaves the plug of the motor */
const PLUG = { sew_p5cg42: [306, 94.3, 16], sew_p5cg32: [270, 79.9, 15.5], sew_p5cg22: [266, 79.9, 15.5] };
for (let n = 1; n <= 4; n++) MO['sew_system_' + n] = () => sewSystem(n);
})();
