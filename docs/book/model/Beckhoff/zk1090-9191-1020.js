/* Beckhoff ZK1090-9191-1020: EtherCAT patch cable, 2 m, green, 6.5 mm thick, 4 wires AWG22, an RJ45 plug at both ends. Own model, written in code after the public data sheet: the plug (43.8 mm long) is measured on its drawing, colors and grooves follow its photo. No CAD data; the logo and the name of the maker are left out.
   The cable lies in a ring and is really 2 m long from tip to tip. The clear plastic of the plug is drawn in light grey. Load it after housing.js and before c9900-k903.js. MIT License. */
(() => {
'use strict';
const { kit: { GOLD, H, HOLE, Mesh, NICK, at2, bk, mat, move, rot, rr }, MODELS } = window.STModel, { box, say } = bk;
const GREEN = mat('#399444', 0, .5), BOOT = mat('#232224', 0, .55), CLEAR = mat('#a4abaf', .1, .2), CLEAR2 = mat('#c6cccf', .1, .2);
/* plug: tip at x = 0, the cable leaves at x = 43.8, its middle is y = 0; the latch is above */
function plug(m) {
  const sec = (x0, x1, w, h, r, y, k, b = 0) => m.in(g => g.slab(at2(rr(w, h, r, 4), 0, y), x0, x1, k, { b, b0: b }), rot(1, H)), side = (P, z0, z1, k) => m.slab(P, z0, z1, k, { b: .2, b0: .2 });
  /* clear part with the 8 contacts, metal shield behind it */
  sec(1, 4.6, 11.7, 6.4, .3, 0, CLEAR, .2); sec(4.4, 8.9, 11.4, 6.2, .2, 0, CLEAR); sec(5, 15.4, 11.75, 5, .3, .75, NICK, .1); sec(8.8, 15.4, 11.7, 6.4, .3, 0, NICK);
  for (let i = 0; i < 8; i++) { const z = (i - 3.5) * 1.02; box(m, .92, 7.4, -3.3, -1.2, z - .32, z + .32, HOLE); box(m, 1.25, 6.9, -3.36, -1.5, z - .2, z + .2, GOLD, .05); }
  /* latch */
  side([[0, 1.3], [1.4, 1.3], [1.4, 3.1], [4.6, 3.1], [8.3, 4.6], [7.8, 5.7], [6.4, 5.5], [4.5, 4.5], [.6, 4.5], [0, 4]], -3.1, 3.1, CLEAR2); side([[7.4, 4.3], [12.3, 6.2], [17.2, 8.4], [17.2, 9.2], [12.8, 7.4], [7.4, 5.7]], -1.6, 1.6, CLEAR2);
  /* black boot: a guard over the latch, grooves so that it can bend */
  sec(14.87, 34, 13.5, 10.25, 1.7, 0, BOOT, .4); sec(33.5, 43.4, 9.4, 8.4, 2.4, 0, BOOT); [34.6, 37, 39.4].forEach((x, i) => sec(x, x + 1.5, 12.9 - i * .5, 10 - i * .2, 2.4, 0, BOOT, .3)); sec(41.8, 43.8, 11.4, 9.4, 2.6, 0, BOOT, .6);
  [[-1.2, 1.2, 4, 5], [-1.2, 1.2, -5, -4]].forEach(([a, b, c, d]) => box(m, 33.6, 42.4, c, d - (d > 0 ? .1 : 0), a, b, BOOT, .2)); [5.3, -6.1].forEach(z => box(m, 33.6, 42.2, -1.1, 1.1, z - (z > 0 ? .6 : -.6), z + .8 - (z > 0 ? .6 : -.6), BOOT, .2));
  const rail = [[14.87, 9.5], [29.5, 9.5], [30.4, 8.6], [27, 5], [37.6, 5], [31.9, 10.7], [30.5, 11.2], [14.87, 10.65]]; side(rail, 1.7, 3.3, BOOT); side(rail, -3.3, -1.7, BOOT); box(m, 14.87, 16.6, 9.5, 10.7, -3.2, 3.2, BOOT, .2); side([[27, 5], [37.4, 5], [31.8, 10.5], [30.5, 11], [28, 10.9], [28, 9.5], [29.5, 9.5], [30.4, 8.6]], -1.8, 1.8, BOOT);
}
/* cable in a ring on the table, clockwise from the left side to the right side; both ends point to the viewer. d = thickness, a = outer radius, T = length of the straight ends, zt = height of the cable at its ends, S = place of every turn as [steps inwards, layer]. It gives the points of the middle line */
function coil(d, a, T, zt, S) {
  const n = 8, L = [[-a, -T, zt], [-a, -T + 8, zt], [-a, -T * .6, zt], [-a, -T * .25, d / 2]], N = S.length, at = i => [a - S[i][0] * d * 1.03, d / 2 + S[i][1] * d * .9];
  for (let i = 0; i <= (N - .5) * n; i++) { const k = Math.min(N - 1, Math.floor(i / n)), f = i / n - k, t = f < .5 || k === N - 1 ? 0 : (f - .5) * 2, [r0, z0] = at(k), [r1, z1] = at(Math.min(N - 1, k + 1)), s = t * t * (3 - 2 * t), r = r0 + (r1 - r0) * s, w = Math.PI - i / n * Math.PI * 2; L.push([r * Math.cos(w), r * Math.sin(w), z0 + (z1 - z0) * s]); }
  const [r, z] = at(N - 1); const e = Math.max(60, T - 45); L.push([r, -22, z], [r, -44, z]); for (let i = 1; i < 5; i++) { const t = i / 4; L.push([r, -44 - t * (e - 40), z + (zt - z) * t * t * (3 - 2 * t)]); } L.push([r, -T, zt]); return L;
}
/* turn an end so that its x axis goes away from the viewer and its y axis upwards */
const END = (x, y, z) => [move(x, y, z), rot(2, H), rot(0, H)];
const LEN = [80.632, 120, 5.2, [[0, 0], [1, 0], [.5, 1], [1, 2]]];
MODELS.zk1090_9191_1020 = () => {
  const c = new Mesh(), e1 = new Mesh(), e2 = new Mesh(), [a, T, zt, S] = LEN, P = coil(6.5, a, T, zt, S), q = P[P.length - 1]; c.tube(P, 3.25, GREEN, 14);
  e1.in(plug, ...END(-a, -T - 43.8, zt)); e2.in(plug, ...END(q[0], -T - 43.8, zt));
  [['Industrial Ethernet / EtherCAT', 20], ['Trailing Cable * CAT5PLUS * 22AWG', 57]].forEach(([t, y]) => c.in(g => say(g, t, 0, 0, 0, 2.2), move(-a, -T + y, zt + 3.28), rot(2, H)));
  c.in(g => { g.slab(rr(62, 24, 1.5), 0, .4, mat('#eceded', 0, .45), {}); say(g, 'ZK1090-9191-1020', 0, 5.2, .45, 5); say(g, 'RJ45 \u2013 RJ45, 4 x AWG22', 0, -1.4, .45, 3.4); say(g, '2 m    \u00d8 6.5 mm', 0, -7, .45, 3.4); }, move(0, 4, 0));
  return { parts: [{ mesh: c }, { mesh: e1, id: 'plug1' }, { mesh: e2, id: 'plug2' }], r: 146, mid: [0, -38, 6], sun: -.8, view: [-.35, .75], up: 1, tags: [[[-a, -T - 30, 18], 'plug1'], [[q[0], -T - 30, 18], 'plug2'], [[0, a, 14], 'cable']] };
};
Object.assign(bk, { coil, END, rj45plug: plug });
})();
