/* SKF 51114: thrust ball bearing, 70 x 95 x 18. Y = 0 is its lower side. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { rot, H }, shop: { model, thrust } } = window.STModel;
const M = thrust(70, 95, 18, 24, 'SKF 51114');
model('skf_51114', () => [{ id: 'bearing', mesh: M, base: rot(0, -H) }], [-.6, .5]);
})();
