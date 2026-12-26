/* Tool of the IAD with the pneumatic gripper SCHUNK PHL 50-060-S: carriage plate, bracket, force/torque sensor FTS-070 with the handle on top, adapter plate, gripper, fingers with rubber pads, air hoses. The load hangs from the bracket, not from the sensor. Load it after viewer.js, SCHUNK/fts-070.js and SCHUNK/phl50.js. MIT License.
   mm, X = forward, Y = up, Z = to the side; X = 0 is the front of the carriage, the middle of the tool is at X = 90, the bracket is at Y = -90 to -110 as in the IAD. Adapter, fingers, pads and hoses are own designs, not after a product.
   kit.iadTool.close(view, s): s = 0 open (gap 180 mm) to 60 closed (gap 60 mm). Model: 'iad_tool' */
(() => {
'use strict';
const K = window.STModel.kit, M = window.STModel.MODELS, { ALU, DSCR, H, HOLE, Mesh, NICK, PI, circ, mat, move, on, rot, rr, screw } = K, TX = 90;
const PLATE = mat('#b9bec2', .75, .4), GRAPH = mat('#4a5056', .5, .45), GRIP = mat('#1d1f21', 0, .7), YEL = mat('#e8b820', 0, .4), PAD = mat('#b3461f', 0, .75), FIN = mat('#d3d7da', .85, .3), BLUEH = mat('#2f6fb8', 0, .4), BLACKH = mat('#202326', 0, .45), BOX = mat('#c39a63', 0, .85), TAPE = mat('#e6d3a8', 0, .6);
/* gripper: its X runs along Z of the tool, its Z points down */
const G = on(move(TX, -125, 0), rot(0, H), rot(2, H)), top = (m, x, y, z, r) => m.in(g => g.slab(circ(r, 28), 0, r * 1.1, DSCR, { b: .5, nobot: 1, holes: [{ p: circ(r * .5, 6), d: r * .6, w: DSCR, f: HOLE }] }), move(x, y, z), rot(0, -H));
function frame() {
  const m = new Mesh(); m.box(-9, 0, 0, 18, 220, 230, GRAPH, .6); m.box(95, -100, 0, 190, 20, 140, PLATE, .6); m.box(TX, -117.5, 0, 150, 15, 250, FIN, .6);
  [60, -60].forEach(z => m.in(g => g.slab([[0, 0], [38, 0], [0, 80]], -5, 5, PLATE, { b: .4, b0: .4 }), move(0, -90, z)));
  [[24, 40], [24, -40], [168, 45], [168, -45]].forEach(([x, z]) => top(m, x, -90, z, 7)); [107, -107].forEach(z => top(m, TX, -110, z, 6)); [[70, 100], [70, -100], [-70, 100], [-70, -100]].forEach(([y, z]) => m.in(g => screw(g, 0, 0, 6, DSCR, -1), move(0, y, z), rot(1, H)));
  return m;
}
function handle() {
  const m = new Mesh(); m.in(g => { g.turn([[0, 0], [33, 0], [33, 7], [32, 8], [18, 8], [18, 44], [0, 44]], ALU, 48); }, move(TX, -48, 0), rot(0, -H)); m.in(g => g.rod(15, -230, 230, ALU, 36, .5), move(TX, 8, 0));
  [1, -1].forEach(s => m.in(g => { g.turn([[15, 0], [19, 0], [19.6, 4], ...Array.from({ length: 13 }, (_, i) => [i % 2 ? 19.6 : 18.6, 10 + i * 8]), [19.6, 114], [22.5, 116], [22.5, 124], [0, 124]], GRIP, 36); }, move(TX, 8, s * 110), rot(1, s < 0 ? PI : 0)));
  m.box(TX, 32, 96, 30, 22, 26, YEL, 2, 3); m.in(g => { g.turn([[9, 0], [9, 3], [7.4, 3.4], [7.4, 8], [6, 9.4], [0, 9.4]], GRIP, 30); }, move(TX, 43, 96), rot(0, -H)); return m;
}
/* finger on the jaw at the + side of the gripper, drawn open like the jaw: foot 122 x 54 x 16, six M6, plate 100 x 20, pad 80 x 70 x 6 */
function finger() {
  const m = new Mesh(), z = 114.5, o = -60; m.in(g => {
    const h = []; [-22.5, 12.5, 47.5].forEach(x => [21.5, 41.5].forEach(y => h.push({ p: circ(5.6, 26, x + o, y), d: 6.6, w: FIN, f: HOLE }))); g.slab([[-60 + o, 6.5], [62 + o, 6.5], [62 + o, 60.5], [-60 + o, 60.5]], z, z + 16, FIN, { b: .6, b0: .3, holes: h });
    [-22.5, 12.5, 47.5].forEach(x => [21.5, 41.5].forEach(y => screw(g, x + o, y, 4.9, DSCR, -(z + 10.6))));
    g.box(-46 + o, 33.5, z + 20, 20, 54, 12, FIN, .3); g.box(-46 + o, 0, z + 72, 20, 100, 104, FIN, .8, 0); g.box(-33 + o, 0, z + 84, 6, 80, 72, PAD, .8); for (let i = -5; i <= 5; i++) g.box(-29.9 + o, i * 7, z + 84, .4, 2, 68, PAD);
    g.in(q => q.slab([[0, 0], [26, 0], [0, 26]], -5, 5, FIN, { b: .3, b0: .3 }), move(-36 + o, 52, z + 16), rot(0, H)); }); return m;
}
/* one air hose, 8 mm, from the port at the +Z end: a = -1 port A (opens, left), 1 = port B (closes, right); both pass behind the grip */
function hose(a) {
  const m = new Mesh(), x = TX + a * 32.5, y = -155.4; m.in(g => { g.slab(circ(9.6, 6), 0, 7, NICK, { b: .6 }); g.rod(7.4, 7, 18, BLACKH, 28, .6); }, move(x, y, 211.2)); m.in(g => { g.rod(7.4, -7.4, 12, BLACKH, 28, .6); g.rod(6, 12, 16, BLUEH, 28, .5); }, move(x, y, 232), rot(0, -H)); m.tube([[x, y + 14, 232], [x, y + 34, 232.5], ...(a < 0 ? [[50, -60, 230], [32, 20, 194], [12, 78, 146], [8, 104, 116], [8, 128, 104]] : [[104, -88, 234], [66, -46, 234], [48, 10, 204], [30, 74, 158], [27, 104, 122], [27, 128, 110]])], 4, a < 0 ? BLUEH : BLACKH, 16); return m;
}
const box = () => { const m = new Mesh(); m.box(0, 0, 0, 120, 100, 119, BOX, 1); m.box(0, 50.1, 0, 121, .5, 26, TAPE); m.in(g => g.text('10 kg', 0, 0, .1, 26, '#4a3416'), move(60.1, -8, 0), rot(1, H)); return m; };
function tool() {
  const f = finger(), ft = M.fts().parts.filter(p => !p.thin); return { parts: [{ mesh: frame(), id: 'frame' }, ...ft.map((p, i) => ({ ...p, id: 'fts' + i, base: on(move(TX, -90, 0), rot(0, -H)) })), { mesh: handle(), id: 'handle' }, ...K.phl50().map(p => ({ ...p, base: on(G, ...(p.base ? [p.base] : [])) })), { mesh: f, id: 'finger_a', base: G }, { mesh: f, id: 'finger_b', base: on(G, rot(2, PI)) }, { mesh: hose(-1), id: 'hose_b' }, { mesh: hose(1), id: 'hose_a' }, { mesh: box(), id: 'box', base: move(TX, -325, 0), off: true, thin: 1 }], r: 300, mid: [70, -130, 0], sun: .5, view: [-.9, .15], tags: [] };
}
const close = (v, s) => { for (const n of ['jaw_a', 'jaw_b', 'finger_a', 'finger_b']) v.set(n, move(s, 0, 0)); };
K.iadTool = { TX, close }; M.iad_tool = tool;
})();
