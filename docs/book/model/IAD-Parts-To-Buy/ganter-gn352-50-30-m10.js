/* Ganter GN 352-50-30-M10-S-55: rubber stop, 50 diameter, 30 high, stud M10 x 28. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { thread, rot, H }, shop: { C, mesh, model, around } } = window.STModel;
const s = mesh(m => { m.turn([[0, 30], [23.5, 30], [25, 28.5], [25, 2]], C.rub, 56); m.turn([[25, 2], [25, 0], [5, 0]], C.zinc, 56); m.turn([[0, -28], [4.2, -28], [5, -27], ...thread(5, -27, -.5, 1.5)], C.zinc, 28); around(m, 'GN 352-50-30', 25, 18, 4, '#d5d9dc'); around(m, 'M10   55 SHORE', 25, 10.5, 3.2, '#d5d9dc'); });
model('ganter_gn352', () => [{ id: 'stop', mesh: s, base: rot(0, -H) }]);
})();
