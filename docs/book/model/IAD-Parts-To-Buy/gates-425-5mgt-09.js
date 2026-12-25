/* Gates PowerGrip belt 425-5MGT-09 with two pulleys of 48 teeth, 92.5 apart, for the encoders of J2 and J3 of the IAD. Bores and hubs are those of the IAD, not of the catalogue. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { shop: { drive, model } } = window.STModel;
model('gates_enc_j23', () => drive(48, 48, 425, 9, 30, 5, 5, '425-5MGT-09'), [-.5, .6]);
})();
