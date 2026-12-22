/* Code runner: an editor plus live values. The engine is simulator/st.c, compiled to st.wasm. MIT License. */
window.STRun = (() => {
'use strict';
const TX = {
  en: { run: 'Run', pause: 'Pause', step: 'One cycle', reset: 'Restart', speed: 'Speed', real: 'Real time', orig: 'Original code', close: 'Close', code: 'Code', vals: 'Values', name: 'Name', value: 'Value', hist: 'Last 10 s', cyc: (n, t) => `Cycle ${n}, ${t}`,
    hint: 'Press Run. Then tap a TRUE/FALSE value or a number to change it while the program runs.', edited: 'You changed the code. Press Run to start the new version.', ok: 'No errors. Running with a 10 ms cycle.', line: n => `Line ${n}: `, warn: 'Warning: ', demo: 'A small test program was added at the end, because this code cannot run on its own.', load: 'Loading the simulator…', fail: 'The simulator could not be loaded. Check your internet connection and try again.', none: 'There are no variables to show.', undo: 'Replace your code with the original?', foot: 'Learning simulator, not TwinCAT. Motion, DATE types and REFERENCE TO are not supported.', editor: 'Code editor', crash: 'The simulator stopped unexpectedly. Press Run to start again.' },
  hi: { run: 'Run', pause: 'Roko', step: 'Ek cycle', reset: 'Shuru se', speed: 'Speed', real: 'Asli speed', orig: 'Asli code', close: 'Band karo', code: 'Code', vals: 'Values', name: 'Naam', value: 'Value', hist: 'Pichhle 10 s', cyc: (n, t) => `Cycle ${n}, ${t}`,
    hint: 'Run dabao. Phir chalte program me TRUE/FALSE ya number par tap karke use badlo.', edited: 'Code badla hai. Naya code chalane ke liye Run dabao.', ok: 'Koi error nahi. 10 ms ke cycle me chal raha hai.', line: n => `Line ${n}: `, warn: 'Warning: ', demo: 'End me ek chhota test program joda gaya hai, kyunki ye code akele nahi chal sakta.', load: 'Simulator load ho raha hai…', fail: 'Simulator load nahi hua. Internet check karke phir try karo.', none: 'Dikhane ke liye koi variable nahi hai.', undo: 'Tumhara code hata kar asli code wapas laun?', foot: 'Seekhne wala simulator, TwinCAT nahi. Motion, DATE types aur REFERENCE TO nahi chalte.', editor: 'Code editor', crash: 'Simulator achanak ruk gaya. Phir se Run dabao.' }
};
const save = { get(k) { try { return localStorage.getItem('stbook.code.' + k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem('stbook.code.' + k) : localStorage.setItem('stbook.code.' + k, v); } catch { /* private mode */ } } };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ic = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const MS = 10, SAMPLES = 200, EVERY = 5;   // 200 samples, one every 5 cycles = 10 s

/* ---------- engine ---------- */
let mod = null, X = null, loading = null; const dec = new TextDecoder('utf-8'), enc = new TextEncoder();
/* Loaded only once, also when two callers ask at the same time. */
const engine = () => X ? Promise.resolve() : loading = loading || boot().finally(() => { loading = null; });
async function boot() {
  if (!mod) { const r = await fetch('book/st.wasm', { cache: 'no-cache' }); if (!r.ok) throw new Error('load'); mod = await WebAssembly.compile(await r.arrayBuffer()); }
  const x = (await WebAssembly.instantiate(mod, { env: { fail() { throw new Error('ST'); } }, wasi_snapshot_preview1: new Proxy({}, { get: () => () => 0 }) })).exports; x._initialize?.(); X = x;
}
const str = p => { const b = new Uint8Array(X.memory.buffer); let e = p; while (b[e]) e++; return dec.decode(b.subarray(p, e)); };
const put = (s, f) => { const b = enc.encode(s + '\0'), p = X.st_alloc(b.length); new Uint8Array(X.memory.buffer).set(b, p); try { return f(p); } finally { X.st_release(p); } };
/* Runs f; an error in the ST code comes back as {line, text}. */
function safe(f) { try { return { v: f() }; } catch (e) { if (e.message === 'ST') return { err: { line: X.st_errline(), text: str(X.st_error()) } }; X = null; return { err: { line: 0, text: T.crash } }; } }
const K = { BOOL: 0, INT: 1, REAL: 2, TIME: 3, STR: 4, ENUM: 5, STRUCT: 6, ARRAY: 7, FB: 8 };

/* ---------- screen ---------- */
let T = TX.en, box, ta, hl, gut, scr, tree, msg, cur = null, obj = 0, cycles = 0, timer = 0, on = false, speed = 1, dirty = true, rows = [], lastT = 0, debt = 0, busy = false, back = null;
const $ = s => box.querySelector(s);
function build() {
  box = document.createElement('div'); box.id = 'run'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<header><h2></h2><button class="ib" data-a="close">${ic('M6 6l12 12M18 6L6 18')}</button></header>
<div class="rt"><button class="go" data-a="run"></button><button data-a="step"></button><button data-a="reset"></button><label><span></span><select><option value="1"></option><option value="10">10x</option><option value="100">100x</option></select></label><span class="cy" aria-live="off"></span><button data-a="orig"></button></div>
<div class="tabs2" role="tablist"><button role="tab" data-a="t0"></button><button role="tab" data-a="t1"></button></div>
<p class="msg" role="status"></p>
<div class="cols"><div class="ed"><div class="gut" aria-hidden="true"></div><div class="pap"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea></div></div><div class="vals"><div class="tree"></div><p class="note"></p></div></div>`;
  document.body.append(box); ta = $('textarea'); hl = $('pre'); gut = $('.gut'); scr = $('.ed'); tree = $('.tree'); msg = $('.msg');
  ta.addEventListener('input', () => { dirty = true; pause(); draw(); save.set(cur.key, ta.value); say(T.edited); });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ins('    '); }
    else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); const l = ta.value.slice(0, ta.selectionStart).split('\n').pop(); ins('\n' + l.match(/^ */)[0] + (/\b(THEN|DO|ELSE|OF|REPEAT|VAR\w*|STRUCT)\s*$/.test(l) ? '    ' : '')); }
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); act('run'); }
    else if (e.key === 'Tab' && e.target !== ta) { const f = [...box.querySelectorAll('button,select,textarea,input')].filter(x => x.offsetParent); const i = f.indexOf(e.target); if (e.shiftKey ? i === 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
    e.stopPropagation();
  });
  box.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); const r = e.target.closest('[data-r]'); if (r) tap(+r.dataset.r, r); });
  $('select').onchange = e => { speed = +e.target.value; };
}
const ins = s => { ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); };
function draw(bad) {
  const v = ta.value, n = v.split('\n'); hl.innerHTML = window.__book.paint(v, 'iecst') + '\n'; gut.innerHTML = n.map((_, i) => `<span${i + 1 === bad ? ' class="bad"' : ''}>${i + 1}</span>`).join('');
  const w = Math.max(20, ...n.map(l => l.length)) + 2; hl.parentNode.style.width = `max(100%, ${w}ch)`; ta.style.height = hl.style.minHeight = '';
}
function say(t, k) { msg.textContent = t; msg.className = 'msg' + (k ? ' ' + k : ''); }
function labels() {
  const L = { run: T.run, step: T.step, reset: T.reset, orig: T.orig, t0: T.code, t1: T.vals }; for (const k in L) $(`[data-a=${k}]`).textContent = L[k];
  $('.rt label span').textContent = T.speed; $('option').textContent = T.real; $('[data-a=close]').setAttribute('aria-label', T.close); ta.setAttribute('aria-label', T.editor); $('.note').textContent = T.foot; goBtn();
}
function goBtn() { const b = $('.go'); b.innerHTML = on ? ic('M8 5v14M16 5v14') + esc(T.pause) : ic('M7 4.5v15l12-7.5z') + esc(T.run); b.classList.toggle('on', on); }
const tab = i => { box.classList.toggle('v', i === 1);['t0', 't1'].forEach((t, k) => $(`[data-a=${t}]`).setAttribute('aria-selected', k === i)); };

/* ---------- run ---------- */
async function start() {
  if (busy) return false; busy = true;
  try {
    if (!X) { say(T.load); try { await engine(); } catch { say(T.fail, 'err'); return false; } }
    obj = 0; let code = ta.value, r = compile(code), added = false;
    if (r.err && cur.alt && code === cur.code) { const q = compile(cur.alt); if (!q.err) { code = cur.alt; r = q; ta.value = code; } }
    if (!r.err && !X.st_type(0)) { const d = str(X.st_demo()); if (d) { code = code.trimEnd() + '\n\n' + d; const q = compile(code); if (!q.err) { r = q; ta.value = code; added = true; } else r = q; } }
    if (!r.err) { r = safe(() => X.st_new(X.st_type(0))); if (!r.err) obj = r.v; }
    cycles = 0; debt = 0; draw(r.err?.line); showCycle();
    if (r.err) { fault(r.err); return false; }
    dirty = false; makeRows(); say(added ? T.demo : T.ok, 'good'); return true;
  } finally { busy = false; }
}
const compile = code => put(code, p => safe(() => X.st_load(p)));
function fault(e) {
  pause(); say((e.line ? T.line(e.line) : '') + e.text, 'err'); obj = 0; dirty = true; tab(0); draw(e.line); tree.classList.add('old');
  const g = gut.children[e.line - 1]; if (g) scr.scrollTop = Math.max(0, g.offsetTop - scr.clientHeight / 3);
}
let warned = '';
function cyclesRun(n) {
  while (n > 0) {
    const k = Math.min(n, EVERY - cycles % EVERY); const r = safe(() => X.st_run(obj, k, MS)); if (r.err) { fault(r.err); return false; }
    cycles += k; n -= k; if (cycles % EVERY === 0) sample();
  }
  const w = str(X.st_warnings()).trim().split('\n').pop(); if (w && w !== warned) { warned = w; say(T.warn + w, 'warn'); } return true;
}
function loop(t) {
  if (!on) return; const dt = Math.min(200, t - lastT); lastT = t; debt += dt * speed; const n = Math.floor(debt / MS); debt -= n * MS;
  const t0 = performance.now(); let left = n; while (left > 0 && on) { const k = Math.min(left, 100); if (!cyclesRun(k)) return; left -= k; if (performance.now() - t0 > 40) { debt = 0; break; } }
  refresh(); timer = requestAnimationFrame(loop);
}
function pause() { on = false; cancelAnimationFrame(timer); if (box) goBtn(); }
function showCycle() { const s = cycles * MS / 1000; $('.cy').textContent = T.cyc(cycles, s < 60 ? s.toFixed(2) + ' s' : `${Math.floor(s / 60)} min ${(s % 60).toFixed(0)} s`); }
async function act(a) {
  if (a === 'close') return close(); if (a === 't0' || a === 't1') return tab(+a[1]);
  if (a === 'run') { if (on) return pause(); if ((dirty || !obj) && !await start()) return; on = true; goBtn(); tab(1); lastT = performance.now(); timer = requestAnimationFrame(loop); return; }
  if (a === 'step') { pause(); if ((dirty || !obj) && !await start()) return; if (cyclesRun(1)) { if (cycles % EVERY) sample(); refresh(); } tab(1); return; }
  if (a === 'reset') { const go = on; pause(); if (await start() && go) act('run'); return; }
  if (a === 'orig') { if (ta.value !== cur.code && !confirm(T.undo)) return; pause(); ta.value = cur.code; save.set(cur.key, null); dirty = true; obj = 0; rows = []; tree.innerHTML = ''; draw(); say(T.hint); tab(0); }
}

/* ---------- live values ---------- */
function fieldsOf(t) { const o = [], b = X.st_base(t); if (b) o.push(...fieldsOf(b)); for (let v = X.st_vars(t); v; v = X.st_next(v)) o.push({ n: str(X.st_vname(v)), t: X.st_vtype(v), off: X.st_voff(v), s: X.st_vsec(v) }); return o; }
function makeRows() {
  tree.classList.remove('old'); rows = []; const add = (n, t, p, d, par) => {
    const k = X.st_kind(t), r = { n, t, p, k, d, par, open: false, kids: false, h: [], i: rows.length }; rows.push(r);
    const kids = k === K.FB || k === K.STRUCT ? fieldsOf(t).filter(f => k === K.STRUCT || f.s === 1 || f.s === 2).map(f => [f.n, f.t, p + f.off]) : k === K.ARRAY && X.st_dims(t) === 1 ? Array.from({ length: Math.min(32, X.st_hi(t, 0) - X.st_lo(t, 0) + 1) }, (_, i) => [`[${X.st_lo(t, 0) + i}]`, X.st_elem(t), p + i * X.st_size(X.st_elem(t))]) : [];
    if (kids.length && d < 4) { r.kids = true; if (k === K.ARRAY && kids.length <= 8 && d === 0) r.open = true; kids.forEach(c => add(c[0], c[1], c[2], d + 1, r)); }
  };
  fieldsOf(X.st_type(0)).filter(f => f.s < 3).forEach(f => add(f.n, f.t, obj + f.off, 0, null));
  tree.innerHTML = rows.length ? `<table><thead><tr><th>${T.name}</th><th>${T.value}</th><th>${T.hist}</th></tr></thead><tbody></tbody></table>` : `<p>${T.none}</p>`; const tb = tree.querySelector('tbody'); if (!tb) return;
  for (const r of rows) {
    const e = document.createElement('tr'), pad = `style="padding-left:${10 + r.d * 16}px"`; r.el = e;
    const val = r.k === K.BOOL || (r.k >= K.INT && r.k <= K.ENUM) ? `<button data-r="${r.i}" class="vv${r.k === K.BOOL ? ' bo' : ''}" aria-label="${esc(r.n)}"></button>` : '<span class="vs"></span>';
    e.innerHTML = `<th scope="row" ${pad}>${r.kids ? `<button class="tw" data-r="${r.i}" aria-expanded="${r.open}">${ic('M9 6l6 6-6 6')}${esc(r.n)}</button>` : esc(r.n)}<small>${esc(str(X.st_tname(r.t)))}</small></th><td>${val}</td><td>${r.k <= K.TIME || r.k === K.ENUM ? '<canvas width="240" height="44"></canvas>' : ''}</td>`;
    r.b = e.querySelector('.vv,.vs'); r.c = e.querySelector('canvas'); tb.append(e);
  }
  vis(); refresh();
}
const seen = r => { for (let p = r.par; p; p = p.par) if (!p.open) return false; return true; };
function vis() { rows.forEach(r => { r.el.hidden = !seen(r); }); }
function sample() { for (const r of rows) if (r.c && !r.el.hidden) { r.h.push(X.st_geti(r.t, r.p)); if (r.h.length > SAMPLES) r.h.shift(); } }
function refresh() {
  showCycle(); const st = getComputedStyle(box), ink = st.getPropertyValue('--accent');
  for (const r of rows) {
    if (r.el.hidden || !r.b || r.edit) continue; const s = r.k === K.FB ? '' : str(X.st_show(r.t, r.p)); if (s !== r.last) { r.last = s; r.b.textContent = s; if (r.k === K.BOOL) { r.b.classList.toggle('t', s === 'TRUE'); r.b.setAttribute('aria-pressed', s === 'TRUE'); } }
    if (r.c) {
      const g = r.c.getContext('2d'), w = 240, h = 44; g.clearRect(0, 0, w, h); if (!r.h.length) continue; let lo = Math.min(...r.h), hi = Math.max(...r.h); if (r.k === K.BOOL) { lo = 0; hi = 1; } else if (lo === hi) { lo -= 1; hi += 1; }
      g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); const x0 = SAMPLES - r.h.length; let py = 0;
      r.h.forEach((v, i) => { const x = (x0 + i) * w / SAMPLES, y = h - 5 - (v - lo) / (hi - lo) * (h - 10); if (!i) g.moveTo(x, y); else { if (r.k !== K.REAL) g.lineTo(x, py); g.lineTo(x, y); } py = y; }); g.stroke();
    }
  }
}
function tap(i, el) {
  const r = rows[i]; if (!r || !obj) return;
  if (el.classList.contains('tw')) { r.open = !r.open; el.setAttribute('aria-expanded', r.open); vis(); refresh(); return; }
  if (r.k === K.BOOL) { X.st_setd(r.t, r.p, X.st_geti(r.t, r.p) ? 0 : 1); refresh(); return; }
  if (r.edit) return; r.edit = true; let f; const now = X.st_geti(r.t, r.p);
  if (r.k === K.ENUM) { f = document.createElement('select'); for (let v = X.st_vars(r.t); v; v = X.st_next(v)) { const o = new Option(str(X.st_vname(v)), X.st_vval(v)); o.selected = X.st_vval(v) === now; f.append(o); } }
  else { f = document.createElement('input'); f.value = r.k === K.STR ? str(r.p) : r.k === K.REAL ? str(X.st_show(r.t, r.p)) : now; if (r.k !== K.STR) f.inputMode = r.k === K.REAL ? 'decimal' : 'numeric'; }
  f.setAttribute('aria-label', r.n + (r.k === K.TIME ? ' (ms)' : '')); let done = false;
  const end = ok => {
    if (done) return; done = true; r.edit = false; r.last = null; f.replaceWith(r.b); if (!ok || !obj) return refresh();
    if (r.k === K.STR) put(f.value, p => X.st_sets(r.t, r.p, p)); else { const v = Number(String(f.value).replace(',', '.')); if (Number.isFinite(v) && String(f.value).trim() !== '') X.st_setd(r.t, r.p, r.k === K.REAL ? v : Math.trunc(v)); } refresh();
  };
  f.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); end(true); r.b.focus(); } else if (e.key === 'Escape') { e.stopPropagation(); end(false); r.b.focus(); } }; f.onblur = () => end(true); if (r.k === K.ENUM) f.onchange = () => end(true);
  r.b.replaceWith(f); f.focus(); f.select?.();
}

/* ---------- open and close ---------- */
function open(o) {
  T = TX[o.lang] || TX.en; if (!box) build(); cur = o; back = document.activeElement; pause(); labels(); $('h2').textContent = o.title; ta.value = save.get(o.key) ?? o.code; dirty = true; obj = 0; rows = []; tree.innerHTML = ''; cycles = 0; warned = ''; showCycle(); draw(); scr.scrollTop = scr.scrollLeft = 0; say(T.hint); tab(0);
  box.hidden = false; document.body.classList.add('running'); if (o.auto) act('run'); else if (matchMedia('(pointer:fine)').matches) { ta.focus(); ta.setSelectionRange(0, 0); } if (!X) engine().catch(() => {});
}
function close() { pause(); box.hidden = true; document.body.classList.remove('running'); back?.isConnected && back.focus({ preventScroll: true }); }
return { open, close };
})();
