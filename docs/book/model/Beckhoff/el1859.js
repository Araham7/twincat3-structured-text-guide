/* Beckhoff EL1859: EtherCAT Terminal, 8 digital inputs and 8 digital outputs 24 V DC, 12 x 100 x 68 mm. Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Shared housing with 16 terminal points: 1 to 8 are inputs, 9 to 16 outputs. The CAD file is plain grey: the colors are chosen here after the public product photo. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: { bk, mat }, MODELS } = window.STModel;
const s = bk.EL.el1859 = { hd: 1, name: 'EL1859', bz: [mat('#a8a51c', 0, .5), '07', '08'], back: mat('#d8c63c', 0, .4), led: mat('#4c7a34', 0, .3), lit: Array.from({ length: 16 }, (_, i) => [i < 8 ? 'in' + (i + 1) : 'out' + (i - 7), 'g', i]) };
MODELS.el1859 = bk.solo(s);
})();
