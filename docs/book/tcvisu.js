/* Turns a page of the visualization editor into the HMI files of TwinCAT 3:
   - PLC HMI: .TcVIS, Visualization Manager and text list (shown in the PLC project, and by TF1800 and TF1810)
   - TwinCAT HMI: a .content page with its script (TE2000 and TF2000)
   MIT License, (c) Araham Abeddin. */
window.STTcVisu = (() => {
'use strict';
const S = window.STEdit, HDR = '\ufeff<?xml version="1.0" encoding="utf-8"?>\r\n';
const guid = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; const h = [...b].map(x => x.toString(16).padStart(2, '0')).join(''); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; };
const xe = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), num = (v, d) => { const n = Number(v); return v !== '' && v !== null && v !== undefined && Number.isFinite(n) ? n : d; }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* The number of a property is the CRC32 of its name in the library. Names that are not known are given as numbers. */
const ID = { x: 1649127785, y: 357335551, w: 2422045748, h: 2134141914, cx: 550940142, cy: 1473355128, text: 390574330, tid: 823443203, tvar: 2477733581, v: 743958181, fill: 2812299069, frame: 494569607, afill: 493260384, aframe: 135947015, lw: 2678395525, shape: 564465120, align: 2340015797, font: 3729828405, cvar: 1999528970, bcvar: 1647042231, bfill: 2341735680, bafill: 438423234, inv: 2880254039, dis: 2496894244, mx: 3560616238, my: 2738717112, nofill: 1782330054, noframe: 2827249010, sv: 397264524, bv: 2216112, s0: 1404881523, s1: 3837067714, main: 2867424708, sub: 440407611, dir: 2640826223, img: 4062784938, beh: 1931512087, kf: 300685745, bar: 4034249374, fmt: 1500670465, border: 1337389588 };
let D = null;   // the templates, tcdata.json
const load = async url => D || (D = await (await fetch(url)).json());
const str = s => `<v n="Value">"${xe(s)}"</v>`, int = n => `<v n="Value">${Math.round(n)}</v>`, bool = b => `<v n="Value">${b ? 'true' : 'false'}</v>`, rgb = c => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); return m ? parseInt(m[1], 16) : 0; }, argb = c => (0xFF000000 + rgb(c)) >>> 0, color = c => `<l n="Value" t="ArrayList" cet="UInt32"><v>${argb(c)}</v></l>`, dbl = n => `<v n="Value" t="Single">${n}</v>`;
const font = (z, c) => `<l n="Value" t="ArrayList" cet="FontDescription"><o><v n="FontStyle">0</v><v n="ExplicitColor">${argb(c) | 0}</v><v n="FontName">"Arial"</v><v n="FontSize">${clamp(Math.round(num(z, 16)), 5, 200)}</v><n n="NamedColor" /></o></l>`;
/* what happens when the element is used: [event, kind, data] */
const snippet = s => ['STSnippetInputAction', `<v n="STSnippet">"${xe(s)}"</v>`], numpad = (v, a, b) => ['InputBoxInputAction', `<v n="InputBoxVariable">"${xe(v)}"</v><v n="InputType">"Default"</v><v n="InputBoxMin">"${a}"</v><v n="InputBoxMax">"${b}"</v><v n="InputBoxDialogTitle">""</v><v n="Password">false</v><v n="UseTextOutputVariable">false</v><v n="TextOutputVariableInitialized">true</v><v n="OtherVarConversion">""</v><v n="Format">""</v><v n="DialogPosition" t="DialogPositionSetting">UseGlobalSetting</v><v n="DialogXPos">""</v><v n="DialogYPos">""</v>`];
const ticks = e => { const a = num(e.s0, 0), b = num(e.s1, 100), m = Math.abs(num(e.sm, 0)), n = m ? Math.abs(b - a) / m : 1, f = Math.max(1, Math.ceil(n / 6)), o = []; for (let i = 0; i * f <= n + 1e-9; i++) o.push(+(a + Math.sign(b - a) * i * f * (m || Math.abs(b - a))).toFixed(6)); return o; };

