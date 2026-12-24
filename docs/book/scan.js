/* Practice of chapter 42: from the empty project to turning motors. Config mode, scan (or add by hand), NC axes, scaling, links, activate, login, start.
   Nothing is connected: the scan and the motors are simulated here. Wrong settings are allowed, and the 3D motors show what they do. MIT License. */
window.STScan = (() => {
'use strict';
const INC = 65536, RA = [100, 100, 28, 28], GOAL = [90, -45, 60, 180], DR = ['MDA90A-0080', 'MDA90A-0040', 'MDA90A-0020', 'MDA90A-0020'], MAX = 3000, NAME = 'MOVI-C MOVIDRIVE CiA402', LAG = '0x4550';
const REFS = [['P_OneMotor.Axis1'], ['P_TwoMotors.Axis1', 'P_TwoMotors.Axis2'], [1, 2, 3].map(i => `P_ThreeMotors.aAxis[${i}]`), [1, 2, 3, 4].map(i => `P_RobotMove.aAxis[${i}]`)];
const TX = {
  en: {
    title: 'Practice: scan and link the drives', close: 'Close', motors: 'Motors', noesi: 'ESI file is missing', again: 'Start again', step: (i, n) => `Step ${i} of ${n}`, show: 'Show me', done: 'The program runs. Below the motors you see whether every angle is right.', tabs: ['Tree', 'Settings', '3D'], tree: 'Solution Explorer', more: n => `Menu of ${n}`, ok: 'OK', no: 'Cancel', yes: 'Yes', nein: 'No', none: '(none)', shut: 'Close',
    sim: 'This is a practice: the scan and the motors are simulated, no real device is connected.', st: { cfg: 'Config mode', run0: 'Run mode, logged out', run1: 'Logged in, stopped', run2: 'Logged in, running' },
    bar: { act: 'Activate Configuration', run: 'Restart TwinCAT in Run Mode', cfg: 'Restart TwinCAT in Config Mode', inn: 'Login', go: 'Start', st: 'Stop', tc: 'TwinCAT menu' },
    steps: [['Go to Config mode', 'Press the blue button with the gear in the toolbar. TwinCAT can scan only in Config mode.'],
      ['Find the drives', 'Open the menu of I/O > Devices (right-click, on a phone the three dots) and choose Scan. Or add them by hand with Add New Item.'],
      ['One NC axis for each drive', 'TwinCAT offers this after the scan. By hand: MOTION > Add New Item, then Axes > Add New Item, then Settings > Link To I/O.'],
      ['Set unit and scaling', 'Open every axis: Settings > Unit = Degree, then Enc > Parameter. Numerator = 360 / gear ratio, denominator = 65536.'],
      ['Link the axes to the program', 'Axis > Settings > Link To PLC. Choose the AXIS_REF that belongs to this joint.'],
      ['Activate the configuration', 'Press Activate Configuration and let TwinCAT restart in Run mode.'],
      ['Login and Start', 'Login loads the program, Start runs it. Then look at the motors.']],
    m: { runscan: 'TwinCAT is in Run mode. Scan is grey there. First go to Config mode.', cfgask: 'Restart the TwinCAT system in Config mode? The program stops.', hint: 'HINT: Not all types of devices can be found automatically.', found: n => `${n} new I/O device found`, boxes: 'Scan for boxes?', free: 'Activate Free Run?', freeh: 'Free Run reads the inputs without NC and PLC. It is not needed here, No is fine.', add: 'EtherCAT drive(s) added', addh: 'Append linked axis to:', nodrv: 'There is no EtherCAT device in the project yet. Scan, or add an EtherCAT Master to Devices first.',
      old: 'There is already a device in the project. Remove it first, then scan again.', unk: 'TwinCAT found devices, but it has no description for them. The ESI file of SEW is missing. Real TwinCAT shows a number instead of a name here.', unkfix: 'Copy the ESI file, reload the device descriptions, remove Device 1 and scan again.', act: 'Activate the configuration? The old configuration on the controller will be overwritten.', res: 'Restart the TwinCAT system in Run mode?', stay: 'The configuration is activated, but TwinCAT is still in Config mode. Press the green button.', logcfg: 'TwinCAT is in Config mode, so there is no PLC to log in to. First activate the configuration.', login: 'The program is not on the controller yet. Create it and download it?', first: 'First log in.', num: 'Enter a number that is not zero.',
      full: n => `This practice has ${n} motor${n > 1 ? 's' : ''}, and all of them are already in the project.`, rm: x => `Remove ${x}?`, copied: 'The ESI file is now in the folder C:\\TwinCAT\\3.1\\Config\\Io\\EtherCAT. TwinCAT does not know it yet: reload the device descriptions.', reload: 'The device descriptions are loaded. SEW drives are known now.', reload0: 'The device descriptions are loaded, but the ESI file of SEW is not in the folder yet.', noesi: 'SEW is not in the list, because the ESI file is missing.', nonc: 'There is no NC task yet. Open the menu of MOTION first.', ins: 'Insert EtherCAT Device', insd: 'Insert Device', insa: 'Insert NC Axis', insm: 'Insert Motion Configuration', which: n => `Which one? (drive ${n} on the cable)`, wron: 'This drive does not match: the MDA90A drives of this robot are listed as ' + NAME + '.', axadd: 'The axis is new and has no links yet.', stale: 'You changed the project. The controller still works with the old configuration until you activate again.' },
    tcm: ['Copy the ESI file into the TwinCAT folder (in Windows)', 'EtherCAT Devices > Reload Device Descriptions'],
    pg: { dev: 'Devices', devt: 'All fieldbus devices of the controller are here. Its menu has Scan and Add New Item.', ec: 'The EtherCAT network adapter of the controller. The drives hang below it, in the order of the cable.', drv: (i, d) => `Drive ${d}, number ${i} on the EtherCAT cable. It belongs to joint ${i}.`, state: 'State', axis: 'NC axis of this drive', noax: 'No NC axis is linked to this drive.', unk: 'TwinCAT does not know this device.', mo: 'NC axes live here. If there is no NC task yet, its menu has Add New Item.', axs: 'All NC axes. The menu has Add New Item.', set: 'Settings', par: 'Parameter', lio: 'Link To I/O...', lplc: 'Link To PLC...', unit: 'Unit', eval: 'Encoder Evaluation', inv: 'Invert Encoder Counting Direction', num: 'Scaling Factor Numerator', den: 'Scaling Factor Denominator', calc: (j, r) => `Joint ${j} has a gear ratio of ${r}:1 and the drive counts 65536 increments per motor turn. So the numerator is 360 / ${r}.`, now: 'With these numbers, one motor turn counts as', calc0: 'First link the axis to a drive, then you know its gear ratio.', enc: 'Open the scaling (Enc)', plc: 'The program moves one joint after the other to its target, then all of them back to zero.', refs: 'AXIS_REF', lk: 'linked to', nolk: 'not linked', other: 'This node has settings that are not needed for this practice.', pickio: 'Link the axis to which drive?', pickplc: 'Link the axis to which AXIS_REF?', task: 'The NC task. It works every 2 ms and calculates the path of the axes.' },
    tb: ['Joint', 'Target', 'Real angle', 'Motor', 'Result'], idle: 'The motors move here when the program runs.', good: 'Correct', wait: 'waits', mv: 'moves', all: 'All joints reach the right angle. The configuration is correct!', bad: 'Something is not right yet:', back: 'Correct it in the project. Then activate again, log in and start.',
    why: { ref: j => `Joint ${j}: no axis is linked to its AXIS_REF. MC_Power reports an error and the motor stands still.`, io: j => `Joint ${j}: the NC axis moves, but no drive is linked to it. The motor stands still.`, cross: (j, k) => `The command for joint ${j} goes to motor ${k}. The links are swapped.`, def: j => `Joint ${j}: the scaling is still 1 / 1. TwinCAT sends only a few increments, so the motor hardly moves.`, gear: j => `Joint ${j}: the gear ratio is missing in the scaling. 360 / 65536 is right for the motor, not for the joint.`, oth: (j, a, b) => `Joint ${j}: the scaling has the ratio ${a}:1, but the gear unit has ${b}:1.`, lag: j => `Joint ${j}: with this scaling the motor would need more than 3000 rpm. The axis stops with error ${LAG} (position lag).`, else: j => `Joint ${j}: numerator or denominator is wrong.` },
    load: 'The 3D model is loading …', no3: 'This browser cannot show the 3D view. The table below works without it.'
  },
  hi: {
    title: 'Practice: drives scan aur link karo', close: 'Band karo', motors: 'Motor', noesi: 'ESI file nahi hai', again: 'Shuru se', step: (i, n) => `Step ${i} / ${n}`, show: 'Dikhao kahan', done: 'Program chal raha hai. Motors ke neeche dekho ki har angle sahi hai ya nahi.', tabs: ['Tree', 'Settings', '3D'], tree: 'Solution Explorer', more: n => `${n} ka menu`, ok: 'OK', no: 'Cancel', yes: 'Yes', nein: 'No', none: '(koi nahi)', shut: 'Band karo',
    sim: 'Ye practice hai: scan aur motors yahan simulate hote hain, koi asli device juda nahi hai.', st: { cfg: 'Config mode', run0: 'Run mode, logged out', run1: 'Logged in, stopped', run2: 'Logged in, running' },
    bar: { act: 'Activate Configuration', run: 'Restart TwinCAT in Run Mode', cfg: 'Restart TwinCAT in Config Mode', inn: 'Login', go: 'Start', st: 'Stop', tc: 'TwinCAT menu' },
    steps: [['Config mode me jao', 'Toolbar me gear wala neela button dabao. TwinCAT sirf Config mode me scan kar sakta hai.'],
      ['Drives dhoondo', 'I/O > Devices ka menu kholo (right-click, phone par teen dot) aur Scan chuno. Ya Add New Item se haath se jodo.'],
      ['Har drive ke liye ek NC axis', 'Scan ke baad TwinCAT khud poochta hai. Haath se: MOTION > Add New Item, phir Axes > Add New Item, phir Settings > Link To I/O.'],
      ['Unit aur scaling daalo', 'Har axis kholo: Settings > Unit = Degree, phir Enc > Parameter. Numerator = 360 / gear ratio, denominator = 65536.'],
      ['Axis ko program se link karo', 'Axis > Settings > Link To PLC. Wo AXIS_REF chuno jo is joint ka hai.'],
      ['Configuration activate karo', 'Activate Configuration dabao aur TwinCAT ko Run mode me restart hone do.'],
      ['Login aur Start', 'Login program ko load karta hai, Start use chalata hai. Phir motors dekho.']],
    m: { runscan: 'TwinCAT Run mode me hai. Wahan Scan band rehta hai. Pehle Config mode me jao.', cfgask: 'TwinCAT system ko Config mode me restart karein? Program ruk jayega.', hint: 'HINT: Not all types of devices can be found automatically.', found: n => `${n} new I/O device found`, boxes: 'Scan for boxes?', free: 'Activate Free Run?', freeh: 'Free Run me NC aur PLC ke bina inputs padhe jaate hain. Yahan zaroorat nahi, No theek hai.', add: 'EtherCAT drive(s) added', addh: 'Append linked axis to:', nodrv: 'Project me abhi koi EtherCAT device nahi hai. Scan karo, ya pehle Devices me EtherCAT Master jodo.',
      old: 'Project me pehle se ek device hai. Pehle use Remove karo, phir scan karo.', unk: 'TwinCAT ko devices mile, par unki description uske paas nahi hai. SEW ki ESI file nahi hai. Asli TwinCAT yahan naam ki jagah ek number dikhata hai.', unkfix: 'ESI file copy karo, device descriptions reload karo, Device 1 ko Remove karo aur phir scan karo.', act: 'Configuration activate karein? Controller par purani configuration overwrite ho jayegi.', res: 'TwinCAT system ko Run mode me restart karein?', stay: 'Configuration activate ho gayi, par TwinCAT abhi Config mode me hai. Hara button dabao.', logcfg: 'TwinCAT Config mode me hai, isliye login ke liye koi PLC nahi hai. Pehle configuration activate karo.', login: 'Program abhi controller par nahi hai. Banakar download karein?', first: 'Pehle Login karo.', num: 'Aisa number daalo jo zero na ho.',
      full: n => `Is practice me ${n} motor hai, aur sab project me aa chuke hain.`, rm: x => `${x} ko Remove karein?`, copied: 'ESI file ab folder C:\\TwinCAT\\3.1\\Config\\Io\\EtherCAT me hai. TwinCAT ko abhi pata nahi: device descriptions reload karo.', reload: 'Device descriptions load ho gayi. Ab SEW drives pehchane jayenge.', reload0: 'Device descriptions load ho gayi, par SEW ki ESI file abhi folder me nahi hai.', noesi: 'List me SEW nahi hai, kyunki ESI file nahi hai.', nonc: 'Abhi koi NC task nahi hai. Pehle MOTION ka menu kholo.', ins: 'Insert EtherCAT Device', insd: 'Insert Device', insa: 'Insert NC Axis', insm: 'Insert Motion Configuration', which: n => `Kaunsa? (cable par drive ${n})`, wron: 'Ye drive match nahi karta: is robot ke MDA90A drives list me ' + NAME + ' naam se hain.', axadd: 'Axis naya hai, abhi uska koi link nahi hai.', stale: 'Tumne project badla hai. Jab tak dobara activate nahi karoge, controller purani configuration par chalega.' },
    tcm: ['ESI file ko TwinCAT ke folder me copy karo (Windows me)', 'EtherCAT Devices > Reload Device Descriptions'],
    pg: { dev: 'Devices', devt: 'Controller ke saare fieldbus devices yahan hote hain. Iske menu me Scan aur Add New Item hai.', ec: 'Controller ka EtherCAT network adapter. Drives iske neeche hain, cable ke kram me.', drv: (i, d) => `Drive ${d}, EtherCAT cable par number ${i}. Ye joint ${i} ka hai.`, state: 'State', axis: 'Is drive ka NC axis', noax: 'Is drive se koi NC axis link nahi hai.', unk: 'TwinCAT is device ko nahi pehchanta.', mo: 'NC axis yahan rehte hain. NC task na ho to iske menu me Add New Item hai.', axs: 'Saare NC axis. Menu me Add New Item hai.', set: 'Settings', par: 'Parameter', lio: 'Link To I/O...', lplc: 'Link To PLC...', unit: 'Unit', eval: 'Encoder Evaluation', inv: 'Invert Encoder Counting Direction', num: 'Scaling Factor Numerator', den: 'Scaling Factor Denominator', calc: (j, r) => `Joint ${j} ka gear ratio ${r}:1 hai aur drive motor ke ek chakkar me 65536 increments ginta hai. Isliye numerator 360 / ${r} hai.`, now: 'In numbers se motor ka ek chakkar gina jayega', calc0: 'Pehle axis ko drive se link karo, tab uska gear ratio pata chalega.', enc: 'Scaling kholo (Enc)', plc: 'Program ek-ek karke har joint ko uske target tak le jata hai, phir sabko wapas zero par.', refs: 'AXIS_REF', lk: 'link hai', nolk: 'link nahi hai', other: 'Is node ki settings is practice me nahi chahiye.', pickio: 'Axis ko kis drive se link karein?', pickplc: 'Axis ko kis AXIS_REF se link karein?', task: 'NC task. Ye har 2 ms me chalta hai aur axes ka raasta nikalta hai.' },
    tb: ['Joint', 'Target', 'Asli angle', 'Motor', 'Result'], idle: 'Program chalne par motors yahan ghoomenge.', good: 'Sahi', wait: 'ruka hai', mv: 'chal raha', all: 'Saare joints sahi angle par pahunche. Configuration sahi hai!', bad: 'Abhi kuch theek nahi hai:', back: 'Project me theek karo. Phir dobara activate, login aur start karo.',
    why: { ref: j => `Joint ${j}: iske AXIS_REF se koi axis link nahi hai. MC_Power error deta hai aur motor khada rehta hai.`, io: j => `Joint ${j}: NC axis chalta hai, par usse koi drive link nahi hai. Motor khada rehta hai.`, cross: (j, k) => `Joint ${j} ka command motor ${k} par ja raha hai. Links ulte lage hain.`, def: j => `Joint ${j}: scaling abhi bhi 1 / 1 hai. TwinCAT bas kuch increments bhejta hai, isliye motor lagbhag nahi hilta.`, gear: j => `Joint ${j}: scaling me gear ratio nahi hai. 360 / 65536 motor ke liye sahi hai, joint ke liye nahi.`, oth: (j, a, b) => `Joint ${j}: scaling me ratio ${a}:1 hai, par gear unit ${b}:1 ka hai.`, lag: j => `Joint ${j}: is scaling se motor ko 3000 rpm se zyada chahiye. Axis error ${LAG} (position lag) ke saath ruk jata hai.`, else: j => `Joint ${j}: numerator ya denominator galat hai.` },
    load: '3D model load ho raha hai …', no3: 'Ye browser 3D view nahi dikha sakta. Neeche wali table phir bhi chalti hai.'
  }
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)], F = (v, d) => (Math.abs(v) < .5 / 10 ** d ? 0 : v).toFixed(d);
let box, T, back = null, tr = null, lang = 'en', cur = 'plc', C, v = null, raf = 0, last = 0, note = null, closed = new Set();
/* C: the project (what the tree shows) and act: what the controller works with */
const fresh = (n, noesi) => ({ n, noesi, file: !noesi, esi: !noesi, run: true, log: 0, act: null, dev: false, box: [], nc: false, ax: [], t: 0 });
const axis = drv => ({ drv, plc: null, num: 1, den: 1, unit: 'mm' }), sig = () => JSON.stringify([C.dev, C.box, C.ax]), dname = i => `Drive ${i + 1} (${NAME})`, okBox = () => C.box.filter(b => b).length;

/* ---- the steps ---- */
const checks = () => { const a = C.ax, full = okBox() === C.n; return [!C.run || full, full, full && a.length >= C.n && Array.from({ length: C.n }, (_, i) => i).every(i => a.some(x => x.drv === i)), a.length > 0 && a.every(x => x.unit === 'Degree' && (x.num !== 1 || x.den !== 1)), a.length > 0 && REFS[C.n - 1].every((_, i) => a.some(x => x.plc === i)), C.run && C.act === sig() && full, C.log === 2]; };
const now = () => { const k = checks().indexOf(false); return k < 0 ? 7 : k; };
function strip() {
  const k = now(), e = $('.scn-s'), h = k > 6 ? `<b>${esc(T.done)}</b>` : `<div><small>${esc(T.step(k + 1, 7))}</small><b>${esc(T.steps[k][0])}</b><p>${esc(T.steps[k][1])}</p></div><button data-k="show">${esc(T.show)}</button>`; if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } $('.scn-p').style.width = k / 7 * 100 + '%';
}
function where() {   // opens the place of the next step
  const k = now(), a = C.ax, pul = s => { const e = typeof s === 'string' ? $(s) : s; if (!e) return; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); e.classList.remove('pul'); void e.offsetWidth; e.classList.add('pul'); }, node = id => { closed.clear(); tab('tree'); tr.draw(); pul(tr.row(id)); };
  if (k === 0) return pul('[data-b=cfg]'); if (k === 1) return node(C.dev && !C.box.length ? 'dev1' : 'dev'); if (k === 5) return pul(C.act === sig() ? '[data-b=run]' : '[data-b=act]'); if (k === 6) return pul(C.log ? '[data-b=go]' : '[data-b=inn]');
  if (k === 2) { const i = a.findIndex(x => x.drv == null); return i >= 0 ? (go('ax' + i), pul('[data-k=lio]')) : node(C.nc ? 'axs' : 'mo'); }
  if (k === 3) { const i = a.findIndex(x => x.unit !== 'Degree'); if (i >= 0) { go('ax' + i); return pul('[data-i=unit]'); } go('enc' + a.findIndex(x => x.num === 1 && x.den === 1)); return pul('[data-i=num]'); }
  if (k === 4) { go('ax' + Math.max(0, a.findIndex(x => x.plc == null))); pul('[data-k=lplc]'); }
}

