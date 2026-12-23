/* Makes a ZIP file with one TwinCAT 3 file per object (.TcPOU, .TcDUT, .TcGVL, .TcIO) from the code in the editor. MIT License. */
window.STExport = (() => {
'use strict';
const S = window.STEdit, enc = new TextEncoder();
const guid = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; const h = [...b].map(x => x.toString(16).padStart(2, '0')).join(''); return `{${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}}`; };
const cd = s => `<![CDATA[${s.replace(/\r?\n/g, '\r\n').replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
const wrap = x => `\ufeff<?xml version="1.0" encoding="utf-8"?>\r\n<TcPlcObject Version="1.1.0.1">\r\n${x}</TcPlcObject>`;
const decl = (s, p) => `${p}<Declaration>${cd(s)}</Declaration>\r\n`, impl = (s, p) => `${p}<Implementation>\r\n${p}  <ST>${cd(s)}</ST>\r\n${p}</Implementation>\r\n`;
const el = (tag, name, p, more, x) => `${p}<${tag} Name="${name}" Id="${guid()}"${more}>\r\n${x}${p}</${tag}>\r\n`;
/* U: the objects of the editor. Gives [{ name, kind, text }] */
function files(U) {
  const out = [], low = x => x.toLowerCase(), used = new Set(U.filter(u => u.kind !== 'VAR_GLOBAL').map(u => low(S.nameOf(u.decl)))), all = U.map(u => u.impl.filter(Boolean).map(S.clean).join('\n')).join('\n');
  const free = n => { let k = n, i = 2; while (used.has(low(k))) k = n + '_' + i++; used.add(low(k)); return k; };
  const parts = (u, itf) => {   // methods and properties of a function block or an interface
    const me = low(S.nameOf(u.decl)); return U.filter(m => /^(METHOD|PROPERTY)$/.test(m.kind) && low(m.owner || '') === me).map(m => {
      const n = S.nameOf(m.decl), p = '      ', acc = (tag, x) => el(tag, tag, p, '', decl('', p + '  ') + (itf ? '' : impl(x || '', p + '  ')));
      if (m.kind === 'METHOD') return el('Method', n, '    ', '', decl(m.decl, p) + (itf ? '' : impl(m.impl[0] || '', p)));
      const set = itf ? U.some(x => x.kind === 'PROPERTY' && low(S.nameOf(x.decl)) === low(n) && x.impl[1] != null) : m.impl[1] != null, get = !(set && !(m.impl[0] || '').trim()) || itf;
      return el('Property', n, '    ', '', decl(m.decl, p) + (get ? acc('Get', m.impl[0]) : '') + (set ? acc('Set', m.impl[1]) : ''));
    }).join('');
  };
  for (const u of U) {
    let n = S.nameOf(u.decl), p = '    ';
    if (/^(PROGRAM|FUNCTION|FUNCTION_BLOCK)$/.test(u.kind)) out.push({ name: n + '.TcPOU', kind: u.kind, text: wrap(el('POU', n, '  ', ' SpecialFunc="None"', decl(u.decl, p) + impl(u.impl[0] || '', p) + (u.kind === 'FUNCTION_BLOCK' ? parts(u) : ''))) });
    else if (u.kind === 'INTERFACE') out.push({ name: n + '.TcIO', kind: u.kind, text: wrap(el('Itf', n, '  ', '', decl(u.decl, p) + parts(u, true))) });
    else if (u.kind === 'TYPE') { const T = types(u.decl); for (const d of T) { const m = S.nameOf(d); out.push({ name: m + '.TcDUT', kind: u.kind, text: wrap(el('DUT', m, '  ', '', decl(d, p))) }); } }
    else if (u.kind === 'VAR_GLOBAL') {
      const V = S.varsOf(u.decl).map(v => low(v.n)), q = all.match(/\b(GVL\w*)\s*\./i)?.[1]; n = free(q || 'GVL'); let d = u.decl;
      /* The simulator also finds a global variable without the name of its list; TwinCAT does so only without this attribute. */
      if (V.some(v => new RegExp(`(^|[^.\\w])${v}\\b`, 'i').test(all))) d = d.replace(/^\s*\{\s*attribute\s+'qualified_only'\s*\}[ \t]*\n/im, ''); out.push({ name: n + '.TcGVL', kind: u.kind, text: wrap(el('GVL', n, '  ', '', decl(d, p))) });
    }
  }
  return out;
}
/* One TYPE block can hold several types; TwinCAT wants each in a file of its own. */
function types(d) { const L = d.split('\n'), o = [[]]; for (const l of L) { o.at(-1).push(l); if (/^\s*END_TYPE\b/.test(l)) o.push([]); } const last = o.pop(); if (last.join('').trim()) (o.at(-1) || (o.push([]), o[0])).push(...last); return o.map(x => x.join('\n').trim()); }
const TAB = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = TAB[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
/* A ZIP file without compression. */
function zip(F, when = new Date()) {
  const P = [], dir = []; let at = 0; const time = when.getHours() << 11 | when.getMinutes() << 5 | when.getSeconds() >> 1, day = when.getFullYear() - 1980 << 9 | when.getMonth() + 1 << 5 | when.getDate();
  const rec = (n, f) => { const b = new Uint8Array(n), v = new DataView(b.buffer); f((o, x) => v.setUint16(o, x, true), (o, x) => v.setUint32(o, x, true)); return b; };
  for (const f of F) {
    const n = enc.encode(f.name), b = enc.encode(f.text), c = crc(b), off = at, common = (w, d, o) => { w(o, 20); w(o + 2, 0x800); w(o + 4, 0); w(o + 6, time); w(o + 8, day); d(o + 10, c); d(o + 14, b.length); d(o + 18, b.length); w(o + 22, n.length); };
    const h = rec(30, (w, d) => { d(0, 0x04034b50); common(w, d, 4); }); P.push(h, n, b); at += h.length + n.length + b.length;
    dir.push(rec(46, (w, d) => { d(0, 0x02014b50); w(4, 20); common(w, d, 6); d(42, off); }), n);
  }
  const size = dir.reduce((s, x) => s + x.length, 0); return new Blob([...P, ...dir, rec(22, (w, d) => { d(0, 0x06054b50); w(8, F.length); w(10, F.length); d(12, size); d(16, at); })], { type: 'application/zip' });
}
function download(blob, name) { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
return { files, zip, download };
})();
