/* Checks for the 100 exercises. Each check drives the reader's own program like a test bench: it sets inputs, lets
   time pass and looks at the outputs, so every solution that behaves correctly passes. MIT License. */
window.STCheck = (() => {
'use strict';
const K = { BOOL: 0, INT: 1, REAL: 2, TIME: 3, STR: 4, ENUM: 5, STRUCT: 6, ARRAY: 7, FB: 8 }, dec = new TextDecoder('latin1'), S = window.STEdit;
class Stop extends Error {}
/* ---------- one engine with one program ---------- */
class Rig {
  constructor(Y) { this.Y = Y; this.trace = []; this.n = 0; this.time = 0; }
  str(p) { const b = new Uint8Array(this.Y.memory.buffer); let e = p; while (b[e]) e++; return dec.decode(b.subarray(p, e)); }
  text(s) { const b = Uint8Array.from(s + '\0', c => c.charCodeAt(0) < 256 ? c.charCodeAt(0) : 63), p = this.Y.st_alloc(b.length); new Uint8Array(this.Y.memory.buffer).set(b, p); return p; }
  guard(f) { try { return f(); } catch (e) { if (e.message !== 'ST') throw e; throw Object.assign(new Stop(), { st: { line: this.Y.st_errline(), text: this.str(this.Y.st_error()) } }); } }
  load(src) { this.guard(() => this.Y.st_load(this.text(src))); }
  list(v) { const o = [], Y = this.Y; for (; v; v = Y.st_next(v)) o.push({ n: this.str(Y.st_vname(v)), t: Y.st_vtype(v), off: Y.st_voff(v), s: Y.st_vsec(v), v }); return o; }
  fields(t) { const b = this.Y.st_base(t); return [...(b ? this.fields(b) : []), ...this.list(this.Y.st_vars(t))]; }
  make(name) { const t = name ? this.Y.st_type(this.text(name)) : this.Y.st_type(0); if (!t) this.miss(name || 'PROGRAM'); this.t = t; this.o = this.guard(() => this.Y.st_new(t)); this.trace = []; return this; }
  miss(name) { throw Object.assign(new Stop(), { miss: name }); }
  /* place of  fbMixer.bError  or  aDoor[3]  */
  at(path, t = this.t, p = this.o) {
    for (const w of path.match(/\w+|\[-?\d+\]/g)) {
      if (w[0] === '[') { const e = this.Y.st_elem(t); p += (+w.slice(1, -1) - this.Y.st_lo(t, 0)) * this.Y.st_size(e); t = e; continue; }
      const f = this.fields(t).find(x => x.n.toLowerCase() === w.toLowerCase()); if (!f) this.miss(path); t = f.t; p += f.off;
    }
    return { t, p };
  }
  read({ t, p }) {
    const Y = this.Y, k = Y.st_kind(t); if (k === K.BOOL) return !!Y.st_geti(t, p); if (k === K.STR) return this.str(Y.st_text(t, p));
    if (k === K.ARRAY) { const e = Y.st_elem(t), z = Y.st_size(e), o = []; for (let i = 0; i < Y.st_size(t); i += z) o.push(this.read({ t: e, p: p + i })); return o; } return Y.st_geti(t, p);
  }
  write({ t, p }, v) {
    const Y = this.Y, k = Y.st_kind(t); if (k === K.STR) this.guard(() => Y.st_sets(t, p, this.text(v))); else if (k === K.ARRAY) { const e = Y.st_elem(t), z = Y.st_size(e); v.forEach((x, i) => this.write({ t: e, p: p + i * z }, x)); }
    else if (k > K.ARRAY || k === K.STRUCT) new DataView(Y.memory.buffer).setUint32(p, v, true); else this.guard(() => Y.st_setd(t, p, Number(v)));
  }
  get(path) { return this.read(this.at(path)); }
  show(v, path) {
    if (Array.isArray(v)) return '[' + (v.length > 12 ? [...v.slice(0, 10).map(x => this.show(x)), '...'] : v.map(x => this.show(x))).join(', ') + ']'; if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'; if (typeof v === 'string') return `'${v}'`;
    if (path) { try { const a = this.at(path), k = this.Y.st_kind(a.t); if (k === K.TIME) return ms(v); if (k === K.ENUM) { const f = this.list(this.Y.st_vars(a.t)).find(x => this.Y.st_vval(x.v) === v); if (f) return f.n; } } catch (e) { if (!(e instanceof Stop)) throw e; } }
    return Number.isInteger(v) ? String(v) : String(+v.toFixed(4));
  }
  note(sets, time) { this.trace.push({ sets, time }); if (this.trace.length > 5) this.trace.shift(); }
  put(sets) { const o = []; for (const k in sets) { this.write(this.at(k), sets[k]); o.push(`${k} = ${this.show(sets[k], k)}`); } return o; }
  cycle(n = 1) { this.guard(() => this.Y.st_run(this.o, n, 10)); this.time += n * 10; }
  /* set inputs, then let time pass (normally 60 ms = 6 cycles) */
  go(sets = {}, time = 60) { const o = this.put(sets); this.note(o, time); this.cycle(Math.round(time / 10)); return this; }
  /* the same, but looks at every single cycle */
  each(sets, time, f) { const o = this.put(sets); this.note(o, time); for (let i = 0; i < time / 10; i++) { this.cycle(); f(i * 10 + 10); } return this; }
  pulses(name, sets, time) { let n = 0, old = false; this.each(sets, time, () => { const v = this.get(name); if (v && !old) n++; old = v; }); return n; }
  is(want, tol = 1e-3) { for (const k in want) { this.n++; const v = this.get(k), w = want[k]; if (!like(v, w, tol)) this.bad(`${k} = ${this.show(w, k)}`, `${k} = ${this.show(v, k)}`); } return this; }
  near(k, a, b) { this.n++; const v = this.get(k); if (!(v >= a && v <= b)) this.bad([`${k} between ${num(a)} and ${num(b)}`, `${k} ${num(a)} aur ${num(b)} ke beech`], `${k} = ${this.show(v)}`); return this; }
  ok(c, want, got) { this.n++; if (!c) this.bad(want, got); return this; }
  bad(want, got) { throw Object.assign(new Stop(), { want: [].concat(want), got: [].concat(got), trace: this.trace }); }
  /* functions and methods */
  call(name, ins = {}, self = false) {
    const Y = this.Y, f = Y.st_func(self ? this.t : 0, this.text(name)); if (!f) this.miss(name); const F = this.guard(() => Y.st_frame(f)), V = this.list(Y.st_fvars(f)), by = n => V.find(x => x.n.toLowerCase() === n.toLowerCase()) || this.miss(`${name}.${n}`), shown = [];
    for (const k in ins) { const x = by(k); if (x.s === 3) { const p = Y.st_alloc(Y.st_size(x.t) + 16) + 15 & ~15; this.write({ t: x.t, p }, ins[k]); new DataView(Y.memory.buffer).setUint32(F + x.off, p, true); } else this.write({ t: x.t, p: F + x.off }, ins[k]); shown.push(`${k} := ${x.t && Y.st_kind(x.t) === K.TIME ? ms(ins[k]) : this.show(ins[k])}`); }
    this.trace.push({ sets: [`${name}(${shown.join(', ')})`] }); if (this.trace.length > 3) this.trace.shift(); this.guard(() => Y.st_call(f, F, self ? this.o : 0)); const r = Y.st_fret(f), out = { get: n => this.read({ t: by(n).t, p: F + by(n).off }) }; out.r = r ? this.read({ t: Y.st_vtype(r), p: F + Y.st_voff(r) }) : null; return out;
  }
  fn(name, ins, want, outs = {}, tol = 1e-6) {
    this.trace = []; const c = this.call(name, ins); if (want !== undefined) { this.n++; if (!like(c.r, want, tol)) this.bad([`result ${this.show(want)}`], [`result ${this.show(c.r)}`]); } for (const k in outs) { this.n++; if (!like(c.get(k), outs[k], tol)) this.bad(`${k} = ${this.show(outs[k])}`, `${k} = ${this.show(c.get(k))}`); } return c;
  }
  meth(name, ins, want, outs = {}) { const c = this.call(name, ins, true); if (want !== undefined) { this.n++; if (!like(c.r, want)) this.bad(`${name} = ${this.show(want)}`, `${name} = ${this.show(c.r)}`); } for (const k in outs) { this.n++; if (!like(c.get(k), outs[k])) this.bad(`${k} = ${this.show(outs[k])}`, `${k} = ${this.show(c.get(k))}`); } return c; }
}
const num = v => Number.isInteger(v) ? String(v) : String(+v.toFixed(3));
const ms = v => v >= 60000 && v % 1000 === 0 ? `${Math.floor(v / 60000)} min${v % 60000 ? ` ${v % 60000 / 1000} s` : ''}` : v >= 1000 ? num(v / 1000) + ' s' : v + ' ms';
const like = (a, b, tol = 1e-6) => Array.isArray(b) ? b.every((x, i) => like(a[i], x, tol)) : typeof b === 'number' && typeof a === 'number' ? Math.abs(a - b) <= tol : a === b;
const bits = (n, k) => Array.from({ length: k }, (_, i) => !!(n >> i & 1)), Y1 = true, N0 = false;
/* how long a signal stays in each state: [[value, ms], ...] */
const phases = (r, f, sets, time) => { const o = []; r.each(sets, time, () => { const v = f(); if (o.length && o[o.length - 1][0] === v) o[o.length - 1][1] += 10; else o.push([v, 10]); }); return o; };

/* ---------- the exercises ----------
   d: helper variables that the starting code leaves out, given: objects that are already written, main: the test uses the
   program of the solution (or this one) instead of the reader's, start: own starting code, fb: the block under test */
const C = {
  1: { t: r => r.go({ bSwitch: Y1 }).is({ bLampOn: Y1, bLampOff: N0 }).go({ bSwitch: N0 }).is({ bLampOn: N0, bLampOff: Y1 }) },
  2: { d: 'nHelp', t: r => r.go().is({ nA: 5, nB: 9 }).go({ bSwap: Y1 }).is({ nA: 9, nB: 5, bSwap: N0 }).go({ nA: 1, nB: 2, bSwap: Y1 }, 50).is({ nA: 2, nB: 1 }) },
  3: { t: r => { for (const c of [25, -40, 100, 0]) r.go({ fCelsius: c }).is({ fFahrenheit: c * 1.8 + 32 }, .01); } },
  4: { t: r => r.go().is({ fOutputRpm: 75, fSecondsTurn: .8 }, .001).go({ fMotorRpm: 3000 }).is({ fOutputRpm: 150, fSecondsTurn: .4 }, .001).go({ fMotorRpm: 0 }).is({ fOutputRpm: 0, fSecondsTurn: 0 }) },
  5: { t: r => { for (const n of [7, 8, 0, -7, -2]) r.go({ nNumber: n }).is({ bEven: n % 2 === 0 }); } },
  6: { t: r => { for (const [a, b] of [[12, 30], [5, -3], [4, 4]]) r.go({ nA: a, nB: b }).is({ nLarger: Math.max(a, b), bEqual: a === b }); } },
  7: { t: r => { for (const [a, b, c] of [[1, 2, 3], [1, 3, 2], [3, 1, 2], [2, 2, 1], [-5, -2, -9]]) r.go({ fA: a, fB: b, fC: c }).is({ fLargest: Math.max(a, b, c) }); } },
  8: { t: r => { for (const [a, b] of [[5, 0], [10, 1], [45, 1], [80, 1], [85, 2], [100, 2], [101, 3]]) r.go({ fTemp: a }).is({ nStatus: b }); } },
  9: { t: r => { for (let i = 0; i < 8; i++) { const [a, b, c] = bits(i, 3); r.go({ bLeftButton: a, bRightButton: b, bDoorClosed: c }).is({ bPress: a && b && c }); } } },
  10: { t: r => r.go().is({ bMotor: N0 }).go({ bStart: Y1 }).is({ bMotor: Y1 }).go({ bStart: N0 }).is({ bMotor: Y1 }).go({ bStopNC: N0 }).is({ bMotor: N0 }).go({ bStopNC: Y1 }).is({ bMotor: N0 }).go({ bStart: Y1, bStopNC: N0 }).is({ bMotor: N0 }) },
  11: { t: r => { for (const n of [7384, 59, 3600, 86399]) r.go({ nTotal: n }).is({ nHours: Math.floor(n / 3600), nMinutes: Math.floor(n / 60) % 60, nSeconds: n % 60 }); } },
  12: { t: r => { for (const y of [2028, 2023, 1900, 2000, 2100, 2024]) r.go({ nYear: y }).is({ bLeap: y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) }); } },
  13: { t: r => r.go().is({ fSetpoint: 3000, bLimited: Y1 }).go({ fRequested: 1200 }).is({ fSetpoint: 1200, bLimited: N0 }).go({ fRequested: -5 }).is({ fSetpoint: 0, bLimited: Y1 }) },
  14: { t: r => r.go().is({ fSpeed: 400 }).go({ bDoorOpen: Y1 }).is({ fSpeed: 50 }) },
  15: { t: r => { ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', '???'].forEach((s, i) => r.go({ nDay: i }).is({ sDay: s })); } },
  16: { t: r => { for (let i = 0; i < 8; i++) { const [a, b, c] = bits(i, 3), n = a + b + c; r.go({ bA: a, bB: b, bC: c }).is({ bResult: n >= 2, bDisagree: n === 1 || n === 2 }); } } },
  17: { t: r => r.go({ wStatus: 1 }).is({ wControl: 1 }).go({ wStatus: 9 }).is({ wControl: 0 }).go({ wStatus: 8, bReset: Y1 }).is({ wControl: 128 }).go({ wStatus: 1 }).is({ wControl: 129 }).go({ wStatus: 0, bReset: N0 }).is({ wControl: 0 }) },
  18: { d: 'i', t: r => { for (const n of [1, 137, 128, 0, 255]) r.go({ aDoor: bits(n, 8) }).is({ byDoors: n }); } },
  19: { t: r => r.go().is({ wOut: 0x3412 }).go({ wIn: 0xABCD }).is({ wOut: 0xCDAB }) },
  20: { given: 'P_SafeDivDemo', t: r => { const f = (a, b, c, w) => r.fn('F_SafeDiv', { fTop: a, fBottom: b, fDefault: c }, w); f(100, 4, 0, 25); f(1, -2, 9, -.5); f(100, 0, 7, 7); } },
  21: { t: r => { for (const [a, b] of [[12.34567, 12.35], [-1.239, -1.24], [3.001, 3]]) r.go({ fValue: a }).is({ fRounded: b }, 1e-6); } },
  22: { t: r => { for (const n of [16384, 0, 32767]) r.go({ nRaw: n }).is({ fVolt: n / 32767 * 10 }, .002); } },
  23: { t: r => { for (let h = 0; h < 24; h++) r.go({ nHour: h }).is({ fPrice: h >= 22 || h <= 5 ? 5 : h >= 18 ? 9 : 7 }); } },
  24: { start: 'PROGRAM P_Percent\nVAR\n    nGood    : INT := 450;\n    nTotal   : INT := 500;\n    nHelp    : INT;\n    nPercent : DINT;\nEND_VAR\n// ---------- Implementation ----------\nnHelp    := nGood * 100;\nnPercent := nHelp / nTotal;\n', t: r => { for (const [a, b] of [[450, 500], [250, 500], [30000, 30000]]) r.go({ nGood: a, nTotal: b }).is({ nPercent: a / b * 100 }); } },
  25: { d: 'i', t: r => { for (const n of [100, 10, 1]) r.go({ nN: n }).is({ nSum: n * (n + 1) / 2, bCheck: Y1 }); } },
  26: { t: r => { for (const [n, f] of [[5, 120], [0, 1], [1, 1], [12, 479001600], [20, 2432902008176640000]]) r.fn('F_Factorial', { nN: n }, f, { bError: N0 }); r.fn('F_Factorial', { nN: 21 }, undefined, { bError: Y1 }); r.fn('F_Factorial', { nN: -1 }, undefined, { bError: Y1 }); } },
  27: { d: 'i', t: r => { for (const n of [7, 12]) r.go({ nNumber: n }).is({ aTable: Array.from({ length: 10 }, (_, i) => n * (i + 1)) }); } },
  28: { d: 'i fSum', t: r => r.go().is({ fMin: 1, fMax: 10, fAvg: 5.5 }).go({ aData: [-5, -2, -9, -1, -7, -3, -8, -4, -6, -10] }).is({ fMin: -10, fMax: -1, fAvg: -5.5 }).go({ aData: Array(10).fill(3) }).is({ fMin: 3, fMax: 3, fAvg: 3 }) },
  29: { d: 'i', t: r => r.go().is({ nFound: 4 }).go({ nWanted: 101 }).is({ nFound: 0 }).go({ nWanted: 850 }).is({ nFound: 7 }).go({ nWanted: 1 }).is({ nFound: -1 }) },
  30: { d: 'nHelp i', t: r => r.go().is({ aData: [1, 2, 3, 4, 5, 6, 7] }).go({ bExecute: Y1 }).is({ aData: [7, 6, 5, 4, 3, 2, 1] }).go({}, 10).is({ aData: [7, 6, 5, 4, 3, 2, 1] }) },
  31: { d: 'i', t: r => r.go().is({ nHot: 3, nFirst: 2 }).go({ fLimit: 95 }).is({ nHot: 1, nFirst: 7 }).go({ fLimit: 200 }).is({ nHot: 0, nFirst: 0 }) },
  32: { d: 'bSwapped nHelp i nEnd', t: r => r.go({}, 200).is({ aData: [1, 3, 7, 7, 19, 25, 42, 88] }).go({ aData: [8, 7, 6, 5, 4, 3, 2, 1] }, 200).is({ aData: [1, 2, 3, 4, 5, 6, 7, 8] }) },
  33: { d: 'i', t: r => r.go().is({ nLargest: 45, nSecond: 30 }).go({ aData: [5, 4, 3, 2, 1, 0] }).is({ nLargest: 5, nSecond: 4 }).go({ aData: [1, 2, 3, 9, 9, 9] }).is({ nLargest: 9, nSecond: 3 }).go({ aData: [-5, -4, -3, -8, -9, -7] }).is({ nLargest: -3, nSecond: -4 }) },
  34: { d: 'aBad fbStep i', t: r => {
    const step = bad => { let on = false; r.each({ bStep: Y1, bBadPart: bad }, 60, () => { on = on || r.get('bBlowOut'); }).each({ bStep: N0, bBadPart: N0 }, 60, () => { on = on || r.get('bBlowOut'); }); return on; }; const seen = [step(true)]; for (let i = 0; i < 8; i++) seen.push(step(false));
    const k = seen.indexOf(true); r.ok(k >= 4 && k <= 5 && seen.slice(k + 2).every(x => !x), ['bBlowOut = TRUE when the bad part reaches position 5', 'bad part position 5 par pahunche tab bBlowOut = TRUE'], k < 0 ? ['bBlowOut never became TRUE', 'bBlowOut kabhi TRUE nahi hua'] : [`bBlowOut = TRUE after ${k + 1} step pulses`, `bBlowOut ${k + 1} step pulse ke baad TRUE hua`]); } },
  35: { t: r => { for (const v of [0, 1, 7, 0xFFFFFFFF, 0x80000001, 0xF0F0]) r.fn('F_CountBits', { dwValue: v }, v.toString(2).replace(/0/g, '').length); } },
  36: { t: r => { for (let n = 0; n < 60; n++) { let p = n > 1; for (let k = 2; k < n; k++) if (n % k === 0) p = false; r.fn('F_IsPrime', { nNumber: n }, p); } r.fn('F_IsPrime', { nNumber: 7919 }, true); r.fn('F_IsPrime', { nNumber: 7921 }, false); } },
  37: { d: 'nMachine nDay', t: r => r.go().is({ aTotal: [63, 108, 87], nBest: 2 }).go({ aParts: [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 2, 5, 5, 5, 5, 5, 5, 5] }).is({ aTotal: [7, 2, 35], nBest: 3 }).go({ aParts: [9, 9, 9, 9, 9, 9, 9, 1, 1, 1, 1, 1, 1, 1, 5, 5, 5, 5, 5, 5, 5] }).is({ aTotal: [63, 7, 35], nBest: 1 }) },
  38: { t: r => { for (const [a, b, c] of [[48, 36, 12], [36, 48, 12], [7, 13, 1], [100, 10, 10], [17, 17, 17]]) r.fn('F_Gcd', { nA: a, nB: b }, c); } },
  39: { t: r => { for (const [a, b] of [[3, 1450], [12, 900]]) r.go({ nMotor: a, nSpeed: b }).is({ sText: `Motor ${a}: ${b} rpm` }); } },
  40: { t: r => { for (const [s, v] of [['CM-04711', Y1], ['CM-0471', N0], ['CM-047111', N0], ['XX-04711', N0], ['', N0]]) r.fn('F_IsValidCode', { sCode: s }, v); } },
  41: { t: r => { r.fn('F_SplitKeyValue', { sLine: 'speed=1200' }, Y1, { sKey: 'speed', sValue: '1200' }); r.fn('F_SplitKeyValue', { sLine: 'x=5' }, Y1, { sKey: 'x', sValue: '5' }); r.fn('F_SplitKeyValue', { sLine: 'speed' }, N0); } },
  42: { t: r => { for (const s of ['TwinCAT', 'ab', 'a', '']) r.fn('F_ReverseText', { sText: s }, [...s].reverse().join('')); } },
  43: { t: r => { for (const [s, c, n] of [['a;b;;c', ';', 3], ['banana', 'a', 3], ['banana', 'x', 0], ['', ';', 0]]) r.fn('F_CountChar', { sText: s, sChar: c }, n); } },
  44: { t: r => { for (const [n, l, s] of [[7, 4, '0007'], [123, 4, '0123'], [5, 1, '5'], [12345, 4, '12345']]) r.fn('F_PadZero', { nNumber: n, nLength: l }, s); } },
  45: { t: r => { r.fn('F_ReadXY', { sTelegram: 'X12.5;Y7.25' }, Y1, { fX: 12.5, fY: 7.25 }); r.fn('F_ReadXY', { sTelegram: 'X-3.0;Y100.0' }, Y1, { fX: -3, fY: 100 }); r.fn('F_ReadXY', { sTelegram: 'X12.5' }, N0); } },
  46: { t: r => { for (const s of ['LEVEL', 'ABBA', 'AB', 'A', 'ABCA']) r.fn('F_IsPalindrome', { sText: s }, s === [...s].reverse().join('')); } },
  47: { d: 'fbEdge', t: r => r.go().is({ bLight: N0 }).go({ bButton: Y1 }).is({ bLight: Y1 }).go({ bButton: N0 }).is({ bLight: Y1 }).go({ bButton: Y1 }, 70).is({ bLight: N0 }).go({ bButton: N0 }).is({ bLight: N0 }) },
  48: { d: 'fbTimer', t: r => {
    r.go().is({ bLamp: N0 }); const p = phases(r, () => r.get('bLamp'), { bEnable: Y1 }, 6000).slice(1, -1); r.ok(p.length >= 6, ['the lamp blinks: 500 ms ON, 500 ms OFF', 'lamp blink kare: 500 ms ON, 500 ms OFF'], [`it changed ${p.length + 1} times in 6 s`, `6 s me ${p.length + 1} baar badla`]);
    for (const [v, t] of p) r.ok(t >= 470 && t <= 550, [`bLamp ${v ? 'ON' : 'OFF'} for 500 ms`, `bLamp 500 ms ${v ? 'ON' : 'OFF'}`], [`${ms(t)}`]); r.go({ bEnable: N0 }).is({ bLamp: N0 }); } },
  49: { fb: 'FB_Debounce', t: r => { for (let i = 0; i < 6; i++) r.go({ bRaw: Y1 }, 20).is({ bClean: N0 }).go({ bRaw: N0 }, 20).is({ bClean: N0 }); r.go({ bRaw: Y1 }, 40).is({ bClean: N0 }).go({}, 50).is({ bClean: Y1 }).go({ bRaw: N0 }, 30).is({ bClean: Y1 }).go({ bRaw: Y1 }, 100).is({ bClean: Y1 }).go({ bRaw: N0 }, 100).is({ bClean: N0 }); } },
  50: { d: 'fbRunOn', t: r => r.go().is({ bFan: N0 }).go({ bHeater: Y1 }).is({ bFan: Y1 }).go({ bHeater: N0 }, 29500).is({ bFan: Y1 }).go({}, 800).is({ bFan: N0 }) },
  51: { d: 'fbLight', t: r => r.go().is({ bLight: N0 }).go({ bButtonUp: Y1 }).is({ bLight: Y1 }).go({ bButtonUp: N0 }, 120000).is({ bLight: Y1 }).go({ bButtonDown: Y1 }).go({ bButtonDown: N0 }, 178000).is({ bLight: Y1 }).go({}, 3000).is({ bLight: N0 }) },
  52: { d: 'fbTick', t: r => { r.go({}, 5000).is({ nSeconds: 0 }).go({ bRunning: Y1 }, 10500).near('nSeconds', 10, 11); const n = r.get('nSeconds'); r.go({ bRunning: N0 }, 3000).is({ nSeconds: n }); } },
  53: { d: 'fbParts fbFull', t: r => { const part = n => { for (let i = 0; i < n; i++) r.go({ bSensor: Y1 }).go({ bSensor: N0 }); }; part(9); r.is({ bBoxFull: N0 }); part(1); r.is({ bBoxFull: Y1 }).go({ bNewBox: Y1 }).go({ bNewBox: N0 }).is({ bBoxFull: N0, nBoxes: 1 }); part(9); r.is({ bBoxFull: N0 }); part(1); r.is({ bBoxFull: Y1 }).go({ bNewBox: Y1 }).go({ bNewBox: N0 }).is({ nBoxes: 2 }); } },
  54: { d: 'fbCars bReset', t: r => { const car = (k, n) => { for (let i = 0; i < n; i++) r.go({ [k]: Y1 }).go({ [k]: N0 }); }; r.go().is({ nFree: 50, bFull: N0 }); car('bEntry', 49); r.is({ nFree: 1, bFull: N0 }); car('bEntry', 1); r.is({ nFree: 0, bFull: Y1 }); car('bExit', 2); r.is({ nFree: 2, bFull: N0 }); } },
  55: { fb: 'FB_PressType', t: r => {
    const p = (time, S, L) => { let s = 0, l = 0, a = N0, b = N0; const look = () => { const x = r.get('bShort'), y = r.get('bLong'); s += x && !a; l += y && !b; a = x; b = y; }; r.each({ bButton: Y1 }, time, look).each({ bButton: N0 }, 200, look); r.ok(s === S && l === L && !a && !b, [`${S} short pulse, ${L} long pulse`, `${S} short pulse, ${L} long pulse`], [`${s} short, ${l} long`]); };
    r.go(); p(300, 1, 0); p(2500, 0, 1); p(800, 1, 0); p(1500, 0, 1); } },
  56: { fb: 'FB_DoubleClick', t: r => { r.go(); const click = (gaps, want) => { let n = 0; for (const g of gaps) n += r.pulses('bDouble', { bButton: Y1 }, 50) + r.pulses('bDouble', { bButton: N0 }, g); r.ok(n === want && !r.get('bDouble'), [`${want} pulse on bDouble`, `bDouble par ${want} pulse`], [`${n}`]); }; click([100, 800], 1); click([700, 800], 0); click([200, 800], 1); } },
  57: { d: 'fbMinute', t: r => { r.go({ bMotor: N0 }, 120000).is({ nMinutes: 0 }).go({ bMotor: Y1 }, 185000).is({ nMinutes: 3, fHours: .05, bService: N0 }, .001).go({ nMinutes: 60000 }).is({ bService: N0 }).go({ nMinutes: 120060 }).is({ bService: Y1 }); } },
  58: { fb: 'FB_PulseWatchdog', t: r => { for (let i = 0; i < 8; i++) r.go({ bMotor: Y1, bPulse: i % 2 === 0 }, 1000).is({ bFault: N0 }); r.go({}, 2500).is({ bFault: Y1 }).go({ bMotor: N0 }).is({ bFault: Y1 }).go({ bReset: Y1 }).is({ bFault: N0 }).go({ bReset: N0 }, 5000).is({ bFault: N0 }); } },
  59: { fb: 'FB_SlowPwm', t: r => { for (const pc of [30, 0, 100, 75]) { r.go({ fPercent: pc }, 20000); let n = 0; r.each({}, 40000, () => { n += r.get('bOut'); }); n /= 40; r.ok(Math.abs(n - pc) < 2, [`bOut TRUE for ${pc} % of the time`, `bOut ${pc} % time TRUE`], `${num(+n.toFixed(1))} %`); } } },
  60: { d: 'fbPart fbWatch bRunning', t: r => { for (let i = 0; i < 6; i++) r.go({ bSensor: Y1 }, 100).go({ bSensor: N0 }, 1900); r.near('fRate', 29, 31); for (let i = 0; i < 4; i++) r.go({ bSensor: Y1 }, 100).go({ bSensor: N0 }, 900); r.near('fRate', 58, 62).go({}, 62000).is({ fRate: 0 }); } },
  61: { t: r => { for (const [a, b] of [[0, -50], [32767, 150], [16383.5, 50]]) r.fn('F_ScaleRange', { fIn: a, fInMin: 0, fInMax: 32767, fOutMin: -50, fOutMax: 150 }, b); r.fn('F_ScaleRange', { fIn: 12, fInMin: 4, fInMax: 20, fOutMin: 0, fOutMax: 10 }, 5); } },
  62: { t: r => { for (const [a, b] of [[10, Y1], [10.4, Y1], [9.6, Y1], [10.6, N0], [9, N0]]) r.fn('F_InTolerance', { fValue: a, fTarget: 10, fTolerance: .5 }, b); } },
  63: { t: r => { const b = [1, 2, 4, 8, 255, ...Array(59).fill(0)]; for (const [n, v] of [[4, 15], [1, 1], [5, 240], [0, 0]]) r.fn('F_XorChecksum', { nLength: n, aBuffer: b }, v); } },
  64: { given: 'P_StatisticsDemo', t: r => { const a = [20, 22, 27, ...Array(97).fill(0)]; r.fn('F_Statistics', { nCount: 3, aData: a }, Y1, { fMin: 20, fMax: 27, fAvg: 23 }); r.fn('F_Statistics', { nCount: 2, aData: a.map(x => -x) }, Y1, { fMin: -22, fMax: -20, fAvg: -21 }); r.fn('F_Statistics', { nCount: 0, aData: a }, N0); } },
  65: { fb: 'FB_MotorFeedback', t: r => r.go().is({ bContactor: N0, bRunning: N0, bFault: N0 }).go({ bOn: Y1 }).is({ bContactor: Y1, bRunning: N0 }).go({ bFeedback: Y1 }, 3000).is({ bRunning: Y1, bFault: N0, bContactor: Y1 }).go({ bOn: N0, bFeedback: N0 }).is({ bContactor: N0, bRunning: N0 }).go({ bOn: Y1 }, 800).is({ bFault: N0 }).go({}, 400).is({ bFault: Y1, bContactor: N0 }).go({ bOn: N0 }).is({ bFault: Y1 }).go({ bReset: Y1 }).is({ bFault: N0 }) },
  66: { fb: 'FB_Alarm', t: r => { const lamp = (a, b) => r.go({ bBlink: Y1 }).is({ bLamp: a }).go({ bBlink: N0 }).is({ bLamp: b }); lamp(N0, N0); r.go({ bCause: Y1 }).is({ bActive: Y1 }); lamp(Y1, N0); r.go({ bCause: N0 }).is({ bActive: Y1 }); lamp(Y1, N0); r.go({ bCause: Y1 }).go({ bAck: Y1 }).go({ bAck: N0 }); lamp(Y1, Y1); r.go({ bCause: N0 }).is({ bActive: N0 }); lamp(N0, N0); } },
  67: { d: 'bInvalid', t: r => r.go({ nSelect: 2, bLoad: Y1 }).go({ bLoad: N0 }).is({ 'stActive.sName': 'Blue', 'stActive.fTemp': 75, 'stActive.tMix': 45000 }).go({ nSelect: 3, bRunning: Y1, bLoad: Y1 }).go({ bLoad: N0 }).is({ 'stActive.sName': 'Blue' }).go({ bRunning: N0 }).go({ bLoad: Y1 }).is({ 'stActive.sName': 'Yellow', 'stActive.tMix': 80000 }) },
  68: { fb: 'FB_Thermostat', t: r => { for (const [a, b] of [[18, Y1], [20, Y1], [20.8, Y1], [21.2, N0], [20, N0], [19.2, N0], [18.8, Y1]]) r.go({ fTemp: a }).is({ bHeating: b }); } },
  69: { d: 'i', t: r => { r.go({ aOn: bits(11, 5) }).is({ nRunning: 3, bAnyFault: N0 }).go({ aOn: bits(31, 5) }).is({ nRunning: 5 }).go({ aOn: bits(11, 5), aOverload: bits(2, 5) }).is({ nRunning: 2, bAnyFault: Y1 }); } },
  70: { d: 'fbPress', t: r => { const press = () => r.go({ bButton: Y1 }).go({ bButton: N0 }); r.go().is({ eMode: 0 }); for (const m of [1, 2, 3, 0, 1]) { press(); r.is({ eMode: m }); } r.go({ bMoving: Y1 }); press(); r.is({ eMode: 1 }).go({ bMoving: N0 }); press(); r.is({ eMode: 2 }); } },
  71: { d: 'bRequest nStep nOld bEntry fbStep tStep', t: r => {
    r.go({}, 30000).is({ bGreen: Y1, bYellow: N0, bRed: N0, bWalk: N0 }); r.make().go({}, 2000).is({ bGreen: Y1 }).go({ bButton: Y1 }).go({ bButton: N0 }, 7400).is({ bGreen: Y1, bRed: N0 });
    const p = phases(r, () => ['bGreen', 'bYellow', 'bRed', 'bWalk'].filter(k => r.get(k)).join(' + ') || '-', {}, 30000), W = [['bGreen', 200, 1200], ['bYellow', 2800, 3300], ['bRed + bWalk', 7700, 8400], ['bRed', 2700, 3400], ['bGreen', 1000, 1e9]].map((x, i) => [...x, ['10 s', '3 s', '8 s', '3 s', ''][i]]);
    W.forEach(([k, a, b, s], i) => { const q = p[i] || ['-', 0]; r.ok(q[0] === k && q[1] >= a && q[1] <= b, [`${i + 1}. ${k}${s ? ', ' + s : ''}`], [`${i + 1}. ${q[0]}, ${ms(q[1] + (i ? 0 : 9460))}`]); }); } },
  72: { t: r => {
    let old = r.get('bPump'), lo = 0, hi = 0; r.each({}, 3000000, () => { const v = r.get('bPump'), l = r.get('fLevel'); if (v !== old) { old = v; if (v) { lo++; if (l < 17 || l > 21.5) r.bad(['pump ON at 20 %', 'pump 20 % par ON'], [`pump ON at ${num(l)} %`, `pump ${num(l)} % par ON`]); } else { hi++; if (l < 78.5 || l > 83) r.bad(['pump OFF at 80 %', 'pump 80 % par OFF'], [`pump OFF at ${num(l)} %`, `pump ${num(l)} % par OFF`]); } } });
    r.ok(lo && hi, ['the level goes up and down between 20 % and 80 %', 'level 20 % aur 80 % ke beech upar-neeche ho'], [`after 50 minutes: fLevel = ${num(r.get('fLevel'))}, bPump switched ON ${lo} times`, `50 minute baad: fLevel = ${num(r.get('fLevel'))}, bPump ${lo} baar ON hua`]); } },
  73: { fb: 'FB_StarDelta', t: r => {
    r.go({ bStopNC: Y1 }).is({ bMain: N0, bStar: N0, bDelta: N0 }).go({ bStart: Y1 }).is({ bMain: Y1, bStar: Y1, bDelta: N0 }); const p = phases(r, () => { const s = r.get('bStar'), d = r.get('bDelta'); if (s && d) r.bad(['bStar and bDelta never ON together', 'bStar aur bDelta kabhi saath me ON nahi'], ['both ON', 'dono ON']); return s ? 'bStar' : d ? 'bDelta' : '-'; }, { bStart: N0 }, 8000);
    [['bStar', 4700, 5200], ['-', 60, 250], ['bDelta', 1000, 9000]].forEach(([k, a, b], i) => { const q = p[i] || ['-', 0]; r.ok(q[0] === k && q[1] >= a && q[1] <= b, [['bStar 5 s', 'gap 100 ms', 'bDelta'][i]], [`${q[0] === '-' ? 'gap' : q[0]} ${ms(q[1])}`]); }); r.is({ bMain: Y1 }).go({ bStopNC: N0 }).is({ bMain: N0, bStar: N0, bDelta: N0 }).go({ bStopNC: Y1 }).is({ bMain: N0 }); } },
  74: { d: 'fbPress nStep bLastUp', t: r => { const press = () => r.go({ bButton: Y1 }).go({ bButton: N0 }); r.go({ bIsClosed: Y1 }).is({ bUp: N0, bDown: N0 }); press(); r.is({ bUp: Y1, bDown: N0 }).go({ bIsClosed: N0 }); press(); r.is({ bUp: N0, bDown: N0 }); press(); r.is({ bUp: N0, bDown: Y1 }).go({ bBeamOk: N0 }).is({ bUp: Y1, bDown: N0 }).go({ bBeamOk: Y1 }).go({ bIsOpen: Y1 }).is({ bUp: N0, bDown: N0 }); press(); r.is({ bDown: Y1 }).go({ bIsOpen: N0 }).go({ bIsClosed: Y1 }).is({ bUp: N0, bDown: N0 }); } },
  75: { d: 'nStep nOld bEntry fbStep tStep', t: r => {
    r.go().is({ bConveyor: N0, bValve: N0 }).go({ bRun: Y1 }).is({ bConveyor: Y1, bValve: N0 }); for (const n of [1, 2]) { const p = phases(r, () => { if (r.get('bValve') && r.get('bConveyor')) r.bad(['conveyor stands still while filling', 'filling ke time conveyor ruka rahe'], 'bConveyor = TRUE'); return r.get('bValve'); }, { bBottle: Y1 }, 4400); const q = p.find(x => x[0]) || [0, 0]; r.ok(q[1] >= 2800 && q[1] <= 3200, 'bValve 3 s', `bValve ${ms(q[1])}`); r.ok(p[0][1] >= 400 && p[0][1] <= 700, ['500 ms before filling', 'filling se pehle 500 ms'], ms(p[0][1])); r.is({ bConveyor: Y1, nBottles: n }).go({}, 3000).is({ nBottles: n, bValve: N0 }).go({ bBottle: N0 }, 500).is({ bConveyor: Y1 }); } } },
  76: { fb: 'FB_Cylinder', t: r => r.go({ bSensorIn: Y1 }).is({ bIsIn: Y1, bIsOut: N0, nErrorId: 0 }).go({ bExtend: Y1, bSensorIn: N0 }, 1000).is({ bValve: Y1, bIsIn: N0, bIsOut: N0, nErrorId: 0 }).go({ bSensorOut: Y1 }, 3000).is({ bIsOut: Y1, nErrorId: 0 }).go({ bExtend: N0, bSensorOut: N0 }, 1500).is({ nErrorId: 0 }).go({}, 1000).is({ nErrorId: 2 }).go({ bSensorIn: Y1 }).go({ bReset: Y1 }).go({ bReset: N0 }).is({ nErrorId: 0 }).go({ bSensorOut: Y1 }).is({ nErrorId: 3 }) },
  77: { d: 'fbOn2 fbOn1 fbOff2 fbOff3', t: r => { const m = (a, b, c) => r.is({ bMotor1: !!a, bMotor2: !!b, bMotor3: !!c }); r.go(); m(0, 0, 0); r.go({ bRun: Y1 }); m(0, 0, 1); r.go({}, 1700); m(0, 0, 1); r.go({}, 500); m(0, 1, 1); r.go({}, 1500); m(0, 1, 1); r.go({}, 600); m(1, 1, 1); r.go({ bRun: N0 }); m(0, 1, 1); r.go({}, 1700); m(0, 1, 1); r.go({}, 500); m(0, 0, 1); r.go({}, 1500); m(0, 0, 1); r.go({}, 700); m(0, 0, 0); } },
  78: { d: 'aEdge', t: r => { const coin = k => r.pulses('bRelease', { [k]: Y1 }, 60) + r.pulses('bRelease', { [k]: N0 }, 60), rel = (k, n) => { const v = coin(k); r.ok(v === n, [`${n} pulse on bRelease`, `bRelease par ${n} pulse`], `${v}`); }; r.go(); rel('bCoin10', 0); r.is({ nCredit: 10 }); rel('bCoin10', 0); rel('bCoin10', 1); r.is({ nChange: 5, nCredit: 0 }); rel('bCoin5', 0); rel('bCoin20', 1); r.is({ nCredit: 0, nChange: 0 }); rel('bCoin20', 0); r.go({ bCancel: Y1 }).is({ nChange: 20, nCredit: 0 }).go({ bCancel: N0 }); } },
  79: { d: 'fbDemand bUseTwo', t: r => {
    const one = () => { const a = r.get('bPump1'), b = r.get('bPump2'); r.ok(a !== b, ['exactly one pump runs', 'theek ek pump chale'], `bPump1 = ${r.show(a)}, bPump2 = ${r.show(b)}`); return a ? 1 : 2; }; r.go().is({ bPump1: N0, bPump2: N0 }).go({ bDemand: Y1 }); const a = one(), b = 3 - a; r.go({ bDemand: N0 }).is({ bPump1: N0, bPump2: N0 }).go({ bDemand: Y1 }).is({ [`bPump${b}`]: Y1, [`bPump${a}`]: N0 }).go({ [`bFault${b}`]: Y1 }).is({ [`bPump${a}`]: Y1, [`bPump${b}`]: N0, bNoPump: N0 }).go({ [`bFault${a}`]: Y1 }).is({ bPump1: N0, bPump2: N0, bNoPump: Y1 }); } },
  80: { d: 'aCall bUpward bAbove bBelow fbDoor i', t: r => { const call = f => r.go({ aButton: [1, 2, 3].map(x => f.includes(x)) }).go({ aButton: [N0, N0, N0] }), s = (d, u, n) => r.is({ bDoor: !!d, bUp: !!u, bDown: !!n }); r.go(); s(0, 0, 0); call([2, 3]); s(0, 1, 0); r.go({ nFloor: 2 }); s(1, 0, 0); call([1]); r.go({}, 2400); s(1, 0, 0); r.go({}, 900); s(0, 1, 0); r.go({ nFloor: 3 }); s(1, 0, 0); r.go({}, 3300); s(0, 0, 1); r.go({ nFloor: 2 }); s(0, 0, 1); r.go({ nFloor: 1 }); s(1, 0, 0); r.go({}, 4000); s(0, 0, 0); } },
  81: { d: 'fbStart stOff fbStep', t: r => { const s = (w, h, d, n) => r.is({ 'stOut.bWater': !!w, 'stOut.bHeat': !!h, 'stOut.bDrum': !!d, 'stOut.bDrain': !!n }); r.go(); s(0, 0, 0, 0); r.go({ bStart: Y1 }).go({ bStart: N0 }, 10000); s(1, 0, 0, 0); r.go({}, 9000); s(1, 0, 0, 0); r.go({}, 2000); s(0, 1, 1, 0); r.go({}, 57000); s(0, 1, 1, 0); r.go({}, 10000); s(0, 0, 0, 1); r.go({}, 20000); s(1, 0, 1, 0); r.go({}, 40000); s(0, 0, 1, 1); r.go({}, 25000); s(0, 0, 0, 0); r.go({ bStart: Y1 }).go({ bStart: N0 }); s(1, 0, 0, 0); } },
  82: { fb: 'FB_GripRetry', t: r => { r.go().is({ bClose: N0, bDone: N0, bError: N0 }).go({ bExecute: Y1 }).is({ bClose: Y1, bDone: N0 }).go({ bPart: Y1 }, 1200).is({ bClose: Y1, bDone: Y1, bError: N0 }).go({ bExecute: N0, bPart: N0 }).is({ bDone: N0 }).go({}, 1000); const n = r.pulses('bClose', { bExecute: Y1 }, 6000); r.ok(n === 3, ['the gripper closes 3 times', 'gripper 3 baar band ho'], [`${n} times`, `${n} baar`]); r.is({ bError: Y1, bDone: N0, bClose: N0 }).go({ bExecute: N0 }).is({ bError: N0 }); } },
  83: { fb: 'FB_LowPass', t: r => { r.go({ fIn: 5 }, 10).is({ fOut: 5 }); r.make('FB_LowPass').go({ fIn: 0 }, 50).go({ fIn: 1 }, 500).near('fOut', .58, .68).go({}, 2500).near('fOut', .98, 1.0001); } },
  84: { fb: 'FB_MovingAverage', t: r => { const v = []; for (let i = 0; i < 45; i++) { v.push(i * i % 17); r.go({ fIn: v[i] }, 10); if (i >= 12) r.is({ fOut: v.slice(-10).reduce((a, b) => a + b) / 10 }, 1e-6); } } },
  85: { fb: 'FB_Ramp', t: r => { let old = 0; r.each({ fTarget: 250 }, 1000, () => { const v = r.get('fOut'); if (Math.abs(v - old) > 1.0001) r.bad(['at most 1 unit per 10 ms cycle', '10 ms ke ek cycle me zyada se zyada 1 unit'], num(v - old)); old = v; }).near('fOut', 97, 101).go({}, 2000).is({ fOut: 250, bReached: Y1 }).go({ fTarget: -50 }, 1000).near('fOut', 149, 153).is({ bReached: N0 }).go({}, 3000).is({ fOut: -50, bReached: Y1 }); } },
  86: { fb: 'FB_CurrentInput', t: r => { for (const [a, b] of [[4, 0], [12, 5], [20, 10], [16, 7.5]]) r.go({ fMilliAmp: a }).is({ fValue: b, bWireBreak: N0, bShortCircuit: N0 }); r.go({ fMilliAmp: 1 }).is({ bWireBreak: Y1, bShortCircuit: N0, fValue: 7.5 }).go({ fMilliAmp: 12 }).is({ bWireBreak: N0, fValue: 5 }).go({ fMilliAmp: 22 }).is({ bShortCircuit: Y1, bWireBreak: N0, fValue: 5 }); } },
  87: { given: 'P_OvenTest', main: 1, t: r => { let mx = 0; r.each({}, 600000, () => { const o = r.get('fbPi.fOut'); if (o < -1e-6 || o > 100.0001) r.bad(['fOut between 0 and 100', 'fOut 0 aur 100 ke beech'], `fOut = ${num(o)}`); mx = Math.max(mx, r.get('fTemp')); }); r.near('fTemp', 79, 81).ok(mx < 88, ['oven never above 88 degrees', 'oven kabhi 88 degree se upar na jaye'], `${num(mx)}`); r.make('FB_PiController').go({ bEnable: Y1, fSetpoint: 80, fActual: 20 }, 600000).is({ fOut: 100 }).go({ fActual: 85 }, 120000); const o = r.get('fOut'); r.ok(o < 50, ['fOut goes down again soon (anti-windup)', 'fOut jaldi neeche aaye (anti-windup)'], `fOut = ${num(o)}`); } },
  88: { given: 'P_TankVolume', t: r => { const X = [0, .5, 1, 1.5, 2], Z = [0, 120, 400, 680, 800]; for (const [x, y] of [[.75, 260], [0, 0], [.5, 120], [1.75, 740], [2, 800], [.1, 24]]) r.fn('F_Interpolate', { fX: x, aX: X, aY: Z }, y); } },
  89: { given: 'P_CounterTest', main: 'PROGRAM P_Check\nVAR\n fbCounter : FB_LimitCounter;\n nLimit : UDINT;\n nRead : UDINT;\n bSet : BOOL;\n bInc : BOOL;\n bReset : BOOL;\n bOut : BOOL;\nEND_VAR\nIF bSet THEN\n fbCounter.Limit := nLimit;\n bSet := FALSE;\nEND_IF\nIF bInc THEN\n fbCounter.Increment();\n bInc := FALSE;\nEND_IF\nIF bReset THEN\n fbCounter.Reset();\n bReset := FALSE;\nEND_IF\nnRead := fbCounter.Limit;\nbOut := fbCounter.bLimitReached;\n',
    t: r => { const act = (n, k, sets = {}) => { const o = r.put(sets); r.write(r.at(k), true); r.trace.push({ sets: [n], time: 0 }); if (r.trace.length > 5) r.trace.shift(); r.cycle(3); void o; }, lim = (n, w) => { act(`Limit := ${n}`, 'bSet', { nLimit: n }); r.ok(r.get('nRead') === w, `Limit = ${w}`, `Limit = ${r.get('nRead')}`); }, out = w => r.ok(r.get('bOut') === w, `bLimitReached = ${r.show(w)}`, `bLimitReached = ${r.show(!w)}`); lim(3, 3); lim(0, 3); for (const w of [N0, N0, Y1]) { act('Increment()', 'bInc'); out(w); } act('Reset()', 'bReset'); out(N0); act('Increment()', 'bInc'); out(N0); } },
  90: { given: 'P_ValveDemo', main: 1, t: r => r.go().is({ bReady: N0 }).go({ bOpen: Y1 }).is({ bReady: Y1 }).go({ bOpen: N0 }).is({ bReady: N0 }).go({ bUseMotor: Y1, bOpen: Y1 }, 4500).is({ bReady: N0 }).go({}, 800).is({ bReady: Y1 }).go({ bOpen: N0 }).is({ bReady: N0 }) },
  91: { given: 'P_DeviceDemo', main: 1, t: r => r.go().is({ bAnyError: N0 }).go({ fTemp: 999 }).go({ fTemp: 25 }).is({ 'fbTemp.bError': Y1, 'fbPressure.bError': N0, bAnyError: Y1 }).go({ bReset: Y1 }).go({ bReset: N0 }).is({ bAnyError: N0 }).go({ bPressure: N0 }).is({ 'fbPressure.bError': Y1, 'fbTemp.bError': N0 }).go({ bPressure: Y1 }).is({ 'fbPressure.bError': Y1 }) },
  92: { given: 'P_FifoDemo', fb: 'FB_Fifo', t: r => { const q = []; let s = 7; r.meth('Pop', {}, N0); for (let i = 1; i < 300; i++) { s = s * 1103515245 + 12345 & 0x7fffffff; if ((s >> 16) % 100 < (i % 120 < 60 ? 80 : 25)) { r.meth('Push', { nValue: i }, q.length < 16); if (q.length < 16) q.push(i); } else if (q.length) r.meth('Pop', {}, Y1, { nValue: q.shift() }); else r.meth('Pop', {}, N0); r.meth('Count', {}, q.length); r.trace = r.trace.filter(x => !/^Count/.test(x.sets[0])); } } },
  93: { given: 'P_GroupDemo', main: 1, t: r => { r.go().is({ nRunning: 0 }).go({ bStart: Y1 }).is({ nRunning: 2 }).go({ bStart: N0 }).is({ nRunning: 2 }).go({ bStop: Y1 }).is({ nRunning: 0 }).go({ bStop: N0, 'fbDrill.bLocked': Y1 }).go({ bStart: Y1 }).is({ nRunning: 1 }); r.make('FB_MachineGroup'); r.meth('Add', { ipMachine: 0 }, N0); r.meth('StartAll', {}); r.meth('RunningCount', {}, 0); } },
  94: { given: 'P_LoggerDemo', main: 1, t: r => { r.go().is({ 'fbLogger.nCount': 0 }).go({ bOn: Y1 }).is({ 'fbLogger.nCount': 1 }); const a = r.get('fbLogger.sLast'); r.ok(a !== '', ['a message in sLast', 'sLast me ek message'], "''"); r.go({ bOn: N0 }).is({ 'fbLogger.nCount': 2 }); r.ok(r.get('fbLogger.sLast') !== a, ['a different message when it stops', 'band hone par alag message'], `'${a}'`); r.make('FB_Press').go({ bOn: Y1 }).go({ bOn: N0 }); } },
  95: { given: 'P_EventDemo', fb: 'FB_EventLog', t: r => { const L = []; for (let i = 1; i <= 8; i++) { r.meth('Add', { sText: 'Event ' + i }); L.unshift(i); for (let k = 0; k < Math.min(5, L.length); k++) r.is({ [`aLine[${k + 1}].sText`]: 'Event ' + L[k], [`aLine[${k + 1}].nNumber`]: L[k] }); } } },
  96: { d: 'pNode nSteps', t: r => r.go().is({ nSum: 100 }).go({ 'aNode[2].nValue': 50 }).is({ nSum: 130 }) },
  97: { t: r => { const crc = b => { let c = 0xFFFF; for (const x of b) { c ^= x; for (let i = 0; i < 8; i++) c = c & 1 ? c >> 1 ^ 0xA001 : c >> 1; } return c; }; for (const b of [[1, 3, 0, 0, 0, 10], [...'123456789'].map(x => x.charCodeAt(0)), [255]]) r.fn('F_Crc16Modbus', { nLength: b.length, aData: [...b, ...Array(256 - b.length).fill(0)] }, crc(b)); } },
  98: { t: r => { const t = Array.from({ length: 1000 }, (_, i) => i * 3); for (const i of [499, 0, 1, 500, 998, 999]) r.fn('F_BinarySearch', { nWanted: i * 3, aTable: t }, i); for (const v of [1, 2998, 5000]) r.fn('F_BinarySearch', { nWanted: v, aTable: t }, -1); } },
  99: { fb: 'FB_MoveProfile', t: r => {
    const move = (to, a, b) => { let v0 = 0, mx = 0, time = 0, p0 = r.get('fPos'); const dir = Math.sign(to - p0); r.each({ fTarget: to }, 6000, t => { if (time && t > time + 200) return; const p = r.get('fPos'), v = Math.abs(r.get('fVel')); mx = Math.max(mx, v); if ((p - p0) * dir < -1e-6 || (p - to) * dir > 1e-6) r.bad(['moves only towards the target, never past it', 'sirf target ki taraf chale, uske aage kabhi nahi'], `fPos = ${num(p)}`); if (v - v0 > 2.01) r.bad(['fVel rises by at most 2 per 10 ms (200 mm/s2)', 'fVel 10 ms me zyada se zyada 2 badhe (200 mm/s2)'], num(v - v0)); p0 = p; v0 = v; if (!time && r.get('bDone') && Math.abs(p - to) < 1e-6) time = t; }); r.is({ fPos: to, bDone: Y1 }, 1e-6); r.ok(mx <= 100.01, ['fVel at most 100', 'fVel zyada se zyada 100'], num(mx)); r.ok(time >= a && time <= b, [`done after about ${ms((a + b) / 2)}`, `lagbhag ${ms((a + b) / 2)} me poora`], ms(time)); };
    move(200, 2300, 2900); move(190, 350, 700); } },
  100: { given: 'P_BatchDemo', main: 1, t: r => {
    r.go().go({ bStart: Y1 }).go({ bStart: N0 }).is({ 'fbMixer.bValveA': Y1 }); let end = 0, mix = 0; r.each({}, 90000, t => { const v = ['bValveA', 'bValveB', 'bDrain'].filter(k => r.get('fbMixer.' + k)); if (v.length > 1) r.bad(['only one valve open', 'ek time par ek hi valve khule'], v.join(' + ')); mix += r.get('fbMixer.bMixer'); if (!end && r.get('fbMixer.nDone') === 2) end = t; });
    r.ok(end > 40000 && end < 70000, ['2 batches finished in about 50 s', '2 batch lagbhag 50 s me poore'], end ? ms(end) : `nDone = ${r.get('fbMixer.nDone')}`).ok(mix > 1900, ['mixer at least 10 s per batch', 'har batch me mixer kam se kam 10 s'], ms(mix * 5)); r.is({ 'fbMixer.bValveA': N0, 'fbMixer.bError': N0 }).go({ bStart: Y1 }).go({ bStart: N0 }, 2000).is({ 'fbMixer.bValveA': Y1 }).go({ bStopNC: N0 }).is({ 'fbMixer.bValveA': N0, 'fbMixer.bValveB': N0, 'fbMixer.bDrain': N0 });
    r.make('FB_BatchMixer').go({ bStopNC: Y1 }).go({ bStart: Y1 }).go({ bStart: N0 }, 900000).is({ bError: Y1, bValveA: N0 }).go({ bReset: Y1 }).go({ bReset: N0 }).is({ bError: N0 }); } }
};

/* ---------- starting code: the solution without its implementation and helper variables ---------- */
const drop = (decl, names) => { const N = new Set(names.map(x => x.toLowerCase())); return decl.split('\n').filter(l => { const m = l.match(/^\s*(\w+)\s*:(?!=)/); return !(m && N.has(m[1].toLowerCase())); }).join('\n'); };
function starter(n, solution) {
  const c = C[n]; if (!c) return null; if (c.start) return c.start; const given = (c.given || '').split(' '), U = S.split(solution), itf = new Set(U.filter(u => u.kind === 'INTERFACE').map(u => S.nameOf(u.decl)));
  for (const u of U) {
    if (/^(TYPE|INTERFACE|VAR_GLOBAL)$/.test(u.kind) || given.includes(S.nameOf(u.decl)) || itf.has(u.owner) || /\bABSTRACT\b/.test(u.decl) && u.kind === 'METHOD') continue;
    if (u.kind === 'PROGRAM') u.decl = drop(u.decl, (c.d || '').split(' ')); else u.decl = u.decl.replace(/^VAR[ \t]*(\/\/.*)?\n[\s\S]*?^END_VAR[^\n]*\n?/gm, '').trimEnd() + (u.kind === 'METHOD' || u.kind === 'PROPERTY' ? '' : '\nVAR\nEND_VAR');
    if (u.kind === 'PROGRAM' && !/^VAR\n/m.test(u.decl)) u.decl += '\nVAR\nEND_VAR'; u.impl = u.impl.map(x => x == null ? null : '');
  }
  return S.join(U).text;
}
/* the same for one program: without the given variables and without the implementation */
function blank(solution, names) { const u = S.split(solution)[0]; u.decl = drop(u.decl, names.split(' ')); u.impl = ['']; return S.join([u]).text; }
/* ---------- run one check ---------- */
function check(n, code, solution, Y) {
  const c = C[n], r = new Rig(Y);
  try {
    r.load(code); if (c.main) { const U = S.split(code).filter(u => u.kind !== 'PROGRAM'), M = c.main === 1 ? S.split(solution).filter(u => u.kind === 'PROGRAM') : S.split(c.main); try { r.load(S.join([...U, ...M]).text); } catch (e) { if (e.st) return { miss: (e.st.text.match(/(?:unknown name|unknown type|has no|no member|no method)\D*?([A-Za-z_]\w*)/) || [0, e.st.text])[1] }; throw e; } }
    if (c.fb) r.make(c.fb); else if (Y.st_type(0)) r.make(); c.t(r); return { ok: true, n: r.n };
  } catch (e) { if (!(e instanceof Stop)) throw e; if (e.st) return { st: e.st, trace: r.trace }; if (e.miss) return { miss: e.miss }; return { want: e.want, got: e.got, trace: e.trace }; }
}
return { has: n => !!C[n], starter, blank, check, ms, Rig };
})();
