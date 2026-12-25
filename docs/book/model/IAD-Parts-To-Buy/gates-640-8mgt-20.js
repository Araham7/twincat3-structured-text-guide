/* Gates PowerGrip GT3 belt 640-8MGT-20 with pulleys of 25 and 60 teeth, for J3 of the IAD. Bores and hubs are those of the IAD, not of the catalogue. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { shop: { drive, model } } = window.STModel;
model('gates_j3', () => drive(25, 60, 640, 20, 11, 30, 8, '640-8MGT-20'), [-.5, .6]);
})();
