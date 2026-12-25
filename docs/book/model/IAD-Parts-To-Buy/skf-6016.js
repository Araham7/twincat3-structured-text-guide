/* SKF 6016-2RS1: deep groove ball bearing with two seals, 80 x 125 x 22. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { shop: { model, radial } } = window.STModel;
const M = radial(80, 125, 22, '6016-2RS1');
model('skf_6016', () => [{ id: 'bearing', mesh: M }]);
})();
