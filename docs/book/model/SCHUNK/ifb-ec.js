/* SCHUNK FTS IFB-EC (ID 1603604): interface box of the force/torque sensor. Own model, written in code after the public dimension drawing (32.5 x 105.5 x 84 mm) and the public product views. No CAD data and no logo of the maker.
   Models: 'ifb_ec' = the box alone, 'ifb' = box on its rail with cable and sensor. Load it after viewer.js, fts-070.js and cable-fts-c-m8-m12.js. MIT License. */
(() => {
'use strict';
const K = window.STModel.kit, { thread, BLK, GOLD, GREY, H, HOLE, LG, Mesh, NICK, STEEL, WHT, TAU, at2, circ, mat, move, on, pt, rot, rr, sensor } = K;
const W = 32.5, H0 = 105.5, HH = H0 / 2, ZF = 42, x = v => v - W / 2, y = v => HH - v;   // x from the left, y from the top edge, as in the front view; ZF = front face
const CASE = mat('#b4b9bd', .4, .46), FR = mat('#c3c8cf', .45, .42), GAP = mat('#24272a', 0, .7), CLIP = mat('#26282b', 0, .55), LED = mat('#eef1f1', 0, .3), BLUE = mat('#1d4fa0', .3, .35), INK = '#2f3438';
const torx = r => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU, q = r * (.84 + .16 * Math.cos(6 * a)); return [q * Math.cos(a), q * Math.sin(a)]; });
/* the box, middle of the case at 0. It gives the places of the lamps: [name, x, y, radius, height] */
function ifbBox(b) {
  const led = [];
  /* extruded case: ribs above and below, a dark joint along both side covers */
  const top = [], n = 9, p = (W - 3) / n; for (let i = 0; i < n; i++) { const c = W / 2 - 1.5 - (i + .5) * p; top.push([c + p * .32, HH - .5], [c + p * .24, HH - 1.7], [c - p * .24, HH - 1.7], [c - p * .32, HH - .5]); }
  const P = [[W / 2 - .3, HH - .5], ...top, [-W / 2 + .3, HH - .5]], Q = P.map(([a, c]) => [-a, -c]); b.slab([...P, ...Q], -ZF + 2, ZF - 2, CASE, { open: 1 });
  [-1, 1].forEach(s => { b.box(s * (W / 2 - .28), 0, 0, .1, H0 - 1, 80, CASE); [-1, 1].forEach(q => b.box(s * (W / 2 - .24), q * (HH - 2.6), 0, .1, 1.1, 80, GAP)); });
  b.slab(rr(W, H0, 1.3, 5), -ZF, -ZF + 2.1, FR, { b: .3, b0: .4 });
  b.in(f => {
    /* front plate with the openings */
    const rj = v => ({ p: at2([[-4.7, -6.6], [2.6, -6.6], [2.6, -4.4], [4.6, -4.4], [4.6, -2.6], [6.2, -2.6], [6.2, 2.6], [4.6, 2.6], [4.6, 4.4], [2.6, 4.4], [2.6, 6.6], [-4.7, 6.6]], x(15.75), y(v)), d: 13, w: BLK, f: HOLE });
    f.slab(rr(W, H0, 1.3, 5), -2.1, 0, FR, { b: .4, nobot: 1, holes: [rj(57), rj(76.3), { p: at2(rr(8, 11.4, .5), x(18.4), y(93)), d: 8, w: BLK, f: HOLE }] });
    [[4.75, 4.3], [W - 4.75, 4.3], [4.75, H0 - 4.3], [W - 4.75, H0 - 4.3]].forEach(([u, v]) => f.in(g => { g.turn([[3.4, 0], [3.35, .8], [2.7, 1.5], [2, 1.7]], mat('#4b4f54', .7, .4), 32); g.slab(circ(2, 24), 1.2, 1.7, mat('#4b4f54', .7, .4), { nobot: 1, holes: [{ p: torx(1.5), d: 1.4, w: BLK, f: HOLE }] }); }, move(x(u), y(v), 0)));
    /* antenna socket (SMA), only for Bluetooth */
    f.in(g => { g.slab(circ(5.2, 6, 0, 0, H), 0, 2.6, GOLD, { b: .4 }); g.turn([[3.7, 2.6], ...thread(3.6, 2.9, 9.2, .75), [2.9, 9.6], [2.2, 9.6], [2.2, 6]], BLUE, 36); g.turn([[2.2, 8.6], [0, 8.6]], WHT, 24); g.rod(.55, 7, 9.1, GOLD, 12, .1); }, move(x(11.15), y(11.5), 0));
    /* sensor socket, M12, 8 pins */
    f.in(g => { g.slab(circ(8.4, 6, 0, 0, H), 0, 3.3, NICK, { b: .6 }); g.turn([[7, 3.3], [7, 8.7], [6.6, 9.2], [6.1, 9.2], [6.05, 3]], NICK, 48); g.turn([[6.05, 3.4], [4.3, 3.4]], BLK, 32); g.rod(4.25, 3, 12.9, BLK, 36, .4); g.box(-4, 0, 9.6, 1.5, 1.7, 6.8, HOLE); for (let i = 0; i < 8; i++) { const a = i * TAU / 7, r = i < 7 ? 2.75 : 0; g.patch(circ(.62, 14, r * Math.cos(a), r * Math.sin(a)), 12.95, HOLE); } }, move(x(14), y(26.75), 0));
    /* lamps: two at the top, four below the socket */
    [['status', 20, 9, 'STATUS', 1], ['com', 20, 14.2, 'COM', 1], ['sys', 14.9, 39.5, 'SYS', -1], ['rdy', 20, 39.5, 'RDY', 1], ['run', 14.9, 44.8, 'RUN/MS', -1], ['err', 20, 44.8, 'ERR/NS', 1]].forEach(([id, px, py, t, s]) => { const X = x(px), Y = y(py); f.in(g => { g.turn([[1.75, 0], [1.75, .25], [1.5, .3]], GREY, 26); g.turn([[1.5, .2], [1.1, .6], [.5, .85], [0, .9]], LED, 26); }, move(X, Y, 0)); f.text(t, X + s * (2.4 + t.length * .5), Y, .06, 1.4, INK); led.push([id, X, Y, 1.6, 1]); });
    f.text('ANT', x(3.2), y(11.5), .06, 1.7, INK, { a: H }).text('SENSOR', x(3.2), y(26.75), .06, 1.7, INK, { a: H });
    /* two EtherCAT sockets (RJ45): contacts at the left, latch at the right, two lamps */
    [['in', 57, 'IN'], ['out', 76.3, 'OUT']].forEach(([id, v, t]) => { const X = x(15.75), Y = y(v); [[-6.65, 0, 1.2, 17], [6.65, 0, 1.2, 17], [0, 7.9, 14.5, 1.2], [0, -7.9, 14.5, 1.2]].forEach(([dx, dy, w, h]) => f.box(X + dx, Y + dy, .25, w, h, 1, NICK, .15)); for (let i = 0; i < 8; i++) f.box(X - 3.4, Y - 3.9 + i * 1.11, -4.6, 2, .5, 7, GOLD); [[5.55, 'l'], [-5.55, 'a']].forEach(([dy, k]) => { f.box(X + 4.4, Y + dy, .12, 2.6, 1.9, .5, mat('#7d8f7a', 0, .25), .1); led.push([k + id, X + 4.4, Y + dy, 0, .45]); }); f.text(t, x(27.6), Y, .06, 2.3, INK).text('ACT', x(27.4), Y - 5.6, .06, 1.3, INK).text('LINK', x(27.4), Y + 5.6, .06, 1.3, INK); });
    /* supply: black socket with 2 pins and the lever at its left */
    { const X = x(18.4), Y = y(93); [[-4.2, 0, .9, 12.8], [4.2, 0, .9, 12.8], [0, 6, 9.2, .9], [0, -6, 9.2, .9]].forEach(([dx, dy, w, h]) => f.box(X + dx, Y + dy, .9, w, h, 1.8, BLK, .2)); [90.4, 95.5].forEach((v, i) => { f.in(g => { g.turn([[2, -6], [2, .4], [1.5, .4], [1.5, -5]], BLK, 24); g.rod(.65, -7, -.4, GOLD, 14, .2); }, move(X, y(v), 0)); f.text(i ? 'GND' : '24V', x(27.6), y(v), .06, 1.7, INK); }); f.box(x(12.1), y(94), .8, 3.6, 2.2, 1.4, WHT, .3); }
  }, move(0, 0, ZF));
  /* back: black clip for the 35 mm rail, 70.25 mm above the lower edge; screw for the functional earth */
  b.in(g => {
    const at = v => HH - v, c = (v0, v1, z0, z1, w = 29.5, u = 0) => g.box(u, at((v0 + v1) / 2), (z0 + z1) / 2, w, v1 - v0, z1 - z0, CLIP, .3); c(31.7, 75.1, 0, 4.8);
    /* the rail edge (1 mm) sits between the plate and the lips: fixed hooks above, spring latch below, 35 mm apart */
    [-10.5, 10.5].forEach(u => { c(31.7, 35.15, 4.7, 8.3, 8, u); c(31.7, 37.8, 6, 8.3, 8, u); c(70.4, 75, 4.7, 6.4, 3, u * 1.25); });
    g.in(k => k.slab([[-4.7, -1.2], [-4.7, .45], [-6, .45], [-6, 2.8], [-7, 2.8], [-11, -.5], [-11, -1.2]].reverse(), -7, 7, CLIP, { b: .2, b0: .2 }), move(0, at(70.8), 0), rot(1, H));
    [40.6, 60].forEach(v => g.in(k => { k.patch(circ(3.2, 28), 4.82, BLK); k.patch(circ(2.8, 28), 4.84, NICK); k.patch(circ(1.4, 6), 4.86, HOLE); }, move(0, at(v), 0))); [-8.6, 8.6].forEach(u => g.in(k => { k.turn([[3.3, 4.8], [3.3, 5.6], [2.5, 5.6], [2.5, 4.9]], CLIP, 28); k.patch(circ(2.5, 24), 4.92, HOLE); }, move(u, at(50.4), 0)));
    g.in(k => { k.slab(circ(4.9, 6), 0, 2.6, NICK, { b: .3 }); k.rod(5, 2.9, 3.9, NICK, 30, .1); k.rod(5, 4.6, 5.6, NICK, 30, .1); k.slab(circ(4.9, 6, 0, 0, .4), 6.2, 9.4, NICK, { b: .4 }); k.rod(2.4, 0, 10.4, STEEL, 24, .3); }, move(0, at(19.9), 0));
  }, move(0, 0, -ZF), rot(1, Math.PI));
  /* type plate */
  b.in(g => { g.slab(rr(48, 30, 1), 0, .14, mat('#dfe2e4', 0, .5), {}); g.text('INTERFACE BOX', 0, 9.4, .2, 3.5, '#202428').text('FTS IFB-EC', 0, 3.4, .2, 3, '#202428').text('ID 1603604', 0, -1.6, .2, 2.7, '#202428').text('EtherCAT', 0, -6.4, .2, 2.7, '#202428').text('32.5 x 105.5 x 84 mm', 0, -11, .2, 2.4, '#202428'); }, move(W / 2 - .2, -8, -2), rot(1, H));
  return led;
}
/* a lamp that is on: three colors, shown and hidden by the page of the device */
const lamps = (led, X0) => led.flatMap(([id, X, Y, r, h]) => [LG, mat('#ff4a30', 0, .25), mat('#ffc21c', 0, .25)].slice(0, r ? 3 : 1).map((k, i) => { const m = new Mesh(); m.at(move(X0 + X, Y, ZF)); if (r) m.turn([[r, .2], [r, .35], [r * .7, h - .1], [0, h]], k, 22); else m.box(0, 0, h, 2.7, 2, .1, k); return { mesh: m, id: id + i, thin: 1, off: true, glow: 1 }; }));
const TAGS = (X0, z = 0) => [[[X0 + x(11.15), y(11.5), ZF + 9], 'ant'], [[X0 + x(14), y(26.75), ZF + (z || 12)], 'sens'], [[X0 + x(29), y(42), ZF], 'leds'], [[X0 + x(15.75), y(57), ZF], 'net'], [[X0 + x(15.75), y(76.3), ZF], 'net2'], [[X0 + x(18.4), y(93), ZF + 2], 'pwr']];
function ifbAlone() { const b = new Mesh(), led = ifbBox(b); return { parts: [{ mesh: b }, ...lamps(led, 0)], r: 68, mid: [0, 0, 2], sun: -.35, view: [.5, .24], tags: [...TAGS(0), [[0, HH - 53, -ZF - 7], 'rail']] }; }
/* box on the rail, the sensor in front of it, joined by the cable */
function ifb() {
  const b = new Mesh(), X0 = -52; let led; b.in(m => { led = ifbBox(m); }, move(X0, 0, 0));
  /* 35 mm rail: it runs through the clip behind the box */
  { const yc = HH - 52.7, zb = -ZF - 4.8, L = 150, cx = -26; [1, -1].forEach(q => { b.box(cx, yc + q * 15.2, zb - .5, L, 4.6, 1, STEEL, .1); b.box(cx, yc + q * 13, zb - 3.8, L, 1, 7.4, STEEL, .1); }); b.box(cx, yc, zb - 7.2, L, 26.6, 1, STEEL, .1); [-88, -14, 9, 32].forEach(u => b.in(g => g.patch(rr(13, 5.4, 2.6, 6), .02, HOLE), move(u, yc, zb - 6.68))); }
  /* plug of the supply with its two wires */
  { const X = X0 + x(18.4), Y = y(93); b.box(X, Y, ZF + 8, 8.6, 12, 13, BLK, .6); [90.4, 95.5].forEach((v, i) => { b.in(g => { g.turn([[1.6, 0], [1.6, .3], [0, .3]], GREY, 18); g.box(0, 0, .32, 2.4, .5, .1, HOLE); }, move(X + 1.6, y(v), ZF + 14.5)); b.tube([[X - 2, y(v), ZF + 13], [X - 2.4, y(v) - 1, ZF + 21], [X - 4 - 3 * i, y(112), ZF + 24], [X - 9 - 3 * i, y(122), ZF + 14], [X - 11 - 3 * i, y(124.5), ZF - 6], [X - 12 - 3 * i, y(124.8), -ZF - 14]], 1.05, mat(i ? '#2a56b8' : '#c8322a', 0, .5), 8); }); }
  const S = [move(58, -HH - 17.5, 34), rot(0, -H), rot(2, -.5)], a = new Mesh(), t = new Mesh(); a.m = on(...S); sensor(a, t); const at = p => pt(on(...S), p).slice(0, 3);
  /* both plugs of the cable FTS C-M8-M12-15; the 15 m between them are drawn short */
  const C0 = [X0 + x(14), y(26.75)]; b.in(K.m12plug, move(...C0, ZF - 2.1)); a.in(K.m8elbow, move(-31.4, 0, 11.4), rot(1, -H), move(0, 0, 2.8));
  const q = d => at([-48.3, 0, 38.2 + d]), e = q(0), z0 = ZF + 52.5; b.tube([[...C0, z0 - 2], [...C0, z0 + 8], [C0[0] + 9, C0[1] + 4, z0 + 24], [C0[0] + 34, C0[1] + 10, z0 + 30], [e[0] - 12, e[1] + 62, e[2] + 30], [e[0] - 2, e[1] + 36, e[2] + 8], q(10), q(-2)], 3, K.CABLE, 14);
  const F = [C0[0] + 24, C0[1] + 7.6, z0 + 29.6]; b.in(m => { m.box(0, -5.2, 0, 1.4, 5.4, .5, WHT, .1); m.box(0, -13, 0, 31, 11, .6, WHT, .1); [0, Math.PI].forEach(r => m.in(g => g.text('FTS C-M8-M12-15', 0, -10.9, .34, 2.5, '#202428').text('15 m   ID 1608058', 0, -15.3, .34, 2.4, '#202428'), rot(1, r))); }, move(...F));
  return { parts: [{ mesh: b }, { mesh: a }, { mesh: t, id: 'tool', base: on(...S) }, ...K.ftsArrows(on(...S)), ...lamps(led, X0)], r: 95, mid: [2, -11, 24], sun: -.35, view: [.34, .26], tags: [...TAGS(X0, 34), [[X0 + 46, HH - 52.7, -52], 'rail'], [[C0[0] + 40, C0[1] + 4, z0 + 20], 'cable'], [at([0, 0, 42]), 'fts']] };
}
Object.assign(window.STModel.MODELS, { ifb, ifb_ec: ifbAlone });
})();
