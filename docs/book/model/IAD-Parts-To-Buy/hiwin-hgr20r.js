/* HIWIN HGR20R: rail 20 wide, 17.5 high, holes every 60, 2140 long = 35 x 60 + 2 x 20. It stands along Y, its mounting side is Z = 0. kit.hgr20(length, holes) gives the mesh for another length. Grooves by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit, shop: { C, mesh, model } } = window.STModel, { move, rot, H, HOLE, circ } = kit;
const sec = [[-10, 0], [10, 0], [10, 7.2], [8, 9], [8, 12], [10, 13.8], [10, 16.6], [9.1, 17.5], [-9.1, 17.5], [-10, 16.6], [-10, 13.8], [-8, 12], [-8, 9], [-10, 7.2]];
const rail = kit.hgr20 = (L, n) => mesh(m => { m.in(g => g.slab(sec, 0, L, C.steel), move(0, L, 0), rot(0, H)); for (let i = 0; i < n; i++) m.in(g => { g.turn([[4.75, .06], [3.1, .06]], C.dark, 24); g.patch(circ(3.1, 20), .05, HOLE); }, move(0, 20 + i * 60, 17.5)); for (let i = 2; i < n - 1; i += 3) m.text('HGR20R', 0, 50 + i * 60, 17.6, 3.6, '#16191c'); });
model('hiwin_rail', () => [{ id: 'rail', mesh: rail(2140, 36) }]);
})();
