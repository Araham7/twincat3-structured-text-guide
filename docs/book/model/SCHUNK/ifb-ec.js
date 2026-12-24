/* SCHUNK IFB-EC: interface box of the force/torque sensor; load it after fts-070.js, it shows the sensor too. Own model, written in code after the public dimension drawing. No CAD data and no logo of the maker. Load it after viewer.js. MIT License. */
(() => {
'use strict';
const { thread, BLK, DSCR, GOLD, GREY, H, HOLE, ID, LEDOFF, LG, Mesh, NICK, RUB, STEEL, WHT, at2, circ, mat, move, on, pan, pt, rot, rr, sensor } = window.STModel.kit;
function ifb() {   /* interface box after the catalog drawing: 32.5 x 105.5 x 84 mm, on a 35 mm rail; with cable and sensor */
  const b = new Mesh(), X0 = -52, W = 32.5, H0 = 105.5, HH = H0 / 2, ZF = 42, CASE = mat('#c4c8cb', .35, .46), FR = mat('#d3d6d8', .3, .5), GRN = mat('#2f9a4a', 0, .45), led = [], x = v => v - W / 2, y = v => HH - v, INK2 = '#3f4448';
  /* case: an extruded profile with grooves on top, front and back plate with four screws */
  const P = [[-W / 2, -HH], [W / 2, -HH], [W / 2, HH - 1.6]]; for (let i = 0; i < 7; i++) { const c = W / 2 - 3 - i * 4.4; P.push([c + 1.5, HH - .4], [c + .7, HH - .4], [c + .5, HH - 1.7], [c - .5, HH - 1.7], [c - .7, HH - .4], [c - 1.5, HH - .4]); } P.push([-W / 2, HH - 1.6]);
  b.at(move(X0, 0, 0)); b.slab(P, -ZF + 2, ZF - 2, CASE, { open: 1 }); [[-W / 2 - .05, -1], [W / 2 + .05, 1]].forEach(([q, d]) => [-HH + 3, HH - 5].forEach(v => b.box(q, v, 0, .3, 1, 78, mat('#a9adb1', .35, .5)))); b.box(0, 0, -ZF + 1, W, H0, 2, CASE, .4, 1.2);
  b.in(f => {
    const rj = v => ({ p: [[-6.2, -7], [6.2, -7], [6.2, 7], [-6.2, 7]].map(p => [p[0] + x(16), p[1] + y(v)]), d: 13, w: BLK, f: HOLE });
    f.slab(rr(W, H0, 1.2, 5), -2, 0, FR, { b: .5, nobot: 1, holes: [rj(57), rj(76), { p: at2(rr(9.6, 12.4, .5), x(18.6), y(94.4)), d: 6, w: GRN, f: HOLE }] });
    [[4.6, 5], [W - 4.6, 5], [4.6, H0 - 5], [W - 4.6, H0 - 5]].forEach(([p, q]) => pan(f, x(p), y(q), 0, 2.7));
    [37, 86].forEach(v => f.box(0, y(v), .02, W - .6, .28, .06, mat('#6f757a', 0, .6)));
    /* antenna socket, only for Bluetooth */
    f.in(g => { g.slab(circ(4.4, 6), 0, 2.2, GOLD, { b: .3 }); g.turn([[3.2, 2.2], [3.2, 3.4], ...thread(3.1, 3.6, 10.4, .7), [2.5, 10.8], [2, 10.8], [2, 6]], GOLD, 32); g.turn([[2, 10], [0, 10]], WHT, 20); g.rod(.45, 9, 10.6, GOLD, 10, .1); }, move(x(10.4), y(12.6), 0)); f.text('ANT', x(3), y(12.6), .1, 1.8, INK2, { a: H });
    /* sensor socket M12 with the plug of the cable */
    f.in(g => { g.slab(circ(9, 6, 0, 0, .3), 0, 2.6, NICK, { b: .5 }); g.turn([[7.2, 2.6], [7.2, 9], [6.7, 9.5], [5.6, 9.5]], NICK, 40); g.turn([[6.5, 9.2], [7.4, 9.6], [7.4, 17], [6.8, 17.6], [6.3, 17.6]], NICK, 22); g.turn([[6.3, 17], [6.3, 29], [5.8, 30], [4.4, 39], [3.4, 42], [3, 42]], RUB, 36); }, move(x(12.6), y(28), 0)); f.text('SENSOR', x(3), y(28), .1, 1.8, INK2, { a: H });
    /* lamps: [x, y, name, color, where the word stands] */
    const L = [['status', 20.6, 9.6, 'STATUS', 1], ['com', 20.6, 14.8, 'COM', 1], ['sys', 14.6, 40.6, 'SYS', -1], ['rdy', 20.6, 40.6, 'RDY', 1], ['run', 14.6, 45.4, 'RUN/MS', -1], ['err', 20.6, 45.4, 'ERR/NS', 1]];
    L.forEach(([id, px, py, n, sd]) => { const X = x(px), Y = y(py); f.in(g => { g.turn([[1.5, 0], [1.5, .3], [1.25, .3]], GREY, 22); g.turn([[1.25, .2], [.8, .55], [0, .7]], LEDOFF, 22); }, move(X, Y, 0)); f.text(n, X + sd * (2.5 + n.length * .56), Y, .1, 1.5, INK2); led.push([id, X, Y, 1.35, .74]); });
    /* two network sockets with link and activity lamps */
    [['in', 57, 'IN'], ['out', 76, 'OUT']].forEach(([id, v, n]) => { const X = x(16), Y = y(v); [[-6.5, 0, .7, 14.8], [6.5, 0, .7, 14.8], [0, 7.2, 13.6, .7], [0, -7.2, 13.6, .7]].forEach(([dx, dy, w, h]) => f.box(X + dx, Y + dy, .1, w, h, .7, NICK, .1)); for (let i = 0; i < 8; i++) f.box(X - 4.8, Y - 4 + i * 1.15, -4.4, 1.6, .5, 7, GOLD); f.box(X + 5, Y, -3, 1.6, 6, 6, HOLE); [[5.6, 'l'], [-5.6, 'a']].forEach(([dy, k]) => { f.box(X + 5, Y + dy, -.2, 2, 2.2, .6, LEDOFF, .1); led.push([k + id, X + 5, Y + dy, 0, .16]); }); f.text(n, x(27.4), Y, .1, 2.5, INK2).text('LINK', x(26.6), Y + 5.7, .1, 1.4, INK2).text('ACT', x(26.2), Y - 5.7, .1, 1.4, INK2); });
    /* supply: green terminal with its plug */
    f.box(x(18.6), y(94.4), 4.4, 9, 11.6, 11, GRN, .5); [91.6, 97.2].forEach((v, i) => { f.in(g => g.rod(1.5, 0, .3, DSCR, 18, .05), move(x(18.6), y(v), 9.85)); f.box(x(18.6), y(v), 10.1, 2.2, .4, .2, HOLE); f.text(i ? 'GND' : '24V', x(27.4), y(v), .1, 2.1, INK2); });
  }, move(0, 0, ZF));
  b.in(g => { g.slab(rr(48, 30, 1), 0, .18, mat('#dfe2e4', 0, .5), {}); g.text('INTERFACE BOX', 0, 9.4, .26, 3.5, '#202428').text('IFB-EC   ID 1603604', 0, 3.4, .26, 2.7, '#202428').text('EtherCAT', 0, -1.6, .26, 2.7, '#202428').text('12 / 24 / 48 V', 0, -6.4, .26, 2.7, '#202428').text('0.4 / 0.2 / 0.1 A', 0, -10.8, .26, 2.7, '#202428'); }, move(W / 2, -10, -4), rot(1, H));
  /* rail 35 mm with the clip behind the box */
  { const yc = 70.25 - 17.5 - HH, zb = -ZF; b.box(0, yc, zb - 1.6, 22, 44, 3, mat('#8c9195', .8, .4), .3); [1, -1].forEach(q => { b.box(0, yc + q * 18.4, zb - 4.4, 20, 4, 3.4, mat('#8c9195', .8, .4), .3); b.box(6, yc + q * 15.2, zb - 4.1, 92, 4.6, 1, STEEL, .1); b.box(6, yc + q * 13, zb - 7.4, 92, 1, 7.4, STEEL, .1); }); b.box(6, yc, zb - 10.8, 92, 26.6, 1, STEEL, .1); for (let i = 0; i < 4; i++) b.in(g => g.patch(rr(13, 5.4, 2.6, 6), .02, HOLE), move(-28 + i * 23, yc, zb - 10.28)); }
  b.at();
  /* two wires of the supply */
  ['#c8322a', '#2a56b8'].forEach((c, i) => b.tube([[X0 + x(18.6) - 1.5, y(91.6 + i * 5.6) - .4, ZF + 9], [X0 + x(18.6) - 2, y(93 + i * 5) - 1, ZF + 17], [X0 + x(17) - 3 * i, y(110) - 6, ZF + 22], [X0 + x(12) - 3 * i, y(122), ZF + 14], [X0 + x(9) - 3 * i, y(124.5), ZF - 6], [X0 + x(7) - 3 * i, y(124.8), -ZF - 14]], 1.05, mat(c, 0, .5), 8));
  /* the sensor lies in front to the right, its plug looks to the box */
  const S = [move(58, -HH - 17.5, 34), rot(0, -H), rot(2, -.5)], a = new Mesh(), t = new Mesh(); a.m = on(...S); sensor(a, t);
  const at = p => pt(on(...S), p).slice(0, 3); a.in(g => { g.turn([[4.9, 5], [4.9, 11.4], [4.4, 12], [3.6, 12]], NICK, 22); g.box(0, 0, 16, 10, 10, 10, RUB, 1.6, 2.4); g.in(k => k.turn([[4.6, 3], [4.6, 8], [3.7, 16], [3.2, 18], [3, 18]], RUB, 28), move(0, 0, 16), rot(1, H)); }, move(-31.4, 0, 11.4), rot(1, -H));
  const q0 = at([-47.4, 0, 27]), q1 = at([-47.4, 0, 33]), q2 = at([-48, 0, 46]), C0 = [X0 + x(12.6), y(28)]; b.tube([[...C0, ZF + 40], [...C0, ZF + 46], [C0[0] + 6, C0[1] + 3, ZF + 57], [C0[0] + 25, C0[1] + 3, ZF + 58], [C0[0] + 47, C0[1] - 9, ZF + 38], [C0[0] + 58, C0[1] - 22, ZF + 6], [q2[0] - 4, q2[1] + 16, q2[2] + 1], [q2[0] - .5, q2[1] + 6, q2[2]], q1, q0], 3, RUB, 14);
  /* name flag on the cable */
  b.at(move(C0[0] + 25, C0[1] + 3, ZF + 57), rot(1, .12)); b.in(g => g.turn([[3, -1.6], [3.7, -1.6], [3.7, 1.6], [3, 1.6]], WHT, 26), rot(1, H - .15)); b.box(0, -5.6, 0, 1.4, 5.4, .5, WHT, .1); b.box(0, -13, 0, 31, 11, .6, WHT, .1); [0, Math.PI].forEach(r => b.in(g => g.text('FTS C-M8-M12-15', 0, -10.9, .34, 2.5, '#202428').text('15 m   ID 1608058', 0, -15.3, .34, 2.4, '#202428'), rot(1, r))); b.at();
  const lamp = ([id, X, Y, r, h]) => [LG, mat('#ff4a30', 0, .25), mat('#ffc21c', 0, .25)].slice(0, r ? 3 : 1).map((k, i) => { const m = new Mesh(); m.at(move(X0 + X, Y, ZF)); if (r) m.turn([[r, .1], [r, .3], [r * .7, h - .1], [0, h]], k, 22); else m.box(0, 0, h, 1.9, 2.1, .1, k); return { mesh: m, id: id + i, thin: 1, off: true, glow: 1 }; });
  return { parts: [{ mesh: b }, { mesh: a }, { mesh: t, base: on(...S) }, ...led.flatMap(lamp)], r: 90, mid: [2, -11, 14], sun: -.35, view: [.34, .26], tags: [[[X0 + x(10.4), y(12.6), ZF + 10], 'ant'], [[X0 + x(12.6), y(28), ZF + 20], 'sens'], [[X0 + x(27), y(43), ZF], 'leds'], [[X0 + x(16), y(57), ZF], 'net'], [[X0 + x(16), y(76), ZF], 'net2'], [[X0 + x(18.6), y(94.4), ZF + 9], 'pwr'], [[X0 + 38, 12, -50], 'rail'], [[C0[0] + 40, C0[1] - 3, ZF + 48], 'cable'], [at([0, 0, 42]), 'fts']] };
}
window.STModel.MODELS.ifb = ifb;
})();
