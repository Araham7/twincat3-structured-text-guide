/* Gates PowerGrip GT3 belt 1040-8MGT-30 with pulleys of 22 and 80 teeth, for J2 of the IAD. Bores and hubs are those of the IAD, not of the catalogue. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { shop: { drive, model } } = window.STModel;
model('gates_j2', () => drive(22, 80, 1040, 30, 11, 35, 8, '1040-8MGT-30'), [-.5, .6]);
})();
