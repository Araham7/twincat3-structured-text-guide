/* Makes a ZIP file with a complete TwinCAT 3 PLC project (one file per object: .TcPOU, .TcDUT, .TcGVL, .TcIO, .TcTTO and
   the .plcproj) from the code in the editor; the HMI files come from tcvisu.js. MIT License. */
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
/* ---------- the complete project ---------- */
const DIR = { TcPOU: 'POUs', TcIO: 'POUs', TcDUT: 'DUTs', TcGVL: 'GVLs' }, LIBS = [['Tc2_Standard'], ['Tc2_System'], ['Tc3_Module', 1]], VLIBS = ['VisuElemMeter', 'VisuElems', 'VisuElemsSpecialControls', 'VisuElemsWinControls', 'VisuElemTextEditor', 'VisuNativeControl'];
const task = (progs, us) => wrap(`  <Task Name="PlcTask" Id="${guid()}">\r\n    <!--CycleTime in micro seconds.-->\r\n    <CycleTime>${us}</CycleTime>\r\n    <Priority>20</Priority>\r\n${progs.map(p => `    <PouCall>\r\n      <Name>${p}</Name>\r\n    </PouCall>\r\n`).join('')}${['TaskFBGuid', 'Fb_init', 'Fb_exit', 'CycleUpdate', 'PostCycleUpdate'].map(t => `    <${t}>${guid()}</${t}>\r\n`).join('')}  </Task>\r\n`);
function plcproj(name, F, visu, code, opt) {
  const ref = (inc, res, ns, sys, own) => `    <PlaceholderReference Include="${inc}">\r\n      <DefaultResolution>${res}</DefaultResolution>\r\n      <Namespace>${ns}</Namespace>\r\n${sys ? '      <SystemLibrary>true</SystemLibrary>\r\n' : ''}${own ? '      <ResolverGuid>2717eb6a-dd07-4c66-8d8d-cacebd7b18ae</ResolverGuid>\r\n' : ''}    </PlaceholderReference>\r\n`;
  const L = [...(visu ? VLIBS.map(v => ref('System_' + v, `${v}, * (System)`, v, 1, 1)) : []), ...LIBS.map(([l, s]) => ref(l, `${l}, * (Beckhoff Automation GmbH)`, l, s)), ...[['Tc2_Utilities', /\b(NT_GetTime|FB_LocalSystemTime|FB_FormatString|(DWORD|WORD|BYTE|LREAL|REAL|DINT|UDINT|LINT|ULINT)_TO_(HEX|FMT|BIN)STR|F_(TO[UL]CASE|LTRIM|RTRIM)|SYSTEMTIME_TO_\w+|DT_TO_SYSTEMTIME|TIMESTRUCT)\b/i], ['Tc2_MC2', /\b(MC_\w+|AXIS_REF)\b/i]].filter(x => x[1].test(code)).map(([l]) => ref(l, `${l}, * (Beckhoff Automation GmbH)`, l))];
  const dirs = [...new Set(F.map(f => f.name.split('/')).filter(p => p.length > 1).map(p => p[0]))];
  return `\ufeff<?xml version="1.0" encoding="utf-8"?>\r\n<Project DefaultTargets="Build" xmlns="http://schemas.microsoft.com/developer/msbuild/2003">\r\n  <PropertyGroup>\r\n    <FileVersion>1.0.0.0</FileVersion>\r\n    <SchemaVersion>2.0</SchemaVersion>\r\n    <ProjectGuid>${guid()}</ProjectGuid>\r\n    <SubObjectsSortedByName>True</SubObjectsSortedByName>\r\n    <DownloadApplicationInfo>true</DownloadApplicationInfo>\r\n    <WriteProductVersion>true</WriteProductVersion>\r\n    <GenerateTpy>false</GenerateTpy>\r\n    <Name>${name}</Name>\r\n    <ProgramVersion>3.1.4024.0</ProgramVersion>\r\n${['Application', 'TypeSystem', 'Implicit_Task_Info', 'Implicit_KindOfTask', 'Implicit_Jitter_Distribution', 'LibraryReferences'].map(t => `    <${t}>${guid()}</${t}>\r\n`).join('')}  </PropertyGroup>\r\n  <ItemGroup>\r\n${F.map(f => `    <Compile Include="${f.name.replace(/\//g, '\\')}">\r\n      <SubType>Code</SubType>\r\n${f.dep ? `      <DependentUpon>${f.dep}</DependentUpon>\r\n` : ''}    </Compile>\r\n`).join('')}  </ItemGroup>\r\n  <ItemGroup>\r\n${dirs.map(d => `    <Folder Include="${d}" />\r\n`).join('')}  </ItemGroup>\r\n  <ItemGroup>\r\n${L.join('')}  </ItemGroup>\r\n  <ProjectExtensions>\r\n    <PlcProjectOptions>${opt}</PlcProjectOptions>\r\n  </ProjectExtensions>\r\n</Project>`;
}
/* U: the objects, o: { page, visu (STTcVisu with its data), src, lang, ms }. Gives { name, plc, hmi, files } */
function project(U, o) {
  const prog = U.find(u => u.kind === 'PROGRAM'), main = prog ? S.nameOf(prog.decl) : null, name = 'Book_' + (main || S.nameOf(U[0].decl)), P = o.page && o.page.el.length && main ? o.page : null, V = o.visu, used = new Set(U.map(u => low(S.nameOf(u.decl) || ''))), free = n => { let k = n, i = 2; while (used.has(low(k))) k = n + i++; used.add(low(k)); return k; };
  const code = U.map(u => u.decl + '\n' + u.impl.filter(Boolean).join('\n')).join('\n'), F = files(P ? U.map(u => u === prog ? { ...u, decl: V.mapped(u.decl, P) } : u) : U).map(f => ({ ...f, name: `${DIR[f.name.split('.').pop()]}/${f.name}` })), progs = main ? [main] : [], hmi = []; let notes = [];
  F.forEach(f => used.add(low(f.name.replace(/^.*\/|\.\w+$/g, ''))));
  if (P) {
    const page = free('Page_' + main.replace(/^P_/i, '')), h = V.plcHmi(P, page, { gvl: free('GVL_Hmi'), prg: free('P_Hmi') }); notes = h.notes; if (h.prg) { const X = [{ kind: 'VAR_GLOBAL', decl: h.gvl, impl: [] }, { kind: 'PROGRAM', decl: h.prg.decl, impl: [h.prg.impl] }], n = S.nameOf(h.prg.decl), g = h.prg.impl.match(/(\w+)\.a(Needle|Top)/)[1]; F.push(...files(X).map(f => ({ ...f, name: /GVL$/.test(f.name) ? `GVLs/${g}.TcGVL` : `POUs/${f.name}`, text: /GVL$/.test(f.name) ? f.text.replace(/<GVL Name="\w+"/, `<GVL Name="${g}"`) : f.text }))); progs.push(n); }
    F.push(...h.files); const types = {}, first = {}; for (const p of V.pathsOf(P)) { const t = o.typeOf(p); if (t) types[low(p)] = t; } for (const v of S.varsOf(prog.decl)) { const a = /^ARRAY\s*\[\s*(-?\d+)/i.exec(v.t); if (a) first[low(main + '.' + v.n)] = +a[1]; } hmi.push(...V.twinHmi(P, page, { visuSrc: o.src, types, first, lang: o.lang }));
  }
  if (progs.length) F.push({ name: 'PlcTask.TcTTO', kind: 'TASK', text: task(progs, o.ms * 1000) }); F.push({ name: name + '.plcproj', kind: 'PROJECT', text: plcproj(name, F, !!P, code, V.data().opt) });
  return { name, plc: F, hmi, notes, files: [...F.map(f => ({ name: `PLC/${name}/${f.name}`, text: f.text })), ...hmi.map(f => ({ name: `TE2000_HMI/${f.name}`, text: f.text }))] };
}
const low = x => x.toLowerCase();
/* A ZIP file; the parts are compressed if the browser can do it. */
const pack = async b => { try { const r = new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))); return new Uint8Array(await r.arrayBuffer()); } catch { return null; } };
async function zip(F, when = new Date()) {
  const P = [], dir = []; let at = 0; const time = when.getHours() << 11 | when.getMinutes() << 5 | when.getSeconds() >> 1, day = when.getFullYear() - 1980 << 9 | when.getMonth() + 1 << 5 | when.getDate();
  const rec = (n, f) => { const b = new Uint8Array(n), v = new DataView(b.buffer); f((o, x) => v.setUint16(o, x, true), (o, x) => v.setUint32(o, x, true)); return b; };
  for (const f of F) {
    const n = enc.encode(f.name), b = enc.encode(f.text), c = crc(b), off = at, k = await pack(b), z = k && k.length < b.length ? k : b, common = (w, d, o) => { w(o, 20); w(o + 2, 0x800); w(o + 4, z === b ? 0 : 8); w(o + 6, time); w(o + 8, day); d(o + 10, c); d(o + 14, z.length); d(o + 18, b.length); w(o + 22, n.length); };
    const h = rec(30, (w, d) => { d(0, 0x04034b50); common(w, d, 4); }); P.push(h, n, z); at += h.length + n.length + z.length;
    dir.push(rec(46, (w, d) => { d(0, 0x02014b50); w(4, 20); common(w, d, 6); d(42, off); }), n);
  }
  const size = dir.reduce((s, x) => s + x.length, 0); return new Blob([...P, ...dir, rec(22, (w, d) => { d(0, 0x06054b50); w(8, F.length); w(10, F.length); d(12, size); d(16, at); })], { type: 'application/zip' });
}
function download(blob, name) { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
return { files, project, zip, download };
})();
