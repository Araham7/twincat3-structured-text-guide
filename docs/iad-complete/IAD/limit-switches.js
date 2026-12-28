/* IAD: seven limit switches with their cams: J1 and J2 two each, J3 one, Z two. J3 has one, because +180 and -180 degrees are the same place. */
(() => {
'use strict';
const { H, PI, move, on, rot } = window.STModel.kit;
const IAD = window.STModel.IAD, { CONFIG: C, D, M, K } = IAD, { box, cyl, ring, flat, screws, part } = K;
const rad = g => g * PI / 180;
IAD.limitSwitches = () => {
  const s1 = C.sw.j1, s2 = C.sw.j2, h2 = D.h2, x2 = C.arm1.forward, L = C.arm2.length, fx = C.arm3.section / 2, [z0, z1] = C.limits.z, top = C.column.height, o = [];
  /* every arm swings the way its cam moves: J1 to J3 round the joint, Z along the mast. Each switch is screwed with its back on a plate */
  /* J1: both lie at the back of the top plate, arm to the axis, beside the hard stop. The lug of arm 1 (arm-1.js) trips them at +170 and -170 */
  const lying = on(rot(0, -H), rot(2, H));
  [['J1_plus', 180 - s1.half], ['J1_minus', 180 + s1.half]].forEach(([n, g]) => o.push(...IAD.sw('lim' + n, 'column', 0, rot(1, rad(g)), move(s1.r + 78, s1.y, 0), lying)));
  o.push(part('limJ1_pad', m => { flat(m, [[-409, -72], [-262, -72], [-262, 72], [-409, 72]], top, s1.y - 43.2, M.graphite); box(m, 60, 20, 60, M.graphite, -365, top - 10, 0); [58, -58].forEach(z => { m.in(g => g.slab([[0, 0], [0, -20], [-76, 0]].reverse(), -4, 4, M.graphite), move(-325, top, z)); }); screws(m, [[-278, s1.y - 43.2, 58], [-278, s1.y - 43.2, -58]], 8); }, null, 'column'));
  /* J2: side by side with their backs on the plate under the motor plate; the cams under the ring of arm 2 push the rollers sideways */
  /* the contact changes when the arm has turned 22.5 degrees, that is 2.5 degrees after the middle of the cam */
  const d = Math.asin(s2.half / s2.r) * 180 / PI, y = s2.y - D.hc, xb = x2 - s2.r - 43.2;
  [['J2_plus', 180 - d, -1], ['J2_minus', 180 + d, 1]].forEach(([n, g, q]) => {
    o.push(...IAD.sw('lim' + n, 'arm1', 0, move(x2 - s2.r, y, q * s2.half), rot(1, H)));
    o.push(part('lim' + n + '_cam', m => { m.in(k => k.slab([[-24, 0], [24, 0], [24, -4], [9, -16], [-9, -16], [-24, -4]].reverse(), -13, 13, M.red, { b: .6, b0: .6 }), move(s2.r, D.yb2 - 43, 0), rot(1, H)); screws(m, [[s2.r, D.yb2 - 37, 14], [s2.r, D.yb2 - 37, -14]], 5); }, rot(1, rad(g + q * (C.limits.j2 + 2.5))), 'arm2'));
  });
  o.push(part('limJ2_bracket', m => { const a = y - 30, b = C.motors.j2Out - 30 - D.hc; box(m, 6, b - a, 178, M.alu, xb - 3, (a + b) / 2, 0); box(m, 34, 8, 92, M.alu, xb + 14, b - 4, -16); [50, -76].forEach(z => m.in(g => g.slab([[0, 0], [30, 0], [0, -34]].reverse(), -3, 3, M.alu), move(xb, b, z))); [-50, 16].forEach(z => screws(m, [[xb + 12, b - 8, z]], 6, rot(0, PI))); }, null, 'arm1'));
  /* J3: on a welded console on the tip of arm 2, the dog turns with the hollow shaft */
  const y3 = D.yb3 + 64, yp = y3 - 43.2;
  o.push(...IAD.sw('limJ3', 'arm2', 0, move(L + 142, y3, 0), lying));
  o.push(part('limJ3_bracket', m => { const y0 = h2 + 10; box(m, 92, 8, 56, M.alu, 132, yp - 4, 0); box(m, 14, yp - 8 - y0, 50, M.alu, 93, (yp - 8 + y0) / 2, 0); box(m, 22, 8, 78, M.alu, 93, y0 + 4, 0); [18, -18].forEach(z => m.in(g => g.slab([[0, 0], [66, 0], [0, -(yp - 8 - y0) + 8]].reverse(), -3, 3, M.alu), move(100, yp - 8, z))); screws(m, [[93, y0 + 8, 32], [93, y0 + 8, -32]], 6); }, move(L, 0, 0), 'arm2'));
  o.push(part('limJ3dog', m => { ring(m, D.shaft.j3[1], 38, 10, M.red, 0, y3, 0); box(m, 26, 10, 14, M.red, -49, y3, 0); }, null, 'mast'));
  /* Z: screwed on the front of the mast beside the slot; two cams on the carriage push the rollers sideways. The lower one lies across, so that it ends with the mast */
  const xr = fx + 5 + 43.2, yt = -h2 - z0 + 166, yl = -h2 - z1 - 178;
  o.push(...IAD.sw('limZ_top', 'mast', 0, move(xr + 2, yt, 41), rot(1, H), rot(2, PI)), ...IAD.sw('limZ_bottom', 'mast', -H, move(xr, yl, 3), rot(1, H), rot(2, H)));
  o.push(part('limZ_top_bracket', m => box(m, 7, 76, 36, M.alu, fx + 3.5, yt - 5, 41), null, 'mast'));
  o.push(part('limZ_bottom_bracket', m => { const c = yl - 2; m.in(g => g.slab([[-59, -18], [59, -18], [59, 60], [25, 60], [25, 19], [-25, 19], [-25, 42], [-59, 42]].map(([z, q]) => [-z, q]).reverse(), 0, 5, M.alu, { b: .5 }), move(fx, c, 0), rot(1, H)); screws(m, [[fx + 5, c + 48, 42], [fx + 5, c + 30, -42]], 6, rot(2, -H)); }, null, 'mast'));
  const cam = (n, P, f) => o.push(part(n, m => { m.in(g => g.slab(P.map(([z, q]) => [-z, q]).reverse(), 1, 14.5, M.red, { b: .6 }), rot(1, H)); f(m); }, null, 'slide'));
  cam('limZ_top_cam', [[14, 48], [36, 48], [36, 75], [15, 105], [14, 105]], m => { box(m, 19.4, 46, 22, M.red, -8.5, 74, 25); screws(m, [[14.5, 60, 25], [14.5, 86, 25]], 5, rot(2, -H)); });
  cam('limZ_bottom_cam', [[14, -110], [36, -110], [36, -129], [15, -159], [14, -159]], m => { box(m, 30, 10, 22, M.red, -1.5, -115, 25); screws(m, [[-9, -120, 25]], 5, rot(0, PI)); });
  return o;
};
/* alone: J1, J2, J3, Z top and Z bottom side by side; the cams stay where they are at 0 degrees */
window.STModel.MODELS.iad_limits = () => { const f = C.arm1.forward, l = C.arm2.length, h = D.hc, m = f + l + 76; return { parts: IAD.side(IAD.put(IAD.limitSwitches()), [['limJ1', [-330, 2520, 0]], ['limJ2', [f - 100, 2380, 0]], ['limJ3', [f + l + 60, 2870, 0]], ['limZ_top', [m, h - D.h2 - C.limits.z[0] + 156, 41]], ['limZ_bottom', [m, h - D.h2 - C.limits.z[1] - 170, 20]]], 300), r: 800, mid: [0, 0, 0], view: [-.35, .4], tags: [] }; };
})();
