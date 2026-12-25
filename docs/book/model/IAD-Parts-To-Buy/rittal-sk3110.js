/* Rittal SK 3110.000: thermostat for the inside of an enclosure, 5 to 60 degrees Celsius, 71 x 71 x 33.5, on a DIN rail. Terminals: 5 to 4 closes when it gets warm (fan, up to 30 W DC), 5 to 3 when it gets cold (heater). Z = 0 is the side of the rail. The pointer stands at 35. Face, slots and terminals are drawn by eye. Own model, written in code after public data sheets, without CAD file or logo of the maker. Load it after viewer.js and tools.js of this folder. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, H, PI, HOLE, circ }, shop: { C, mesh, model, term, foot } } = window.STModel, Y0 = 9, a = t => (135 - (t - 5) / 55 * 270) * PI / 180;
const b = mesh(m => {
  foot(m, 71); m.box(0, 0, 14, 71, 71, 28, C.lgrey, .8, 3); for (let i = -6; i <= 6; i++) { m.box(i * 4.6, 35.5, 14, 2, .2, 18, HOLE); m.box(i * 4.6, -35.5, 14, 2, .2, 18, HOLE); }
  m.in(g => { for (let t = 5; t <= 60; t += 5) { g.in(q => q.box(0, 18.4, 28.1, .7, t % 10 ? 1.8 : 2.8, .1, C.blk), rot(2, a(t))); if (t % 10 === 0 || t === 5) g.text(String(t), -Math.sin(a(t)) * 22.6, Math.cos(a(t)) * 22.6, 28.15, 3.4, '#16191c'); } g.text('\u00b0C', 0, -20.5, 28.15, 4, '#16191c'); }, move(0, Y0, 0));
  m.text('SK 3110.000', 0, -17, 28.15, 3.2, '#16191c'); m.box(0, -27.5, 28.2, 40, 12, 3, C.blk, .6); ['3', '5', '4'].forEach((t, i) => { term(m, i * 12 - 12, -26, 30.2, 8, C.mid); m.text(t, i * 12 - 12, -32.2, 29.8, 2.4, '#e6e8ea'); }); m.text('COOL 5-4', 27.9, -29, 28.15, 1.6, '#16191c'); m.text('HEAT 5-3', -27.9, -29, 28.15, 1.6, '#16191c');
});
const k = mesh(m => { m.turn([[15.5, 0], [15.5, 1.5], [14, 2], [13.4, 5.2], [12.6, 5.5], [0, 5.5]], C.blk, 48); m.box(0, 8.5, 5.5, 1.4, 7, .2, C.red); });
model('rittal_sk3110', () => [{ id: 'thermostat', mesh: b }, { id: 'knob', mesh: k, base: [move(0, Y0, 28), rot(2, a(35))].reduce((p, q) => window.STModel.kit.on(p, q)) }]);
})();
