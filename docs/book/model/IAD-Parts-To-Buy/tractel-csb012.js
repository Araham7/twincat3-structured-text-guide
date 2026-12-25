/* Tractel CSB012 (104359): steel sheave with a ball bearing 6205-2RS for wire rope 6 to 7. 150 outside, 133 at the bottom of the groove, groove radius 3.7, hub 32 wide, bore 25. The web is drawn by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { rot, PI }, shop: { C, mesh, model } } = window.STModel;
const s = mesh(m => { const g = [[56, -10], [73.5, -10], [75, -8.5]]; for (let a = -78; a <= 78; a += 13) g.push([70.2 - 3.7 * Math.cos(a * PI / 180), 3.7 * Math.sin(a * PI / 180)]); m.turn([...g, [75, 8.5], [73.5, 10], [56, 10], [53, 5], [34, 5], [31, 8], [31, 16], [26.1, 16], [26.1, 8]], C.zinc, 72); m.turn([[56, -10], [53, -5], [34, -5], [31, -8], [31, -16], [26.1, -16], [26.1, -8]].reverse(), C.zinc, 72);
  m.turn([[23, -7.5], [26, -7.5], [26, 7.5], [23, 7.5]], C.steel, 48); m.turn([[12.5, -7.5], [15.6, -7.5], [15.6, 7.5], [12.5, 7.5], [12.5, -7.5]], C.steel, 48); [0, PI].forEach(a => m.in(q => q.turn([[23, 6.9], [15.6, 6.9]], C.seal, 48), rot(0, a))); [0, PI].forEach(a => m.in(q => { q.text('CSB012', 0, 43, 5.2, 7, '#16191c'); q.text('6-7 mm', 0, -40, 5.2, 5, '#16191c'); q.text('WLL 1.6 t', 0, -47, 5.2, 4.4, '#16191c'); }, rot(1, a))); });
model('tractel_csb012', () => [{ id: 'sheave', mesh: s }], [-.75, .25]);
})();
