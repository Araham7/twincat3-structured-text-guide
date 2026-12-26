/* JUN-AIR OF302-15B: quiet compressor without oil, 380 x 380 x 510, 15 litre tank, 8 bar, 230 V. Only the overall size is from the data sheet; the places of motor, gauge and valves are drawn by eye. Y = 0 is the floor. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, H, PI, circ, mat, HOLE }, shop: { C, mesh, model, dial } } = window.STModel;
const TANK = mat('#e4e5e1', .05, .4), MOT = mat('#30363c', .3, .45);
const t = mesh(m => { m.in(g => { g.turn([[0, 40], [120, 42], [165, 58], [180, 84], [180, 214], [165, 240], [120, 256], [0, 258]], TANK, 72); g.turn([[180, 139], [181, 140], [181, 152], [180, 153]], C.mid, 72); }, rot(0, -H)); for (const [x, z] of [[-150, -150], [150, -150], [150, 150], [-150, 150]]) { m.in(g => g.rod(24, 0, 22, C.rub, 28), move(x, 0, z), rot(0, -H)); m.box(x * .84, 60, z * .84, 36, 72, 36, C.mid, 2); m.box(x, 25, z, 80, 6, 80, C.mid, 1); } });
const mo = mesh(m => { m.box(0, 264, 0, 230, 14, 200, C.mid, 2); m.in(g => { g.turn([[0, -92], [70, -92], [78, -84], [78, 84], [70, 92], [0, 92]], MOT, 52); for (let i = -5; i <= 5; i++) g.turn([[78, i * 14 - 2], [84, i * 14 - 2], [84, i * 14 + 2], [78, i * 14 + 2]], MOT, 52); }, move(0, 356, 0), rot(1, H)); for (const x of [-112, 112]) { m.box(x, 348, 0, 42, 158, 120, C.alu, 3, 8); m.box(x, 450, 0, 46, 76, 96, C.alu, 3); for (let i = 0; i < 6; i++) m.box(x, 422 + i * 11, 0, 58, 4, 108, C.alu, .6); m.box(x, 499, 0, 46, 22, 92, MOT, 2); }
  /* air pipes: one from each cylinder head into a tee, from there one pipe down into the tank */
  const T = [0, 440, 130], nut = (g, z0, z1, r = 8.5) => g.slab(circ(r, 6), z0, z1, C.brass, { b: .8, b0: .8 });
  for (const s of [1, -1]) {
    const P = [[s * 112, 499, 60], [s * 112, 499, 122], [s * 86, 440, 130], [s * 24, 440, 130]], bz = t => [0, 1, 2].map(i => (1 - t) ** 3 * P[0][i] + 3 * t * (1 - t) ** 2 * P[1][i] + 3 * t * t * (1 - t) * P[2][i] + t ** 3 * P[3][i]);
    m.tube(Array.from({ length: 9 }, (_, i) => bz(i / 8)), 5, C.brass, 16);
    m.in(g => { nut(g, 0, 7, 10); nut(g, 8, 19); }, move(s * 112, 499, 45)); m.in(g => nut(g, 13, 25), move(...T), rot(1, s * H));
  }
  m.in(g => g.rod(7.5, -14, 14, C.brass, 28), move(...T), rot(1, H)); m.in(g => { g.rod(7.5, 0, 14, C.brass, 28); nut(g, 13, 25); g.rod(5, 24, 170, C.brass, 20, .1); nut(g, 164, 176); nut(g, 177, 191, 12); }, move(...T), rot(0, H)); });
const f = mesh(m => { m.box(-90, 215, 176, 74, 82, 28, C.blk, 3, 4); m.text('I / O', -90, 247, 190.1, 7, '#e6e8ea'); m.text('230 V  50 Hz', -90, 200, 190.1, 7, '#e6e8ea'); m.in(g => { g.text('OF302-15B', 0, 0, 180.2, 17, '#16191c', { round: 180 }); }, move(0, 122, 0)); m.in(g => g.text('15 L   8 bar   OIL-LESS', 0, 0, 180.2, 9, '#16191c', { round: 180 }), move(0, 103, 0)); m.text('AIR OUT', 112, 178, 175, 6, '#16191c'); m.in(g => { g.rod(11, 0, 9, C.red, 28); }, move(-90, 230, 188.5)); m.in(g => { g.turn([[6, -22], [6, 0], [26, 0], [26, 15], [24, 16], [0, 16]], C.blk, 44); g.in(q => dial(q, 23, 16, 4, 7), move(0, 0, 16.1)); }, move(40, 215, 172)); m.in(g => { g.rod(8, -20, 8, C.brass, 6); g.rod(5, 8, 16, C.brass, 20); g.patch(circ(3, 16), 16.1, HOLE); }, move(105, 200, 172)); m.box(105, 215, 172, 7, 16, 26, C.red, 1); m.in(g => { g.rod(7, 0, 20, C.brass, 6); g.rod(4.5, 20, 34, C.brass, 16); }, move(0, 246, -138), rot(0, -H)); });
model('junair_of302', () => [{ id: 'tank', mesh: t }, { id: 'motor', mesh: mo }, { id: 'fittings', mesh: f }]);
})();
