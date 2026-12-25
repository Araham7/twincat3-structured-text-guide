/* ATO-LC-ZL107 (DYZL-107): tension sensor for wire rope with three pulleys, 0-100 kg. Own model, written in code after the public dimension drawing. No CAD data and no logo of the maker. Load it after viewer.js. MIT License.
   Plate 140 x 65 x 10.5, housing 42, pulleys 36 with a 7 mm groove, 4 holes 4.5 on 56 x 52. Not on the drawing, measured on the picture of it: place of the outer pulleys (55.3 / -9.5), bottom of the groove 28, cable gland.
   X = along the rope, Y = up, Z = out of the pulley side; Z = 0 is the front of the plate. The rope runs over the outer pulleys and under the middle one.
   A 6 mm rope comes in and goes out at Y = 7.5, Z = 13.5. Models: 'ato_zl107' = sensor, 'ato_zl107_rope' = with a piece of rope */
(() => {
'use strict';
const { ALU, BLK, H, HOLE, Mesh, NICK, PI, RUB, STEEL, TURN, circ, mat, move, pan, rot, rr } = window.STModel.kit;
const PX = 55.3, PY = -9.5, GZ = 13.5, GR = 14, PLATE = mat('#b4b7b8', .75, .46), BODY = mat('#c3c6c8', .9, .3), SEAL = mat('#2a2b2e', .1, .6);
function pulley() {   /* its axis is Z, z = 0 is the middle of the groove */
  const m = new Mesh(); m.turn([[11, -6.5], [17.6, -6.5], [18, -6.1], [18, -3.5], [GR, -3.5], [GR, 3.5], [18, 3.5], [18, 6.1], [17.6, 6.5], [11.4, 6.5], [11, 6.1], [11, 4.6]], TURN, 72);
  m.turn([[11, 4.6], [9.2, 4.6], [9.2, 4.2]], STEEL, 48).turn([[9.2, 4.2], [6, 4.2]], SEAL, 40).turn([[6, 4.2], [6, 4.8], [3.4, 4.8]], STEEL, 32); pan(m, 0, 0, 4.8, 3.9, NICK); m.turn([[0, -6.4], [11, -6.4]], SEAL, 32); return m;
}
function sensor() {
  const b = new Mesh(), hole = (x, y) => [{ p: circ(3.75, 28, x, y), d: 6, w: PLATE, f: PLATE, c: .3 }], F = [[28, 26], [-28, 26], [-28, -26], [28, -26]];
  b.slab([[-51, -32.5], [51, -32.5], [70, -20], [70, 20], [51, 32.5], [-51, 32.5], [-70, 20], [-70, -20]], -10.5, 0, PLATE, { b: .6, b0: .6, holes: F.flatMap(([x, y]) => hole(x, y)) });
  F.forEach(([x, y]) => { b.in(m => m.patch(circ(2.25, 20), -5.95, HOLE), move(x, y, 0)); b.in(m => m.patch(circ(2.25, 20), 0, HOLE), move(x, y, -10.54), rot(1, PI)); });
  b.in(m => m.turn([[21, 0], [21, 77.2], [20.2, 78], [0, 78]], BODY, 72), move(0, 0, -10.5), rot(1, PI));
  /* cable gland on the housing, with a spring against bending */
  b.in(m => { m.turn([[5.2, 0], [5.2, 6]], NICK, 28); m.slab(circ(5.2, 6), 6, 14, NICK, { b: .5 }); m.turn([[4.6, 14], [4.6, 20], [3.8, 21], [0, 21]], NICK, 28); const o = []; for (let z = 21; z < 41; z += 1.3) o.push([3.1, z], [3.7, z + .65]); o.push([3.1, 41]); m.turn(o, STEEL, 18); m.rod(2.5, 20, 62, RUB, 18, .1); }, move(0, 20, -66), rot(0, -H));
  /* axles of the pulleys; the outer ones have a washer and a nut M8 behind the plate */
  b.in(m => m.rod(6, -.1, 7.1, STEEL, 28, .2), move(0, 0, 0));
  [1, -1].forEach(s => { b.in(m => { m.turn([[8.5, 0], [8.5, 4.4], [6.6, 4.5], [6.6, 7.1]], STEEL, 36); }, move(s * PX, PY, 0)); b.in(m => { m.turn([[8, 0], [8, 1.6], [4, 1.6]], NICK, 32); m.slab(circ(7.5, 6), 1.6, 8.4, NICK, { b: .6 }); m.rod(4, 8, 17, STEEL, 24, .5); }, move(s * PX, PY, -10.5), rot(1, PI)); });
  const p = pulley(); return [{ mesh: b, id: 'sensor' }, { mesh: p, id: 'pulley1', base: move(-PX, PY, GZ) }, { mesh: p, id: 'pulley2', base: move(0, 0, GZ) }, { mesh: p, id: 'pulley3', base: move(PX, PY, GZ) }];
}
/* the way of a rope with diameter d, from X = -L to L; the points are for m.tube */
function way(d = 6, L = 100) {
  const R = GR + d / 2, c = Math.hypot(PX, PY), a = Math.asin(2 * R / c) - Math.atan2(-PY, PX), P = [[-L, PY + R], [-PX - 12, PY + R]], arc = (x, y, s, e) => { for (let i = 0; i <= 4; i++) { const t = s + (e - s) * i / 4; P.push([x + R * Math.cos(t), y + R * Math.sin(t)]); } };
  arc(-PX, PY, H, H - a); arc(0, 0, -H - a, -H + a); arc(PX, PY, H + a, H); P.push([PX + 12, PY + R], [L, PY + R]); return P.map(([x, y]) => [x, y, GZ]);
}
window.STModel.kit.zl107Rope = way;
const M = parts => ({ parts, r: 92, mid: [0, 8, -28], view: [-.5, .3], tags: [[[-PX, PY, 21], 'pulley'], [[0, 0, 21], 'measure'], [[45, 25, 0], 'plate'], [[0, 10, -80], 'housing'], [[0, 62, -66], 'cable']] });
window.STModel.MODELS.ato_zl107 = () => M(sensor());
window.STModel.MODELS.ato_zl107_rope = () => { const r = new Mesh(); r.tube(way(), 3, mat('#d07a28', 0, .5), 14); return M([...sensor(), { mesh: r, id: 'rope' }]); };
})();
