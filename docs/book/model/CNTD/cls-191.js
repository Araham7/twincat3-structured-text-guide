/* CNTD CLS-191: limit switch with adjustable arm and rubber roller, 1 NO + 1 NC. Own model, written in code after the public dimension drawing and a photo. No CAD data and no logo or test marks of the maker. Load it after viewer.js. MIT License.
   Housing 30.6 x 30, holes 53 above the bottom, axis of the arm 17.5 above the holes, roller 10 wide with its middle 43.2 in front of the back, arm 40 to 85 long. Measured on the picture of the drawing: head, clamp, arm, roller (about 49).
   X = across, Y = up, Z = to the front; Y = 0 is the bottom, Z = 0 the back (mounting side).
   The arm turns around X = 0, Y = 70.5: turn both parts with the same matrix, view.set('lever', rot(2, a)) and view.set('roller', rot(2, a)), a = -95 to 95 degrees. The contacts change at about 22.5 degrees.
   window.STModel.kit.cls191(length) gives the parts for an arm length of 40 to 85 mm. Models: 'cntd_cls191', 'cntd_cls191_pressed' */
(() => {
'use strict';
const { DSCR, H, HOLE, Mesh, NICK, PI, at2, circ, mat, move, on, pan, rot, rr, screw, sheet } = window.STModel.kit;
const CASE = mat('#232427', 0, .52), CASE2 = mat('#1c1d20', 0, .55), RUBBER = mat('#1a1b1d', 0, .62), ZINC = mat('#c9d3da', .9, .3), PLUG = mat('#d5dbe0', 0, .4), PRINT = mat('#e6e8ea', 0, .6), INK = '#e6e8ea', AX = 70.5;
function body() {
  const m = new Mesh(), slot = [-10.5, 10.5].map(x => at2(rr(5.2, 8.3, 2.55, 6), x, 53));
  /* housing with the two mounting holes, cover in front, cap below */
  m.in(g => sheet(g, [[-15.3, 3.2], [15.3, 3.2], [15.3, 58.6], [14, 60], [-14, 60], [-15.3, 58.6]], 0, 26.4, CASE, slot));
  m.slab([[-15.1, 3.6], [15.1, 3.6], [15.1, 45], [13.6, 46.6], [8.6, 46.6], [5.6, 50], [5.6, 59], [-5.6, 59], [-5.6, 50], [-8.6, 46.6], [-13.6, 46.6], [-15.1, 45]], 26.4, 30, CASE, { b: .5 });
  m.in(g => g.slab(rr(30.6, 30, 1, 3), 0, 3, CASE2, { b: .3, b0: .8, nobot: 1 }), move(0, 0, 15), rot(0, -H));
  [-7.5, 7.5].forEach(x => m.box(x, 2.4, 30, 7, .9, .2, HOLE));
  /* opening for the cable, with its plastic ring, seen from below */
  m.in(g => { g.slab(rr(29, 28.4, .6, 2), -.4, .02, CASE2, { nobot: 1, holes: [{ p: circ(10.6, 44), d: .3, w: CASE2, f: null }] }); g.turn([[11.2, .02], [11.2, .9], [8.7, 1], [8.7, -14]], PLUG, 44); g.patch(circ(8.7, 32), -13.9, HOLE); }, move(0, 0, 15), rot(0, H));
  /* head with cover, four screws and the round nose of the shaft */
  m.in(g => { g.slab(rr(24.2, 24, 1, 3), 0, 17, CASE, { b: .2, nobot: 1 }); g.slab(rr(24.2, 24, 1.6, 3), 17.4, 20, CASE2, { b: 1 }); g.slab(rr(23.4, 23.2, 1, 3), 17, 17.4, HOLE, { nobot: 1 }); for (const x of [-8.8, 8.8]) for (const y of [-8.8, 8.8]) pan(g, x, y, 19.6, 2.5); }, move(0, 60, 12), rot(0, -H));
  m.in(g => g.turn([[9.3, 24], [9.3, 30.4], [8.7, 31], [4, 31]], CASE, 48), move(0, AX, 0));
  /* print; the letters are after the photo, the marks of the maker are left out */
  const t = (s, x, y, h, f) => m.text(s, x, y, 30.05, h, INK, f ? { f } : {}), bar = (x, y, w, a = 0, h = .22) => m.in(g => g.patch(rr(w, h, 0), 0, PRINT), move(x, y, 30.04), rot(2, a));
  t('CLS-191', 0, 39.6, 3.2); t('LIMIT SWITCH', 0, 35.6, 2.6); bar(0, 33.6, 25);
  t('AC-15', -9.6, 31.4, 1.7); t('6A/250VAC', 7.4, 31.4, 1.7); t('DC-13', -9.6, 28.4, 1.7); t('0.3A/220VDC', 6.4, 28.4, 1.7); t('Ui:380V', -8.8, 25.4, 1.7); t('Ith:10A', 1, 25.4, 1.7); t('IP65', 9.8, 25.4, 1.7); t('Uimp:2.5kV', -7.3, 22.4, 1.7); t('GB/T 14048.5', -6.2, 19.4, 1.7);
  t('13', -11.4, 15.6, 1.6); t('14(NO)', 1.2, 15.6, 1.6); t('11', -11.4, 11.4, 1.6); t('12(NC)', 1.2, 11.4, 1.6);
  bar(-9, 15.6, 1.8); bar(-3.6, 15.6, 2); bar(-6.4, 16.3, 4.2, .33); bar(-9, 11.4, 1.8); bar(-3.6, 11.4, 2); bar(-6.4, 11.8, 4.2, .2); bar(-8.1, 11.9, 1, H); bar(-6.4, 14, 4.2, H);
  return m;
}
/* arm: the origin is the axis of the shaft */
function lever(L) {
  const m = new Mesh(), top = L + 8, low = Math.min(-20.1, L - 86);
  m.turn([[4, 30.8], [4, 31.6], [5.2, 31.8], [8.6, 34.5]], ZINC, 36);
  /* clamp bent to a U */
  m.slab(at2(rr(19.4, 26.8, 1.2, 3), 0, 2.5), 34.5, 36, ZINC, { b: .2 }); [-1, 1].forEach(s => m.box(s * 9, 2.5, 37.4, 1.5, 26.8, 5, ZINC, .3));
  /* arm with its long slot and the fine teeth on both sides */
  const lo = Math.min(-15.2, low + 4.9), hi = L - 11; sheet(m, at2(rr(16.4, top - low, 1.2, 3), 0, (top + low) / 2), 36.05, 38, ZINC, [at2(rr(5.6, hi - lo, 2.8, 8), 0, (hi + lo) / 2)]);
  for (let y = low + 5; y < L - 27; y += 1.9) [-1, 1].forEach(s => m.patch(at2(rr(4.6, .5, 0), s * 5.5, y), 38.03, DSCR));
  /* screw of the shaft in the slot, clamping screw with washer above it */
  m.in(g => { g.turn([[4.7, 0], [4.7, .9], [0, .9]], ZINC, 32); }, move(0, 0, 36)); m.in(g => g.rod(2.7, 0, 1.2, NICK, 24, .2), move(0, 0, 36.6)); pan(m, 0, 0, 37.6, 2.65, NICK);
  m.in(g => g.turn([[6.6, 0], [6.6, .9], [6.3, 1.2], [0, 1.2]], ZINC, 40), move(0, 12.6, 38)); m.in(g => screw(g, 0, 0, 4.2, NICK), move(0, 12.6, 44.4)); m.in(g => g.rod(2.4, 0, 4, NICK, 24, .2), move(0, 12.6, 35));
  /* pin of the roller */
  m.in(g => { g.turn([[4.6, 0], [4.6, .3], [0, .3]], ZINC, 28); }, move(0, L, 38)); m.in(g => g.rod(2.9, 34.6, 48.6, NICK, 28, .2), move(0, L, 0)); m.in(g => g.turn([[0, 48.4], [3.9, 48.4], [3.9, 49.4], [3.4, 50], [0, 50]], NICK, 32), move(0, L, 0)); m.in(g => g.turn([[4, 36], [4, 35.2], [3.4, 34.6], [0, 34.6]], NICK, 28), move(0, L, 0));
  return m;
}
function roller(L) {
  const m = new Mesh(), R = 24.5; m.in(g => {
    g.turn([[4, 38.4], [21.7, 38.4], [21.7, 38.2], [R - .5, 38.2], [R, 38.7], [R, 47.7], [R - .5, 48.2], [21.9, 48.2], [21.7, 48], [21.7, 44.6], [8.8, 44.6], [8.8, 48.2], [8.5, 48.5], [3, 48.5]], RUBBER, 80);
    for (let i = 0; i < 4; i++) g.in(k => k.box(15.2, 0, 45.9, 13.4, 3.2, 2.8, RUBBER), rot(2, PI / 4 + i * H));
  }, move(0, L, 0)); return m;
}
const parts = (L = 65.5, a = 0) => { const at = on(move(0, AX, 0), rot(2, a)); return [{ mesh: body(), id: 'switch' }, { mesh: lever(L), id: 'lever', base: at }, { mesh: roller(L), id: 'roller', base: at }]; };
window.STModel.kit.cls191 = parts;
const M = p => ({ parts: p, r: 98, mid: [0, 81, 24], view: [-.55, .28], tags: [[[0, 136, 50], 'roller'], [[8, 100, 38], 'arm'], [[0, 83, 44], 'clamp'], [[10.5, 53, 27], 'hole'], [[0, 0, 15], 'cable']] });
Object.assign(window.STModel.MODELS, { cntd_cls191: () => M(parts()), cntd_cls191_pressed: () => M(parts(65.5, -PI / 6)) });
})();
