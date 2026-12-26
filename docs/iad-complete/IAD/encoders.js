/* IAD: four Baumer encoders EAL580. J1, J2 and J3 sit beside the hollow shaft and are driven 1 : 1 by a small toothed belt, the 4th sits on the end of the winch drum. Load it after Baumer/eal580.js. */
(() => {
'use strict';
const { H, PI, TAU, circ, move, on, rot } = window.STModel.kit;
const IAD = window.STModel.IAD, { CONFIG: C, D, M, K } = IAD, { cyl, screws, flat, plate, pulley, phase, belt, part } = K;
/* place of each encoder: z of the model = its shaft */
IAD.encoderPlace = () => {
  const e = C.enc, q = e.j1.c / Math.SQRT2, dn = on(rot(0, H), rot(2, H));                     // dn: shaft down, plugs to -X
  return {
    j1: { link: 'column', base: on(move(q, e.j1.y, q), rot(1, .75 * PI), rot(0, -H), rot(2, PI)) },             // shaft up, plugs along the column wall
    j2: { link: 'arm1', base: on(move(C.arm1.forward - e.j2.c, e.j2.y - D.hc, 0), rot(0, -H), rot(2, PI)) }, j3: { link: 'arm2', base: on(move(C.arm2.length, e.j3.y - D.hc, -e.j3.c), dn) },
    j4: { link: 'arm1', base: on(move(-C.arm1.rear, D.drumY, e.j4.z), rot(0, PI)) }                            // shaft to the drum, plugs down
  };
};
IAD.encoders = () => {
  const E = C.enc, P = IAD.encoderPlace(), enc = window.STModel.MODELS.enc().parts, o = [], h = [circ(18.3, 32)], bh = E.belt + 2;
  for (const j of ['j1', 'j2', 'j3', 'j4']) o.push(...enc.map(p => ({ ...p, id: j + '_enc_' + (p.id || 'body'), link: P[j].link, base: on(P[j].base, ...(p.base ? [p.base] : [])) })));
  const toothed = (m, n, bore) => pulley(m, n, bh, M.alu, true, bore, E.pitch, 0), rad = n => n * E.pitch / TAU, ph = (w, n, c) => phase(w, rad(n), rad(n), c, E.pitch), drive = (n, c) => part('b', m => belt(m, rad(n), rad(n), c, E.belt, E.pitch, 1.6, 1.9)).mesh;
  /* belt drive from the hollow shaft (at x, on link mov) to the encoder on link fix; g = direction, yc = belt plane */
  const set = (j, w, p, b, x, yc, yw, g, mov, fix, xm) => { const { n, c } = E[j], q = on(move(x, yc, 0), rot(1, g)); o.push({ mesh: w, id: j + '_enc_wheel', link: mov, base: on(move(xm, yw, 0), rot(1, g + ph(1, n, c))) }, { mesh: p, id: j + '_enc_pulley', link: fix, base: on(q, move(c, 0, 0), rot(1, ph(2, n, c))) }, { mesh: b, id: j + '_enc_belt', link: fix, base: q }); };
  const wh = (n, bore) => part('w', m => toothed(m, n, bore)).mesh, hc = D.hc, n2 = E.j2.n, p2 = wh(n2, 5), b2 = drive(n2, E.j2.c);
  set('j1', wh(E.j1.n, D.shaft.j1[1]), wh(E.j1.n, 5), drive(E.j1.n, E.j1.c), 0, E.j1.y + 12, E.j1.y + 12 - hc, -PI / 4, 'arm1', 'column', 0);
  set('j2', wh(n2, D.shaft.j2[1]), p2, b2, C.arm1.forward, E.j2.y + 12 - hc, E.j2.y + 12 - hc, PI, 'arm2', 'arm1', 0);
  set('j3', wh(n2, D.shaft.j3[1]), p2, b2, C.arm2.length, E.j3.y - 16 - hc, E.j3.y - 16 - hc, H, 'mast', 'arm2', 0);
  /* brackets: J1 on the corner post of the column, J2 on the bracket of the J2 switches, J3 on two posts on the tip of arm 2 */
  const q = E.j1.c / Math.SQRT2, u = 150 * Math.SQRT2 - E.j1.c;
  o.push(part('j1_enc_bracket', m => flat(m, [[-34, -34], [u + 34, -34], [u, 0], [u + 34, 34], [-34, 34]], -10, -2, M.alu, 0, h), on(move(q, E.j1.y, q), rot(1, -PI / 4)), 'column'));
  o.push(part('j2_enc_bracket', m => { const a = E.j2.c - C.sw.j2.r - 43.2, y = E.j2.y - hc; flat(m, [[a, -88], [36, -88], [36, 88], [a, 88], [a, 74], [-46, 74], [-46, -74], [a, -74]], y - 10, y - 2, M.alu, 0, h); }, move(C.arm1.forward - E.j2.c, 0, 0), 'arm1'));
  o.push(part('j3_enc_bracket', m => { const y = E.j3.y - hc + 2, foot = D.h2 + 10, z = -E.j3.c; flat(m, [[-58, 21], [58, 21], [58, -14], [34, -33], [-34, -33], [-58, -14]].map(([a, b]) => [a, z + b]), y, y + 8, M.alu, .5, [circ(18.3, 32, 0, z)]); [48, -48].forEach(a => { cyl(m, 6, y - foot, M.steel, a, (y + foot) / 2, z + 11); screws(m, [[a, y + 8, z + 11]], 5); }); }, move(C.arm2.length, 0, 0), 'arm2'));
  /* winch: stub on the drum, coupling, plate on four spacers */
  const AT = move(-C.arm1.rear, D.drumY, 0), z = E.j4.z, w = C.winch.drumL / 2 + 26;
  o.push(part('j4_enc_coupling', m => { cyl(m, 6, 12, M.steel, 0, 0, 213, 'z'); cyl(m, 12, 9, M.alu, 0, 0, 214.5, 'z'); cyl(m, 11, 7, M.red, 0, 0, 222.5, 'z'); cyl(m, 12, 9, M.alu, 0, 0, 230.5, 'z'); }, AT, 'arm1'));
  o.push(part('j4_enc_bracket', m => { plate(m, [[-52, -100], [52, -100], [52, 66], [-52, 66]], z + 2, z + 10, M.alu, .5, h); [[43, 56], [43, -90], [-43, 56], [-43, -90]].forEach(([a, b]) => { cyl(m, 6, z + 2 - w, M.steel, a, b, (z + 2 + w) / 2, 'z'); screws(m, [[a, b, z + 10]], 5, rot(0, H)); }); }, AT, 'arm1'));
  return o;
};
/* alone: the four side by side, J1 to J4 */
window.STModel.MODELS.iad_encoders = () => { const { forward: f } = C.arm1, l = C.arm2.length, y = D.hc; return { parts: IAD.side(IAD.put(IAD.encoders()), [['j1_', [60, C.enc.j1.y, 60]], ['j2_', [f - 50, C.enc.j2.y, 0]], ['j3_', [f + l, y + 180, -50]], ['j4_', [-C.arm1.rear, y + D.drumY, 230]]], 260), r: 480, mid: [0, 0, 0], view: [.5, .35], tags: [] }; };
})();
