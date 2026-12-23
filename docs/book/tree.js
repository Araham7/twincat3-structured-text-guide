/* The Solution Explorer of the code runner: a project tree like the one on the left in TwinCAT 3. MIT License, (c) Araham Abeddin.
   host: { nodes() -> [{ id, label, ico, kids, dim, on, err, name, tip }], open(id), menu(id) -> [[key, label, submenu]], act(id, key), rename(id, name) -> error text or '', closed: Set, save() , T } */
window.STTree = (() => {
'use strict';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* Our own signs: folders are yellow, every kind of object is a tile with its letters in a color of its own */
const tile = (c, t, r = 4) => `<rect x="1.500" y="1.500" width="21" height="21" rx="${r}" fill="${c}" stroke="none"/><text x="12" y="${t.length > 1 ? 16.4 : 17.4}" font-size="${t.length > 1 ? 12.5 : 15.5}" font-weight="700" text-anchor="middle" fill="#fff">${t}</text>`;
const I = {
  sln: '<path d="M2 4h20v16H2z" fill="#fff" stroke="#56636B" stroke-width="2"/><path d="M2 4h20v5H2z" fill="#56636B" stroke="none"/>', tc: '<path d="M12 2l9 5v10l-9 5-9-5V7z" fill="#0F6A73" stroke="none"/><path d="M3.500 7.300L12 12l8.500-4.700M12 12v9.500" fill="none" stroke="#fff" stroke-width="1.800"/>',
  dir: '<path d="M1.500 5h8l2.500 3h10.500v12h-21z" fill="#EDB83D" stroke="#A87613" stroke-width="1.300"/>', open: '<path d="M1.500 20V5h8L12 8h8.500v3" fill="#D69A25" stroke="#A87613" stroke-width="1.300"/><path d="M5.500 11h17.500l-4 9H1.500z" fill="#FAD271" stroke="#A87613" stroke-width="1.300"/>',
  plc: '<rect x="2" y="3" width="20" height="18" rx="2" fill="#33566B" stroke="none"/><path d="M9 3v18M15.500 3v18" stroke="#fff" stroke-width="1.500"/><path d="M5.500 7.500h.01M12.200 7.500h.01M18.700 7.500h.01" stroke="#7BE495" stroke-width="3" stroke-linecap="round"/>', prj: '<path d="M4 1.500h11l5.500 5.500v15.500H4z" fill="#fff" stroke="#33566B" stroke-width="1.800"/><path d="M8 11h9M8 14.500h9M8 18h6" stroke="#33566B" stroke-width="1.800"/>', inst: '<circle cx="12" cy="12" r="10" fill="#2E7D4F" stroke="none"/><path d="M9.500 7l8 5-8 5z" fill="#fff" stroke="none"/>',
  lib: '<path d="M2 3h6v18H2z" fill="#4C7FA3" stroke="none"/><path d="M9 3h6v18H9z" fill="#8A6BB0" stroke="none"/><path d="M16 3h6v18h-6z" fill="#C98A2B" stroke="none"/><path d="M2 7h6M9 7h6M16 7h6" stroke="#fff" stroke-width="1.600"/>', task: '<circle cx="12" cy="12" r="9.700" fill="#fff" stroke="#2E7D4F" stroke-width="2.400"/><path d="M12 6v6.500l4.500 2.500" stroke="#2E7D4F" stroke-width="2.300" fill="none"/>', call: '<path d="M3 12h15M12 5.500l6.500 6.500-6.500 6.500" stroke="#2E7D4F" stroke-width="2.800" fill="none"/>',
  prg: tile('#1B66A8', 'P'), fb: tile('#73429F', 'FB'), fun: tile('#A9561A', 'F'), itf: tile('#4A741D', 'I'), met: tile('#73429F', 'M', 10.5), prop: tile('#4B5C6A', 'P', 10.5), acc: '<circle cx="12" cy="12" r="4.500" fill="#4B5C6A" stroke="none"/>', str: tile('#08747A', 'S'), enm: tile('#806200', 'E'), gvl: tile('#B0356B', 'G'),
  vis: '<rect x="1.500" y="3" width="21" height="14.500" rx="2" fill="#fff" stroke="#33566B" stroke-width="2"/><path d="M6 13V9.500M10 13V7M14 13v-2.500M18 13V8" stroke="#2E7D4F" stroke-width="2.400"/><path d="M8 21.500h8" stroke="#33566B" stroke-width="2.200"/>', sys: '<circle cx="12" cy="12" r="7" fill="none" stroke="#7B8FA0" stroke-width="4"/>'
};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k] || I.sys}</svg>`, ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l7 6-7 6z"/></svg>';
class Tree {
  constructor(root, host) {
    this.root = root; this.host = host; this.cur = null; this.html = '';
    root.addEventListener('click', e => { if (this.skip) { this.skip = false; return; } const r = e.target.closest('[role=treeitem]'); if (!r || e.target.closest('input')) return; const id = r.dataset.n; this.focus(id); if (e.target.closest('.more')) { const b = e.target.closest('.more').getBoundingClientRect(); this.menu(id, b.left, b.bottom); return; } const n = this.node(id), kids = r.hasAttribute('aria-expanded'); if (kids && (e.target.closest('.arw') || !n.obj)) this.toggle(id); if (!e.target.closest('.arw')) host.open(id); });
    root.addEventListener('contextmenu', e => { const r = e.target.closest('[role=treeitem]'); if (!r || e.target.closest('input')) return; e.preventDefault(); this.focus(r.dataset.n); this.menu(r.dataset.n, e.clientX, e.clientY); });
    let hold = 0; root.addEventListener('touchstart', e => { const r = e.target.closest('[role=treeitem]'); if (!r || e.touches.length > 1 || e.target.closest('input')) return; const t = e.touches[0]; clearTimeout(hold); hold = setTimeout(() => { this.skip = true; setTimeout(() => { this.skip = false; }, 900); this.focus(r.dataset.n); this.menu(r.dataset.n, t.clientX, t.clientY); }, 550); }, { passive: true }); for (const n of ['touchmove', 'touchend', 'touchcancel']) root.addEventListener(n, () => clearTimeout(hold), { passive: true });
    root.addEventListener('keydown', e => this.key(e));
  }
  node(id) { return this.flat?.find(n => n.id === id); }
  row(id) { return [...this.root.querySelectorAll('[role=treeitem]')].find(r => r.dataset.n === id); }
  draw() {
    if (this.root.querySelector('input')) return; const C = this.host.closed, flat = this.flat = [];
    const go = (L, d, up) => L.map((n, i) => { const kids = n.kids && n.kids.length, shut = C.has(n.id) !== !!n.shut; flat.push({ ...n, d, up, open: !kids || !shut }); return `<div role="treeitem" data-n="${esc(n.id)}" aria-level="${d + 1}" aria-setsize="${L.length}" aria-posinset="${i + 1}" aria-selected="${!!n.on}"${kids ? ` aria-expanded="${!shut}"` : ''} tabindex="-1" class="${n.on ? 'on' : ''}${n.dim ? ' dim' : ''}${n.err ? ' er' : ''}" style="--d:${d}"${n.tip ? ` title="${esc(n.tip)}"` : ''}><span class="arw">${kids ? ARROW : ''}</span>${svg(n.ico === 'dir' && kids && !shut ? 'open' : n.ico)}<span class="nm">${esc(n.label)}</span>${n.menu ? `<button class="more" tabindex="-1" aria-label="${esc(this.host.T.more(n.label))}"><svg viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg></button>` : ''}</div>` + (kids && !shut ? go(n.kids, d + 1, n.id) : ''); }).join('');
    const h = go(this.host.nodes(), 0, null); if (h !== this.html) { const had = this.root.contains(document.activeElement), y = this.root.scrollTop; this.html = h; this.root.innerHTML = h; this.root.scrollTop = y; const on = this.root.querySelector('.on'); if (on && on.dataset.n !== this.was) { this.was = on.dataset.n; on.scrollIntoView({ block: 'nearest' }); if (!had) this.cur = on.dataset.n; } this.tab(); if (had) this.row(this.cur)?.focus({ preventScroll: true }); }
  }
  tab() { if (!this.node(this.cur)) this.cur = this.flat[0]?.id; this.root.querySelectorAll('[tabindex="0"]').forEach(r => { r.tabIndex = -1; }); const r = this.row(this.cur); if (r) r.tabIndex = 0; }
  focus(id) { this.cur = id; this.tab(); this.row(id)?.focus({ preventScroll: true }); }
  toggle(id) { const C = this.host.closed; if (C.has(id)) C.delete(id); else C.add(id); this.host.save(); this.draw(); }
  key(e) {
    if (e.target.closest('input') || e.ctrlKey || e.metaKey || e.altKey) return; const F = this.flat, i = F.findIndex(n => n.id === this.cur), n = F[i]; if (!n) return; const kids = n.kids && n.kids.length; let to = null;
    switch (e.key) { case 'ArrowDown': to = F[i + 1]; break; case 'ArrowUp': to = F[i - 1]; break; case 'Home': to = F[0]; break; case 'End': to = F[F.length - 1]; break; case 'ArrowRight': if (kids && !n.open) this.toggle(n.id); else if (kids) to = F[i + 1]; break; case 'ArrowLeft': if (kids && n.open) this.toggle(n.id); else to = F.find(x => x.id === n.up); break; case 'Enter': case ' ': if (kids && !n.obj) this.toggle(n.id); this.host.open(n.id); break; case 'F2': if (n.name) this.edit(n.id); break; case 'Delete': if (n.obj && n.menu) this.host.act(n.id, 'del'); break; case 'ContextMenu': { const r = this.row(n.id).getBoundingClientRect(); this.menu(n.id, r.left + 40, r.bottom); break; } case 'F10': if (e.shiftKey) { const r = this.row(n.id).getBoundingClientRect(); this.menu(n.id, r.left + 40, r.bottom); break; } return; default: return; }
    e.preventDefault(); e.stopPropagation(); if (to) { this.focus(to.id); this.row(to.id)?.scrollIntoView({ block: 'nearest' }); }
  }
  /* Rename in place */
  edit(id) {
    const n = this.node(id), r = this.row(id); if (!n || !r || !n.name) return; const s = r.querySelector('.nm'), i = document.createElement('input'); i.value = n.name; i.setAttribute('aria-label', this.host.T.ren); i.spellcheck = false; i.autocapitalize = 'off'; i.autocomplete = 'off'; s.replaceWith(i); i.focus(); i.select(); let over = false;
    const end = ok => { if (over) return; const v = i.value.trim(); if (ok && v && v !== n.name) { const err = this.host.rename(id, v); if (err) { i.classList.add('bad'); i.focus(); return; } } over = true; const f = document.activeElement === i || ok; i.remove(); this.html = ''; this.draw(); if (f) this.focus(id); };
    i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); end(true); } if (e.key === 'Escape') { e.preventDefault(); end(false); } }); i.addEventListener('blur', () => { if (over) return; if (i.classList.contains('bad')) { end(false); return; } end(true); if (!over) end(false); });
  }
  menu(id, x, y) {
    this.shut(); const L = this.host.menu(id); if (!L.length) return; const m = this.m = document.createElement('div'), area = this.root.closest('#run') || document.body; m.className = 'sxm'; m.setAttribute('role', 'menu'); m.innerHTML = L.map(([k, l, key]) => k === '-' ? `<div class="hd">${esc(l)}</div>` : `<button role="menuitem" data-m="${esc(k)}">${svgOf(k)}<span>${esc(l)}</span>${key ? `<kbd>${esc(key)}</kbd>` : ''}</button>`).join(''); area.append(m); const a = area.getBoundingClientRect(), b = m.getBoundingClientRect(); m.style.left = Math.max(6, Math.min(x - a.left, a.width - b.width - 6)) + 'px'; m.style.top = Math.max(6, Math.min(y - a.top, a.height - b.height - 6)) + 'px';
    const B = () => [...m.querySelectorAll('button')]; B()[0]?.focus({ preventScroll: true }); m.addEventListener('click', e => { const k = e.target.closest('[data-m]')?.dataset.m; if (!k) return; this.shut(); if (k === 'ren') this.edit(id); else this.host.act(id, k); });
    m.addEventListener('keydown', e => { const l = B(), i = l.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length].focus(); else if (e.key === 'Escape' || e.key === 'Tab') { this.shut(); this.focus(id); } else return; e.preventDefault(); e.stopPropagation(); });
    this.off = e => { if (!m.contains(e.target)) this.shut(); }; setTimeout(() => document.addEventListener('pointerdown', this.off, true), 0);
  }
  shut() { if (this.m) { this.m.remove(); this.m = null; document.removeEventListener('pointerdown', this.off, true); } }
}
const svgOf = k => { const i = { PROGRAM: 'prg', FUNCTION_BLOCK: 'fb', FUNCTION: 'fun', METHOD: 'met', PROPERTY: 'prop', INTERFACE: 'itf', STRUCT: 'str', ENUM: 'enm', VAR_GLOBAL: 'gvl', VISU: 'vis' }[k.replace(/^add:/, '')]; return i ? svg(i) : '<svg viewBox="0 0 24 24"></svg>'; };
return { Tree };
})();
