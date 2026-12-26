/* IAD: the list of all connections of the machine. It is the only place where the wiring is written; cabinet.js draws it, the page shows it and the program of the last chapter takes its inputs and outputs from it.
   Points: 'part:terminal'. One row: [number, color, from, to, note]. Colors: L brown, N light blue, pe green-yellow, bk grey bl = black/grey phases, v24 red, v0 dark blue, sto violet, sig black, br brown, out orange.
   SEW X5, X6: operating instructions of the MDA90A. EL1918: 1/2 = input 1, 9/10 = input 2. EL3072 and EL9184 as in the stations of the book. The points of the PNOZ s4, the contacts of the emergency stop and of the contactor carry the usual numbers; their place on the drawn device is not the real one. */
window.STModel.IAD.WIRES = [
  /* ---- 400 V: supply, main switch Q0, breaker Q1, contactor K1, choke, filter, drives */
  ['001', 'L1', 'SUPPLY:L1', 'X1:L1'], ['002', 'L2', 'SUPPLY:L2', 'X1:L2'], ['003', 'L3', 'SUPPLY:L3', 'X1:L3'], ['004', 'N', 'SUPPLY:N', 'X1:N'], ['005', 'pe', 'SUPPLY:PE', 'X1:PE'],
  ['011', 'L1', 'X1:L1', 'Q0:1'], ['012', 'L2', 'X1:L2', 'Q0:3'], ['013', 'L3', 'X1:L3', 'Q0:5'], ['014', 'L1', 'Q0:2', 'X3:L1'], ['015', 'L2', 'Q0:4', 'X3:L2'], ['016', 'L3', 'Q0:6', 'X3:L3'],
  ['021', 'L1', 'X3:L1', 'Q1:1'], ['022', 'L2', 'X3:L2', 'Q1:3'], ['023', 'L3', 'X3:L3', 'Q1:5'], ['024', 'L1', 'Q1:2', 'K1:1L1'], ['025', 'L2', 'Q1:4', 'K1:3L2'], ['026', 'L3', 'Q1:6', 'K1:5L3'],
  ['027', 'L1', 'K1:2T1', 'ND:L1'], ['028', 'L2', 'K1:4T2', 'ND:L2'], ['029', 'L3', 'K1:6T3', 'ND:L3'], ['030', 'L1', 'ND:U', 'NF:L1'], ['031', 'L2', 'ND:V', 'NF:L2'], ['032', 'L3', 'ND:W', 'NF:L3'], ['033', 'cable', 'NF:LOAD', 'MDP:X1', 'shielded cable, L1 L2 L3 PE'], ['034', 'cable', 'MDP:X3', 'BW:R', 'shielded cable to the braking resistor on the roof'],
  /* ---- 230 V for the two power supplies: one phase each and N */
  ['041', 'L1', 'X3:L1', 'F0:1'], ['042', 'N', 'X1:N', 'F0:N'], ['043', 'L1', 'F0:2', 'PS1:L'], ['044', 'N', 'F0:N2', 'PS1:N'], ['045', 'L2', 'X3:L2', 'F5:1'], ['046', 'N', 'F0:N', 'F5:N'], ['047', 'L2', 'F5:2', 'PS2:L'], ['048', 'N', 'F5:N2', 'PS2:N'],
  /* ---- 24 V, supply 1: controller, sensors, safety, fan */
  ['101', 'v24', 'PS1:+', 'F1:1'], ['102', 'v24', 'F1:1', 'F2:1'], ['103', 'v24', 'F2:1', 'F3:1'], ['104', 'v24', 'F3:1', 'F4:1'], ['105', 'v24', 'F4:1', 'F7:1'], ['106', 'v0', 'PS1:-', 'X2:1'],
  ['111', 'v24', 'F1:2', 'UPS:1', 'Uin'], ['112', 'v0', 'X2:2', 'UPS:2'], ['113', 'pe', 'UPS:3', 'XPE:1'], ['114', 'cable', 'UPS:4-6', 'PC:24V', 'cable C9900-K903: 24 V, 0 V, shield'],
  ['121', 'v24', 'F2:2', 'EL9550:4', 'system supply Us'], ['122', 'v0', 'X2:3', 'EL9550:8'], ['123', 'v24', 'F3:2', 'EL9550:6', 'field supply Up'], ['124', 'v0', 'X2:4', 'EL9550:3'], ['125', 'v24', 'EL9550:1', 'EK1100:1'], ['126', 'v0', 'EL9550:5', 'EK1100:5'],
  ['131', 'v24', 'F4:2', 'B1:5', 'thermostat'], ['132', 'v24', 'B1:4', 'FAN:+', 'closes when it gets warm'], ['133', 'v0', 'FAN:-', 'X2:5'],
  /* ---- 24 V, supply 2: drives and motor brakes */
  ['141', 'v24', 'PS2:+', 'F8:1'], ['143', 'v24', 'F8:2', 'MDP:X5.24V', '24 V of the drives, behind breaker F8'], ['142', 'v0', 'PS2:-', 'MDP:X5.GND'],
  /* ---- safety: emergency stop -> PNOZ s4 -> STO of the four axes and contactor K1 */
  ['201', 'v24', 'F7:2', 'KS:A1'], ['202', 'v0', 'KS:A2', 'X2:6'], ['203', 'v24', 'F7:2', 'KS:33', 'for contactor K1 only'], ['204', 'sto', 'SO:1', 'KS:13', 'safe output 1: on only while the enabling switches are held'], ['205', 'sto', 'SO:5', 'KS:23', 'safe output 2'],
  ['211', 'sig', 'KS:S11', 'S1:11', 'emergency stop, channel 1', 'es'], ['212', 'sig', 'S1:12', 'KS:S12', '', 'es'], ['213', 'sig', 'KS:S21', 'S1:21', 'emergency stop, channel 2', 'es'], ['214', 'sig', 'S1:22', 'KS:S22', '', 'es'],
  ['221', 'sig', 'KS:S12', 'S2:13', 'reset button on the door'], ['222', 'sig', 'S2:14', 'K1:21', 'feedback: K1 must have opened'], ['223', 'sig', 'K1:22', 'KS:S34'],
  ['231', 'sto', 'KS:14', 'AX1:X6.1', 'F_STO_P1'], ['232', 'sto', 'AX1:X6.1', 'AX2:X6.1'], ['233', 'sto', 'AX2:X6.1', 'AX3:X6.1'], ['234', 'sto', 'AX3:X6.1', 'AX4:X6.1'],
  ['235', 'sto', 'KS:24', 'AX1:X6.3', 'F_STO_P2'], ['236', 'sto', 'AX1:X6.3', 'AX2:X6.3'], ['237', 'sto', 'AX2:X6.3', 'AX3:X6.3'], ['238', 'sto', 'AX3:X6.3', 'AX4:X6.3'],
  ['239', 'v0', 'X2:7', 'AX1:X6.2', 'F_STO_M'], ['240', 'v0', 'AX1:X6.2', 'AX2:X6.2'], ['241', 'v0', 'AX2:X6.2', 'AX3:X6.2'], ['242', 'v0', 'AX3:X6.2', 'AX4:X6.2'],
  ['243', 'sto', 'KS:34', 'BW:T1', 'temperature switch of the braking resistor'], ['246', 'sto', 'BW:T2', 'K1:A1', 'opens when the resistor is too hot: K1 falls'], ['244', 'v0', 'K1:A2', 'X2:8'], ['245', 'sig', 'KS:Y32', 'DI2:5', 'safety relay on'],
  /* ---- limit switches: 24 V from the second EL9184, contact 11-12 (NC) to the first EL1859 */
  ...[['LS1', 'J1 +', 'l1a'], ['LS2', 'J1 -', 'l1b'], ['LS3', 'J2 +', 'l2a'], ['LS4', 'J2 -', 'l2b'], ['LS5', 'J3', 'l3'], ['LS6', 'Z top', 'lt'], ['LS7', 'Z bottom', 'lb']].flatMap(([n, t, c], i) => [['30' + (i + 1), 'br', 'P24B:' + (i + 1), n + ':11', t, c], ['31' + (i + 1), 'sig', n + ':12', 'DI1:' + (i + 1), t, c]]),
  /* ---- tool: all through the box X30 on the slide and one cable */
  ['321', 'br', 'P24B:8', 'S3:13', 'button on the handle', 'tc'], ['322', 'sig', 'S3:14', 'DI2:1', '', 'tc'],
  ['323', 'br', 'P24A:7', 'B3:+', 'jaws open', 'tc'], ['324', 'sig', 'B3:OUT', 'DI2:3', '', 'tc'], ['325', 'v0', 'B3:-', 'P24A:15', '', 'tc'], ['326', 'br', 'P24A:8', 'B4:+', 'jaws closed', 'tc'], ['327', 'sig', 'B4:OUT', 'DI2:4', '', 'tc'], ['328', 'v0', 'B4:-', 'P24A:16', '', 'tc'],
  ['331', 'br', 'SI:1', 'S4:C', 'enabling switch, left hand', 'tc'], ['332', 'sig', 'S4:NO', 'SI:2', '', 'tc'], ['333', 'br', 'SI:9', 'S5:C', 'enabling switch, right hand', 'tc'], ['334', 'sig', 'S5:NO', 'SI:10', '', 'tc'],
  /* ---- air: pressure switch and valve on the plate beside the cabinet */
  ['341', 'br', 'P24A:6', 'B2:br', 'pressure switch', 'ps'], ['342', 'sig', 'B2:bk', 'DI2:2', '', 'ps'], ['343', 'v0', 'B2:bl', 'P24A:14', '', 'ps'], ['344', 'out', 'DI2:9', 'Y1:1', 'valve: 1 = open the jaws', 'vl'], ['345', 'v0', 'Y1:2', 'P24B:9', '', 'vl'],
  /* ---- rope tension: load cell, transmitter, analog input */
  ['351', 'red', 'TR:E+', 'WZ:E+', 'load cell', 'ts'], ['352', 'sig', 'TR:E-', 'WZ:E-', '', 'ts'], ['353', 'grn', 'WZ:S+', 'TR:S+', '', 'ts'], ['354', 'wht', 'WZ:S-', 'TR:S-', '', 'ts'], ['355', 'v24', 'AI:3', 'F9:1'], ['356', 'v24', 'F9:2', 'TR:P+'], ['357', 'v0', 'AI:11', 'TR:P-'], ['358', 'out', 'TR:I', 'AI:13', '4 to 20 mA'], ['359', 'gry', 'TR:G', 'AI:9'],
  /* ---- 24 V of the encoders and of the box of the force sensor */
  ...[1, 2, 3, 4].flatMap(i => [['36' + i, 'br', 'P24A:' + i, 'E' + i + ':+', 'encoder J' + i, 'p' + i], ['37' + i, 'v0', 'E' + i + ':-', 'P24A:' + (i + 8), '', 'p' + i]]), ['365', 'br', 'P24A:5', 'IFB:+', 'box X40 on the column', 'p5'], ['375', 'v0', 'IFB:-', 'P24A:13', '', 'p5'],
  /* ---- protective earth */
  ['401', 'pe', 'X1:PE', 'BAR:1'], ['402', 'pe', 'XPE:2', 'BAR:2'], ['403', 'pe', 'PS1:PE', 'XPE:3'], ['404', 'pe', 'PS2:PE', 'XPE:4'], ['405', 'pe', 'X2:9', 'XPE:5', '0 V to earth, once'], ['406', 'pe', 'PC:PE', 'XPE:6'], ['407', 'pe', 'MDP:PE', 'BAR:5'], ['408', 'pe', 'AX1:PE', 'BAR:6'], ['409', 'pe', 'AX2:PE', 'BAR:7'], ['410', 'pe', 'AX3:PE', 'BAR:8'], ['411', 'pe', 'AX4:PE', 'BAR:9'], ['412', 'pe', 'ND:PE', 'BAR:3'], ['413', 'pe', 'NF:PE', 'BAR:4'], ['414', 'pe', 'SITE:PE', 'BAR:10', 'second earth from the building, 10 mm2'], ['415', 'pe', 'BAR:11', 'DOORL:PE', 'left door'], ['416', 'pe', 'BAR:12', 'DOORR:PE', 'right door'], ['417', 'pe', 'BAR:13', 'BODY:PE', 'cabinet body'], ['418', 'pe', 'BAR:14', 'PLATE:PE', 'mounting plate'], ['419', 'pe', 'BAR:15', 'IAD:PE', 'column of the IAD, 10 mm2', 'pe'],
  /* ---- EtherCAT, one line; and the motor cables */
  ['501', 'ec', 'PC:LAN2', 'EK1100:X1', 'EtherCAT'], ['502', 'ec', 'EK1110:X1', 'E1:IN', '', 'ec0'], ['503', 'ec', 'E1:OUT', 'E4:IN', '', 'ec1'], ['504', 'ec', 'E4:OUT', 'E2:IN', '', 'ec2'], ['505', 'ec', 'E2:OUT', 'E3:IN', '', 'ec3'], ['506', 'ec', 'E3:OUT', 'IFB:IN', '', 'ec4'], ['507', 'ec', 'IFB:OUT', 'MDP:X30', 'then from module to module', 'ec5'], ['508', 'ft', 'FTS:M8', 'IFB:SENSOR', 'cable FTS C-M8-M12-15', 'ft'],
  ...[1, 2, 3, 4].map(i => ['60' + i, 'motor', 'AX' + i + ':X2', 'M' + i + ':plug', 'hybrid cable: motor, brake, encoder', 'm' + i])
];