/* ---- the tree ---- */
function nodes() {
  const n = (id, label, ico, kids, menu) => ({ id, label, ico, kids, menu, on: cur === id, obj: true }), p = REFS[C.n - 1][0].split('.')[0];
  return [n('tc', 'Robot', 'tc', [
    n('mo', 'MOTION', 'motion', C.nc ? [n('task', 'NC-Task 1 SAF', 'task', [n('axs', 'Axes', 'tasks', C.ax.map((a, i) => n('ax' + i, `Axis ${i + 1}`, 'axis', [n('enc' + i, 'Enc', 'enc'), n('o' + i, 'Drive', 'drv')], true)), true)])] : null, !C.nc),
    n('plcs', 'PLC', 'plc', [n('plc', `${p} (PRG)`, 'prg')]),
    n('io', 'I/O', 'io', [n('dev', 'Devices', 'dev', C.dev ? [n('dev1', 'Device 1 (EtherCAT)', 'ecat', C.box.map((b, i) => n('drv' + i, b ? dname(i) : `Box ${i + 1} (no description)`, b ? 'drv' : 'inf')), true)] : null, true)])])];
}
const menus = id => id === 'dev' ? [['add', 'Add New Item...'], ['scan', 'Scan']] : id === 'dev1' ? [['add', 'Add New Item...'], ['scan', 'Scan'], ['rem', 'Remove']] : id === 'mo' && !C.nc ? [['add', 'Add New Item...']] : id === 'axs' ? [['add', 'Add New Item...']] : /^ax\d/.test(id) ? [['rem', 'Remove']] : [];
async function act(id, k) {
  if (k === 'scan') return scan(id === 'dev1'); if (k === 'rem') { if (id === 'dev1') { if (!await yes(T.m.rm('Device 1'))) return; C.dev = false; C.box = []; C.ax.forEach(a => { a.drv = null; }); go('dev', true); } else { const i = +id.slice(2); if (!await yes(T.m.rm(`Axis ${i + 1}`))) return; C.ax.splice(i, 1); go('axs', true); } return; }
  if (id === 'dev') { if (C.dev) return tell(T.m.old); if (await pick(T.m.insd, '', ['EtherCAT Master', 'EtherCAT Slave', 'EtherCAT Automation Protocol']) !== 0) return; C.dev = true; go('dev1', true); }
  else if (id === 'dev1') await addDrive(); else if (id === 'mo') { if (await pick(T.m.insm, '', ['NC/PTP NCI Configuration', 'CNC Configuration']) !== 0) return; C.nc = true; go('axs', true); }
  else if (id === 'axs') { if (await pick(T.m.insa, 'Type:', ['Continuous Axis', 'Encoder Axis', 'Discrete Axis (two speed)']) !== 0) return; if (C.ax.length >= C.n) return tell(T.m.full(C.n)); C.ax.push(axis(null)); go('ax' + (C.ax.length - 1), true); say(T.m.axadd); }
}
async function addDrive() {
  if (C.box.length >= C.n) return tell(T.m.full(C.n)); const L = ['Beckhoff: AX5103', 'Beckhoff: EL7211', ...(C.esi ? ['SEW: ' + NAME, 'SEW: MOVITRAC advanced'] : [])], k = await pick(T.m.ins, C.esi ? T.m.which(C.box.length + 1) : T.m.noesi, L); if (k == null) return; if (k !== 2) return tell(T.m.wron);
  C.box.push(1); go('drv' + (C.box.length - 1), true); await append([C.box.length - 1]);
}
async function append(L) {
  const k = await pick(T.m.add, T.m.addh, ['NC - Configuration', 'CNC - Configuration']); if (k == null) return; if (k === 1) return tell(lang === 'hi' ? 'CNC ek alag tarah ka motion hai. Is practice me NC chahiye: axis ab haath se jodo.' : 'CNC is another kind of motion control. This practice needs NC: add the axis by hand now.'); C.nc = true; for (const i of L) if (!C.ax.some(a => a.drv === i)) { const f = C.ax.find(a => a.drv == null); if (f) f.drv = i; else C.ax.push(axis(i)); } draw();
}
async function scan(boxes) {
  if (C.run) return tell(T.m.runscan); if (boxes ? C.box.length : C.dev) return tell(T.m.old);
  if (!boxes) { if (!await ask(T.m.hint, '', [['y', T.ok], ['', T.no]])) return; if (await pick(T.m.found(1), '', ['Device 1 (EtherCAT)  [Ethernet]']) == null) return; C.dev = true; draw(); if (!await yes(T.m.boxes)) return go('dev1', true); }
  C.box = Array(C.n).fill(C.esi ? 1 : 0); go('dev1', true); if (!C.esi) { say(T.m.unkfix, 1); return tell(T.m.unk + ' ' + T.m.unkfix); }
  await append(C.box.map((_, i) => i)); await ask(T.m.free, T.m.freeh, [['', T.nein], ['', T.yes]]); go(C.ax.length ? 'ax0' : 'dev1', true);
}

