/* Beckhoff EL5102: EtherCAT Terminal, 2 incremental encoder inputs, 24 x 100 x 68 mm. Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   Two shared housings with 16 terminal points side by side: channel 1 at the left, channel 2 at the right. The CAD file is plain grey: the colors are chosen here after the public product photo. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: { bk, move }, MODELS } = window.STModel;
const half = (name, a, b, more) => ({ hd: 1, name, bz: [bk.GRY, a, b], ...more });
const s = bk.EL.el5102 = { w: 24, wide: 6, draw: m => { const p = bk.terminal(m, half('EL5102', '05', '06')); let q; m.in(g => { q = bk.terminal(g, half('', '07', '08', { in: 0 })); }, move(12, 0, 0)); return [...p, ...q.map(([x, ...r]) => [x + 12, ...r])]; },
  lit: [['a1', 'g', 0], ['b1', 'g', 1], ['c1', 'g', 2], ['run', 'g', 8], ['diag', 'r', 9], ['a2', 'g', 16], ['b2', 'g', 17], ['c2', 'g', 18]] };
MODELS.el5102 = bk.solo(s);
})();
