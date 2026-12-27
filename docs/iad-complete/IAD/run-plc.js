/* IAD that moves: runs the TwinCAT program of plc/ (IAD-IO.st and IAD-Program.st, not changed) in the simulator iad.wasm, together with the model of the machine (simulator/iad.h). MIT License. */
(() => {
'use strict';
const IAD = window.STModel.IAD, dec = new TextDecoder(), enc = new TextEncoder();
/* Tc2_MC2 has this function in TwinCAT; the simulator gets it from here */
const LIB = 'FUNCTION MC_ExtSetPointGenFeed : BOOL\nVAR_INPUT\n    Position : LREAL; Velocity : LREAL; Acceleration : LREAL; Direction : DINT;\nEND_VAR\nVAR_IN_OUT\n    Axis : AXIS_REF;\nEND_VAR\n// ---------- Implementation ----------\nAxis.PlcToNc.ExtSetPos := Position; Axis.PlcToNc.ExtSetVelo := Velocity; Axis.PlcToNc.ExtSetAcc := Acceleration; Axis.PlcToNc.ExtSetDirection := Direction;\n';
IAD.Plc = class {
  static async start(bytes, src) {
    const o = new IAD.Plc(); let x; const attempt = (n, f) => { const sp = x.__stack_pointer.value; try { return x.st_body(n, f); } catch (e) { if (e.message !== 'ST') throw e; x.__stack_pointer.value = sp; return -1; } };
    x = o.x = (await WebAssembly.instantiate(await WebAssembly.compile(bytes), { env: { fail() { throw new Error('ST'); }, attempt }, wasi_snapshot_preview1: new Proxy({}, { get: () => () => 0 }) })).exports; x._initialize?.(); o.names = new Map(); o.src = src; o.boot(); return o;
  }
  name(s) { let p = this.names.get(s); if (!p) { const b = enc.encode(s + '\0'); p = this.x.st_alloc(b.length); new Uint8Array(this.x.memory.buffer).set(b, p); this.names.set(s, p); } return p; }
  text(p) { const b = new Uint8Array(this.x.memory.buffer); let e = p; while (b[e]) e++; return dec.decode(b.subarray(p, e)); }
  /* power on: everything from the beginning */
  boot() { const x = this.x, b = enc.encode(LIB + this.src + '\0'), p = x.st_alloc(b.length); new Uint8Array(x.memory.buffer).set(b, p); try { x.iad_reset(); if (!x.st_load(p)) throw new Error('ST'); } catch (e) { throw new Error(this.why() || e.message); } finally { x.st_release(p); } this.o = x.st_new(x.st_type(0)); this.ms = 0; }
  why() { const x = this.x, t = this.text(x.st_error()); return t ? 'line ' + (x.st_errline() - LIB.split('\n').length + 1) + ': ' + t : ''; }
  run(ms) { this.ms += ms; const n = Math.floor(this.ms / 2); if (n < 1) return; this.ms -= n * 2; let ok; try { ok = this.x.st_run(this.o, n, 2); } catch { ok = 0; } if (!ok) throw new Error(this.why()); }
  get(v) { return this.x.iad_val(this.name(v)); } put(v, d) { return this.x.iad_put(this.name(v), +d); } str(v) { return this.text(this.x.iad_str(this.name(v))); }
  set(k, v) { this.x.iad_set(k, +v); } now(k) { return this.x.iad_get(k); }
  cmd(k, v) { this.put('stCmd.' + k, v); } pulse(k) { this.cmd(k, 1); this.run(100); this.cmd(k, 0); this.run(20); }
  /* the first start of a new machine, done quickly: teach the zero of the four encoders, 0 kg and 10 kg of the rope, places of the Auto cycle; then the safety relay */
  commission(pick, place) {
    this.run(2500); for (let i = 0; i < 4; i++) { this.put(`stCmd.aZeroAt[${i + 1}]`, this.now(i)); this.pulse(`aSetZero[${i + 1}]`); } this.run(1000);
    this.pulse('bRopeZero'); this.run(300); this.set(34, 10); this.run(1500); this.pulse('bRopeLoad'); this.run(300); this.set(34, 0); this.run(500);
    [['stPick', pick], ['stPlace', place]].forEach(([n, q]) => { q.forEach((v, i) => this.put(`${n}.aJoint[${i + 1}]`, v)); this.put(n + '.bValid', 1); }); this.set(1, 1); this.run(100); this.set(1, 0); this.run(400); this.cmd('bReset', 1); this.run(100); this.cmd('bReset', 0); this.run(2500);
  }
  state() { const q = [0, 1, 2, 3].map(i => this.now(i)); return { q, jaw: this.now(4), held: this.now(5), box: [0, 1, 2].map(i => [0, 1, 2, 3, 4].map(k => this.now(20 + i * 5 + k))) }; }
};
})();
