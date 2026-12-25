/* Tools for the parts that the IAD still needs. Load it after viewer.js and before the other files of this folder. Own models, written in code after public data sheets. No CAD file and no logo of a maker. Units mm, Y up, front to +Z. MIT License. */
(() => {
'use strict';
const kit = window.STModel.kit, { Mesh, mat, move, on, pt, ID, circ, rr, rot, H, PI, HOLE, TAU, sheet } = kit;
const C = { steel: mat('#cfd3d6', 1, .24), dark: mat('#5d6266', .9, .4), zinc: mat('#c2c8cb', .9, .32), seal: mat('#1b1c1e', 0, .62), rub: mat('#17181a', 0, .8), iron: mat('#5a6167', .3, .55), grey: mat('#d3d5d2', 0, .5), lgrey: mat('#c4c8ca', 0, .5), mid: mat('#8b9196', 0, .5), blk: mat('#202225', 0, .5), yel: mat('#f0c400', 0, .42), red: mat('#c81f17', 0, .36), green: mat('#2b8a4b', 0, .45), blue: mat('#2566ad', 0, .42), alu: mat('#cdd1d4', .9, .36), brass: mat('#cfa85a', 1, .28), glass: mat('#b9cdd6', 0, .12), paint: mat('#d5d6d0', .05, .5), ivory: mat('#e9e8e1', 0, .5) };
const mesh = f => { const m = new Mesh(); f(m); return m; };
/* model with its own middle and size, worked out from the corners */
const box3 = parts => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const q of parts) { const w = q.mesh.v, m = q.base || ID(); for (let i = 0; i < w.length; i += 11) { const p = pt(m, [w[i], w[i + 1], w[i + 2]]); for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], p[k]); b[k] = Math.max(b[k], p[k]); } } } return [a, b]; };
const model = (name, make, view = [-.6, .32]) => { window.STModel.MODELS[name] = () => { const parts = make(), [a, b] = box3(parts); return { parts, view, mid: a.map((x, i) => (x + b[i]) / 2), r: Math.hypot(...a.map((x, i) => b[i] - x)) / 2 * (b[1] - a[1] > 2.2 * Math.max(b[0] - a[0], b[2] - a[2]) ? 1.12 : .9) }; }; };
const ball = (m, r, k, x, y, z) => m.in(g => g.turn(Array.from({ length: 9 }, (_, i) => [r * Math.sin(i / 8 * PI), -r * Math.cos(i / 8 * PI)]), k, 16), move(x, y, z));
const ringP = (n, r, a0 = 0) => circ(r, n, 0, 0, a0);
/* thread hole, look from the front (+Z) */
const hole = (m, x, y, z, r, k = C.dark) => { m.in(g => g.turn([[r * 1.25, 0], [r * 1.25, .15], [r, .15]], k, 24), move(x, y, z)); m.patch(circ(r, 20, x, y), z + .1, HOLE); };
/* screw terminal: funnel for the wire below, screw above */
const term = (m, x, y, z, w, k) => { m.box(x, y, z, w, w * 1.05, 1, k, .2); m.in(g => g.turn([[w * .36, 0], [w * .36, .5], [0, .5]], C.zinc, 20), move(x, y, z + .5)); m.box(x, y, z + 1.05, w * .56, w * .1, .1, HOLE); };
/* dial of a pressure gauge, looking to +Z: radius, end of the scale, step of the numbers, pressure shown (bar) */
const dial = (m, r, max, step, v, note = '') => {
  const a = x => (135 - x / max * 270) * PI / 180, at = (x, q) => [-Math.sin(a(x)) * q, Math.cos(a(x)) * q];
  m.patch(circ(r, 56), 0, C.ivory); for (let x = 0; x <= max; x++) { const big = x % step === 0, l = r * (big ? .15 : .09), [px, py] = at(x, r * .95 - l / 2); m.in(g => g.box(0, 0, .1, r * (big ? .035 : .02), l, .1, C.blk), move(px, py, 0), rot(2, a(x))); if (big) { const [tx, ty] = at(x, r * .655); m.text(String(x), tx, ty, .18, r * .15, '#16191c'); } }
  m.text('bar', 0, -r * .4, .18, r * .17, '#16191c'); if (note) m.text(note, 0, -r * .74, .18, r * .1, '#16191c');
  m.in(g => { g.slab([[-r * .035, -r * .2], [r * .035, -r * .2], [r * .012, r * .82], [-r * .012, r * .82]], .3, .6, C.red); }, rot(2, a(v))); m.rod(r * .09, .2, 1, C.blk, 24);
};
/* words around a cylinder of radius r that stands along z, at the height z, read from the side of -y */
const around = (m, s, r, z, h, k = '#16191c') => m.in(g => g.text(s, 0, 0, r * 1.014 + .1, h, k, { round: r }), move(0, 0, z), rot(0, H));
/* cover with slanted slats for a square opening, front to +Z, Z = 0 is the wall: outside size a, depth d, name on the lower edge, word on the upper edge */
const louvre = (m, a, d, name, word) => {
  const i = a - 44, sq = q => [[-q / 2, -q / 2], [q / 2, -q / 2], [q / 2, q / 2], [-q / 2, q / 2]];
  sheet(m, kit.rr(a, a, 10, 5), 0, d - 3, C.lgrey, [sq(i)]); m.slab(kit.rr(a - 5, a - 5, 9, 5), d - 3, d, C.lgrey, { b: 2, nobot: 1, holes: [{ p: sq(i), d: 3, w: C.lgrey, f: null }] });
  m.box(0, 0, 3, i, i, 4, C.ivory); const n = 13, p = i / n; for (let k = 0; k < n; k++) m.in(g => g.box(0, 0, 0, i, 2.4, d - 6, C.lgrey, .6), move(0, -i / 2 + p * (k + .5), d - 11), rot(0, .55)); for (const x of [-i / 6, i / 6]) m.box(x, 0, d - 13, 3, i, 12, C.lgrey, .5);
  m.text(name, 0, -a / 2 + 12, d + .1, 7, '#16191c'); m.text(word, 0, a / 2 - 12, d + .1, 7, '#16191c');
};
/* DIN rail foot at the back */
const foot = (m, w, y = 0) => { m.box(0, y + 19, -.2, w * .9, 5, 1, C.blk); m.box(0, y - 20, -.2, w * .9, 5, 1, C.blk); };
/* ---------- belts and pulleys ---------- */
const M = { alu: C.alu, steel: C.steel, black: C.blk, rubber: C.rub };
const Y = rot(0, -H), X = rot(1, H), AX = { x: X, y: Y, z: rot(2, 0) };   // the tools work along z; Y and X turn them
const segs = r => r < 12 ? 12 : r < 30 ? 20 : r < 70 ? 32 : 44;
const cyl = (m, r, h, k, x = 0, y = 0, z = 0, axis = 'y', seg = segs(r)) => m.in(g => g.turn([[0, -h / 2], [r, -h / 2], [r, h / 2], [0, h / 2]], k, seg), move(x, y, z), AX[axis], rot(2, seg === 6 ? H : 0));
const ring = (m, ri, ro, h, k, x = 0, y = 0, z = 0, axis = 'y', seg = segs(ro)) => m.in(g => g.turn([[ri, -h / 2], [ro, -h / 2], [ro, h / 2], [ri, h / 2], [ri, -h / 2]], k, seg), move(x, y, z), AX[axis]);
/* toothed pulley around y, its own origin is the middle. bore = radius of a hollow shaft; without it the bore is small and has a key way. pitch 8 or 5 mm */
function pulley(m, n, w, k, flanged, bore, pitch = 8, hubH = 16) {
  const q = pitch / 8, rp = n * pitch / TAU, ro = rp - .69 * q, da = TAU / n, P = [], rb = bore || Math.max(6, rp * .2), kw = rb * .5, ak = Math.asin(kw / 2 / rb), h = [], hub = Math.max(rb + 8, bore ? 0 : rp * .45), pt = (r, a) => P.push([r * Math.cos(a), r * Math.sin(a)]);
  for (let i = 0; i < n; i++) { pt(ro, i * da); pt(ro, (i + .36) * da); for (let j = 1; j < 6; j++) { const t = j / 6; pt(ro - 3.4 * q * Math.sqrt(1 - (2 * t - 1) ** 2), (i + .36 + .64 * t) * da); } }
  if (bore) h.push(...circ(rb, 40)); else { for (let i = 0; i <= 20; i++) { const a = ak + i / 20 * (TAU - 2 * ak); h.push([rb * Math.cos(a), rb * Math.sin(a)]); } h.push([rb + kw * .6, -kw / 2], [rb + kw * .6, kw / 2]); }
  m.in(g => sheet(g, P, -w / 2, w / 2, k, [h]), Y);
  if (hubH) { const s = Math.sign(hubH), l = Math.abs(hubH); ring(m, rb, hub, l, k, 0, s * (w + l) / 2, 0); [0, H].forEach(a => m.in(g => cyl(g, 3, 4, M.black, 0, 0, 0, 'x', 8), rot(1, a), move(hub - 1.8, s * (w + l) / 2, 0))); }
  if (flanged) [1, -1].forEach(s => ring(m, Math.max(rp * .55, rb + .5), rp + 5 * q, 2 * q, M.steel, 0, s * (w / 2 + q), 0));
}
/* angle that brings the gaps of a pulley to the teeth of its belt: which = 2 for the pulley at the origin of the drive's far end, 1 for the driver */
function phase(which, r1, r2, d, pitch = 8) {
  const g = Math.acos((r1 - r2) / d), L = Math.sqrt(d * d - (r1 - r2) ** 2), l1 = 2 * (PI - g) * r1, l2 = 2 * g * r2, tot = l1 + l2 + 2 * L, p = tot / Math.round(tot / pitch);
  if (which === 2) return -g + .5 * p / r2 - .68 * pitch / r2; const k = Math.ceil((l2 + L) / p); return g + ((k + .5) * p - l2 - L) / r1 - .68 * pitch / r1;
}
/* toothed belt around two pulleys: r1 at the origin, r2 at [d, 0]; out = thickness outside, dep = height of a tooth */
function belt(m, r1, r2, d, w, pitch = 8, out = 3.6, dep = 3) {
  const g = Math.acos((r1 - r2) / d), L = Math.sqrt(d * d - (r1 - r2) ** 2), l1 = 2 * (PI - g) * r1, l2 = 2 * g * r2, tot = l1 + l2 + 2 * L, nT = Math.round(tot / pitch), per = 8, O = [], I = [];
  const c = Math.cos(g), s = Math.sin(g), at = q => { if (q < l2) { const a = -g + q / r2; return [d + r2 * Math.cos(a), r2 * Math.sin(a), Math.cos(a), Math.sin(a)]; } q -= l2; if (q < L) { const t = q / L; return [d + r2 * c - t * (d + (r2 - r1) * c), r2 * s + t * (r1 - r2) * s, c, s]; } q -= L; if (q < l1) { const a = g + q / r1; return [r1 * Math.cos(a), r1 * Math.sin(a), Math.cos(a), Math.sin(a)]; } const t = (q - l1) / L; return [r1 * c + t * (d + (r2 - r1) * c), -r1 * s - t * (r2 - r1) * s, c, -s]; };
  for (let i = 0; i < nT * per; i++) { const [x, y, u, v] = at(i * tot / nT / per), ph = i % per / per, t = .4 + (ph > .22 && ph < .78 ? dep * Math.sqrt(1 - ((ph - .5) / .28) ** 2) : 0); O.push([x + u * out, y + v * out]); I.push([x - u * t, y - v * t]); }
  const k = M.rubber, a = -w / 2, b = w / 2; m.in(q => { q.wall(O, a, O, b, k); q.wall(I, a, I, b, k); q.wall(O, b, I, b, k, 1e4); q.wall(O, a, I, a, k, -1e4); }, Y);
}
/* distance of the shafts for a belt of length L */
const centre = (L, r1, r2) => { let c = (L - PI * (r1 + r2)) / 2; for (let i = 0; i < 8; i++) c = (L - PI * (r1 + r2) - (r2 - r1) ** 2 / c) / 2; return c; };
/* belt drive: teeth n1 and n2, length and width of the belt, radius of the two bores, pitch 8 or 5. Shaft 1 is the origin, shaft 2 at +X */
const drive = (n1, n2, L, w, b1, b2, p, name) => { const r1 = n1 * p / 2 / PI, r2 = n2 * p / 2 / PI, d = centre(L, r1, r2), t = p === 8, W = w + (t ? 8 : 4), h = t ? 16 : 7; const c = (r1 - r2) / d, s = Math.sqrt(1 - c * c), q = (r1 + r2) / 2 + (t ? 3.6 : 1.7) + .2, on1 = r1 - b1 > 20, flat = (g, x, r, txt, h, y = W / 2 + .1) => g.in(k => k.text(txt, x, -r, y, h, '#e9ecee'), rot(0, -H));
  /* names: on the belt, and number of teeth on the pulleys */
  const marks = mesh(m => { m.in(g => g.text(name, 0, 0, 0, Math.min(9, w * .4), '#dfe3e6'), move(d / 2 + c * q, 0, s * q), rot(1, Math.atan2(c, s))); const hub = b2 + 8 > r2 * .45 ? b2 + 8 : r2 * .45; flat(m, d, (Math.min(hub, r2 * .8) + r2) / 2 - 1, n2 + ' T', t ? 9 : 6); if (on1) m.in(g => g.text(n1 + ' T', 0, -(b1 + 8 + r1 + 5) / 2, W / 2 + 2.1, Math.min(6, (r1 - b1 - 3) * .5), '#16191c'), rot(0, -H)); });
  return [{ id: 'marks', mesh: marks }, { id: 'belt', mesh: mesh(m => belt(m, r1, r2, d, w, p, ...(t ? [] : [1.7, 1.9]))) }, { id: 'driver', mesh: mesh(m => pulley(m, n1, W, C.alu, true, b1, p, h)), base: rot(1, phase(1, r1, r2, d, p)) }, { id: 'driven', mesh: mesh(m => pulley(m, n2, W, C.dark, false, b2, p, h)), base: on(move(d, 0, 0), rot(1, phase(2, r1, r2, d, p))) }]; };
