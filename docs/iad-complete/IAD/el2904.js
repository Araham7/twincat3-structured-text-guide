/* Beckhoff EL2904: EtherCAT Terminal, 4 safe digital outputs 24 V DC, 0.5 A, TwinSAFE, 24 x 100 x 68 mm. Own model, written in code; width and terminal points after the public documentation, the rest is the shared housing with 8 terminal points, twice: no part of it is measured. No logo.
   Points of the right half: 1' = output 1 +, 2' = output 1 -, 3' = output 3 +, 4' = output 3 -, 5' = output 2 +, 6' = output 2 -, 7' = output 4 +, 8' = output 4 -. Load it after housing.js. MIT License. */
(() => {
'use strict';
const { kit: { bk, mat, move }, MODELS } = window.STModel;
const Y = mat('#ffb600', 0, .45), half = (name, r) => ({ k: Y, num: 1, name, nx: 4, free: mat('#b4ba28', 0, .5), latch: mat('#ee8c0a', 0, .45), bz: [mat('#d8322a', 0, .45), ...r], ...(name ? {} : { in: 0 }) });
const s = bk.EL.el2904 = { w: 24, draw: m => { const p = bk.terminal(m, half('EL2904', ['', ''])); m.in(g => bk.terminal(g, half('', ['1', '2'])), move(12, 0, 0)); return p; }, lit: Array.from({ length: 4 }, (_, i) => ['out' + (i + 1), 'g', i * 2]) };
MODELS.el2904 = bk.solo(s);
})();
