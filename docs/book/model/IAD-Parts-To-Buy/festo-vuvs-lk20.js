/* Festo VUVS-LK20-M52-AD-G18-1C1-S (8043214): 5/2 valve with one coil 24 V DC, 21 wide, G1/8. Length and height are drawn by eye: take the CAD file of the maker for a bracket. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, on, circ, H, PI, HOLE, mat }, shop: { C, mesh, model, hole } } = window.STModel;
const BL = mat('#3d4246', .6, .4);
const v = mesh(m => { m.box(0, 0, 0, 92, 34, 21, C.alu, 1.2, 2); m.box(52, 0, 0, 14, 32, 20.4, BL, 1, 2); m.box(-49, 0, 0, 8, 32, 20.4, BL, 1, 2); m.in(g => { [[-13, '4'], [13, '2']].forEach(([x, t]) => { hole(g, x, 0, 17, 4.9); g.text(t, x + 8, 5, 17.1, 3, '#2a2e32'); }); }, rot(0, -H)); m.in(g => [[-22, '5'], [0, '1'], [22, '3']].forEach(([x, t]) => { hole(g, x, 0, 17, 4.9); g.text(t, x + 8, 5, 17.1, 3, '#2a2e32'); }), rot(0, H)); for (const [x, y] of [[-37, 11], [37, -11]]) { m.patch(circ(2.2, 18, x, y), 10.6, HOLE); m.in(g => g.patch(circ(2.2, 18, -x, y), 10.6, HOLE), rot(1, PI)); } m.box(67, 4, 0, 20, 24, 20, C.blk, 1.5, 2); m.box(69, 27, 0, 22, 24, 21, C.blk, 1.5, 2); m.in(g => { g.rod(6, 0, 9, C.blk, 6); g.rod(3, 9, 26, C.mid, 16); }, move(69, 38, 0), rot(0, -H)); m.in(g => { g.rod(2.6, 0, 1, C.blue, 18); g.box(0, 0, 1.1, 3.4, .7, .2, HOLE); }, move(52, 9, 10.1)); m.text('VUVS-LK20', 0, 2, 10.6, 5, '#2a2e32'); });
model('festo_vuvs', () => [{ id: 'valve', mesh: v }]);
})();
