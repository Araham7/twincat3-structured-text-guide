/* Siemens 3LD2103-0TK53: main switch, 3 poles, 25 A, 67 x 84 x 92.5, red handle on a yellow plate 67 x 67. Z = 0 is the front of the door. Turn the handle: view.set('handle', move(0, 0, 9.2) with rot(2, a)). Details by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, on, circ, rr, mat, H, PI, HOLE, pan }, shop: { C, mesh, model, term, foot, hole } } = window.STModel;
const main = mesh(m => { m.box(0, 0, -29, 48, 84, 50, C.blk, 1.5, 3); for (const y of [33, -33]) for (const x of [-15, 0, 15]) term(m, x, y, -4, 9, C.mid); m.rod(11, -6, 1, C.blk, 32); for (const x of [-18, 18]) for (const y of [-18, 18]) m.in(g => g.rod(3, -6, 1, C.zinc, 16), move(x, y, 0)); m.box(0, 0, 2, 67, 67, 4, C.yel, 1, 3); for (const x of [-24, 24]) for (const y of [-24, 24]) hole(m, x, y, 4, 2.4); m.in(g => g.turn([[25, 4], [25, 9], [24, 10], [0, 10]], C.yel, 48)); m.text('I ON', 0, 29.3, 4.1, 4, '#16191c'); m.text('0', 29.3, 1.5, 4.1, 4.4, '#16191c'); m.text('OFF', 29.3, -2.6, 4.1, 2.2, '#16191c'); m.text('3LD2103-0TK53', 0, -28.2, 4.1, 2.6, '#16191c'); m.text('25 A   690 V', 0, -31.4, 4.1, 2.1, '#16191c'); });
const knob = mesh(m => { m.turn([[20, 0], [20, 12], [18.5, 14], [0, 14]], C.red, 48); m.box(0, 0, 20, 13, 46, 18.5, C.red, 2.5, 4); m.patch([[-1, 12], [1, 12], [1, 22], [-1, 22]], 29.4, C.ivory); });
model('siemens_3ld2103', () => [{ id: 'switch', mesh: main }, { id: 'handle', mesh: knob, base: move(0, 0, 9.2) }]);
})();
