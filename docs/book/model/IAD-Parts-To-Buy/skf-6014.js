/* SKF 6014-2RS1: deep groove ball bearing with two seals, 70 x 110 x 20. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { shop: { model, radial } } = window.STModel;
const M = radial(70, 110, 20, '6014-2RS1');
model('skf_6014', () => [{ id: 'bearing', mesh: M }]);
})();
