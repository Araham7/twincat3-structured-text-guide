/* IAD: arm 0, the column with the J1 drive. Origin = floor, middle of the column. */
(() => {
'use strict';
const { H, PI, circ, move, on, rot, rr, size } = window.STModel.kit;
const IAD = window.STModel.IAD, { CONFIG: C, D, M, K } = IAD, { box, cyl, ring, screws, ringPts, flat, part } = K;
IAD.column = () => {
  const c = C.column, s = c.section, h = s / 2, [bx, bz, bt] = c.base, [tx, tz, tt] = c.top, pc = h - c.post / 2, L = c.height - bt - tt, four = [[1, 1], [1, -1], [-1, 1], [-1, -1]], yb = D.yb1, zm = D.C1, ub = c.height - tt;
  return [
    part('basePlate', m => {
      box(m, bx, bt, bz, M.plate, 0, bt / 2, 0); const gus = (...t) => m.in(g => g.slab([[0, 0], [110, 0], [0, 160]], -6, 6, M.post), ...t);
      four.forEach(([x, z]) => { gus(move(x * h, bt, z * pc), rot(1, x > 0 ? 0 : PI)); gus(move(x * pc, bt, z * h), rot(1, z > 0 ? -H : H)); });
    }),
    ...four.flatMap(([sx, sz], i) => IAD.real('hilti_hst3_m20', 'anchor' + (i + 1), 'column', move(sx * (bx / 2 - 50), bt, sz * (bz / 2 - 50)))),
    part('posts', m => four.forEach(([x, z]) => box(m, c.post, L, c.post, M.post, x * pc, bt + L / 2, z * pc))),
    part('bracing', m => {
      const a = pc - c.post / 2, y0 = 80, hb = (c.height - 160) / c.bays;
      const bar = (x0, y, x1, y1, g) => { const l = Math.hypot(x1 - x0, y1 - y); g.in(q => q.slab(rr(c.bar, l, 0), -c.bar / 2, c.bar / 2, M.brace), move((x0 + x1) / 2, (y + y1) / 2, pc), rot(2, -Math.atan2(x1 - x0, y1 - y))); };
      /* four faces: zigzag bars and ties. The top bar of the +Z face is left out, the J1 belt runs there; the mounting plate of the motor stiffens that bay */
      [size(1, 1, 1), size(1, 1, -1), on(rot(1, H), size(-1, 1, 1)), on(rot(1, H), size(-1, 1, -1))].forEach((t, f) => m.in(g => { for (let i = 0; i <= c.bays; i++) { const y = y0 + i * hb, q = i % 2 ? -1 : 1; if (i < c.bays && !(f === 0 && i === c.bays - 1)) bar(-a * q, y, a * q, y + hb, g); bar(-a, y, a, y, g); } }, t));
    }),
    part('topPlate', m => { flat(m, [[-tx / 2, -tz / 2], [tx / 2, -tz / 2], [tx / 2, tz / 2], [-tx / 2, tz / 2]], ub, c.height, M.plate, 3, [circ(62.5, 44)]); }),
    part('j1Bearing', m => { ring(m, 62.5, 110, 160, M.graphite, 0, ub - 80, 0); }),
    ...IAD.real('schaeffler_vlu200414', 'slewingRing', 'column', move(0, c.height, 0)), ...[12, 148].flatMap((d, i) => IAD.real('skf_6016', 'j1Bearing6016_' + (i + 1), 'column', move(0, ub - d, 0), K.Y)),
    /* motor plate with bore 111 and 8 screws M5 on 135 mm; it hangs on a cross plate that is screwed to the two posts */
    part('j1MotorPlate', m => {
      const l = zm - h + 130, y = C.motors.j1Out - 29, t = C.motors.j1Plate;
      flat(m, [[-110, h], [110, h], [110, h + l], [-110, h + l]], y, y + t, M.plate, .5, [circ(55.5, 48, 0, zm)]); box(m, 400, 142, 10, M.plate, 0, y - 71, h + 5);
      [95, -95].forEach(x => m.in(g => g.slab([[0, 0], [l * .7, 0], [0, -140]].reverse(), -6, 6, M.plate), move(x, y, h + 10), rot(1, -H))); screws(m, ringPts(8, 67.5, y + t).map(p => [p[0], p[1], p[2] + zm]), 5);
      [175, -175].forEach(x => [25, 115].forEach(q => screws(m, [[x, y - q, h + 10]], 10, rot(0, H))));
    }),
    part('j1DriverPulley', m => K.pulley(m, C.teeth.j1a, 58, M.alu, true, D.stub.j1), on(move(0, yb, zm), rot(1, H + K.phase(1, D.rp.j1a, D.rp.j1b, zm)))),
    part('j1Belt', m => K.belt(m, D.rp.j1a, D.rp.j1b, D.C1, C.belts.j1[1]), on(move(0, yb, zm), rot(1, H))),
    /* hard stop at the back with two rubber buffers; the long lug of arm 1 hits it at 174.7 degrees, after the limit switch at 170 */
    part('stopBracket', m => { box(m, 336, 12, 60, M.graphite, -468, c.height - 26, 0); [22, -22].forEach(z => box(m, 300, 40, 8, M.graphite, -480, c.height - 52, z)); box(m, 80, 92, 31, M.red, -600, c.height + 20, 0); box(m, 30, 20, 50, M.graphite, -315, c.height - 30, 0); screws(m, [[-315, c.height, 0]], 8); }),
    ...[1, -1].flatMap((s, i) => IAD.real('ganter_gn352', 'stopBuffer_' + (i + 1), 'column', move(-600 + s * 7, c.height + 40, s * 15.5), rot(0, s * H)))
  ];
};
window.STModel.MODELS.iad_column = () => ({ parts: IAD.put(IAD.column(), 'column'), r: 1330, mid: [0, 1260, 90], view: [.7, .2], tags: [] });
})();
