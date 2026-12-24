/* SEW-EURODRIVE MOVIDRIVE modular MDP90A-0100: power supply module, 10 kW, 60 x 383 x 250 mm. Simplified model, written in code. The sizes were measured on the CAD file that SEW-EURODRIVE offers for download; that file and the logo of the maker are not included. The CAD file has no colors: they are chosen here. Load it after viewer.js and mda90a.js. MIT License. */
(() => {
'use strict';
const { H, Mesh, mat, move, rot, sewBow: bow, sewCase, sewClamps, sewPlug2: plug } = window.STModel.kit;
function sewMDP90A() {
  const b = new Mesh(), c = new Mesh(), BK = mat('#53565c', .05, .55), IN = mat('#8d949a', .7, .5), ZN = mat('#c9ced1', 1, .34), SC = mat('#9fa5a9', 1, .3), front = [[-230, -16.5], ...bow(-210, -61.86, 40, 150, 180), ...bow(-208, -323.42, 42, 180, 201), [-247.2, -338.5]];
  sewCase(b, { lid: c, supply: 1, flat: -202.5, low: -247.2, face: 7, front, side: [[-6, -16], [-210.5, -16], [-210.5, -16.5], ...front], win: [-12.5, 10.8, -236.8, -125.5, 4.5], dark: [[-12.2, 10.5, -160, -126, -246, 1], [-12.2, 10.5, -236, -194, -246, 1]] });
  const q = (P, n, k) => b.quad(...P, Array(4).fill(n), k);
  q([[-11.8, -210.5, -29.86], [40, -210.5, -29.86], [40, -202.5, -16], [-11.8, -202.5, -16]], [0, -.87, .5], IN); q([[40, -210.5, -29.86], [-11.8, -210.5, -29.86], [-11.8, -210.5, -16.5], [40, -210.5, -16.5]], [0, 1, 0], BK);
  q([[-15, -226, -16.5], [45, -226, -16.5], [45, -210.5, -16.5], [-15, -210.5, -16.5]], [0, 0, 1], BK); c.quad([-15, -230, -16.5], [45, -230, -16.5], [45, -226, -16.5], [-15, -226, -16.5], Array(4).fill([0, 0, 1]), BK); [[-15, -11.8], [41.8, 45]].forEach(([x, y]) => q([[x, -210.5, -16], [y, -210.5, -16], [y, -202.5, -16], [x, -202.5, -16]], [0, 0, 1], IN));
  plug(b, -6.04, 6.26, -185.5, -168.5, -16.1, -12); plug(b, -6.04, 6.26, -163.6, -146.6, -16.1, -12); plug(b, -7, 5, -139, -121, -16.1, -5); plug(b, -2.5, 15.5, -88, -65, -359.5, -338.4); plug(b, -2.5, 15.5, -114, -91, -359.5, -338.4);
  sewClamps(b, [-.5, 15, 0]);
  /* plate with two terminals for the protective conductor */
  b.box(15.5, -128.75, -347.8, 37, 1.5, 18.8, ZN); [12, 28].forEach(x => { b.in(m => { m.box(0, 0, .8, 13.5, 8, 1.5, SC, .2); m.rod(4, 1.5, 6.5, SC, 24, .4); m.rod(4, -4, -1, SC, 24, .2); }, move(x, -129.5, -350.3), rot(0, H)); b.in(m => m.box(0, 0, 0, 9.5, 1.5, 6, SC), move(x, -132.2, -343.6), rot(0, .31)); });
  return { parts: [{ mesh: b }, { mesh: c, id: 'cover' }], r: 255, mid: [15, -190, 125], view: [.6, .25], tags: [[[0, -181, 250], 'panel'], [[6, -359, 76], 'mains'], [[6, -359, 102], 'brake'], [[15, -7, 0], 'mount']] };
}
window.STModel.MODELS.sew_mdp90a_0100 = sewMDP90A;
})();
