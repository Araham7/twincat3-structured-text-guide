/* IAD: arm 3, the vertical mast (origin = J3 axis on the center line of arm 2), and the Z slide (origin = front of the carriage on the Z axis). */
(() => {
'use strict';
const { H, PI, move, on, rot, rr, size } = window.STModel.kit;
const IAD = window.STModel.IAD, { CONFIG: C, D, M, K } = IAD, { box, cyl, ring, screws, ringPts, part } = K;
/* end piece of the cable chain with strain relief: every line is tied to its own tongue with two cable ties. Origin = end of the last link in the middle of the chain, y = away from the chain, z = side of the plate; Y, Z = its place in the machine. EYE = its four screws */
const EYE = [[-15, -11], [15, -11], [-18, 46], [18, 46]], chainEnd = (m, Y, Z, ...t) => m.in(g => {
  const c = C.chain, h = c.h / 2, x3 = C.arm1.forward + C.arm2.length, L = !IAD.raw && IAD.LINES, side = t.length > 1 ? -1 : 1;
  /* where a line really is at height y */ const at = (i, y) => { const P = L && L[i] || []; for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], q = Y + y; if ((a[1] - q) * (b[1] - q) <= 0 && a[1] !== b[1] && Math.abs(a[2] - Z) < 20 && Math.abs(a[0] - x3 - c.x) < 40) { const u = (q - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * u - x3 - c.x, side * (a[2] + (b[2] - a[2]) * u - Z)]; } } return [c.lanes[i], 0]; };
  box(g, c.w, 70, 3, M.plate, 0, 15, h + 1.5); [1, -1].forEach(s => box(g, 4, 6, h + 2, M.plate, s * 22.6, 7, h / 2 + .5)); EYE.forEach(([x, y]) => cyl(g, 4.4, 3, M.steel, x, y, h - 1.4, 'z', 6));
  Object.keys(c.lanes).forEach(i => { const r = IAD.CABLES[i][2]; [20, 32].forEach(y => { const [x, z] = at(i, y); box(g, 5, 12.2, h - z - r + .4, M.plate, x, y, (h + z + r) / 2); ring(g, r - .1, r + .7, 3.6, M.white, x, y, z, 'y', 18); box(g, 4.4, 5, 3, M.white, x, y, z - r - 1.4); }); });
}, ...t);
IAD.mast = () => {
  const { length: L, section: s, slot } = C.arm3, top = D.mastTop, yc = top - L / 2, h2 = D.h2;
  return [
    part('j3DrivenPulley', m => K.pulley(m, C.teeth.j3b, 28, M.alu, false, D.shaft.j3[1]), on(move(0, D.yb3, 0), rot(1, Math.atan2(D.m3[1], -D.m3[0]) + K.phase(2, D.rp.j3a, D.rp.j3b, D.C3)))),
    /* hollow shaft from the mast flange through both bearings up to the encoder; the collar on the upper bearing carries the mast. Tube in the middle = guide of the rope, the cables run around it */
    part('j3Shaft', m => {
      /* spokes of the guide tube stand between the cables */ let free = 0, far = 0; for (let q = 0; q < 120; q++) { const e = Math.min(...[0, 1].flatMap(i => Object.values(IAD.LANES.B3).map(([u, v]) => { const x = (u + v) * Math.SQRT1_2, z = (v - u) * Math.SQRT1_2, w = i * 2 * H + q * PI / 180; return Math.abs(Math.sin(Math.atan2(-z, x) - w)) + (Math.cos(Math.atan2(-z, x) - w) < 0 ? 9 : 0); }))); if (e > far) { far = e; free = q * PI / 180; } }
      const [ri, ro] = D.shaft.j3, y0 = top + 12, y1 = C.enc.j3.y - D.hc - 6; ring(m, ri, ro, y1 - y0, M.steel, 0, (y0 + y1) / 2, 0); ring(m, ro, 41, 4, M.steel, 0, h2 + 12, 0);
      ring(m, 5.5, 7.5, y1 - y0 + 8, M.black, 0, (y0 + y1) / 2 + 4, 0, 'y', 16); [y0 + 6, y1 - 6].forEach(y => [0, 1].forEach(i => { const a = i * 2 * H + free; box(m, ri - 6.5, 6, 2, M.steel, Math.cos(a) * (ri + 7) / 2, y, -Math.sin(a) * (ri + 7) / 2, rot(1, a)); }));
    }),
    part('mountNut', m => m.in(g => ring(g, D.shaft.j3[1], 98, 9, M.steel, 0, -h2 - 15.5, 0, 'y', 6), rot(1, H))),
    part('mast', m => {
      ring(m, 20, 100, 12, M.graphite, 0, top + 6, 0); { /* back wall with the window for the lines that come from the chain */ const w0 = -h2 + C.chain.fix + 8, w1 = -h2 + C.chain.fix + 176; m.in(g => K.plate(g, [[-s / 2, top - L], [s / 2, top - L], [s / 2, top], [-s / 2, top]], 0, 6, M.mast, 0, [[[20, w0], [53, w0], [53, w1], [20, w1]]]), move(-s / 2, 0, 0), rot(1, H)); } [1, -1].forEach(q => { box(m, s, L, 6, M.mast, 0, yc, q * (s / 2 - 3)); box(m, 6, L, (s - slot) / 2, M.mast, s / 2 - 3, yc, q * (slot / 2 + (s - slot) / 4)); });
      box(m, s + 8, 14, s + 16, M.graphite, -4, top - L + 7, 0); box(m, 4, L * .9, 3, M.paint, -s / 2 - 1, yc, 0); screws(m, ringPts(6, 88, top, .3), 8, rot(0, PI)); box(m, 60, 10, 96, M.graphite, s / 2 + 30, top - 24, -42);
    }),
    /* cable chain, drawn in the position of the carriage */
    part('zChain', m => {
      const c = C.chain, Z = -C.pose.z + c.arm, F = c.fix, b = (F + Z - (F + C.limits.z[1] - c.arm + 30)) / 2, zc = (c.zm + c.zf) / 2, l1 = Z - b, la = PI * c.r, tot = l1 + la + F - b, n = Math.round(tot / c.pitch), at = q => q < l1 ? [-h2 + Z - q, c.zm, 0] : q < l1 + la ? [-h2 + b - c.r * Math.sin((q - l1) / c.r), zc + c.r * Math.cos((q - l1) / c.r), (q - l1) / c.r] : [-h2 + b + q - l1 - la, c.zf, PI];
      /* the page where the machine moves draws every link of the chain by itself (run-scene.js) */
      const link = IAD.chainLink = g => { [1, -1].forEach(s => { g.in(k => k.slab(rr(c.h, c.pitch + 9, 9, 4), -2.4, 2.4, M.plate, { b: .5, b0: .5 }), move(s * (c.w / 2 - 2.6), 0, 0), rot(1, H)); cyl(g, 5, 1.2, M.black, s * (c.w / 2 - .6), 0, 0, 'x', 14); }); [1, -1].forEach(s => box(g, c.w - 8, 12, 2.6, M.plate, 0, 0, s * (c.h / 2 - 1.4))); };
      if (!IAD.moving) for (let i = 0; i < n; i++) { const [y, z, a] = at((i + .5) * tot / n); m.in(g => link(g), move(c.x, y, z), rot(0, a)); }
      /* fixed end: bent angle, screwed on the back of the mast with two M6; the end piece of the chain is screwed on its other leg */
      const e = -h2 + F, z1 = c.zf - c.h / 2 - 3; box(m, 3.5, 58, 8 - z1 + 5, M.alu, -s / 2 - 1.75, e - 25, (8 + z1 - 5) / 2); K.plate(m, [[-117, e - 54], [-s / 2, e - 54], [-s / 2, e + 4], [-s / 2 - 4, e + 6], [-s / 2 - 4, e + 54], [-117, e + 54]], z1 - 5, z1, M.alu, .4);
      [-12, -42].forEach(y => screws(m, [[-s / 2 - 3.5, e + y, -3]], 6, rot(2, H))); chainEnd(m, D.hc + e, c.zf, move(c.x, e, c.zf), size(1, 1, -1)); EYE.forEach(([x, y]) => screws(m, [[c.x + x, e + y, z1 - 5]], 5, rot(0, -H)));
    }),
    ...[1, -1].flatMap((q, i) => IAD.real('hiwin_rail', 'rail_' + (i + 1), 'mast', move(0, yc - 1070 - 5, q * s / 2), rot(1, q > 0 ? 0 : PI)))
  ];
};
IAD.slide = () => {
  const cx = D.carrX, s = C.arm3.section;
  return [
    part('carriage', m => {
      box(m, 17, 220, 230, M.carriage, -26.5, 0, 0); [1, -1].forEach(q => { box(m, 105, 220, 14, M.carriage, -cx + 12, 0, q * (s / 2 + 37)); }); 
      /* arm for the moving end of the cable chain: block on the side of the carriage, plate 8 mm behind the chain, the end piece of the chain screwed on it */
      const c = C.chain, x = c.x - cx, y = c.arm, z0 = c.zm + c.h / 2 + 3; box(m, 28, 112, z0 - 103.8, M.carriage, -cx - 27, y + 32, (z0 + 103.8) / 2); K.plate(m, [[x - 32, y - 26], [-cx - 12, y - 26], [-cx - 12, y + 88], [-cx - 44, y + 88], [x - 32, y + 56]], z0, z0 + 8, M.alu, .8);
      [y - 10, y + 72].forEach(b => screws(m, [[-cx - 27, b, z0 + 8]], 8, rot(0, H))); EYE.forEach(([a, b]) => screws(m, [[x + a, y + b, z0 + 8]], 5, rot(0, H))); chainEnd(m, IAD.PLACE.slide[13] + y, c.zm, move(x, y, c.zm));
    }),
    ...[1, -1].flatMap(q => [60, -60].flatMap((y, j) => IAD.real('hiwin_block', 'railBlock_' + (q > 0 ? 'l' : 'r') + (j + 1), 'slide', move(-cx, y, q * s / 2), rot(1, q > 0 ? 0 : PI), rot(2, j ? PI : 0)))),
    /* swivel at the end of the rope: product not chosen yet, usual shape */
    part('ropeSwivel', m => { cyl(m, 5, 50, M.steel, -cx, 85, 0); cyl(m, 9, 10, M.steel, -cx, 65, 0, 'y', 6); cyl(m, 16, 42, M.steel, -cx, 130, 0); cyl(m, 18, 6, M.black, -cx, 138, 0); cyl(m, 11, 30, M.steel, -cx, 166, 0); cyl(m, 7, 40, M.steel, -cx, 196, 0); }),
    part('shuttle', m => { box(m, 60, 120, 80, M.graphite, -cx, 0, 0); box(m, cx - 35, 80, 12, M.guard, -cx / 2 - 17, 0, 0); cyl(m, 12, 20, M.steel, -cx, 226, 0); cyl(m, 16, 10, M.steel, -cx, 211, 0, 'y', 6); })
  ];
};
window.STModel.MODELS.iad_mast = () => ({ parts: [...IAD.put(IAD.mast(), 'mast'), ...IAD.put(IAD.slide(), 'slide')], r: 1300, mid: [3260, 1560, 0], view: [.9, .15], tags: [] });
})();
