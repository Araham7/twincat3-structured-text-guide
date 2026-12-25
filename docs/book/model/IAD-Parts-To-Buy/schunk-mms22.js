/* SCHUNK MMS 22-S-M8-PNP (0301032): magnetic switch for a C-slot, cable 2.2 thick and 30 cm long, plug M8 with 3 pins. The cable is drawn in a loop; length of the head by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, H, thread, mat }, shop: { C, mesh, model } } = window.STModel;
const s = mesh(m => { m.box(0, 0, 0, 24, 4.4, 4, C.blk, .8, 1); m.box(0, 0, 1.4, 22, 3.2, 2.6, C.blk, .5, 1); m.in(g => { g.rod(1.3, 0, .5, C.steel, 18); g.box(0, 0, .55, 1.9, .5, .15, C.blk); }, move(6, 0, 2.5)); m.box(-9, 0, 2.75, 2.2, 1.6, .3, C.yel, .1); m.text('MMS 22', -1.6, 0, 2.75, 2, '#e6e8ea'); m.tube([[12, 0, 0], [24, 0, 0], [48, 12, 0], [52, 40, 0], [28, 52, 0], [10, 36, 0], [24, 10, 1], [60, -8, 2], [84, -8, 2]], 1.1, C.blk, 10); m.in(g => { g.turn([[1.2, 0], [3.4, 3], [4.6, 5], [4.6, 18], [3.9, 19], ...thread(4, 19, 25, 1), [3.4, 25.5], [2.9, 25.5], [2.9, 21], [0, 21]], C.steel, 28); [0, 1, 2].forEach(i => g.in(q => q.rod(.5, 21, 25, C.brass, 8), move(1.5 * Math.cos(i * 2.09), 1.5 * Math.sin(i * 2.09), 0))); }, move(83, -8, 2), rot(1, H)); m.text('M8', 94, -8, 6.7, 3, '#16191c'); });
model('schunk_mms22', () => [{ id: 'sensor', mesh: s }], [-.35, .5]);
})();
