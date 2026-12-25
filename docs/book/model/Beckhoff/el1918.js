/* Beckhoff EL1918: EtherCAT Terminal, 8 safe digital inputs, TwinSAFE, 12 x 100 x 68 mm. Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Shared housing with 16 terminal points. The CAD file is plain grey: the colors are chosen here after the public product photo. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: { bk, mat }, MODELS } = window.STModel;
const Y = mat('#ffb600', 0, .45);
const s = bk.EL.el1918 = { hd: 1, k: Y, pit: mat('#b58d12', 0, .6), sq: mat('#5f4e08', 0, .6), latch: mat('#ee8c0a', 0, .45), name: 'EL1918', bz: [mat('#b4ba28', 0, .5), '07', '08'], back: mat('#d8d048', 0, .4), lit: Array.from({ length: 8 }, (_, i) => ['in' + (i + 1), 'g', i]) };
MODELS.el1918 = bk.solo(s);
})();
