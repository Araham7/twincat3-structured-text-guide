/* Gates PowerGrip belt 525-5MGT-09 with two pulleys of 60 teeth, 112.5 apart, for the encoder of J1 of the IAD. Bores and hubs are those of the IAD, not of the catalogue. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { shop: { drive, model } } = window.STModel;
model('gates_enc_j1', () => drive(60, 60, 525, 9, 40, 5, 5, '525-5MGT-09'), [-.5, .6]);
})();
