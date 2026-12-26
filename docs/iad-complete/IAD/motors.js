/* IAD: the four SEW gear motors with their adapters. Load it after the files in SEW/. Every part says on which link it sits. */
(() => {
'use strict';
const { H, PI, circ, move, on, rot } = window.STModel.kit;
const IAD = window.STModel.IAD, { CONFIG: C, D, M, K } = IAD, { cyl, part } = K;
/* direction of the motor: the shaft axis X of the model points away from the output; the plug looks to the free side */
const dirs = {
  j1: on(rot(2, -H), rot(0, H)), j2: on(rot(2, -H), rot(0, H)),          // motor hangs down, output up, plug to +Z
  j3: on(rot(2, H), rot(0, H)),                                          // motor stands up, output down, plug to +Z
  j4: on(rot(1, H), rot(0, PI))                                          // motor to -Z, output to the drum, plug down
};
IAD.motorPlace = () => {
  const u = C.motors, x2 = C.arm1.forward;
  return {
    j1: { link: 'column', base: on(move(0, u.j1Out, D.C1), dirs.j1) }, j2: { link: 'arm1', base: on(move(x2 + D.m2[0], u.j2Out - D.hc, D.m2[1]), dirs.j2) },
    j3: { link: 'arm2', base: on(move(C.arm2.length + D.m3[0], u.j3Out - D.hc, D.m3[1]), dirs.j3) }, j4: { link: 'arm1', base: on(move(-C.arm1.rear, D.drumY, u.j4Out), dirs.j4) }
  };
};
/* The gear unit is a planetary gear with a flange output: housing, big mounting flange and motor stand still, only the small output flange (id ..._shaft) turns.
   So the adapter is screwed to that output flange: spigot in its center bore, disc r1, screws on the real hole circle, stub r2 to the pulley. It turns with the flange. */
const adapter = (m, r1, t, r2, l, rs, bore, holes) => m.in(g => { cyl(g, bore - .1, 4, M.steel, 2, 0, 0, 'x', 40); cyl(g, r1, t, M.steel, -t / 2, 0, 0, 'x', 40); if (l > t) cyl(g, r2, l - t, M.steel, -t - (l - t) / 2, 0, 0, 'x', 20); g.in(q => holes.forEach(a => { const [x, y] = [rs * Math.cos(a), rs * Math.sin(a)]; q.patch(circ(rs * .15, 14, x, y), t + .02, M.black); q.patch(circ(rs * .08, 6, x, y), t + .04, M.steel); }), rot(1, -H)); });
IAD.motors = () => {
  const S = window.STModel.MODELS, P = IAD.motorPlace(), one = { p5cg42: S.sew_p5cg42().parts, p5cg32: S.sew_p5cg32().parts, p5cg22: S.sew_p5cg22().parts }, u = C.motors;
  /* length of each adapter: up to the end of the pulley hub; the winch has only a disc on the end of the drum shaft */
  /* screws: 11 x M6 on 63 mm (J1), 7 x M6 on 50 mm (J2), 7 x M5 on 31.5 mm (J3, J4); the free place is the index pin */
  const H12 = [350, 305, 260, 237.5, 215, 192.5, 170, 125, 80, 57.5, 12.5].map(a => (180 - a) * PI / 180), H8 = [0, 45, 135, 180, 225, 270, 315].map(a => a * PI / 180), sb = D.stub;
  const A = { j1: [38, 5, sb.j1, D.yb1 + 45 - u.j1Out, 31.5, 20, H12], j2: [30, 4.5, sb.j2, D.yb2 + D.hc + 35 - u.j2Out, 25, 15.75, H8], j3: [19, 4, sb.j3, u.j3Out - (D.yb3 + D.hc - 14), 15.75, 10, H8], j4: [19, 2, 0, 2, 15.75, 10, H8] };
  return Object.entries({ j1: 'p5cg42', j2: 'p5cg32', j3: 'p5cg22', j4: 'p5cg22' }).flatMap(([j, name]) => {
    const { link, base } = P[j];
    return [...one[name].map(p => ({ ...p, id: j + '_' + (p.id || 'motor'), link, base: on(base, ...(p.base ? [p.base] : [])) })), part(j + '_adapter', m => adapter(m, ...A[j]), base, link)];
  });
};
/* alone: the four motors side by side, J1 to J4 */
window.STModel.MODELS.iad_motors = () => { const inv = m => { const o = new Float32Array(16); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 4 + j] = m[j * 4 + i]; for (let j = 0; j < 3; j++) o[12 + j] = -(m[12] * o[j] + m[13] * o[4 + j] + m[14] * o[8 + j]); o[15] = 1; return o; }, P = IAD.motorPlace(); return { parts: IAD.motors().map(p => { const j = p.id.slice(0, 2); return { ...p, base: on(move((+j[1] - 2.5) * 190, 0, 0), rot(2, -H), rot(0, H), inv(P[j].base), p.base) }; }), r: 370, mid: [0, -170, 0], view: [.5, .3], tags: [] }; };
})();
