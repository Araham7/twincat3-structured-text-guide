/* Pilz PNOZ s4 (750104): safety relay, 22.5 x 98 x 120, 3 NO + 1 NC, 24 V DC, plug-in screw terminals. Front details by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { mat, circ, HOLE, move }, shop: { C, mesh, model, term, foot } } = window.STModel;
const YE = mat('#f2c500', 0, .45), LED = mat('#39d05c', 0, .3);
const m0 = mesh(m => { foot(m, 22.5); m.box(0, 0, 50, 22.5, 98, 100, C.lgrey, .3, .8); m.box(0, 0, 109, 22.5, 52, 22, YE, .4, 1); for (const s of [1, -1]) for (const [y, z] of [[43, 100], [32, 106]]) { m.box(0, s * y, z - 3, 21.6, 10.4, 12, C.blk, .4); for (const x of [-7.6, -2.5, 2.6, 7.7]) term(m, x, s * y, z + 3, 4.4, C.blk); } ['POWER', 'IN1', 'IN2', 'OUT', 'RESET', 'FAULT'].forEach((t, i) => { m.patch(circ(1.1, 16, -7.5, 17 - i * 4.4), 120.1, LED); m.text(t, 1.5, 17 - i * 4.4, 120.1, 2, '#1c1f22'); }); m.in(g => { g.turn([[4.6, 0], [4.6, 1.6], [0, 1.6]], C.blk, 32); g.box(0, 0, 1.7, 6.4, 1, .2, YE); }, move(0, -15.5, 119.4)); m.text('PNOZ s4', 0, 22.6, 120.1, 2.8, '#1c1f22'); });
model('pilz_pnoz_s4', () => [{ id: 'relay', mesh: m0 }]);
})();
