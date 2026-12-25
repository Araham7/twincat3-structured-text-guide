/* Beckhoff EL6070: EtherCAT Terminal, license key for TwinCAT 3.1, 12 x 100 x 78 mm (measured: 14.8 x 100 x 77.9 mm with the keys at the left side). Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Upper part of the shared housing, below it the closed cover of the CAD file from 2024; older product photos show 8 terminal points there. The CAD file is plain grey: the colors are chosen here. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: { bk }, MODELS } = window.STModel;
const { CASE, INK, hull, rect, say } = bk;
/* closed cover with the raised grip, a part of its own */
function cover(m) {
  hull(m, [[45, -32.4], [49.9, -32.4], [51.4, -31.4], [53.2, -26.3], [53.2, -11.9], [55.2, -7.5], [55.2, 5.3], [57.2, 5.8], [57.2, 23.7], [59.2, 27.1], [59.2, 41.1], [58.4, 41.88], [51, 41.88], [51, 26.1], [49, 24.9], [49, 8.6], [47, 6.5], [47, -9.8], [45, -11.8]], .1, 11.9, CASE);
  hull(m, [[53.1, -26.4], [66.5, -13.3], [66.5, 19.7], [59.1, 27.1]], .9, 9.2, CASE, [1]);
  m.wall(rect(.9, 9.2, -13.3, 19.7), 66.5, rect(2.3, 7.8, -9.5, 15.8), 70.5, CASE, .5); m.patch(rect(2.3, 7.8, -9.5, 15.8), 70.5, CASE); say(m, 'EL6070', 6, 34, 59.23, 3, 0, INK);
}
const s = bk.EL.el6070 = { cover: [[45, -32.4], [45, -11.8], [47, -9.8], [47, 6.5], [49, 8.6], [49, 24.9], [51, 26.1], [51, 41.9]], more: cover, bz: [bk.GRY, '07', '08'], on: ['g', , 'g', , 'y', , 'r'], lit: [['run', 'g', 0], ['busy', 'g', 2], ['init', 'y', 4], ['err', 'r', 6]] };
MODELS.el6070 = bk.solo(s);
})();
