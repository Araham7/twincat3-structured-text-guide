/* SEW-EURODRIVE P5CG22 planetary gear unit with servo motor CM3C63S. Simplified model, written in code. The sizes were measured on the CAD file that SEW-EURODRIVE offers for download; that file and the logo of the maker are not included. Load it after viewer.js, p5cg42-cm3c71s.js and p5cg32-cm3c63s.js. MIT License. */
(() => {
'use strict';
const { H, Mesh, circ, loft, mat, move, on, rot, sewGear, sewCM63, sewBolts, sewSec: sec, sewSq: sq } = window.STModel.kit;
/* shaft axis = X, output flange at x = 0, all in mm */
function sewP5CG22() {
  const b = new Mesh(), s = new Mesh(), RD = mat('#cc0605', 0, .42), GR = mat('#a1a1a0', .35, .5), ST = rot(0, -H), AT = on(ST, rot(1, H), rot(2, H));
  sewGear(b, s, { R: 20, t: 2.8, b: .5, bore: 10, deep: 4.6, hc: 15.75, hr: 2.1, hd: 9.5, pr: 2.5, pd: 5, lip: [[20, 2.8], [20.4, 3.2], [24.7, 3.2], [25, 4]], house: [[25, 4], [31.3, 4], [31.72, 4.38], [31.93, 8.4], [32, 11], [32, 17], [31.8, 17.7], [31.8, 18.6], [32.9, 19.5]], F: [43, 19.5, 23.5, 2.25, 39.5], neck: [[36.6, 23.5], [35.94, 23.6], [34.8, 24.4], [34.8, 25.1], [35, 26], [35, 35.5], [34.5, 35.5], [34.5, 47.5]], grey: [[34.5, 47.5], [34.8, 47.5], [34.8, 78]] });
  /* adapter 88 mm: its front is a cone cut by the square; on top the plug over the clamping screw */
  const cone = [[34.8, 78], [43.98, 79.12], [52.9, 80.22], [53.25, 80.66], [58.5, 85.9], [58.5, 103.2]], W = Array.from({ length: 96 }, (_, i) => i / 96 * 4 * H), S = 44;
  const cut = (r, z, a) => { const c = Math.cos(a), n = Math.sin(a), k = S / Math.max(Math.abs(c), Math.abs(n)); return r <= k ? [r * c, r * n, z] : null; }, at = (a, q) => { const k = S / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); let i = 0; while (i < cone.length - 1 && cone[i + 1][0] < k) i++; const [r0, z0] = cone[i], [r1, z1] = cone[Math.min(i + 1, cone.length - 1)], z = r1 > r0 ? z0 + (k - r0) / (r1 - r0) * (z1 - z0) : 103.2; return [k * Math.cos(a), k * Math.sin(a), Math.min(z, 103.2)]; };
  b.at(AT);
  for (let i = 0; i < 96; i++) {
    const a = W[i], c = a + H / 24, f = (r, z, g) => cut(r, z, g) || at(g), up = g => [Math.cos(g) * .12, Math.sin(g) * .12, -.993], c45 = g => [Math.cos(g) * .707, Math.sin(g) * .707, -.707], out = g => [Math.cos(g), Math.sin(g), 0];
    cone.slice(1).forEach(([r1, z1], j) => { const [r0, z0] = cone[j], P = [f(r0, z0, a), f(r0, z0, c), f(r1, z1, c), f(r1, z1, a)], n = j < 2 ? up : j < 4 ? c45 : out; if (!cut(r0, z0, a) && !cut(r0, z0, c)) return; b.quad(P[0], P[1], P[2], P[3], [n(a), n(c), n(c), n(a)], GR); });
    const k = Math.abs(Math.cos((a + c) / 2)) > Math.abs(Math.sin((a + c) / 2)), g = (a + c) / 2, n = k ? [Math.sign(Math.cos(g)), 0, 0] : [0, Math.sign(Math.sin(g)), 0], lo = h => { const q = at(h); return Math.hypot(q[0], q[1]) < 58.5 ? q : null; }, p = lo(a), q = lo(c);
    if (p && q) b.quad(p, q, [q[0], q[1], 103.2], [p[0], p[1], 103.2], [n, n, n, n], GR); else if (p || q) { const t = Math.acos(S / 58.5), m = Math.floor((g + H / 2) / H) * H, e = g > m ? m + t : m - t, E = [58.5 * Math.cos(e), 58.5 * Math.sin(e)]; const X = p || [...E, 85.9], Y = q || [...E, 85.9]; b.quad(X, Y, [Y[0], Y[1], 103.2], [X[0], X[1], 103.2], [n, n, n, n], GR); }
  }
  b.at(ST).in(m => { m.slab(circ(7.5, 36), 43, 44.04, mat('#6b6b6a', .2, .6), { nobot: 1 }); m.slab(circ(7, 36), 43.5, 45, GR, { b: .35, nobot: 1, holes: [{ p: circ(2.9, 6), d: 4, w: GR, f: mat('#5b5b5a', .2, .6) }] }); }, move(92.45, -12.4, 0));
  /* short motor flange, pockets for its screws, then the same housing as on the P5CG32 */
  b.at(AT); loft(b, [sq(44, 38.3, 103.2), sq(44.28, 38, 111.3)], RD, 1); sewBolts(b, 50, 111.3, 0); b.at(AT).in(m => m.patch(sec(0, 44.29, 44.28, 26.62, 42.78, 28.96, 35.04, 29.36).map(p => [p[0], p[1]]), -111.3, RD), rot(0, 2 * H));
  loft(b, [sec(111.3, 44.29, 44.28, 26.62, 42.78, 28.96, 35.04, 29.36), sec(116, 44.44, 44.39, 26.6, 42.88, 28.96, 35.04, 29.36), sec(120, 44.73, 44.5, 26.53, 42.97, 28.95, 35.04, 29.36), sec(131.8, 45.74, 44.95, 26.1, 43.2, 28.94, 35.04, 29.36)], RD);
  loft(b, [sec(131.8, 45.74, 44.95, 26.1, 43.2, 28.94, 35.04, 29.36), sec(133.4, 45.87, 44.9, 28.6, 43.15, 31.2, 35.1, 31.6), sec(136.2, 46.04, 44.9, 29.34, 43.1, 31.93, 35.18, 32.35)], RD);
  loft(b, [sec(136.2, 46.04, 44.9, 29.34, 43.1, 31.93, 35.18, 32.35), sec(195.7, 46.15, 44.92, 29.42, 43.17, 31.94, 35.2, 32.36)], RD); sewCM63(b, 195.7);
  /* ratio: motor turns for one turn of the output flange (part 'shaft') */
  return { ratio: 28, parts: [{ mesh: b }, { mesh: s, id: 'shaft', base: AT }], r: 178, mid: [163, 10, 0], view: [.7, .35], tags: [[[0, 14, 14], 'shaft'], [[21, 35, 22], 'flange'], [[62, 35, 0], 'gear'], [[266, 48, 0], 'motor'], [[260, 90, 16], 'plug']] };
}
window.STModel.MODELS.sew_p5cg22 = sewP5CG22;
})();
