/* Beckhoff EL1918: EtherCAT Terminal, 8 safe digital inputs, TwinSAFE, 12 x 100 x 68 mm. Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Shared housing with 16 terminal points. The CAD file is plain grey: the colors are chosen here after the public product photo. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: { bk, mat }, MODELS } = window.STModel;
const Y = mat('#ffc400', 0, .45);
const s = bk.EL.el1918 = { hd: 1, k: Y, pit: mat('#6e5a0c', 0, .6), name: 'EL1918', bz: [mat('#a8a51c', 0, .5), '07', '08'], back: mat('#d8c63c', 0, .4), led: mat('#1e2326', 0, .3), lit: Array.from({ length: 8 }, (_, i) => ['in' + (i + 1), 'g', i]) };
MODELS.el1918 = bk.solo(s);
})();
