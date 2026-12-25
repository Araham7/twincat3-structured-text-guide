/* All parts to buy together (model iad_to_buy): big things on the floor, small ones on three shelves. The places follow from the real sizes, with the same gap between all parts of a shelf. Load it last, after all other files of this folder and ../Beckhoff/housing.js, el1859.js, el9184.js, ps2001-2420-1001.js. MIT License. */
(() => {
'use strict';
const { kit: { move, rot, on, mat, H }, MODELS: M, shop: { mesh, model, box3 } } = window.STModel;
const TOP = mat('#eef0f1', 0, .6), LEG = mat('#6b7278', .5, .5), W = 2700;
/* a part with its middle at x = 0, z = 0 and its lower side at y = 0; flat = lying on its back */
const get = (name, flat, ry = 0) => { const t = on(rot(1, ry), flat ? rot(0, -H) : rot(1, 0)), Q = M[name]().parts.filter(p => !p.thin).map(p => ({ ...p, id: name, base: p.base ? on(t, p.base) : t })), [a, b] = box3(Q), c = move(-(a[0] + b[0]) / 2, -a[1], -(a[2] + b[2]) / 2); return { w: b[0] - a[0], P: Q.map(p => ({ ...p, base: on(c, p.base) })) }; };
const put = (o, x, y, z) => o.P.map(p => ({ ...p, base: on(move(x, y, z), p.base) }));
const shelf = (y, z, L) => { const O = L.map(n => n[0] === '-' ? get(n.slice(1), 1) : get(n)), gap = (W - O.reduce((s, o) => s + o.w, 0)) / (O.length + 1); let x = -W / 2; return O.flatMap(o => { x += gap; const r = put(o, x + o.w / 2, y, z); x += o.w; return r; }); };
model('iad_to_buy', () => {
  const cab = get('rittal_vx8245', 0, .25), rail = get('hiwin_rail'), air = get('junair_of302', 0, -.4), G = 160;
  return [
    { id: 'shelf', mesh: mesh(m => { for (const [y, z, d] of [[1000, 250, 580], [745, 690, 300], [490, 1030, 300]]) { m.box(0, y, z, W, 30, d, TOP, 4); for (const x of [-W / 2 + 20, W / 2 - 20]) m.box(x, (y - 15) / 2, z, 40, y - 15, d - 40, LEG, 3); } }) },
    ...shelf(1015, 250, ['schaeffler_vlu200414', 'gates_j1', 'gates_j2', 'gates_j3', 'rittal_sk3240_124', 'rittal_sk3240_200']),
    ...shelf(760, 690, ['-skf_6016', '-skf_6014', '-skf_6012', 'skf_51114', 'skf_51112', 'skf_sy35tf', '-tractel_csb012', 'gates_enc_j1', 'gates_enc_j23', '-hiwin_block', 'ganter_gn352', 'hilti_hst3_m20', 'festo_ms4_lfr', 'festo_vuvs']),
    ...shelf(505, 1030, ['-siemens_3ld2103', 'siemens_5sy4325', 'siemens_3rt2026', 'pilz_pnoz_s4', 'ps2001_2420_1001', 'el1859', 'el9184', '-rittal_sk3110', '-schneider_xalk178g', '-idec_he1b', '-smc_ise20', '-schunk_mms22']),
    ...put(cab, -W / 2 - G - cab.w / 2, 0, 350), ...put(rail, W / 2 + G, 0, 250), ...put(air, W / 2 + 2 * G + air.w / 2, 0, 700)
  ];
}, [.12, .42]);
})();
