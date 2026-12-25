/* Beckhoff EL9184: EtherCAT Terminal, 8 x 24 V DC and 8 x 0 V DC, 12 x 100 x 68 mm. Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Shared housing with 16 terminal points, no lamps. The CAD file is plain grey: the colors are chosen here after the public product photo. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: { bk }, MODELS } = window.STModel;
const s = bk.EL.el9184 = { hd: 1, blank: 1, name: 'EL9184', bz: [bk.GRY, '07', '08'], lit: [] };
MODELS.el9184 = bk.solo(s);
})();
