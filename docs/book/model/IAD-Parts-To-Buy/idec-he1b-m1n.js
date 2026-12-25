/* IDEC HE1B-M1N: three position enabling switch (off, on, off) for front mounting, 30 x 13.6 x 24, holes 24 apart, 1 NO. Two of them in parallel hand positions or in two channels. Rounding of the button by eye. Z = 0 is the front of the panel. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { circ, H, move, rot }, shop: { C, mesh, model, hole } } = window.STModel;
const b = mesh(m => { m.box(0, 0, .8, 30, 13.6, 1.6, C.blk, .3, 2); for (const x of [-12, 12]) hole(m, x, 0, 1.6, 1.4); m.box(0, 0, -6, 19, 12, 12, C.blk, .4, .6); for (const x of [-4.5, 4.5]) m.box(x, 0, -14.8, 2.8, .5, 6, C.brass); for (const a of [-H, H]) m.in(g => g.text('HE1B-M1N', 0, a > 0 ? -6 : 6, 6.1, 2.4, '#e6e8ea'), rot(0, a)); m.in(g => { g.text('C', -4.5, 3.4, 12.1, 2.2, '#e6e8ea'); g.text('NO', 4.5, 3.4, 12.1, 2.2, '#e6e8ea'); }, rot(1, 2 * H)); });
const k = mesh(m => m.box(0, 0, 3.2, 16, 9.6, 6, C.mid, 1.6, 2));
model('idec_he1b', () => [{ id: 'switch', mesh: b }, { id: 'button', mesh: k }]);
})();
