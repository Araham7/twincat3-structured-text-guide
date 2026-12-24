/* SEW-EURODRIVE BW047-010-T: braking resistor, 47 ohm, 1 kW, 749 x 96 x 125 mm. Simplified model, written in code. The sizes were measured on the CAD file that SEW-EURODRIVE offers for download; that file and the logo of the maker are not included. The CAD file has no colors: they are chosen here. Load it after viewer.js. MIT License. */
(() => {
'use strict';
const { H, Mesh, circ, mat, move, rot, sheet } = window.STModel.kit;
function sewBW047() {
  const b = new Mesh(), SH = mat('#c4c9cc', .8, .4), BX = mat('#aeb4b8', .7, .45), ZN = mat('#d0d4d6', 1, .32), PL = mat('#33383d', 0, .5), box = (x0, x1, y0, y1, z0, z1, k, r = 0) => b.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, k, r);
  b.at(rot(0, -H)); box(15, 631, -46.5, 46.5, 7.6, 120, SH); box(631, 749, -33, 34, 15, 125, BX);
  /* two feet, each with holes for M6: 630 x 80 mm */
  const hex = (r, a = 0) => circ(r, 6, 0, 0, a), slot = (x, y) => [[x - 6, y - 3.2], [x + 6, y - 3.2], [x + 6, y + 3.2], [x - 6, y + 3.2]];
  [[0, 20, 8, 18.5], [626, 646, 638, 626]].forEach(([x0, x1, x, u]) => { sheet(b, [[x0, -46], [x1, -46], [x1, 46], [x0, 46]], 0, 1.5, ZN, [-40, 40].map(y => circ(3.25, 24, x, y)).concat([-32, 32].map(y => slot(x, y)))); box(u, u + 1.5, -46, 46, 1.5, 7.7, ZN); });
  /* cable glands and the screw at the end */
  [[43.3, 13.86], [99.7, 8.66]].forEach(([z, r]) => b.in(m => m.slab(hex(r), 0, 16.5, PL, { b: .6 }), move(720.5, -33, z), rot(0, H))); b.in(m => m.slab(hex(4.57), 0, 5, ZN, { b: .3 }), move(15, 0, 64.5), rot(1, -H));
  return { parts: [{ mesh: b }], r: 390, mid: [374, 60, 0], view: [-.6, .35], tags: [[[320, 120, 0], 'body'], [[690, 125, 0], 'box'], [[720, 43, 50], 'gland'], [[8, 2, 40], 'foot']] };
}
window.STModel.MODELS.sew_bw047_010_t = sewBW047;
})();