class Maker {
  constructor(P, helper) { this.P = P; this.out = []; this.texts = new Map(); this.id = 0; this.beads = []; this.trends = []; this.H = helper; this.notes = new Set(); }
  text(s) { if (!s) return null; if (!this.texts.has(s)) this.texts.set(s, 100 + this.texts.size); return this.texts.get(s); }
  /* one element from a template; set: { name or number of a property: XML of the value } */
  put(kind, set, acts = {}, name) {
    const t = D.els[kind], M = new Map(t.m); if (set.text !== undefined) { const s = String(set.text).replace(/\n/g, '\\n'); set.text = str(s); const k = this.text(s); if (k) set.tid = str(k); else M.delete(ID.tid); }
    for (const v of [ID.cvar, ID.bcvar, ID.tvar, ID.v, ID.sv, ID.bv]) if (M.has(v)) M.set(v, str('')); for (const v of [ID.inv, ID.dis, ID.mx, ID.my]) M.delete(v);
    for (const [k, v] of Object.entries(set)) if (v !== null && v !== undefined) M.set(ID[k] ?? +k, v); if (M.has(ID.cx)) { const g = k => +/>(-?\d+)</.exec(M.get(ID[k]))[1]; M.set(ID.cx, int(g('x') + g('w') / 2)); M.set(ID.cy, int(g('y') + g('h') / 2)); }
    const n = ++this.id, A = Object.entries(acts);   // all actions of one element are of the same kind
    const act = !A.length ? '<d n="VisualElementInputActions" t="Hashtable" />' : `<d n="VisualElementInputActions" t="Hashtable" ckt="String" cvt="${A[0][1][0]}[]">${A.map(([ev, [k, x]]) => `<v>${ev}</v><a cet="${k}"><o>${x}</o></a>`).join('')}</d>`;
    this.out.push(`<o><a n="ConfiguredComplexInputs" et="ComplexInput" /><l n="Elements" t="ArrayList" /><n n="VisualElementDescription" /><o n="VisualElemMemberList" t="VisualElemMemberList"><l n="VisualElemMemberList" t="VisualElemMemberCollection" cet="VisualElemMember">${[...M].map(([i, v]) => `<o><v n="Id">${i}L</v>${v}</o>`).join('')}</l></o><v n="VisualElementName">"${name || t.n}"</v><v n="VisualElementTypeName">"${t.t}"</v><v n="VisualElementIsRectangle">true</v><v n="VisualElementIdentifier">"GenElemInst_${n}"</v><n n="VisualElementOfflinePaintCommands" /><n n="VisualElementFrameInformation" />${act}<v n="VisualElementIdentification">{${guid()}}</v><v n="VisualElementOwningObjectGuid">{@OWN@}</v><a n="LMGuids" et="Guid" /><d n="SubElements" t="Hashtable" /><v n="VisualElementId">${n}</v><l n="UserManagementAccessRights" t="ArrayList" /></o>`);
  }
  box(x, y, w, h) { return { x: int(x), y: int(y), w: int(Math.max(1, w)), h: int(Math.max(1, h)) }; }
  state(e) { const o = {}; if (e.inv) o.inv = str(e.inv); if (e.dis) o.dis = str(e.dis); if (e.mx) o.mx = str(e.mx); if (e.my) o.my = str(e.my); return o; }
  acts(e) {
    const a = {}, set = (v, x) => snippet(`${v} := ${x ? 'TRUE' : 'FALSE'};`), ok = v => v && !/^NOT\s/i.test(v);
    if (ok(e.key)) { a.OnMouseDown = set(e.key, !e.kf); a.OnMouseUp = set(e.key, e.kf); a.OnMouseLeave = set(e.key, e.kf); } if (ok(e.tog)) a.OnMouseClick = snippet(`${e.tog} := NOT ${e.tog};`); if (ok(e.wr)) { if (ok(e.key) || ok(e.tog)) this.notes.add('wr'); else a.OnMouseClick = numpad(e.wr, e.min ?? '', e.max ?? ''); }
    return a;
  }
  look(e) { return { fill: color(e.fill), frame: color(e.frame), afill: color(e.afill), aframe: color(e.aframe), cvar: str(e.cvar || '') }; }
  words(e) { return { text: e.text || '', tvar: str(e.tvar || ''), align: str({ Left: 'LEFT', Center: 'HCENTER', Right: 'RIGHT' }[e.align] || 'HCENTER'), font: font(e.size, e.color) }; }
  plain(x, y, w, h, c, more = {}) { this.put('Simple', { ...this.box(x, y, w, h), fill: color(c), frame: color(c), shape: str('VISU_ST_RECTANGLE'), text: '', ...more }); }
  note(x, y, w, h, s, more = {}) { this.put('Label', { ...this.box(x, y, w, h), text: s, align: str(more.align || 'HCENTER'), font: font(more.size || 12, more.color || '#1C2528') }); }
  /* A chain of round dots from which a turning part is made: dots move with the variables of the helper program. */
  chain(e, L, pivot) {
    const [px, py] = pivot, n0 = this.beads.length; for (const [x, y, d] of L) { this.beads.push([x - px, y - py]); const k = this.beads.length; this.put('Simple', { ...this.box(px - d / 2, py - d / 2, d, d), fill: color(e.t === 'line' ? e.frame : e.fill), frame: color(e.t === 'line' ? e.frame : e.fill), afill: color(e.t === 'line' ? e.aframe : e.afill), aframe: color(e.t === 'line' ? e.aframe : e.afill), cvar: str(e.cvar || ''), shape: str('VISU_ST_CIRCLE'), text: '', mx: str(`${this.H.gvl}.aX[${k}]`), my: str(`${this.H.gvl}.aY[${k}]`), ...(e.inv ? { inv: str(e.inv) } : {}) }, {}, 'Turning part'); }
    this.H.groups.push({ a: n0 + 1, b: this.beads.length, v: e.ir, mx: e.mx, my: e.my });
  }
  dots(e) {   // the dots that fill the shape of the element, in the coordinates of the page
    const o = []; if (e.t === 'line') { const len = Math.hypot(e.w, e.h) || 1, d = Math.max(2, num(e.lw, 4)), n = Math.max(1, Math.ceil(len / (d * .3))); for (let i = 0; i <= n; i++) o.push([e.x + e.w * i / n, e.y + e.h * i / n, d]); return o; }
    const H = e.w >= e.h, a = H ? e.w : e.h, d = H ? e.h : e.w, cx = e.x + e.w / 2, cy = e.y + e.h / 2, at = (t, q) => o.push(H ? [cx + t, cy, q] : [cx, cy + t, q]); if (a - d < 3) { at(0, d); return o; }
    if (e.t === 'ell') { const n = Math.ceil(a / (d * .14)); for (let i = 1; i < n; i++) { const u = 2 * i / n - 1, q = d * Math.sqrt(1 - u * u); const t = u * (a / 2 - q / 2 * .4); at(t, q); } return o; }
    const n = Math.ceil((a - d) / (d * .25)); for (let i = 0; i <= n; i++) at(-(a - d) / 2 + (a - d) * i / n, d); return o;
  }
  add(e) {
    const b = this.box(e.x, e.y, e.w, e.h), st = this.state(e), img = k => str(`Element-${k}-${e.img || 'Green'}`); if (e.ir && ['rect', 'round', 'ell', 'line', 'text', 'button'].includes(e.t)) { this.chain(e, this.dots(e), [e.x + num(e.px, e.w / 2), e.y + num(e.py, e.h / 2)]); return; }
    switch (e.t) {
      case 'rect': case 'round': case 'ell': this.put('Simple', { ...b, ...this.look(e), ...this.words(e), shape: str({ rect: 'VISU_ST_RECTANGLE', round: 'VISU_ST_ROUNDRECT', ell: 'VISU_ST_CIRCLE' }[e.t]), lw: '<v n="Value">2U</v>', ...st }, this.acts(e), { rect: 'Rectangle', round: 'Rounded Rectangle', ell: 'Ellipse' }[e.t]); break;
      case 'line': { const z = Math.max(1, num(e.lw, 4)), c = { ...this.look({ ...e, fill: e.frame, afill: e.aframe }), shape: str('VISU_ST_RECTANGLE'), text: '', ...st }; if (!e.h) this.put('Simple', { ...this.box(Math.min(e.x, e.x + e.w), e.y - z / 2, Math.abs(e.w), z), ...c }, {}, 'Line'); else if (!e.w) this.put('Simple', { ...this.box(e.x - z / 2, Math.min(e.y, e.y + e.h), z, Math.abs(e.h)), ...c }, {}, 'Line'); else for (const [x, y, d] of this.dots(e)) this.put('Simple', { ...this.box(x - d / 2, y - d / 2, d, d), ...c, shape: str('VISU_ST_CIRCLE') }, {}, 'Line'); break; }
      case 'label': if (e.tvar || e.mx || e.my || /%/.test(e.text || '')) this.put('Simple', { ...b, ...this.words(e), nofill: str('BS_HOLLOW'), noframe: str('PS_HOLLOW'), ...st }, {}, 'Text'); else this.put('Label', { ...b, text: e.text || '', align: this.words(e).align, font: font(e.size, e.color), ...(e.inv ? { inv: str(e.inv) } : {}) }); break;
      case 'text': this.put('Textfield', { ...b, ...this.look(e), ...this.words(e), border: str('DEEPENED'), ...st }, this.acts(e)); break;
      case 'button': { const w = this.words(e); this.put('Button', { ...b, text: w.text, ...(e.tvar ? { tvar: w.tvar } : {}), align: w.align, font: w.font, bfill: color(e.fill), bafill: color(e.afill), bcvar: str(e.cvar || ''), ...st }, this.acts(e)); break; }
      case 'check': this.put('Checkbox', { ...b, text: e.text || '', v: str(e.v), ...st }); break;
      case 'slider': this.put('Slider', { ...b, sv: str(e.v), s0: dbl(num(e.s0, 0)), s1: dbl(num(e.s1, 100)), main: dbl(num(e.sm, 20)), sub: dbl(num(e.sm, 20) / 2), dir: str(e.h > e.w ? 'VERTICAL' : 'HORIZONTAL'), ...st }); break;
      case 'lamp': this.put('Lamp', { ...b, v: str(e.v), img: img('Lamp-Lamp1'), ...st }); break;
      case 'dip': this.put('DipSwitch', { ...b, v: str(e.v), img: img('Switch-DipSwitch'), ...st }); break; case 'power': this.put('PowerSwitch', { ...b, v: str(e.v), img: img('Switch-PowerSwitch'), ...st }); break; case 'rock': this.put('RockerSwitch', { ...b, v: str(e.v), img: img('Switch-RockerSwitch'), ...st }); break;
      case 'push': case 'led': this.put(e.t === 'led' ? 'PushSwitchLed' : 'PushSwitch', { ...b, v: str(e.v), img: img(e.t === 'led' ? 'Switch-PushSwitchLed' : 'Switch-PushSwitch'), beh: str((e.beh || 'K')[0] === 'S' ? 'TOGGLE' : 'TAP'), kf: bool(e.kf), ...st }); break;
      case 'bar': this.put('BarDisplayImage', { ...b, bv: str(e.v), s0: dbl(num(e.s0, 0)), s1: dbl(num(e.s1, 100)), main: dbl(num(e.sm, 20)), sub: dbl(num(e.sm, 20) / 2), dir: str(e.h > e.w ? 'VERTICAL' : 'HORIZONTAL'), bar: color(e.bar), ...st }); if (num(e.a0, null) !== null && e.a0 !== '') this.notes.add('area'); break;
      case 'meter': { this.put('Meter360', { ...b, bv: str(e.v), s0: dbl(num(e.s0, 0)), s1: dbl(num(e.s1, 100)), main: dbl(num(e.sm, 20)), sub: dbl(num(e.sm, 20) / 2), ...st }); const R = Math.min(e.w, e.h) / 2, z = clamp(R * .2, 9, 23); this.put('Simple', { ...this.box(e.x + e.w / 2 - R * .6, e.y + e.h / 2 + R * .72 - z * .8, R * 1.2, z * 1.6), text: `%.1f ${(e.unit || '').replace(/%/g, '%%')}`.trim(), tvar: str(e.v), align: str('HCENTER'), font: font(z, '#1C2528'), nofill: str('BS_HOLLOW'), noframe: str('PS_HOLLOW'), ...(e.inv ? { inv: str(e.inv) } : {}) }, {}, 'Value'); if (e.a0 !== '' && num(e.a0, null) !== null) this.notes.add('area'); break; }
      case 'trend': {   // drawn with 60 dots; the helper program keeps the last values
        const N = 60, x0 = e.x + 40, W = e.w - 48, H = e.h - 16, k = this.trends.length + 1, s0 = num(e.s0, 0), s1 = num(e.s1, 100), i = e.inv ? { inv: str(e.inv) } : {}; this.plain(e.x, e.y, e.w, e.h, '#FBFDFD', { frame: color('#3A4A50'), ...i }); for (const t of ticks(e)) { const y = e.y + 8 + H * (1 - (t - s0) / (s1 - s0 || 1)); this.plain(x0, y, W, 1, '#C9D3D5', i); this.note(e.x + 2, y - 8, 35, 16, String(t), { size: 11, align: 'RIGHT' }); }
        for (let n = 1; n <= N; n++) this.put('Simple', { ...this.box(x0 + W * (1 - (n - 1) / (N - 1)) - 2, e.y + 8 + H - 2, 4, 4), fill: color(e.col), frame: color(e.col), shape: str('VISU_ST_CIRCLE'), text: '', my: str(`${this.H.gvl}.aTrend${k}[${n}]`), ...i }, {}, 'Trend'); this.trends.push({ v: e.v, s0, s1, H: Math.round(H), N, sec: Math.max(1, num(e.sec, 20)) }); break; }
    }
  }
  run() { const P = this.P; this.plain(0, 0, P.w, P.h, P.bg); P.el.forEach(e => this.add(e)); return this; }
}
/* the types that a file uses, at its end */
const TV = '3.5.10.31';
function typeList(x) { const u = new Set(); for (const m of x.matchAll(/ (?:t|cet|et|ckt|cvt)="([^"]+)"/g)) { u.add(m[1]); if (m[1].endsWith('[]')) u.add(m[1].slice(0, -2)); } for (const [n, v] of [['String', />"|<v>[A-Za-z]/], ['Boolean', />(true|false)</i], ['Int32', />-?\d+</], ['Int64', />\d+L</], ['UInt32', />\d+U</], ['Guid', />\{?[0-9a-f]{8}-/], ['Double', />-?\d+\.\d+</], ['UInt64', />\d+UL</]]) if (v.test(x)) u.add(n);
  const T = { String: 'System.String', Boolean: 'System.Boolean', Int32: 'System.Int32', Int64: 'System.Int64', UInt32: 'System.UInt32', UInt64: 'System.UInt64', Guid: 'System.Guid', Double: 'System.Double', ...D.types }; return `<TypeList>${[...u].sort((a, b) => a < b ? -1 : 1).map(n => { const t = n.endsWith('[]') ? `_3S.CoDeSys.VisualElem.${n}, VisualElem.plugin, Version=${TV}, Culture=neutral, PublicKeyToken=null` : T[n]; if (!t) throw Error('type ' + n); return `<Type n="${n}">${t}</Type>`; }).join('')}</TypeList>`; }
