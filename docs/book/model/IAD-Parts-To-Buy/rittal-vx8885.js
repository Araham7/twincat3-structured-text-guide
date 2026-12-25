/* Rittal VX 8885.000: enclosure 800 x 1800 x 500 with one door and a mounting plate 699 x 1696, on a plinth 100 high. Frame profile, hinges, handle and plinth are drawn by eye. The door stands open; view.set('door', kit.rittalDoor(a)), a = 0 to 2 rad. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit, shop: { C, mesh, model } } = window.STModel, { move, rot, on, mat, HOLE, H } = kit;
const INN = mat('#c9cbc6', .05, .55), PL = mat('#b9bfc3', .85, .4), BASE = mat('#4b4f52', .1, .55);
const body = mesh(m => {
  for (const x of [-377, 377]) for (const z of [-227, 227]) { m.box(x, 1000, z, 46, 1800, 46, INN, 2); for (let y = 160; y < 1860; y += 50) m.box(x - Math.sign(x) * 23.2, y, z, .4, 12, 9, HOLE); }
  for (const y of [123, 1877]) { for (const z of [-227, 227]) m.box(0, y, z, 708, 46, 46, INN, 2); for (const x of [-377, 377]) m.box(x, y, 0, 46, 46, 408, INN, 2); }
  m.box(0, 1902, 0, 800, 6, 500, C.paint, 2); m.box(0, 1000, -248, 790, 1790, 3, C.paint, 1); for (const x of [-399, 399]) m.box(x, 1000, 0, 2, 1790, 490, C.paint, .5);
  for (const z of [-140, 0, 140]) m.box(0, 104, z, 706, 3, 132, PL, .5);
  for (const x of [-350, 350]) for (const z of [-215, 215]) m.box(x, 50, z, 100, 100, 70, BASE, 3); for (const z of [-235, 235]) m.box(0, 50, z, 600, 92, 4, BASE, 1); for (const x of [-388, 388]) m.box(x, 50, 0, 4, 92, 360, BASE, 1);
});
const plate = mesh(m => { m.box(0, 1000, -170, 699, 1696, 3, PL, .6); for (const x of [-330, 330]) for (const y of [190, 1810]) m.in(g => g.rod(7, 0, 5, C.zinc, 6), move(x, y, -168.5)); });
const door = mesh(m => { m.box(399, 0, 0, 794, 1790, 2, C.paint, .8); for (const y of [-893, 893]) m.box(399, y, -9, 794, 2, 18, C.paint); for (const x of [3, 795]) m.box(x, 0, -9, 2, 1790, 18, C.paint); for (const x of [40, 758]) m.box(x, 0, -14, 22, 1700, 16, INN, 1); m.box(752, 40, 6, 32, 190, 12, C.blk, 3, 8); m.in(g => { g.rod(9, 0, 2, C.zinc, 28); g.box(0, 0, 2.1, 10, 3, .2, HOLE); }, move(752, -30, 12)); });
kit.rittalDoor = a => on(move(-399, 1000, 251), rot(1, -a));
model('rittal_vx8885', () => [{ id: 'body', mesh: body }, { id: 'plate', mesh: plate }, { id: 'door', mesh: door, base: kit.rittalDoor(1.75) }], [.5, .16]);
model('rittal_vx8885_closed', () => [{ id: 'body', mesh: body }, { id: 'plate', mesh: plate }, { id: 'door', mesh: door, base: kit.rittalDoor(0) }]);
})();
