/* Siemens 3RT2026-1BB40: contactor, 25 A, coil 24 V DC, 45 x 85 x 107. Z = 0 is the DIN rail side. Details by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, on, circ, rr, mat, H, PI, HOLE, pan }, shop: { C, mesh, model, term, foot, hole } } = window.STModel;
const cont = mesh(m => { foot(m, 45); m.box(0, 0, 32, 45, 85, 64, C.blk, .8, 1); m.box(0, 0, 76, 45, 62, 24, C.mid, 1, 1.5); m.box(0, 0, 97, 40, 46, 20, C.mid, 1.2, 1.5); m.box(0, 0, 107.05, 13, 20, .1, C.blk); for (const s of [1, -1]) { for (const x of [-14, 0, 14]) term(m, x, s * 36.5, 64, 10, C.blk); for (const x of [-15.5, 15.5]) term(m, x, s * 26.5, 88, 6.5, C.blk); } m.text('3RT2026-1BB40', 0, 17, 107.1, 2.9, '#202326'); ['1L1', '3L2', '5L3'].forEach((t, i) => m.text(t, (i - 1) * 8, 26.6, 88.1, 2.3, '#202326')); ['2T1', '4T2', '6T3'].forEach((t, i) => m.text(t, (i - 1) * 8, -26.6, 88.1, 2.3, '#202326')); m.text('25 A   24 V DC', 0, 13, 107.1, 2.3, '#202326'); m.text('A1', -14, -17, 107.1, 2.6, '#202326'); m.text('A2', 14, -17, 107.1, 2.6, '#202326'); });
model('siemens_3rt2026', () => [{ id: 'contactor', mesh: cont }]);
})();
