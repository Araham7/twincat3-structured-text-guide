/* SEW-EURODRIVE ND0300-503: line choke, 30 A, 121 x 86 x 145 mm. Simplified model, written in code. The sizes were measured on the CAD file that SEW-EURODRIVE offers for download; that file and the logo of the maker are not included. The CAD file has no colors: they are chosen here. Load it after viewer.js. MIT License. */
(() => {
'use strict';
const { H, Mesh, PI, mat, move, rot, rr, sheet } = window.STModel.kit;
function sewND0300() {
  const b = new Mesh(), FE = mat('#5b6167', .5, .5), PL = mat('#d9dcd8', 0, .5), ZN = mat('#d0d4d6', 1, .32), DK = mat('#15181b', 0, .7);
  b.at(rot(0, -H));
  /* base plate with four slots: 105 x 70 mm */
  const o = (x, y) => Array.from({ length: 24 }, (_, i) => { const a = (i + .5) / 24 * 2 * PI; return [x + 2.4 * Math.cos(a), y + Math.sign(Math.sin(a)) + 2.4 * Math.sin(a)]; });
  sheet(b, [[-60, -43], [60, -43], [60, 43], [-60, 43]], 0, 2, ZN, [o(-52.5, -35), o(52.5, -35), o(-52.5, 35), o(52.5, 35)]);
  b.box(0, 0, 9.5, 121, 28, 15, FE); b.box(0, 0, 60, 121, 60, 86, FE);
  /* terminal cover: six openings for the wires in front, two screws on top */
  b.box(0, -17.9, 122.5, 120, 45.8, 45, PL); b.in(m => m.slab([[-60, 100], [60, 100], [60, 145], [-60, 145]], 40.7, 43, PL, { nobot: 1, holes: [-46, -34, -6, 6, 34, 46].map(x => ({ p: rr(4, 15, 0).map(([u, v]) => [u + x, v + 122.5]), d: 2, w: DK, f: DK })) }), rot(0, H));
  [-50, 50].forEach(x => b.in(m => { m.rod(2.8, 144.5, 145.3, ZN, 24, .1); m.box(0, 0, 145.3, 4.4, .7, .1, DK); }, move(x, -19, 0)));
  return { parts: [{ mesh: b }], r: 100, mid: [0, 72, 0], view: [-.6, .35], tags: [[[0, 122, 43], 'term'], [[60, 60, 0], 'core'], [[52, 2, 35], 'foot']] };
}
window.STModel.MODELS.sew_nd0300_503 = sewND0300;
})();
