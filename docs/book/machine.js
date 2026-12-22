/* Four simulated machines for the code runner: motor, tank, traffic light and conveyor. Before every PLC cycle the
   machine writes its sensors and buttons into the program, after the cycle it reads the outputs and moves on by 10 ms.
   MIT License, Copyright (c) Araham Abeddin. */
window.STMachine = (() => {
'use strict';
const DT = .01, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), t2 = (en, hi) => [en, hi];
/* ---------- drawing helpers ---------- */
const C = { bg: '#E9F0F0', floor: '#C3CFD0', steel: '#5E6F75', dark: '#2A3A40', light: '#F9FCFC', teal: '#0A6670', amber: '#F4B400', red: '#D3402B', green: '#1F9D55', off: '#A9B6B8', water: '#4AA3D8' };
const wrap = (id, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320" role="img" data-m="${id}" font-family="Barlow, Arial, sans-serif"><rect width="640" height="320" rx="8" fill="${C.bg}"/>${s}</svg>`;
const txt = (x, y, s, o = '') => `<text x="${x}" y="${y}" font-size="15" font-weight="600" fill="${C.dark}" ${o}>${s}</text>`;
/* a small round light with the name of its variable: shows an input or output of the PLC */
const tag = (k, x, y, name = k, o = '') => `<g ${o}><circle data-k="${k}" cx="${x}" cy="${y}" r="7" fill="${C.off}" stroke="${C.dark}" stroke-width="1.5"/>${txt(x + 13, y + 5, name)}</g>`;
const lamp = (el, on, col = C.amber) => el.setAttribute('fill', on ? col : C.off), move = (el, x, y, r = '') => el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) ${r}`);

const M = {
/* ---------- 1. motor ---------- */
motor: {
  name: t2('Motor, forward and reverse', 'Motor, forward aur reverse'), goal: t2('run 3 s forward and 3 s in reverse', '3 s forward aur 3 s reverse chalao'), d: 'nDirection',
  inp: ['bForwardBtn', 'bReverseBtn', 'bStopNC', 'bTempOk', 'fSpeed'], out: ['bForward', 'bReverse'],
  btn: [{ k: 'bForwardBtn', l: t2('Forward', 'Forward'), c: 'grn' }, { k: 'bReverseBtn', l: t2('Reverse', 'Reverse'), c: 'grn' }, { k: 'bStopNC', l: t2('Stop', 'Stop'), c: 'stp', nc: 1 }, { k: 'load', l: t2('Heavy load', 'Bhaari load'), sw: 1 }],
  init: () => ({ v: 0, pos: 0, temp: 25, hot: false, trip: 0, fwd: 0, rev: 0, hotT: 0, shock: false }),
  step(s, i, o, bad) {
    const f = o.bForward, r = o.bReverse; if (f && r) { if (!s.trip) bad(t2('Short circuit: bForward and bReverse were ON together. The fuse blew.', 'Short circuit: bForward aur bReverse ek saath ON the. Fuse ud gaya.')); s.trip = 2; } else if (s.trip) s.trip = Math.max(0, s.trip - DT);
    const dir = s.trip ? 0 : f ? 1 : r ? -1 : 0, wrong = dir && dir * s.v < -80; if (wrong && !s.shock) bad(t2('Reversed at full speed. Let the motor stop first.', 'Chalti motor ko ulta chala diya. Pehle use rukne do.')); s.shock = wrong;
    const a = dir ? 1000 : 700, want = dir * 1500; s.v += clamp(want - s.v, -a * DT, a * DT); s.pos = (s.pos + s.v * 6 * DT * .1) % 360;
    s.temp += dir ? (i.load ? 14 : i.load === undefined ? 0 : 1.2) * DT * (s.temp < 60 || i.load ? 1 : 0) : -(s.temp - 25) * .12 * DT; if (s.temp > 90) s.hot = true; else if (s.temp < 65) s.hot = false; s.temp = Math.min(s.temp, 130);
    s.hotT = s.hot && dir ? s.hotT + DT : 0; if (s.hotT > .5 && s.hotT <= .5 + DT) bad(t2('The motor runs although it is too hot (bTempOk = FALSE).', 'Motor bahut garam hai (bTempOk = FALSE), phir bhi chal rahi hai.'));
    if (dir > 0 && s.v > 1400) s.fwd = Math.min(3, s.fwd + DT); if (dir < 0 && s.v < -1400) s.rev = Math.min(3, s.rev + DT); i.bTempOk = !s.hot; i.fSpeed = Math.abs(s.v);
  },
  read: (s, i) => { i.bTempOk = !s.hot; i.fSpeed = Math.abs(s.v); }, done: s => s.fwd >= 2.99 && s.rev >= 2.99, prog: s => [`forward ${Math.floor(s.fwd + .02)} s, reverse ${Math.floor(s.rev + .02)} s`],
  svg: () => wrap('motor', `<rect y="250" width="640" height="70" fill="${C.floor}"/>
<path d="M120 250l14-22h180l14 22z" fill="${C.dark}"/><rect x="110" y="92" width="228" height="142" rx="16" fill="${C.teal}"/>${[0, 1, 2, 3, 4, 5].map(k => `<rect x="${140 + k * 30}" y="102" width="9" height="122" rx="3" fill="#0D7C88"/>`).join('')}
<rect x="176" y="62" width="92" height="34" rx="4" fill="${C.dark}"/><rect data-k="heat" x="110" y="92" width="228" height="142" rx="16" fill="${C.red}" opacity="0"/>
<rect x="338" y="152" width="58" height="22" fill="${C.steel}"/><circle cx="430" cy="163" r="66" fill="${C.light}" stroke="${C.dark}" stroke-width="5"/><g data-k="wheel" transform="translate(430 163)">${[0, 60, 120].map(a => `<rect x="-60" y="-5" width="120" height="10" rx="4" fill="${C.steel}" transform="rotate(${a})"/>`).join('')}<circle cx="0" cy="-47" r="8" fill="${C.amber}" stroke="${C.dark}" stroke-width="2"/></g><circle cx="430" cy="163" r="11" fill="${C.dark}"/>
<path data-k="arrF" d="M392 82A86 86 0 01478 90M478 90l-17-6M478 90l-5-17" fill="none" stroke="${C.green}" stroke-width="7" stroke-linecap="round" opacity="0"/><path data-k="arrR" d="M468 82A86 86 0 00382 90M382 90l17-6M382 90l5-17" fill="none" stroke="${C.amber}" stroke-width="7" stroke-linecap="round" opacity="0"/>
<g data-k="flash" opacity="0"><path d="M232 20l-26 44h22l-12 38 40-52h-24l16-30z" fill="${C.amber}" stroke="${C.dark}" stroke-width="3"/></g>
${tag('bForward', 26, 30)}${tag('bReverse', 26, 56)}${tag('bTempOk', 520, 30)}<text data-k="rpm" x="430" y="276" font-size="22" font-weight="700" text-anchor="middle" fill="${C.dark}">0 rpm</text>${txt(430, 298, 'fSpeed', 'text-anchor="middle"')}<text data-k="temp" x="224" y="284" font-size="22" font-weight="700" text-anchor="middle" fill="${C.dark}">25 °C</text>`),
  draw(q, s, i, o) { move(q('wheel'), 430, 163, `rotate(${s.pos.toFixed(1)})`); q('heat').setAttribute('opacity', clamp((s.temp - 50) / 60, 0, .85).toFixed(2)); q('arrF').setAttribute('opacity', s.v > 30 ? 1 : 0); q('arrR').setAttribute('opacity', s.v < -30 ? 1 : 0); q('flash').setAttribute('opacity', s.trip ? 1 : 0); lamp(q('bForward'), o.bForward); lamp(q('bReverse'), o.bReverse); lamp(q('bTempOk'), i.bTempOk, C.green); q('rpm').textContent = Math.round(Math.abs(s.v)) + ' rpm'; q('temp').textContent = Math.round(s.temp) + ' °C'; }
},
/* ---------- 2. tank ---------- */
tank: {
  name: t2('Water tank', 'Paani ka tank'), goal: t2('fill the tank from 20 % to 80 % twice', 'tank ko 2 baar 20 % se 80 % tak bharo'), d: 'fLevel',
  inp: ['nLevelRaw'], out: ['bPump', 'bAlarm'], btn: [{ k: 'tap', l: t2('Use water', 'Paani use karo'), sw: 1, on: 1 }, { k: 'big', l: t2('Use a lot', 'Bahut zyada use'), sw: 1 }],
  init: () => ({ l: 45, pump: false, fills: 0, low: false, since: 9, al: 0, over: false, dry: false, x: 0 }),
  step(s, i, o, bad) {
    const p = o.bPump, use = (i.tap ? 5 : 0) + (i.big ? 9 : 0); s.since += DT; if (p !== s.pump) { if (s.since < 1) bad(t2('The pump switches ON and OFF too fast. It needs two different levels.', 'Pump bahut jaldi ON-OFF ho raha hai. ON aur OFF ke liye do alag level chahiye.')); s.since = 0; s.pump = p; }
    s.l = clamp(s.l + ((p ? 10 : 0) - (s.l > 0 ? use : 0)) * DT, 0, 100); s.x = (s.x + DT * 40) % 40;
    const over = s.l >= 99.99; if (over && !s.over) bad(t2('The tank overflows. Switch the pump OFF at 80 %.', 'Tank bhar kar beh raha hai. Pump 80 % par OFF karo.')); s.over = over; const dry = s.l <= .01; if (dry && !s.dry && !i.big) bad(t2('The tank is empty. Switch the pump ON at 20 %.', 'Tank khaali ho gaya. Pump 20 % par ON karo.')); s.dry = dry;
    if (s.l < 21) s.low = true; if (s.low && s.l > 79) { s.low = false; s.fills++; } s.al = (s.l < 9 || s.l > 91) && !o.bAlarm ? s.al + DT : 0; if (s.al > .5 && s.al <= .5 + DT) bad(t2('bAlarm must be ON below 10 % and above 90 %.', '10 % se neeche aur 90 % se upar bAlarm ON hona chahiye.')); this.read(s, i);
  },
  read: (s, i) => { i.nLevelRaw = Math.round(s.l * 327.67); }, done: s => s.fills >= 2, prog: s => [`${Math.min(2, s.fills)}`, '2'],
  svg: () => wrap('tank', `<rect y="282" width="640" height="38" fill="${C.floor}"/><path d="M40 236h112v-160h128v14" fill="none" stroke="${C.steel}" stroke-width="16"/><path data-k="in" d="M280 88V262" stroke="${C.water}" stroke-width="10" stroke-dasharray="16 6" opacity="0"/>
<circle cx="96" cy="236" r="34" fill="${C.teal}" stroke="${C.dark}" stroke-width="4"/><g data-k="fan" transform="translate(96 236)"><path d="M0-24C12-16 10-6 0 0 M0 24C-12 16-10 6 0 0 M24 0C16 12 6 10 0 0 M-24 0C-16-12-6-10 0 0" stroke="${C.light}" stroke-width="7" fill="none" stroke-linecap="round"/></g>
<rect x="236" y="66" width="190" height="212" fill="${C.light}"/><rect data-k="water" x="236" y="172" width="190" height="106" fill="${C.water}"/><path d="M236 58V278H426V58" fill="none" stroke="${C.dark}" stroke-width="6" stroke-linejoin="round"/>
${[20, 80].map(v => `<path d="M236 ${278 - v * 2.12}H426" stroke="${C.dark}" stroke-width="1.5" stroke-dasharray="6 5"/>${txt(434, 283 - v * 2.12, v + ' %')}`).join('')}
<path d="M426 256h96v22" fill="none" stroke="${C.steel}" stroke-width="14"/><path data-k="useW" d="M522 280v38" stroke="${C.water}" stroke-width="8" stroke-dasharray="12 5" opacity="0"/><g data-k="spill" opacity="0"><path d="M232 60q-14 6-14 40v170M430 60q14 6 14 40v150" fill="none" stroke="${C.water}" stroke-width="8"/></g>
<text data-k="pc" x="331" y="180" font-size="34" font-weight="700" text-anchor="middle" fill="${C.dark}">45 %</text><text data-k="raw" x="331" y="203" font-size="15" font-weight="600" text-anchor="middle" fill="${C.dark}">nLevelRaw = 14745</text>
<g><rect x="546" y="96" width="38" height="10" fill="${C.dark}"/><path data-k="bAlarm" d="M549 96a16 26 0 0132 0z" fill="${C.off}" stroke="${C.dark}" stroke-width="2"/>${txt(565, 126, 'bAlarm', 'text-anchor="middle"')}</g>${tag('bPump', 62, 296)}`),
  draw(q, s, i, o) { const h = s.l * 2.12, w = q('water'); w.setAttribute('y', (278 - h).toFixed(1)); w.setAttribute('height', h.toFixed(1)); q('pc').textContent = Math.round(s.l) + ' %'; q('raw').textContent = 'nLevelRaw = ' + i.nLevelRaw; q('in').setAttribute('opacity', o.bPump ? 1 : 0); q('in').setAttribute('stroke-dashoffset', -s.x * 2.2); if (o.bPump) this.a = ((this.a || 0) + 14) % 360; move(q('fan'), 96, 236, `rotate(${this.a || 0})`); q('useW').setAttribute('opacity', (i.tap || i.big) && s.l > 0 ? 1 : 0); q('useW').setAttribute('stroke-width', i.big ? 13 : 7); q('useW').setAttribute('stroke-dashoffset', -s.x * 1.7); q('spill').setAttribute('opacity', s.l >= 99.9 ? 1 : 0); lamp(q('bPump'), o.bPump); lamp(q('bAlarm'), o.bAlarm, C.red); }
},
/* ---------- 3. traffic light ---------- */
light: {
  name: t2('Traffic light with a pedestrian button', 'Traffic light, pedestrian button ke saath'), goal: t2('3 people cross the road safely', '3 log surakshit road paar karein'), d: 'bRequest nStep fbStep',
  inp: ['bButton'], out: ['bGreen', 'bYellow', 'bRed', 'bWalk'], btn: [{ k: 'bButton', l: t2('Pedestrian button', 'Pedestrian button'), c: 'grn' }],
  init: () => ({ cars: [{ x: 90, c: 0 }, { x: -160, c: 1 }], people: [], ok: 0, last: '', old: false, next: 2, dang: 0, multi: 0, dark: 0, t: 0 }),
  step(s, i, o, bad) {
    s.t += DT; const G = o.bGreen, Y = o.bYellow, R = o.bRed, W = o.bWalk, n = G + Y + R; if (i.bButton && !s.old && s.people.filter(p => p.y === 0).length < 3) s.people.push({ y: 0, k: s.people.length }); s.old = i.bButton;
    const now = G ? 'G' : Y ? 'Y' : R ? 'R' : ''; s.multi = n > 1 ? s.multi + DT : 0; if (s.multi > .05 && s.multi < .065) bad(t2('More than one light is ON for the cars.', 'Gaadiyon ke liye ek se zyada light ON hai.')); s.dark = n === 0 ? s.dark + DT : 0; if (s.dark > 1 && s.dark < 1.015) bad(t2('No light is ON for the cars.', 'Gaadiyon ke liye koi light ON nahi hai.'));
    if (now && now !== s.last) { if (s.last === 'G' && now === 'R') bad(t2('From green straight to red. The drivers need yellow first.', 'Green se seedha red. Beech me yellow chahiye.')); s.last = now; } const mix = W && !R; if (mix && !s.mix) bad(t2('bWalk is ON but the cars do not have red.', 'bWalk ON hai par gaadiyon ko red nahi hai.')); s.mix = mix;
    const onRoad = s.people.some(p => p.y > 0 && p.y < 1); s.cars.sort((a, b) => b.x - a.x); s.cars.forEach((c, k) => { const front = s.cars[k - 1], stop = 268, d = stop - c.x; let v = 120; if (front && front.x - c.x < 104) v = 0; if (d >= -6 && d < 34 && (R || (Y && d > 4) || (!G && !Y && !R && onRoad))) v = 0; c.x += v * DT; if (onRoad && c.x > 292 && c.x < 392 && !c.hit) { c.hit = 1; bad(t2('Danger! A car drives while a person is on the road.', 'Khatra! Aadmi road par hai aur gaadi chal rahi hai.')); } if (c.x < 200) c.hit = 0; });
    s.cars = s.cars.filter(c => c.x < 740); s.next -= DT; if (s.next <= 0 && (!s.cars.length || s.cars[s.cars.length - 1].x > -70)) { s.cars.push({ x: -100, c: Math.floor(s.t * 7) % 4 }); s.next = 1.6 + (s.t * 13 % 1) * 1.6; }
    s.people.forEach((p, k) => { if (p.y === 0) { if (W) { p.w = (p.w || 0) + DT; if (p.w > .3 + p.k % 3 * .4) p.y = .001; } } else { const was = p.y; p.y += DT / 4.5; if (was < 1 && p.y >= 1) s.ok++; } }); s.people = s.people.filter(p => p.y < 1.4);
  },
  read() {}, done: s => s.ok >= 3, prog: s => [`${Math.min(3, s.ok)}`, '3'],
  svg: () => wrap('light', `<rect y="118" width="640" height="116" fill="#59666B"/><path d="M0 176H300M400 176H640" stroke="${C.light}" stroke-width="4" stroke-dasharray="26 20"/>${[0, 1, 2, 3, 4].map(k => `<rect x="${322 + k * 13}" y="120" width="7" height="112" fill="${C.light}"/>`).join('')}<rect x="308" y="177" width="6" height="55" fill="${C.light}"/>
<g data-k="cars"></g><g data-k="people"></g><rect x="254" y="30" width="9" height="88" fill="${C.dark}"/><rect x="236" y="4" width="45" height="102" rx="8" fill="${C.dark}"/><circle data-k="bRed" cx="258" cy="22" r="13"/><circle data-k="bYellow" cx="258" cy="55" r="13"/><circle data-k="bGreen" cx="258" cy="88" r="13"/>
${txt(228, 27, 'bRed', 'text-anchor="end"')}${txt(228, 60, 'bYellow', 'text-anchor="end"')}${txt(228, 93, 'bGreen', 'text-anchor="end"')}<rect x="414" y="50" width="7" height="68" fill="${C.dark}"/><rect x="399" y="14" width="37" height="42" rx="6" fill="${C.dark}"/><g data-k="man" fill="${C.off}"><circle cx="417.500" cy="23" r="4.500"/><path d="M413 29h9l4 9-3 1.500-3-5v5l4 11h-4.500l-3-8-3 8h-4.500l4-11v-5l-3 5-3-1.500z"/></g>${txt(446, 40, 'bWalk')}<rect x="409" y="242" width="17" height="24" rx="3" fill="${C.amber}" stroke="${C.dark}" stroke-width="2"/><circle data-k="bButton" cx="417.500" cy="254" r="5" fill="${C.light}" stroke="${C.dark}"/>${txt(434, 260, 'bButton')}`),
  draw(q, s, i, o) {
    const col = [C.teal, C.red, C.amber, C.light]; q('cars').innerHTML = s.cars.map(c => `<g transform="translate(${(c.x - 40).toFixed(1)} 183)"><rect y="8" width="84" height="26" rx="8" fill="${col[c.c]}" stroke="${C.dark}" stroke-width="2"/><path d="M16 9l9-15h30l13 15z" fill="#CFE3EA" stroke="${C.dark}" stroke-width="2"/><circle cx="19" cy="35" r="8" fill="${C.dark}"/><circle cx="64" cy="35" r="8" fill="${C.dark}"/></g>`).join('');
    q('people').innerHTML = s.people.map((p, k) => { const y = p.y === 0 ? 246 : 246 - p.y * 152, x = 352 + (p.k % 3 - 1) * 19, sw = p.y > 0 ? Math.sin(p.y * 60) * 5 : 0; return `<g transform="translate(${x} ${y.toFixed(1)})"><path d="M0 16L${(-4 + sw).toFixed(1)} 32M0 16L${(4 - sw).toFixed(1)} 32" stroke="${C.dark}" stroke-width="4" stroke-linecap="round"/><rect x="-6.500" y="-4" width="13" height="22" rx="5" fill="${['#7B4FB5', '#D9762B', '#2F7D4F'][p.k % 3]}"/><circle cy="-11" r="6.500" fill="#C98F62" stroke="${C.dark}"/></g>`; }).join('');
    q('bRed').setAttribute('fill', o.bRed ? '#FF4B33' : '#4A2B2A'); q('bYellow').setAttribute('fill', o.bYellow ? '#FFC21A' : '#4A4126'); q('bGreen').setAttribute('fill', o.bGreen ? '#2FD071' : '#23402F'); q('man').setAttribute('fill', o.bWalk ? '#2FD071' : '#55676C'); lamp(q('bButton'), i.bButton);
  }
},
/* ---------- 4. conveyor ---------- */
conveyor: {
  name: t2('Conveyor that sorts out metal', 'Conveyor jo metal alag kare'), goal: t2('sort 8 boxes, metal down, the others to the right', '8 dabbe chhaanto: metal neeche, baaki right me'), d: 'bRunning nStep fbStart',
  inp: ['bStart', 'bStopNC', 'bPart', 'bMetal', 'bPusherOut', 'bPusherIn'], out: ['bConveyor', 'bPusher'], btn: [{ k: 'bStart', l: t2('Start', 'Start'), c: 'grn' }, { k: 'bStopNC', l: t2('Stop', 'Stop'), c: 'stp', nc: 1 }],
  init: () => ({ b: [{ x: 60, y: 0, m: 0 }], gap: 0, n: 1, st: 0, good: 0, metal: 0, belt: 0, jam: false }),
  step(s, i, o, bad) {
    const X = 340, W = 44; s.st = clamp(s.st + (o.bPusher ? DT : -DT) / .45, 0, 1); let blocked = false;
    for (const b of s.b) if (!b.p && !b.f && s.st > .25 && Math.abs(b.x - X) < 30) { b.p = 1; if (!b.m) bad(t2('A good box was pushed off. Check bMetal first.', 'Achha dabba bhi gira diya. Pehle bMetal dekho.')); }
    for (const b of s.b) if (!b.p && !b.f && s.st > .2 && b.x < X - 28 && b.x + W / 2 > X - 24) blocked = true; if (blocked && o.bConveyor) { if (!s.jam) bad(t2('Jam: the next box ran into the pusher. Stop the belt while the pusher is out.', 'Dabba pusher se takra gaya. Pusher bahar ho tab belt roko.')); s.jam = true; } else if (!blocked) s.jam = false;
    const v = o.bConveyor && !blocked ? 110 * DT : 0; s.belt = (s.belt + v) % 24; s.gap += v; if (s.gap > 150) { s.gap = 0; s.b.push({ x: 0, y: 0, m: [1, 0, 1, 1, 0, 0, 1, 0, 0, 1][s.n++ % 10] }); }
    for (const b of s.b) { if (b.p) { b.y = Math.max(b.y, s.st * 58); if (b.y > 50) b.y += 220 * DT; if (b.y > 122 && !b.d) { b.d = 1; if (b.m) s.metal++; } } else if (b.f) b.f += DT * 2; else { b.x += v; if (b.x > 562) { b.f = .01; if (b.m) bad(t2('A metal box went to the right side.', 'Metal ka dabba right side chala gaya.')); else s.good++; } } } s.b = s.b.filter(b => !(b.d && b.y > 126) && !(b.f > 1)); this.read(s, i);
  },
  read(s, i) { const at = s.b.find(b => !b.p && !b.f && Math.abs(b.x - 340) <= 22); i.bPart = !!at; i.bMetal = !!at && !!at.m; i.bPusherOut = s.st >= .999; i.bPusherIn = s.st <= .001; }, done: s => s.good + s.metal >= 8, prog: s => [`${Math.min(8, s.good + s.metal)}`, '8'],
  svg: () => wrap('conveyor', `<rect y="294" width="640" height="26" fill="${C.floor}"/><g data-k="boxes"></g><rect x="20" y="150" width="550" height="22" rx="11" fill="${C.dark}"/><path data-k="belt" d="M31 161H560" stroke="${C.off}" stroke-width="3" stroke-dasharray="12 12"/><path d="M70 172v122M500 172v122" stroke="${C.steel}" stroke-width="10"/>
<path d="M288 236l12 56h80l12-56" fill="none" stroke="${C.dark}" stroke-width="5"/><path d="M578 200l9 92h42V200" fill="none" stroke="${C.dark}" stroke-width="5"/><text data-k="nm" x="340" y="284" font-size="24" font-weight="700" text-anchor="middle" fill="${C.dark}">0</text><text data-k="ng" x="609" y="284" font-size="24" font-weight="700" text-anchor="middle" fill="${C.dark}">0</text>
<rect x="318" y="8" width="44" height="52" rx="5" fill="${C.teal}" stroke="${C.dark}" stroke-width="3"/><g data-k="rod"><rect x="335" y="26" width="10" height="66" fill="${C.steel}"/><rect x="316" y="86" width="48" height="11" rx="3" fill="${C.dark}"/></g><path d="M286 96v44M394 96v44" stroke="${C.steel}" stroke-width="6"/><path data-k="ray" d="M289 132H391" stroke="${C.red}" stroke-width="2" stroke-dasharray="5 4"/>
${tag('bPart', 150, 22)}${tag('bMetal', 150, 47)}${tag('bPusher', 400, 22)}${tag('bPusherOut', 400, 47)}${tag('bPusherIn', 400, 72)}${tag('bConveyor', 96, 200)}`),
  draw(q, s, i, o) {
    q('boxes').innerHTML = s.b.map(b => { const f = b.f || 0; return `<g transform="translate(${(b.x - 22 + f * 48).toFixed(1)} ${(106 + b.y + (b.p && b.y > 40 ? 36 : 0) + f * f * 120).toFixed(1)}) rotate(${(f * 25).toFixed(0)})"><rect width="44" height="44" rx="3" fill="${b.m ? '#9FB0B8' : '#C99A62'}" stroke="${C.dark}" stroke-width="2.500"/>${b.m ? `<path d="M7 7h3M34 7h3M7 37h3M34 37h3" stroke="${C.dark}" stroke-width="3" stroke-linecap="round"/><text x="22" y="29" font-size="17" font-weight="700" text-anchor="middle" fill="${C.dark}">Fe</text>` : `<path d="M22 1v42M1 22h42" stroke="#A67A45" stroke-width="3"/>`}</g>`; }).join('');
    move(q('rod'), 0, s.st * 58); q('belt').setAttribute('stroke-dashoffset', -s.belt); q('nm').textContent = s.metal; q('ng').textContent = s.good; for (const k of ['bPart', 'bMetal', 'bPusherOut', 'bPusherIn']) lamp(q(k), i[k], C.green); lamp(q('bPusher'), o.bPusher); lamp(q('bConveyor'), o.bConveyor); q('ray').setAttribute('opacity', i.bPart ? .25 : 1);
  }
}
};
/* ---------- one running machine ---------- */
class Machine {
  constructor(id) { this.id = id; this.m = M[id]; this.hold = {}; this.sw = {}; for (const b of this.m.btn) if (b.sw) this.sw[b.k] = !!b.on; this.reset(); }
  reset() { this.s = this.m.init(); this.i = { ...this.sw }; for (const b of this.m.btn) if (!b.sw) this.i[b.k] = !!b.nc; this.o = {}; for (const k of this.m.out) this.o[k] = false; this.press = {}; this.time = 0; this.seen = {}; this.bad = 0; this.why = null; this.won = false; this.m.read(this.s, this.i); }
  /* buttons: a short tap still lasts 8 cycles, so the program cannot miss it */
  down(k) { this.hold[k] = true; this.press[k] = 8; } up(k) { this.hold[k] = false; } flip(k) { this.sw[k] = !this.sw[k]; }
  before() { for (const b of this.m.btn) { if (b.sw) { this.i[b.k] = this.sw[b.k]; continue; } const p = this.hold[b.k] || this.press[b.k] > 0; if (this.press[b.k] > 0) this.press[b.k]--; this.i[b.k] = b.nc ? !p : !!p; } return this.i; }
  after(o) {
    this.o = o; this.time += DT; this.m.step(this.s, this.i, o, w => { this.why = w; const t = this.seen[w[0]]; if (t === undefined || this.time - t > 2) this.bad++; this.seen[w[0]] = this.time; });
    if (!this.won && !this.bad && this.m.done(this.s)) { this.won = true; return true; } return false; }
}
return { M, Machine, has: id => !!M[id], ids: Object.keys(M) };
})();
