/* Hilti HST3 M20: expansion anchor with washer and nut (30 across the flats). Length 170 is the shortest one of the size; choose the length for the base plate and the grout. Cone and sleeve are drawn by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { thread, rot, H, circ }, shop: { C, mesh, model, around } } = window.STModel;
const s = mesh(m => { m.turn([[0, -125], [10, -125], [10.6, -122], [7.6, -101], [7.6, -92], [9.6, -90], [9.6, -20], ...thread(10, -20, 44, 2.5), [8.4, 45], [0, 45]], C.zinc, 36); m.turn([[8, -120], [10.7, -119], [10.7, -93], [8, -92]], C.dark, 36); m.turn([[10.4, 0], [18.5, 0], [18.5, 3], [10.4, 3], [10.4, 0]], C.zinc, 44); m.slab(circ(17.32, 6), 3, 21, C.zinc, { b: 1 }); around(m, 'HST3', 9.6, -48, 3.8); around(m, 'M20x170', 9.6, -55, 2.5); });
model('hilti_hst3_m20', () => [{ id: 'anchor', mesh: s, base: rot(0, -H) }], [-.6, .2]);
})();