/* ---- the settings of a node ---- */
function go(id, stay) { cur = id; note = null; draw(); if (!stay || innerWidth > 800) tab('page'); }
function say(t, bad) { note = [t, bad]; page(); }
function page() {
  const P = T.pg, e = $('.scn-e'), i = +(cur.match(/\d+$/) || [0])[0], a = C.ax[i], n = REFS[C.n - 1], row = (k, w) => `<tr><th>${esc(k)}</th><td>${w}</td></tr>`, p = t => `<p>${esc(t)}</p>`; let h = '', t = cur;
  if (/^(ax|enc|o)\d/.test(cur) && !a) cur = 'axs';
  if (cur === 'plc' || cur === 'plcs' || cur === 'tc') {
    t = n[0].split('.')[0] + ' (PRG)'; const one = n.map((r, j) => `// joint ${j + 1}: ${GOAL[j]}.0 degree\nfbMove${j + 1}(Axis := ${r.split('.')[1]}, Position := ${GOAL[j]}.0, ...);`).join('\n');
    h = p(P.plc) + `<pre>${window.__book.paint(one, 'iecst')}</pre><table>${n.map((r, j) => { const k = C.ax.findIndex(x => x.plc === j); return row(r, k < 0 ? `<em>${esc(P.nolk)}</em>` : `${esc(P.lk)}: Axis ${k + 1}`); }).join('')}</table>` + p(T.sim);
  } else if (/^ax\d/.test(cur)) {
    t = `Axis ${i + 1} > ${P.set}`; h = `<table>${row(P.lio, `<button data-k="lio">${esc(P.lio)}</button> <span>${a.drv == null ? `<em>${esc(T.none)}</em>` : esc(dname(a.drv))}</span>`)}${row(P.lplc, `<button data-k="lplc">${esc(P.lplc)}</button> <span>${a.plc == null ? `<em>${esc(T.none)}</em>` : esc(n[a.plc])}</span>`)}${row(P.unit, `<select data-i="unit" aria-label="Unit">${['mm', 'Degree'].map(u => `<option${u === a.unit ? ' selected' : ''}>${u}</option>`).join('')}</select>`)}</table><button data-k="enc">${esc(P.enc)}</button>`;
  } else if (/^enc\d/.test(cur)) {
    t = `Axis ${i + 1} > Enc > ${P.par}`; h = (a.drv == null ? p(P.calc0) : p(P.calc(a.drv + 1, RA[a.drv]))) + `<h4>${P.eval}</h4><table>${row(P.inv, 'FALSE')}${['num', 'den'].map(k => row(P[k], `<input data-i="${k}" inputmode="decimal" autocomplete="off" aria-label="${esc(P[k])}" value="${a[k]}">`)).join('')}</table><p>${esc(P.now)}: <b class="scn-c"></b></p>`;
  } else if (/^drv\d/.test(cur) && i < C.box.length) {
    const k = C.ax.findIndex(x => x.drv === i); t = C.box[i] ? dname(i) : `Box ${i + 1}`; h = C.box[i] ? p(P.drv(i + 1, DR[i])) + `<table>${row(P.state, C.run ? 'OP' : 'PREOP')}${row(P.axis, k < 0 ? `<em>${esc(T.none)}</em>` : `Axis ${k + 1}`)}</table>` : p(T.m.unk) + p(T.m.unkfix);
  } else if (cur === 'dev1' && C.dev) { t = 'Device 1 (EtherCAT)'; h = p(P.ec) + (C.box.length ? `<ol>${C.box.map((b, j) => `<li>${esc(b ? dname(j) : T.pg.unk)}</li>`).join('')}</ol>` : ''); }
  else if (/^(dev|io|drv)/.test(cur)) { t = P.dev; h = p(P.devt); } else if (cur === 'mo') { t = 'MOTION'; h = p(P.mo); } else if (cur === 'axs') { t = 'Axes'; h = p(P.axs); } else if (cur === 'task') { t = 'NC-Task 1 SAF'; h = p(P.task); } else { t = 'Drive'; h = p(P.other); }
  e.innerHTML = `<h3>${esc(t)}</h3>${note ? `<p class="scn-n${note[1] ? ' bad' : ''}" role="status">${esc(note[0])}</p>` : ''}${C.run && C.act && C.act !== sig() ? `<p class="scn-n">${esc(T.m.stale)}</p>` : ''}${h}`; calc();
}
function calc() { const e = $('.scn-c'), a = C.ax[+cur.match(/\d+$/)]; if (e) e.textContent = `${+(INC * a.num / a.den).toPrecision(6)} ${a.unit === 'mm' ? 'mm' : '°'}`; }
function changed(el) {
  const a = C.ax[+cur.match(/\d+$/)], k = el.dataset.i; if (k === 'unit') a.unit = el.value; else { const x = Number(el.value.trim().replace(',', '.')); if (!x || !isFinite(x)) { el.value = a[k]; el.classList.add('bad'); return say(T.m.num, 1); } a[k] = x; el.value = x; note = null; $('.scn-n.bad')?.remove(); calc(); } tr.draw(); strip(); bar();
}
async function link(io) {
  const i = +cur.slice(2), k = io ? 'drv' : 'plc', N = io ? C.box.map((b, j) => b ? dname(j) : null).filter(x => x) : REFS[C.n - 1]; const r = await pick(io ? T.pg.pickio : T.pg.pickplc, io && !N.length ? T.m.nodrv : '', [...N, T.none], C.ax[i][k] ?? 0); if (r == null) return;
  C.ax.forEach(a => { if (a[k] === r) a[k] = null; }); C.ax[i][k] = r < N.length ? r : null; draw();
}

