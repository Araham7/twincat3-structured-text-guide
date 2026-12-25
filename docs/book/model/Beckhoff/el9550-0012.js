/* Beckhoff EL9550-0012: EtherCAT Terminal, surge filter for the system and field supply, 12 x 100 x 68 mm. Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Shared housing with 8 terminal points; it has no power contacts at the left side. The CAD file is plain grey: the colors are chosen here after the public product photo. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: { bk }, MODELS } = window.STModel;
const s = bk.EL.el9550_0012 = { in: 0, name: 'EL9550-0012', bz: [bk.ORA, '07', '08'], rows: [['24V', '0V'], ['24V', '24V'], ['0V', '0V'], ['24V', '0V']], num: 1, nx: 5.6, lit: [['sys', 'g', 0], ['field', 'g', 1]] };
MODELS.el9550_0012 = bk.solo(s);
})();
