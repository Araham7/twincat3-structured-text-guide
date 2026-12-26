/* IAD: tool on the Z slide: bracket, force sensor SCHUNK FTS-070, handle, gripper SCHUNK PHL 50-060-S (all from ../IAD/tool.js of the book), two enabling switches IDEC HE1B-M1N in the grips, two magnetic switches SCHUNK MMS 22 and the box where the cables of the tool meet. Origin = front of the carriage on the Z axis. */
(() => {
'use strict';
const { H, PI, bk, move, on, rot, rr, circ, m8elbow } = window.STModel.kit;
const IAD = window.STModel.IAD, { D, M, K } = IAD, { box, cyl, gland, screws, part } = K;
IAD.TOOLBOX = [-9, 62, 150];                        // middle of the junction box
/* n = name of the line in cable-lines.js; without that file the draft is drawn */
const way = (m, L, r, k, q, n) => { const d = bk.bend(L, q); (IAD.DRAFT = IAD.DRAFT || {})[n] = [d, r]; K.skin(m, IAD.LINES && !IAD.raw && IAD.LINES[n] || d, r, k, 12); };
/* the head of a magnetic switch without the loop of cable and the plug of its model: these are drawn where they belong */
const head = () => { const s = window.STModel.MODELS.schunk_mms22().parts[0].mesh, v = []; for (let i = 0; i < s.v.length; i += 33) if ([0, 11, 22].every(j => s.v[i + j] <= 12.1 && Math.abs(s.v[i + j + 1]) < 3)) v.push(...s.v.slice(i, i + 33)); return Object.assign(new window.STModel.kit.Mesh(), { v, d: s.d.filter(t => t.s !== 'M8') }); };
IAD.gripper = () => [
  ...window.STModel.MODELS.iad_tool().parts.filter(p => !p.thin && !/^hose/.test(p.id)).map(p => ({ ...p, id: 'tool_' + p.id })),
  ...[1, -1].flatMap((s, i) => IAD.real('idec_he1b', 'enable_' + (i + 1), 'slide', move(90, 8 - 18.6, s * 170), rot(1, H), rot(0, H))),
  { mesh: head(), id: 'magnet_open', link: 'slide', base: on(move(159.4, -152.3, 118), rot(1, H)) }, { mesh: head(), id: 'magnet_closed', link: 'slide', base: on(move(159.4, -179, 62), rot(1, H)) },
  part('ftSensor_plug', m => m.in(m8elbow, move(-31.4, 0, 11.4), rot(1, -H), move(0, 0, 2.8)), on(move(90, -90, 0), rot(0, -H))),
  /* the two magnetic switches: cable in the slot, plug M8 screwed into the socket of the next cable, both held by a clamp under the front lip */
  part('magnetPlugs', m => {
    const plug = (x, L) => { const y = -119; way(m, [...L, [x, y, 14], [x, y, -2]], 1.1, M.black, 9, 's' + x);
      m.in(g => { g.turn([[1.2, 0], [3.4, 3], [4.6, 5], [4.6, 18], [0, 18]], M.steel, 28); g.text('M8', 0, 0, 0, .1); g.d.pop(); /* knurled nut and body of the socket */ g.turn([[4, 18], [5.4, 18.4], [5.4, 27.6], [4.9, 28], [4.9, 40], [3.2, 46], [2.3, 50], [1.7, 50]], M.black, 28); for (let i = 0; i < 18; i++) g.in(q => q.box(5.4, 0, 23, .7, .7, 8, M.black), rot(2, i / 9 * PI)); }, move(x, y, 0), rot(1, PI)); };
    plug(172, [[159.8, -152.3, 107], [159.8, -152.3, 52], [172, -134, 30]]); plug(184, [[159.8, -179, 51], [159.8, -179, 36], [177, -150, 26], [184, -130, 22]]);
    box(m, 24, 16, 8, M.graphite, 178, -118, -12); screws(m, [[178, -126, -12]], 3, rot(0, PI));
  }),
  /* cables of the tool: the handle (two enabling switches, button) through its tube, the two magnetic switches under the bracket and across the front of the carriage; all to the box X30 */
  part('toolWires', m => {
    m.in(q => { q.rod(6, 0, 5, M.black, 20, .5); q.rod(4.6, 5, 11, M.black, 16, .8); }, move(76, 8, 62), rot(1, -H)); way(m, [[70, 8, 62], [36, 8, 62], [10, -52, 100], [-9, -52, 134], [-9, 22, 134]], 3, M.graphite, 32, 'th');
    way(m, [[172, -119, -44], [172, -119, -76], [160, -104, -92], [24, -104, -92], [24, 16, -92], [24, 16, 60], [12, 0, 122], [-9, -46, 157], [-9, 22, 157]], 1.7, M.black, 22, 't1'); way(m, [[184, -119, -44], [184, -119, -80], [168, -98, -96], [18, -98, -96], [18, 22, -96], [18, 22, 60], [8, 6, 126], [-9, -42, 161], [-9, 22, 161]], 1.7, M.black, 22, 't2');
    [130, 60].forEach(x => { box(m, 9, 3, 16, M.black, x, -108.5, -93); box(m, 5, 13, 2, M.black, x, -102, -89.2); box(m, 5, 2, 9, M.black, x, -95.4, -93); box(m, 5, 13, 2, M.black, x, -102, -98.6); }); [-50, 40].forEach(z => { box(m, 3, 16, 9, M.black, 1.5, 19, z); box(m, 28, 2, 5, M.black, 14, 12.8, z); box(m, 28, 2, 5, M.black, 14, 25.2, z); box(m, 2, 14, 5, M.black, 27, 19, z); });
  }),
  /* push-in elbows of the gripper: port A (opens, left) looks to the back, port B (closes, right) looks up; the two ports at the other end are closed with screw plugs */
  part('toolHoses', m => { [-1, 1].forEach(a => m.in(g => { g.turn([[9.4, 0], [9.4, 1.6], [8.8, 2.2], [4.2, 2.2], [4.2, .5], [0, .5]], M.steel, 32); g.in(q => q.rod(4, .4, .7, M.black, 6)); }, move(90 + a * 32.5, -155.4, -211.2), rot(1, PI))); [-1, 1].forEach(a => { const x = 90 + a * 32.5, y = -155.4; m.in(g => { g.slab(circ(9.6, 6), 0, 7, M.steel, { b: .6 }); g.rod(7.4, 7, 18, M.black, 28, .6); }, move(x, y, 211.2)); m.in(g => { g.rod(7.4, -7.4, 12, M.black, 28, .6); g.turn([[5.6, 12], [5.6, 13.6], [7, 14], [7, 15.6], [6.6, 16], [4.1, 16]], M.festo, 28); }, move(x, y, 232), ...(a > 0 ? [rot(0, -H)] : [rot(1, -H)])); }); }),
  part('toolBox', m => { const [x, y, z] = IAD.TOOLBOX; box(m, 34, 90, 64, M.graphite, x, y, z); box(m, 4, 90, 82, M.carriage, x - 19, y, z - 5); m.in(g => { g.text('X30', 0, 26, 0, 11, '#ffffff'); g.text('TOOL', 0, 12, 0, 8, '#ffffff'); }, move(x + 17.2, y, z), rot(1, H)); [[-26, -36], [26, -36], [-26, 36], [26, 36]].forEach(([a, b]) => screws(m, [[x + 17, y + b, z + a]], 3, rot(2, -H))); gland(m, 3.5, 1, move(x, y + 45, 134)); [[3, 134], [3.6, 159]].forEach(([r, q]) => gland(m, r, 1, move(x, y - 45, q), rot(0, PI))); })
];
window.STModel.MODELS.iad_gripper = () => ({ parts: IAD.put(IAD.gripper(), 'slide'), r: 330, mid: [3440, 935, 0], view: [.75, .25], tags: [] });
})();
