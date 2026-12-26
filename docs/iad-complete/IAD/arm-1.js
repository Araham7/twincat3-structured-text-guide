/* IAD: arm 1 with the hollow J1 shaft, the housing of J2 and the J2 drive. Origin = J1 axis on the center line of the arm. */
(() => {
'use strict';
const { H, PI, circ, inset, move, on, rot, size } = window.STModel.kit;
const IAD = window.STModel.IAD, { CONFIG: C, D, M, K } = IAD, { box, cyl, ring, screws, ringPts, flat, plate, part } = K;
IAD.arm1 = () => {
  const a = C.arm1, { h1, hy, hc } = D, w = a.width, t = a.plate, x2 = a.forward, ly = y => y - hc, yb = D.yb2, top = C.column.height;
  const xs = -a.rear - 120, xe = x2 - 160, L = xe - xs, Hh = a.depth;
  return [
    part('j1Shaft', m => { const y0 = ly(D.yb1 - 95), y1 = -h1 - 20; ring(m, ...D.shaft.j1, y1 - y0, M.steel, 0, (y0 + y1) / 2, 0); ring(m, 40, 75, 12, M.steel, 0, -h1 - 26, 0); }),
    part('j1DrivenPulley', m => K.pulley(m, C.teeth.j1b, 58, M.pulley, false, D.shaft.j1[1]), on(move(0, ly(D.yb1), 0), rot(1, H + K.phase(2, D.rp.j1a, D.rp.j1b, D.C1)))),
    part('j1Flange', m => {
      const f = a.flange / 2, e = f - 30; flat(m, [[-f, -f], [f, -f], [f, f], [-f, f]], -h1 - 20, -h1, M.graphite, 3, [circ(29, 40)]); const n = a.flangeBolts / 4, P = [];
      for (let i = 0; i < n; i++) { const u = -e + i * 2 * e / n; P.push([u, -h1, -e], [e, -h1, u], [-u, -h1, e], [-e, -h1, -u]); } screws(m, P, 10);
    }),
    /* lug under the edge of the flange: trips the two J1 switches and hits the hard stop */
    part('j1Lug', m => { /* cam: a plate screwed to the edge of the flange with two M8, the cam welded to it */ const e = a.flange / 2; box(m, 8, 19, 76, M.red, e + 4, -h1 - 10.2, 0); screws(m, [[e + 8, -h1 - 10.2, 26], [e + 8, -h1 - 10.2, -26]], 8, rot(2, -H)); m.in(g => g.slab([[e + .4, -h1 - 40], [e + 30, -h1 - 40], [e + 30, -h1 - 20], [e + 16, -h1 - 3], [e + .4, -h1 - 3]], -10, 10, M.red, { b: .8, b0: .8 })); box(m, 46, 76, 14, M.red, 600, -h1 - 38, 0); }),
    part('boom', m => {
      const f = a.channel, h = Hh / 2, U = [[0, -h], [f, -h], [f, -h + t], [t, -h + t], [t, h - t], [f, h - t], [f, h], [0, h]];
      [1, -1].forEach(s => m.in(g => g.slab(U, 0, L, M.paint), size(1, 1, s), move(xs, 0, w / 2), rot(1, H)));
      /* top and bottom plate with the hole for the cables on the J1 axis */
      [-h1, h1 - t].forEach(y => flat(m, [[xs, -w / 2], [xe, -w / 2], [xe, w / 2], [xs, w / 2]], y, y + t, M.paint, .5, [circ(29, 40)])); box(m, 10, Hh, w, M.graphite, xs - 5, 0, 0);
      for (let x = xs + 400; x < xe - 200; x += 450) box(m, 8, Hh - 2 * t, w - 2 * t, M.graphite, x, 0, 0);
      box(m, L * .6, 2, 3, M.white, xs + L * .45, 0, w / 2 + .5); [1, -1].forEach(s => m.in(g => g.text('I A D', 0, 0, 0, 54, '#ffffff'), move(xs + L * .42, 0, s * (w / 2 + 2.2)), rot(1, s > 0 ? 0 : PI)));
    }),
    part('armTrays', m => {
      const x0 = -a.rear + 150, x1 = a.trayEnd, l = x1 - x0, x = (x0 + x1) / 2, z = w / 2 + 26;
      box(m, l, 3, 44, M.tray, x, -36, z); box(m, l, 26, 3, M.tray, x, -24, z + 22); box(m, l, 10, 3, M.tray, x, -32, z - 22); for (let q = x0 + 100; q < x1; q += 400) { box(m, 10, 34, 2.5, M.tray, q, -44, w / 2 + 1.25); box(m, 10, 6, 34, M.tray, q, -40.5, w / 2 + 17); }
    }),
    /* fork that holds the J2 bearings */
    part('j2Housing', m => {
      const P = [[-360, -130], [0, -130], ...Array.from({ length: 25 }, (_, i) => { const g = -H + i / 24 * PI; return [150 * Math.cos(g), 150 * Math.sin(g)]; }), [-360, 130]], Q = inset(P, -2).map(([x, z]) => [x, -z]);
      [hy - 2, -hy - 14].forEach(y => flat(m, Q, y, y + 16, M.paint, 2, [circ(55, 48)])); const hh = 2 * hy;
      box(m, 12, hh + 24, 150, M.paint, -166, 0, 0); [1, -1].forEach(s => box(m, 190, hy - h1, 150, M.graphite, -265, s * (hy + h1) / 2, 0));
      [-60, 60].forEach(z => [1, -1].forEach(s => m.in(g => g.slab([[-170, 0], [0, 0], [0, s > 0 ? 110 : 30]], -6, 6, M.paint), move(-172, s * (hy + 14), z), size(1, s, 1))));
      const S = [-330, -290, -250, -210].flatMap(x => [[x, hy + 14, -100], [x, hy + 14, 100]]); screws(m, S, 10); screws(m, S.map(p => [p[0], -p[1], p[2]]), 10, rot(0, PI));
    }, move(x2, 0, 0)),
    part('j2Retainers', m => { [1, -1].forEach(s => { ring(m, 40, 85, 8, M.steel, 0, s * (hy + 22), 0); ring(m, 55.2, 85, 4, M.steel, 0, s * (hy + 16), 0); screws(m, ringPts(12, 68, s * (hy + 26)), 6, rot(0, s > 0 ? 0 : PI)); }); }, move(x2, 0, 0)),
    /* bearings of J2: radial in the bore of the fork, thrust between fork and hub. The lower one carries arm 2 */
    ...[1, -1].flatMap((s, i) => [...IAD.real('skf_6014', 'j2Bearing6014_' + (i + 1), 'arm1', move(x2, s * (hy + 8), 0), K.Y), ...IAD.real('skf_51114', 'j2Thrust51114_' + (i + 1), 'arm1', move(x2, s * (h1 + 10), 0), rot(0, s > 0 ? 0 : PI))]),
    part('j2Spacers', m => [1, -1].forEach(s => ring(m, 35.2, 47, hy - 2 - h1 - 18, M.steel, 0, s * (hy - 2 + h1 + 18) / 2 - s * 18, 0)), move(x2, 0, 0)),
    /* motor plate of J2: lower than in the page (flange of the gear unit), cut round the cam ring of J2, bolted under the fork */
    part('j2MotorPlate', m => {
      const x = D.m2[0], z = D.m2[1], y1 = ly(C.motors.j2Out - 30), y2 = y1 + C.motors.j2Plate, r = 238, g = q => [-Math.sqrt(r * r - q * q), q];
      const arc = [88, 112, 138, 163].map(g), xt = -243, yf = -hy - 14;
      flat(m, [[x - 80, 30], [-280, 30], [-280, -62], [xt, -62], [xt, 30], [-241, 50], [-241, 72], ...arc, [x + 80, arc[3][1]], [x + 80, 250], [x - 80, 250]], y1, y2, M.alu, .5, [circ(46.5, 44, x, z)]);
      box(m, 83, yf - y2, 12, M.alu, x - 33.5, (yf + y2) / 2, 48); box(m, 83, 10, 60, M.alu, x - 33.5, yf - 5, 24); screws(m, ringPts(8, 54.5, y2).map(p => [p[0] + x, p[1], p[2] + z]), 5);
    }, move(x2, 0, 0)),
    part('j2DriverPulley', m => K.pulley(m, C.teeth.j2a, 38, M.alu, true, D.stub.j2), on(move(x2 + D.m2[0], yb, D.m2[1]), rot(1, Math.atan2(D.m2[1], -D.m2[0]) + K.phase(1, D.rp.j2a, D.rp.j2b, D.C2)))),
    part('j2Belt', m => K.belt(m, D.rp.j2a, D.rp.j2b, D.C2, C.belts.j2[1]), on(move(x2 + D.m2[0], yb, D.m2[1]), rot(1, Math.atan2(D.m2[1], -D.m2[0])))),
    /* sheaves of the rope */
    part('guidePulley', m => { const h = D.gY - h1 + 30; [31, -31].forEach(z => box(m, 140, h, 10, M.paint, 0, h1 + h / 2 - D.gY, z)); K.keeper(m, D.gR, 30, 62, 118); }, move(a.guideAt, D.gY, 0)),
    ...IAD.real('tractel_csb012', 'guidePulley_wheel', null, move(a.guideAt, D.gY, 0)),
    part('j2SheaveA', m => { const y = D.yR + D.R2, h = y - hy - 14; K.keeper(m, D.R2, 30, -110, 20); [29.5, -29.5].forEach(z => { box(m, 100, h, 8, M.guard, D.R2 - 146, -h / 2, z); box(m, 156, 50, 8, M.guard, D.R2 - 118, 0, z); }); }, move(x2 - D.R2, D.yR + D.R2, 0)),
    ...IAD.real('tractel_csb012', 'j2SheaveA_wheel', null, move(x2 - D.R2, D.yR + D.R2, 0))
  ];
};
window.STModel.MODELS.iad_arm1 = () => ({ parts: IAD.put(IAD.arm1(), 'arm1'), r: 1480, mid: [440, 2720, 30], view: [-.5, .28], tags: [] });
})();
