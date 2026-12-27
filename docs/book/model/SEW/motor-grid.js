/* Many SEW motors with gear units, side by side: one for every axis of the program. STModel.motors is the list of their model names.
   The motors are the models of the files p5cg42-cm3c71s.js, p5cg32-cm3c63s.js and p5cg22-cm3c63s.js; motors of one type share their mesh. MIT License. */
(() => {
const M = window.STModel, { Mesh, move, rot, on, mat } = M.kit, ORANGE = mat('#ff7a1a', 0, .5), R = { sew_p5cg42: 40, sew_p5cg32: 31.5, sew_p5cg22: 20 }, CY = 250, CX = 520;
M.motors = ['sew_p5cg42'];
M.MODELS.sew_motors = () => {
  const L = M.motors, n = L.length, cols = n === 4 ? 2 : Math.max(1, Math.min(n, Math.ceil(Math.sqrt(n * 1.9)))), rows = Math.ceil(n / cols), kept = {}, parts = [], spots = [];
  L.forEach((name, k) => {
    const D = kept[name] ||= (() => { const o = M.MODELS[name](), m = new Mesh(), r = R[name]; m.box(0, r * .76, -.5, r * .16, r * .44, 1, ORANGE, .2); return { o, body: o.parts[0], shaft: o.parts.find(q => q.id === 'shaft'), mark: m }; })();
    const row = Math.floor(k / cols), inRow = row === rows - 1 ? n - row * cols : cols, at = move(row * CX, 0, ((k % cols) - (inRow - 1) / 2) * CY);
    parts.push({ mesh: D.body.mesh, base: at }, { mesh: D.shaft.mesh, id: 'shaft' + k, base: on(at, D.shaft.base) }, { mesh: D.mark, id: 'mark' + k, base: on(at, D.shaft.base) }); spots.push([(row * CX) + 215, 135, ((k % cols) - (inRow - 1) / 2) * CY]);
  });
  const wx = (rows - 1) * CX + 380, wz = (cols - 1) * CY + 130; return { parts, spots, r: Math.hypot(wx * .8, wz, 150) / 2 * .86 + 20, mid: [wx / 2 - 10, 10, 0], view: n < 2 ? [.85, .3] : [1.15, .55], tags: [], ratio: L.map(q => kept[q].o.ratio) };
};
})();