/* ---- the toolbar ---- */
const PIC = { act: 0, run: 1, run1: 2, cfg: 3, cfg1: 4, inn: 5, inn0: 6, go: 7, go0: 8, st: 9, st0: 10 };
function bar() {
  const has = { act: 1, run: 1, cfg: 1, inn: C.run && !C.log, go: C.log === 1, st: C.log === 2 }; for (const k in has) { const b = $(`[data-b=${k}]`); b.style.setProperty('--b', PIC[k === 'run' && C.run ? 'run1' : k === 'cfg' && !C.run ? 'cfg1' : has[k] ? k : k + '0']); b.setAttribute('aria-disabled', !has[k]); }
  const s = C.run ? 'run' + C.log : 'cfg', e = $('.tst'); e.textContent = T.st[s]; e.dataset.s = { cfg: 'c', run0: 'o1', run1: 'i0', run2: 'i1' }[s];
}
function boot(run) { C.run = run; C.log = 0; stand(); draw(); }
async function tool(k) {
  if (k === 'tc') { const r = await pick(T.bar.tc, '', T.tcm); if (r === 0) { C.file = true; return tell(T.m.copied); } if (r === 1) { if (C.file) C.esi = true; return tell(C.file ? T.m.reload : T.m.reload0); } return; }
  if (k === 'cfg') { if (C.run && await yes(T.m.cfgask)) boot(false); return; } if (k === 'run') { if (await yes(T.m.res)) boot(true); return; }
  if (k === 'act') { if (!await yes(T.m.act)) return; C.act = sig(); C.set = JSON.parse(JSON.stringify(C.ax)); C.log = 0; stand(); draw(); if (await yes(T.m.res)) boot(true); else tell(T.m.stay); return; }
  if (k === 'inn') { if (!C.run) return tell(T.m.logcfg); if (!C.log && await yes(T.m.login)) { C.log = 1; draw(); } return; } if (k === 'go') { if (!C.log) return tell(C.run ? T.m.first : T.m.logcfg); if (C.log === 1) { C.log = 2; C.t = 0; stand(); C.set = C.set || []; draw(); tab('view'); } return; } if (k === 'st' && C.log === 2) { C.log = 1; draw(); }
}

