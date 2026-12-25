/* Beckhoff EL3072: EtherCAT Terminal, 2 analog inputs, +/-10 V or +/-20 mA, 12 x 100 x 68 mm. Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Shared housing with 16 terminal points. The CAD file is plain grey: the colors are chosen here after the public product photo. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: { bk, mat }, MODELS } = window.STModel;
const s = bk.EL.el3072 = { hd: 1, name: 'EL3072', bz: [mat('#2c8a3c', 0, .5)], back: mat('#5aa85c', 0, .4), led: mat('#8b9094', 0, .3), lit: [['run', 'g', 0], ['err1', 'r', 8], ['err2', 'r', 9]] };
MODELS.el3072 = bk.solo(s);
})();
