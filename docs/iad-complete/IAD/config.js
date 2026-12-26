/* IAD: all sizes of the machine, the colors and the places of the joints. Load it after viewer.js, before the other IAD files.
   Units mm, Y up, X forward. The machine is drawn with J1 = J2 = J3 = 0 degrees, Z = 1500 and the gripper open. */
(() => {
'use strict';
const { mat, move, ID } = window.STModel.kit;
const IAD = window.STModel.IAD = window.STModel.IAD || {};
const C = IAD.CONFIG = {
  pose:    { z: 1500, jaw: 155 },                       // jaw = middle of a jaw from the center, open
  column:  { section: 400, post: 50, height: 2500, base: [650, 650, 20], top: [650, 650, 20], j1AboveTop: 76, bays: 6, bar: 30 },
  arm1:    { forward: 1750, rear: 890, depth: 223, width: 150, guideAt: 1250, flange: 550, flangeBolts: 16, channel: 40, trayEnd: 1230, plate: 8 },
  arm2:    { length: 1500, depth: 180, width: 140, taper: 320 },
  arm3:    { length: 2250, section: 120, slot: 44 },
  overall: 4335,
  cabinet: { at: [-4100, -1538] },                       // middle of the control cabinet on the floor, its front looks to +Z; no part of the arms reaches it
  winch:   { drumD: 200, drumL: 250, groove: 6.5, deadTurns: 3 },
  sheaves: { j2: 139, j3: 139, guide: 139 },
  rope:    { d: 6 },
  limits:  { j1: 170, j2: 120, j3: 180, z: [300, 2100] },
  teeth:   { j1a: 28, j1b: 72, j2a: 22, j2b: 80, j3a: 25, j3b: 60 },
  belts:   { pitch: 8, j1: [1280, 50], j2: [1040, 30], j3: [640, 20] },      // length, width
  floor:   { to: [-3500, -1653], from: 505, end: 3795 },    // cable protector: direction seen from the column, start and end
  /* changes for the real SEW motors: height or place of the output flange, thickness of the plate that carries the motor */
  motors:  { j1Plate: 15, j4Out: -210, j2Plate: 14, j3Plate: 12, j4Plate: 12, guardPlate: 5 },
  /* Baumer EAL580: height of the collar, teeth (5 mm pitch), distance shaft to shaft */
  enc:     { pitch: 5, belt: 10, j1: { n: 60, c: 112.5 }, j2: { n: 48, c: 92.5 }, j3: { n: 48, c: 92.5 }, j4: { z: 249 } },
  /* cable chain of the Z axis, igus E14.3.075.0: inside 38 x 19, outside 50 x 25, radius 75, link 30.5. x = its middle behind the mast, z of the moving and of the fixed strand, heights from the lower side of arm 2: fixed end, moving end below the middle of the carriage; len = links */
  chain:   { r: 75, w: 50, h: 25, pitch: 30.5, x: -89, zm: 115, zf: -35, fix: -1270, arm: -70, lanes: { a1: 4.5, a2: 14, tc: -4.5, ft: -13 } },
  /* limit switches: j1 = half angle between the two at the back, radius and height of the roller; j2 = half distance of the two, radius */
  sw:      { j1: { half: 6.7, r: 290, y: 2547.2 }, j2: { half: 40, r: 216 } }
};
const a = C.arm1, pr = n => n * C.belts.pitch / Math.PI / 2;
/* distance of two pulleys for a given belt length */
const centre = ([L], r1, r2) => { let c = (L - Math.PI * (r1 + r2)) / 2; for (let i = 0; i < 8; i++) c = (L - Math.PI * (r1 + r2) - (r2 - r1) ** 2 / c) / 2; return c; };
const D = IAD.D = { h1: a.depth / 2, h2: C.arm2.depth / 2, carrX: C.arm3.section / 2 + 40, toolX: 90, drumR: C.winch.drumD / 2, rr: C.rope.d / 2, rp: Object.fromEntries(Object.entries(C.teeth).map(([k, n]) => [k, pr(n)])) };
D.hc = C.column.height + C.column.j1AboveTop + D.h1;          // center line of the arms
D.overhang = Math.max(60, C.overall - (a.rear + a.forward + C.arm2.length));
D.C1 = centre(C.belts.j1, D.rp.j1a, D.rp.j1b); D.C2 = centre(C.belts.j2, D.rp.j2a, D.rp.j2b); D.C3 = centre(C.belts.j3, D.rp.j3a, D.rp.j3b);
D.drumY = D.h1 + 60 + D.drumR; D.yR = D.drumY + D.drumR + D.rr;                                     // rope line on arm 1
D.gR = C.sheaves.guide / 2; D.gY = D.yR - D.gR; D.R2 = C.sheaves.j2 / 2; D.B2y = D.yR + 3 * D.R2 + 50; D.line2 = D.B2y + D.R2; D.R3 = C.sheaves.j3 / 2; D.A3y = D.line2 - D.R3;
D.hy = (a.depth + 60) / 2; D.yb1 = C.column.height - 238; D.yb2 = -D.hy - 70; D.yb3 = D.h2 + 38;     // belt planes: j1 from the floor, j2 and j3 from the arms
D.mastTop = -D.h2 - 32; D.m2 = [-.82 * D.C2, .57 * D.C2]; D.m3 = [-.82 * D.C3, .57 * D.C3];         // motor places [x, z] from their joint
D.coil = C.winch.deadTurns + (C.limits.z[1] - C.pose.z) / (2 * Math.PI * (D.drumR + D.rr));         // turns of rope on the drum
/* bores of the hollow shafts (the cables run inside) and outside radius: J1, J2, J3 */
D.shaft = { j1: [28, 40], j2: [22, 35], j3: [20, 30] };
/* stubs of the motor adapters = bores of the driver pulleys (radius) */
D.stub = { j1: 15, j2: 11, j3: 11 };
/* heights from the floor: output flanges of the motors, and collar of the encoders J1 to J3 */
Object.assign(C.motors, { j1Out: D.yb1 - 40.5, j2Out: D.yb2 + D.hc - 29, j3Out: D.yb3 + D.hc + 36 });
C.enc.j1.y = D.yb1 - 88; C.enc.j2.y = D.yb2 + D.hc - 104; C.enc.j3.y = D.yb3 + D.hc + 101.5; C.sw.j2.y = D.yb2 + D.hc - 153;
/* colors of the page */
IAD.M = {
  paint: mat('#d2480c', .12, .4), alu: mat('#d3d8de', .9, .35), steel: mat('#c9cdd2', .95, .25), sew: mat('#5b6f84', .4, .4), black: mat('#1d1f22', .2, .6), rubber: mat('#141414', 0, .85),
  festo: mat('#2f80c4', .55, .32), rope: mat('#d2d6db', 1, .3), yellow: mat('#f2c200', .1, .5), red: mat('#d62d20', .1, .45), green: mat('#2fa85a', 0, .5), cabinet: mat('#c9cac4', .15, .6), glass: mat('#0d1b26', .3, .15),
  post: mat('#3c4248', .25, .45), brace: mat('#4a5158', .25, .45), plate: mat('#2f3438', .3, .5), graphite: mat('#33393f', .35, .5), guard: mat('#e9b800', .15, .5), white: mat('#eeeeee', 0, .6), label: mat('#f1f1ec', 0, .7),
  tray: mat('#aab2b9', .75, .45), carriage: mat('#9aa4ad', .7, .38), mast: mat('#b7bec6', .75, .4), sheave: mat('#a7b2bd', .8, .32), pulley: mat('#8f969d', .9, .35), drum: mat('#b9bfc5', .85, .35), grip: mat('#1b1b1b', 0, .9),
  sens: mat('#e2e2dc', 0, .6), power: mat('#e8761a', 0, .55), enc: mat('#2f8f4a', 0, .55), ft: mat('#8b9298', 0, .55), air: mat('#2a7fd4', .05, .35), air2: mat('#f0c61e', .02, .4), lim: mat('#7a4fb5', 0, .55), led: mat('#30ff70', 0, .3)
};
/* place of each link in the machine. Turn a joint = put a rot(1, angle) behind its move */
IAD.PLACE = {
  column: ID(), arm1: move(0, D.hc, 0), arm2: move(a.forward, D.hc, 0), mast: move(a.forward + C.arm2.length, D.hc, 0),
  slide: move(a.forward + C.arm2.length + D.carrX, D.hc - D.h2 - C.pose.z, 0)
};
})();
