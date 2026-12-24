/* Baumer EAL580: absolute encoder with EtherCAT. Own model, written in code after the public dimension drawing. No CAD data and no logo of the maker. Load it after viewer.js. MIT License. */
(() => {
'use strict';
const { ALU, BLK, CAST, CAST2, DSCR, H, HOLE, INK, LEDOFF, LG, Mesh, NICK, ORA, PI, STEEL, TAU, TURN, at2, bore, circ, earth, m12f, m12m, mat, move, pan, rot, rr, screw, size } = window.STModel.kit;
function encoder() {   /* after the dimension drawing: flange 58, collar 36, shaft 10 x 20 with a flat, housing 60 x 78 x 40.4 */
  const b = new Mesh(), s = new Mesh(), B = rot(2, PI);   // turned over: the connectors look up
  b.at(B); /* flange, turned: z = 0 is the front of the collar */
  b.turn([[6.2, -4.6], [6.2, -2.2], [7, -2.2], [7, -1.6], [10.6, -1.6], [10.6, -.5], [11.1, 0], [17.3, 0], [18, -.7], [18, -10]], TURN, 96); b.turn([[5.1, -3], [9, -3], [9.4, -1.5], [10.6, -1.5]], BLK, 64); b.turn([[9.2, -1.3], [8.4, -.9], [7.6, -1.3]], STEEL, 64);
  b.in(m => { const hs = []; for (let i = 0; i < 3; i++) { const a = H + i * TAU / 3; hs.push(bore(24 * Math.cos(a), 24 * Math.sin(a), 1.35, 6, TURN, 20), bore(24 * Math.cos(a + .349), 24 * Math.sin(a + .349), 1.8, 6, TURN, 20)); } m.slab(circ(29, 96), -3, 0, TURN, { b: .4, b0: .4, holes: hs, cone: .006 }); }, move(0, 0, -10)); b.turn([[26.5, -16.2], [26.5, -13]], TURN, 96); b.turn([[27.6, -16.4], [27.6, -15.4], [26.5, -15.4]], ALU, 96);
  /* housing: round above, straight below */
  const arch = (r, y) => { const o = [[-r, y], [r, y]]; for (let i = 0; i <= 40; i++) { const a = i / 40 * PI; o.push([r * Math.cos(a), r * Math.sin(a)]); } return o; };
  b.in(m => { m.slab(arch(29.3, -32.6), 0, 40.4, CAST, { b: 1.6, b0: .7, holes: [{ p: circ(11.4, 48), d: .9, w: CAST, f: CAST2, c: .4 }, bore(0, -20.4, 2.9, 1.3, CAST2, 28)] }); m.in(g => { g.slab(circ(10.7, 48), -1.4, -.1, CAST2, { b: .3 }); pan(g, 0, -20.4, -1.2, 2.3, NICK); earth(g, 5.8, -20.4, .06, 2.6, INK); }, move(0, 0, 40.4)); }, move(0, 0, -16.4), rot(1, PI));
  /* connection box with rounded corners, a joint line and four screws */
  b.in(m => { m.slab(rr(58.6, 39.2, 2), -.4, .5, HOLE, {}); }, move(0, -32.9, -36.7), rot(0, H));
  b.in(m => {   // here z looks out of the connector side, x across, y along the shaft
    const P = rr(60, 40.4, 3.2, 6), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], bite = []; for (let q = 0; q < 4; q++) { const [sx, sy] = c[q], X = sx * 30, Y = sy * 20.2, r = 7, arc = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * H; arc.push([X - sx * (r - 3 + 3 * Math.sin(a) - 0), Y - sy * (r - 3 + 3 * Math.cos(a))]); } const e = q % 2 ? [[X - sx * r, Y], ...arc.slice().reverse(), [X, Y - sy * r]] : [[X, Y - sy * r], ...arc, [X - sx * r, Y]]; bite.push(...e); } m.slab(P, 0, 9.6, CAST, { b: .3, b0: .3 }); m.slab(bite, 9.5, 15.8, CAST, { b: .9, nobot: 1 }); c.forEach(([x, y]) => { m.slab(at2(circ(2.9, 24), x * 26.7, y * 16.9), 9.5, 10.2, CAST2, {}); pan(m, x * 26.7, y * 16.9, 10.2, 2.4); });
    m.in(g => m12f(g, CAST), move(18.5, 11.85, 15.7)); m.in(g => m12f(g, CAST), move(-18.5, 11.85, 15.7)); m.in(g => m12m(g, NICK), move(0, 1.35, 15.7));   // two network sockets, one supply plug
    m.in(g => { g.slab(circ(8.7, 48), 0, 1.1, ALU, { b: .5, nobot: 1, holes: [{ p: rr(13, 1.7, .4, 2).map(([x, y]) => [x * .8 - y * .6, x * .6 + y * .8]), d: .9, w: ALU, f: DSCR }] }); }, move(0, 18.6 - 0, 15.7), move(0, 0, 0), size(.98, .98, 1));
    [[18, LG], [13, LG], [-13, LG], [-18, LEDOFF]].forEach(([x, k]) => m.in(g => { g.turn([[1.9, 0], [1.9, .25], [1.4, .25]], CAST2, 24); g.turn([[1.4, .1], [1, .55], [0, .75]], k, 24); }, move(x, -2.3 - 0, 15.7)));
    m.text('PORT 1', 18.5, 2.3, 15.85, 1.7, '#3b3f43').text('PORT 2', -18.5, 2.3, 15.85, 1.7, '#3b3f43').text('10-30 V', 0, -8.8, 15.85, 1.7, '#3b3f43');
  }, move(0, -33, -36.6), rot(0, H));
  /* side: clamp screw and type label */
  [1, -1].forEach(q => b.in(m => { m.slab(circ(3.6, 32), -1.4, .25, CAST2, { b: .2, nobot: 1, holes: [{ p: circ(2.7, 28), d: .5, w: CAST2, f: CAST2 }] }); screw(m, 0, 0, 2.4, NICK, -.1); }, move(q * 29.3, -8, -22), rot(1, q * H)));
  b.in(m => { m.slab(rr(27, 14, 1), 0, .15, mat('#d9dcde', 0, .5), {}); [['ENCODER', 4, 2.5], ['18 bit ST / 16 bit MT', .2, 1.9], ['10 ... 30 VDC   IP65', -3.6, 1.9]].forEach(([s, y, h]) => m.text(s, 0, -y, .22, h, '#23282c', { a: PI })); }, move(-29.4, -18.5, -40), rot(1, -H));
  /* shaft 10 mm with a flat of 15 mm */
  const cut = (r, d, n = 44) => { const a0 = Math.acos(d / r), o = []; for (let i = 0; i <= n; i++) { const a = a0 + i / n * 2 * (PI - a0); o.push([r * Math.cos(a), r * Math.sin(a)]); } return o; };
  s.rod(5, -3, 5, STEEL, 48, .1); s.slab(cut(5, 4), 5, 20, STEEL, { b: .6 }); s.box(4, 0, 12.6, .12, 1.6, 13, ORA); s.box(2, 0, 20, 3.2, 1.1, .12, ORA);
  return { parts: [{ mesh: b }, { mesh: s, id: 'shaft' }], r: 56, mid: [0, 20, -17], sun: -.75, view: [.72, .42], tags: [[[0, 0, 20], 'shaft'], [[-20, -20, -10], 'flange'], [[-18, 58, -28], 'conn'], [[-18, 49, -42], 'led']] };
}
window.STModel.MODELS.enc = encoder;
})();
