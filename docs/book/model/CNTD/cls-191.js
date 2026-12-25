/* CNTD CLS-191: limit switch with adjustable arm and rubber roller, 1 NO + 1 NC. Own model, written in code after the public dimension drawing and a photo. No CAD data and no logo or test marks of the maker. Load it after viewer.js. MIT License.
   Housing 30.6 x 30, holes 53 above the bottom, axis of the arm 17.5 above the holes, roller 10 wide with its middle 43.2 in front of the back, arm 40 to 85 long. Measured on the picture of the drawing: head, clamp, arm, roller (about 49).
   X = across, Y = up, Z = to the front; Y = 0 is the bottom, Z = 0 the back (mounting side).
   The arm turns around X = 0, Y = 70.5: turn both parts with the same matrix, view.set('lever', rot(2, a)) and view.set('roller', rot(2, a)), a = -95 to 95 degrees. The contacts change at about 22.5 degrees.
   The cover opens forward around its lower edge: view.set('cover', kit.cls191Cover(t)), t = 0 to 1, and the same for 'cover_screw'. The lower end of the arm stands in front of the cover, so turn the arm to about 90 degrees first.
   Inside: contact block with 4 screws, 13-14 (NO) above and 11-12 (NC) below. Its look and layout follow a photo of a block of the same kind, which Araham found to be the same in the opened switch; the numbers are the ones printed on the cover. Its size is chosen to fit the housing. Marks of the maker are left out.
   Parts 'link_no' and 'link_nc' are glowing lines between the terminals that are joined at the moment (off at first). 'plunger' moves down by up to 2.5 mm.
   window.STModel.kit.cls191(length) gives the parts for an arm length of 40 to 85 mm. Models: 'cntd_cls191', 'cntd_cls191_pressed', 'cntd_cls191_open' */
