/* IAD: the rope winch at the rear of arm 1 (origin = J1 axis on the center line of arm 1) and the rope. */
(() => {
'use strict';
const { PI, TAU, circ, move, rot } = window.STModel.kit;
const IAD = window.STModel.IAD, { CONFIG: C, D, M, K } = IAD, { box, cyl, ring, screws, plate, line, part } = K;
IAD.winch = () => {
  const xr = -C.arm1.rear, ov = D.overhang, dl = C.winch.drumL, R = D.drumR, sp = dl / 2 + 20, { h1, drumY } = D, sh = drumY + R + 60 - h1 - 10, AT = move(xr, drumY, 0);
  return [
    ...[1, -1].flatMap((s, i) => IAD.real('skf_sy35tf', 'winchBearing_' + (i + 1), 'arm1', move(xr, drumY - 47.6, s * (sp + 32)), rot(1, s > 0 ? 0 : PI))),
    part('winchFrame', m => {
      box(m, 2 * ov, 10, 2 * sp + 40, M.graphite, 0, h1 + 5 - drumY, 0); const y0 = h1 + 10 - drumY, y1 = y0 + sh;
      [sp, -sp].forEach(z => { plate(m, [[-ov, y0], [ov, y0], [ov, y1], [-ov, y1]], z - 6, z + 6, M.paint, 1.5, [circ(30, 32)]); const s = Math.sign(z); box(m, 170, 12, 52, M.graphite, 0, -53.6, z + s * 32); [-70, 70].forEach(x => box(m, 8, 30, 46, M.graphite, x, -74.6, z + s * 29)); }); box(m, 14, sh, 2 * sp - 12, M.paint, 7 - ov, (y0 + y1) / 2, 0);
      /* pressure roller between the flanges of the drum, held from the rear plate */
      const q = (R + D.rr * 2 + 22) * Math.SQRT1_2; cyl(m, 20, dl - 26, M.guard, -q, q, 0, 'z'); [1, -1].forEach(v => box(m, ov - 14 - q + 14, 16, 7, M.guard, (-q + 14 + 14 - ov) / 2, q, v * (dl / 2 - 9.4))); cyl(m, 6, dl - 13, M.steel, -q, q, 0, 'z');
    }, AT),
    /* new: plate for the SEW motor on four spacers */
    part('winchMotorPlate', m => {
      const z0 = C.motors.j4Out - 19.5, z1 = z0 + C.motors.j4Plate, e = -sp - 6; plate(m, [[-65, -100], [65, -100], [65, 65], [-65, 65]], z0, z1, M.alu, .5, [circ(33.2, 40)]);
      [[54, 54], [54, -89], [-54, 54], [-54, -89]].forEach(([x, y]) => { cyl(m, 7, e - z1, M.steel, x, y, (e + z1) / 2, 'z'); screws(m, [[x, y, z0]], 8, rot(0, -PI / 2)); }); screws(m, circ(39.5, 8).map(p => [...p, z1]), 4, rot(0, PI / 2));
    }, AT),
    part('winchDrum', m => {
      const n = Math.floor(dl / C.winch.groove), g = dl / n, P = [[0, -dl / 2]]; for (let i = 0; i < n; i++) P.push([R, -dl / 2 + i * g], [R - 1, -dl / 2 + (i + .5) * g]); P.push([R, dl / 2], [0, dl / 2]); m.turn(P, M.drum, 44);
      [1, -1].forEach(s => cyl(m, R + 30, 12, M.sheave, 0, 0, s * (dl / 2 + 6), 'z', 48)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; cyl(m, 6, 1.5, M.steel, Math.cos(a) * (R + 18), Math.sin(a) * (R + 18), dl / 2 + 12.7, 'z', 8); } cyl(m, 17.5, dl + 166, M.steel, 0, 0, 0, 'z');
    }, AT)
  ];
};
/* the rope in five pieces, one for each link: on the drum, along arm 1 and up the J2 axis, along arm 2, down the J3 axis */
IAD.rope = () => {
  const xr = -C.arm1.rear, r = D.rr, Rc = D.drumR + r, z0 = -C.winch.drumL / 2 + 9, n = D.coil, zE = z0 + n * C.winch.groove, x2 = C.arm1.forward, L = C.arm2.length, k = M.rope;
  const arc = (x, y, R, a, b) => Array.from({ length: 7 }, (_, i) => { const g = (a + (b - a) * i / 6) * PI / 180; return [x + R * Math.cos(g), y + R * Math.sin(g), 0]; });
  return [
    part('rope_drum', m => { const N = Math.ceil(n * 12), P = []; for (let i = 0; i <= N; i++) { const t = i / N, a = PI / 2 + (1 - t) * n * TAU; P.push([Rc * Math.cos(a), Rc * Math.sin(a), z0 + t * n * C.winch.groove]); } m.tube(P, r, k, 6); }, move(xr, D.drumY, 0), 'arm1'),
    part('rope_lead', m => line(m, [xr, D.yR, zE], [C.arm1.guideAt, D.yR, 0], r, k), null, 'arm1'),   // it swings when the drum turns
    part('rope_arm1', m => { const g = [C.arm1.guideAt, D.yR, 0], x = x2 - D.R2; line(m, g, [x, D.yR, 0], r, k); m.tube(arc(x, D.yR + D.R2, D.R2, -90, 0), r, k, 8); line(m, [x2, D.yR + D.R2, 0], [x2, D.B2y, 0], r, k); }, null, 'arm1'),
    part('rope_arm2', m => { const x = L - D.R3; m.tube(arc(D.R2, D.B2y, D.R2, 180, 90), r, k, 8); const s = 345, q = -24.5; line(m, [D.R2, D.line2, 0], [s - 66, D.line2, 0], r, k); m.tube([[s - 66, D.line2, 0], [s - 55, D.line2, 0], [s - 40, D.line2 - 7, 0], [s - 13, D.line2 + q + 1.6, 0], [s, D.line2 + q, 0], [s + 13, D.line2 + q + 1.6, 0], [s + 40, D.line2 - 7, 0], [s + 55, D.line2, 0], [s + 66, D.line2, 0]], r, k, 8); line(m, [s + 66, D.line2, 0], [x, D.line2, 0], r, k); m.tube(arc(x, D.A3y, D.R3, 90, 0), r, k, 8); }, null, 'arm2'),
    part('rope_mast', m => line(m, [0, D.A3y, 0], [0, -D.h2 - C.pose.z + 236, 0], r, k), null, 'mast')
  ];
};
window.STModel.MODELS.iad_winch = () => ({ parts: IAD.put(IAD.winch(), 'arm1'), r: 290, mid: [-890, 2940, -20], view: [2.5, .5], tags: [] });
window.STModel.MODELS.iad_rope = () => ({ parts: IAD.put(IAD.rope()), r: 2100, mid: [1180, 2380, 0], view: [-.4, .2], tags: [] });
})();