/* ---- dialogs ---- */
function ask(text, small, btns, list, at) {
  return new Promise(ok => {
    const old = document.activeElement, d = document.createElement('div'); d.className = 'ask'; d.innerHTML = `<div role="alertdialog" aria-modal="true" aria-label="${esc(text)}"><p>${esc(text)}${small ? `<small>${esc(small)}</small>` : ''}</p>${list ? `<fieldset>${list.map((l, i) => `<label><input type="radio" name="scnr" value="${i}"${i === (at || 0) ? ' checked' : ''}>${esc(l)}</label>`).join('')}</fieldset>` : ''}<div>${btns.map(([k, l]) => `<button data-q="${k}">${esc(l)}</button>`).join('')}</div></div>`;
    box.append(d); const end = r => { if (!d.isConnected) return; d.remove(); (old?.isConnected && !box.hidden ? old : box).focus({ preventScroll: true }); ok(r); }; d.end = () => end(null); const all = () => [...d.querySelectorAll('input,button')];
    d.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-q]'); if (b) end(!b.dataset.q ? null : list ? +d.querySelector('input:checked').value : true); else if (e.target === d) end(null); });
    d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); end(null); } else if (e.key === 'Tab') { const L = all(), i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus(); } }); (d.querySelector('input:checked') || d.querySelector('button')).focus();
  });
}
const yes = (t, s) => ask(t, s, [['y', T.ok], ['', T.no]]), tell = t => ask(t, '', [['y', T.ok]]), pick = (t, s, L, at) => ask(t, s, [['y', T.ok], ['', T.no]], L, at);

