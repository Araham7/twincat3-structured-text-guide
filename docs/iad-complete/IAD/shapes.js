/* IAD: shapes that several assemblies use. Load it after config.js. */
(() => {
'use strict';
const { Mesh, H, PI, TAU, circ, inset, mat, move, on, rot, rr, sheet } = window.STModel.kit;
const IAD = window.STModel.IAD, { M, CONFIG } = IAD;
const Y = rot(0, -H), X = rot(1, H), AX = { x: X, y: Y, z: rot(2, 0) };   // the tools work along z; Y and X turn them
/* box with rounded edges like in the page: size, material, middle, then more turns */
const box = (m, w, h, d, k, x = 0, y = 0, z = 0, ...t) => m.in(g => { const s = Math.min(w, h, d), r = s >= 8 && Math.max(w, h, d) >= 90 ? Math.min(4, s * .16) : 0; if (r) g.slab(rr(w, h, r, 2), -d / 2, d / 2, k, { b: r, b0: r }); else g.slab(rr(w, h, 0), -d / 2, d / 2, k); }, move(x, y, z), ...t);
const segs = r => r < 12 ? 12 : r < 30 ? 20 : r < 70 ? 32 : 44;
/* cylinder around x, y or z */
const cyl = (m, r, h, k, x = 0, y = 0, z = 0, axis = 'y', seg = segs(r)) => m.in(g => g.turn([[0, -h / 2], [r, -h / 2], [r, h / 2], [0, h / 2]], k, seg), move(x, y, z), AX[axis], rot(2, seg === 6 ? H : 0));
/* tube-shaped ring */
const ring = (m, ri, ro, h, k, x = 0, y = 0, z = 0, axis = 'y', seg = segs(ro)) => m.in(g => g.turn([[ri, -h / 2], [ro, -h / 2], [ro, h / 2], [ri, h / 2], [ri, -h / 2]], k, seg), move(x, y, z), AX[axis]);
/* socket head screws, heads along +y */
const screws = (m, P, d, ...t) => P.forEach(p => m.in(g => { g.turn([[d * .75, 0], [d * .75, d], [0, d]], M.steel, 12); g.slab(circ(d * .38, 6), d, d * 1.125 + .01, M.black, { nobot: 1 }); }, move(...p), ...t, Y));
const ringPts = (n, r, y, a0 = 0) => circ(r, n, 0, 0, a0).map(([x, z]) => [x, y, z]);
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
/* plate with rounded edges and holes that are open on both sides */
const plate = (m, P, z0, z1, k, b = 0, holes = []) => { const f = Q => Q.map(([x, y]) => [x, -y]).reverse(), o = (L, d) => L.map(p => ({ p, d, w: k, f: null })); m.slab(P, z0, z1, k, { b, b0: b, nobot: 1, holes: o(holes, z1 - z0) }); return m.in(g => g.slab(f(b ? inset(P, b) : P), -z0 - .02, -z0, k, { nobot: 1, holes: o(holes.map(f), .02) }), rot(0, PI)); };
/* plate lying flat: outline and holes in [x, z], from y0 to y1 */
const flat = (m, P, y0, y1, k, b = 0, holes = []) => { const f = Q => { const o = Q.map(([x, z]) => [x, -z]); return area(o) < 0 ? o.reverse() : o; }; return m.in(g => plate(g, f(P), y0, y1, k, b, holes.map(f)), Y); };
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
/* rope sheave: the wheel turns around z */
function wheel(m, R, w) {
  const rr0 = 3.4, Ro = R + 10, h = w / 2, p = [[R - 12, -h], [Ro, -h], [Ro, -h + 2.5]]; for (let t = -75; t <= 75; t += 25) p.push([R - rr0 * Math.cos(t * PI / 180) + .2, rr0 * Math.sin(t * PI / 180) * 1.05]); p.push([Ro, h - 2.5], [Ro, h], [R - 12, h], [R - 12, -h]);
  m.turn(p, M.sheave, 44); sheet(m, circ(R - 10, 44), -3.5, 3.5, M.sheave, [circ(10.2, 20), ...Array.from({ length: 6 }, (_, i) => circ(R * .17, 14, Math.cos(i / 6 * TAU) * R * .56, Math.sin(i / 6 * TAU) * R * .56))]);
  ring(m, 10.2, R * .26, w + 4, M.alu, 0, 0, 0, 'z', 20); ring(m, 10.2, R * .2, w + 6, M.black, 0, 0, 0, 'z', 20);
}
/* its fixed part: axle, nuts, and the yellow keeper over the rope from angle a0 to a1; t = thickness of a cheek */
function keeper(m, R, w, a0, a1, t = 5) {
  cyl(m, 12.4, w + 56, M.steel, 0, 0, 0, 'z', 16); [1, -1].forEach(s => cyl(m, 18, 9, M.steel, 0, 0, s * (w / 2 + 25), 'z', 6));
  const r = R + 24, q = R + 15.7, A = (n, f) => Array.from({ length: n + 1 }, (_, i) => f((a0 + (a1 - a0) * i / n) * PI / 180)); [1, -1].forEach(s => m.in(g => g.slab([[0, 0], ...A(16, a => [r * Math.cos(a), r * Math.sin(a)])], -t / 2, t / 2, M.guard), move(0, 0, s * (w / 2 + 8))));
  m.tube(A(5, a => [q * Math.cos(a), q * Math.sin(a), 0]), 3.5, M.guard, 8); [a0 + 8, (a0 + a1) / 2, a1 - 8].forEach(g => cyl(m, 5, w + 16, M.black, Math.cos(g * PI / 180) * q, Math.sin(g * PI / 180) * q, 0, 'z', 10));
}
/* roller-lever limit switch: lever along +y, roller around z; rear = lamp on the rear end */
function limitSwitch(m, rear) {
  box(m, 30, 52, 32, M.yellow); box(m, 30, 12, 33, M.black, 0, 30, 0); box(m, 5, 44, 9, M.steel, 0, 56, 0, rot(2, .12)); cyl(m, 8, 9, M.black, -2, 78, 0, 'z', 14); cyl(m, 6, 14, M.black, 0, -32, 0, 'y', 10);
  m.in(g => g.turn([[4.5, 0], [3.2, 3.2], [0, 4.5]], M.led, 12), ...(rear ? [move(10, -26, 10), rot(0, H)] : [move(0, 14, 16)]));
}
/* control points for m.tube: extra points where a long stretch follows a short one, so that the curve stays quiet */
function calm(P) {
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), o = [P[0]], g = j => P[Math.max(0, Math.min(P.length - 1, j))];
  const cur = (i, t) => { const p = [g(i - 1), g(i), g(i + 1), g(i + 2)], s = [0, 1, 2].map(j => Math.sqrt(d(p[j], p[j + 1])) || 1); return [0, 1, 2].map(q => { const [a, b, c, e] = p.map(v => v[q]), m1 = i ? ((b - a) / s[0] - (c - a) / (s[0] + s[1]) + (c - b) / s[1]) * s[1] : c - b, m2 = i + 2 < P.length ? ((c - b) / s[1] - (e - b) / (s[1] + s[2]) + (e - c) / s[2]) * s[1] : c - b; return b + m1 * t + (3 * (c - b) - 2 * m1 - m2) * t * t + (m1 + m2 - 2 * (c - b)) * t * t * t; }); };
  for (let i = 0; i + 1 < P.length; i++) { const L = d(P[i], P[i + 1]), a = i ? d(P[i - 1], P[i]) : L, b = i + 2 < P.length ? d(P[i + 1], P[i + 2]) : L; if (L > 2.2 * a) o.push(cur(i, Math.min(.4, 1.3 * a / L))); if (L > 2.2 * b) o.push(cur(i, 1 - Math.min(.4, 1.3 * b / L))); o.push(P[i + 1]); }
  return o;
}
/* give every part of an assembly its place in the machine */
const put = (parts, link) => parts.map(p => { const l = p.link || link; return { ...p, link: l, base: on(IAD.PLACE[l], ...(p.base ? [p.base] : [])) }; });
/* round bar between two points, for the straight pieces of the rope */
const line = (m, a, b, r, k, seg = 8) => m.tube([a, b], r, k, seg);
/* for the pages that show one kind of part alone: groups [start of the id, middle], set side by side */
IAD.side = (parts, groups, step) => parts.flatMap(p => { const i = groups.findIndex(g => p.id.startsWith(g[0])); if (i < 0) return []; const c = groups[i][1]; return [{ ...p, base: on(move((i - (groups.length - 1) / 2) * step - c[0], -c[1], -c[2]), p.base) }]; });
/* real product from ../IAD-Parts-To-Buy or another folder, as parts of a link; its axis z becomes y with K.Y in t */
IAD.real = (name, id, link, ...t) => window.STModel.MODELS[name]().parts.filter(p => !p.thin).map((p, i) => ({ mesh: p.mesh, id: id + (i ? '_' + (p.id || i) : ''), link, base: on(...t, ...(p.base ? [p.base] : [])) }));
/* limit switch CNTD CLS-191 with a 40 mm arm, its roller where the roller of the old drawing was: x = -2, y = 78, z = 0 */
IAD.cls = (id, link, ...t) => window.STModel.kit.cls191(40).filter(p => !p.thin).map((p, i) => ({ mesh: p.mesh, id: id + (i ? '_' + p.id : ''), link, base: on(...t, move(-2, 78 - 110.5, -43.2), ...(p.base ? [p.base] : [])) }));
/* the same switch ready to use: a = angle of its arm, gland M20 in the opening, two screws M5 through the housing into the plate behind it */
IAD.sw = (id, link, a, ...t) => { const kit = window.STModel.kit, at = p => ({ link, base: on(...t, move(-2, 78 - 110.5, -43.2), ...(p.base ? [p.base] : [])) }); return [...kit.cls191(40, a).filter(p => !p.thin && p.id !== 'ring').map((p, i) => ({ mesh: p.mesh, id: id + (i ? '_' + p.id : ''), ...at(p) })), ...kit.gland.gland().map(p => ({ mesh: p.mesh, id: id + '_' + p.id, ...at(p) })), { ...part(id + '_screws', m => [-10.5, 10.5].forEach(x => { cyl(m, 2.4, 34, M.steel, x, 53, 10.4, 'z', 12); screws(m, [[x, 53, 26.5]], 5, rot(0, H)); })), ...at({}) }]; };
/* cable gland in a wall: axis +y = outside, y = 0 the outside of the wall, w = its thickness, r = radius of the cable */
const gland = (m, r, w, ...t) => m.in(g => { const R = r * 1.45 + 4.2, q = r + .25; g.in(k => { k.slab(circ(R * 1.1, 6), 0, 5, M.black, { b: .6, b0: .2 }); k.turn([[R * .86, 5], [R * .86, 7], [R, 7.4], [R, 14], [R * .8, 18.5], [q + 1.2, 21], [q, 21], [q, 17]], M.black, 28); k.slab(circ(R * 1.1, 6), -w - 4.5, -w, M.black, { b: .4, b0: .4 }); k.turn([[R * .8, -w - 9], [R * .8, -w - 4]], M.black, 24); k.turn([[q, -w - 9], [R * .8, -w - 9]].reverse(), M.black, 24); }, Y); }, ...t);
/* cable or hose along the points P, both ends closed */
const skin = (m, P, r, k, seg = 12) => { window.STModel.kit.bk.skin(m, P, r, k, seg); const n = P.length; [[P[0], P[1]], [P[n - 1], P[n - 2]]].forEach(([a, b]) => { const d = a.map((v, i) => v - b[i]), l = Math.hypot(...d) || 1, z = d.map(v => v / l), u = Math.abs(z[1]) < .9 ? [0, 1, 0] : [1, 0, 0], x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]], q = Math.hypot(...x), X = x.map(v => v / q), W = [z[1] * X[2] - z[2] * X[1], z[2] * X[0] - z[0] * X[2], z[0] * X[1] - z[1] * X[0]]; m.in(g => g.patch(circ(r, seg), 0, k), new Float32Array([...X, 0, ...W, 0, ...z, 0, ...a, 1])); }); };
/* push-in fitting for the 8 mm hose, axis +z, z = 0 on the face it is screwed into; the hose goes in from z = 22 */
const pushIn = (m, ...t) => m.in(g => { g.slab(circ(8.2, 6), 0, 6, M.steel, { b: .6 }); g.turn([[7.2, 6], [7.2, 18], [6.6, 18.6], [0, 18.6]], M.black, 28); g.turn([[5.8, 18.6], [5.8, 20], [6.9, 20.4], [6.9, 22], [4.1, 22], [4.1, 18.7]], M.festo, 28); }, ...t);
/* clip with one screw that holds a line of radius r: origin = middle of the line, the line runs along y, the wall is at z = -h */
const clip = (m, r, h, ...t) => m.in(g => { ring(g, r, r + 1.8, 10, M.black, 0, 0, 0, 'y', 20); const l = h - r; if (l > .5) box(g, 2 * r, 10, l + .6, M.black, 0, 0, -r - l / 2); box(g, r + 12, 10, 2.4, M.black, r / 2 + 6, 0, 1.2 - h); screws(g, [[r + 7, 0, 2.4 - h]], 3, rot(0, H)); }, ...t);
/* one mesh as a part */
const part = (id, f, base, link) => { const mesh = new Mesh(); f(mesh); return { mesh, id, ...(base ? { base } : {}), ...(link ? { link } : {}) }; };
/* code of a wire: a white sleeve with its number, readable from three sides. P = line, [a, b] = part of the line (mm from the start) where the best place is looked for: straight and not pointing at the viewer */
const WHITE = mat('#f4f4ee', 0, .5);
const mark = (m, P, r, t, a, b) => {
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(...P[i].map((v, k) => v - P[i - 1][k]))); const T = S[S.length - 1], n3 = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, at = s => { let i = 1; while (i < P.length - 1 && S[i] < s) i++; const f = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); return P[i - 1].map((v, k) => v + (P[i][k] - v) * f); };
  const R = r + Math.min(.6, r * .3), h = Math.min(R * 1.1, 5), l = t.length * h * .62 + h * .8; b = Math.min(b, T - l / 2 - 1); a = Math.max(a, l / 2 + 1); if (b < a) { if (T < l + 4) return; a = b = T / 2; }
  let best = 1e9, q = a; for (let s = a; s <= b; s += Math.max(1.5, (b - a) / 60)) { const u = n3(at(s).map((v, k) => v - at(s - l / 2)[k])), w = n3(at(s + l / 2).map((v, k) => v - at(s)[k])), bend = 1 - (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]), c = bend * 60 + Math.max(0, Math.abs(w[2]) - .6) * 6 + (s - a) / (b - a + 1) * .4; if (c < best) { best = c; q = s; } }
  const A = at(q - l / 2), B = at(q + l / 2), c = at(q); let x = n3(B.map((v, k) => v - A[k])); if (x[0] < -.3 || (Math.abs(x[0]) <= .3 && x[1] < 0)) x = x.map(v => -v); const e = Math.abs(x[2]) > .85 ? [0, 1, 0] : [0, 0, 1], d = e[0] * x[0] + e[1] * x[1] + e[2] * x[2], z = n3(e.map((v, k) => v - x[k] * d)), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  m.in(g => { g.in(k => k.turn([[r * .97, -l / 2], [R, -l / 2], [R, l / 2], [r * .97, l / 2], [r * .97, -l / 2]], WHITE, r < 2.5 ? 10 : 18), rot(2, -PI / 2), rot(0, -PI / 2)); for (const o of [0, 2.1, -2.1]) g.in(k => k.text(t, 0, 0, R + .04, h, '#14171a'), rot(0, o)); }, [...x, 0, ...y, 0, ...z, 0, ...c, 1]);
};
/* a long cable carries its code again and again */
const marks = (m, P, r, t, step = 600) => { let T = 0; for (let i = 1; i < P.length; i++) T += Math.hypot(...P[i].map((v, k) => v - P[i - 1][k])); const n = Math.max(1, Math.round((T - 240) / step)); for (let i = 0; i <= n; i++) { const s = 90 + (T - 180) * i / n; mark(m, P, r, t, s - 45, s + 45); } };
IAD.codeOf = c => { const L = IAD.WIRES.filter(w => w[5] === c).map(w => w[0]).sort(); return !L.length ? { a1: 'A1', a2: 'A2', supply: 'A0' }[c] || '' : L.length < 3 ? L.join('/') : L[0] + '\u2013' + L[L.length - 1]; };
IAD.K = { mark, marks, Y, X, box, cyl, ring, screws, ringPts, plate, flat, pulley, phase, belt, wheel, keeper, limitSwitch, gland, skin, pushIn, clip, calm, line, part }; IAD.put = put;
})();
