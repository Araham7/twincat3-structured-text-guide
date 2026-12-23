/* The quiz after each chapter. The questions are in quiz/NN.json, both languages in one file:
   q: question, c: code, o: answers (the first one is right), w: why, t: 1 = yes/no question. MIT License. */
window.STQuiz = (() => {
'use strict';
const TX = {
  en: { quiz: 'Quiz', close: 'Close', of: (a, b) => `Question ${a} of ${b}`, pts: n => `${n} correct`, all: n => `Start with all ${n} questions`, ten: '10 random questions', cont: (a, b) => `Continue at question ${a} of ${b}`, wrong: n => n === 1 ? 'Repeat the 1 wrong one' : `Repeat the ${n} wrong ones`, best: (a, b) => `Your best result: ${a} of ${b}`, none: 'You have not done this quiz yet.', intro: 'Tap an answer. You see at once whether it is right, and why.', next: 'Next question', res: 'Show the result', yes: 'Correct', no: 'Not correct', right: 'The right answer is', run: 'Run the code', keys: 'Keys: 1 to 4 choose an answer, Enter goes on.', score: (a, b) => `${a} of ${b} correct`, again: 'Do it again', chap: 'Go to the next chapter', book: 'Back to the book', look: 'Look at these again', fail: 'The questions could not be loaded. Check your internet connection and try again.', retry: 'Try again',
    say: p => p === 100 ? 'All correct. You know this chapter.' : p >= 80 ? 'Very good. Only a few things are left.' : p >= 50 ? 'A good start. Repeat the wrong ones, then it stays in your head.' : 'Read the chapter once more, then try the wrong ones again.' },
  hi: { quiz: 'Quiz', close: 'Band karo', of: (a, b) => `Sawaal ${a} / ${b}`, pts: n => `${n} sahi`, all: n => `Saare ${n} sawaal shuru karo`, ten: '10 random sawaal', cont: (a, b) => `Sawaal ${a} / ${b} se aage badho`, wrong: n => `Sirf ${n} galat wale phir se`, best: (a, b) => `Tumhara best: ${b} me se ${a}`, none: 'Ye quiz abhi nahi kiya hai.', intro: 'Jawab par tap karo. Turant dikhega ki sahi hai ya nahi, aur kyun.', next: 'Agla sawaal', res: 'Result dekho', yes: 'Sahi', no: 'Galat', right: 'Sahi jawab hai', run: 'Code chalao', keys: 'Keys: 1 se 4 jawab chunte hain, Enter aage badhata hai.', score: (a, b) => `${b} me se ${a} sahi`, again: 'Phir se karo', chap: 'Agle chapter par jao', book: 'Book par wapas', look: 'Inhe phir se dekho', fail: 'Sawaal load nahi hue. Internet check karke phir try karo.', retry: 'Phir try karo',
    say: p => p === 100 ? 'Sab sahi! Ye chapter tumhe aata hai.' : p >= 80 ? 'Bahut badhiya. Bas thoda sa baaki hai.' : p >= 50 ? 'Achhi shuruaat. Galat wale dohrao, phir yaad rahega.' : 'Chapter ek baar aur padho, phir galat wale dobara karo.' }
};
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('stbook.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('stbook.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, OK = svg('M5 12.5l4.5 4.5L19 7.5'), NO = svg('M6 6l12 12M18 6L6 18'), PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>';
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* saved: b best results, w wrong questions, p quiz in progress, all by chapter */
const saved = () => ({ b: {}, w: {}, p: {}, ...store.get('quiz', {}) }), save = f => { const s = saved(); f(s); store.set('quiz', s); };
const best = ch => saved().b[ch];
let box, body, foot, T = TX.en, lg = 0, cur = null, Q = [], run = null, back = null, done = false, order = [];
const $ = s => box.querySelector(s), data = {};
async function load(ch) { if (data[ch]) return data[ch]; let v = ''; try { v = JSON.parse(document.getElementById('files').textContent)[`book/quiz/${ch}.json`]; } catch { /* no versions */ } const r = await fetch(`book/quiz/${ch}.json${v ? '?v=' + v : ''}`); if (!r.ok) throw new Error('load'); return data[ch] = await r.json(); }
function build() {
  box = document.createElement('div'); box.id = 'quiz'; box.hidden = true; box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<header><h2></h2><button class="ib" data-z="close">${NO}</button></header><div class="qz-bar"><i></i></div><div class="qz-body" tabindex="-1"></div><div class="qz-foot"></div>`;
  document.body.append(box); body = $('.qz-body'); foot = $('.qz-foot');
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.z) act(b.dataset.z); else if (b.dataset.n) answer(+b.dataset.n); });
  box.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (/^[1-6]$/.test(e.key) && run && !done && !e.ctrlKey && !e.metaKey && !e.altKey) { const b = body.querySelector(`[data-n="${e.key - 1}"]`); if (b) { e.preventDefault(); answer(+e.key - 1); } }
    else if (e.key === 'Tab') { const f = [...box.querySelectorAll('button:not([disabled])')].filter(x => x.offsetParent), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
    e.stopPropagation();
  });
}
const go = (a, t, main) => `<button class="qz-go${main ? ' qz-main' : ''}" data-z="${a}">${esc(t)}</button>`;
const bar = p => { $('.qz-bar i').style.width = p + '%'; };
function top() { body.scrollTop = 0; }
function code(c) { return `<pre class="qz-code">${window.__book.paint(c.replace(/\n?\/\/ -+ Implementation -+\n/, '\n\n').trimEnd(), 'iecst').split('\n').map(x => `<span class="qz-ln">${x || ' '}</span>`).join('')}</pre>`; }
const mono = o => o[0] === o[1] && /[:=<>;#%_^()[\]'*/]|\w\.\w|^[A-Z_]{2,}\d*$|^-?\d[\d.]*$/.test(o[0]);
/* A part before three spaces is code. */
const ask = s => { const k = s.split(/ {3,}/); return k.length > 1 ? `<code class="qz-line">${esc(k[0])}</code><h3>${esc(k.slice(1).join(' '))}</h3>` : `<h3>${esc(s)}</h3>`; };
function home() {
  run = null; const s = saved(), b = s.b[cur.ch], w = (s.w[cur.ch] || []).filter(i => Q[i]), p = s.p[cur.ch]; bar(0); foot.innerHTML = '';
  body.innerHTML = `<div class="qz-in qz-home"><p class="qz-ch">${esc(cur.title)}</p><p>${esc(b ? T.best(b[0], b[1]) : T.none)}</p><p>${esc(T.intro)}</p><div class="qz-list">${p ? go('cont', T.cont(p.i + 1, p.l.length), 1) : ''}${w.length && !p ? go('wrong', T.wrong(w.length), 1) : ''}${go('all', T.all(Q.length), !p && !w.length)}${go('ten', T.ten)}${w.length && p ? go('wrong', T.wrong(w.length)) : ''}</div>${matchMedia('(hover:hover) and (pointer:fine)').matches ? `<p class="qz-small">${esc(T.keys)}</p>` : ''}</div>`;
  top(); $('.qz-main')?.focus({ preventScroll: true });
}
function begin(l) { run = { l, i: 0, bad: [], n: 0 }; show(); }
function keep() { save(s => { if (run && run.i < run.l.length) s.p[cur.ch] = run; else delete s.p[cur.ch]; }); }
function show() {
  const q = Q[run.l[run.i]]; if (!q) return home(); done = false; bar(100 * run.i / run.l.length);
  order = q.o.map((_, i) => i); if (q.t) order.sort((a, b) => /^(No|False)/.test(q.o[a][0]) - /^(No|False)/.test(q.o[b][0])); else mix(order);
  body.innerHTML = `<div class="qz-in${q.c ? ' qz-two' : ''}"><p class="qz-no"><span>${esc(T.of(run.i + 1, run.l.length))}</span><span>${esc(T.pts(run.n))}</span></p>${q.c ? `<div class="qz-l">${code(q.c)}</div>` : ''}<div class="qz-r">${ask(q.q[lg])}<div class="qz-list" role="group">${order.map((k, i) => `<button class="qz-a${mono(q.o[k]) ? ' qz-mono' : ''}" data-n="${i}"><b>${i + 1}</b><span>${esc(q.o[k][lg])}</span></button>`).join('')}</div><div class="qz-why" role="status"></div></div></div>`;
  foot.innerHTML = ''; top(); body.focus({ preventScroll: true });
}
function answer(n) {
  if (done || order[n] === undefined) return; done = true; const id = run.l[run.i], q = Q[id], ok = order[n] === 0; if (ok) run.n++; else run.bad.push(id);
  body.querySelectorAll('.qz-a').forEach((b, i) => { b.disabled = true; if (order[i] === 0) { b.classList.add('qz-ok'); b.insertAdjacentHTML('beforeend', OK); } else if (i === n) { b.classList.add('qz-no2'); b.insertAdjacentHTML('beforeend', NO); } });
  body.querySelector('.qz-no span:last-child').textContent = T.pts(run.n);
  const y = body.querySelector('.qz-why'); y.className = 'qz-why ' + (ok ? 'qz-good' : 'qz-bad'); y.innerHTML = `<p><b>${esc(ok ? T.yes : T.no)}.</b> ${ok ? '' : esc(T.right) + ` <em${mono(q.o[0]) ? ' class="qz-mono"' : ''}>${esc(q.o[0][lg])}</em>. `}${esc(q.w[lg])}</p>`;
  save(s => { const w = new Set(s.w[cur.ch] || []); ok ? w.delete(id) : w.add(id); s.w[cur.ch] = [...w]; });
  run.i++; keep(); bar(100 * run.i / run.l.length); foot.innerHTML = (q.c ? `<button class="qz-go qz-run" data-z="run">${PLAY}${esc(T.run)}</button>` : '') + go('next', run.i < run.l.length ? T.next : T.res, 1); $('.qz-main').focus({ preventScroll: true });
  const r = y.getBoundingClientRect(), v = body.getBoundingClientRect(); if (r.bottom > v.bottom - 8) body.scrollBy({ top: Math.min(r.bottom - v.bottom + 16, Math.max(0, r.top - v.top - 8)), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
function result() {
  const n = run.l.length, a = run.n, p = Math.round(100 * a / n), bad = run.bad, w = saved().w[cur.ch] || [];
  if (n === Q.length) save(s => { const b = s.b[cur.ch]; if (!b || a >= b[0]) s.b[cur.ch] = [a, n]; }); dispatchEvent(new CustomEvent('st-quiz', { detail: cur.ch }));
  bar(100); body.innerHTML = `<div class="qz-in qz-home"><p class="qz-score">${esc(T.score(a, n))}</p><p>${esc(T.say(p))}</p><div class="qz-list">${w.length ? go('wrong', T.wrong(w.length), 1) : cur.next ? go('chap', T.chap, 1) : ''}${go('all', T.again)}${w.length && cur.next ? go('chap', T.chap) : ''}${go('close', T.book)}</div>${bad.length ? `<h3>${esc(T.look)}</h3><ul class="qz-look">${bad.map(i => `<li>${Q[i].c ? code(Q[i].c) : ''}${ask(Q[i].q[lg])}<p><b${mono(Q[i].o[0]) ? ' class="qz-mono"' : ''}>${esc(Q[i].o[0][lg])}</b></p><p>${esc(Q[i].w[lg])}</p></li>`).join('')}</ul>` : ''}</div>`;
  foot.innerHTML = ''; run = null; top(); $('.qz-main')?.focus({ preventScroll: true });
}
function act(a) {
  if (a === 'close') close(); else if (a === 'all') begin(mix(Q.map((_, i) => i))); else if (a === 'ten') begin(mix(Q.map((_, i) => i)).slice(0, 10)); else if (a === 'wrong') begin(mix((saved().w[cur.ch] || []).filter(i => Q[i])));
  else if (a === 'cont') { run = saved().p[cur.ch]; if (run) show(); } else if (a === 'next') { if (run.i < run.l.length) show(); else result(); } else if (a === 'chap') { const f = cur.next; close(); f(); } else if (a === 'retry') open(cur);
  else if (a === 'run') { const q = Q[run.l[run.i - 1]]; window.STRun.open({ code: q.c, title: T.quiz + ', ' + cur.title, key: 'quiz', fresh: 1, cycles: q.n || 1, lang: lg ? 'hi' : 'en' }); }
}
async function open(o) {   // {ch, title, lang, next}
  if (!box) build(); cur = o; T = TX[o.lang] || TX.en; lg = o.lang === 'hi' ? 1 : 0; if (box.hidden) { back = document.activeElement; dispatchEvent(new Event('st-opened')); } run = null; $('header h2').textContent = T.quiz; $('[data-z=close]').setAttribute('aria-label', T.close); box.setAttribute('aria-label', T.quiz + ', ' + o.title); body.innerHTML = ''; foot.innerHTML = ''; bar(0); box.hidden = false; document.body.classList.add('quizon');
  try { Q = await load(o.ch); } catch { if (cur === o) body.innerHTML = `<div class="qz-in qz-home"><p>${esc(T.fail)}</p>${go('retry', T.retry, 1)}</div>`; return; }
  if (cur === o && !box.hidden) home();
}
function close(popped) { if (box.hidden) return; box.hidden = true; if (popped !== true) dispatchEvent(new Event('st-closed')); run = null; document.body.classList.remove('quizon'); dispatchEvent(new CustomEvent('st-quiz', { detail: cur.ch })); back?.focus?.({ preventScroll: true }); }
return { open, close, best, get on() { return !!box && !box.hidden; } };
})();
