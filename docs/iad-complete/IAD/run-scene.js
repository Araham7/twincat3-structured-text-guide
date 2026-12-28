/* IAD that moves: the place of every link for the joints J1, J2, J3 and the height of the slide; rope, drum, cable chain, jaws and boxes. The shapes come from iad-run.bin (made by run/bake.js). Load it after config.js. MIT License. */
(() => {
'use strict';
const S = window.STModel, { ID, move, on, rot, size, PI, TAU } = S.kit, IAD = S.IAD, { CONFIG: C, D } = IAD, X2 = C.arm1.forward, X3 = X2 + C.arm2.length, RAD = PI / 180, F0 = C.chain.fix, c = C.chain;
IAD.unpack = async b => { const u = new Uint8Array(b); if (u[0] === 0x1f && u[1] === 0x8b) b = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return b; };
IAD.scene = bin => {
  const n0 = new DataView(bin).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, n0))), v0 = 4 + n0, i0 = v0 + head.vertices, B = {}, FIT = {};
  for (const [k, p] of Object.entries(head.parts)) { B[k] = { data: new Uint8Array(bin, v0 + p.v, p.nv * 16), idx: new Uint8Array(bin, i0 + p.i, p.n * (p.wide ? 4 : 2)), n: p.n, big: p.big, wide: p.wide }; const s = p.s; FIT[k] = new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, ...p.mid, 1]); }
  /* limit switches: angle of the lever for the place of the joint, from the table of bake.js */
  const LV = head.levers.map(l => ({ ...l, base: new Float32Array(l.base) })), way = { limJ1: q => q[0], limJ2: q => q[1], limJ3: (q, l) => { const w = ((q[2] % 360) + 360) % 360; return l.b > l.a ? w : w - 360; }, limZ_: q => q[3] };
  const levers = q => { const o = {}; for (const l of LV) { const x = way[l.id.slice(0, 5)](q, l), n = l.T.length - 1, u = (x - l.a) / (l.b - l.a) * n; if (u <= 0) { o[l.name] = 0; continue; } const i = Math.min(n - 1, Math.floor(u)), f = Math.min(1, u - i); o[l.name] = u > n + 2 ? 0 : l.T[i] + (l.T[i + 1] - l.T[i]) * f; } return o; };
  const single = Object.entries(head.parts).filter(([, p]) => p.link).map(([k, p]) => [k, p.link, on(new Float32Array(p.base), ID())]), n = head.links;
  /* cable chain: b = lowest point of the loop, its length stays the same */
  const la = PI * c.r, zc = (c.zm + c.zf) / 2, tot = C.limits.z[1] - c.arm + 30 + la, chain = z => { const Z = z - D.hc + D.h2 + c.arm, b = (F0 + Z - (F0 + C.limits.z[1] - c.arm + 30)) / 2, l1 = Z - b, o = []; for (let i = 0; i < n; i++) { const q = (i + .5) * tot / n, [y, zz, a] = q < l1 ? [-D.h2 + Z - q, c.zm, 0] : q < l1 + la ? [-D.h2 + b - c.r * Math.sin((q - l1) / c.r), zc + c.r * Math.cos((q - l1) / c.r), (q - l1) / c.r] : [-D.h2 + b + q - l1 - la, c.zf, PI]; o.push(on(move(c.x, y, zz), rot(0, a), FIT.one)); } return o; };
  /* rope: a helix that turns with the drum, only the part that is wound up is drawn */
  const g = C.winch.groove, z0 = -C.winch.drumL / 2 + 9, wound = z => C.winch.deadTurns + (C.limits.z[1] - (D.hc - D.h2 - z)) / (TAU * (D.drumR + D.rr));
  const between = (a, b) => { const d = b.map((x, i) => x - a[i]), l = Math.hypot(...d), w = d.map(x => x / l), s = Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0], u = [s[1] * w[2] - s[2] * w[1], s[2] * w[0] - s[0] * w[2], s[0] * w[1] - s[1] * w[0]], q = Math.hypot(...u), e = u.map(x => x / q), v = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]]; return new Float32Array([...e, 0, ...v, 0, ...d, 0, ...a, 1]); };
  const frames = (q1, q2, q3, z) => { const arm1 = on(move(0, D.hc, 0), rot(1, q1 * RAD)), arm2 = on(arm1, move(X2, 0, 0), rot(1, q2 * RAD)), mast = on(arm2, move(X3 - X2, 0, 0), rot(1, q3 * RAD)); return { column: ID(), arm1, arm2, mast, slide: on(mast, move(D.carrX, z - D.hc, 0)) }; };
  /* links of the chain are worked out again only when the slide has moved */ let zl = null, links = null;
  /* what is drawn for one pose: list of [buffer, matrix, corners]; the near parts first, so that hidden points cost nothing */
  const put = {}, list = (s, F) => {
    const o = [], add = (k, m, q) => o.push(q === undefined ? [B[k], on(m, FIT[k])] : [B[k], on(m, FIT[k]), q]), turns = wound(s.q[3]), da = PI / 2 + turns * TAU, T = C.teeth, dyn = { j1DriverPulley: rot(1, s.q[0] * RAD * T.j1b / T.j1a), j2DriverPulley: rot(1, s.q[1] * RAD * T.j2b / T.j2a), j3DriverPulley: rot(1, s.q[2] * RAD * T.j3b / T.j3a), winchDrum: rot(2, da) }, jaw = move(60 * s.jaw, 0, 0);
    for (const k of ['slide', 'mast', 'arm2', 'arm1', 'column']) add(k, F[k]); for (const k of ['slide', 'mast', 'arm2', 'arm1', 'column']) add('sw_' + k, F[k]); { const A = levers(s.q), done = {}; for (const l of LV) { const a = A[l.name]; if (done[l.id] !== undefined && !a) continue; done[l.id] = 1; (put[l.id] = [on(F[l.link], l.base, rot(2, a * RAD))]); } for (const k in put) { add('lever', put[k][0]); add('roller', put[k][0]); } } add('room', ID()); for (const [k, l, m] of single) add(k, on(F[l], m, dyn[k] || jaw));
    add('helix', on(F.arm1, move(-C.arm1.rear, D.drumY, 0), rot(2, da)), Math.min(B.helix.n, Math.round(turns * head.U) * head.seg * 6)); add('stick', on(F.arm1, between([-C.arm1.rear, D.yR, z0 + turns * g], [C.arm1.guideAt, D.yR, 0]))); add('stick', on(F.mast, between([0, D.A3y, 0], [0, s.q[3] - D.hc + 236, 0])));
    if (s.stand) { const [x, y, z, a] = s.stand, m = on(move(x, 0, z), rot(1, a)); add('step', on(m, size(1, Math.max(1, y - 30), 1))); add('top', on(m, move(0, y - 2, 0))); } s.box.forEach((b, i) => add('box' + i, on(move(b[0], b[2], -b[1]), rot(1, b[3] * RAD)))); if (zl === null || Math.abs(zl - s.q[3]) > .05) { zl = s.q[3]; links = chain(zl); } for (const m of links) o.push([B.one, on(F.mast, m)]); return o;
  };
  /* roller of a switch in the world, and the frame of its link */ const at = (id, F) => { const l = LV.find(x => x.id === id); return [S.kit.pt(on(F[l.link], l.base), [0, 40, 43]).slice(0, 3), F[l.link]]; };
  return { frames, list, levers, at, touch: Object.fromEntries(LV.map(l => [l.name, l.a + (l.b - l.a) * l.T.findIndex(x => x) / (l.T.length - 1)])) };
};
})();
