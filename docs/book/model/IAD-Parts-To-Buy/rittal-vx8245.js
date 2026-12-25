/* Rittal VX 8245.000: enclosure 1200 wide, 1400 high, 500 deep, with two doors and a mounting plate 1099 x 1296, on a plinth 100 high (the plinth is an extra part). Frame profile, hinges, handle, document pocket and plinth are drawn by eye. The doors stand open; view.set('door_l', kit.rittalDoor(-1, a)) and view.set('door_r', kit.rittalDoor(1, a)), a = 0 to 2 rad. Y = 0 is the floor, the front of the mounting plate is Z = kit.rittalPlate. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit, shop: { C, mesh, model } } = window.STModel, { move, rot, on, mat, HOLE, H } = kit;
const INN = mat('#c9cbc6', .05, .55), PL = mat('#b9bfc3', .85, .4), BASE = mat('#4b4f52', .1, .55), GASK = mat('#2a2c2e', 0, .8);
const W = 1200, HT = 1400, DP = 500, P = 100, YM = P + HT / 2, fx = W / 2 - 23, fz = DP / 2 - 23, top = P + HT, w = W / 2 - 3, h = HT - 10;
const body = mesh(m => {
  for (const x of [-fx, fx]) for (const z of [-fz, fz]) { m.box(x, YM, z, 46, HT, 46, INN, 2); for (let y = P + 60; y < top - 40; y += 50) m.box(x - Math.sign(x) * 23.2, y, z, .4, 12, 9, HOLE); }
  for (const y of [P + 23, top - 23]) { for (const z of [-fz, fz]) m.box(0, y, z, W - 92, 46, 46, INN, 2); for (const x of [-fx, fx]) m.box(x, y, 0, 46, 46, DP - 92, INN, 2); }
  m.box(0, top + 2, 0, W, 6, DP, C.paint, 2); m.box(0, YM, -DP / 2 + 2, W - 10, h, 3, C.paint, 1); for (const x of [-W / 2 + 1, W / 2 - 1]) m.box(x, YM, 0, 2, h, DP - 10, C.paint, .5);
  for (const z of [-140, 0, 140]) m.box(0, P + 4, z, W - 94, 3, 132, PL, .5);
  for (const x of [-W / 2 + 50, W / 2 - 50]) for (const z of [-DP / 2 + 35, DP / 2 - 35]) m.box(x, P / 2, z, 100, P, 70, BASE, 3); for (const z of [-DP / 2 + 15, DP / 2 - 15]) m.box(0, P / 2, z, W - 200, P - 8, 4, BASE, 1); for (const x of [-W / 2 + 12, W / 2 - 12]) m.box(x, P / 2, 0, 4, P - 8, DP - 140, BASE, 1);
});
kit.rittalPlate = -168.5;
const hinges = mesh(m => { for (const s of [1, -1]) for (const y of [-560, 0, 560]) { m.in(g => g.rod(6, -35, 35, C.zinc, 18), move(s * (W / 2 - 1), YM + y, DP / 2 - 3), rot(0, -H)); m.box(s * (W / 2 - 14), YM + y, DP / 2 - 5, 26, 60, 6, C.zinc, 1); } });
const plate = mesh(m => { m.box(0, YM, -170, 1099, 1296, 3, PL, .6); for (const x of [-520, 0, 520]) for (const y of [YM - 620, YM + 620]) m.in(g => g.rod(7, 0, 5, C.zinc, 6), move(x, y, -168.5)); });
/* a door: x runs from the hinge (0) to the middle of the cabinet, s = 1 hinge at the right */
const door = s => mesh(m => {
  const X = x => -s * x; m.box(X(w / 2), 0, 0, w, h, 2, C.paint, .8); for (const y of [-h / 2 + 1, h / 2 - 1]) m.box(X(w / 2), y, -9, w, 2, 18, C.paint); for (const x of [1, w - 1]) m.box(X(x), 0, -9, 2, h, 18, C.paint);
  for (const x of [40, w - 36]) m.box(X(x), 0, -14, 22, h - 90, 16, INN, 1); for (const y of [-h / 2 + 40, h / 2 - 40]) m.box(X(w / 2), y, -14, w - 60, 22, 16, INN, 1); for (const y of [-h / 2 + 16, h / 2 - 16]) m.box(X(w / 2), y, -3, w - 30, 8, 5, GASK);
  if (s > 0) { m.box(X(w - 42), 60, 6, 32, 190, 12, C.blk, 3, 8); m.in(g => { g.rod(9, 0, 2, C.zinc, 28); g.box(0, 0, 2.1, 10, 3, .2, HOLE); }, move(X(w - 42), -10, 12)); kit.warn(m, X(w / 2), 250, 1.1, 90, C.yel); }
  if (s > 0) { m.box(X(w / 2), -433, 1.4, 190, 80, 1.2, C.alu, .2); m.text('VX 8245.000', X(w / 2), -412, 2.1, 18, '#16191c'); m.text('1200 x 1400 x 500', X(w / 2), -434, 2.1, 12, '#16191c'); m.text('IP55   400 V 3~', X(w / 2), -454, 2.1, 12, '#16191c'); m.text('400 V', X(w / 2), 172, 1.2, 26, '#16191c'); }
  else m.text('IAD CONTROL CABINET', X(w / 2), 430, 1.2, 34, '#16191c');
  if (s < 0) m.box(X(w / 2), -200, -40, 330, 250, 36, C.lgrey, 3, 6);
});
const L = door(-1), Rt = door(1);
kit.rittalDoor = (s, a) => on(move(s * (W / 2 - 1), YM, DP / 2 + 1), rot(1, s * a));
const all = a => [{ id: 'body', mesh: body }, { id: 'plate', mesh: plate }, { id: 'hinges', mesh: hinges }, { id: 'door_l', mesh: L, base: kit.rittalDoor(-1, a) }, { id: 'door_r', mesh: Rt, base: kit.rittalDoor(1, a) }];
model('rittal_vx8245', () => all(1.75), [.35, .16]);
model('rittal_vx8245_closed', () => all(0), [-.5, .2]);
})();
