/* Schaeffler VLU200414: four point contact slewing ring without teeth. 518 outside, 304 inside, 56 high, 8 holes 18 on 490, 12 holes 18 on 332; rings 44.5 high, flanges 20 thick. The seal lips are drawn by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { sheet, circ, rot, move, on, H }, shop: { C, mesh, model, ringP } } = window.STModel;
const outer = mesh(m => m.in(g => { g.turn([[207.75, 0], [233, 0], [233, 0], [233, 24.5], [259, 24.5]].slice(0, 0).concat([[207.75, 0], [232, 0], [232, 24.5]]), C.steel, 96); g.turn([[232, 44.5], [207.75, 44.5], [207.75, 0]], C.steel, 96); sheet(g, circ(259, 96), 24.5, 44.5, C.steel, [circ(231.9, 96), ...ringP(8, 245).map(p => circ(9, 24, ...p))]); for (const [t, a] of [['VLU200414', -22.5], ['518 x 304 x 56', 22.5], ['VLU200414', 157.5]]) g.in(k => k.text(t, 0, -245, 44.6, 9, '#16191c'), rot(2, a * Math.PI / 180)); }, rot(0, -H)));
const inner = mesh(m => m.in(g => { g.turn([[206.25, 11.5], [206.25, 56], [178, 56], [178, 11.5], [206.25, 11.5]], C.steel, 96); sheet(g, circ(178.1, 96), 11.5, 31.5, C.steel, [circ(152, 96), ...ringP(12, 166).map(p => circ(9, 24, ...p))]); g.turn([[206, 45], [211, 46], [210, 47.5], [206, 47.5]], C.seal, 96); g.turn([[208, .2], [203, -.2], [203, 1.5], [207.8, 11.4]], C.seal, 96); }, rot(0, -H)));
model('schaeffler_vlu200414', () => [{ id: 'outer', mesh: outer }, { id: 'inner', mesh: inner }], [-.6, .62]);
})();
