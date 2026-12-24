/* The SEW drive system of chapter 42 in 3D: 1 to 4 axes, names of the parts, covers off, motors turning. It lies over the book like the quiz.
   The models are loaded when it is opened for the first time (script type="cab" in index.html). MIT License. */
window.STCabinet = (() => {
'use strict';
const DR = ['MDA90A-0080', 'MDA90A-0040', 'MDA90A-0020', 'MDA90A-0020'], MT = ['P5CG42 / CM3C71S', 'P5CG32 / CM3C63S', 'P5CG22 / CM3C63S', 'P5CG22 / CM3C63S'], RA = [100, 100, 28, 28];
const TX = {
  en: { title: 'SEW drive system in 3D', close: 'Close', axes: 'Number of axes', ax: n => n === 1 ? '1 axis' : `${n} axes`, run: 'Turn the motors', stop: 'Stop the motors', names: 'Names of the parts', open: 'Take the covers off', shut: 'Put the covers on', load: 'The 3D model is loading …', no3: 'This browser cannot show the 3D view.', fail: 'The 3D model could not be loaded. Check your internet connection and open it again.', what: n => n === 1 ? 'What is in the system with 1 axis' : `What is in the system with ${n} axes`,
    views: { all: 'Everything', drives: 'Drives', motors: 'Motors', wires: 'Cables', left: 'Fuses and 24 V' }, how: 'One finger turns the model, two fingers move and zoom it (mouse: drag, right button, wheel).', drive: (i, d) => [`Axis ${i}: drive ${d}`, `Feeds the motor of joint ${i}`], motor: (i, m, r) => [`Axis ${i}: gear motor ${m}`, `Gear ratio ${r}:1`],
    part: { choke: ['Line choke ND0300-503', 'Smooths the current from the mains'], filter: ['Line filter NF0420-513', 'Keeps electrical noise out of the mains'], supply: ['Power supply MDP90A-0100', 'Makes the DC link for all drives'], resistor: ['Braking resistor BW047-010-T', 'Turns braking energy into heat; it gets hot, so it stands on the roof'], fuse: ['Fuses F1 and F2', 'F1 for the mains, F2 for the 24 V supply (usual size)'], contactor: ['Line contactor K1', 'Switches the mains on and off (usual size)'], dc24: ['24 V DC supply', 'Feeds the electronics of the drives (usual size)'] },
    note: 'The sizes of the SEW parts were measured on the CAD files that SEW-EURODRIVE offers for download. The order of the parts, the terminals of the drives behind the covers, the bars and the free space follow the operating instructions. Fuses, contactor and 24 V supply have a usual size and are not a product. The upper part behind the cover of the power supply, the colors and the ways of the cables are chosen here. This is no wiring plan: controller and safety wiring (STO) are missing.' },
  hi: { title: 'SEW drive system 3D me', close: 'Band karo', axes: 'Kitne axis', ax: n => `${n} axis`, run: 'Motor chalao', stop: 'Motor roko', names: 'Parts ke naam', open: 'Cover hatao', shut: 'Cover lagao', load: '3D model load ho raha hai …', no3: 'Ye browser 3D view nahi dikha sakta.', fail: '3D model load nahi hua. Internet check karke phir kholo.', what: n => `${n} axis system me kya hai`,
    views: { all: 'Poora', drives: 'Drives', motors: 'Motors', wires: 'Cables', left: 'Fuse aur 24 V' }, how: 'Ek ungli se ghumao, do ungli se khiskao aur zoom karo (mouse: drag, right button, wheel).', drive: (i, d) => [`Axis ${i}: drive ${d}`, `Joint ${i} ka motor chalata hai`], motor: (i, m, r) => [`Axis ${i}: gear motor ${m}`, `Gear ratio ${r}:1`],
    part: { choke: ['Line choke ND0300-503', 'Mains se aane wale current ko smooth karta hai'], filter: ['Line filter NF0420-513', 'Electrical noise ko mains me jaane se rokta hai'], supply: ['Power supply MDP90A-0100', 'Saare drives ke liye DC link banata hai'], resistor: ['Braking resistor BW047-010-T', 'Brake ki energy ko garmi me badalta hai; bahut garam hota hai, isliye chhat par'], fuse: ['Fuse F1 aur F2', 'F1 mains ke liye, F2 24 V supply ke liye (aam aakar)'], contactor: ['Line contactor K1', 'Mains ko on aur off karta hai (aam aakar)'], dc24: ['24 V DC supply', 'Drives ke electronics ko chalati hai (aam aakar)'] },
    note: 'SEW parts ka size un CAD files par naapa gaya hai jo SEW-EURODRIVE download ke liye deta hai. Parts ka kram, cover ke peeche drives ke terminals, patti (bars) aur khali jagah operating instructions ke hisab se hain. Fuse, contactor aur 24 V supply aam aakar ke hain, koi product nahi. Power supply ke cover ke peeche ka upar wala hissa, colors aur cables ke raste yahan chune gaye hain. Ye wiring plan nahi hai: controller aur safety wiring (STO) is me nahi hai.' }
};
const VIEWS = { all: null, drives: [[90, -170, 200], .3, .16, 2.7], motors: [[52, -500, 560], -.5, .42, 1.75], wires: [[100, -405, 110], .3, .34, 3.6], left: [[-190, -80, 80], .25, .12, 2.6] };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)];
let box, T, back = null, v = null, n = 4, run = false, off = false, ang = 0, last = 0, mid = null, vk = 'all', raf = 0, got = null;
/* the files in their order; after a failure the next opening tries again */
const files = () => got = got || new Promise((ok, no) => { const L = [...document.querySelectorAll('script[type=cab]')]; let k = L.length; L.forEach(x => { const q = document.createElement('script'); q.async = false; q.src = x.getAttribute('src'); q.onload = () => { if (!--k) ok(); }; q.onerror = () => { got = null; no(new Error('load')); }; document.body.append(q); }); });
function build() {
  box = document.createElement('div'); box.id = 'cab'; box.hidden = true; box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); document.body.append(box);
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; if (b.dataset.n) show(+b.dataset.n); else if (b.dataset.v) look(b.dataset.v); else if (k === 'close') close(); else if (k === 'run') { run = !run; marks(); } else if (k === 'names') { const t = $('.cab-t'); t.hidden = !t.hidden; marks(); if (v) v.dirty = true; } else if (k === 'lid') { off = !off; lids(); marks(); if (off) look('drives'); } });
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Tab') { const f = $$('button,canvas'), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } e.stopPropagation(); });
}
function marks() {
  $$('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n)); const s = (k, on, t) => { const b = $(`[data-k=${k}]`); b.setAttribute('aria-pressed', on); if (t) b.textContent = t; };
  s('run', run, run ? T.stop : T.run); s('names', !$('.cab-t').hidden); s('lid', off, off ? T.shut : T.open);
}
function look(k) { vk = k; if (!v || v.dead) return; v.home(); v.D.mid = mid; const q = VIEWS[k]; if (q) { v.D.mid = q[0]; [v.yaw, v.pitch, v.zoom] = q.slice(1); } v.dirty = true; }
function lids() { if (!v || v.dead) return; for (const q of v.D.parts) if (/^cover/.test(q.id || '')) q.off = off; v.dirty = true; }
const info = k => { const i = +k.slice(-1); return T.part[k] || (k.startsWith('axis') ? T.drive(i, DR[i - 1]) : T.motor(i, MT[i - 1], RA[i - 1])); };
function show(a) {
  n = a; v?.free(); const o = $('canvas'), c = o.cloneNode(); o.replaceWith(c); ang = 0; v = new window.STModel.View(c, 'sew_system_' + n); const dead = v.dead, L = (v.D || window.STModel.MODELS['sew_system_' + n]()).tags;
  const m = $('.cab-m'); m.textContent = dead ? T.no3 : ''; if (dead) { const i = new Image(); i.src = 'book/devices/sew.webp'; i.alt = ''; m.append(i); }
  $('h3').textContent = T.what(n); $('ol').innerHTML = L.map(([, k], i) => { const [a, b] = info(k); return `<li><i>${i + 1}</i><div><b>${esc(a)}</b><small>${esc(b)}</small></div></li>`; }).join(''); $('.cab-t').innerHTML = L.map((_, i) => `<span>${i + 1}</span>`).join('');
  if (!dead) { mid = v.D.mid; look(vk); lids(); } marks();
}
function loop(t) {
  raf = requestAnimationFrame(loop); const d = Math.min(100, t - last) / 1000; last = t; if (!v || v.dead) return;
  if (run) { ang += d * 1500 / 60 * 2 * Math.PI; for (const m of v.D.motors) for (const id of [m.id, m.mark]) v.set(id, window.STModel.rot(2, ang / m.ratio)); }
  if (v.draw() && !$('.cab-t').hidden) { const w = v.cv.clientWidth, h = v.cv.clientHeight; $$('.cab-t span').forEach((e, i) => { const [x, y] = v.spot(v.D.tags[i][0]); e.style.opacity = x > 0 && x < w && y > 0 && y < h ? 1 : 0; e.style.transform = `translate(${x - 13}px,${y - 13}px)`; }); }
}
async function open(o) {   // {lang}
  if (!box) build(); T = TX[o.lang] || TX.en; if (box.hidden) { back = document.activeElement; dispatchEvent(new Event('st-opened')); } n = 4; run = off = false; vk = 'all';
  box.innerHTML = `<header><h2>${esc(T.title)}</h2><button class="ib" data-k="close" aria-label="${esc(T.close)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="cab-b"><div class="cab-n" role="group" aria-label="${esc(T.axes)}">${[1, 2, 3, 4].map(i => `<button data-n="${i}">${esc(T.ax(i))}</button>`).join('')}</div><div class="cab-s"><canvas tabindex="0" role="img" aria-label="${esc(T.how)}"></canvas><div class="cab-t" hidden></div><div class="cab-m" role="status">${esc(T.load)}</div></div><div class="cab-c"><button data-k="run"></button><button data-k="names">${esc(T.names)}</button><button data-k="lid"></button>${Object.entries(T.views).map(([k, t]) => `<button data-v="${k}">${esc(t)}</button>`).join('')}</div><p>${esc(T.how)}</p><h3></h3><ol></ol><p>${esc(T.note)}</p></div>`;
  box.setAttribute('aria-label', T.title); marks(); box.hidden = false; document.body.classList.add('cabon'); box.focus({ preventScroll: true });
  try { await files(); } catch { if (!box.hidden) $('.cab-m').textContent = T.fail; return; }
  if (box.hidden) return; await new Promise(r => setTimeout(r, 30)); if (box.hidden) return; show(n); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
}
function close(popped) { if (!box || box.hidden) return; box.hidden = true; cancelAnimationFrame(raf); v?.free(); v = null; box.innerHTML = ''; if (popped !== true) dispatchEvent(new Event('st-closed')); document.body.classList.remove('cabon'); back?.focus?.({ preventScroll: true }); }
return { open, close, files, get on() { return !!box && !box.hidden; } };
})();
