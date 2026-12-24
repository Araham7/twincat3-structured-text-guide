/* SCHUNK sensor cable FTS C-M8-M12-15 (ID 1608058): 15 m, 6 mm thick, straight M12 plug for the interface box, M8 socket with a right angle for the sensor. Own model, written in code after the public drawing of the cable; the sizes of the plugs
   are measured on that drawing, M12 = 12 mm. No CAD data and no logo of the maker. Model: 'fts_cable'. Load it after viewer.js and before ifb-ec.js. MIT License. */
(() => {
'use strict';
const { thread, BLK, GOLD, H, HOLE, Mesh, NICK, TAU, circ, mat, move, rot, rr } = window.STModel.kit, CABLE = mat('#17181a', 0, .62), BODY = mat('#232528', 0, .55);
/* ring with grooves for the fingers */
const knurl = (m, r, z0, z1, n) => m.slab(Array.from({ length: n * 4 }, (_, i) => { const a = i / n / 4 * TAU, q = r - (i % 4 < 2 ? 0 : .45); return [q * Math.cos(a), q * Math.sin(a)]; }), z0, z1, NICK, { b: .4, b0: .4 });
/* M12 plug, 8 pins: tip at z = 0, the cable leaves at z = 54.6 */
function m12plug(m) {
  m.turn([[4.6, 4], [4.6, 0], [5.6, 0], [5.6, 1.3], ...thread(6, 1.4, 11, .9), [6, 11.3]], NICK, 44); m.turn([[4.6, 3.6], [0, 3.6]].reverse(), BLK, 28); m.in(g => { g.patch(circ(4.6, 28), 0, BLK); for (let i = 0; i < 8; i++) { const a = i * TAU / 7, r = i < 7 ? 2.75 : 0; g.in(k => k.rod(.4, 0, 3.4, GOLD, 10, .15), move(r * Math.cos(a), r * Math.sin(a), 0)); } }, move(0, 0, 3.55), rot(0, Math.PI));
  knurl(m, 8.2, 11.3, 14.6, 30); m.slab(circ(8.2, 6, 0, 0, .2).flatMap(([a, c], i, L) => { const [d, e] = L[(i + 1) % 6]; return [[a * .9 + d * .1, c * .9 + e * .1], [a * .1 + d * .9, c * .1 + e * .9]]; }), 14.4, 17.5, NICK, { b: .3, b0: .2 }); m.rod(5, 17, 20, BLK, 28, .1);
  m.turn([[4, 19.6], [7.7, 19.6], [8.2, 20.2], [8.2, 34.4], [5.1, 38.2], [5.1, 50.1], [5.7, 50.5], [5.7, 51.6], [4.4, 54.6], [3, 54.6]], BODY, 48); m.box(0, 8, 27, 3, .6, 9, BODY, .2); m.in(g => g.text('M12', 0, 0, 0, 2.6, '#c9cdd0', {}), move(8.24, 0, 27), rot(1, H), rot(2, H));
}
/* M8 socket, 6 pins, right angle: mouth of the nut at z = 0, the cable leaves at x = 26.8 on the height z = 14.1 */
function m8elbow(m) {
  m.turn([[4.1, 0], [5.1, 0], [5.5, .5], [5.5, .6]], NICK, 36); knurl(m, 5.5, .5, 4.8, 24); m.slab(circ(5.5, 32), 4.6, 7.9, NICK, { b: .5, b0: .3 }); m.turn([[4.1, 6], [4.1, 0]], NICK, 32); m.in(g => { g.turn([[4.1, 0], [3.2, 0]].reverse(), HOLE, 28); }, rot(0, Math.PI), move(0, 0, -5.6)); m.rod(3, .5, 7, BLK, 28, .2); m.in(g => { for (let i = 0; i < 6; i++) { const a = i * TAU / 5, r = i < 5 ? 1.75 : 0; g.patch(circ(.42, 12, r * Math.cos(a), r * Math.sin(a)), -.47, HOLE); } }, rot(0, Math.PI));
  m.rod(4, 7.6, 9, BLK, 28, .1);
  /* the housing: seen from the side as in the drawing, flat and rounded across */
  m.in(g => g.slab([[-5, -8.7], [-3, -8.7], [7, -8.7], [16.9, -9.3], [16.9, -18.9], [6.6, -20.6], [-2.6, -20.6], [-4.4, -19.8], [-5, -18]].reverse(), -4.9, 4.9, BODY, { b: 1.7, b0: 1.7 }), rot(0, -H)); m.box(2, 0, 14.1, 14.8, 10.4, .8, BODY, .2);
  m.in(g => g.turn([[3, 0], [4.4, 0], [4.9, .5], [4.9, 10.4]].map(([r, z]) => [r, 26.8 - z]).reverse(), BODY, 40), move(0, 0, 14.1), rot(1, H)); m.in(g => g.text('M8', 0, 0, 0, 2.4, '#c9cdd0', {}), move(9, 0, 20.34), rot(1, .16));
}
/* the whole cable: a ring of 21 turns, really 15 m long, held by three straps, both ends in front */
function cable() {
  const b = new Mesh(), c = new Mesh(), R = 113.7, N = 21, d = 6.1, L = [], slot = []; for (let row = 0; row < 5; row++) for (let i = 0; i < (row % 2 ? 4 : 5); i++) slot.push([(i - (row % 2 ? 1.5 : 2)) * d, 3 + row * d * .87]); slot.length = N;
  const P = (a, r, z) => [r * Math.cos(a), r * Math.sin(a), z], Z = 3, A0 = -H, n = 8, e1 = [-62, -168, 8.2], e2 = [40, -176, 4.9];
  for (let k = 0; k < N; k++) for (let i = 0; i < n; i++) { const f = i / n, [r0, z0] = slot[k], [r1, z1] = slot[Math.min(N - 1, k + 1)], s = f < .75 ? 0 : (f - .75) * 4; L.push(P(A0 + .35 + (k + f) * TAU, R + r0 + (r1 - r0) * s, z0 + (z1 - z0) * s)); }
  const head = [[e1[0] - 2, e1[1], e1[2]], [e1[0] + 14, e1[1] + 1, 6], [e1[0] + 48, e1[1] + 12, Z], [12, -R - 24, Z]], tail = [[-14, -R - 8, 26], [10, -R - 16, 18], [18, -R - 34, 9]];
  c.tube([...head, ...L], 3, CABLE, 8); c.tube([L[L.length - 2], L[L.length - 1], ...tail, [16, e2[1] + 6, 5], [e2[0] - 10, e2[1] + 1, 4.9], [e2[0] + 2, e2[1], 4.9]], 3, CABLE, 10);
  /* the plugs lie on the table */
  b.in(m12plug, move(e1[0] - 54.6, e1[1], e1[2]), rot(1, H)); b.in(m8elbow, move(e2[0] + 26.8, e2[1], e2[2]), rot(2, Math.PI), rot(0, H), move(0, 0, -14.1));
  const TIE = mat('#3a6fb0', 0, .7); [.15, 2.25, 4.2].forEach(a => b.in(m => m.box(0, 0, 14, 34, 11, 29, TIE, 3), rot(2, a), move(R, 0, 1)));
  b.in(g => { g.slab(rr(50, 17, 1.2), 0, .5, mat('#eceded', 0, .4), {}); g.text('FTS C-M8-M12-15', 0, 3.4, .6, 4, '#202428').text('ID 1608058   15 m   6 mm', 0, -3.6, .6, 3, '#202428'); }, rot(2, 1.2));
  return { parts: [{ mesh: b }, { mesh: c }], r: 150, mid: [-6, -26, 8], sun: -1.05, view: [-1.2, .62], up: 1, floor: 0, tags: [[[e1[0] - 34, e1[1], 17], 'm12'], [[e2[0] + 24, e2[1], 12], 'm8'], [[0, R, 24], 'ring']] };
}
Object.assign(window.STModel.kit, { m12plug, m8elbow, CABLE });   // used by ifb-ec.js
window.STModel.MODELS.fts_cable = cable;
})();
