/* The Solution Explorer of the code runner: a project tree like the one on the left in TwinCAT 3. MIT License, (c) Araham Abeddin.
   host: { nodes() -> [{ id, label, ico, kids, dim, on, err, name, tip }], open(id), menu(id) -> [[key, label, submenu]], act(id, key), rename(id, name) -> error text or '', closed: Set, save() , T } */
window.STTree = (() => {
'use strict';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* Small signs in the colors of the kinds: folders yellow, programs and blocks as a page with their letters */
const page = (c, t) => `<path d="M4 2h11l5 5v15H4z" fill="#fff" stroke="${c}" stroke-width="1.6"/><path d="M4 12h16v10H4z" fill="${c}"/><text x="12" y="20" font-size="8.500" font-weight="700" text-anchor="middle" fill="#fff">${t}</text>`;
const I = {
  sln: '<path d="M3 4h18v16H3z" fill="#fff" stroke="#5A3E8C" stroke-width="1.600"/><path d="M3 4h18v4H3z" fill="#5A3E8C"/>', tc: '<rect x="3" y="3" width="18" height="18" rx="3" fill="#C8202F"/><path d="M7 8h10M12 8v9" stroke="#fff" stroke-width="2.600" fill="none"/>',
  dir: '<path d="M2 6h7l2 2h11v12H2z" fill="#E3AE3A" stroke="#9A6F12"/>', open: '<path d="M2 6h7l2 2h9v3H6l-4 9z" fill="#C8922A" stroke="#9A6F12"/><path d="M6 11h17l-4 9H2z" fill="#F2C75C" stroke="#9A6F12"/>',
  plc: '<rect x="3" y="4" width="18" height="16" rx="2" fill="#2F6F9F"/><path d="M7 8v8M12 8v8M17 8v8" stroke="#fff" stroke-width="2"/>', prj: '<rect x="3" y="3" width="18" height="18" rx="2" fill="#fff" stroke="#2F6F9F" stroke-width="1.600"/><path d="M7 8h10M7 12h10M7 16h6" stroke="#2F6F9F" stroke-width="2"/>', inst: '<rect x="4" y="4" width="16" height="16" rx="8" fill="#fff" stroke="#2F6F9F" stroke-width="1.600"/><path d="M10 8l6 4-6 4z" fill="#2F6F9F"/>',
  lib: '<path d="M4 3h5v18H4zM10 3h5v18h-5z" fill="#7B8FA0" stroke="#4B5C6A"/><path d="M16 5l4-1 3 16-4 1z" fill="#B9C5CE" stroke="#4B5C6A"/>', task: '<circle cx="12" cy="12" r="9" fill="#fff" stroke="#1F8A5B" stroke-width="1.800"/><path d="M12 6.500V12l4 2.500" stroke="#1F8A5B" stroke-width="2" fill="none"/>', call: '<path d="M4 12h12M11 6l6 6-6 6" stroke="#1F8A5B" stroke-width="2.400" fill="none"/>',
  prg: page('#1F6FB2', 'P'), fb: page('#7A4BA8', 'FB'), fun: page('#B0601A', 'F'), itf: page('#4B7A1E', 'I'), met: '<rect x="4" y="5" width="16" height="14" rx="2" fill="#7A4BA8"/><path d="M8 15V9l4 4 4-4v6" stroke="#fff" stroke-width="1.800" fill="none"/>', prop: '<rect x="4" y="5" width="16" height="14" rx="2" fill="#4B5C6A"/><path d="M9 16V8h4a2.500 2.500 0 010 5H9" stroke="#fff" stroke-width="1.900" fill="none"/>', acc: '<path d="M5 12h12M12 7l5 5-5 5" stroke="#4B5C6A" stroke-width="2.200" fill="none"/>',
  str: page('#0A7A80', 'S'), enm: page('#8A6A00', 'E'), gvl: '<circle cx="12" cy="12" r="9" fill="#fff" stroke="#1F6FB2" stroke-width="1.700"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" stroke="#1F6FB2" stroke-width="1.400" fill="none"/>', vis: '<rect x="2" y="4" width="20" height="14" rx="1.500" fill="#fff" stroke="#1F8A5B" stroke-width="1.700"/><path d="M6 14l4-5 3 3 4-5M9 21h6" stroke="#1F8A5B" stroke-width="2" fill="none"/>', sys: '<circle cx="12" cy="12" r="6" fill="none" stroke="#7B8FA0" stroke-width="3.500" stroke-dasharray="3.200 1.500"/>'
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
