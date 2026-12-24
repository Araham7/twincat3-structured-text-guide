/* SEW-EURODRIVE P5CG32 planetary gear unit with servo motor CM3C63S. Simplified model, written in code. The sizes were measured on the CAD file that SEW-EURODRIVE offers for download; that file and the logo of the maker are not included. Load it after viewer.js and p5cg42-cm3c71s.js. MIT License. */
(() => {
'use strict';
const { H, Mesh, PI, circ, mat, move, on, rot, rr, loft, sewPlug } = window.STModel.kit;
const RD = mat('#cc0605', 0, .42), GR = mat('#a1a1a0', .35, .5), BK = mat('#2a292a', .2, .45), LT = mat('#a9a9a9', .9, .33);
const ST = rot(0, -H), FL = rot(0, PI), AT = (x, ...q) => on(ST, rot(1, H), rot(2, H), move(0, 0, x), ...q), pol = (r, g) => [r * Math.cos(g * PI / 180), r * Math.sin(g * PI / 180)], flat = P => P.map(p => [p[0], p[1]]);
const four = Q => [0, 1, 2, 3].flatMap(q => Q.map(([u, v, ...w]) => [[u, v], [-v, u], [-u, -v], [v, -u]][q].concat(w)));
/* square with corners on a circle: h = half width, c = where the corner starts, w = place on the axis */
const sq = (h, c, w) => four([0, 1, 2, 3, 4].map(i => { const a = Math.atan2(c, h), g = a + (H - 2 * a) * i / 4, r = Math.hypot(h, c); return [r * Math.cos(g), r * Math.sin(g), w]; }));
/* front of a gear unit. o: R, t = output flange, bore, deep, hr, hd, hc = its 7 holes, pr, pd = pin hole, lip, house, F = [radius, z0, z1, hole radius, hole circle], neck, seg */
function sewGear(b, s, o) {
  const hole = (r, g, d) => ({ p: circ(r, 24, ...pol(o.hc, -g)), d, w: LT, f: LT }), [R, z0, z1, r, c] = o.F, E = Array.from({ length: 8 }, (_, i) => ({ p: circ(r, 24, ...pol(c, i * 45)), d: z1 - z0, w: BK, f: null }));
  s.at(FL).slab(circ(o.R, 96), -o.t, 0, LT, { b: o.b, nobot: 1, holes: [{ p: circ(o.bore, 72), d: o.deep, w: LT, f: LT }, hole(o.pr, 90, o.pd), ...[0, 45, 135, 180, 225, 270, 315].map(g => hole(o.hr, g, o.hd))] }).at().turn(o.lip, LT, 96);
  b.at(AT(0)).turn(o.house, BK, 96).slab(circ(R, 112), z1 - 1, z1, BK, { b: .4, nobot: 1, holes: E.map(e => ({ ...e, d: 1 })) }).at(AT(0, FL)).slab(circ(R, 112), -z1 + .99, -z0, BK, { b: .4, nobot: 1, holes: E.map(e => ({ ...e, d: z1 - z0 - .99 })) }).at(AT(0)).turn(o.neck, BK, 96).turn(o.grey, GR, 96);
}
/* outline of the housing: E = half width, then the three points of a corner; the arc between two corners is the cable-side groove */
const sec = (x, E, ay, ax, by, bx, cy, cx) => four([...[0, 1, 2, 3].map(i => [E - (E - ay) * (i / 4) ** 2, ax * i / 4]), [ay, ax], [by, bx], ...Array.from({ length: 9 }, (_, i) => { const r = 1.0588 * (cy - cx), c = cx + r, g = -93.1 - i * 10.475; return [c + r * Math.cos(g * PI / 180), c + r * Math.sin(g * PI / 180)]; }), [bx, by], [ax, ay], ...[3, 2, 1].map(i => [ax * i / 4, E - (E - ay) * (i / 4) ** 2])]).map(p => [p[0], p[1], x]);
const A0 = [46.15, 44.92, 29.42, 43.17, 31.94, 35.2, 32.36];
/* motor CM3C63S from the end of its straight part (x = 0) to the rear */
function sewCM63(b, x0) {
  const D = (y, v) => 117.75 - (y * y + v * v) / 5000, Z = p => [p[0], p[1], D(p[0], p[1])], up = [0, 0, 1];
  b.at().in(m => {
    loft(m, [sec(0, ...A0), sec(5.4, 46.53, 45.28, 29.75, 43.48, 32.31, 35.56, 32.73), sec(15.4, 47.23, 45.93, 30.35, 44.08, 32.98, 36.22, 33.39), sec(31.65, 48.37, 46.98, 31.33, 45.03, 34.07, 37.3, 34.47), sec(41.4, 48.62, 47.2, 31.42, 45.17, 34.3, 37.55, 34.7), sec(52.4, 48.74, 47.33, 31.46, 45.22, 34.42, 37.66, 34.82), sec(76.4, 47.6, 46.28, 30.51, 44.28, 33.34, 36.58, 33.74), sec(100.8, 46.47, 45.22, 29.56, 43.34, 32.26, 35.5, 32.67), sec(0, 46, 44.8, 28.85, 42.76, 31.8, 35, 32.2).map(Z)], RD);
    /* end cap with a slightly round back, narrower than the housing */
    const ring = (x, Q, k = 1) => { const q = [...Q, ...Q.slice(0, 6).reverse().map(([u, v]) => [-u, v])]; return [...q, ...q.slice(1, 12).map(([u, v]) => [-u, -v])].map(([u, v]) => [u * k, v * k, x || 129.8 - (u * u + v * v) * k * k / 1630]); };
    const C0 = [[33.25, 0], [33.03, 16], [32.47, 29.99], [31.8, 42.76], [28.85, 44.8], [14.4, 45.7], [0, 46]], C1 = [[32.6, 0], [32.4, 16], [31.9, 29.9], [31.2, 42], [28.3, 44], [14.1, 44.95], [0, 45.25]];
    loft(m, [ring(117.2, C0), ring(0, C1)], RD); loft(m, [ring(0, C1), ring(0, C1, .75), ring(0, C1, .5), ring(0, C1, .25), ring(0, C1, .002)], RD);
    [1, -1].forEach(q => {
      const V = [-31.8, -28.85, -21.6, -14.4, 0, 14.4, 21.6, 28.85, 31.8], lim = v => Math.abs(v) > 28.85 ? 44.8 - (Math.abs(v) - 28.85) * .692 : 46 - 1.2 * (v / 28.85) ** 2, tri = (a, c, d, f) => m.tri(...(f ? [a, c, d] : [a, d, c]), up, up, up, RD);
      for (let j = 0; j < 8; j++) { const a = Z([q * 32, V[j]]), c = Z([q * lim(V[j]), V[j]]), d = Z([q * lim(V[j + 1]), V[j + 1]]), e = Z([q * 32, V[j + 1]]); tri(a, c, d, q > 0); tri(a, d, e, q > 0); }
      [1, -1].forEach(t => { const P = [[31.7, 31.8], [42.76, 31.8], [35.2, 32.2], [33.8, 32.6], [32.8, 33.5], [32.2, 35.2]].map(p => Z([q * p[0], t * p[1]])); for (let i = 1; i < 5; i++) tri(P[0], P[i], P[i + 1], q * t > 0); m.in(g => g.turn([[3.85, -.9], [3.85, 0], [3.4, 0], [3.3, .8], [2.8, 1.5], [1.85, 2], [0, 2]], RD, 28), move(q * 40.25, t * 17, 117.8)); });
    });
  }, AT(x0));
  const foot = []; [[26.5, -29.17, -90], [26.5, 29.17, 0], [3.7, 27.78, 90], [3.7, -27.78, 180]].forEach(([x, y, g]) => { for (let i = 0; i <= 5; i++) { const p = pol(2, g + i * 18); foot.push([x + p[0], y + p[1]]); } });
  b.at(ST).in(m => m.slab(foot, 43, 53.5, RD, { nobot: 1 }), move(x0, 0, 0)); b.in(m => sewPlug(m, RD), move(x0 + 15.02, -15.5, -14.4));
}
/* washers (w thick) and socket head screws of the motor flange */
const sewBolts = (b, c, x, w = 1.6) => b.at(AT(x)).in(m => [1, 3, 5, 7].forEach(g => m.in(k => { if (w) k.turn([[6, 0], [6, w], [5.1, w]], RD, 28); k.slab(circ(5.11, 28), w, w + 6, RD, { b: .6, nobot: 1, holes: [{ p: circ(4, 6), d: 3, w: RD, f: RD }] }); }, move(...pol(c, g * 45), 0))));
/* shaft axis = X, output flange at x = 0, all in mm */
function sewP5CG32() {
  const b = new Mesh(), s = new Mesh();
  sewGear(b, s, { R: 31.5, t: 5.8, b: .8, bore: 15.75, deep: 7.6, hc: 25, hr: 2.5, hd: 13, pr: 3, pd: 6, lip: [[31.5, 5.8], [31.9, 6.2], [34.73, 6.2], [35, 7]], house: [[35, 7], [43.94, 7], [44.44, 7.47], [44.93, 16.89], [45, 19.5], [45, 27.5], [44.8, 28.2], [44.8, 29.1], [46, 30]], F: [59, 30, 37, 2.75, 54.5], neck: [[49.1, 37], [48.44, 37.1], [47.3, 37.9], [47.3, 38.6], [47.5, 39.5], [47.5, 47.5], [47, 47.5], [47, 62.5]], grey: [[47, 62.5], [47.3, 62.5], [47.3, 101.35]] });
  /* adapter 97 mm and motor flange 93 mm */
  b.at(AT(0, FL)).patch(flat(sq(48.5, 30.9)), -101.35, GR).at(AT(0)); loft(b, [sq(48.5, 30.9, 101.35), sq(48.5, 38.62, 105.85)], GR); loft(b, [sq(48.5, 38.62, 105.85), sq(48.5, 38.62, 121.35)], GR); loft(b, [sq(48.5, 38.62, 121.35), sq(46.5, 41.01, 123.35)], GR); loft(b, [sq(46.5, 41.01, 123.35), sq(46.5, 41.01, 142.1)], RD, 1);
  sewBolts(b, 55, 142.1); b.at(AT(0)); loft(b, [sec(142.1, ...A0), sec(199.6, ...A0)], RD); sewCM63(b, 199.6);
  /* ratio: motor turns for one turn of the output flange (part 'shaft') */
  return { ratio: 100, parts: [{ mesh: b }, { mesh: s, id: 'shaft', base: AT(0) }], r: 180, mid: [165, 10, 0], view: [.7, .35], tags: [[[0, 20, 20], 'shaft'], [[33, 49, 28], 'flange'], [[80, 47, 0], 'gear'], [[270, 48, 0], 'motor'], [[264, 90, 16], 'plug']] };
}
Object.assign(window.STModel.kit, { sewGear, sewCM63, sewBolts, sewSec: sec, sewSq: sq });   // used by p5cg22-cm3c63s.js
window.STModel.MODELS.sew_p5cg32 = sewP5CG32;
})();
