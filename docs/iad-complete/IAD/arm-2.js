/* IAD: arm 2 with the J2 shaft and rope tower, and the J3 drive on its top. Origin = J2 axis on the center line of the arm. */
(() => {
'use strict';
const { H, circ, inset, move, on, rot, warn } = window.STModel.kit;
const IAD = window.STModel.IAD, { CONFIG: C, D, M, K } = IAD, { box, cyl, ring, screws, ringPts, flat, part } = K;
IAD.arm2 = () => {
  const a = C.arm2, L = a.length, { h1, h2, hy } = D, w = a.width, tx0 = 95, tx1 = tx0 + a.taper, tx2 = L - 100, yb = D.yb3, [m3x, m3z] = D.m3, gp = C.motors.guardPlate, gz = 25.5 + gp / 2;
  return [
    part('j2Shaft', m => {
      const y0 = D.yb2 - 116, y1 = hy + 38; ring(m, ...D.shaft.j2, y1 - y0, M.steel, 0, (y0 + y1) / 2, 0); ring(m, 200, 232, 6, M.graphite, 0, D.yb2 - 40, 0, 'y', 56);
      for (let i = 0; i < 3; i++) { const g = i / 3 * 4 * H + .5; box(m, 172, 6, 14, M.graphite, Math.cos(g) * 119, D.yb2 - 40, -Math.sin(g) * 119, rot(1, g)); }
    }),
    part('j2DrivenPulley', m => K.pulley(m, C.teeth.j2b, 38, M.pulley, false, D.shaft.j2[1]), on(move(0, D.yb2, 0), rot(1, Math.atan2(D.m2[1], -D.m2[0]) + K.phase(2, D.rp.j2a, D.rp.j2b, D.C2)))),
    part('j2Tower', m => {
      const y = D.B2y, x = D.R2, b = h1 + 2; K.keeper(m, D.R2, 30, 70, 200); box(m, 50, y + 40 - b, 80, M.guard, 230 - x, (y + 40 + b) / 2 - y, 0);
      [29.5, -29.5].forEach(z => box(m, 200, 60, 8, M.guard, 150 - x, 0, z)); /* wedge foot, the beam is sloped here */ const top = q => h1 - (q - tx0) * (h1 - h2) / (tx1 - tx0); m.slab([[170 - x, top(170) - y], [290 - x, top(290) - y], [290 - x, b - y], [170 - x, b - y]], -60, 60, M.graphite); screws(m, [[185, 50], [185, -50], [275, 50], [275, -50]].map(([q, z]) => [q - x, b - y, z]), 8);
    }, move(D.R2, D.B2y, 0)),
    ...IAD.real('tractel_csb012', 'j2Tower_wheel', null, move(D.R2, D.B2y, 0))
    /* rope tension sensor on the rope of arm 2: here the rope never moves sideways; plate on the tower */
    ,...IAD.real('ato_zl107', 'tensionSensor', 'arm2', move(345, D.line2 - 7.5, -13.5)), part('tensionBracket', m => {
      /* one welded bracket: foot plate with four M8 on the tower, plate 8 mm that grows out of it, rib behind; the housing of the sensor goes through its round window */
      const x0 = 255, y0 = D.line2 - 7.5, cx = 345, zb = -32, zf = -24;
      box(m, 10, 206, 80, M.guard, x0 + 5, 567, 0); [[655, 24], [655, -10], [485, 24], [485, -10]].forEach(([y, z]) => screws(m, [[x0 + 10, y, z]], 8, rot(2, -H)));
      const P = [[x0 + 10, 464], [x0 + 26, 464], [404, y0 - 58], [418, y0 - 38], [418, y0 + 30], [408, y0 + 40], [x0 + 42, y0 + 40], [x0 + 10, 662]];
      K.plate(m, P, zb, zf, M.guard, 1, [circ(23, 40, cx, y0), circ(17, 32, 296, 566)]);
      /* rib behind the plate, along its lower edge */
      const a = [x0 + 10, 497], b = [398, y0 - 46], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.atan2(b[1] - a[1], b[0] - a[0]); m.in(q => q.slab([[0, zb], [0, zb - 26], [l * .5, zb - 22], [l, zb]].map(([u, z]) => [u, -z]).reverse(), -3, 3, M.guard, { b: .5, b0: .5 }), move(a[0], a[1], 0), rot(2, g), rot(0, -H));
      /* four M4 through the sensor, washer and nut behind */
      [[28, 26], [-28, 26], [28, -26], [-28, -26]].forEach(([u, v]) => { screws(m, [[cx + u, y0 + v, -19.4]], 4, rot(0, H)); cyl(m, 5.5, 1, M.steel, cx + u, y0 + v, zb - .5, 'z', 16); cyl(m, 4, 3.5, M.steel, cx + u, y0 + v, zb - 2.7, 'z', 6); });
      m.in(q => { q.slab(window.STModel.kit.rr(66, 18, 2), 0, .5, M.white); q.text('ROPE LOAD', 0, 0, .7, 8, '#16191c'); }, move(341, 635, zf));
      /* clips of the cable */
      const clip = (x, y, z) => { if (IAD.raw) return; box(m, 13, 10, 2, M.black, x, y, z - .5); m.in(q => q.turn([[2.6, -5], [4.2, -5], [4.2, 5], [2.6, 5], [2.6, -5]], M.black, 16), move(x - 3, y, z - 3.5), rot(0, -H)); cyl(m, 2.4, 2, M.steel, x + 4, y, z - 2, 'z', 10); };
      clip(303, 712, zb); [500, 380, 260].forEach(y => clip(243, y, -40)); }),
    part('arm2Beam', m => {
      ring(m, D.shaft.j2[1], 120, C.arm1.depth, M.paint); m.slab(inset([[tx0, -h1], [tx1, -h2], [tx2, -h2], [tx2, h2], [tx1, h2], [tx0, h1]], -3), -w / 2 - 3, w / 2 + 3, M.paint, { b: 3, b0: 3 });
      box(m, (tx2 - tx1) * .8, 2, 3, M.white, (tx1 + tx2) / 2, 0, w / 2 + 3.5);
      const sign = (x, l, h) => { box(m, l, h, .5, M.black, x, 0, w / 2 + 5.3); box(m, l - .06 * h, h * .94, .5, M.yellow, x, 0, w / 2 + 5.6); }, z = w / 2 + 6.1;
      sign(tx2 - 260, 260, 90); m.text('SWL 10 kg', tx2 - 260, 0, z, 30, '#111111'); sign(tx1 + 200, 300, 70); warn(m, tx1 + 78, 0, z, 30, M.black); m.text('KEEP CLEAR', tx1 + 222, 0, z, 23, '#111111');
    }),
    part('arm2Tray', m => { const x0 = 385, x1 = L - 170, l = x1 - x0, x = (x0 + x1) / 2, z = -(w / 2 + 26); box(m, l, 3, 44, M.tray, x, -36, z); box(m, l, 26, 3, M.tray, x, -24, z - 22); box(m, l, 10, 3, M.tray, x, -32, z + 22); }),
    part('arm2Tip', m => { ring(m, 47.5, 105, 2 * h2 + 20, M.graphite); }, move(L, 0, 0)), ...IAD.real('skf_6012', 'j3Bearing6012_1', 'arm2', move(L, h2 - 17, 0), K.Y), ...IAD.real('skf_6012', 'j3Bearing6012_2', 'arm2', move(L, -h2 - 1, 0), K.Y), ...IAD.real('skf_51112', 'j3Thrust51112', 'arm2', move(L, h2 - 7, 0)), part('j3Spacer', m => ring(m, 40, 47.4, 1, M.steel, 0, h2 - 7.5, 0), move(L, 0, 0)),
    /* motor plate of J3: 21.5 mm higher than in the page; it stands on one post on the beam, one post on the tip housing and an angle on the side of the beam. Origin = J3 axis */
    part('j3MotorPlate', m => {
      const y2 = C.motors.j3Out + 19.5 - D.hc, y1 = y2 - C.motors.j3Plate, p = [m3x - 66, 48], q = [53, 76], z0 = w / 2 + 3;
      flat(m, [[m3x - 80, 36], [m3x + 45, 36], [q[0] + 8, q[1] - 11], [q[0] + 11, q[1] + 8], [m3x + 52, 137], [m3x - 80, 137]], y1, y2, M.alu, .5, [circ(33.2, 40, m3x, m3z)]);
      cyl(m, 8, y1 - h2 - 3, M.steel, p[0], (y1 + h2 + 3) / 2, p[1]); cyl(m, 7, y1 - h2 - 10, M.steel, q[0], (y1 + h2 + 10) / 2, q[1]);
      box(m, 30, y1 + 66, 10, M.alu, m3x - 65, (y1 - 66) / 2, z0 + 5); screws(m, [[m3x - 65, 20, z0 + 10], [m3x - 65, -30, z0 + 10]], 6, rot(0, H));
      screws(m, ringPts(8, 39.5, y1).map(s => [s[0] + m3x, s[1], s[2] + m3z]), 4, rot(0, 2 * H));
    }, move(L, 0, 0)),
    part('j3DriverPulley', m => K.pulley(m, C.teeth.j3a, 28, M.alu, true, D.stub.j3), on(move(L + m3x, yb, m3z), rot(1, Math.atan2(m3z, -m3x) + K.phase(1, D.rp.j3a, D.rp.j3b, D.C3)))),
    part('j3Belt', m => K.belt(m, D.rp.j3a, D.rp.j3b, D.C3, C.belts.j3[1]), on(move(L + m3x, yb, m3z), rot(1, Math.atan2(m3z, -m3x)))),
    /* drop sheave; its cheek plates are 5 mm, not 8, to give the J3 motor room. Three posts carry its foot, in the page the J3 motor plate did that */
    part('j3SheaveA', m => {
      const y = D.A3y, h = y - h2 - 58, f = x => x + D.R3; K.keeper(m, D.R3, 30, -20, 110); [gz, -gz].forEach(z => { box(m, 60, h, gp, M.guard, f(-135), -h / 2, z); box(m, 120, 50, gp, M.guard, f(-105), 0, z); });
      box(m, 70, 10, 70, M.guard, f(-135), h2 + 63 - y, 0); [[-160, 25], [-160, -25], [-110, -25]].forEach(([x, z]) => cyl(m, 7, 55, M.steel, f(x), h2 + 30.5 - y, z));
    }, move(L - D.R3, D.A3y, 0)),
    ...IAD.real('tractel_csb012', 'j3SheaveA_wheel', null, move(L - D.R3, D.A3y, 0))
  ];
};
window.STModel.MODELS.iad_arm2 = () => ({ parts: IAD.put(IAD.arm2(), 'arm2'), r: 950, mid: [2460, 2880, 0], view: [-.55, .28], tags: [] });
})();
