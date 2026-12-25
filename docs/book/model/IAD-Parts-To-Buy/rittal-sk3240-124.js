/* Rittal SK 3240.124: fan with filter, 24 V DC, 10 W, 175 m3/h, 130 m3/h with one outlet filter SK 3240.200. Cover 255 x 255 x 25, opening in the wall 224 x 224, 107 deep behind the wall. Z = 0 is the outside of the wall. Turn the wheel: view.set('rotor', move(0, 0, -62) with rot(2, a)). Slats, wheel, guard and terminal are drawn by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, on, rr, circ, sheet, H, PI }, shop: { C, mesh, model, louvre, term } } = window.STModel;
const body = mesh(m => {
  louvre(m, 255, 25, 'SK 3240.124', 'AIR IN');
  sheet(m, rr(222, 222, 6, 4), -24, 0, C.lgrey, [circ(98, 64)]); m.turn([[98, -24], [98, -104], [103, -107], [106, -104], [106, -24]], C.blk, 72);
  for (const [x, y] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) { m.box(x * 92, y * 92, -30, 22, 22, 14, C.lgrey, 1); m.box(x * 111, y * 60, -9, 3, 26, 12, C.lgrey, .5); }
  /* guard at the back: rings and four bars; the motor sits in its middle */
  for (const r of [52, 64, 76, 88]) m.turn(Array.from({ length: 9 }, (_, i) => [r + 1.2 * Math.cos(i / 4 * PI), -105.5 + 1.2 * Math.sin(i / 4 * PI)]), C.zinc, 56);
  for (let i = 0; i < 4; i++) m.in(g => g.box(70, 0, -104.6, 66, 4, 3, C.blk, .5), rot(2, PI / 4 + i * H)); m.in(g => g.rod(40, 88, 106.6, C.blk, 48), rot(0, PI)); m.in(g => { g.text('24 V DC', 0, 8, 106.8, 7, '#e6e8ea'); g.text('10 W  0.43 A', 0, -3, 106.8, 5.4, '#e6e8ea'); g.text('175 m3/h', 0, -14, 106.8, 5.4, '#e6e8ea'); }, rot(1, PI));
  /* terminal at the side */
  m.box(0, -101, -48, 44, 16, 30, C.blk, 1); m.in(g => { for (const [x, t] of [[-10, '+'], [10, '-']]) { term(g, x, 0, 63.2, 10, C.mid); g.text(t, x, 9.4 - 1, 63.1, 6, '#e6e8ea'); } }, move(0, -101, 0), rot(1, PI));
});
const rotor = mesh(m => { m.rod(38, -26, 26, C.dark, 48); for (let i = 0; i < 7; i++) m.in(g => g.box(65, 0, 0, 58, 44, 2.4, C.dark, .6, 6), rot(2, i / 7 * 2 * PI), rot(0, .75)); });
model('rittal_sk3240_124', () => [{ id: 'fan', mesh: body }, { id: 'rotor', mesh: rotor, base: move(0, 0, -62) }], [-.5, .2]);
})();
