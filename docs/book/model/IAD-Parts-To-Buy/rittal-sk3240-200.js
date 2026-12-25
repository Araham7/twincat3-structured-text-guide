/* Rittal SK 3240.200: outlet filter for the fan SK 3240.124. Cover 255 x 255 x 25, opening in the wall 224 x 224, 0.56 kg. Z = 0 is the outside of the wall. Slats, mat and the depth of 20 behind the wall are drawn by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { rr, sheet, rot, PI }, shop: { C, mesh, model, louvre } } = window.STModel;
const f = mesh(m => {
  louvre(m, 255, 25, 'SK 3240.200', 'AIR OUT'); const s = [[-103, -103], [103, -103], [103, 103], [-103, 103]];
  sheet(m, rr(222, 222, 6, 4), -20, 0, C.lgrey, [s]); m.box(0, 0, -6, 206, 206, 10, C.ivory); for (let i = -4; i <= 4; i++) { m.box(i * 22, 0, -15, 3, 206, 8, C.lgrey, .4); m.box(0, i * 22, -15, 206, 3, 8, C.lgrey, .4); } for (const x of [-1, 1]) for (const y of [-60, 60]) m.box(x * 111, y, -9, 3, 26, 12, C.lgrey, .5);
});
model('rittal_sk3240_200', () => [{ id: 'filter', mesh: f }], [-.5, .2]);
})();
