/* Siemens 5SY4325-7: circuit breaker, 3 poles, C25, 54 x 90 x 76. Order code and size are not checked on the site of the maker yet. Z = 0 is the DIN rail side. Details by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, on, circ, rr, mat, H, PI, HOLE, pan }, shop: { C, mesh, model, term, foot, hole } } = window.STModel;
const mcb = mesh(m => { foot(m, 54); for (const x of [-18, 0, 18]) { const P = [[0, -45], [44, -45], [50, -40], [50, -23], [70, -23], [70, 23], [50, 23], [50, 40], [44, 45], [0, 45]]; m.in(g => g.slab(P, -8.9, 8.9, C.ivory, { b: .3, b0: .3 }), move(x, 0, 0), rot(1, -H)); for (const y of [32, -32]) term(m, x, y, 50, 8.5, C.ivory); m.text('C25', x, 11.4, 70.1, 4, '#24282c'); } m.box(0, -2, 72.8, 52, 9, 6, C.blk, .6, 1.4); m.text('5SY4325-7', 0, 19, 70.1, 2.8, '#24282c'); m.text('400 V~', 0, -14, 70.1, 2.6, '#24282c'); ['1', '3', '5'].forEach((t, i) => { m.text(t, i * 18 - 18, 25.6, 50.1, 2.6, '#24282c'); m.text(String(+t + 1), i * 18 - 18, -25.6, 50.1, 2.6, '#24282c'); }); });
model('siemens_5sy4325', () => [{ id: 'breaker', mesh: mcb }]);
})();
