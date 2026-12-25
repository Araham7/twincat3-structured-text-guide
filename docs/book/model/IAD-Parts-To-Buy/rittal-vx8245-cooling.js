/* The cabinet VX 8245.000 with its cooling: fan SK 3240.124 low in the left door, outlet filter SK 3240.200 high in the right door, thermostat SK 3110.000 inside, high on the mounting plate. Cool air comes in below and leaves above, across the whole cabinet. Each door needs an opening of 224 x 224. Load it after rittal-vx8245.js, rittal-sk3240-124.js, rittal-sk3240-200.js and rittal-sk3110.js. MIT License. */
(() => {
'use strict';
const { kit, MODELS: M, shop: { model } } = window.STModel, { move, on } = kit;
const add = (name, at) => M[name]().parts.map(p => ({ ...p, base: p.base ? on(at, p.base) : at })), HW = 298.5;
const all = a => [...M.rittal_vx8245().parts.map(p => p.id === 'door_l' ? { ...p, base: kit.rittalDoor(-1, a) } : p.id === 'door_r' ? { ...p, base: kit.rittalDoor(1, a) } : p),
  ...add('rittal_sk3240_124', on(kit.rittalDoor(-1, a), move(HW, -500, 1))), ...add('rittal_sk3240_200', on(kit.rittalDoor(1, a), move(-HW, 515, 1))), ...add('rittal_sk3110', move(430, 1330, kit.rittalPlate + .7))];
model('rittal_vx8245_cooling', () => all(0), [-.35, .14]);
model('rittal_vx8245_cooling_open', () => all(1.75), [.3, .14]);
})();
