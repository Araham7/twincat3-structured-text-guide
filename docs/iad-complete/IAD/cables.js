/* IAD: all cables and hoses, from the motors and sensors to the control cabinet. Origin = floor, middle of the column.
   Way: tool -> coiled along the mast -> hollow J3 shaft -> tray of arm 2 -> hollow J2 shaft -> tray of arm 1 -> hollow J1 shaft -> column -> floor protector -> plinth of the cabinet -> up into the cabinet. Where they end inside: cabinet.js.
   EtherCAT is one line: cabinet - ec0 - encoder J1 - ec1 - encoder J4 (winch) - ec2 - encoder J2 - ec3 - encoder J3 - ec4 - back to the cabinet.
   A joint only twists the bundle on its own axis, so nothing is pulled when the machine turns.
   Every cable has its own lane in the bundle (tables in lanes.js: T, B3, B2, J, F), lane = [across, up].
   The ways drawn here are the first draft. A program has then laid every cable so that no bend is tighter than the maker allows: these lines are in cable-lines.js. IAD.raw = true shows the draft. */
(() => {
'use strict';
const { PI, TAU, pt, on, move, rot } = window.STModel.kit;
const IAD = window.STModel.IAD, { CONFIG: C, D, M, K, PLACE } = IAD, { part, box } = K;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
/* group, color, radius */
const LIST = IAD.CABLES = {
  m1: ['harness', 'power', 7.6], m2: ['harness', 'power', 7.6], m3: ['harness', 'power', 7.6], m4: ['harness', 'power', 7.6],
  ec0: ['harness', 'enc', 3.2], ec1: ['harness', 'enc', 3.2], ec2: ['harness', 'enc', 3.2], ec3: ['harness', 'enc', 3.2], ec4: ['harness', 'enc', 3.2], ec5: ['harness', 'enc', 3.2], p5: ['harness', 'black', 2.6], p1: ['harness', 'black', 2.6], p2: ['harness', 'black', 2.6], p3: ['harness', 'black', 2.6], p4: ['harness', 'black', 2.6],
  ts: ['harness', 'sens', 2.6], tc: ['toolCable', 'graphite', 3.5], es: ['harness', 'red', 3.2], ft: ['ftCable', 'ft', 3], a1: ['airHoses', 'air', 4], a2: ['airHoses', 'air2', 4],
  l1a: ['limitWiring', 'lim', 3], l1b: ['limitWiring', 'lim', 3], l2a: ['limitWiring', 'lim', 3], l2b: ['limitWiring', 'lim', 3], l3: ['limitWiring', 'lim', 3], lt: ['limitWiring', 'lim', 3], lb: ['limitWiring', 'lim', 3], pe: ['harness', 'pe', 2.9]
};
const { SIX, NINE, A1, ALL, FL } = IAD.SETS = { SIX: ['lt', 'lb', 'ft', 'a1', 'a2', 'tc'], NINE: ['m3', 'l3', 'p3', 'ec3', 'ec4', 'lb', 'lt', 'ft', 'ts', 'a1', 'a2', 'tc'], A1: ['m3', 'l3', 'p3', 'ec3', 'ec4', 'lb', 'lt', 'ft', 'ts', 'a1', 'a2', 'tc', 'm2', 'p2', 'ec2', 'l2a', 'l2b'].filter(k => k !== 'ec3'), ALL: ['m3', 'l3', 'p3', 'ec4', 'lb', 'lt', 'ft', 'ts', 'a1', 'a2', 'tc', 'm2', 'p2', 'l2a', 'l2b', 'm4', 'p4', 'ec1'], FL: ['m3', 'l3', 'p3', 'ec5', 'p5', 'lb', 'lt', 'ts', 'a1', 'a2', 'tc', 'm2', 'p2', 'l2a', 'l2b', 'm4', 'p4', 'm1', 'p1', 'ec0', 'l1a', 'l1b', 'es', 'pe'] };
/* line through the points P (null = the piece between its neighbours is straight), as one row of close points. It goes on without a kink where a straight piece ends */
const flow = IAD.flow = (P, step = 5) => {
  const c = [[]]; P.forEach(p => p ? c[c.length - 1].push(p) : c.push([])); const o = [], sub = (a, b) => a.map((v, i) => v - b[i]), len = a => Math.hypot(...a), far = (a, b, s) => { const d = sub(a, b), l = len(d) || 1; return a.map((v, i) => v + d[i] / l * s); };
  c.forEach((q, i) => {
    q = q.filter((p, j) => !j || len(sub(p, q[j - 1])) > .5); if (q.length < 2) { o.push(...q); return; }
    const a = i ? far(q[0], [2, 2, 2].map((_, k) => 2 * q[0][k] - c[i - 1][c[i - 1].length - 1][k]), len(sub(q[1], q[0]))) : far(q[0], q[1], len(sub(q[1], q[0]))), n = q.length, z = i + 1 < c.length ? far(q[n - 1], [0, 1, 2].map(k => 2 * q[n - 1][k] - c[i + 1][0][k]), len(sub(q[n - 1], q[n - 2]))) : far(q[n - 1], q[n - 2], len(sub(q[n - 1], q[n - 2]))), g = [a, ...q, z];
    let S = [q[0]]; for (let j = 1; j < n; j++) { const [p0, p1, p2, p3] = [g[j - 1], g[j], g[j + 1], g[j + 2]], t = [p0, p1, p2].map((p, k) => Math.sqrt(len(sub([p1, p2, p3][k], p))) || 1), m = Math.max(1, Math.ceil(t[1] * t[1] / step)), T = [0, 1, 2].map(k => [((p1[k] - p0[k]) / t[0] - (p2[k] - p0[k]) / (t[0] + t[1]) + (p2[k] - p1[k]) / t[1]) * t[1], ((p2[k] - p1[k]) / t[1] - (p3[k] - p1[k]) / (t[1] + t[2]) + (p3[k] - p2[k]) / t[2]) * t[1]]);
      for (let w = 1; w <= m; w++) { const u = w / m, h = [2 * u ** 3 - 3 * u * u + 1, u ** 3 - 2 * u * u + u, -2 * u ** 3 + 3 * u * u, u ** 3 - u * u]; S.push([0, 1, 2].map(k => h[0] * p1[k] + h[1] * T[k][0] + h[2] * p2[k] + h[3] * T[k][1])); } }
    /* sharp corners get round, the two ends stay */
    for (let r = 0; r < 14; r++) S = S.map((p, j) => j < 2 || j > S.length - 3 ? p : p.map((v, k) => v * .5 + (S[j - 1][k] + S[j + 1][k]) * .25)); o.push(...S);
  });
  /* points that change nothing are left out */
  const dir = (a, b) => { const d = sub(b, a), l = len(d) || 1; return d.map(v => v / l); }, L = [o[0]]; let run = 0; for (let j = 1; j + 1 < o.length; j++) { const e = L[L.length - 1], u = dir(e, o[j]), w = dir(o[j], o[j + 1]), k = u[0] * w[0] + u[1] * w[1] + u[2] * w[2]; if (len(sub(o[j], e)) > .3 && (k < .9925 || len(sub(o[j + 1], o[j])) > 40 || run > 60 || len(sub(o[j], e)) > 40)) L.push(o[j]); } L.push(o[o.length - 1]); return L;
};
IAD.smooth = (m, P, r, k, seg = r > 3 ? 12 : 10) => window.STModel.kit.bk.skin(m, flow(P, 4), r, k, seg);
IAD.cables = () => {
  const { T, B3, B2, J, F } = IAD.LANES, LIFT = 11, keep = [D.hc, PLACE.arm1, PLACE.arm2, PLACE.mast, PLACE.slide, C.motors.j2Out, C.motors.j3Out, C.enc.j2.y, C.enc.j3.y, C.sw.j2.y], down = q => on(window.STModel.kit.move(0, -LIFT, 0), q);
  /* the ways were drawn for arms that lay 11 mm lower; they are drawn there and lifted at the end */
  D.hc -= LIFT; PLACE.arm1 = down(PLACE.arm1); PLACE.arm2 = down(PLACE.arm2); PLACE.mast = down(PLACE.mast); PLACE.slide = down(PLACE.slide); C.motors.j2Out -= LIFT; C.motors.j3Out -= LIFT; C.enc.j2.y -= LIFT; C.enc.j3.y -= LIFT; C.sw.j2.y -= LIFT;
  const { h2, hc } = D, zc = C.pose.z, x2 = C.arm1.forward, x3 = x2 + C.arm2.length, W = Object.fromEntries(Object.keys(LIST).map(k => [k, []])), plugs = [], EC3 = [], LR = IAD.LANES.LR;
  const go = (id, ...p) => W[id].push(...p), Up = [0, 1, 0];
  /* a station of the bundle: middle p, direction h, up-direction v, lanes L, c = height of the middle of the lanes (0 = lanes stand on p) */
  const st = (ids, p, h, v, L, c = 0) => { h = unit(h); v = unit(v); const u = cross(h, v); ids.forEach(i => { const [a, b] = L[i]; go(i, [0, 1, 2].map(j => p[j] + u[j] * a + v[j] * (b - c))); }); };
  /* straight stretch; null = the piece between its neighbours is drawn as one straight tube */
  const run = (ids, p, q, h, v, L, c = 0, w = v, g = 30) => { h = unit(h); st(ids, p, h, v, L, c); st(ids, p.map((x, i) => x + h[i] * g), h, v, L, c); ids.forEach(i => go(i, null)); st(ids, q.map((x, i) => x - h[i] * g), h, w, L, c); st(ids, q, h, w, L, c); };
  const tip = (j, q) => { const { link, base } = IAD.motorPlace()[j]; return x => pt(on(PLACE[link], base), [q[0] + x, q[1], q[2]]).slice(0, 3); };
  /* sockets of an encoder: s = 1 or -1 network, 0 = 24 V */
  const enc = (j, s) => { const { link, base } = IAD.encoderPlace()[j], b = on(PLACE[link], base), z = s ? -24.75 : -35.25, w = y => pt(b, [s * 18.5, y, z]).slice(0, 3); plugs.push([j, m => { m.in(g => { g.turn([[0, 50], [7.3, 50], [7.3, 58], [6.6, 59], [6.6, 62], [0, 62]], s ? M.green : M.black, 24); g.turn([[0, 61], [5.4, 61], [5.4, 72], [4.4, 80], [0, 80]], M.black, 20); for (let i = 0; i < 12; i++) g.in(q => box(q, .8, .9, 7, s ? M.green : M.black, 7.3, 0, 54), rot(2, i * PI / 6)); }, b, move(s * 18.5, 0, z), K.Y); }]); return [w(76), w(92)]; };
  const Yc = hc - h2 - zc, yM = D.mastTop + hc;                                   // carriage, top of the mast
  /* ---- slide: from the tool up over the carriage into the cable chain behind the mast, round its loop, through the window into the mast and up to the hollow shaft */
  const xc = x3 + D.carrX, c = C.chain, YH = hc - h2, bot = (c.fix - zc + c.arm - (c.fix + C.limits.z[1] - c.arm + 30)) / 2, zmid = (c.zm + c.zf) / 2, IN = { a1: -39.5, a2: -48, tc: -31.5, ft: -24.5 }, tool = {
    a1: [[44, -155.4, 232], [24, -155.4, 232], [-5, -152, 232], [-45, -112, 231], [-70, -30, 222], [-95, 50, 200], [-130, 90, 165], [-170, 70, 130]], a2: [[122.5, -143, 232], [122.5, -122, 232], [114, -96, 240], [92, -74, 247], [50, -50, 250], [0, 10, 238], [-50, 84, 215], [-110, 122, 175], [-155, 100, 135]],
    tc: [[-9, 95, 134], [-9, 150, 134], [-32, 200, 130], [-95, 224, 124], [-160, 190, 117]], ft: [[41.7, -55.5, 0], [41.7, -16, 0], [41.7, 40, 3], [40, 110, 20], [18, 168, 60], [-34, 200, 100], [-100, 205, 110], [-168, 165, 113]]
  };
  for (const i of ['ft', 'tc', 'a1', 'a2']) {
    const X = x3 + c.x + c.lanes[i], [u, v] = B3[i], q = Math.SQRT1_2, lx = x3 + (u + v) * q, lz = (v - u) * q, y = r => YH + r;
    go(i, ...tool[i].map(p => [xc + p[0], Yc + p[1], p[2]]), [X, Yc + 20, c.zm], [X, Yc - 10, c.zm], [X, Yc - 60, c.zm], null, [X, y(bot + 40), c.zm], [X, y(bot), c.zm]); for (let n = 1; n < 16; n++) { const a = n / 16 * PI; go(i, [X, y(bot) - c.r * Math.sin(a), zmid + c.r * Math.cos(a)]); }
    go(i, [X, y(bot), c.zf], [X, y(bot + 40), c.zf], null, [X, y(c.fix - 60), c.zf], [X, y(c.fix - 10), c.zf], [X * .85 + (x3 - 43) * .15, y(c.fix + 40), c.zf * .85 + IN[i] * .15], [X * .15 + (x3 - 43) * .85, y(c.fix + 130), c.zf * .15 + IN[i] * .85], [x3 - 43, y(c.fix + 180), IN[i]], [x3 - 43, y(c.fix + 230), IN[i]], null, [x3 - 43, y(-330), IN[i]], [x3 - 43, y(-280), IN[i]], [x3 - 41, y(-230), IN[i]], [x3 + (lx - x3) * 2.1 - 6, y(-105), lz * 2 - 3], [x3 + (lx - x3) * 1.75, y(-70), lz * 1.75], [lx, y(-40), lz]);
  }
  const Y0 = yM - 268, Yb = hc - h2 - C.limits.z[1] - 180, inn = {
    lt: [[x3 + 82, Y0 + 188, 39], [x3 + 82, Y0 + 230, 39], [x3 + 79, yM - 24, 36], [x3 + 71, yM - 17, 24], [x3 + 57, yM - 19, 13], [x3 + 30, yM - 24, 12], [x3 + 4, yM - 20, 13]],
    lb: [[x3 + 80, Yb, -20], [x3 + 80, Yb, -62], [x3 + 80, Yb + 8, -82], [x3 + 80, Yb + 32, -88], [x3 + 79, Yb + 53, -68], [x3 + 76, Yb + 59, -40], [x3 + 62, Yb + 60, -14], [x3 + 42, Yb + 64, -3], [x3, Yb + 82, 14], [x3 - 30, Yb + 112, 36], [x3 - 45, Yb + 150, 46], [x3 - 45, Yb + 200, 46], null, [x3 - 45, yM - 180, 46], [x3 - 45, yM - 140, 46], [x3 - 30, yM - 60, 24], [x3 - 15, yM - 28, 2]]
  };
  ['lt', 'lb'].forEach(i => go(i, ...inn[i]));
  const e = [-Math.SQRT1_2, 0, -Math.SQRT1_2], ne = e.map(x => -x), y3 = C.enc.j3.y;
  run(SIX, [x3, yM - 4, 0], [x3, y3 + 6, 0], Up, ne, B3); st(SIX, [x3 - 8, y3 + 62, -8], [-.35, 1, -.35], [.7, .35, .7], B3);
  /* ---- arm 2 */
  const zt = -(C.arm2.width / 2 + 26), ft2 = hc - 33.9, n6 = [-1, 0, 0];
  st(SIX, [x3 - 50, y3 + 106, -52], e, Up, T, 6.6); st(SIX, [x3 - 120, y3 + 84, -112], [-1, -.35, -.3], [-.35, 1, 0], T, 6.6); st(SIX, [x3 - 192, y3 - 10, -124], [-.25, -1, 0], [-1, .25, 0], T, 6.6); st(SIX, [x3 - 210, y3 - 150, -108], [-.1, -1, 0], [-1, .1, 0], T, 6.6);
  const t3 = tip('j3', [267.8, 79.9, 15.5]); go('m3', t3(-6), t3(40), [x3 - 102, 3205, 161], [x3 - 107, 3233, 158], [x3 - 121, 3258, 156], [x3 - 144, 3277, 153], [x3 - 171, 3287, 151], [x3 - 199, 3287, 148], [x3 - 226, 3277, 146], [x3 - 249, 3258, 143], [x3 - 263, 3233, 141], [x3 - 268, 3205, 138], [x3 - 246, 3170, 128], [x3 - 244, 3060, 108], [x3 - 236, 2950, 84], [x3 - 224, 2830, 40], [x3 - 232, 2795, -30], [x3 - 240, 2776, -78], [x3 - 248, 2730, -96]);
  [['p3', 0, 0, -2], ['ec3', 1, 9, -2], ['ec4', -1, 18, -2]].forEach(([i, s, dx, dz]) => go(i, ...enc('j3', s), [x3 - 128 + dx, y3 + 18, -72 + dz], [x3 - 172 + dx, y3 - 40, -76 + dz], [x3 - 216 + dx, y3 - 165, -77 + dz], [x3 - 232 + dx, ft2 + T[i][1] + 36, zt - T[i][0]], [x3 - 250 + dx, ft2 + T[i][1] + 10, zt - T[i][0]]));
  go('l3', [x3 + 165, D.yb3 + 36 + hc, 0], [x3 + 206, D.yb3 + 36 + hc, 0], [x3 + 224, 2833, -12], [x3 + 214, 2814, -52], [x3 + 152, 2790, -102], [x3 + 60, 2766, -130], [x3 - 40, 2738, -126], [x3 - 125, 2700, -106], [x3 - 180, 2668, -86], [x3 - 225, 2655, -80], [x3 - 255, ft2 + T.l3[1] + 3, zt - T.l3[0]]);
  st(SIX.concat('m3'), [x3 - 262, ft2 + 28, zt], [-.8, -.6, 0], [-.6, .8, 0], T, 6.6); const TEN = NINE.filter(k => k !== 'ts'); st(TEN, [x3 - 304, ft2 + 3, zt], [-1, -.14, 0], [-.14, 1, 0], T); run(TEN, [x3 - 325, ft2, zt], [x2 + 372, ft2, zt], n6, Up, T);
  { const X = q => x2 + q, Y = q => hc + q, y = D.line2 - 7.5; go('ts', [X(345), Y(y + 61.5), -79.5], [X(345), Y(y + 90), -79.5], [X(337), Y(y + 101), -76], [X(320), Y(y + 97), -62], [X(305), Y(y + 72), -42], [X(300), Y(y + 42), -35.5], [X(300), Y(y + 17), -35.5], [X(299), Y(650), -35.5], [X(284), Y(596), -42], [X(256), Y(548), -44.5], [X(240), Y(510), -43.5], null, [X(240), Y(210), -43.5], [X(241), Y(180), -47], [X(256), Y(150), -72]); }
  const h = unit([-.86, 0, .51]), J2 = [x2, 0, 0], w2 = D.yb2 + hc;
  st(TEN, [x2 + 308, ft2 + 44, zt], [-.5, 1, 0], [1, .5, 0], T, 6.6); st(NINE, [x2 + 278, 2790, zt - 2], Up, [1, 0, 0], T, 6.6); st(NINE, [x2 + 236, 2876, -92], [-.8, .6, .1], [.6, .8, 0], T, 6.6); st(NINE, [x2 + 150, 2910, -76], [-.9, .1, .35], [.1, 1, 0], T, 6.6); st(NINE, [x2 + 62, 2920, -36], h, Up, B2); st(NINE, [x2 + 12, 2898, -7], [-.6, -1, .35], [-.6, .6, .35], B2);
  run(NINE, [x2, 2862, 0], [x2, 2700, 0], [0, -1, 0], h, B2, 0, h); [.33, .67].forEach(t => st(NINE, [x2, 2700 - t * 200, 0], [0, -1, 0], [-.86 - .14 * t, 0, .51 * (1 - t)], B2)); run(NINE, [x2, 2500, 0], [x2, w2 - 130, 0], [0, -1, 0], n6, B2);
  /* ---- arm 1: under J2, then up into the tray */
  const yr = w2 - 236; const N8 = NINE.filter(k => k !== 'ec3'); st(N8, [x2 - 14, yr + 62, 0], [-.4, -1, 0], [-1, .4, 0], B2); st(N8, [x2 - 62, yr + 10, 0], [-1, -.4, 0], [-.4, 1, 0], B2); st(N8, [x2 - 130, yr, 0], n6, Up, T, 10); st(N8, [x2 - 250, yr, 10], n6, Up, T, 10);
  st(N8, [x2 - 342, yr + 24, 45], [-1, .8, .3], [.8, 1, 0], T, 10); st(N8, [x2 - 392, yr + 130, 88], [-.1, 1, .1], [1, .1, 0], T, 12.6);
  const t2 = tip('j2', [271.7, 79.9, 15.5]), s2 = C.sw.j2, z1 = C.arm1.width / 2 + 26;
  go('m2', t2(-6), t2(40), [1483, 2078, 255], [1478, 2050, 251], [1464, 2025, 246], [1442, 2006, 242], [1414, 1996, 237], [1386, 1996, 233], [1358, 2006, 228], [1336, 2025, 224], [1322, 2050, 219], [1317, 2078, 215], [1322, 2150, 204], [1364, 2260, 170], [1388, 2398, 111]);
  [['p2', 0, 0, 0], ['ec2', 1, 9, 8]].forEach(([i, s, dy, dz]) => go(i, ...enc('j2', s), [x2 - 110 - dy, w2 - 160 + dy, 124 + dz], [x2 - 150, yr + 14 + dy, 112 + dz], [x2 - 260, yr + 10 + dy, 96 + dz], [x2 - 336, yr + 44 + dy, 95 + dz], ...(i === 'ec2' ? [[x2 - 385, yr + 100, 130], [x2 - 417, yr + 142, 120], [x2 - 416, 2425, 107]] : [[x2 - 382, yr + 135, 99]])));
  { const q = enc('j2', -1); EC3.push(q[0], q[1], [x2 - 62, w2 - 168, 112], [x2 - 30, w2 - 214, 80]); }
  [['l2a', -1], ['l2b', 1]].forEach(([i, q]) => { const x = x2 - s2.r, xs = x - 28.2, y = s2.y - 32.5; go(i, [xs, y + 8, q * s2.half], [xs, y - 28, q * s2.half], ...(q > 0 ? [[xs - 8, yr - 2, 42], [xs - 38, yr + 2, 54]] : [[xs - 10, yr + 4, -40], [xs - 34, yr + 2, -36], [xs - 62, yr + 24, -18], [xs - 80, yr + 46, 24]]), [x - 122, yr + 58, q * 5 + 68], [x - 164, yr + 142, 88 + q * 3.5]); });
  st(A1, [x2 - 396, 2470, z1], Up, [1, 0, 0], T, 12.6); for (let i = 0; i <= 5; i++) { const a = i / 5 * PI / 2, c = 13, q = 52; st(A1, [x2 - 397 - q + q * Math.cos(a), ft2 + c - q + q * Math.sin(a), z1], [-Math.sin(a), Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0], T, c); }
  run(A1, [C.arm1.trayEnd - 65, ft2, z1], [255, ft2, z1], n6, Up, T); const UPP = A1.filter(k => k !== 'ec2'); st(UPP, [205, ft2 + 5, z1], [-1, .25, 0], [.25, 1, 0], T); go('ec2', null, [90, ft2 + T.ec2[1], z1 - T.ec2[0]], [40, ft2 + 3.6, z1 - T.ec2[0] * .8 + 2], [-60, ft2 + LR.ec2[1], z1 + LR.ec2[0]], [-110, ft2 + LR.ec2[1], z1 + LR.ec2[0]]);
  const g = unit([-.74, 0, -.67]); st(UPP, [145, 2694, z1], [-.45, 1, 0], [1, .45, 0], T, 12.6); st(UPP, [112, 2780, z1], Up, [1, 0, 0], T, 12.6); st(UPP, [88, 2862, 80], [-.6, .6, -.5], [.55, 1, .3], T, 12.6); st(UPP, [40, 2888, 36], g, Up, T, 12.6); st(UPP, [8, 2856, 7], [-.4, -1, -.4], [-.7, .5, -.6], T, 12.6);
  /* winch: along the rear tray, into the same hole from the other side */
  const t4 = tip('j4', [267.8, 79.9, 15.5]); go('m4', t4(-6), t4(40), [-905, 2879, -540], [-904, 2864, -588], [-901, 2826, -622], [-895, 2776, -628], [-884, 2720, -600], [-866, 2660, -530], [-840, 2606, -420], [-810, 2560, -230], [-795, 2535, -60], [-790, 2540, 70], [-786, 2600, z1], [-756, 2656, z1], [-712, ft2 + 8, z1], [-680, ft2 + 6.4, z1], null, [-215, ft2 + 6.4, z1], [-180, ft2 + 6.4, z1], [-148, ft2 + 18, z1], [-116, 2696, z1], [-92, 2790, 98], [-62, 2852, 52], [-30, 2852, 0]);
  [['p4', 0, 9, 0, 0], ['ec1', -1, 20, 0, 0], ['ec2', 1, 0, 0, 1]].forEach(([i, s, d, e, front]) => {
    const P = [...enc('j4', s), [-868 - d, 2760, 250 - d], [-835 - d, 2700, 175 - d], [-770 - d, 2668 + d * .8, 122 + d * .3], [-712, ft2 + 4 + LR[i][1], z1 + LR[i][0]], [-676, ft2 + LR[i][1], z1 + LR[i][0]]];
    if (front) { W.ec2.push(null, ...P.reverse()); return; }
    go(i, ...P, null, [-250, ft2 + LR[i][1], z1 + LR[i][0]], [-215, ft2 + LR[i][1], z1 + LR[i][0]], [-183, ft2 + 10 + LR[i][1], z1 + LR[i][0]], [-150, 2692 + d, z1 + LR[i][0] - 2], [-120 - d * .5, 2800 + d, 102 - d * .5], [-78, 2885 + d, 50 - d * .4], [-28, 2888 + d * 1.6, -18 - d * .6]);
  });

  /* ---- down the J1 axis; the free length of 2 m takes the twist of J1 */
  const [bx, bz] = C.floor.to, dist = Math.hypot(bx, bz), d = [bx / dist, 0, bz / dist], dn = [0, -1, 0], all = ALL, mix = t => unit(g.map((x, i) => x * (1 - t) + d[i] * t)), dd = (r, y, s = 0) => [d[0] * r + d[2] * s, y, d[2] * r - d[0] * s];
  run(all, [0, 2806, 0], [0, 2150, 0], dn, g, J); [[1700, .25], [1250, .5], [800, .75]].forEach(([y, t]) => st(y > 1500 ? all : all.filter(k => k !== 'ec1' && (y > 1000 || !['ft', 'ec4'].includes(k))), [0, y, 0], dn, mix(t), J));
  /* box X40 on the column: end of the 15 m cable of the force sensor; from there EtherCAT and 24 V to the cabinet */
  { const [bx4, by4, bz4] = IAD.X40, P = (x, y, z) => [bx4 + x, by4 + y, bz4 + z]; const G = (n, y) => [bx4 + IAD.X40IN[n][0], y, bz4 + 10];
    /* all four through the glands in the bottom of the box; between the bars of the column they pass over the lowest slanted bar */
    go('ft', [22, 980, 46], [46, 890, 78], [62, 790, 92], [62, 760, 92], null, [62, 540, 92], [62, 500, 93], [64, 456, 112], [72, 424, 165], [94, 414, 226], [113, 436, 266], G(0, 474), G(0, 500), G(0, 530), P(72, -100, 34), P(60, -48, 80), P(34, -4, 113), P(12, 22, 114), P(-2.25, 26, 104), P(-2.25, 26, 88));
    go('ec4', [36, 970, 48], [42, 890, 88], [40, 790, 98], [40, 760, 98], null, [40, 540, 98], [40, 500, 99], [42, 458, 116], [48, 422, 168], [58, 410, 226], [64, 434, 266], G(1, 474), G(1, 500), G(1, 530), P(26, -108, 40), P(28, -50, 88), P(14, -14, 104), P(-.5, -4.25, 94), P(-.5, -4.25, 74));
    go('ec5', P(-.5, -23.6, 74), P(-.5, -23.6, 94), P(-12, -34, 106), P(-26, -62, 92), P(-26, -112, 42), G(2, 530), G(2, 500), G(2, 474), [13, 436, 264], [2, 410, 220], [-16, 396, 160], [-28, 360, 106], [-30, 320, 90], [-30, 290, 88], null, [-30, 250, 88], [-30, 220, 88], [-34, 100, 82], [-70, 37, 60]);
    go('p5', P(.2, -40, 100), P(.2, -42, 112), P(-20, -56, 114), P(-56, -84, 92), P(-74, -118, 48), G(3, 530), G(3, 500), G(3, 474), [-32, 438, 264], [-22, 416, 218], [-14, 398, 162], [-16, 362, 112], [-16, 322, 98], [-16, 290, 96], null, [-16, 250, 96], [-16, 220, 96], [-20, 102, 92], [-60, 49, 76]); } { const q = enc('j1', 1); go('ec1', [-6, 1590, 30], [10, 1580, 66], [44, 1640, 92], [104, 1800, 118], [146, 1980, 88], q[1], q[0]); } /* ec1 comes up from the encoder of J1 and goes up in the bundle; the others go on down */ const DN = all.filter(k => !['ec1', 'ft', 'ec4'].includes(k)); run(DN, [0, 400, 0], [0, 240, 0], dn, d, J);
  const MX = t => Object.fromEntries(DN.map(k => [k, [J[k][0] * (1 - t) + F[k][0] * t, J[k][1] * (1 - t) + (F[k][1] + 2) * t + (k === 'm4' || k === 'p4' ? 115 * t * (1 - t) : 0)]])); st(DN, dd(34, 128), [d[0], -1.2, d[2]], [d[0] * 1.2, 1, d[2] * 1.2], MX(.2)); st(DN, dd(74, 66, 0), [d[0], -.7, d[2]], [d[0] * .7, 1, d[2] * .7], MX(.6)); st(DN, dd(130, 24, 0), [d[0], -.2, d[2]], [d[0] * .2, 1, d[2] * .2], F);
  /* column: J1 motor, J1 encoder, J1 switches */
  const t1 = tip('j1', [307.8, 94.3, 16]); go('m1', t1(-6), t1(35), [-6, 1800, 510], [18, 1760, 400], [8, 1730, 260], [-40, 1690, 140], [-100, 1620, 70], [-118, 1500, 48], [-118, 1465, 48], null, [-118, 285, 40], [-118, 250, 40], [-119, 110, 34], [-134, 52, 26]);
  [['ec0', -1, 0, 0], ['p1', 0, 0, 9]].forEach(([i, s, dx, dz]) => go(i, ...enc('j1', s), [120, 2060, 30 + dz], [90, 1960 - dz, 95 + dz], [0, 1880 - dz, 118 + dz], [-90, 1790 - dz, 110 + dz], [-130, 1680, 84 + dz], [-130, 1500, 66 + dz], [-130, 1465, 66 + dz], null, [-130, 285, 56 + dz], [-130, 250, 56 + dz], [-131, 105, 50 + dz], [-146, 48, 40 + dz]));
  [['l1a', 180 - C.sw.j1.half, -158], ['l1b', 180 + C.sw.j1.half, -150.5]].forEach(([i, a, z], n) => { const q = r => [r * Math.cos(a * PI / 180), C.sw.j1.y, -r * Math.sin(a * PI / 180)], s = C.sw.j1.r + 78, w = r => { const p = q(r); return [p[0], 2519, p[2]]; }; go(i, w(s + 24), w(s + 62), [-446 + n * 4, 2496, q(436)[2] * 1.03], ...(n ? [[-425, 2412, 42], [-408, 2384, -4]] : []), [-398 + n * 16, 2400 - n * 45, -76 + n * 14], [-290, 2310, -100 + n * 14], [-214, 2200, z], [-206, 2080, z], [-206, 2045, z], null, [-206, 235, z], [-206, 200, z], [-206, 110, z + 1], [-216, 58, z + 5]); });
  go('es', [231, 1164, 0], [231, 1140, 0], [226, 1090, -14], [217, 1020, -88], [217, 985, -92], null, [217, 230, -92], [217, 190, -92], [214, 92, -95], [196, 45, -100], [140, 28, -106], [0, 31, -118], [-90, 32, -122]);
  /* earth of the column: lug on the foot plate, M8 */
  { const c = dd(226, 20, 118), q = dd(239, 23.8, 118); go('pe', q, dd(258, 24.5, 117), dd(330, 31, 90)); plugs.push(['j1', m => { const TN = M.steel; m.in(g => { K.ring(g, 4.2, 8, 1.2, TN, 0, .6, 0, 'y', 24); g.box(8.6, .6, 0, 5, 1.2, 6.4, TN, .1); g.in(k => k.turn([[2.95, 0], [3.8, 0], [3.8, 11], [2.95, 11]], TN, 20), move(9, 3.8, 0), rot(1, Math.PI / 2)); K.screws(g, [[0, 1.2, 0]], 8); }, move(...c), rot(1, Math.PI - Math.atan2(-d[2], -d[0]))); }]); }
  const own = ['pe', 'm1', 'p1', 'ec0', 'ec5', 'p5', 'l1a', 'l1b', 'es'];
  st(FL.filter(k => !own.includes(k)), dd(180, 25, 16), d, Up, F); st(FL.filter(k => k !== 'es' && k !== 'pe' && k[0] !== 'l' || ['l3', 'lt', 'lb', 'l2a', 'l2b'].includes(k)), dd(250, 25, 34), d, Up, F);
  /* over the foot plate, then down into the floor protector */
  st(FL.filter(k => k !== 'es' && k !== 'pe'), dd(325, 23.4, 34), d, Up, F); st(['es'], dd(325, 33, 34), d, Up, F); st(FL, dd(415, 22.5, 22), d, Up, F); st(FL, dd(495, 7, 7), [d[0], -.12, d[2]], [d[0] * .12, 1, d[2] * .12], F); run(FL, dd(590, 3.6, 0), dd(C.floor.end - 12, 3.6, 0), d, Up, F);
  if (IAD.enter) IAD.enter(W, F, d); else Object.values(W).forEach(q => q);
  /* lift the arms again */
  const fixed = ['m1', 'p1', 'ec0', 'ec5', 'p5', 'l1a', 'l1b', 'es'], up = (i, p) => fixed.includes(i) || p[1] < 200 || (p[1] < 2160 && Math.hypot(p[0], p[2]) < 460) || (i === 'ec1' && p[1] < 2300) ? p : [p[0], p[1] + LIFT, p[2]];
  for (const i in W) W[i] = W[i].map(p => p && up(i, p));
  [D.hc, PLACE.arm1, PLACE.arm2, PLACE.mast, PLACE.slide, C.motors.j2Out, C.motors.j3Out, C.enc.j2.y, C.enc.j3.y, C.sw.j2.y] = keep;
  W.ec3.push([x2 - B2.ec3[1] * 1.3, w2 - 162 + LIFT, -B2.ec3[0] * 1.3], ...EC3.reverse().map(p => [p[0], p[1] + LIFT, p[2]]));
  const line = i => IAD.LINES && !IAD.raw && IAD.LINES[i] ? W[i] : flow(W[i]), pieces = P => [IAD.LINES && !IAD.raw ? P : flow(P)];
  const lifted = f => m => m.in(f, window.STModel.kit.move(0, LIFT, 0)), out = { harness: plugs.map(([j, f]) => j === 'j1' ? f : lifted(f)), toolCable: [], ftCable: [], airHoses: [], limitWiring: [] };
  Object.entries(LIST).forEach(([i, [grp, k, r]]) => { const f = m => { k === 'pe' ? window.STModel.kit.bk.skin(m, line(i), r, 'pe', 12) : K.skin(m, line(i), r, M[k], i === 'ts' ? 18 : r > 5 ? 14 : 10); if (IAD.LINES && !IAD.raw) K.marks(m, line(i), r, IAD.codeOf(i)); }; (IAD.split ? out['cable_' + i] = [f] : out[grp].push(f)); });
  if (IAD.LINES && !IAD.raw) for (const i in W) W[i] = IAD.LINES[i] || flow(W[i]);
  IAD.wires = { W, LIST, pieces };
  return Object.entries(out).map(([id, L]) => part(id, m => L.forEach(q => q(m))));
};
window.STModel.MODELS.iad_cables = () => ({ parts: IAD.put(IAD.cables(), 'column'), r: 2900, mid: [900, 1500, 0], view: [-.5, .3], tags: [] });
})();
