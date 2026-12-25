/* Beckhoff EK1110: EtherCAT extension, the last part of a row of terminals, with one RJ45 socket, 44 x 100 x 68 mm (rounded by the maker; measured: 46.9 x 100.1 x 69.7 mm with the keys and the lock). Own model, written in code. The sizes were measured on the CAD file that Beckhoff offers for download; that file and the logo are not included.
   It is the shared housing with 8 terminal points and the socket part of the EK1100 as a mirror image. Colors and lamps follow the public product photo; the CAD file from 2009 shows four round lamps. Load it after housing.js and ek1100.js. MIT License. */
(() => {
'use strict';
const { kit: { H, Mesh, PI, mat, move, on, rot, size, bk }, MODELS } = window.STModel;
const { CASE, SIDE, box, glow, lock, say, sockets, terminal } = bk, WHITE = mat('#eceeed', 0, .45), OR = mat('#dc7c0c', 0, .45), GR = mat('#737a7b', 0, .3), RJ = [mat('#3f4242', 0, .45), mat('#b0901e', 0, .3), mat('#3f9430', 0, .3)];
/* here x = 0 is the left side of the terminal part, y = 0 the middle of the rail, z = 0 its front, as in housing.js */
const MIR = on(move(46.6, 7.8, 20.5), size(-1, 1, 1)), LOCK = on(move(46.6, -15.85, 2.95), rot(2, PI), SIDE), O = move(-20.6, -13, -26.2);
function draw(b, d) {
  const p = terminal(b, { in: 0, free: WHITE, bz: [WHITE], off: GR, bar: mat('#93969a', 0, .4), plain: mat('#86888c', 0, .6), latch: OR }); b.in(m => sockets(m, [28.9], RJ), MIR); d.in(m => lock(m, OR), LOCK);
  /* edge between both parts, plate over the gap for the rail */
  box(b, 9.4, 16.4, 62.9, 64.1, -6.4, 54.4, CASE); box(b, 9.4, 16.4, -36.05, -35.4, -6.4, 48.4, CASE); box(b, 12, 40, -10, 9, -3.2, .1, CASE); box(b, 12, 41, 17.7, 62, -6.2, .1, CASE); box(b, 12, 41, -35, -17.7, -6.2, .1, CASE);
  b.in(m => say(m, 'EK1110', 0, 0, .05, 2.6, H), move(19.2, -24.2, 55.83), rot(0, .176)); say(b, 'EtherCAT', 16.6, 47.3, 60.65, 3.1, H);
  return [['run', 'l', p[0]], ['x1', 'g', [35.15, 31.2, 22.32, 1.6, 3.1]]];
}
const tag = (x, y, z, n) => [[x - 20.6, y - 13, z - 26.2], n];
MODELS.ek1110 = () => { const b = new Mesh(), d = new Mesh(); b.at(O); d.at(O); const L = draw(b, d); return { parts: [{ mesh: b }, { mesh: d, id: 'lock' }, ...glow(L, O)], r: 64, mid: [0, 0, 0], sun: -.35, view: [-.5, .22], tags: [tag(30.6, 36.7, 22.5, 'x1'), tag(6, 48, 58, 'leds'), tag(5, 5, 54, 'points'), tag(43.5, -16, 3, 'lock'), tag(26, 0, -4, 'rail')] }; };
bk.ek1110 = draw;
})();
