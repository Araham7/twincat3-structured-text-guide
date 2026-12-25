/* Schneider Electric XALK178G: emergency stop station, 68 x 68, 91.5 deep, red mushroom 40, turn to release, 1 NO + 2 NC. Shape of the box by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, H, PI, circ, HOLE }, shop: { C, mesh, model, hole } } = window.STModel;
const b = mesh(m => { m.box(0, 0, 25, 68, 68, 50, C.lgrey, 2, 6); m.box(0, 0, 55, 68, 68, 11, C.yel, 2, 6); for (const [x, y] of [[-27, -27], [27, 27], [27, -27], [-27, 27]]) hole(m, x, y, 60.5, 2.2); m.turn([[16, 60.5], [16, 64], [13, 66], [13, 74]], C.blk, 44); m.in(g => { g.rod(9, 0, 1.2, C.mid, 24); g.patch(circ(7, 20), 1.3, HOLE); }, move(0, -34, 25), rot(0, H)); m.text('EMERGENCY STOP', 0, 28.2, 60.6, 3.4, '#16191c'); m.text('XALK178G', 0, -28.2, 60.6, 3, '#16191c'); });
const k = mesh(m => { m.turn([[13, 72], [19, 73.5], [20, 76], [20, 81], [18, 87], [12, 90.8], [0, 91.5]], C.red, 52); for (let i = 0; i < 3; i++) m.in(g => { g.box(12.2, 0, 90.2, 6, 1.4, .5, C.ivory); g.in(q => q.patch([[-2, -1.6], [2, 0], [-2, 1.6]].map(p => p), 0, C.ivory), move(12.4, 2.4, 90.55), rot(2, H)); }, rot(2, i * 2 * PI / 3)); });
model('schneider_xalk178g', () => [{ id: 'station', mesh: b }, { id: 'button', mesh: k }]);
})();
