/* IAD: names, colors and groups of the wires of wiring.js, for both pages. Load it after wiring.js. MIT License. */
(() => {
'use strict';
const IAD = window.STModel.IAD;
IAD.WIRE_INFO = {
  COL: { L1: '#6d4426', L2: '#202124', L3: '#8b9196', N: '#6fb0dc', pe: '#6aa52a', v24: '#c3261d', v0: '#24408c', sto: '#7a4fa3', sig: '#17181a', br: '#7a4a26', out: '#e07b1c', red: '#d42a22', grn: '#1f9d4d', wht: '#f2f2ee', gry: '#8a9096', ec: '#2f9e4f', ft: '#8b9298', cable: '#26282b', motor: '#e8701a' },
  NAME: { SUPPLY: 'Bijli ki line', X1: 'Terminal X1', X3: 'Terminal X3', X2: '0 V block X2', XPE: 'Earth block XPE', BAR: 'Earth bar', Q0: 'Main switch Q0', Q1: 'Breaker Q1', K1: 'Contactor K1', ND: 'Line choke', NF: 'Line filter', MDP: 'SEW supply MDP90A', BW: 'Braking resistor', AX1: 'SEW axis J1', AX2: 'SEW axis J2', AX3: 'SEW axis J3', AX4: 'SEW axis J4', F0: 'Breaker F0', F5: 'Breaker F5', F1: 'Breaker F1', F2: 'Breaker F2', F3: 'Breaker F3', F4: 'Breaker F4', F7: 'Breaker F7', F9: 'Fuse F9', PS1: '24 V supply 1', PS2: '24 V supply 2', UPS: 'UPS CU8130', PC: 'PC C6040', EL9550: 'EL9550', EK1100: 'EK1100', EK1110: 'EK1110', B1: 'Thermostat B1', FAN: 'Fan', KS: 'Safety relay PNOZ s4', S1: 'Emergency stop S1', S2: 'Reset S2', DI1: 'EL1859 no. 1', DI2: 'EL1859 no. 2', SI: 'EL1918', SO: 'EL2904 safe output', F8: 'Breaker F8', SITE: 'Building ki earth', DOORL: 'Baayan darwaza', DOORR: 'Daayan darwaza', BODY: 'Cabinet body', PLATE: 'Mounting plate', IAD: 'IAD ka column', AI: 'EL3072', P24A: 'EL9184 no. 1', P24B: 'EL9184 no. 2', S3: 'Handle ka button S3', S4: 'Enabling switch, baayan haath', S5: 'Enabling switch, daayan haath', B2: 'Pressure switch B2', B3: 'Magnetic switch, jaws khule', B4: 'Magnetic switch, jaws band', Y1: 'Valve Y1', TR: 'Transmitter DY510', WZ: 'Rope tension sensor', IFB: 'SCHUNK IFB-EC', FTS: 'Force sensor FTS-070', E1: 'Encoder J1', E2: 'Encoder J2', E3: 'Encoder J3', E4: 'Encoder J4', M1: 'Motor J1', M2: 'Motor J2', M3: 'Motor J3', M4: 'Motor J4', LS1: 'Limit J1 +', LS2: 'Limit J1 -', LS3: 'Limit J2 +', LS4: 'Limit J2 -', LS5: 'Limit J3', LS6: 'Limit Z upar', LS7: 'Limit Z neeche' },
  GROUP: [['Sab', () => 1], ['400 / 230 V', n => n < '100'], ['24 V', n => n >= '100' && n < '200' || /^3[67]/.test(n)], ['Safety', n => n[0] === '2' || /^33/.test(n)], ['Sensors', n => n[0] === '3' && !/^3[67]/.test(n)], ['Earth', n => n[0] === '4'], ['EtherCAT', n => n[0] === '5'], ['Motors', n => n[0] === '6']],
  /* air hoses: not in the list of the wires, but they can be chosen too */
  AIR: { cable_a1: ['A1', 'air', 'Valve Y1, port 4', 'Gripper, jaws khule', 'Air hose 8 mm', 'a1'], cable_a2: ['A2', 'air', 'Valve Y1, port 2', 'Gripper, jaws band', 'Air hose 8 mm', 'a2'], air_supply: ['A0', 'air', 'Regulator', 'Air block', 'Supply hose 8 mm'] }
};
/* doors of the cabinet: a = angle in degrees. bend() moves a point of a wire that goes to a door: 0 at the plate, with the whole angle on the door. side -1 = left */
const [CX, CZ] = IAD.CONFIG.cabinet.at, { move, on, rot, pt } = window.STModel.kit; IAD.DOORS = {
  most: 118, poses: 6, turn: (side, a) => on(move(CX + side * 599, 0, CZ + 251), rot(1, side * a * Math.PI / 180), move(-CX - side * 599, 0, -CZ - 251)),
  part: p => { const u = Math.max(0, Math.min(1, (p[2] - CZ + 168.5 - 130) / 205)); return u * u * (3 - 2 * u); }, bend: (p, side, a) => { const u = IAD.DOORS.part(p), q = pt(IAD.DOORS.turn(side, a), p); return p.map((v, i) => v + (q[i] - v) * u); },
  side: w => /^DOORR:/.test(w[2]) || /^DOORR:/.test(w[3]) ? 1 : /^(Q0|S2|FAN|DOORL):/.test(w[2]) || /^(Q0|S2|FAN|DOORL):/.test(w[3]) ? -1 : 0,
  /* lid of the box X40 on the column, hinge at the left */ lid: a => on(move(-77, 0, 421), rot(1, -a * Math.PI / 180), move(77, 0, -421))
};
/* number on the mark of a cable */
IAD.codeOf = c => { const L = IAD.WIRES.filter(w => w[5] === c).map(w => w[0]).sort(); return !L.length ? { a1: 'A1', a2: 'A2', supply: 'A0' }[c] || '' : L.length < 3 ? L.join('/') : L[0] + '\u2013' + L[L.length - 1]; };
})();
