/* SEW-EURODRIVE NF0420-513: line filter, 42 A, 255 x 88 x 97 mm. Simplified model, written in code. The sizes were measured on the CAD file that SEW-EURODRIVE offers for download; that file and the logo of the maker are not included. The CAD file has no colors: they are chosen here. Load it after viewer.js. MIT License. */
(() => {
'use strict';
const { H, Mesh, PI, circ, mat, move, rot } = window.STModel.kit;
function sewNF0420() {
  const b = new Mesh(), SH = mat('#c4c9cc', .8, .4), PL = mat('#33383d', 0, .5), ZN = mat('#d0d4d6', 1, .32), GN = mat('#2f7d4a', 0, .5);
  b.at(rot(0, -H));
  /* base plate, open slots for M5: 235 x 60 mm */
  const n = y => [[125, y - 2.75], [117.5, y - 2.75], ...Array.from({ length: 7 }, (_, i) => { const a = (270 - (i + 1) * 22.5) * PI / 180; return [117.5 + 2.75 * Math.cos(a), y + 2.75 * Math.sin(a)]; }), [117.5, y + 2.75], [125, y + 2.75]], R = [[125, -44], ...n(-30), ...n(30), [125, 44]];
  b.slab([...R, ...R.map(([x, y]) => [-x, -y])], 0, 1.5, ZN, {});
  b.box(0, 0, 37.75, 220, 88, 72.5, SH); b.box(0, 0, 85.5, 188, 88, 23, SH);
  [1, -1].forEach(s => {
    b.box(s * 110.65, -7, 72, 33.7, 36, 50, PL, .6);   // terminals of the mains and of the drive side
    b.in(m => { m.slab(circ(5.77, 6, 0, 0, H), 74, 91, ZN, { b: .5, nobot: 1 }); m.rod(3, 91, 97, ZN, 24, .4); }, move(s * 102, 22.1, 0)); b.slab(circ(5, 32, s < 0 ? -84 : 86, 23), 97, 97.5, GN, { nobot: 1 });
  });
  return { parts: [{ mesh: b }], r: 150, mid: [0, 45, 0], view: [-.6, .35], tags: [[[-111, 97, 7], 'line'], [[111, 97, 7], 'load'], [[102, 95, -22], 'pe'], [[118, 2, 30], 'foot']] };
}
window.STModel.MODELS.sew_nf0420_513 = sewNF0420;
})();
