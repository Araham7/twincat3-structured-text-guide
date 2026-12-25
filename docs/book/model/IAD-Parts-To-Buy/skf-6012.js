/* SKF 6012-2RS1: deep groove ball bearing with two seals, 60 x 95 x 18. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { shop: { model, radial } } = window.STModel;
const M = radial(60, 95, 18, '6012-2RS1');
model('skf_6012', () => [{ id: 'bearing', mesh: M }]);
})();