/* ---- the motors ---- */
const D = 3; let ang = [], err = [], res = [];   // ang: angle of the motors' output flange; D: seconds for one movement
function stand() { ang = [0, 0, 0, 0]; err = [0, 0, 0, 0]; res = []; paint([]); }
const soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const cmd = (j, t) => { const n = C.n, end = n * D + 1.5; return GOAL[j] * (t < end ? soft((t - j * D) / D) : 1 - soft((t - end) / D)); };
function move(d) {
  const S = C.set || [], n = C.n, t0 = C.t, all = n * D + 1.5 + D + 1; C.t += d; if (C.t > all) C.t = 0; const rpm = [0, 0, 0, 0];
  for (let j = 0; j < n; j++) { const a = S.find(x => x.plc === j); if (!a || a.drv == null || a.drv >= n) continue; const m = a.drv, k = a.den / a.num / INC / RA[m] * 360, r = d > 0 ? (cmd(j, C.t) - cmd(j, Math.min(t0, C.t))) * k * RA[m] / 360 / d * 60 : 0; if (err[m]) continue; if (Math.abs(r) > MAX) { err[m] = 1; continue; } rpm[m] = r; ang[m] = cmd(j, C.t) * k; }
  if (C.t >= n * D + .4 && !res.length) judge(S, n); paint(rpm);
}
function judge(S, n) {
  const W = T.why, near = (a, b) => Math.abs(a / b - 1) < .002; for (let j = 0; j < n; j++) {
    const a = S.find(x => x.plc === j); if (!a) { res.push(W.ref(j + 1)); continue; } if (a.drv == null) { res.push(W.io(j + 1)); continue; } const m = a.drv, q = 360 * a.den / a.num / INC; if (m !== j) res.push(W.cross(j + 1, m + 1)); if (near(q, RA[m])) continue;
    if (a.num === 1 && a.den === 1) res.push(W.def(j + 1)); else if (err[m]) res.push(W.lag(j + 1)); else if (near(q, 1)) res.push(W.gear(j + 1)); else if (RA.some(r => near(q, r))) res.push(W.oth(m + 1, Math.round(q), RA[m])); else res.push(W.else(j + 1));
  }
  const e = $('.scn-r'); e.className = 'scn-r ' + (res.length ? 'bad' : 'ok'); e.innerHTML = res.length ? `<b>${esc(T.bad)}</b><ul>${res.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p>${esc(T.back)}</p>` : `<b>${esc(T.all)}</b>`; if (!res.length) res.push('');
}
function paint(rpm) {
  if (!box || !$('.scn-t')) return; const on = C.log === 2, L = ang.slice(0, C.n); if (!res.length) { const e = $('.scn-r'), t = on ? '' : T.idle; if (e.textContent !== t || e.className !== 'scn-r') { e.className = 'scn-r'; e.textContent = t; } }
  const h = `<tr>${T.tb.map(x => `<th>${esc(x)}</th>`).join('')}</tr>` + L.map((a, i) => `<tr><td><b>${i + 1}</b></td><td>${GOAL[i]}°</td><td>${F(a, 1)}°</td><td>${F(rpm[i] || 0, 0)} rpm</td><td${err[i] ? ' class="er"' : ''}>${err[i] ? LAG : !on ? '–' : rpm[i] ? T.mv : Math.abs(a - GOAL[i]) < .5 ? T.good : T.wait}</td></tr>`).join(''), t = $('.scn-t'); if (t.dataset.h !== h) { t.dataset.h = h; t.innerHTML = h; }
  if (v && !v.dead) v.D.motors.forEach((m, i) => { for (const id of [m.id, m.mark]) v.set(id, window.STModel.rot(2, -(ang[i] || 0) * Math.PI / 180)); });
}
function loop(t) { raf = requestAnimationFrame(loop); const d = Math.min(100, t - last) / 1000; last = t; if (C.log === 2) move(d); if (v && !v.dead && $('.scn-v').clientHeight) v.draw(); }
async function model() {
  v?.free(); v = null; const m = $('.scn-m'); m.textContent = T.load; const n = C.n; try { await window.STCabinet.files(); } catch { m.textContent = T.no3; return; } if (box.hidden || n !== C.n) return;
  const o = $('.scn-v canvas'), c = o.cloneNode(); o.replaceWith(c); v = new window.STModel.View(c, 'sew_system_' + n); if (v.dead) { m.textContent = T.no3; return; } m.textContent = ''; v.D.mid = [52, -500, 560]; [v.yaw, v.pitch, v.zoom] = [-.5, .42, 1.75]; v.dirty = true; paint([]);
}

