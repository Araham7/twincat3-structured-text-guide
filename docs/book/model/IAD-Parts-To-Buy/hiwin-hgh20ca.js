/* HIWIN HGH20CA: block for the rail HGR20R, 44 wide, 77.5 long, top 30 above the mounting side of the rail (Z = 0), 4 x M5 on 32 x 36. It slides along Y. End caps by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, H }, shop: { C, mesh, model, hole } } = window.STModel;
const blk = [[-22, 4.6], [-11.4, 4.6], [-11.4, 18.6], [11.4, 18.6], [11.4, 4.6], [22, 4.6], [22, 29], [21, 30], [-21, 30], [-22, 29]];
const cap = blk.map(([x, y]) => [x * .985, Math.min(29, Math.max(5.2, y))]);
const block = mesh(m => { m.in(g => { g.slab(blk, -25.3, 25.3, C.steel); [1, -1].forEach(s => { g.slab(cap, Math.min(s * 25.3, s * 36.5), Math.max(s * 25.3, s * 36.5), C.green); g.slab(cap, Math.min(s * 36.5, s * 38.75), Math.max(s * 36.5, s * 38.75), C.seal); }); }, rot(0, H)); for (const x of [-16, 16]) for (const y of [-18, 18]) hole(m, x, y, 30, 2.5); m.in(g => { g.rod(3, 0, 5, C.brass, 6); g.rod(1.9, 5, 12, C.brass, 14); }, move(0, 38.75, 24), rot(0, -H)); m.text('HGH20CA', 0, 0, 30.1, 4.5, '#3c4146'); });
model('hiwin_block', () => [{ id: 'block', mesh: block }]);
})();
