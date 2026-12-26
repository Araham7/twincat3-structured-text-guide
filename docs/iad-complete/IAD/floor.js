/* IAD: emergency stop on the column and the cable protector on the floor. Origin = floor, middle of the column. */
(() => {
'use strict';
const { H, move, on, rot, size } = window.STModel.kit;
const IAD = window.STModel.IAD, { CONFIG: C, M, K } = IAD, { box, cyl, gland, screws, part } = K;
IAD.X40 = [40, 680, 262];                                   // middle of the interface box
IAD.X40IN = [[75, 3], [25, 3.2], [-25, 3.2], [-75, 2.6]];   // its four cable glands in the bottom: x, radius of the cable (sensor, EtherCAT in, EtherCAT out, 24 V)
IAD.floor = () => {
  const { to: [cx, cz], from: r0, end: r1 } = C.floor, dist = Math.hypot(cx, cz), l = r1 - r0, mid = (r0 + r1) / 2;
  return [
    part('estopDevice', m => { box(m, 6, 110, 400, M.plate, 203, 1200, 0); screws(m, [[206, 1230, 175], [206, 1170, 175], [206, 1230, -175], [206, 1170, -175]], 8, rot(2, -H)); }),
    ...IAD.real('schneider_xalk178g', 'estop', 'column', move(206, 1200, 0), rot(1, H)),
    /* box X40: interface box of the force sensor SCHUNK FTS IFB-EC. It hangs here because the cable of the sensor is 15 m long and does not reach the cabinet */
    ...IAD.real('ifb_ec', 'x40_ifb', 'column', move(...IAD.X40)),
    part('x40_plugs', m => { const [x, y, z] = IAD.X40, q = (dx, dy, z0, z1, r) => cyl(m, r, z1 - z0, M.black, x + dx, y + dy, z + (z0 + z1) / 2, 'z', 14); q(-2.25, 26, 44, 70, 7.5); q(-2.25, 26, 70, 96, 5); for (const dy of [-4.25, -23.6]) { box(m, 11, 13, 22, M.black, x - .5, y + dy, z + 52); q(-.5, dy, 63, 80, 4.5); } box(m, 9, 12, 14, M.black, x + 2.2, y - 40, z + 49); q(.2, -40, 56, 106, 2.8); }),
    part('x40_box', m => { const [x, y, z] = IAD.X40, b = z - 47, k = M.cabinet; box(m, 230, 330, 3, k, x, y, b - 1.5); for (const s of [1, -1]) { box(m, 3, 330, 205, k, x + s * 113.5, y, b + 102.5); box(m, 230, 3, 205, k, x, y + s * 163.5, b + 102.5); } IAD.X40IN.forEach(([q, r]) => gland(m, r, 3, move(x + q, y - 165, z + 10), rot(0, 2 * H))); box(m, 200, 35, 7.5, M.steel, x, y, b + 3); [y + 120, y - 125].forEach(v => { box(m, 400, 30, 12, M.graphite, 0, v, b - 9); screws(m, [[-175, v, b - 3], [175, v, b - 3]], 8, rot(0, H)); }); }),
    /* clamps on the column: every cable that runs up a side of it is held at each cross bar; the bundle in the middle is held once at the bottom, above that it stays free, because its length takes the twist of J1 */
    part('columnClips', m => {
      const L = !IAD.raw && IAD.LINES || {}, at = (i, y, x0) => { const P = L[i] || []; for (let j = 0; j + 1 < P.length; j++) { const a = P[j], b = P[j + 1]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const t = (y - a[1]) / (b[1] - a[1]), x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t; if (Math.abs(x - x0) < 5) return [x, z]; } } };
      /* wall = x of the steel, s = side on which the cables lie */
      const hold = (y, wall, s, ids, x0) => { const Q = ids.map(i => [i, at(i, y, x0)]).filter(q => q[1]); if (!Q.length) return; const z = Q.map(q => q[1][1]), z0 = Math.min(...z) - 24, z1 = Math.max(...z) + 24; box(m, 3, 20, z1 - z0, M.black, wall + s * 1.4, y, (z0 + z1) / 2); [z0 + 6, z1 - 6].forEach(v => screws(m, [[wall + s * 2.9, y, v]], 5, rot(2, -s * H)));
        Q.forEach(([i, [x, v]]) => { const r = IAD.CABLES[i][2], l = Math.abs(x - wall) - r; if (l > 3) box(m, l - 1, 14, Math.min(8, 2 * r), M.black, wall + s * (l / 2 + .6), y, v); K.ring(m, r, r + 1.6, 14, M.black, x, y, v, 'y', 20); }); };
      for (let i = 1; i < 6; i++) { const y = 80 + i * (C.column.height - 160) / C.column.bays; hold(y, -160, 1, ['m1'], -118); hold(y, -160, 1, ['ec0', 'p1'], -130); hold(y, -200, -1, ['l1a', 'l1b'], -206); hold(y, 190, 1, ['es'], 217); }
      { const y = 470; box(m, 320, 26, 5, M.brace, 0, y, -34.5); K.ring(m, 29.6, 33, 20, M.black, 0, y, 0, 'y', 40); [-46, 46].forEach(x => { box(m, 48, 20, 3, M.black, x * .75, y, -30.6); screws(m, [[x + Math.sign(x) * 4, y, -29.1]], 5, rot(0, H)); }); }
    }),
    part('x40_lid', m => { const [x, y, z] = IAD.X40; box(m, 234, 334, 3, M.cabinet, x, y, z + 160); m.text('X40', x, y + 60, z + 161.7, 30, '#16191c'); m.text('FORCE SENSOR', x, y + 25, z + 161.7, 14, '#16191c'); m.text('IFB-EC   EtherCAT', x, y + 2, z + 161.7, 11, '#16191c'); }),
    /* the hazard stripes were a picture in the page, here they are drawn */
    part('cableTray', m => {
      /* hollow: floor, two ramps, yellow lid */ box(m, l, 3, 220, M.black, 0, 1.5, 0); [1, -1].forEach(q => { m.in(g => g.slab([[0, 0], [45, 0], [0, 15]], -l / 2, l / 2, M.black), move(0, 3, q * 65), size(1, 1, q), rot(1, -H)); box(m, l, 35, 6, M.yellow, 0, 20.5, q * 62); }); box(m, l, 6, 130, M.yellow, 0, 41, 0); const s = 600 / 512 * 40;
      m.in(g => { for (let x = -l / 2 + 6; x < l / 2 - 104; x += s) g.patch([[x, -64], [x + s / 2, -64], [x + s / 2 + 75, 64], [x + 75, 64]], 44.05, M.black); }, K.Y);
      /* its end lies at the opening in the plinth of the cabinet */
    }, on(move(cx / dist * mid, 0, cz / dist * mid), rot(1, Math.atan2(-cz, cx))))
  ];
};
window.STModel.MODELS.iad_floor = () => ({ parts: IAD.put(IAD.floor(), 'column'), r: 900, mid: [-350, 600, -300], view: [-.2, .25], tags: [] });
})();