/* ---- the window ---- */
function draw() { tr.draw(); page(); strip(); bar(); if (!box.contains(document.activeElement)) box.focus({ preventScroll: true }); }
function tab(k) { box.dataset.tab = k; $$('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === k)); if (v) v.dirty = true; }
function reset(n, noesi) { C = fresh(n, noesi); cur = 'plc'; note = null; closed.clear(); $$('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n)); $('[data-i=esi]').checked = noesi; stand(); draw(); model(); }
function build() {
  box = document.createElement('div'); box.id = 'scn'; box.hidden = true; box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); document.body.append(box);
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.closest('.sxt,.sxm,.ask')) return; const q = b.dataset, k = q.k; if (q.b) tool(q.b); else if (q.t) tab(q.t); else if (q.n) reset(+q.n, C.noesi); else if (k === 'close') close(); else if (k === 'again') reset(C.n, C.noesi); else if (k === 'show') where(); else if (k === 'lio' || k === 'lplc') link(k === 'lio'); else if (k === 'enc') go('enc' + cur.slice(2)); });
  box.addEventListener('change', e => { if (e.target.dataset.i === 'esi') reset(C.n, e.target.checked); else if (e.target.dataset.i) changed(e.target); });
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Enter' && e.target.matches('.scn-e input')) e.target.blur(); else if (e.key === 'Tab') { const f = $$('button,canvas,input,select,[role=treeitem]').filter(x => x.tabIndex >= 0 && x.offsetParent), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } e.stopPropagation(); });
}
function open(o) {   // {lang}
  if (!box) build(); lang = TX[o.lang] ? o.lang : 'en'; T = TX[lang]; if (box.hidden) { back = document.activeElement; dispatchEvent(new Event('st-opened')); }
  box.innerHTML = `<header><h2>${esc(T.title)}</h2><button class="ib" data-k="close" aria-label="${esc(T.close)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="scn-o"><span>${esc(T.motors)}</span>${[1, 2, 3, 4].map(i => `<button data-n="${i}">${i}</button>`).join('')}<label><input type="checkbox" data-i="esi">${esc(T.noesi)}</label><button data-k="again">${esc(T.again)}</button></div><div class="scn-w"><div class="tcb" role="toolbar" aria-label="TwinCAT">${['act', 'run', 'cfg', '', 'inn', 'go', 'st'].map(k => k ? `<button data-b="${k}" title="${T.bar[k]}" aria-label="${T.bar[k]}"></button>` : '<i></i>').join('')}<button data-b="tc" class="scn-tc" title="${T.bar.tc}">TwinCAT</button><span class="tst"></span></div></div><i class="scn-p"></i><div class="scn-s" role="status"></div><div class="scn-b"><section class="scn-l"><h3>${esc(T.tree)}</h3><div class="sxt" role="tree" aria-label="${esc(T.tree)}"></div></section><section class="scn-e"></section><section class="scn-d"><div class="scn-v"><canvas tabindex="0" role="img" aria-label="3D"></canvas><div class="scn-m" role="status"></div></div><table class="scn-t"></table><div class="scn-r" role="status"></div></section></div><nav>${['tree', 'page', 'view'].map((k, i) => `<button data-t="${k}">${esc(T.tabs[i])}</button>`).join('')}</nav>`;
  tr = new window.STTree.Tree($('.sxt'), { nodes, open: id => go(id), menu: menus, act, rename: () => '', closed, save() {}, T }); box.setAttribute('aria-label', T.title); box.hidden = false; document.body.classList.add('cabon', 'scnon'); reset(1, false); tab('tree'); box.focus({ preventScroll: true }); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
}
function close(popped) { if (!box || box.hidden) return; box.querySelector('.ask')?.end(); tr?.shut(); box.hidden = true; cancelAnimationFrame(raf); v?.free(); v = null; box.innerHTML = ''; if (popped !== true) dispatchEvent(new Event('st-closed')); document.body.classList.remove('cabon', 'scnon'); back?.focus?.({ preventScroll: true }); }
return { open, close };
})();