/* ---------- bearings: bore, outside, width; number of balls drawn by eye ---------- */
const radial = (d, D, B, s) => mesh(m => { const r = d / 2, R = D / 2, t = (R - r) * .27, h = B / 2; m.turn([[R - t, -h], [R - 1, -h], [R, -h + 1], [R, h - 1], [R - 1, h], [R - t, h], [R - t, -h]], C.steel, 72); m.turn([[r, -h + 1], [r + 1, -h], [r + t, -h], [r + t, h], [r + 1, h], [r, h - 1], [r, -h + 1]], C.steel, 72); [1, -1].forEach(q => m.in(g => g.turn([[R - t, h - .9], [(R + r) / 2, h - .6], [r + t, h - .9]], C.seal, 72), rot(0, q > 0 ? 0 : PI))); m.text(s, 0, (R + r) / 2, h - .3, (R - r) * .2, '#c9cdd0'); });
const thrust = (d, D, T, n, s) => mesh(m => { around(m, s, D / 2, T * .15, 3); const r = d / 2, R = D / 2, w = T * .3, b = (R - r) * .3, c = (R + r) / 2; m.turn([[r, 0], [R, 0], [R, w], [r, w], [r, 0]], C.steel, 72); m.turn([[r + .5, T - w], [R - .4, T - w], [R - .4, T], [r + .5, T], [r + .5, T - w]], C.steel, 72); m.turn([[c - b * 1.25, T / 2 - .8], [c + b * 1.25, T / 2 - .8], [c + b * 1.25, T / 2 + .8], [c - b * 1.25, T / 2 + .8], [c - b * 1.25, T / 2 - .8]], C.dark, 60); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; ball(m, Math.min(b, T / 2 - w * .8), C.steel, c * Math.cos(a), c * Math.sin(a), T / 2); } });
window.STModel.shop = { C, mesh, model, ball, ringP, hole, term, foot, dial, around, louvre, box3, drive, radial, thrust };
})();
