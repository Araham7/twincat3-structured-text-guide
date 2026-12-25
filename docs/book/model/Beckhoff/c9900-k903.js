/* Beckhoff C9900-K903: power cable, 5 m, black, 6.3 mm thick, 2 wires AWG18 and a shield, open at both ends with ferrules. Own model, written in code after the public data sheet: the free ends (85 mm) and their parts are measured on its drawing, the colors follow its photo. No CAD data; the logo and the name of the maker are left out.
   The cable lies in a ring and is really 5 m long from tip to tip. The thickness of the wires and ferrules is estimated, because the drawing is not to scale there. Load it after zk1090-9191-1020.js. MIT License. */
(() => {
'use strict';
const { kit: { H, Mesh, bk, mat, move, rot, rr }, MODELS } = window.STModel, { END, coil, say } = bk;
const JACKET = mat('#1e1e20', 0, .5), SLEEVE = mat('#19191b', 0, .7), BLACK = mat('#26272a', 0, .35), BROWN = mat('#80521c', 0, .4), RED = mat('#d8202c', 0, .35), TIN = mat('#c8cccf', 1, .3), BRAID = mat('#a9aeb2', .9, .36);
/* open end: tips at x = 0, the jacket starts at x = 85, the shrink sleeve ends at x = 122 */
function end(m) {
  const along = (f, ...t) => m.in(f, ...t, rot(1, H));
  along(g => g.turn([[2.6, 85.6], [2.9, 85], [3.35, 85], [3.35, 101.4], [3.95, 105.4], [3.95, 121.4], [3.7, 122], [3.1, 122]], SLEEVE, 28)); along(g => g.turn([[0, 86.4], [2.7, 86.4]], BLACK, 20));
  [[16, BLACK], [0, 0], [-16, BROWN]].forEach(([w, k], i) => {
    const y = i === 1 ? -.9 : .5, z0 = -w * .1, a = Math.atan2(w - w * .1, 85), M = [move(0, 0, 0)], p = t => { const s = 1 - t / 87; return [t, y * (1 - s) - 1.2 * s, -(w * .09 + w * .91 * Math.max(0, s))]; };
    /* wire or twisted shield */
    if (k) m.tube([0, 1, 2, 3, 4].map(j => p(20 + j * 16.75)), 1.05, k, 10); else for (let q = 0; q < 3; q++) m.tube(Array.from({ length: 27 }, (_, j) => { const u = 20 + j * 67 / 26, v = p(u), r = j * 1.25 + q * 2.094; return [v[0], v[1] + .5 * Math.cos(r), v[2] + .5 * Math.sin(r)]; }), .55, BRAID, 6);
    const A = p(0), B = p(22), ang = Math.atan2(B[2] - A[2], B[0] - A[0]); m.in(g => { g.turn([[0, 0], [.75, 0], [.85, .15], [.85, 12.4]], TIN, 16); g.turn([[.85, 12.2], [1.45, 12.2], [1.6, 12.4], [1.6, 18.6], [1.75, 20], [1.75, 22.2], [1.1, 22.4]], RED, 20); }, move(...A), rot(1, -ang), rot(1, H));
  });
}
const LEN = [91.372, 170, 3.95, [[0, 0], [1, 0], [2, 0], [1.5, 1], [.5, 1], [0, 2], [1, 2], [2, 2], [1.5, 3]]];
MODELS.c9900_k903 = () => {
  const c = new Mesh(), e1 = new Mesh(), e2 = new Mesh(), [a, T, zt, S] = LEN, P = coil(6.3, a, T, zt, S), q = P[P.length - 1]; c.tube(P, 3.15, JACKET, 10);
  e1.in(end, ...END(-a, -T - 85, zt)); e2.in(end, ...END(q[0], -T - 85, zt));
  c.in(g => { g.slab(rr(62, 24, 1.5), 0, .4, mat('#eceded', 0, .45), {}); say(g, 'C9900-K903', 0, 5.2, .45, 5); say(g, '2 x AWG18 + shield', 0, -1.4, .45, 3.4); say(g, '5 m    \u00d8 6.3 mm', 0, -7, .45, 3.4); }, move(0, 2, 0));
  return { parts: [{ mesh: c }, { mesh: e1, id: 'end1' }, { mesh: e2, id: 'end2' }], r: 200, mid: [0, -80, 8], sun: -.8, view: [-.35, .75], up: 1, tags: [[[-a, -T - 60, 10], 'end1'], [[q[0], -T - 60, 10], 'end2'], [[0, a, 28], 'cable']] };
};
})();
