/* IAD: the devices a person can choose in the running machine: which parts belong together, name, order code and job. Load it after config.js. MIT License.
   One row: [key, parts (regular expression), rank, name, order code, job]. Rank 1 = main device, 2 = other device, 3 = frame: large and only a background. A text = the same in all languages, else [Hindi, English, Hinglish].
   Order codes are those of the parts list (docs/book/model/IAD-Parts-To-Buy) and of the 3D models; '' = made to drawing or not chosen yet. */
(() => {
'use strict';
const IAD = window.STModel.IAD, made = '', L = [], add = (...r) => L.push(r);
const per = (t, ...a) => [0, 1, 2].map(i => t[i].replace(/\{(\d)\}/g, (_, n) => Array.isArray(a[n]) ? a[n][i] : a[n]));
/* ---- column and arms */
add('column', '^(basePlate|posts|bracing|topPlate|columnClips|j1MotorPlate)$', 3, ['Column', 'Column', 'Column'], made, ['पूरी machine इसी पर खड़ी है', 'Carries the whole machine', 'Poori machine isi par khadi hai']);
add('anchor', '^anchor', 2, 'Anchor bolts', 'Hilti HST3 M20', ['Column को concrete में कसते हैं', 'Hold the column in the concrete', 'Column ko concrete mein kaste hain']);
add('slewing', '^slewingRing', 2, 'Slewing ring J1', 'Schaeffler VLU200414', ['Arm-1 इसी पर घूमता है और इसी पर टिका है', 'Arm 1 turns and rests on it', 'Arm-1 isi par ghoomta hai aur isi par tika hai']);
add('j1brg', '^j1Bearing', 2, 'Bearings J1', 'SKF 6016-2RS1 (2)', ['J1 की खोखली shaft को सीधा रखते हैं', 'Guide the hollow shaft of J1', 'J1 ki khokhli shaft ko seedha rakhte hain']);
for (const [j, code, a, b] of [['j1', 'Gates 1280-8MGT3-50', 28, 72], ['j2', 'Gates 1040-8MGT3-30', 22, 80], ['j3', 'Gates 640-8MGT3-20', 25, 60]]) add(j + 'belt', `^${j}(Belt|DriverPulley|DrivenPulley)`, 2, `Belt ${j.toUpperCase()}`, code + `, ${a}:${b}`, per(['Motor की चाल {0} तक ले जाती है, {1} से {2} दाँत', 'Takes the motion of the motor to {0}, {1} to {2} teeth', 'Motor ki chaal {0} tak le jaati hai, {1} se {2} teeth'], j.toUpperCase(), a, b));
add('stop', '^stop', 2, 'Hard stop J1', 'Ganter GN 352-50-30-M10-S-55 (2)', ['Limit switch fail हो तो Arm-1 को यहीं रोकता है', 'Stops arm 1 if the limit switch fails', 'Limit switch fail ho to Arm-1 ko yahin rokta hai']);
add('estop', '^estop', 1, 'Emergency stop S1', 'Schneider XALK178G', ['दबाओ तो safety relay सारी motors बंद करता है', 'Press it: the safety relay stops all motors', 'Dabao to safety relay saari motors band karta hai']);
add('ifb', '^x40_(ifb|plugs)', 1, ['Force sensor का interface box', 'Interface box of the force sensor', 'Force sensor ka interface box'], 'SCHUNK FTS IFB-EC', ['Force sensor का signal EtherCAT में बदलता है', 'Turns the signal of the force sensor into EtherCAT', 'Force sensor ka signal EtherCAT mein badalta hai']);
add('x40', '^x40_(box|lid)', 2, 'Box X40', '', ['Interface box को धूल और चोट से बचाता है', 'Protects the interface box', 'Interface box ko dhool aur chot se bachata hai']);
add('floorduct', '^cableTray', 3, ['ज़मीन का cable protector', 'Cable protector on the floor', 'Zameen ka cable protector'], '', ['Cabinet से column तक cables को ढकता है', 'Covers the cables from the cabinet to the column', 'Cabinet se column tak cables ko dhakta hai']);
add('j1shaft', '^j1(Shaft|Flange|Lug)', 2, 'Shaft J1', made, ['Arm-1 को घुमाती है, cables इसके अंदर से जाती हैं', 'Turns arm 1, the cables run inside', 'Arm-1 ko ghumati hai, cables iske andar se jaati hain']);
add('arm1', '^(boom|armTrays)', 3, 'Arm-1', made, ['Column से J2 तक का arm', 'Arm from the column to J2', 'Column se J2 tak ka arm']);
add('j2fork', '^j2(Housing|Retainers|Spacers|MotorPlate)', 3, 'Fork J2', made, ['Arm-2 की shaft को पकड़ता है', 'Holds the shaft of arm 2', 'Arm-2 ki shaft ko pakadta hai']);
add('j2brg', '^j2(Bearing|Thrust)', 2, 'Bearings J2', 'SKF 6014-2RS1 (2), 51114 (2)', ['Arm-2 का वज़न और घूमना सँभालते हैं', 'Carry the weight and the turning of arm 2', 'Arm-2 ka wazan aur ghoomna sambhalte hain']);
add('j2shaft', '^j2Shaft', 2, 'Shaft J2', made, ['Arm-2 को घुमाती है, cables इसके अंदर से जाती हैं', 'Turns arm 2, the cables run inside', 'Arm-2 ko ghumati hai, cables iske andar se jaati hain']);
for (const [k, r, n] of [['sheave1', '^guidePulley', 'Rope pulley 1'], ['sheave2', '^j2SheaveA', 'Rope pulley 2'], ['sheave3', '^j2Tower', 'Rope pulley 3'], ['sheave4', '^j3SheaveA', 'Rope pulley 4']]) add(k, r, 2, n, 'Tractel CSB012', ['Rope को मोड़कर आगे ले जाती है', 'Guides the rope round the bend', 'Rope ko modkar aage le jaati hai']);
add('winch', '^winch', 1, 'Winch', 'SKF SY 35 TF (2)', ['Drum पर rope लपेटकर tool को ऊपर नीचे करती है', 'Winds the rope on its drum and lifts the tool', 'Drum par rope lapetkar tool ko upar neeche karti hai']);
add('tension', '^tensionSensor', 1, 'Rope tension sensor', 'ATO-LC-ZL107', ['Rope के खिंचाव से load का वज़न बताता है', 'Tells the weight of the load from the pull of the rope', 'Rope ke khinchav se load ka wazan batata hai']);
add('tensionarm', '^tensionBracket', 3, ['Tension sensor का bracket', 'Bracket of the tension sensor', 'Tension sensor ka bracket'], made, ['Sensor को rope की line पर रखता है', 'Keeps the sensor in line with the rope', 'Sensor ko rope ki line par rakhta hai']);
add('arm2', '^arm2', 3, 'Arm-2', made, ['J2 से J3 तक का arm', 'Arm from J2 to J3', 'J2 se J3 tak ka arm']);
add('j3brg', '^j3(Bearing|Thrust|Spacer)', 2, 'Bearings J3', 'SKF 6012-2RS1 (2), 51112', ['Mast का वज़न और घूमना सँभालते हैं', 'Carry the weight and the turning of the mast', 'Mast ka wazan aur ghoomna sambhalte hain']);
add('j3shaft', '^(j3Shaft|mountNut|j3MotorPlate)', 2, 'Shaft J3', made, ['Mast को घुमाती है, cables इसके अंदर से जाती हैं', 'Turns the mast, the cables run inside', 'Mast ko ghumati hai, cables iske andar se jaati hain']);
/* ---- Z axis and tool */
add('mast', '^mast$', 3, 'Mast', made, ['इस पर carriage ऊपर नीचे चलता है', 'The carriage runs up and down on it', 'Is par carriage upar neeche chalta hai']);
add('chain', '^(zChain|chainLink)', 2, 'Cable chain', 'igus E14.3.075.0', ['Carriage के साथ चलती cables को मोड़ से बचाती है', 'Guides the cables that move with the carriage', 'Carriage ke saath chalti cables ko mod se bachati hai']);
add('rail', '^rail_', 2, 'Linear rails', 'HIWIN HGR20R, 2140 mm (2)', ['Carriage इन्हीं पर सीधा चलता है', 'The carriage runs straight on them', 'Carriage inhi par seedha chalta hai']);
add('block', '^railBlock', 2, 'Linear blocks', 'HIWIN HGH20CA (4)', ['Carriage को rail पर पकड़ते हैं', 'Hold the carriage on the rails', 'Carriage ko rail par pakadte hain']);
add('carriage', '^(carriage|ropeSwivel|shuttle)', 2, 'Z carriage', made, ['Rope से लटका है, tool को ऊपर नीचे ले जाता है', 'Hangs on the rope and carries the tool up and down', 'Rope se latka hai, tool ko upar neeche le jaata hai']);
add('toolframe', '^tool_frame', 3, 'Tool bracket', made, ['Force sensor और gripper को carriage से जोड़ता है', 'Joins force sensor and gripper to the carriage', 'Force sensor aur gripper ko carriage se jodta hai']);
add('fts', '^(tool_fts|ftSensor)', 1, 'Force/torque sensor', 'SCHUNK FTS 070', ['हाथ का बल नापता है: X, Y, Z और तीन torque', 'Measures the force of the hand: X, Y, Z and three torques', 'Haath ka bal naapta hai: X, Y, Z aur teen torque']);
add('handle', '^tool_handle', 1, 'Handle, S3', made, ['इसे धकेलो तो machine साथ चलती है। Button S3 jaws खोलता और बंद करता है', 'Push it and the machine follows. Button S3 opens and closes the jaws', 'Ise dhakelo to machine saath chalti hai. Button S3 jaws kholta aur band karta hai']);
add('gripper', '^tool_(phl|jaw|finger)', 1, 'Gripper', 'SCHUNK PHL 50-060-S', ['हवा से box पकड़ता और छोड़ता है', 'Holds and releases the box with air', 'Hawa se box pakadta aur chhodta hai']);
add('enable1', '^enable_1', 1, 'Enabling switch S4', 'IDEC HE1B-M1N', ['पकड़े रहो तभी motors चलती हैं', 'The motors run only while it is held', 'Pakde raho tabhi motors chalti hain']);
add('enable2', '^enable_2', 1, 'Enabling switch S5', 'IDEC HE1B-M1N', ['पकड़े रहो तभी motors चलती हैं', 'The motors run only while it is held', 'Pakde raho tabhi motors chalti hain']);
add('magnet', '^magnet', 2, 'Magnetic switches B3, B4', 'SCHUNK MMS 22-S-M8-PNP (2)', ['बताते हैं कि jaws खुले हैं या बंद', 'Tell whether the jaws are open or closed', 'Batate hain ki jaws khule hain ya band']);
add('x30', '^toolBox', 2, 'Box X30', '', ['Tool की सारी wires यहाँ एक cable में मिलती हैं', 'All wires of the tool meet here in one cable', 'Tool ki saari wires yahan ek cable mein milti hain']);
/* ---- motors, encoders, limit switches */
for (const [j, code] of [['J1', 'SEW P5CG42 / CM3C71S'], ['J2', 'SEW P5CG32 / CM3C63S'], ['J3', 'SEW P5CG22 / CM3C63S'], ['J4', 'SEW P5CG22 / CM3C63S']]) add('motor' + j, `^${j.toLowerCase()}_(motor|shaft|adapter)`, 1, `Motor ${j}`, code, j === 'J4' ? ['Winch का drum घुमाती है', 'Turns the drum of the winch', 'Winch ka drum ghumati hai'] : per(['{0} को घुमाती है', 'Turns {0}', '{0} ko ghumati hai'], j));
for (const j of ['J1', 'J2', 'J3', 'J4']) add('enc' + j, `^${j.toLowerCase()}_enc`, 1, `Encoder ${j}`, 'Baumer EAL580', j === 'J4' ? ['Drum कितना घूमा, उससे tool की ऊँचाई पता चलती है', 'Reads the drum, that gives the height of the tool', 'Drum kitna ghooma, usse tool ki unchai pata chalti hai'] : per(['{0} का असली angle नापता है, belt के बाद', 'Measures the true angle of {0}, behind the belt', '{0} ka asli angle naapta hai, belt ke baad'], j));
for (const [k, n, s] of [['limJ1_plus', 'J1 +', 'LS1'], ['limJ1_minus', 'J1 \u2212', 'LS2'], ['limJ2_plus', 'J2 +', 'LS3'], ['limJ2_minus', 'J2 \u2212', 'LS4'], ['limJ3', 'J3', 'LS5'], ['limZ_top', ['Z ऊपर', 'Z top', 'Z upar'], 'LS6'], ['limZ_bottom', ['Z नीचे', 'Z bottom', 'Z neeche'], 'LS7']]) add(k, `^${k}(?!_cam|dog|_bracket|_pad)`, 1, per(['Limit switch {0}, {1}', 'Limit switch {0}, {1}', 'Limit switch {0}, {1}'], n, s), 'CNTD CLS-191', ['Joint आख़िर तक आए तो इसका signal FALSE होता है और उस तरफ़ की चाल रुकती है', 'At the end of the way its signal turns FALSE and the motion that way stops', 'Joint aakhir tak aaye to iska signal FALSE hota hai aur us taraf ki chaal rukti hai']);
add('cams', '^lim', 3, ['Limit switch के cam और bracket', 'Cams and brackets of the limit switches', 'Limit switch ke cam aur bracket'], made, ['Cam switch के roller को दबाता है', 'The cam pushes the roller of the switch', 'Cam switch ke roller ko dabata hai']);
add('rope', '^rope', 2, 'Wire rope', '6 mm, 7 x 19', ['Winch से tool तक, load उठाती है', 'From the winch to the tool, lifts the load', 'Winch se tool tak, load uthati hai']);
/* ---- control cabinet */
add('cabinet', '^cab_(body|hinges|entry|plate|rails|mains)', 3, 'Control panel', 'Rittal VX 8245.000', ['सारा electrical सामान इसके अंदर है', 'Holds all electrical devices', 'Saara electrical saaman iske andar hai']);
add('doorl', '^cab_(door_l$|labels)', 3, ['बायाँ दरवाज़ा', 'Left door', 'Baayan darwaza'], 'Rittal VX 8245.000', ['इस पर main switch, reset और fan है', 'Carries main switch, reset and fan', 'Is par main switch, reset aur fan hai']);
add('doorr', '^cab_door_r$', 3, ['दायाँ दरवाज़ा', 'Right door', 'Daayan darwaza'], 'Rittal VX 8245.000', ['इस पर हवा निकलने का filter है', 'Carries the outlet filter', 'Is par hawa nikalne ka filter hai']);
add('hose', '^cab_door(hose|clamp)', 3, 'Door hose', '', ['दरवाज़े तक जाने वाली wires को मोड़ पर बचाता है', 'Protects the wires to the door at the bend', 'Darwaze tak jaane wali wires ko mod par bachata hai']);
add('fan', '^cab_fan', 1, 'Fan', 'Rittal SK 3240.124', ['बाहर की ठंडी हवा अंदर खींचता है', 'Draws cool air into the panel', 'Bahar ki thandi hawa andar kheenchta hai']);
add('filter', '^cab_filter', 2, 'Outlet filter', 'Rittal SK 3240.200', ['गर्म हवा यहाँ से बाहर जाती है', 'Warm air leaves here', 'Garam hawa yahan se bahar jaati hai']);
add('q0', '^cab_q0', 1, 'Main switch Q0', 'Siemens 3LD2103-0TK53', ['पूरी machine की 400 V बिजली on और off', 'Switches the 400 V of the whole machine', 'Poori machine ki 400 V bijli on aur off']);
add('s2', '^cab_s2', 1, 'Reset S2', '', ['Emergency stop छोड़ने के बाद safety relay को फिर चालू करता है', 'Starts the safety relay again after an emergency stop', 'Emergency stop chhodne ke baad safety relay ko phir chaalu karta hai']);
add('terminals', '^cab_terminals', 1, 'Terminals X1, X2, X3, XPE, breakers F0 to F8', '', ['बिजली यहाँ आकर बँटती है, हर हिस्से का अपना breaker है', 'The supply is divided here, each part has its own breaker', 'Bijli yahan aakar bant-ti hai, har hisse ka apna breaker hai']);
add('ps1', '^cab_ps1', 1, '24 V supply PS1', 'Beckhoff PS2001-2420-1001', ['Controller, sensors और safety को 24 V देती है', '24 V for controller, sensors and safety', 'Controller, sensors aur safety ko 24 V deti hai']);
add('ps2', '^cab_ps2', 1, '24 V supply PS2', 'Beckhoff PS2001-2420-1001', ['SEW drives और motor brakes को 24 V देती है', '24 V for the SEW drives and the motor brakes', 'SEW drives aur motor brakes ko 24 V deti hai']);
add('ups', '^cab_ups', 1, 'UPS', 'Beckhoff CU8130-0240', ['बिजली जाने पर PC को थोड़ी देर चलाता है, ताकि data बचे', 'Keeps the PC running for a while when the power fails, so the data is saved', 'Bijli jaane par PC ko thodi der chalata hai, taaki data bache']);
add('pc', '^cab_pc', 1, 'Industrial PC', 'Beckhoff C6040-0090', ['TwinCAT 3 यहीं चलता है: आपका PLC program', 'TwinCAT 3 runs here: your PLC program', 'TwinCAT 3 yahin chalta hai: aapka PLC program']);
add('b1', '^cab_b1', 2, 'Thermostat B1', 'Rittal SK 3110.000', ['Panel गर्म हो तो fan चालू करता है', 'Starts the fan when the panel gets warm', 'Panel garam ho to fan chaalu karta hai']);
add('ks', '^cab_ks', 1, 'Safety relay KS', 'Pilz PNOZ s4 (750104)', ['Emergency stop और enabling switch देखकर STO और K1 को छोड़ता है', 'Watches emergency stop and enabling switches, releases STO and K1', 'Emergency stop aur enabling switch dekhkar STO aur K1 ko chhodta hai']);
add('tr', '^cab_tr', 1, 'Tension transmitter', 'ATO-LCTR-DY510', ['Load cell का छोटा signal 4 से 20 mA में बदलता है', 'Turns the small signal of the load cell into 4 to 20 mA', 'Load cell ka chhota signal 4 se 20 mA mein badalta hai']);
add('f9', '^cab_f9', 2, 'Fuse F9', '0.5 A', ['Transmitter की 24 V line को बचाता है', 'Protects the 24 V line of the transmitter', 'Transmitter ki 24 V line ko bachata hai']);
for (const [r, n, c, j] of [
  ['io1_ek1100|io2_', 'EK1100', 'Beckhoff EK1100', ['PC से आई EtherCAT को terminals में बाँटता है', 'Brings EtherCAT from the PC to the terminals', 'PC se aayi EtherCAT ko terminals mein baantta hai']],
  ['io3_', 'EL6070', 'Beckhoff EL6070', ['TwinCAT की license key', 'License key of TwinCAT', 'TwinCAT ki license key']],
  ['io4_', 'EL9550', 'Beckhoff EL9550-0012', ['24 V को साफ़ करके terminals को देता है', 'Filters the 24 V for the terminals', '24 V ko saaf karke terminals ko deta hai']],
  ['io5_', 'EL1918', 'Beckhoff EL1918', ['दोनों enabling switch के safe input, TwinSAFE program यहीं चलता है', 'Safe inputs of the two enabling switches, runs the TwinSAFE program', 'Dono enabling switch ke safe input, TwinSAFE program yahin chalta hai']],
  ['io6_', 'EL1859 no. 1', 'Beckhoff EL1859', ['सातों limit switch के input', 'Inputs of the seven limit switches', 'Saaton limit switch ke input']],
  ['io7_', 'EL3072', 'Beckhoff EL3072', ['Rope tension का 4 से 20 mA signal पढ़ता है', 'Reads the 4 to 20 mA of the rope tension', 'Rope tension ka 4 se 20 mA signal padhta hai']],
  ['io8_', 'EL5102', 'Beckhoff EL5102', ['Encoder input, अभी खाली', 'Encoder input, not used yet', 'Encoder input, abhi khaali']],
  ['io9_', 'EL9184 no. 1', 'Beckhoff EL9184', ['24 V और 0 V बाँटता है: encoder, X40, jaws के switch, pressure switch', 'Spreads 24 V and 0 V: encoders, X40, jaw switches, pressure switch', '24 V aur 0 V baantta hai: encoder, X40, jaws ke switch, pressure switch']],
  ['io10_', 'EL1859 no. 2', 'Beckhoff EL1859', ['Handle, हवा, jaws और safety relay के input, valve का output', 'Inputs of handle, air, jaws and safety relay, output of the valve', 'Handle, hawa, jaws aur safety relay ke input, valve ka output']],
  ['io11_', 'EL9184 no. 2', 'Beckhoff EL9184', ['24 V और 0 V बाँटता है: limit switch, handle का button, valve', 'Spreads 24 V and 0 V: limit switches, button of the handle, valve', '24 V aur 0 V baantta hai: limit switch, handle ka button, valve']],
  ['io12_', 'EL2904', 'Beckhoff EL2904', ['Safe output: enabling switch छूटते ही motors का STO काटता है', 'Safe outputs: cut the STO of the motors when an enabling switch is released', 'Safe output: enabling switch chhoot-te hi motors ka STO kaat-ta hai']],
  ['io13_|io14_', 'EK1110', 'Beckhoff EK1110', ['EtherCAT को आगे encoder तक ले जाता है', 'Takes EtherCAT on to the encoders', 'EtherCAT ko aage encoder tak le jaata hai']]]) add(n.replace(/\W+/g, ''), `^cab_(${r})`, 1, n, c, j);
add('nd', '^cab_nd', 2, 'Line choke', 'SEW ND0300-503', ['400 V में झटके कम करता है', 'Smooths the current of the 400 V', '400 V mein jhatke kam karta hai']);
add('nf', '^cab_nf', 2, 'Line filter', 'SEW NF0420-513', ['Drives का शोर बिजली की line में नहीं जाने देता', 'Keeps the noise of the drives out of the mains', 'Drives ka shor bijli ki line mein nahi jaane deta']);
add('mdp', '^cab_mdp', 1, 'SEW supply MDP90A', 'SEW MDP90A-0100', ['400 V से चारों drives की DC बनाता है, EtherCAT यहाँ आती है', 'Makes the DC of the four drives from 400 V, EtherCAT arrives here', '400 V se chaaron drives ki DC banata hai, EtherCAT yahan aati hai']);
for (const [i, a] of [[1, '0080'], [2, '0040'], [3, '0020'], [4, '0020']]) add('ax' + i, `^cab_ax${i}`, 1, `SEW axis J${i}`, 'SEW MDA90A-' + a, per(['Motor {0} चलाता है', 'Drives motor {0}', 'Motor {0} chalata hai'], 'J' + i));
add('sewbus', '^cab_sewbus', 2, 'SEW plugs and EtherCAT', '', ['MDP और चारों axis के बीच EtherCAT, 24 V और STO', 'EtherCAT, 24 V and STO between MDP and the four axes', 'MDP aur chaaron axis ke beech EtherCAT, 24 V aur STO']);
add('q1', '^cab_q1', 1, 'Breaker Q1', 'Siemens 5SY4325-7, C25', ['Drives की 400 V line को बचाता है', 'Protects the 400 V line of the drives', 'Drives ki 400 V line ko bachata hai']);
add('k1', '^cab_k1', 1, 'Contactor K1', 'Siemens 3RT2026-1BB40', ['Safety relay के कहने पर drives की 400 V काटता है', 'Cuts the 400 V of the drives on order of the safety relay', 'Safety relay ke kehne par drives ki 400 V kaat-ta hai']);
add('bw', '^cab_bw', 1, 'Braking resistor BW', 'SEW BW047-010-T', ['Motor रुकते समय बनी बिजली को गर्मी में बदलता है', 'Turns the energy of braking into heat', 'Motor rukte samay bani bijli ko garmi mein badalta hai']);
add('ducts', '^cab_(ducts|mouths)', 3, 'Wire ducts', '', ['Panel की wires इनके अंदर चलती हैं', 'The wires of the panel run inside', 'Panel ki wires inke andar chalti hain']);
add('earth', '^cab_earth', 2, 'Earth bar', '', ['सारे earth wire यहाँ मिलते हैं', 'All earth wires meet here', 'Saare earth wire yahan milte hain']);
/* ---- air */
add('compressor', '^air_compressor', 1, 'Air compressor', 'JUN-AIR OF302-15B', ['Gripper के लिए 8 bar तक हवा बनाता है', 'Makes the air for the gripper, up to 8 bar', 'Gripper ke liye 8 bar tak hawa banata hai']);
add('regulator', '^air_regulator', 1, 'Filter regulator', 'Festo MS4-LFR-1/4-D7-CRV-AS', ['हवा साफ़ करता है और 6 bar पर रखता है', 'Cleans the air and keeps it at 6 bar', 'Hawa saaf karta hai aur 6 bar par rakhta hai']);
add('airswitch', '^air_switch', 1, 'Pressure switch B2', 'SMC ISE20-P-01', ['PLC को बताता है कि हवा का pressure ठीक है', 'Tells the PLC that the air pressure is right', 'PLC ko batata hai ki hawa ka pressure theek hai']);
add('valve', '^air_(valve|manifold)', 1, 'Valve Y1', 'Festo VUVS-LK20-M52-AD-G18-1C1-S', ['PLC के कहने पर हवा को jaws खोलने या बंद करने भेजता है', 'Sends the air to open or close the jaws, on order of the PLC', 'PLC ke kehne par hawa ko jaws kholne ya band karne bhejta hai']);
add('airplate', '^air_plate', 3, 'Air plate', made, ['हवा का सामान इस पर लगा है', 'Carries the air devices', 'Hawa ka saaman is par laga hai']);
/* ---- things around the machine */
add('pallet', '^pallet', 3, 'Pallet', '', ['Boxes यहाँ से उठते हैं', 'The boxes are taken from here', 'Boxes yahan se uthte hain']);
add('table', '^table', 3, 'Table', '', ['Boxes यहाँ रखे जाते हैं', 'The boxes are put here', 'Boxes yahan rakhe jaate hain']);
add('box1', '^box0', 2, 'Box 10 kg', '', ['उठाने वाला सामान', 'Load to lift', 'Uthane wala saaman']); add('box2', '^box1', 2, 'Box 5 kg', '', ['उठाने वाला सामान', 'Load to lift', 'Uthane wala saaman']); add('box3', '^box2', 2, 'Box 14 kg', '', ['11 kg से ज़्यादा: machine इसे नहीं उठाती', 'Over 11 kg: the machine does not lift it', '11 kg se zyada: machine ise nahi uthati']);
const R = L.map(r => [r[0], new RegExp(r[1])]), memo = {};
IAD.DEVICES = Object.fromEntries(L.map(([k, at, rank, name, code, job]) => [k, { k, at, rank, name: Array.isArray(name) ? name : [name, name, name], code, job }]));
/* key of the device a part of the 3D model belongs to, '' = none */
IAD.deviceOf = id => memo[id] === undefined ? memo[id] = (R.find(([, r]) => r.test(id)) || [''])[0] : memo[id];
})();
