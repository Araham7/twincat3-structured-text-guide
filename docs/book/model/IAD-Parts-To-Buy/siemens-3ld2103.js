/* Siemens 3LD2103-0TK53: main switch, 3 poles, 25 A, 67 x 84 x 92.5, red handle on a yellow plate 67 x 67. Z = 0 is the front of the door. Turn the handle: view.set('handle', move(0, 0, 9.2) with rot(2, a)). Details by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, on, circ, rr, mat, H, PI, HOLE, pan }, shop: { C, mesh, model, term, foot, hole } } = window.STModel;
const main = mesh(m => { m.box(0, 0, -29, 48, 84, 50, C.blk, 1.5, 3); for (const y of [33, -33]) for (const x of [-15, 0, 15]) term(m, x, y, -4, 9, C.mid); m.box(0, 0, 2, 67, 67, 4, C.yel, 1, 4); for (const x of [-24, 24]) for (const y of [-24, 24]) hole(m, x, y, 4, 2.4); m.in(g => g.turn([[25, 4], [25, 9], [24, 10], [0, 10]], C.yel, 48)); });
const knob = mesh(m => { m.turn([[20, 0], [20, 12], [18.5, 14], [0, 14]], C.red, 48); m.box(0, 0, 20, 13, 46, 18.5, C.red, 2.5, 4); m.patch([[-1, 12], [1, 12], [1, 22], [-1, 22]], 29.4, C.ivory); });
model('siemens_3ld2103', () => [{ id: 'switch', mesh: main }, { id: 'handle', mesh: knob, base: move(0, 0, 9.2) }]);
})();