(() => {
'use strict';
const { DSCR, H, HOLE, Mesh, NICK, PI, at2, circ, mat, move, on, pan, rot, rr, screw, sheet } = window.STModel.kit;
const CASE = mat('#232427', 0, .52), CASE2 = mat('#1c1d20', 0, .55), RUBBER = mat('#1a1b1d', 0, .62), ZINC = mat('#c9d3da', .9, .3), PLUG = mat('#d5dbe0', 0, .4), SEAL = mat('#6a6d72', 0, .75), BRASS = mat('#cfa85a', 1, .3), GOLDZ = mat('#d8c684', .95, .3), GREY = mat('#3d434a', 0, .5), GREY2 = mat('#474e56', 0, .48), FRAME = mat('#17181b', 0, .5), NOC = mat('#3fd05a', 0, .4), NCC = mat('#e2362c', 0, .4), PRINT = mat('#e6e8ea', 0, .6), INK = '#e6e8ea', AX = 70.5;
function body() {
  const m = new Mesh(), slot = [-10.5, 10.5].map(x => at2(rr(5.2, 8.3, 2.55, 6), x, 53));
  /* housing with the two mounting holes, cover in front, cap below */
  const O = [[-15.3, 3.2], [15.3, 3.2], [15.3, 58.6], [14, 60], [-14, 60], [-15.3, 58.6]], back = L => L.map(([x, y]) => [x, -y]).reverse(), thr = d => p => ({ p, d, w: CASE, f: null });
  m.slab(O, 0, 26.4, CASE, { nobot: 1, holes: [...slot.map(thr(26.4)), { p: [[-13.1, 4.6], [13.1, 4.6], [13.1, 45.6], [11.6, 47.3], [-11.6, 47.3], [-13.1, 45.6]], d: 23.4, w: CASE, f: CASE2 }, { p: circ(1.5, 20, 0, 54.4), d: 9, w: BRASS, f: HOLE }] });
  m.in(g => g.slab(back(O), -.02, 0, CASE, { nobot: 1, holes: slot.map(back).map(thr(.02)) }), rot(0, PI));
  m.in(g => g.turn([[2.6, 0], [2.6, .15], [1.5, .15]], BRASS, 28), move(0, 54.4, 26.4));
  m.in(g => g.patch(circ(10.4, 40), 0, HOLE), move(0, 4.65, 15), rot(0, -H));   // way in for the cable
  m.in(g => g.slab(rr(30.6, 30, 1, 3), 0, 3, CASE2, { b: .3, b0: .8, nobot: 1 }), move(0, 0, 15), rot(0, -H));
  [-7.5, 7.5].forEach(x => m.box(x, 2.4, 30, 7, .9, .2, HOLE));
  /* opening for the cable, with its plastic ring, seen from below */
  m.in(g => { g.slab(rr(29, 28.4, .6, 2), -.4, .02, CASE2, { nobot: 1, holes: [{ p: circ(10.6, 44), d: .3, w: CASE2, f: null }] }); const o = [[10.6, -.28]]; for (let z = -.6; z > -4.2; z -= 1.5) o.push([10.6, z], [9.9, z - .75]); g.turn([...o, [10.6, -4.4]], CASE2, 44); g.patch(circ(10.6, 40), -4.3, HOLE); }, move(0, 0, 15), rot(0, H));
  /* head with cover, four screws and the round nose of the shaft */
  m.in(g => { g.slab(rr(24.2, 24, 1, 3), 0, 17, CASE, { b: .2, nobot: 1 }); g.slab(rr(24.2, 24, 1.6, 3), 17.4, 20, CASE2, { b: 1 }); g.slab(rr(23.4, 23.2, 1, 3), 17, 17.4, HOLE, { nobot: 1 }); for (const x of [-8.8, 8.8]) for (const y of [-8.8, 8.8]) pan(g, x, y, 19.6, 2.5); }, move(0, 60, 12), rot(0, -H));
  m.in(g => g.turn([[9.3, 24], [9.3, 30.4], [8.7, 31], [4, 31]], CASE, 48), move(0, AX, 0));
  return m;
}
/* cover with its print; the seal is on the inside */
function cover() {
  const m = new Mesh(), C = [[-15.1, 3.6], [15.1, 3.6], [15.1, 45], [13.6, 46.6], [8.6, 46.6], [5.6, 50], [5.6, 59], [-5.6, 59], [-5.6, 50], [-8.6, 46.6], [-13.6, 46.6], [-15.1, 45]];
  m.slab(C, 26.45, 30, CASE, { b: .5, holes: [{ p: circ(3.3, 28, 0, 54.4), d: 1.5, w: CASE2, f: CASE2, c: .3 }] });
  m.in(g => { const seal = (w, h) => rr(w, h, 1.6, 4); g.slab(seal(24.8, 41), 0, .55, SEAL, { nobot: 1, b: .15, holes: [{ p: seal(22.6, 38.8), d: .55, w: SEAL, f: null }] }); for (const x of [-7.5, 7.5]) g.box(x, -21.6, 1, 6.6, 1.2, 2.4, CASE, .2); }, move(0, 26, 26.45), rot(1, PI));
  /* print; the letters are after the photo, the marks of the maker are left out */
  const t = (s, x, y, h, f) => m.text(s, x, y, 30.05, h, INK, f ? { f } : {}), bar = (x, y, w, a = 0, h = .22) => m.in(g => g.patch(rr(w, h, 0), 0, PRINT), move(x, y, 30.04), rot(2, a));
  t('CLS-191', 0, 39.6, 3.2); t('LIMIT SWITCH', 0, 35.6, 2.6); bar(0, 33.6, 25);
  t('AC-15', -9.6, 31.4, 1.7); t('6A/250VAC', 7.4, 31.4, 1.7); t('DC-13', -9.6, 28.4, 1.7); t('0.3A/220VDC', 6.4, 28.4, 1.7); t('Ui:380V', -8.8, 25.4, 1.7); t('Ith:10A', 1, 25.4, 1.7); t('IP65', 9.8, 25.4, 1.7); t('Uimp:2.5kV', -7.3, 22.4, 1.7); t('GB/T 14048.5', -6.2, 19.4, 1.7);
  t('13', -11.4, 15.6, 1.6); t('14(NO)', 1.2, 15.6, 1.6); t('11', -11.4, 11.4, 1.6); t('12(NC)', 1.2, 11.4, 1.6);
  bar(-9, 15.6, 1.8); bar(-3.6, 15.6, 2); bar(-6.4, 16.3, 4.2, .33); bar(-9, 11.4, 1.8); bar(-3.6, 11.4, 2); bar(-6.4, 11.8, 4.2, .2); bar(-8.1, 11.9, 1, H); bar(-6.4, 14, 4.2, H);
  return m;
}
/* white plastic ring in the cable opening; it comes out before a cable gland goes in, below it is the thread M20 x 1.5 */
function ring() { const m = new Mesh(); m.in(g => { g.turn([[8.7, 4.4], [9.7, 4.4], [9.7, -.02], [11.2, -.02], [11.2, -.9], [8.7, -1], [8.7, 4.4]], PLUG, 44); g.turn([[8.7, 4.4], [8.7, 5.5], [10, 5.5], [10, 4.6]].reverse(), PLUG, 40); }, move(0, 0, 15), rot(0, -H)); return m; }
/* contact block: x, y = 0 is its middle, z = 0 its back */
const BY = 30.5, BZ = 3.2;
function block() {
  const m = new Mesh(), F = 19;
  /* black frame with two cheeks, grey insert */
  m.box(0, 0, 8.5, 25, 26, 17, FRAME, .4); for (const x of [-11.75, 11.75]) m.box(x, 0, 11, 1.7, 27.6, 21.6, FRAME, .5);
  m.box(0, 13.4, 9, 9, 2.4, 13, FRAME, .4); m.box(0, -13.6, 7, 8, 2.6, 9, FRAME, .5);
  m.slab(rr(21.7, 25.6, .8, 3), 16, F, GREY, { b: .3, nobot: 1 });
  /* upper strip of the NO side with a tongue down to the middle, two humps for the NC side */
  m.slab([[-10.7, 3.1], [-3.9, 2.6], [-2.8, .7], [-1.2, -.9], [0, -1.3], [1.2, -.9], [2.8, .7], [3.9, 2.6], [10.7, 3.1], [10.7, 12.6], [-10.7, 12.6]], F - .3, F + .8, GREY2, { b: .3, nobot: 1 });
  for (const e of [-1, 1]) { const q = [[3.6, -12.7], [10.7, -12.7], [10.7, -3], [6.4, -3], [4.9, -3.6], [3.9, -4.9], [3.6, -6.4]].map(([x, y]) => [x * e, y]); m.slab(e > 0 ? q : q.reverse(), F - .3, F + 1.3, GREY2, { b: .35, nobot: 1 }); }
  /* screws with slot and cross, a square clamp below each; colored marks */
  for (const e of [-1, 1]) for (const [y, z, k] of [[7.6, F + .8, NOC], [-8, F + 1.3, NCC]]) {
    m.in(g => { g.patch(circ(3.05, 30), .02, HOLE); g.box(0, 0, .3, 4.9, 4.9, .5, GOLDZ, .1); g.turn([[2.85, .5], [2.85, 1.2], [2.6, 1.6], [1.6, 1.9], [0, 1.95]], GOLDZ, 32); g.box(0, 0, 1.75, 5.5, .75, .5, HOLE); g.box(0, 0, 1.8, .8, 2.9, .4, HOLE); }, move(e * 7.4, y, z), rot(2, e * .35 + (y < 0 ? .25 : -.55)));
    const t = (y > 0 ? [[-6.3, 4.4], [-3.4, 4.1], [-4.1, 6.7]] : [[-6.3, -12.1], [-3.8, -12.1], [-4.1, -9.4]]).map(([a, b]) => [a * -e, b]); m.patch(e < 0 ? t : t.reverse(), z + .03, k);
  }
  const w = (q, x, y, h, z = F + .84) => m.text(q, x, y, z, h, '#d5d9dc'); w('13', -3.1, 9.9, 2.1); w('14', 3.1, 9.9, 2.1); w('NO', 0, 6.7, 2.3); w('11', -7, -.9, 2.1, F + .04); w('12', 7, -.9, 2.1, F + .04); w('NC', 0, -4.6, 2.2, F + .04); w('Zb', 0, -7.4, 2, F + .04);
  /* sign: this contact is forced open */
  m.in(g => { const P = mat('#d5d9dc', 0, .5); g.slab(circ(1.35, 28), 0, .02, P, { nobot: 1, holes: [{ p: circ(1.15, 28), d: .02, w: P, f: null }] }); g.patch(rr(1.3, .2, 0), .02, P); g.patch([[.25, -.42], [.95, 0], [.25, .42]], .02, P); }, move(0, -10.3, F + .03));
  return m;
}
/* line between two terminals that are joined at the moment */
const link = y => { const m = new Mesh(), k = mat('#35e06a', 0, .3); m.box(0, y, 0, 14.8, .8, .5, k, .1); for (const e of [-1, 1]) m.in(g => g.turn([[3.05, 0], [3.7, 0], [3.7, .5], [3.05, .5]], k, 36), move(e * 7.4, y > 0 ? 7.6 : -8, 0)); return m; };
const opened = t => { const a = t * 2.05; return on(move(0, 3.6, 26.4), rot(0, a), move(0, -3.6, -26.4)); };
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
  m.in(g => { g.turn([[4.6, 0], [4.6, .3], [0, .3]], ZINC, 28); }, move(0, L, 38)); m.in(g => g.rod(2.9, 34.6, 48.6, NICK, 28, .2), move(0, L, 0)); m.in(g => g.turn([[0, 48.4], [3.9, 48.4], [3.9, 49.4], [3.4, 50], [0, 50]], NICK, 32), move(0, L, 0)); m.in(g => g.turn([[0, 34.6], [3.4, 34.6], [4, 35.2], [4, 36]], NICK, 28), move(0, L, 0));
  return m;
}
function roller(L) {
  const m = new Mesh(), R = 24.5; m.in(g => {
    g.turn([[4, 38.4], [21.7, 38.4], [21.7, 38.2], [R - .5, 38.2], [R, 38.7], [R, 47.7], [R - .5, 48.2], [21.9, 48.2], [21.7, 48], [21.7, 44.6], [8.8, 44.6], [8.8, 48.2], [8.5, 48.5], [3, 48.5]], RUBBER, 80);
    for (let i = 0; i < 4; i++) g.in(k => k.box(15.2, 0, 45.9, 13.4, 3.2, 2.8, RUBBER), rot(2, PI / 4 + i * H));
  }, move(0, L, 0)); return m;
}
const parts = (L = 65.5, a = 0) => { const at = on(move(0, AX, 0), rot(2, a)); const sc = new Mesh(), pl = new Mesh(); sc.in(g => { pan(g, 0, 0, 28.6, 2.7); g.rod(1.4, 19, 28.6, NICK, 18, .2); }, move(0, 54.4, 0)); pl.in(g => g.rod(2.2, 0, 7, PLUG, 24, .4), move(0, 44, 12), rot(0, -H)); return [{ mesh: body(), id: 'switch' }, { mesh: ring(), id: 'ring' }, { mesh: block(), id: 'block', base: move(0, BY, BZ) }, { mesh: pl, id: 'plunger' }, { mesh: link(11.6), id: 'link_no', base: move(0, BY, BZ + 20.2), thin: 1, off: true, glow: 1 }, { mesh: link(-12), id: 'link_nc', base: move(0, BY, BZ + 20.7), thin: 1, off: true, glow: 1 }, { mesh: cover(), id: 'cover' }, { mesh: sc, id: 'cover_screw' }, { mesh: lever(L), id: 'lever', base: at }, { mesh: roller(L), id: 'roller', base: at }]; };
window.STModel.kit.cls191 = parts; window.STModel.kit.cls191Cover = opened;
const M = p => ({ parts: p, r: 98, mid: [0, 81, 24], view: [-.55, .28], tags: [[[0, 136, 50], 'roller'], [[8, 100, 38], 'arm'], [[0, 83, 44], 'clamp'], [[10.5, 53, 27], 'hole'], [[0, 0, 15], 'cable']] });
Object.assign(window.STModel.MODELS, { cntd_cls191: () => M(parts()), cntd_cls191_pressed: () => M(parts(65.5, -PI / 6)), cntd_cls191_open: () => { const D = M(parts()); D.parts.forEach(q => { if (/^cover/.test(q.id)) q.base = opened(1); }); return { ...D, mid: [0, 66, 34], r: 104 }; } });
})();