/* spreads the XML over lines, like TwinCAT writes it */
function pretty(x) { let d = 0; const o = []; for (const t of x.match(/<[^>]+>[^<]*(?=<)|<[^>]+>$/g)) { const close = t[1] === '/', leaf = !close && !/\/>$/.test(t) && t.indexOf('>') < t.length - 1; if (close) d--; if (close && o.length && o[o.length - 1].open) { o[o.length - 1].s += t; o[o.length - 1].open = false; d++; d--; continue; } o.push({ s: ' '.repeat(Math.max(0, d) * 2) + t, open: leaf || (!close && !/\/>$/.test(t) && /^<v[ >]/.test(t)) }); if (!close && !/\/>$/.test(t)) d++; } return o.map(l => l.s).join('\r\n'); }
const wrap = x => HDR + pretty(`<TcPlcObject Version="1.1.0.1" ProductVersion="3.1.4024.12">${x}</TcPlcObject>`) + '\r\n';
const fill = (s, own) => { const g = {}; return s.replace(/@OWN@/g, own).replace(/#(\d+)#/g, (_, n) => g[n] || (g[n] = guid())); };
const archive = d => `<XmlArchive><Data>${d}</Data>${typeList(d)}</XmlArchive>`;

/* Makes the files of the PLC HMI. helper: free names { gvl, prg }. Gives { files, gvl, prg, notes } */
function plcHmi(P, name, names) {
  const H = { ...names, groups: [] }, m = new Maker(P, H).run(), own = guid(), files = [];
  const vis = fill(D.vis[0], own) + '<l n="VisualElementList" t="VisualElemCollection" cet="GenericVisualElem">' + m.out.join('').replace(/@OWN@/g, own) + '</l>' + fill(D.vis[1], own).replace('@LAST@', m.id + 1); files.push({ name: `VISUs/${name}.TcVIS`, text: wrap(`<Visu Name="${name}" Id="{${own}}">${archive(vis)}</Visu>`), dep: 'Visualization Manager.TcVMO' });
  const o2 = guid(), vm = fill(D.vmo, o2).replace('@START@', name).replace('@KEYS@', D.keys.split(' ').map(k => { const [c, n] = k.split(':'); return `<o><v n="FromBase">true</v><v n="KeyCode">${c}</v><v n="CanonicalName">"${n}"</v></o>`; }).join('')); files.push({ name: 'Visualization Manager.TcVMO', text: wrap(`<VisuManager Name="Visualization Manager" Id="{${o2}}">${archive(vm)}</VisuManager>`) });
  const gt = `<o xml:space="preserve" t="GlobalTextListObject"><l n="TextList" t="ArrayList" cet="TextListRow">${[...m.texts].map(([s, i]) => `<o><v n="TextID">"${i}"</v><v n="TextDefault">"${xe(s)}"</v><l n="LanguageTexts" t="ArrayList" /></o>`).join('')}</l><l n="Languages" t="ArrayList" /><v n="GuidInit">{${guid()}}</v><v n="GuidReInit">{${guid()}}</v><v n="GuidExitX">{${guid()}}</v></o>`; files.push({ name: 'GlobalTextList.TcGTLO', text: wrap(`<GlobalTextList Name="GlobalTextList" Id="{${guid()}}">${archive(gt)}</GlobalTextList>`) });
  return { files, ...helper(m, H), notes: [...m.notes], count: m.id };
}
/* The helper program: turns the turning parts and keeps the values of the trends. */
function helper(m, H) {
  if (!m.beads.length && !m.trends.length) return { gvl: null, prg: null }; const n = m.beads.length, r = v => { const s = (+v.toFixed(2)).toString(); return /\./.test(s) ? s : s + '.0'; }, rows = L => { const o = []; for (let i = 0; i < L.length; i += 10) o.push('        ' + L.slice(i, i + 10).join(', ')); return o.join(',\n'); };
  const gvl = `{attribute 'qualified_only'}\n// Positions for the visualization, calculated in ${H.prg}\nVAR_GLOBAL\n${n ? `    aX : ARRAY[1..${n}] OF INT;    // turning parts: movement to the right\n    aY : ARRAY[1..${n}] OF INT;    // turning parts: movement down\n` : ''}${m.trends.map((t, i) => `    aTrend${i + 1} : ARRAY[1..${t.N}] OF INT;    // trend of ${t.v}, newest value first\n`).join('')}END_VAR`;
  const decl = `// Moves the turning parts and the trends of the visualization\nPROGRAM ${H.prg}\nVAR\n    i : INT;\n${n ? `    fAngle : LREAL;\n    fSin : LREAL;\n    fCos : LREAL;\n    nMoveX : INT;\n    nMoveY : INT;\n` : ''}${m.trends.length ? `    fValue : LREAL;\n${m.trends.map((_, k) => `    nWait${k + 1} : INT;\n`).join('')}` : ''}${n ? `    aDX : ARRAY[1..${n}] OF LREAL := [\n${rows(m.beads.map(b => r(b[0])))}];    // distance from the pivot\n    aDY : ARRAY[1..${n}] OF LREAL := [\n${rows(m.beads.map(b => r(b[1])))}];\n` : ''}END_VAR`;
  const L = []; H.groups.forEach(g => { L.push(`// Turning part ${g.a} to ${g.b}`, `fAngle := ${g.v};`, 'fSin := SIN(fAngle * 0.0174532925199433);', 'fCos := COS(fAngle * 0.0174532925199433);', `nMoveX := ${g.mx || '0'};`, `nMoveY := ${g.my || '0'};`, `FOR i := ${g.a} TO ${g.b} DO`, `    ${H.gvl}.aX[i] := nMoveX + LREAL_TO_INT(aDX[i] * fCos - aDY[i] * fSin);`, `    ${H.gvl}.aY[i] := nMoveY + LREAL_TO_INT(aDX[i] * fSin + aDY[i] * fCos);`, 'END_FOR', ''); });
  m.trends.forEach((t, k) => { const w = `nWait${k + 1}`, a = `${H.gvl}.aTrend${k + 1}`, every = Math.max(1, Math.round(t.sec * 100 / (t.N - 1))); L.push(`// Trend of ${t.v}: ${t.sec} s, one value every ${every} cycles of 10 ms`, `${w} := ${w} + 1;`, `IF ${w} >= ${every} THEN`, `    ${w} := 0;`, `    FOR i := ${t.N} TO 2 BY -1 DO`, `        ${a}[i] := ${a}[i - 1];`, '    END_FOR', `    fValue := ${t.v};`, `    fValue := LIMIT(0.0, (fValue - ${r(t.s0)}) / ${r(t.s1 - t.s0 || 1)}, 1.0);`, `    ${a}[1] := LREAL_TO_INT(-${r(t.H)} * fValue);`, 'END_IF', ''); });
  return { gvl, prg: { decl, impl: L.join('\n').trim() } };
}

/* ---------- TwinCAT HMI (TE2000) ---------- */
const pathsOf = P => { const s = new Set(); for (const e of P.el) for (const k of ['v', 'tvar', 'cvar', 'inv', 'dis', 'tog', 'wr', 'key', 'mx', 'my', 'ir']) if (e[k]) s.add(e[k].replace(/^NOT\s+/i, '').trim()); return [...s]; };
/* The attribute that lets TwinCAT HMI map a variable by itself, for the variables of the page */
function mapped(decl, P) {
  const me = S.nameOf(decl).toLowerCase(), V = new Set(pathsOf(P).map(p => p.toLowerCase().split(/[.[]/)).filter(p => p[0] === me).map(p => p[1])), o = []; let last = false;
  for (const l of decl.split('\n')) { const m = /^(\s*)(\w+(?:\s*,\s*\w+)*)\s*(?:AT\s*%\S+\s*)?:(?!=)/i.exec(l), hit = m && !/^\s*(PROGRAM|METHOD|PROPERTY)\b/i.test(l) && m[2].toLowerCase().split(/\s*,\s*/).some(n => V.has(n)); if (hit && !last) o.push(`${m[1]}{attribute 'TcHmiSymbol.AddSymbol'}`); o.push(l); last = /TcHmiSymbol\.AddSymbol'/i.test(l); }
  return o.join('\n');
}
const CSS = '.sthmi{position:absolute;inset:0;overflow:hidden;font-family:Arial,sans-serif;touch-action:none}.sthmi *{box-sizing:border-box}.sthmi .vt,.sthmi .vb,.sthmi .vq,.sthmi .vstat{display:none}.sthmi .vc,.sthmi .vp{position:absolute;inset:0}.sthmi .vp{display:flex;align-items:center;justify-content:center}.sthmi .vp svg{flex:none;outline:0;touch-action:none;user-select:none;-webkit-user-select:none}.sthmi .vpad{position:absolute;inset:0;z-index:8;background:rgba(0,0,0,.35);display:grid;place-items:center}.sthmi .vpad>div{width:270px;background:#e3e9ea;color:#1c2528;border-radius:10px;padding:14px}.sthmi .vpad b{display:block;font-size:15px;overflow-wrap:anywhere}.sthmi .vpad input{width:100%;height:46px;margin:8px 0;font-size:24px;text-align:right;padding:0 10px;border:2px solid #5e6f75;border-radius:6px}.sthmi .vpad .bad{border-color:#c62f1b;background:#ffe3de}.sthmi .nk,.sthmi .no{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:7px}.sthmi .vpad button{min-height:48px;border-radius:7px;font-size:19px;background:#fff;color:#1c2528;border:1px solid #5e6f75}.sthmi .vpad .ok{background:#0a6670;color:#fff}.sthmi .er{position:absolute;left:0;right:0;bottom:0;background:#ffe3de;color:#6b1c10;padding:8px 12px;font-size:14px}';
/* This runs in the browser of TwinCAT HMI, together with visu.js. */
function runtime(C, TcHmi, STVisu) {
  const roots = {}, name = s => '%s%' + s + '%/s%', low = s => s.toLowerCase(), cut = p => p.match(/\w+|\[[^\]]*\]/g), ROOT = 'PLC1.'; let pre = [ROOT, 'ADS.' + ROOT];
  const type = p => C.types[low(p)] || '', kind = (t, v) => typeof v === 'boolean' ? 0 : /^L?REAL$/i.test(t) ? 2 : typeof v === 'string' ? 4 : 1;
  /* The first part of a path (program and variable) is the mapped symbol, the rest is inside its value. */
  const split = p => { const w = cut(p); return { root: w[0] + '.' + w[1], rest: w.slice(2) }; };
  function watch(root) {
    if (roots[root]) return; const o = roots[root] = { v: undefined, ex: null, err: '', sy: [] };
    for (const q of pre) { const ex = q + root, s = new TcHmi.Symbol(name(ex)); o.sy.push(s); o.sy.push({ destroy: s.watch(d => { if (d.error !== TcHmi.Errors.NONE) { if (!o.ex) o.err = 1; return; } if (d.value === undefined || d.value === null || (o.ex && o.ex !== ex)) return; o.ex = ex; o.v = d.value; o.err = ''; }) }); }
  }
  const key = (v, k) => { if (v === null || typeof v !== 'object') return undefined; if (k in v) return k; const l = low(k); return Object.keys(v).find(x => low(x) === l); }, index = (root, w) => +w.slice(1, -1) - (C.first[low(root)] ?? 1);
  const get = p => { const { root, rest } = split(p), o = roots[root]; if (!o || !o.ex) return undefined; let v = o.v; for (const w of rest) { if (v === undefined || v === null) return undefined; v = w[0] === '[' ? v[index(root, w)] : v[key(v, w)]; } return v; };
  const read = p => { const v = get(p); if (v === undefined || v === null || typeof v === 'object') return null; const t = type(p), k = kind(t, v); return { v: k === 0 ? +v : v, s: k === 0 ? (v ? 'TRUE' : 'FALSE') : String(v), k }; };
  function write(p, x) {
    const { root, rest } = split(p), o = roots[root], q = read(p); if (!o || !o.ex || !q) return; const val = q.k === 0 ? !!Number(x) : q.k === 4 ? String(x) : Number(x), done = d => { if (d.error !== TcHmi.Errors.NONE) console.error('HMI: write ' + p, d.error); };
    if (!rest.length) { o.v = val; TcHmi.Symbol.writeEx(name(o.ex), val, done); return; }
    const i = rest.findIndex(w => w[0] === '['); let v = o.v; const names = []; for (const w of rest.slice(0, -1)) { const k = w[0] === '[' ? index(root, w) : key(v, w); names.push(k); v = v[k]; } const l = rest[rest.length - 1], k = l[0] === '[' ? index(root, l) : key(v, l); v[k] = val; names.push(k);
    if (i < 0) TcHmi.Symbol.writeEx(name(o.ex + '::' + names.join('::')), val, done); else { let c = o.v; for (const n of names.slice(0, i)) c = c[n]; TcHmi.Symbol.writeEx(name(o.ex + (i ? '::' + names.slice(0, i).join('::') : '')), JSON.parse(JSON.stringify(c)), done); }   // an array is written as a whole
  }
  let V = null, box = null, t0 = 0, er = null;
  function start(el) {
    if (!document.getElementById('sthmi-css')) { const s = document.createElement('style'); s.id = 'sthmi-css'; s.textContent = C.css; document.head.append(s); } box = el; el.className = 'sthmi'; el.innerHTML = '<div class="vw"></div><div class="er" hidden></div>'; er = el.querySelector('.er'); C.paths.forEach(p => watch(split(p).root)); t0 = performance.now();
    V = new STVisu.Editor(el.querySelector('.vw'), { lang: C.lang, vars: () => [], save() {}, read, write, time: () => (performance.now() - t0) / 1000, message() {} }); V.load(C.page); V.go(true); V.fit = function () { const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return; const z = Math.min(W / this.P.w, H / this.P.h); this.svg.style.width = this.P.w * z + 'px'; this.svg.style.height = this.P.h * z + 'px'; }; V.fit(); const loop = () => { if (!V || box !== el) return; if (!el.isConnected) { stop(); return; } V.fit(); V.tick(); const bad = performance.now() - t0 > 4000 ? [...new Set(C.paths.map(p => split(p).root))].filter(r => !roots[r].ex) : []; er.hidden = !bad.length; if (bad.length) er.textContent = C.miss + ' ' + bad.map(r => ROOT + r).join(', '); setTimeout(() => requestAnimationFrame(loop), 40); }; loop();
  }
  function stop() { for (const r in roots) { roots[r].sy.forEach(s => { try { s.destroy(); } catch (e) { /* already gone */ } }); delete roots[r]; } V = null; box = null; }
  setInterval(() => { const el = document.getElementById(C.id); if (el && el !== box) { if (V) stop(); start(el); } }, 300);
}
/* visuSrc: the text of visu.js. types: { path: type }, first: { root: first index of an array } */
function twinHmi(P, name, { visuSrc, types, first, lang }) {
  const id = `STHmi_${name}`, C = { id: id + '_Page', page: P, paths: pathsOf(P), types, first, lang, css: CSS, miss: lang === 'hi' ? 'Ye symbols map nahi hue hain:' : 'These symbols are not mapped yet:' };
  const content = `<div id="${id}" data-tchmi-type="TcHmi.Controls.System.TcHmiContent" data-tchmi-top="0" data-tchmi-left="0" data-tchmi-width="100" data-tchmi-width-unit="%" data-tchmi-height="100" data-tchmi-height-unit="%" data-tchmi-creator-viewport-width="${P.w}" data-tchmi-creator-viewport-height="${P.h}">\r\n  <div id="${id}_Host" data-tchmi-type="TcHmi.Controls.System.TcHmiHtmlHost" data-tchmi-top="0" data-tchmi-left="0" data-tchmi-width="100" data-tchmi-width-unit="%" data-tchmi-height="100" data-tchmi-height-unit="%">\r\n    <div id="${C.id}" style="position:absolute;top:0;left:0;right:0;bottom:0"></div>\r\n  </div>\r\n</div>\r\n`;
  const js = `// Page "${name}" for TwinCAT HMI (TE2000). Made with the digital book "Structured Text for TwinCAT 3", MIT License.\n// It draws the page ${name}.content and connects it to the variables of the PLC.\n(function (/** @type {globalThis.TcHmi} */ TcHmi) {\n'use strict';\nconst STVisu = (function () { const window = {};\n${visuSrc.replace(/^\ufeff/, '')}\nreturn window.STVisu; })();\n(${runtime.toString()})(${JSON.stringify(C)}, TcHmi, STVisu);\n})(TcHmi);\n`;
  return [{ name: `${name}.content`, text: content }, { name: `${name}.js`, text: js }];
}
return { load, plcHmi, twinHmi, mapped, pathsOf, guid, data: () => D };
})();
