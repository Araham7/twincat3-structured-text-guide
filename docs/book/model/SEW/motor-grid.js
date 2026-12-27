/* The SEW axes of a program: drives side by side on a plate, a power supply module at their left, and in front the gear motors, each with its cable to its drive.
   STModel.motors is the list of the motor models, STModel.drives says for every axis which drive it belongs to: a double-axis module has two motors.
   The parts are the models of the other files in this folder; equal parts share their mesh. A double-axis module of size 1 has the same plate as a single one
   (60 x 383 mm, operating instructions 33349126); its front is not drawn after the real one. The places and the ways of the cables are chosen here, this is no wiring plan.
   Load it after viewer.js and all other files of this folder. MIT License. */
(() => {
const M = window.STModel, { H, ID, Mesh, move, rot, on, mat, pt } = M.kit, ORANGE = mat('#ff7a1a', 0, .5), PLATE = mat('#c6cccf', .55, .5), FOOT = mat('#8f9597', .3, .6), CABLE = mat('#e8701a', 0, .5), GRN = mat('#2f8f5a', 0, .5), RD = mat('#c62d20', 0, .5), BLK = mat('#1d1f22', 0, .55), RUB = mat('#25282b', 0, .75);
/* half height of the flange, place of the orange line, plug of the motor cable, x of the block below the motor and half height there */
const K = { sew_p5cg42: [72.5, 40, [306, 94.3, 16], 300, 59.5], sew_p5cg32: [59, 31.5, [270, 79.9, 15.5], 262, 48.5], sew_p5cg22: [48.5, 20, [266, 79.9, 15.5], 258, 48.5] };
const PITCH = 200, BX = 800, BY = 560, ROW = 1250;   // motors side by side; plate of the drives: distance and height; next row
M.motors = ['sew_p5cg22']; M.drives = null;
M.MODELS.sew_motors = () => {
  const L = M.motors, n = L.length, of = L.map((_, k) => M.drives ? M.drives[k] : k), cols = n <= 8 ? n : 2 * Math.ceil(Math.sqrt(n * 4) / 2), rows = Math.ceil(n / cols), kept = {}, parts = [], spots = [], drives = [], b = new Mesh();
  const get = key => kept[key] ||= M.MODELS[key](), put = (key, at) => get(key).parts.forEach(q => parts.push({ mesh: q.mesh, base: on(at, q.base || ID()) })), mark = {}; let wide = 0;
  for (let r = 0; r < rows; r++) {
    const A = L.map((name, k) => ({ name, k })).slice(r * cols, (r + 1) * cols), D = [...new Set(A.map(a => of[a.k]))], X0 = r * ROW, W = 60 * (D.length + 1), at = on(move(X0 + BX, BY, -W / 2 + 15), rot(1, -H)), J = (x, y, z) => pt(at, [x, y, z]).slice(0, 3); wide = Math.max(wide, W + 60, A.length * PITCH);
    /* plate on two feet, power supply module, drives, the bus from module to module */
    b.in(m => { m.box(W / 2 - 15, (30 - BY) / 2, -3, W + 50, BY + 30, 3, PLATE, .5); for (const x of [-20, W - 10]) m.box(x, 8 - BY, 60, 24, 16, 260, FOOT, 2); }, at); put('sew_mdp90a_0100', at);
    D.forEach((d, i) => {
      const X = 60 * (i + 1), own = A.filter(a => of[a.k] === d), y0 = i ? -10.5 : -16.1, u = X - 59.9; put('sew_mda90a_0020', on(at, move(X, 0, 0)));
      b.in(m => { m.box(u, y0 + 9, 155, 11, 20, 8.5, RD, .8, 1); m.box(X + .1, -1.5, 177, 11, 20, 8.5, BLK, .8, 1); m.tube([[u, y0 + 18, 155], [u, 36, 155], [u + 12, 60, 159], [X - 12, 61, 173], [X, 38, 177], [X, 6, 177]], 3, GRN, 8); }, at);
      own.forEach((a, j) => { drives[a.k] = J(X + 15, 95, 170); a.out = [X + (own.length > 1 ? -2 + j * 17 : 6), j]; });
    });
    A.forEach((a, i) => {
      const [hf, rad, p, xb, hb] = K[a.name], z = (i - (A.length - 1) / 2) * PITCH, m0 = move(X0, hf, z), o = get(a.name), sh = o.parts.find(q => q.id === 'shaft'), mk = mark[a.name] ||= (() => { const m = new Mesh(); m.box(0, rad * .76, -.5, rad * .16, rad * .44, 1, ORANGE, .2); return m; })();
      parts.push({ mesh: o.parts[0].mesh, base: m0 }, { mesh: sh.mesh, id: 'shaft' + a.k, base: on(m0, sh.base) }, { mesh: mk, id: 'mark' + a.k, base: on(m0, sh.base) }); spots[a.k] = [X0 + 200, hf + 125, z];
      if (hf > hb) b.box(X0 + xb, (hf - hb) / 2, z, 68, hf - hb, 2 * hb - 20, RUB, 1);
      /* hybrid cable from the lower side of the drive over the floor to the plug of the motor */
      const [x, j] = a.out, q = [X0 + p[0], hf + p[1], z + p[2]], s = J(x, -358, 91), g = J(x, -500, 98 + j * 10), f = X0 + 455;
      b.tube([s, J(x, -400, 91), J(x, -450, 94), g, [g[0] - 14, 26, g[2]], [g[0] - 50, 8, g[2]], [(g[0] + f) / 2 - 20, 7, (g[2] + q[2]) / 2], [f, 8, q[2]], [f - 45, 26, q[2]], [q[0] + 72, q[1] - 34, q[2]], [q[0] + 38, q[1] - 2, q[2]], q], 6.2, CABLE, n > 16 ? 6 : 10);
    });
  }
  parts.push({ mesh: b }); const deep = (rows - 1) * ROW + BX, pitch = rows > 1 ? .75 : .42;
  return { parts, spots, drives, r: rows > 1 ? Math.max(deep * .36 + 220, wide * .47) * 1.2 : Math.hypot(deep * .62, wide, 420) * .56, mid: [deep / 2 + 20, rows > 1 ? 120 : 290, 0], view: [rows > 1 ? 1.2 : 1.3, pitch], tags: [], ratio: L.map(q => kept[q].ratio) };
};
})();
