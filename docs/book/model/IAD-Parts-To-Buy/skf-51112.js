/* SKF 51112: thrust ball bearing, 60 x 85 x 17. Y = 0 is its lower side. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { rot, H }, shop: { model, thrust } } = window.STModel;
const M = thrust(60, 85, 17, 22, 'SKF 51112');
model('skf_51112', () => [{ id: 'bearing', mesh: M, base: rot(0, -H) }], [-.6, .5]);
})();
