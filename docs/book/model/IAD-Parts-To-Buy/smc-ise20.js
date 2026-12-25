/* SMC ISE20-P-01: digital pressure switch, PNP, front 30 x 30, R1/8, 12 to 24 V DC. Body depth and screen by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, H, PI, mat, thread, circ, HOLE }, shop: { C, mesh, model } } = window.STModel;
const SCR = mat('#101418', 0, .12);
const s = mesh(m => { m.box(0, 0, 3, 30, 30, 6, C.lgrey, 1, 2); m.box(0, 0, -9, 27.5, 27.5, 18, C.lgrey, .8, 1); m.box(0, 4, 6.05, 25, 15, .3, SCR, .1, 1); m.text('0.60', -1, 6.5, 6.3, 5.5, '#46e06a', { f: 'b' }); m.text('P_1 0.50', -3, -.6, 6.3, 2.5, '#f0a63a', { f: 'b' }); m.text('MPa', 9.3, -.6, 6.3, 1.7, '#e8eaec'); [-9, 0, 9].forEach((x, i) => { m.box(x, -9, 6.2, 7, 4.4, .8, C.mid, .3, 1); m.text(['▲', 'S', '▼'][i].replace('▲', '+').replace('▼', '-'), x, -9, 6.7, 2.6, '#202326'); }); m.in(g => { g.slab(circ(6.9, 6), 0, 6, C.brass); g.turn(thread(4.9, 6, 14, 1), C.brass, 28); g.patch(circ(3, 18), 14, HOLE); }, move(0, 0, -18), rot(0, PI)); for (const a of [-H, H]) m.in(g => { g.text('ISE20-P-01', a > 0 ? 9 : -9, 2.5, 13.85, 1.9, '#16191c'); g.text('0-1 MPa  24 V DC', a > 0 ? 9 : -9, -1.5, 13.85, 1.15, '#16191c'); }, rot(1, a)); m.tube([[9, -8, -17], [9, -9, -28], [10, -26, -36], [10, -46, -36]], 1.75, C.blk, 12); });
model('smc_ise20', () => [{ id: 'switch', mesh: s }]);
})();
