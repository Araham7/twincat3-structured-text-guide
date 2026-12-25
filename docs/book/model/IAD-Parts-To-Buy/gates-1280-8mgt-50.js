/* Gates PowerGrip GT3 belt 1280-8MGT-50 with pulleys of 28 and 72 teeth, for J1 of the IAD. Bores and hubs are those of the IAD, not of the catalogue. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { shop: { drive, model } } = window.STModel;
model('gates_j1', () => drive(28, 72, 1280, 50, 15, 40, 8, '1280-8MGT-50'), [-.5, .6]);
})();
