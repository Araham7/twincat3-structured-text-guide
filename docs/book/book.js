/* Digital book reader. Reads the chapter files in ../english-docs and ../hinglish-docs directly,
   so editing a .md file updates the book. Code licensed under MIT (see LICENSE-CODE). */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const REPO = 'https://github.com/Araham7/twincat3-structured-text-guide';
const DIR = { en: 'english-docs/', hi: 'hinglish-docs/' };
const store = {
  get(k, d) { try { const v = localStorage.getItem('stbook.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('stbook.' + k, JSON.stringify(v)); } catch { /* private mode */ } }
};
const UI = {
  en: { themes: 'Themes', light: 'Light', dark: 'Dark', bg: 'Background behind the book', text: 'Text', topics: 'Topics', findS: 'Find', markS: 'Bookmark', hint: 'Tap the middle of the page to show the menu',
    find: 'Find in the book', ph: 'Word, keyword or sentence', word: 'Whole word', kase: 'Match case', menu: 'Contents and find', contents: 'Contents', bm: 'Bookmarks', mark: 'Bookmark this page', marked: 'Bookmark added', unmarked: 'Bookmark removed',
    set: 'Reading settings', full: 'Full screen', prev: 'Previous', next: 'Next', size: 'Text size', flip: 'Page turn effect', sound: 'Page turn sound', keys: 'Keys: left and right arrows turn the page, Ctrl+F finds text.',
    none: q => `Nothing found for “${q}”. Check the spelling, or turn off “Whole word”.`, of: (a, b) => `${a} of ${b}`, places: n => `${n} ${n === 1 ? 'place' : 'places'}`, more: n => `Showing the first ${n}. Type more letters to narrow it down.`,
    open: 'Open the book', cont: 'Continue reading', other: 'Hinglish me padho', chapter: 'Chapter', copy: 'Copy', copied: 'Copied', sol: 'Show solution', run: 'Run', machine: 'Open the machine', hmi: 'Build it yourself', hopen: 'Open the page', done: 'Done', doneOf: n => `${n} of 100 exercises done`, from: n => `Continue with exercise ${n}`, all: 'All 100 done. Congratulations!', tryit: 'Write it yourself', play: 'Open the code runner', blank: 'Code runner', hide: 'Hide solution', loading: 'Opening the book…', page: 'Page', close: 'Close', slider: 'Go to page',
    fail: 'This chapter could not be loaded. Check your internet connection and reload the page.',
    sub: 'From basics to advanced, for people who already know C', small: 'Unofficial guide, not affiliated with Beckhoff. The code has not been fully tested on real hardware.',
    end: `<p>You have reached the last page. The best next step is to open TwinCAT and build something.</p><p>Found a mistake? <a href="${REPO}/issues" target="_blank" rel="noopener">Report it on GitHub</a>.</p><p><a href="en/">Read the chapters as plain web pages</a></p>`, lic: 'Text: CC BY 4.0. Code: MIT. TwinCAT and Beckhoff are trademarks of Beckhoff Automation GmbH.', again: 'Back to the contents',
    quiz: n => `Start the quiz: ${n} questions`, qbest: (a, b) => `Your best result: ${a} of ${b}`, inst: 'Install as an app', instd: 'The app is installed. You find it on your home screen.', insth: 'Put the book on your home screen', instw: 'It then opens like an app, over the whole screen, and also works without internet.', instb: 'Install now' },
  hi: { themes: 'Themes', light: 'Light', dark: 'Dark', bg: 'Book ke peeche ka background', text: 'Akshar', topics: 'Topics', findS: 'Dhundho', markS: 'Bookmark', hint: 'Menu ke liye page ke beech me tap karo',
    find: 'Book me dhundho', ph: 'Word, keyword ya sentence', word: 'Poora word', kase: 'Capital/small same ho', menu: 'Topics aur find', contents: 'Topics', bm: 'Bookmarks', mark: 'Is page par bookmark lagao', marked: 'Bookmark lag gaya', unmarked: 'Bookmark hat gaya',
    set: 'Padhne ki settings', full: 'Full screen', prev: 'Pichla', next: 'Agla', size: 'Akshar ka size', flip: 'Page palatne ka effect', sound: 'Page palatne ki awaaz', keys: 'Keys: left aur right arrow se page palto, Ctrl+F se dhundho.',
    none: q => `“${q}” nahi mila. Spelling dekho, ya “Poora word” hata kar dekho.`, of: (a, b) => `${b} me se ${a}`, places: n => `${n} jagah`, more: n => `Pehle ${n} dikh rahe hain. Aur letters likho to list chhoti hogi.`,
    open: 'Book kholo', cont: 'Wahin se padho', other: 'Read in English', chapter: 'Chapter', copy: 'Copy', copied: 'Copy ho gaya', sol: 'Solution dikhao', run: 'Run', machine: 'Machine kholo', hmi: 'Khud banao', hopen: 'Page kholo', done: 'Ho gaya', doneOf: n => `100 me se ${n} exercises ho gaye`, from: n => `Exercise ${n} se shuru karo`, all: 'Saare 100 ho gaye. Bahut badhiya!', tryit: 'Khud likho', play: 'Code runner kholo', blank: 'Code runner', hide: 'Solution chhupao', loading: 'Book khul rahi hai…', page: 'Page', close: 'Band karo', slider: 'Is page par jao',
    fail: 'Ye chapter load nahi hua. Internet check karke page reload karo.',
    sub: 'Basics se advanced tak, unke liye jinhe C aati hai', small: 'Unofficial guide, Beckhoff se juda nahi. Code asli hardware par poora test nahi hua hai.',
    end: `<p>Ye aakhri page hai. Ab sabse achha kaam ye hai ki TwinCAT kholo aur kuch banao.</p><p>Koi galti mili? <a href="${REPO}/issues" target="_blank" rel="noopener">GitHub par batao</a>.</p><p><a href="hi/">Chapters simple web pages me padho</a></p>`, lic: 'Text: CC BY 4.0. Code: MIT. TwinCAT aur Beckhoff, Beckhoff Automation GmbH ke trademarks hain.', again: 'Topics par wapas jao',
    quiz: n => `Quiz shuru karo: ${n} sawaal`, qbest: (a, b) => `Tumhara best: ${b} me se ${a}`, inst: 'App install karo', instd: 'App install ho gaya. Home screen par milega.', insth: 'Book ko home screen par lagao', instw: 'Phir ye app ki tarah poori screen par khulta hai, aur bina internet ke bhi chalta hai.', instb: 'Abhi install karo' }
};
let lang = store.get('lang', 'en'), T = UI[lang];
let zoom = store.get('zoom', 0), flipOn = store.get('flip', true), sound = store.get('sound', false);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const stage = $('#stage'), book = $('#book'), side = $('#side'), list = $('#list');

/* ---------- Themes ----------
   To add a theme, add a line: id: [name, dark?, cover, highlight, desk, bars, page, text, accent] */
const THEMES = {
  paper: ['White', 0, '#0E3A44', '#F4B400', '#C5CCCA', '#E3E8E6', '#FCFDFC', '#1C2528', '#0A6670'],
  sepia: ['Sepia', 0, '#4A3420', '#E8A317', '#B9AF9B', '#E6DCC6', '#F5ECD8', '#33291B', '#7A4312'],
  mango: ['Mango', 0, '#7A3300', '#FFC233', '#EBCB83', '#FBEBC4', '#FFF9E8', '#33240F', '#914300'],
  rose: ['Rose', 0, '#6E1433', '#FFB84D', '#E2BFC9', '#F6E1E7', '#FFF7F9', '#331E25', '#A81E4E'],
  mint: ['Mint', 0, '#0C4A32', '#FFC83D', '#B5D3C2', '#DCEDE3', '#F5FCF7', '#16291F', '#0E6B45'],
  sky: ['Sky', 0, '#0F3566', '#FFC83D', '#B4CBE2', '#DCE8F4', '#F6FAFF', '#16243A', '#155EA8'],
  lavender: ['Lavender', 0, '#3B2373', '#FFC83D', '#CBC0E2', '#E8E1F5', '#FBF8FF', '#271E3B', '#6440B5'],
  news: ['Newspaper', 0, '#2B2B29', '#D9A514', '#A9A9A3', '#D8D8D2', '#EDEDE7', '#1E1E1C', '#8A1C1C'],
  bold: ['High contrast', 0, '#000000', '#FFD000', '#D9D9D9', '#F0F0F0', '#FFFFFF', '#000000', '#0033A0'],
  night: ['Night', 1, '#0E3A44', '#F4B400', '#0F1416', '#192023', '#1F282B', '#D5DEDD', '#5CC2C9'],
  black: ['Black', 1, '#1B1B1B', '#F4B400', '#0B0B0B', '#141414', '#000000', '#D6D6D6', '#7CC8CE'],
  midnight: ['Midnight', 1, '#1D2F5E', '#FFC83D', '#090E1B', '#0E1526', '#141D33', '#D6DEEF', '#8AB4F8'],
  forest: ['Forest', 1, '#1E4A31', '#F2C14E', '#0B140F', '#111D16', '#17261D', '#D7E5DA', '#7DD39B'],
  ocean: ['Ocean', 1, '#0B5660', '#FFC83D', '#081A1E', '#0B2126', '#0F2A30', '#D5E8EA', '#63D2D6'],
  plum: ['Plum', 1, '#4A2560', '#FFC83D', '#140E19', '#1C1422', '#241B2D', '#E6DCEC', '#D3A0F0'],
  coffee: ['Coffee', 1, '#5A3A22', '#F2B84B', '#17110D', '#201813', '#2A211B', '#EADFD3', '#E8B27A'],
  maroon: ['Maroon', 1, '#6B1A20', '#FFC04D', '#170A0B', '#201011', '#2A1719', '#EEDADB', '#FF9C94'],
  terminal: ['Terminal', 1, '#0F3D1A', '#4DF07A', '#040704', '#081008', '#0A120B', '#9BE89B', '#4DF07A']
};
const svgBg = (w, h, x) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${x}</svg>`)}")`;
const wood = (base, line, dark, seed) => svgBg(480, 120, `<filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.006 .16' numOctaves='4' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${dark[0]}  0 0 0 0 ${dark[1]}  0 0 0 0 ${dark[2]}  1.5 0 0 0 -.38'/></filter><rect width='480' height='120' fill='${base}'/><rect width='480' height='120' filter='url(#f)'/><path d='M0 .5H480' stroke='${line}' stroke-width='2'/>`);
const BGS = {
  plain: ['Plain', ''],
  grid: ['Graph paper', 'linear-gradient(var(--desk2) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(90deg,var(--desk2) 1px,transparent 1px) 0 0/22px 22px,var(--desk)'],
  dots: ['Dots', 'radial-gradient(var(--desk2) 2px,transparent 2.5px) 0 0/20px 20px,var(--desk)'],
  wood: ['Wooden table', wood('#94623A', '#3D2413', [.16, .08, .03], 7)],
  dark: ['Dark wood', wood('#4C3123', '#170C07', [.05, .02, .01], 3)],
  blue: ['Blueprint', 'linear-gradient(#ffffff38 1px,transparent 1px) 0 0/110px 110px,linear-gradient(90deg,#ffffff38 1px,transparent 1px) 0 0/110px 110px,linear-gradient(#ffffff17 1px,transparent 1px) 0 0/22px 22px,linear-gradient(90deg,#ffffff17 1px,transparent 1px) 0 0/22px 22px,#1C4E86'],
  pcb: ['Circuit board', svgBg(160, 160, "<rect width='160' height='160' fill='#0C4B34'/><g fill='none' stroke='#2C8A62' stroke-width='3'><path d='M0 30H50L80 60V120L100 140H160M0 140H30L50 120V90M110 0V30L130 50V100M80 160V140L60 120'/></g><g fill='#0C4B34' stroke='#D9B45B' stroke-width='3'><circle cx='50' cy='87' r='5'/><circle cx='130' cy='104' r='5'/><circle cx='110' cy='78' r='5'/><circle cx='60' cy='117' r='5'/></g>")],
  carbon: ['Carbon', 'linear-gradient(45deg,#26292b 25%,transparent 25% 75%,#26292b 75%) 0 0/12px 12px,linear-gradient(45deg,#26292b 25%,transparent 25% 75%,#26292b 75%) 6px 6px/12px 12px,#15181a'],
  stars: ['Night sky', svgBg(240, 240, "<rect width='240' height='240' fill='#0A1026'/><g fill='#fff'><circle cx='20' cy='30' r='1.2'/><circle cx='90' cy='60' r='.8'/><circle cx='150' cy='20' r='1.5'/><circle cx='210' cy='90' r='1'/><circle cx='60' cy='140' r='1.4'/><circle cx='130' cy='120' r='.7'/><circle cx='180' cy='170' r='1.3'/><circle cx='30' cy='210' r='.9'/><circle cx='110' cy='200' r='1.1'/><circle cx='225' cy='220' r='.8'/><circle cx='170' cy='95' r='.6'/></g>")],
  sunset: ['Sunset', 'linear-gradient(#2B1B4D,#8A2F62 45%,#E3694A 75%,#F7B45C)']
};
let themeId = store.get('theme', null), bgId = store.get('bg', 'plain');
if (!THEMES[themeId]) themeId = matchMedia('(prefers-color-scheme:dark)').matches ? 'night' : 'paper';
if (!BGS[bgId]) bgId = 'plain';
/* The icons of the project tree are loaded and unpacked together with the theme, so they are there at once when the code runner opens.
   Keep one set below 512 KB unpacked (33 icons of 60 x 60): Chrome draws larger pictures later than the rest of the page. */
let pics = null;
function loadPics() {
  let e = $('#pics'); if (!e) { e = document.createElement('i'); e.id = 'pics'; e.className = 'si'; e.setAttribute('aria-hidden', 'true'); document.body.append(e); }
  let e2 = $('#pics2'); if (!e2) { e2 = document.createElement('i'); e2.id = 'pics2'; e2.className = 'si q'; e2.setAttribute('aria-hidden', 'true'); document.body.append(e2); }
  const u = getComputedStyle(e).backgroundImage.match(/url\("?([^")]+)/)?.[1]; if (!u || pics?.src === u) return; const im = pics = new Image(), i2 = pics.io = new Image(); im.src = u; i2.src = u.replace(/\.webp.*/, '-io.webp') + (getComputedStyle(e2).backgroundImage.match(/\?v=\w+/) || [''])[0];
  const job = window.__pics = Promise.all([im.decode(), i2.decode()]).catch(() => {}).then(() => { if (window.__pics === job) window.__pics = null; });
}
function theme(t, b = bgId) {
  themeId = t; bgId = b; const d = document.documentElement, v = THEMES[t];
  ['cover', 'signal', 'desk', 'chrome', 'paper', 'ink', 'accent'].forEach((k, i) => d.style.setProperty('--' + k, v[i + 2]));
  d.toggleAttribute('data-dark', !!v[1]); d.dataset.theme = t;
  if (BGS[b][1]) d.style.setProperty('--deskbg', BGS[b][1]); else d.style.removeProperty('--deskbg');
  document.querySelector('meta[name=theme-color]').content = v[2]; loadPics();
}

/* ---------- Text helpers ---------- */
const KW = new Set(('IF THEN ELSIF ELSE END_IF CASE OF END_CASE FOR TO BY DO END_FOR WHILE END_WHILE REPEAT UNTIL END_REPEAT EXIT CONTINUE RETURN PROGRAM FUNCTION FUNCTION_BLOCK METHOD PROPERTY INTERFACE IMPLEMENTS EXTENDS END_PROGRAM END_FUNCTION END_FUNCTION_BLOCK END_METHOD END_PROPERTY END_INTERFACE TYPE END_TYPE STRUCT END_STRUCT UNION END_UNION VAR VAR_INPUT VAR_OUTPUT VAR_IN_OUT VAR_GLOBAL VAR_TEMP VAR_STAT VAR_INST VAR_EXTERNAL VAR_CONFIG END_VAR CONSTANT PERSISTENT RETAIN AT AND OR XOR NOT MOD AND_THEN OR_ELSE PUBLIC PRIVATE PROTECTED INTERNAL FINAL ABSTRACT THIS SUPER __TRY __CATCH __FINALLY __ENDTRY __NEW __DELETE __ISVALIDREF __QUERYINTERFACE __QUERYPOINTER').split(' '));
const TY = new Set('BOOL BIT BYTE WORD DWORD LWORD SINT USINT INT UINT DINT UDINT LINT ULINT REAL LREAL STRING WSTRING TIME LTIME DATE TOD DT LDATE LTOD LDT TIME_OF_DAY DATE_AND_TIME ARRAY POINTER REFERENCE ANY PVOID TON TOF TP R_TRIG F_TRIG CTU CTD CTUD SR RS'.split(' '));
const CK = new Set('if else for while do switch case break continue return struct union enum typedef static const volatile void int char float double long short unsigned signed class public private protected virtual override new delete bool true false include define sizeof interface nullptr this'.split(' '));
function paint(code, l) {
  if (l === 'text' || !l) return esc(code);
  const st = l === 'iecst';
  const re = st ? /(\/\/[^\n]*|\(\*[\s\S]*?\*\)|\{[^}\n]*\})|('(?:\$.|[^'\n])*'|"(?:\$.|[^"\n])*")|(\b(?:L?TIME|LT|T|L?DATE|D|L?TOD|L?DT|TIME_OF_DAY|DATE_AND_TIME)#[\w.:-]+|\b(?:\w+#)[\w.]+|%[IQM][\w.*]+|\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|([A-Za-z_]\w*)/g
    : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\n])*'|"(?:\\.|[^"\n])*")|(\b\d[\w.]*\b)|([A-Za-z_]\w*)/g;
  let o = '', p = 0;
  for (const m of code.matchAll(re)) {
    o += esc(code.slice(p, m.index)); p = m.index + m[0].length;
    const w = m[4];
    const c = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : st ? (KW.has(w) ? 'k' : TY.has(w) ? 't' : /^(TRUE|FALSE)$/.test(w) ? 'n' : '') : CK.has(w) ? 'k' : '';
    o += c ? m[0].split('\n').map(x => `<span class="${c}">${esc(x)}</span>`).join('\n') : esc(m[0]);
  }
  return (o + esc(code.slice(p))).replace(/(\S {2})( +)(?=<span class="c">\/\/)/g, '$1<span class="g">$2</span>');   // extra gap before a comment, hidden on narrow pages
}
const slugify = s => s.toLowerCase().replace(/[^\p{L}\p{N}\p{M}_\- ]/gu, '').trim().replace(/ /g, '-');
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16).padStart(8, '0'); };
const BLK = new Set('P LI TR TD TH DIV H1 H2 H3 H4 H5 BLOCKQUOTE PRE TABLE UL OL'.split(' '));
/* Plain text of an element, with one space between lines and cells. map gives the DOM position of each character. */
function plain(root, wantMap) {
  let s = '', map = []; let sp = true;
  const put = (c, n, i) => { if (/\s/.test(c)) { if (sp) return; c = ' '; sp = true; } else sp = false; s += c; if (wantMap) map.push([n, i]); };
  (function walk(n) {
    if (n.nodeType === 3) { for (let i = 0; i < n.data.length; i++) put(n.data[i], n, i); return; }
    if (n.nodeType !== 1 || n.tagName === 'BUTTON' || n.tagName === 'svg') return;
    const b = BLK.has(n.tagName) || n.className === 'ln' || n.tagName === 'BR';
    if (b && !sp) { s += ' '; sp = true; if (wantMap) map.push(null); }
    n.childNodes.forEach(walk);
    if (b && !sp) { s += ' '; sp = true; if (wantMap) map.push(null); }
  })(root);
  return wantMap ? { s, map } : s;
}

/* ---------- Code that can be run ---------- */
const MACH = ['motor', 'tank', 'light', 'conveyor'], PICS = [...MACH, 'hmi'], runs = {}, UNIT = /^(PROGRAM|FUNCTION_BLOCK|FUNCTION)\b/m, PART = /^(PROGRAM|FUNCTION_BLOCK|FUNCTION|METHOD|PROPERTY|INTERFACE|TYPE)\b/m;
/* Things the simulator does not know: no Run button there. */
const NORUN = /FB_WritePersistentData|GETCURTASKINDEXEX/;
/* Objects that a chapter describes in words (or that come from another chapter): needed to run its examples. */
const IMPL = '// ---------- Implementation ----------\n', prop = (n, t, get, set, v = '') => `PROPERTY ${n} : ${t}\n${v}${IMPL}${get}` + (set ? `\n// ---------- Set ----------\n${set}` : '');
const GIVEN = {
  20: { ST_Motor: "TYPE ST_Motor :\nSTRUCT\n    sName       : STRING(20) := 'Motor';\n    bEnable     : BOOL;\n    fSetSpeed   : LREAL;\n    fActSpeed   : LREAL;\n    nErrorCode  : UDINT;\nEND_STRUCT\nEND_TYPE" },
  21: { I_Actuator: 'INTERFACE I_Actuator\n\n' + ['METHOD Start : BOOL', 'METHOD Stop : BOOL', 'METHOD Reset : BOOL', 'METHOD Cyclic', 'PROPERTY IsRunning : BOOL', 'PROPERTY HasError : BOOL'].join('\n\n') }
}, ADDS = { 21: {
  FB_Counter: prop('Value', 'UDINT', 'Value := _nValue;'), FB_ActuatorBase: prop('IsRunning', 'BOOL', 'IsRunning := _bCmdRun;') + '\n\n' + prop('HasError', 'BOOL', 'HasError := _bError;'),
  FB_VfdMotor: prop('Speed', 'LREAL', 'Speed := _fSetSpeed;', '_fSetSpeed := LIMIT(0.0, Speed, cMaxSpeed);'),
  FB_ActuatorGroup: prop('AnyError', 'BOOL', 'AnyError := FALSE;\nFOR i := 1 TO _nCount DO\n    IF _aItems[i].HasError THEN\n        AnyError := TRUE;\n    END_IF\nEND_FOR', '', 'VAR\n    i : INT;\nEND_VAR\n')
} };
const PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg>';
const START = 'PROGRAM P_Test\nVAR\n    bStart : BOOL;\nEND_VAR\n// ---------- Implementation ----------\n\n';
const runBtn = id => { const b = el('button', 'run', PLAY + esc(T.run)); b.dataset.run = id; return b; };

/* ---------- Loading and parsing ---------- */
let seq = [], parts = [], dims = {}, texts = {};   // seq: [{id,file,n,title,part}]
const FILES = JSON.parse($('#files')?.textContent || '{}');   // version of every text, made by update-version.sh
async function getText(p) {
  if (texts[p]) return texts[p];
  const r = await fetch(p + (FILES[p] ? '?v=' + FILES[p] : ''), { cache: 'no-cache' }); if (!r.ok) throw new Error(p + ' ' + r.status);
  return texts[p] = await r.text();
}
const reads = {};
async function openLang(l) {
  const md = await getText(DIR[l] + 'README.md');
  const S = [{ id: 'cover', kind: 'cover' }, { id: 'README', kind: 'toc', file: 'README.md', title: UI[l].contents }], P = [];
  for (const line of md.split('\n')) {
    let m;
    if ((m = line.match(/^## ((?:Part|Bhaag)\s*\d+: .*)/))) P.push({ title: m[1], first: S.length });
    else if ((m = line.match(/^(\d+)\. \[(.+?)\]\((\d\d-[\w-]+)\.md\)/)) && P.length) S.push({ id: m[3], kind: 'ch', file: m[3] + '.md', n: +m[1], title: m[2], part: P.length - 1 });
  }
  S.push({ id: 'end', kind: 'end' });
  return { S, P };
}
/* ---------- Exercises that are done ---------- */
const TICK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', solved = () => store.get('solved', {}), nextEx = () => { const d = solved(); for (let i = 1; i <= 100; i++) if (!d[i]) return i; return 0; };
function setDone(n, on) { const d = solved(); if (on) d[n] = 1; else delete d[n]; store.set('solved', d); showDone(); }
function progress() { const n = Object.keys(solved()).length, k = nextEx(); return `<p>${T.doneOf(n)}</p><div class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}"><i style="width:${n}%"></i></div>${k ? `<button data-ex="${k}">${T.from(k)}</button>` : `<p>${T.all}</p>`}`; }
function showDone(root) {
  const d = solved(), all = root ? [root] : [book, ...Object.values(laid).flatMap(L => L.pages.filter(Boolean))];
  for (const r of all) { r.querySelectorAll('[data-done]').forEach(b => b.setAttribute('aria-pressed', !!d[b.dataset.done])); r.querySelectorAll('.prog').forEach(p => { p.innerHTML = progress(); }); r.querySelectorAll('.qzb').forEach(b => { const x = quizBest(b.firstChild.dataset.quiz); b.lastChild.textContent = x ? T.qbest(x[0], x[1]) : ''; }); } if (!root && !hits) { const y = list.scrollTop; drawList(); list.scrollTop = y; }
}
async function goEx(n) { const c = seq.findIndex(x => /^31-/.test(x.id)); if (c < 0 || !n) return go(c); await ready(c); const h = parse(seq[c], lang).heads.find(x => x.t.startsWith(n + '. ')); return go(c, h ? { slug: h.s } : {}); }
const quizBest = id => (store.get('quiz', {}).b || {})[id.slice(0, 2)];
addEventListener('st-quiz', () => showDone());
addEventListener('st-solved', e => setDone(e.detail, true)); addEventListener('st-next', async e => { await settled(); goEx(e.detail < 100 ? e.detail + 1 : 0); });

/* The parts of a piece of code, as in TwinCAT: [label, text] */
function sections(src) {
  if (!PART.test(src) && !/^VAR_GLOBAL\b/m.test(src)) { const m = src.match(/^([\s\S]*^END_VAR\b[^\n]*)\n([\s\S]*\S[\s\S]*)$/m); return m && /^VAR/m.test(m[1]) ? [['Declaration', m[1]], ['Implementation', m[2].replace(/^\s*\/\/ -{4,} Implementation -{4,}\s*\n/, '').replace(/^\n+/, '')]] : [['', src]]; }
  const U = window.STEdit.split(src), out = []; for (const u of U) { const n = S_name(u), a = U.length > 1 ? n + ': ' : ''; out.push([a + 'Declaration', u.decl]); u.impl.forEach((t, k) => { if (t) out.push([a + (u.kind === 'PROPERTY' ? k ? 'Set' : 'Get' : 'Implementation'), t]); }); } return out;
}
const S_name = u => (/^(METHOD|PROPERTY)$/.test(u.kind) && u.owner ? u.owner + '.' : '') + window.STEdit.nameOf(u.decl);
function parse(c, l) {
  const key = l + c.id; if (reads[key]) return reads[key];
  let md = texts[DIR[l] + c.file].replace(/\r/g, '');
  md = md.replace(/^# .*\n/, '').replace(/^\s*\*\*🌐[^\n]*\n/, '');
  if (c.kind === 'ch') md = md.replace(/^\s*\*\*(?:On this page|Is chapter me):\*\*\n[\s\S]*?\n---\n/, '').replace(/\n---\n+\[←[^\n]*\s*$|\n---\n+\[[^\n]*README\.md\)[^\n]*\s*$/, '');
  const root = el('div', '', marked.parse(md, { gfm: true }));
  const heads = [], seen = {}, blocks = []; let g = 0;
  root.querySelectorAll('h1,h2,h3,h4,h5').forEach(h => {
    let s = slugify(h.textContent); if (s in seen) s += '-' + ++seen[s]; else seen[s] = 0;
    h.dataset.slug = s; if (/H[23]/.test(h.tagName)) heads.push({ s, t: h.textContent, l: +h.tagName[1] });
  });
  root.querySelectorAll('a[href]').forEach(a => {
    const h = a.getAttribute('href'); let m;
    if (h[0] === '#') a.setAttribute('href', `#${l}/${c.id}/~${h.slice(1)}`);
    else if ((m = h.match(/^(?:\.\.\/(english|hinglish)-docs\/)?((?:\d\d-[\w-]+)|README)\.md(?:#(.*))?$/))) a.setAttribute('href', `#${m[1] ? (m[1] === 'english' ? 'en' : 'hi') : l}/${m[2]}${m[3] ? '/~' + m[3] : ''}`);
    else { if (h.startsWith('../../')) a.setAttribute('href', REPO + '/blob/main/' + h.slice(6)); a.target = '_blank'; a.rel = 'noopener'; }
  });
  root.querySelectorAll('pre>code').forEach(co => {
    const lg = (co.className.match(/language-(\w+)/) || [])[1], src = co.textContent.replace(/\n$/, ''), pre = co.parentNode;
    if (lg === 'mermaid') {
      const h = hash(src.trim()), f = el('div', 'fig'), d = dims[h];
      if (d) f.innerHTML = `<img src="book/diagrams/${h}.svg" width="${d[0]}" height="${d[1]}" alt="${esc(src.replace(/<br\/?>/g, ' ').match(/[[{("|]([^\][{}()"|]{3,})[\]})"|]/g)?.map(x => x.slice(1, -1)).join('; ') || 'Diagram')}">`;
      else { f.dataset.mermaid = src; }
      pre.replaceWith(f); return;
    }
    pre.innerHTML = ''; pre.dataset.src = src; if (lg === 'iecst') pre.dataset.st = 1;
    const box = el('div', 'sc'), secs = lg === 'iecst' ? sections(src) : [['', src]];
    for (const [label, text] of secs) {
      if (label) { const h = el('div', 'cl'); h.dataset.l = label; box.append(h); pre.classList.add('st'); } const inner = el('code'), L = text.split('\n');
      paint(text, lg).split('\n').forEach((x, i) => { const s = el('span', 'ln', x || ' '); s.style.setProperty('--in', Math.min(L[i].match(/^ */)[0].length + 2, 14) + 'ch'); inner.append(s); }); box.append(inner);
    }
    pre.append(box);
  });
  root.querySelectorAll('img[src^="../book/"]').forEach(i => { i.src = i.getAttribute('src').slice(3); i.width = 640; i.height = /hmi/.test(i.getAttribute('src')) ? 400 : 320; i.parentNode.classList.add('mfig'); });
  root.querySelectorAll('table').forEach(t => {
    const th = [...t.querySelectorAll('th')].map(x => x.textContent.trim());
    t.querySelectorAll('tbody tr').forEach(r => [...r.children].forEach((d, i) => { d.dataset.l = th[i] || ''; const s = el('span'); s.append(...d.childNodes); d.append(s); }));
  });
  root.querySelectorAll('blockquote').forEach(b => { if (/^\s*(Careful|Dhyan do|Warning|Safety|Important|Danger|Khatra)/i.test(b.textContent)) b.classList.add('warn'); });
  const qa = [...root.querySelectorAll('a[href*="~quiz"]')].pop();
  if (qa && c.n) { const b = el('div', 'spw qzb'), bt = el('button', 'spb try', esc(UI[l].quiz(30))); bt.dataset.quiz = c.id; b.append(bt, el('p', 'qzbest')); qa.closest('p').replaceWith(b); }
  root.querySelectorAll('a[title="3D"],a[title^="Scan"]').forEach(a => { const b = el('div', 'spw'), bt = el('button', 'spb try', esc(a.textContent)); bt.dataset.cab = a.title; b.append(bt); a.closest('p').replaceWith(b); });   // opens cabinet.js
  const done = store.get('ticks', {});
  root.querySelectorAll('li>input,li>p>input').forEach((x, i) => { const k = c.id + ':' + i; x.disabled = false; x.dataset.tick = k; if (done[k]) x.setAttribute('checked', ''); x.setAttribute('aria-label', x.parentNode.textContent.trim()); });
  let machNo = 0; (function flat(p, spoil) {
    [...p.children].forEach(n => {
      if (n.tagName === 'DETAILS') { const id = c.id + '-' + ++g, b = el('div', 'spw'); const bt = el('button', 'spb', esc(UI[l].sol)); bt.dataset.g = id; b.append(bt);
        const code = [...n.querySelectorAll('pre[data-st]')]; let hd = n.previousElementSibling; while (hd && !/^H\d/.test(hd.tagName)) hd = hd.previousElementSibling;
        if (code.length) { const all = code.map(x => x.dataset.src).join('\n\n'), title = hd ? hd.textContent : '', hp = /^38-/.test(c.id) ? +title.match(/^\d+/)[0] : 0, k = hp ? 'hmi-' + hp : 'ex-' + (title.match(/^\d+/) || [id])[0]; code[0].dataset.run = k; runs[l + k] = { code: all, title, key: k }; const tr = el('button', 'spb try', esc(UI[l].tryit)); tr.dataset.try = k; b.prepend(tr); runs[l + 'try-' + k] = { code: START, title, key: 'try-' + k }; const no = hp ? 0 : +k.slice(3), mc = /^36-/.test(c.id) && MACH[machNo++]; if (mc) { Object.assign(runs[l + k], { mach: mc, key: 'mach-sol-' + mc }); Object.assign(runs[l + 'try-' + k], { mach: mc, sol: all, key: 'mach-' + mc }); tr.textContent = UI[l].machine; } if (/^37-/.test(c.id)) { Object.assign(runs[l + k], { hmi: 1, hint: 'hhint2', key: 'hmi-done' }); Object.assign(runs[l + 'try-' + k], { hmi: 2, hint: 'hhint', code: all, key: 'hmi-own' }); tr.textContent = UI[l].hmi; } if (hp) { Object.assign(runs[l + k], { hmi: 1, pg: hp, hint: 'hhint2' }); runs[l + 'try-' + k] = { ...runs[l + k], auto: 1 }; runs[l + 'try-own-' + k] = { hmi: 2, hint: 'hhint', code: all, title, key: 'own-' + k }; tr.textContent = UI[l].hopen; bt.remove(); const ow = el('button', 'spb', esc(UI[l].hmi)); ow.dataset.try = 'own-' + k; b.append(ow); } if (no) { for (const p of ['', 'try-']) Object.assign(runs[l + p + k], { ex: no, sol: all }); const dn = el('button', 'spb done', TICK + `<span>${esc(UI[l].done)}</span>`); dn.dataset.done = no; b.append(dn); } }
        blocks.push(b); n.querySelector('summary')?.remove(); flat(n, id); return; }
      if (spoil) { if (!/^38-/.test(c.id)) n.classList.add('spoil'); n.dataset.g = spoil; }
      blocks.push(n);
    });
  })(root, null);
  if (c.kind === 'ch') {   // examples in the text; other parts of the same section are used if one block is not enough
    let sec = [], title = c.title; const no = c.id.slice(0, 2), pool = new Map(Object.entries(GIVEN[no] || {})), late = [];   // pool: name -> code that defines it, with its methods
    const nm = t => (t.match(/^(?:PROGRAM|FUNCTION_BLOCK|FUNCTION|INTERFACE|TYPE)\b(?:\s+(?:ABSTRACT|FINAL|PUBLIC|INTERNAL))*\s+(\w+)/m) || [])[1], defs = t => [...t.matchAll(/^(?:PROGRAM|FUNCTION_BLOCK|FUNCTION|INTERFACE|TYPE)\b(?:\s+(?:ABSTRACT|FINAL|PUBLIC|INTERNAL))*\s+(\w+)/gm)].map(m => m[1]);
    const whole = code => { const have = new Set(defs(code)); let out = code; for (let more = true; more;) { more = false; for (const [n, t] of pool) if (!have.has(n) && !/^PROGRAM\b/m.test(t) && new RegExp(`\\b${n}\\b`).test(out)) { have.add(n); defs(t).forEach(x => have.add(x)); out = t + '\n\n' + out; more = true; } } return out; };
    const flush = () => {
      const every = sec, all = sec.filter(p => PART.test(p.dataset.src)), alt = all.map(x => x.dataset.src).join('\n\n'); sec = []; let last = null; every.forEach(p => { const t = p.dataset.src, n = nm(t); const gv = /^VAR_GLOBAL\b/m.test(t) && !UNIT.test(t) && (t.match(/^\/\/\s*(GVL\w*)/m) || [])[1]; if (gv) { if (!pool.has(gv)) pool.set(gv, t); last = null; } else if (n && UNIT.test(t) || /^(INTERFACE|TYPE)\b/m.test(t)) { if (n && !pool.has(n)) { pool.set(n, t); last = n; } else last = null; } else if (last && /^(METHOD|PROPERTY)\b/m.test(t)) pool.set(last, pool.get(last) + '\n\n' + t); });
      all.forEach(p => { const s = p.dataset.src; if (!UNIT.test(s) || NORUN.test(s) || (/^FUNCTION_BLOCK ABSTRACT/m.test(s) && !/^(PROGRAM|FUNCTION_BLOCK(?! ABSTRACT))\b/m.test(s))) return; const k = c.id + '-' + hash(s); p.dataset.run = k; runs[l + k] = { code: s, alt, title: p.dataset.h, key: k, page: /\bAXIS_REF\b/.test(s) ? c.n === 42 ? 'sew:0' : 'ax:0' : { 39: 'io:enc', 40: 'io:fts', 41: 'io:drive' }[c.id.slice(0, 2)] || (/TcLinkTo/.test(s) ? 'io:el1' : '') }; late.push(runs[l + k]); });
    };
    blocks.forEach(b => { if (b.tagName === 'H2') { flush(); title = b.textContent; } else if (/^H\d/.test(b.tagName)) title = b.textContent; else if (b.dataset.st && !b.dataset.g) { b.dataset.h = title; sec.push(b); } }); flush(); for (const [n, t] of Object.entries(ADDS[no] || {})) if (pool.has(n)) pool.set(n, pool.get(n) + '\n\n' + t);
    late.forEach(o => { const n = nm(o.code), w = whole(pool.has(n) && !/^PROGRAM\b/m.test(o.code) ? pool.get(n) : o.code); if (w !== o.code) o.alt = w; });
  }
  if (/^36-/.test(c.id)) { let n = 0; blocks.forEach(b => { if (b.tagName === 'H2') n++; if (n) b.dataset.ex = n; }); }
  if (/^37-/.test(c.id)) { let i = blocks.findIndex(b => b.className === 'spw'); while (i > 0 && blocks[i].tagName !== 'H2') i--; if (i > 0) for (let k = i; k < blocks.length; k++) blocks[k].dataset.ex = 1; }
  if (blocks.filter(b => b.className === 'spw').length > 20) {   // the exercise chapter: heading, text, buttons and solution belong together
    let n = 0, from = -1; blocks.forEach((b, i) => {
      if (b.tagName === 'H2') from = i; if (b.tagName === 'H3' && /^\d+\. /.test(b.textContent)) { n++; if (from >= 0) for (let k = from; k < i; k++) blocks[k].dataset.ex = n; from = -1; b.dataset.ex = n; } else if (n && b.tagName !== 'H2' && from < 0) b.dataset.ex = n;
    });
  }
  { const q = blocks.findIndex(b => b.matches('.qzb')); if (q > 0) for (const b of [blocks[q - 1], blocks[q]]) if (b.dataset.ex) b.dataset.ex = 'quiz'; }
  blocks.forEach((b, i) => b.dataset.b = i);
  const idx = []; let h = '';
  blocks.forEach((b, i) => { if (/^H\d/.test(b.tagName)) h = b.textContent; idx.push({ b: i, h, t: plain(b).trim() }); });
  return reads[key] = { blocks, heads, idx };
}
let mmd;
async function drawMissing(blocks) {
  const f = blocks.filter(b => b.dataset.mermaid && !b.firstChild); if (!f.length) return;
  try {
    mmd = mmd || import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs').then(m => { m.default.initialize({ startOnLoad: false, theme: 'neutral' }); return m.default; });
    const m = await mmd; for (const b of f) b.innerHTML = (await m.render('m' + hash(b.dataset.mermaid), b.dataset.mermaid)).svg;
  } catch { f.forEach(b => { b.append(el('pre', '', esc(b.dataset.mermaid))); }); }
}

/* ---------- Page layout ---------- */
let W = 0, H = 0, two = false, ver = 0;
let laid = {};   // chapter index -> {pages, blockPage, slugPage}
const measure = el('div'); measure.id = 'measure'; document.body.append(measure);
/* Three layouts. pc: both pages always open. tablet: one page upright, two pages sideways.
   phone: one page over the whole screen; also used for very small PC windows. */
let dev = '';
function device() {
  if (matchMedia('(pointer:coarse)').matches) return Math.min(screen.width, screen.height) >= 600 && innerWidth >= 560 ? 'tablet' : 'phone';
  return innerWidth >= 760 ? 'pc' : 'phone';
}
const drawer = () => document.body.classList.contains('drawer');
function arrange() {
  const d = device(), B = document.body.classList, was = drawer(); B.toggle('drawer', d !== 'pc' || innerWidth < 1200); B.toggle('wide', !drawer());
  if (drawer() && !was && B.contains('side')) { B.remove('side'); side.inert = true; }
  if (d === dev) return; if (dev) B.remove(dev); dev = d; B.add(d); B.remove('bars');
  const to = d === 'phone' ? $('#dock') : $('#bar'); ['#bMenu', '#bFind', '#bMark', '#bTheme', '#bSet'].forEach(x => to.append($(x)));
  if (d !== 'phone') { $('#bar').prepend($('#bMenu')); $('#bar').append($('#bFull')); }
}
function size() {
  arrange(); const w = stage.clientWidth, h = stage.clientHeight, ph = dev === 'phone';
  two = dev === 'pc' || (dev === 'tablet' && w > h);
  if (two) { H = Math.min(h - 38, 940); W = Math.floor(Math.min((w - 110) / 2, H * .86, 680)); H = Math.floor(Math.min(H, W * 1.5)); }
  else if (ph) { W = w; H = h; }
  else { H = Math.min(h - 38, 1180); W = Math.floor(Math.min(w - 104, H * .84, 820)); }
  const fs = (W < 480 ? (two ? 15.2 : 16.4) : Math.max(dev === 'pc' ? 15.5 : 16.8, Math.min(dev === 'tablet' ? 19 : 18, W / 34))) * (1 + zoom * .1), r = document.documentElement.style;
  const small = W < 480 || H < 480; document.body.classList.toggle('tight', W < 580);
  const px = ph && H < 480 ? Math.round(W * .07) : W < 480 ? 20 : Math.round(W * .085);
  for (const [k, v] of Object.entries({ '--fs': fs + 'px', '--px': px + 'px', '--pt': ph ? 'calc(40px + env(safe-area-inset-top))' : (small ? 42 : 58) + 'px', '--pb': ph ? 'calc(44px + env(safe-area-inset-bottom))' : (small ? 36 : 54) + 'px', '--pw': W + 'px', '--ph': H + 'px', '--cs': W < 480 ? .79 : .82 })) r.setProperty(k, v);
  Object.assign(book.style, { width: (two ? 2 * W : W) + 'px', height: H + 'px', left: Math.round((w - (two ? 2 * W : W)) / 2) + 'px', top: Math.round((h - H) / 2) + 'px' });
}
function blankPage(cls) { const p = el('div', 'page ' + (cls || '')); p.style.width = W + 'px'; p.style.height = H + 'px'; return p; }
/* Lays out one chapter. It stops after every block, so that the work can be spread over many short moments. */
function layout(ci) { const g = steps(ci); for (;;) { const x = g.next(); if (x.done) return x.value; } }
function* steps(ci) {
  const c = seq[ci]; if (laid[ci]) return laid[ci];
  if (c.kind === 'cover' || c.kind === 'end') { const p = c.kind === 'cover' ? cover() : endCover(); return laid[ci] = { pages: two ? (c.kind === 'cover' ? [null, p] : [p, null]) : [p], blockPage: [0], slugPage: {} }; }
  const R = parse(c, lang), pages = [], blockPage = [], slugPage = {}; let body; yield; try {
  const start = () => { const p = blankPage(); body = el('div', 'body'); p.append(el('div', 'rh'), body, el('div', 'rf')); pages.at(-1)?.remove(); measure.append(p); pages.push(p); };
  const over = () => { const l = body.lastElementChild; return l && l.getBoundingClientRect().bottom > body.getBoundingClientRect().bottom + .5; };
  const breakPage = () => {   // headings and "...:" lines move along with what they introduce
    const old = body, carry = [];
    let l; while ((l = old.lastElementChild) && old.children.length > 1 && carry.length < 4 && (/^H\d/.test(l.tagName) || l.className === 'spw' || (l.tagName === 'P' && /:\s*$/.test(l.textContent) && l.textContent.length < 260))) { carry.unshift(l); l.remove(); }
    start(); body.append(...carry);
  };
  if (c.kind === 'ch') { start(); body.append(opener(c, R)); const o = body.firstChild; const u = o.querySelector('ul'); if (u && u.scrollHeight > u.clientHeight + 2 || o.scrollHeight > o.clientHeight + 2) { o.classList.add('dense'); while (u && (u.scrollHeight > u.clientHeight + 2 || u.scrollWidth > u.clientWidth + 2) && u.lastChild) u.lastChild.remove(); } }
  start();
  const kidsOf = n => n.tagName === 'TABLE' ? [...n.tBodies[0]?.rows || []] : /^(UL|OL|BLOCKQUOTE)$/.test(n.tagName) ? [...n.children] : null;
  function shell(n, first) {
    const s = n.cloneNode(false); let into = s;
    if (n.tagName === 'TABLE') { if (n.tHead) s.append(n.tHead.cloneNode(true)); into = el('tbody'); s.append(into); }
    return [s, into];
  }
  function words(n) {  // a paragraph longer than a page
    const all = [...n.childNodes], a = n.cloneNode(false); body.append(a);
    for (const x of all) {
      if (x.nodeType !== 3) { a.append(x); if (over() && a.childNodes.length > 1) { x.remove(); const r = n.cloneNode(false); r.append(x, ...all.slice(all.indexOf(x) + 1)); return r; } continue; }
      const ws = x.data.split(/(?<= )/), t = document.createTextNode(''); a.append(t);
      for (let i = 0; i < ws.length; i++) { const was = t.data; t.data += ws[i]; if (over()) { t.data = was; const r = n.cloneNode(false); r.append(ws.slice(i).join(''), ...all.slice(all.indexOf(x) + 1)); return r; } }
    }
    return null;
  }
  const tools = n => { if (n.querySelector('.copy')) return; n.append(el('button', 'copy', esc(T.copy))); if (n.dataset.run) { n.classList.add('rn'); n.append(runBtn(n.dataset.run)); } };
  const bottom = () => body.getBoundingClientRect().bottom;
  /* Code always stays together on one page. If it is longer than the page, it slides inside its frame. */
  function code(n) {
    tools(n); body.append(n); if (!over()) return; const all = n.offsetHeight, room = bottom() - n.getBoundingClientRect().top; n.remove();
    if (body.children.length && (all <= body.clientHeight || room < H * .5)) breakPage(); body.append(n); if (!over()) return;
    const b = n.querySelector('.sc'); b.style.maxHeight = Math.max(110, bottom() - b.getBoundingClientRect().top - 4) + 'px'; b.classList.add('slide'); if (over()) body.classList.add('tall', 'slide');
  }
  /* One question at a time: one page, or two pages side by side with the solution on the right. */
  function exercise(g) {
    if (body.children.length) start(); if (two && pages.length % 2 === 0) start();
    const ask = g.filter(b => !b.dataset.g), sol = el('div', 'sol'), answer = g.filter(b => b.dataset.g); const pic = ask.findIndex(b => b.classList.contains('mfig')), bt = ask.findIndex(b => b.className === 'spw'); if (pic >= 0 && bt > pic) ask.splice(pic + 1, 0, ask.splice(bt, 1)[0]); ask.forEach(b => { if (b.tagName === 'PRE') tools(b); body.append(b); }); answer.forEach(b => { if (b.tagName === 'PRE') tools(b); sol.append(b); });
    if (over()) body.classList.add('tall', 'slide'); if (two) start(); body.append(sol); if (!over()) return;
    const room = bottom() - sol.getBoundingClientRect().top; if (two || room > Math.max(170, H * .3)) { sol.style.height = room + 'px'; sol.classList.add('slide'); } else body.classList.add('tall', 'slide');
  }
  function place(n) {
    const kids = kidsOf(n);
    if (n.tagName === 'TABLE') {
      body.append(n); if (n.scrollWidth > body.clientWidth + 1 || n.offsetWidth > body.clientWidth + 1 || (W < 480 && (n.tHead?.rows[0].cells.length || 0) >= 4)) n.classList.add('stack'); n.remove();
    }
    if (n.tagName === 'PRE') return code(n);
    body.append(n); if (!over()) return;
    const fill = n.offsetHeight; n.remove();
    const canSplit = kids && kids.length > 1, room = body.getBoundingClientRect().bottom - (body.lastElementChild?.getBoundingClientRect().bottom || body.getBoundingClientRect().top);
    if (body.children.length && (!canSplit || (fill < H * .3 && room < H * .25))) { breakPage(); body.append(n); if (!over()) return; n.remove(); if (body.children.length && body.lastElementChild.tagName !== 'P' && !/^H\d/.test(body.lastElementChild.tagName)) start(); }
    if (!canSplit) {
      if (n.tagName === 'P') { const r = words(n); if (r) { start(); place(r); } return; }
      if (kids && kids.length === 1 && n.tagName === 'BLOCKQUOTE' && kids[0].tagName === 'P') { const q = n.cloneNode(false), keep = body; q.append(kids[0]); keep.append(q); body = q; const ob = q.getBoundingClientRect; q.getBoundingClientRect = () => { const b = keep.getBoundingClientRect(); return { bottom: b.bottom - 12, top: b.top }; }; kids[0].remove(); const r = words(kids[0]); delete q.getBoundingClientRect; body = keep; if (r) { start(); const q2 = n.cloneNode(false); q2.append(r); place(q2); } return; }
      body.append(n); const im = n.querySelector?.('img'); if (im) { im.style.maxHeight = body.clientHeight - 30 + 'px'; im.style.width = 'auto'; im.style.height = im.style.maxHeight; im.style.objectFit = 'contain'; } if (over()) body.classList.add('tall'); return;
    }
    let i = 0, first = true, num = n.tagName === 'OL' ? (+n.getAttribute('start') || 1) : 0;
    while (i < kids.length) {
      const [s, into] = shell(n, first), i0 = i; if (num) s.setAttribute('start', num + i);
      body.append(s);
      while (i < kids.length) { into.append(kids[i]); if (over()) { kids[i].remove(); break; } i++; }
      const got = i - i0, left = kids.length - i, min = 1;
      if (left && got < min && body.children.length > 1) { s.remove(); i = i0; breakPage(); if (body.children.length > 2) { body.classList.add('force'); }
        if (body.dataset.try) { start(); } body.dataset.try = 1; continue; }
      if (!got) { into.append(kids[i++]); body.classList.add('tall'); }
      first = false; if (i < kids.length) start();
    }
  }
  for (let i = 0, was = 0; i < R.blocks.length;) {
    const x = R.blocks[i].dataset.ex; if (x) { const g = []; while (i < R.blocks.length && R.blocks[i].dataset.ex === x) g.push(R.blocks[i++].cloneNode(true)); exercise(g); was = 1; } else { if (was) { start(); was = 0; } place(R.blocks[i++].cloneNode(true)); } yield;
  }
  if (two && pages.length % 2) { const p = blankPage(); p.append(el('div', 'rh'), el('div', 'body'), el('div', 'rf')); pages.push(p); }
  pages.forEach((p, i) => {
    p.remove(); showDone(p); p.dataset.b0 = p.querySelector('.body [data-b]')?.dataset.b ?? (i ? R.blocks.length : -1);
    p.querySelectorAll('[data-b]').forEach(x => { blockPage[x.dataset.b] ??= i; });
    p.querySelectorAll('[data-slug]').forEach(x => { slugPage[x.dataset.slug] ??= i; });
    p.querySelectorAll('input[data-tick]').forEach(x => { x.checked = x.hasAttribute('checked'); });
  });
  return laid[ci] = laid[ci] || { pages, blockPage, slugPage };
  } finally { pages.at(-1)?.remove(); }
}
function opener(c, R) {
  const h2 = R.heads.filter(h => h.l === 2);
  return el('div', 'op', `<div class="big">${c.n}</div><h1>${esc(c.title)}</h1><p class="part">${esc(parts[c.part].title)}</p>${/^31-/.test(c.id) ? `<div class="prog">${progress()}</div>` : ''}${h2.length ? `<ul>${h2.map(h => `<li><a href="#${lang}/${c.id}/~${h.s}">${esc(h.t)}</a></li>`).join('')}</ul>` : ''}`);
}
const ART = `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g stroke="#3C6A73" stroke-width="1" stroke-dasharray="3 5"><path d="M90 6V190M210 6V190M300 6V190"/></g><text x="0" y="42">IN</text><text x="0" y="104">Q</text><text x="0" y="176">ET</text><path stroke="#fff" stroke-width="3.5" d="M40 46H90V14H300V46H400"/><path stroke="#F4B400" stroke-width="3.5" d="M40 108H210V76H300V108H400"/><path stroke="#7FC4CB" stroke-width="3.5" d="M40 182H90L210 138H300V182H400"/><text x="138" y="198">PT</text></svg>`;
function cover() {
  const p = blankPage('cover'), pos = store.get('pos.' + lang, null);
  p.append(el('div', 'cv', `<h1>Structured Text for TwinCAT 3</h1><p class="sub">${T.sub}</p>${ART}<div class="go"><button data-act="${pos ? 'cont' : 'open'}">${pos ? T.cont : T.open}</button><button data-act="other">${T.other}</button><button data-act="inst">${T.inst}</button></div><p class="by">Araham Abeddin</p><small>${T.small}</small>`));
  return p;
}
function endCover() { const p = blankPage('cover end'); p.append(el('div', 'cv', `${T.end}${ART}<div class="go"><button data-act="toc">${T.again}</button></div><p class="by">Araham Abeddin</p><small>${T.lic}</small>`)); return p; }

/* ---------- Showing pages ---------- */
let cur = { c: 0, i: 0 }, starts = [], total = 0;
async function ready(ci) {
  if (laid[ci]) return laid[ci]; const v = ver, l = lang, c = seq[ci];
  if (c.file) { await getText(DIR[l] + c.file); if (l !== lang || v !== ver) return null; await drawMissing(parse(c, l).blocks); }
  return v === ver && l === lang ? layout(ci) : null;
}
const step = () => two ? 2 : 1;
const norm = i => two ? i - i % 2 : i;
function near(dir, at = cur) {   // next/previous position, or null when it is not laid out yet
  const L = laid[at.c]; let i = at.i + dir * step();
  if (i >= 0 && i < L.pages.length) return { c: at.c, i };
  const c = at.c + dir; if (c < 0 || c >= seq.length) return false;
  if (!laid[c]) return null;
  return { c, i: dir > 0 ? 0 : norm(laid[c].pages.length - 1) };
}
function globalNo(c, i) { return starts[c] == null || !seq[c].file ? null : starts[c] + i; }
function dress(p, at, k) {
  if (!p) return; const c = seq[at.c];
  p.classList.remove('L', 'R', 'S', 'sheet', 'flap'); p.classList.add(two ? (k ? 'R' : 'L') : 'S');
  p.style.cssText = `width:${W}px;height:${H}px;left:${two && k ? W : 0}px`;
  const rh = p.querySelector('.rh'); if (!rh) return;
  const op = !!p.querySelector('.op'); rh.innerHTML = op || c.kind !== 'ch' ? '' : `<span>${two && !k ? `${T.chapter} ${c.n}` : esc(c.title)}</span>`;
  p.querySelector('.rf').innerHTML = `<span>${globalNo(at.c, at.i + k) ?? ''}</span>`;
}
const pair = at => { const P = laid[at.c].pages; const r = two ? [P[at.i], P[at.i + 1]] : [P[at.i]]; r.forEach((p, k) => dress(p, at, k)); return r; };
function frame() {   // board, page edges and thumb tabs behind the pages
  const f = []; if (dev === 'phone') return f;
  const k = seq[cur.c].kind, shut = k === 'cover' || k === 'end', g = total ? ((globalNo(cur.c, cur.i) || 1) / total) : .5;
  if (!shut) {
    f.push(el('div', 'board')); const a = el('div', 'edge l'), b = el('div', 'edge r'); a.style.width = 1 + g * 7 + 'px'; b.style.width = 1 + (1 - g) * 7 + 'px'; f.push(...(two ? [a, b] : [b]));
    const t = el('div'); t.id = 'tabs'; t.style.marginLeft = '11px';
    parts.forEach((p, i) => { const b = el('button', seq[cur.c].part === i ? 'on' : '', esc(p.title.split(':')[0])); b.title = p.title; b.dataset.go = p.first; t.append(b); }); f.push(t);
  }
  return f;
}
const shift = c => two ? (seq[c].kind === 'cover' ? -W / 2 : seq[c].kind === 'end' ? W / 2 : 0) : 0;
function show() {
  fold = null; put(...frame(), ...pair(cur).filter(Boolean)); book.style.transform = `translateX(${shift(cur.c)}px)`;
  const c = seq[cur.c], no = globalNo(cur.c, cur.i);
  $('#where').textContent = c.kind === 'ch' ? `${c.n}. ${c.title}` : c.kind === 'toc' ? T.contents : 'Structured Text for TwinCAT 3';
  document.title = (c.kind === 'ch' ? `${c.n}. ${c.title} | ` : '') + 'Structured Text for TwinCAT 3';
  $('#num').textContent = no ? `${two ? no + '-' + (no + 1) : no} / ${total || '…'}` : '';
  if (total) { $('#range').value = c.kind === 'end' ? total : no || 1; }
  $('#bPrev').disabled = cur.c === 0 && cur.i === 0; $('#bNext').disabled = cur.c === seq.length - 1;
  const b = here(); if (c.file) store.set('pos.' + lang, { id: c.id, b });
  history.replaceState(null, '', c.kind === 'cover' ? `#${lang}` : `#${lang}/${c.id}${cur.i > 0 ? '/' + b : ''}`);
  $('#bMark').disabled = !c.file; $('#bMark').setAttribute('aria-pressed', !!findMark());
  spy(); paintHits();
  if (dev === 'phone') { const k = cur.c + ':' + cur.i; if (!c.file) bars(true); else if (k !== shown && !keep) { bars(false); if (!store.get('hint', false)) { store.set('hint', true); toast(T.hint, 4500); } } shown = k; }
  if (!bgOn && [cur.c + 1, cur.c - 1].some(i => seq[i] && !laid[i])) background();
}
function put(...n) { const at = [...book.querySelectorAll('.slide')].map(x => [x, x.scrollTop]).filter(x => x[1]); book.replaceChildren(...n); for (const [x, t] of at) if (x.isConnected) x.scrollTop = t; book.querySelectorAll('.slide').forEach(more); }
const more = x => x.classList.toggle('more', x.scrollHeight - x.clientHeight - x.scrollTop > 6);
book.addEventListener('scroll', e => { if (e.target.classList?.contains('slide')) more(e.target); }, true);
let shown = '', keep = false;   // keep: leave the bars up while the slider is used
const bars = on => document.body.classList.toggle('bars', on);
/* Place in the text: block number, and ".n" when the page starts n pages into that block (long code). */
const here = () => { const L = laid[cur.c], p = L.pages[cur.i]; if (!p || p.dataset.b0 == null) return 0; const b = +p.dataset.b0, n = cur.i - (L.blockPage[b] ?? cur.i); return n > 0 ? `${b}.${n}` : b; };
function pageOf(L, at) {
  const [b, n] = String(at).split('.').map(Number); let k = b; while (k > 0 && L.blockPage[k] == null) k--;
  let i = L.blockPage[k] ?? 0; for (let q = 0; q < (n || 0) && L.pages[i + 1]?.querySelector(`[data-b="${k}"]`); q++) i++; return i;
}
async function go(c, where = {}, push = true) {
  let L; const busy = setTimeout(() => load(T.loading), 250);
  try { L = await ready(c); } catch { clearTimeout(busy); if (laid[cur.c]) { load(); toast(T.fail); } else load(T.fail); return false; }
  clearTimeout(busy); load(); if (!L) return false;
  let i = 0; if (where.slug) aim = where.slug;
  if (where.page != null) i = where.page; else if (where.slug) i = L.slugPage[where.slug] ?? 0;
  else if (where.b != null && where.b >= 0) i = pageOf(L, where.b);
  if (push && laid[cur.c]) history.pushState(null, '', location.href);
  const to = { c, i: norm(Math.min(i, L.pages.length - 1)) };
  if (fold) { cancelAnimationFrame(raf); fold = null; }
  if (to.c === cur.c && to.i === cur.i && book.firstChild) { show(); return true; }
  const dir = to.c > cur.c || (to.c === cur.c && to.i > cur.i) ? 1 : -1;
  if (where.quiet || !laid[cur.c] || !book.firstChild || !flipOn || calm.matches) { cur = to; show(); } else await turnTo(dir, to);
  return true;
}
const load = m => { $('#load').textContent = m || ''; $('#load').classList.toggle('on', !!m); };

/* ---------- Page curl ----------
   The sheet is folded along the line halfway between its corner C and the point P where that corner is held.
   The part beyond the line is mirrored, which is a plain rotation for the page printed on the back. */
let fold = null, raf = 0;
function begin(dir, to, top) {
  const now = pair(cur), then = pair(to), f = { dir, to, cy: top ? 0 : H, P: null };
  const fx = el('div'); fx.id = 'fx'; fx.style.left = (two ? W : 0) + 'px';
  let under = [], sheet, flap;
  if (two) { [sheet, flap] = dir > 0 ? [now[1], then[0]] : [now[0], then[1]]; under = dir > 0 ? [now[0], then[1]] : [then[0], now[1]]; f.m = dir > 0 ? 1 : -1; }
  else { [sheet, under] = dir > 0 ? [now[0], [then[0]]] : [then[0], [now[0]]]; flap = blankPage('blank'); f.m = 1; }
  f.sheet = sheet; f.flap = flap;
  const at = cur; cur = to; const fr = frame(); cur = at;
  sheet?.classList.add('sheet'); if (flap) { flap.classList.add('flap'); flap.style.left = (two ? W : 0) + 'px'; }
  const mk = z => { const b = el('div', 'shb'); b.style.zIndex = z; b.append(el('i')); return b; };
  f.s1 = mk(2); f.s2 = mk(5);
  Object.assign(f.s1.style, { left: (two ? (f.m > 0 ? W : 0) : 0) + 'px', top: 0, width: W + 'px', height: H + 'px' });
  Object.assign(f.s2.style, { left: (two ? 0 : -W) + 'px', top: 0, width: 2 * W + 'px', height: H + 'px', overflow: 'visible' });
  put(...fr, ...under.filter(Boolean), f.s1, ...[sheet, flap].filter(Boolean), f.s2);
  fold = f; return f;
}
function bend(x, y) {
  const f = fold, cy = f.cy, lim = (ox, oy, r) => { const d = Math.hypot(x - ox, y - oy); if (d > r) { x = ox + (x - ox) * r / d; y = oy + (y - oy) * r / d; } };
  lim(0, cy, W); lim(0, H - cy, Math.hypot(W, H)); lim(0, cy, W);
  if (W - x < 1) x = W - 1; f.P = [x, y];
  let a = W - x, b = cy - y; const n = Math.hypot(a, b); a /= n; b /= n;
  const mx = (W + x) / 2, my = (cy + y) / 2, d = a * mx + b * my;
  const cut = s => { const R = [[0, 0], [W, 0], [W, H], [0, H]], o = []; for (let i = 0; i < 4; i++) { const p = R[i], q = R[(i + 1) % 4], u = s * (a * p[0] + b * p[1] - d), v = s * (a * q[0] + b * q[1] - d); if (u >= 0) o.push(p); if (u * v < 0) { const t = u / (u - v); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o; };
  const poly = (pts, fn) => pts.length ? `polygon(${pts.map(p => { const q = fn(p); return q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px'; }).join(',')})` : 'polygon(0 0,0 0,0 0)';
  const keep = cut(-1), lift = cut(1), m = f.m, A = 1 - 2 * a * a, B = 2 * a * b, D = 1 - 2 * b * b;
  if (f.sheet) f.sheet.style.clipPath = poly(keep, m > 0 ? p => p : p => [W - p[0], p[1]]);
  if (f.flap) {
    f.flap.style.clipPath = poly(lift, m > 0 ? p => [W - p[0], p[1]] : p => p);
    f.flap.style.transform = m > 0 ? `matrix(${-A},${B},${-B},${D},${A * W + 2 * d * a},${-B * W + 2 * d * b})` : `matrix(${-A},${-B},${B},${D},${-2 * d * a},${2 * d * b})`;
  }
  const ang = Math.atan2(b, a * m), len = 3 * H, k = Math.min(1, n / (W * .5)), open = Math.min(1, (x + W) / (W * .4)), s = 'rgba(0,18,22,';
  const strip = (box, ox, w, an, bg) => { const i = box.firstChild; Object.assign(i.style, { left: ox + mx * m + 'px', top: my - len / 2 + 'px', width: w + 'px', height: len + 'px', transform: `rotate(${an}rad)`, background: bg }); };
  strip(f.s1, two ? (m > 0 ? 0 : W) : 0, 14 + 60 * k, ang, `linear-gradient(90deg,${s}${.42 * open}),${s}${.14 * open}) 35%,transparent)`);
  const refl = p => { const t = 2 * (a * p[0] + b * p[1] - d); return [m * (p[0] - t * a) + W, p[1] - t * b]; };
  f.s2.style.clipPath = poly(lift, refl);
  strip(f.s2, W, 20 + 110 * k, ang + Math.PI, `linear-gradient(90deg,${s}${.25 * open}),rgba(255,255,255,${.22 * open}) 14%,${s}${.13 * open}) 42%,transparent)`);
}
function glide(tx, ty, ms, arc, done) {
  const [x0, y0] = fold.P || [W, fold.cy], t0 = performance.now(), f = fold; cancelAnimationFrame(raf);
  (function tick(t) {
    if (fold !== f) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
    bend(x0 + (tx - x0) * e, y0 + (ty - y0) * e + (f.cy ? -1 : 1) * Math.sin(Math.PI * e) * arc);
    if (k < 1) raf = requestAnimationFrame(tick); else done();
  })(t0);
}
/* In one-page view, going back lets the previous sheet unroll from the left. */
const rev = f => !two && f.dir < 0;
function finish(yes, ms) {
  const f = fold, target = (yes !== rev(f)) ? -W : W, dist = Math.abs(target - (f.P ? f.P[0] : W)) / (2 * W);
  f.closing = true; if (yes) { swish(); if (two) book.style.transform = `translateX(${shift(f.to.c)}px)`; }
  return new Promise(r => glide(target, f.cy, ms || 220 + 480 * dist, H * .11 * dist, () => { if (yes) cur = f.to; show(); r(); }));
}
function turnTo(dir, to) { begin(dir, to); fold.P = [rev(fold) ? -W + 2 : W, H]; bend(...fold.P); return finish(true); }
let wait = false;
function pauseFold() { if (fold && !fold.closing) { cancelAnimationFrame(raf); show(); } }
async function turn(dir) {
  if (wait) return; if (fold) { if (fold.closing) { cancelAnimationFrame(raf); cur = fold.to; show(); } else if (fold.dir === dir) return finish(true); else show(); }
  let to = near(dir); if (to === false) return;
  if (to === null) { wait = true; const b = setTimeout(() => load(T.loading), 300); try { await ready(cur.c + dir); } catch { toast(T.fail); } clearTimeout(b); load(); wait = false; to = near(dir); if (!to) return; }
  if (!flipOn || calm.matches) { cur = to; show(); } else await turnTo(dir, to);
}
let ac;
function swish() {
  if (!sound) return; try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const n = ac.sampleRate * .38, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * Math.pow(t, .6)), 3) * (.5 + .5 * Math.random()); }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(1400, ac.currentTime); f.frequency.linearRampToValueAtTime(3600, ac.currentTime + .3); f.Q.value = .7; g.gain.value = .16; s.buffer = b; s.connect(f).connect(g).connect(ac.destination); s.start();
  } catch { /* no audio */ }
}

/* ---------- Mouse, touch, keyboard ---------- */
let drag = null;
const loc = e => { const r = book.getBoundingClientRect(); return [e.clientX - r.left - (two ? W : 0), e.clientY - r.top]; };
const edgeDir = (x, y) => { if (y < -10 || y > H + 10) return 0; const z = dev === 'phone' ? W * .17 : Math.min(58, W * .1); if (two) return x > W - z && x < W + 12 ? 1 : x < -W + z && x > -W - 12 ? -1 : 0; return x > W - z ? 1 : x < z ? -1 : 0; };
const canFold = () => flipOn && !calm.matches;
stage.addEventListener('pointerdown', e => {
  const link = !!e.target.closest('button,a,input'); if (e.button || (link && e.pointerType === 'mouse') || (fold && fold.closing)) return;
  const [x, y] = loc(e), dir = edgeDir(x, y); if (e.pointerType === 'mouse' && !dir && dev !== 'phone') return;
  if (e.pointerType === 'mouse' && dir) e.preventDefault();
  drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t: performance.now(), dir, on: false, link, touch: e.pointerType !== 'mouse', top: y < H * .4 };
});
addEventListener('pointermove', e => {
  if (!drag) { if (e.pointerType === 'mouse') peek(e); return; }
  if (e.pointerId !== drag.id) return; const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
  if (!drag.on) {
    if (!drag.touch && !drag.dir) return;
    if (Math.hypot(dx, dy) < 9) return; if (drag.touch && (Math.abs(dy) > Math.abs(dx) || String(getSelection()))) { drag = null; return; }
    const dir = dx < 0 ? 1 : -1, to = near(dir); drag.dir = dir;
    if (!to || !canFold()) { drag.swipe = dir; drag.on = true; return; }
    if (!fold || fold.dir !== dir) begin(dir, to, drag.top);
    drag.on = true; drag.gx = rev(fold) ? -W - (dx) : 0;
  }
  if (!fold) return; let [x, y] = loc(e); x *= fold.m;
  if (drag.touch) { const p = Math.max(-1, Math.min(1, dx / (W * .8))) ; x = rev(fold) ? -W + 2 * W * Math.max(0, p) : W - 2 * W * Math.max(0, -p * fold.dir); if (two && fold.dir < 0) x = W - 2 * W * Math.max(0, p); y = fold.cy + dy * .6 + (fold.cy ? -1 : 1) * 24; }
  bend(x, y); drag.v = e.movementX;
}, { passive: true });
const drop = e => {
  if (!drag || e.pointerId !== drag.id) return; const g = drag; drag = null; if (g.link && !g.on) return;
  if (g.on && g.swipe) return void turn(g.swipe);
  if (g.on && fold) { const dx = e.clientX - g.x0, fast = performance.now() - g.t < 320 && Math.abs(dx) > 28, right = Math.sign(dx) === -fold.dir; const x = fold.P[0]; finish(e.type !== 'pointercancel' && right && (fast || (rev(fold) ? x > -W * .55 : x < W * .55))); return; }
  if (!g.on && !g.dir && dev === 'phone' && e.type === 'pointerup' && performance.now() - g.t < 450 && !String(getSelection()) && $('#set').hidden && seq[cur.c].file && !e.target.closest?.('.spoil:not(.open)')) { bars(!document.body.classList.contains('bars')); return; }
  if (!g.on && g.dir && e.type === 'pointerup' && !String(getSelection())) { if (fold && !fold.closing && fold.dir === g.dir) finish(true); else turn(g.dir); }
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
function peek(e) {   // lift the corner a little when the mouse is near the edge
  if (!canFold() || !two) return; const inside = e.target instanceof Node && stage.contains(e.target); const [x, y] = loc(e), dir = inside ? edgeDir(x, y) : 0;
  stage.style.cursor = dir && near(dir) !== false ? 'pointer' : '';
  if (fold) { if (fold.closing) return; if (dir !== fold.dir) { finish(false, 180); return; } bend(Math.min(W - 26, x * fold.m - 22), fold.cy + (fold.cy ? -34 : 34)); return; }
  if (dir && !(e.target.closest && e.target.closest('button,a'))) { const to = near(dir); if (to) { begin(dir, to, y < H * .4); glide(W - 40, fold.cy + (fold.cy ? -34 : 34), 160, 0, () => {}); } }
}
let wh = 0, wt = 0, slid = 0;
stage.addEventListener('wheel', e => {
  if (e.ctrlKey) return; const n = performance.now(); let sl = e.target.closest('.slide'); while (sl && sl.scrollHeight <= sl.clientHeight + 2) sl = sl.parentElement.closest('.slide');
  if (sl && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) { if (e.deltaY > 0 ? sl.scrollTop < sl.scrollHeight - sl.clientHeight - 2 : sl.scrollTop > 1) { slid = n; wh = 0; return; } if (n - slid < 700) { slid = n; wh = 0; return; } }
  if (n - wt < 650) { wh = 0; return; }
  wh += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; clearTimeout(wheelT); wheelT = setTimeout(() => wh = 0, 200);
  if (Math.abs(wh) > 70) { const d = wh > 0 ? 1 : -1; wh = 0; wt = n; turn(d); }
}, { passive: true });
let wheelT;
addEventListener('keydown', e => {
  if (document.body.matches('.running,.quizon,.cabon')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && document.activeElement !== $('#q')) { e.preventDefault(); openFind(); return; }
  if (e.key === 'Tab' && dev === 'phone') bars(true);
  if (e.key === 'Escape') { if (!$('#set').hidden) toggleSet(false); else if (document.body.classList.contains('side') && drawer()) setSide(false); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input')) return;
  const k = e.key; if (k === ' ' && e.target.closest('button,a')) return;
  if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) { e.preventDefault(); turn(1); }
  else if (k === 'ArrowLeft' || k === 'PageUp' || k === ' ') { e.preventDefault(); turn(-1); }
  else if (k === 'Home') go(0); else if (k === 'End') go(seq.length - 1); else if (k === '/') { e.preventDefault(); openFind(); }
});

/* ---------- Topic list ---------- */
const openCh = new Set();
const CHEV = '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';
function drawList() {
  if (hits) return drawHits(); const sd = solved(), dn = Object.keys(sd).length; let h = ''; const bm = store.get('marks', []).filter(m => m.l === lang);
  if (bm.length) h += `<h2>${T.bm}</h2>` + bm.map(m => `<div class="bm"><a href="#${m.l}/${m.id}/${m.b}">${esc(m.t)}<small>${esc(m.h || '')}</small></a></div>`).join('');
  h += `<h2>${T.contents}</h2>`;
  seq.forEach((c, i) => {
    if (c.kind !== 'ch') return; const p = parts[c.part]; if (p.first === i) h += `<h2>${esc(p.title)}</h2>`;
    const op = openCh.has(c.id), tx = texts[DIR[lang] + c.file], hd = !tx ? [] : op || reads[lang + c.id] ? parse(c, lang).heads : /\n##+ /.test(tx) ? [0] : [];
    h += `<div class="ch" data-c="${i}"><a href="#${lang}/${c.id}"><b>${c.n}</b><span>${esc(c.title)}${/^31-/.test(c.id) && dn ? `<small>${dn} / 100</small>` : ''}${quizBest(c.id) ? `<small>Quiz ${quizBest(c.id).join(' / ')}</small>` : ''}</span></a>${hd.length ? `<button data-x="${c.id}" aria-expanded="${op}" aria-label="${esc(c.title)}">${CHEV}</button>` : ''}</div>`;
    if (op && hd.length) h += `<ul class="sec" data-c="${i}">${hd.map(x => `<li class="l${x.l}"><a href="#${lang}/${c.id}/~${x.s}" data-s="${esc(x.s)}"${/^31-/.test(c.id) && sd[parseInt(x.t)] && /^\d+\. /.test(x.t) ? ' class="ok"' : ''}>${esc(x.t)}</a></li>`).join('')}</ul>`;
  });
  list.innerHTML = h; mark();
}
let spied = -1, aim = null;   // aim: the topic that was clicked
function mark() {   // highlight where the reader is
  if (hits) return; $$('#list .on').forEach(x => x.classList.remove('on')); const L = laid[cur.c]; if (!L) return;
  const r = list.querySelector(`.ch[data-c="${cur.c}"]`); if (!r) return; r.classList.add('on'); let last = r;
  let s = null; for (const [k, v] of Object.entries(L.slugPage)) if (v <= cur.i + (two ? 1 : 0) && list.querySelector(`.sec[data-c="${cur.c}"] a[data-s="${CSS.escape(k)}"]`)) { if (s === null || v <= cur.i || L.slugPage[s] < cur.i) s = k; }
  if (aim && L.slugPage[aim] >= cur.i && L.slugPage[aim] < cur.i + step() && list.querySelector(`.sec[data-c="${cur.c}"] a[data-s="${CSS.escape(aim)}"]`)) s = aim;
  if (s !== null) { const a = list.querySelector(`.sec[data-c="${cur.c}"] a[data-s="${CSS.escape(s)}"]`); a.classList.add('on'); last = a; }
  const a = last.getBoundingClientRect(), b = list.getBoundingClientRect(); if (a.top < b.top + 10 || a.bottom > b.bottom - 10) list.scrollTop += a.top - b.top - b.height * .35;
}
function spy() { if (cur.c !== spied) { spied = cur.c; if (seq[cur.c].kind === 'ch') { openCh.clear(); openCh.add(seq[cur.c].id); } if (!hits) drawList(); } else mark(); }
list.addEventListener('click', e => {
  const x = e.target.closest('[data-x]'); if (x) { const k = x.dataset.x; openCh.has(k) ? openCh.delete(k) : openCh.add(k); const y = list.scrollTop; drawList(); list.scrollTop = y; list.querySelector(`[data-x="${k}"]`)?.focus(); return; }
  const r = e.target.closest('.res'); if (r) jump(+r.dataset.i, true);
});
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); if (drawer()) setSide(false); route(a.getAttribute('href'), true); return; }
  const t = e.target;
  if (t.closest('.copy')) { const b = t.closest('.copy'), done = () => { b.textContent = T.copied; setTimeout(() => b.textContent = T.copy, 1500); }; const src = b.closest('pre').dataset.src; (navigator.clipboard ? navigator.clipboard.writeText(src) : Promise.reject()).catch(() => { const x = el('textarea'); x.value = src; document.body.append(x); x.select(); document.execCommand('copy'); x.remove(); }).then(done); return; }
  const rb = t.closest('.run,button[data-try]'); if (rb && !rb.closest('.spoil:not(.open)')) { const o = runs[lang + (rb.dataset.run || 'try-' + rb.dataset.try)]; if (o) { pauseFold(); tools.then(() => window.STRun.open({ ...o, ...(o.hmi ? { visu: () => o.hmi === 1 ? (o.pg ? window.STVisu.PG[o.pg]() : window.STVisu.PAGES.motor()) : window.STVisu.page([]) } : {}), ...(rb.dataset.try && o.mach ? { code: window.STCheck.blank(o.sol, window.STMachine.M[o.mach].d) } : rb.dataset.try && o.ex ? { code: window.STCheck.starter(o.ex, o.sol) } : {}), lang, auto: !!rb.dataset.run || !!o.auto })); } return; }
  if (t.closest('[data-cab]')) { const [c, kind] = t.closest('[data-cab]').dataset.cab.split(' '); pauseFold(); tools.then(() => window[c === 'Scan' ? 'STScan' : 'STCabinet'].open({ lang, kind })); return; }
  const qb = t.closest('[data-quiz]'); if (qb) { const i = seq.findIndex(c => c.id === qb.dataset.quiz), c = seq[i]; pauseFold(); tools.then(() => { window.STQuiz.open({ ch: c.id.slice(0, 2), title: `${c.n}. ${c.title}`, lang, next: seq[i + 1]?.kind === 'ch' ? async () => { await settled(); go(i + 1, {}, true); } : null }); }); return; }
  const dn = t.closest('[data-done]'); if (dn) return setDone(+dn.dataset.done, dn.getAttribute('aria-pressed') !== 'true'); const xb = t.closest('[data-ex]:is(button)'); if (xb) return goEx(+xb.dataset.ex);
  const g = t.closest('.spb')?.dataset.g || t.closest('.spoil:not(.open)')?.dataset.g; if (g) return reveal(g);
  const act = t.closest('[data-act]')?.dataset.act; if (act) { const p = store.get('pos.' + lang, null); if (act === 'cont' && p) go(Math.max(1, seq.findIndex(c => c.id === p.id)), { b: p.b }); else if (act === 'other') setLang(lang === 'en' ? 'hi' : 'en'); else if (act === 'inst') toggleSet(true, 'inst'); else if (act === 'toc') go(1); else turn(1); return; }
  const tb = t.closest('[data-go]'); if (tb) go(+tb.dataset.go);
  if (!$('#set').hidden && !t.closest('#set,#bSet,#bTheme')) toggleSet(false);
});
function reveal(g, on) {
  laid[cur.c].pages.forEach(p => p?.querySelectorAll(`[data-g="${g}"]`).forEach(x => { if (x.classList.contains('spb') && !x.dataset.done) { x.textContent = (on ?? !x.dataset.o) ? T.hide : T.sol; (on ?? !x.dataset.o) ? x.dataset.o = 1 : delete x.dataset.o; } else x.classList.toggle('open', on)}));
}
document.addEventListener('change', e => { const k = e.target.dataset?.tick; if (k) { const d = store.get('ticks', {}); e.target.checked ? d[k] = 1 : delete d[k]; store.set('ticks', d); Object.keys(reads).forEach(r => reads[r].blocks.forEach(b => b.querySelectorAll?.(`[data-tick="${k}"]`).forEach(x => x.toggleAttribute('checked', e.target.checked)))); } });

/* ---------- Find ---------- */
let hits = null, hi = -1, hitRe = null; const CAP = 400;
function runFind() {
  const q = $('#q').value.replace(/\s+/g, ' ').trim(); hi = -1;
  if (!q || (q.length < 2 && !$('#qWord').checked)) { hits = null; hitRe = null; $('.qnav').hidden = true; $('#mini').hidden = true; drawList(); paintHits(); return; }
  const s = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), w = $('#qWord').checked;
  hitRe = new RegExp(w ? `(?<![\\p{L}\\p{N}_])${s}(?![\\p{L}\\p{N}_])` : s, 'gu' + ($('#qCase').checked ? '' : 'i'));
  hits = []; hits.n = 0;
  seq.forEach((c, ci) => { if (c.kind !== 'ch' || !texts[DIR[lang] + c.file]) return; for (const x of parse(c, lang).idx) { const m = x.t.match(hitRe); if (m) { hits.n += m.length; m.forEach((_, k) => hits.push({ c: ci, b: x.b, h: x.h, t: x.t, k })); } } });
  $('.qnav').hidden = !hits.length; drawHits(); paintHits();
}
function snip(h) {
  let k = 0, at = null; for (const m of h.t.matchAll(hitRe)) if (k++ === h.k) { at = m; break; } if (!at) return '';
  const a = Math.max(0, at.index - 34), b = at.index + at[0].length; return (a ? '…' : '') + esc(h.t.slice(a, at.index)) + '<mark>' + esc(at[0]) + '</mark>' + esc(h.t.slice(b, b + 70)) + (h.t.length > b + 70 ? '…' : '');
}
function count() { const t = hits ? (hi >= 0 ? T.of(hi + 1, hits.length) : T.places(hits.length)) : ''; $('#qCount').textContent = t; $('#mCount').textContent = t; }
function drawHits() {
  if (!hits.length) { list.innerHTML = `<p class="empty">${esc(T.none($('#q').value.trim()))}</p>`; $('#mini').hidden = true; return; }
  let last = -1, o = ''; hits.slice(0, CAP).forEach((h, i) => { const c = seq[h.c]; if (h.c !== last) { o += `<h2>${c.n}. ${esc(c.title)}</h2>`; last = h.c; } o += `<button class="res${i === hi ? ' on' : ''}" data-i="${i}">${h.h ? `<strong>${esc(h.h)}</strong>` : ''}${snip(h)}</button>`; });
  if (hits.length > CAP) o += `<p class="empty">${T.more(CAP)}</p>`; list.innerHTML = o; list.scrollTop = 0; count();
}
async function jump(i, close) {
  if (!hits?.length) return; hi = (i + hits.length) % hits.length; const h = hits[hi]; count(); $('#mini').hidden = false;
  $$('.res.on').forEach(x => x.classList.remove('on')); const r = list.querySelector(`.res[data-i="${hi}"]`); if (r) { r.classList.add('on'); r.scrollIntoView({ block: 'nearest' }); }
  if (close && drawer()) setSide(false);
  const L = await ready(h.c).catch(() => null); if (!L) return;
  // A long block can run over several pages: count matches until the right one.
  let k = 0, pg = L.blockPage[h.b] ?? 0;
  for (let p = pg; p < L.pages.length; p++) { const n = L.pages[p]?.querySelector(`[data-b="${h.b}"]`); if (!n) { if (p > pg) break; continue; } const m = (plain(n).match(hitRe) || []).length; if (h.k < k + m) { pg = p; break; } k += m; }
  const far = h.c !== cur.c || norm(pg) !== cur.i; const g = L.pages[pg]?.querySelector(`[data-b="${h.b}"].spoil:not(.open)`)?.dataset.g;
  if (far) await go(h.c, { page: pg }); else paintHits(); if (g) { reveal(g, true); }
  const nb = L.pages[pg]?.querySelector(`[data-b="${h.b}"]`), sl = nb && (nb.querySelector('.slide') || nb.closest('.slide')); if (sl) { const { s: tx, map } = plain(nb, true), m = [...tx.matchAll(hitRe)][h.k]; let q = m && m.index; while (m && q < map.length && !map[q]) q++; if (m && map[q]) { const rg = new Range(); rg.setStart(...map[q]); rg.collapse(true); const y = rg.getBoundingClientRect().top, bx = sl.getBoundingClientRect(); if (y < bx.top + 44 || y > bx.bottom - 40) sl.scrollTop += y - bx.top - bx.height * .4; } }
}
function paintHits() {
  if (!window.Highlight || !CSS.highlights) return; CSS.highlights.delete('hit'); if (!hitRe || !hits?.length || !laid[cur.c]) return; const rs = [];
  book.querySelectorAll('.page .body').forEach(b => { const { s, map } = plain(b, true); for (const m of s.matchAll(hitRe)) { let a = m.index, z = a + m[0].length - 1; while (a < z && !map[a]) a++; while (z > a && !map[z]) z--; if (!map[a] || !map[z]) continue; const r = new Range(); r.setStart(...map[a]); r.setEnd(map[z][0], map[z][1] + 1); rs.push(r); } });
  if (rs.length) CSS.highlights.set('hit', new Highlight(...rs));
}
let qt; $('#q').addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(runFind, 160); });
$('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(qt); if (!hits) runFind(); if (hits?.length) { jump(hi + (e.shiftKey ? -1 : 1), true); if (drawer()) e.target.blur(); } } });
['qWord', 'qCase'].forEach(i => $('#' + i).addEventListener('change', runFind));
$$('.qNext').forEach(b => b.onclick = () => jump(hi + 1)); $$('.qPrev').forEach(b => b.onclick = () => jump(hi < 0 ? hits.length - 1 : hi - 1));
$('#mClose').onclick = () => { $('#q').value = ''; runFind(); };
function openFind() { setSide(true); setTimeout(() => { $('#q').focus(); $('#q').select(); }, 60); }

/* ---------- Bars, bookmarks, settings ---------- */
function setSide(on) {
  const was = document.body.classList.contains('side'); document.body.classList.toggle('side', on); side.inert = !on; $('#bMenu').setAttribute('aria-expanded', on);
  if (!drawer()) { store.set('side', on); if (was !== on) { relayout(); } }
}
$('#bMenu').onclick = () => setSide(!document.body.classList.contains('side'));
$('#bClose').onclick = $('#scrim').onclick = () => setSide(false);
$('#bRun').onclick = async () => (await tools, window.STRun).open({ code: START, title: T.blank, key: 'blank', lang });
$('#bFind').onclick = openFind; $('#bPrev').onclick = () => turn(-1); $('#bNext').onclick = () => turn(1);
if (document.documentElement.requestFullscreen) $('#bFull').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); else $('#bFull').hidden = true;
const findMark = () => { const c = seq[cur.c], L = laid[cur.c]; return c.file && store.get('marks', []).find(m => m.l === lang && m.id === c.id && norm(m.b < 0 ? 0 : pageOf(L, m.b)) === cur.i); };
$('#bMark').onclick = () => {
  const c = seq[cur.c]; let m = store.get('marks', []); const f = findMark();
  if (f) m = m.filter(x => !(x.l === f.l && x.id === f.id && x.b === f.b));
  else { const b = here(), x = parse(c, lang).idx[Math.max(0, Math.floor(b))]; m.push({ l: lang, id: c.id, b, t: c.n ? `${c.n}. ${c.title}` : c.title, h: b < 0 ? '' : x?.h || '' }); }
  store.set('marks', m); $('#bMark').setAttribute('aria-pressed', !f); toast(f ? T.unmarked : T.marked); if (!hits) drawList();
};
let tt; function toast(m, ms = 2200) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); }
/* ---------- Install as an app ---------- */
let ask = null; const isApp = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
document.body.classList.toggle('isapp', isApp());
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (!$('#set').hidden && panel === 'inst') drawSet(); });
addEventListener('appinstalled', () => { ask = null; document.body.classList.add('isapp'); toggleSet(false); toast(T.instd, 4000); });
/* The steps by hand, for browsers that do not let a page ask. */
function howTo() {
  const u = navigator.userAgent, ios = /iP(hone|ad|od)/.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), hi = lang === 'hi';
  if (ios) return hi ? ['Safari me neeche (iPad par upar) Share button dabao: box se upar jaata arrow.', '“Add to Home Screen” chuno. Na dikhe to list neeche scroll karo.', 'Upar “Add” dabao.'] : ['In Safari, tap the Share button at the bottom (iPad: at the top). It is a box with an arrow pointing up.', 'Choose “Add to Home Screen”. Scroll down the list if you do not see it.', 'Tap “Add” at the top.'];
  if (/Android/.test(u)) return hi ? ['Browser ka menu kholo (teen dot).', '“Install app” ya “Add to Home screen” chuno.', '“Install” ya “Add” dabao.'] : ['Open the browser menu (three dots).', 'Choose “Install app” or “Add to Home screen”.', 'Tap “Install” or “Add”.'];
  if (/Macintosh/.test(u) && /Safari/.test(u) && !/Chrom|Edg/.test(u)) return hi ? ['Menu bar me File kholo.', '“Add to Dock” chuno.'] : ['Open File in the menu bar.', 'Choose “Add to Dock”.'];
  if (/Firefox/.test(u)) return hi ? ['Firefox PC par app install nahi karta. Ye page Chrome ya Edge me kholo.', 'Address bar ke right me install icon dabao.'] : ['Firefox on a PC cannot install apps. Open this page in Chrome or Edge.', 'Click the install icon at the right end of the address bar.'];
  return hi ? ['Address bar ke right me install icon dabao.', 'Icon na dikhe to browser menu (teen dot) me “Install” dhundho. App pehle se install ho to “Open in app” dikhega.'] : ['Click the install icon at the right end of the address bar.', 'If there is no icon, look for “Install” in the browser menu (three dots). “Open in app” means that it is installed already.'];
}
let panel = 'text';
function toggleSet(on, which = panel) {
  if (on) { panel = which; drawSet(); } $('#set').hidden = !on; if (on) $('#set').scrollTop = 0;
  $('#bSet').setAttribute('aria-expanded', on && panel === 'text'); $('#bTheme').setAttribute('aria-expanded', on && panel === 'theme');
}
$('#bSet').onclick = () => toggleSet($('#set').hidden || panel !== 'text', 'text');
$('#bTheme').onclick = () => toggleSet($('#set').hidden || panel !== 'theme', 'theme');
function drawSet() {
  const head = t => `<h2>${t}<button class="ib" data-close aria-label="${T.close}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></h2>`, S = $('#set');
  if (panel === 'theme') {
    const sw = d => `<div class="sw">${Object.entries(THEMES).filter(x => x[1][1] === d).map(([k, v]) => `<button data-t="${k}" aria-pressed="${k === themeId}"><i style="background:${v[4]}"><span class="pg" style="background:${v[6]};color:${v[7]};border-color:${v[2]}">Aa</span></i>${v[0]}</button>`).join('')}</div>`;
    S.innerHTML = head(T.themes) + `<h3>${T.light}</h3>${sw(0)}<h3>${T.dark}</h3>${sw(1)}` + (dev === 'phone' ? '' : `<h3>${T.bg}</h3><div class="sw">${Object.entries(BGS).map(([k, v]) => `<button data-bg="${k}" aria-pressed="${k === bgId}"><i></i>${v[0]}</button>`).join('')}</div>`);
    S.querySelectorAll('[data-bg]').forEach(b => b.firstChild.style.background = BGS[b.dataset.bg][1] || 'var(--desk)');
  } else if (panel === 'inst') S.innerHTML = head(T.insth) + `<p>${T.instw}</p>` + (ask ? `<button class="insb" data-ins>${T.instb}</button>` : `<ol>${howTo().map(x => `<li>${x}</li>`).join('')}</ol>`);
  else S.innerHTML = head(T.set) + `<div class="r"><span>${T.size}</span><div class="seg"><button data-z="-1" aria-label="${T.size} -">A−</button><button data-z="1" aria-label="${T.size} +">A+</button></div></div><label class="r"><span>${T.flip}</span><input type="checkbox" id="sFlip" ${flipOn ? 'checked' : ''}></label><label class="r"><span>${T.sound}</span><input type="checkbox" id="sSound" ${sound ? 'checked' : ''}></label><button class="insb" data-act2="inst">${T.inst}</button>${dev === 'pc' ? `<small>${T.keys}</small>` : ''}`;
}
$('#set').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
  if ('close' in b.dataset) { toggleSet(false); return; }
  if (b.dataset.act2) return toggleSet(true, 'inst');
  if ('ins' in b.dataset) { const p = ask; ask = null; if (p) { p.prompt(); p.userChoice.then(() => drawSet()).catch(() => {}); toggleSet(false); } return; }
  if (b.dataset.z) { const z = Math.max(-2, Math.min(5, zoom + +b.dataset.z)); if (z !== zoom) { zoom = z; store.set('zoom', z); relayout(true); } }
  if (b.dataset.t || b.dataset.bg) {
    theme(b.dataset.t || themeId, b.dataset.bg || bgId); store.set('theme', themeId); store.set('bg', bgId);
    $$('#set [aria-pressed]').forEach(x => x.setAttribute('aria-pressed', x.dataset.t ? x.dataset.t === themeId : x.dataset.bg === bgId));
  }
});
$('#set').addEventListener('change', e => { if (e.target.id === 'sFlip') store.set('flip', flipOn = e.target.checked); if (e.target.id === 'sSound') { store.set('sound', sound = e.target.checked); swish(); } });
$('#range').addEventListener('input', e => { const [c, i] = locate(+e.target.value), t = $('#tip'); t.textContent = `${T.page} ${e.target.value}: ${seq[c].title}`; t.style.left = Math.min(92, Math.max(8, 100 * e.target.value / total)) + '%'; t.classList.add('on'); });
$('#range').addEventListener('change', e => { $('#tip').classList.remove('on'); const [c, i] = locate(+e.target.value); keep = true; go(c, { page: i }).then(() => keep = false); });
['blur', 'pointerup'].forEach(x => $('#range').addEventListener(x, () => $('#tip').classList.remove('on')));
function locate(n) { let c = 1; for (let k = 1; k < seq.length - 1; k++) if (starts[k] <= n) c = k; return [c, n - starts[c]]; }
function labels() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'hi-Latn'; $('#qLabel').textContent = T.find; $('#q').placeholder = T.ph; $('#qWord').nextSibling.textContent = T.word; $('#qCase').nextSibling.textContent = T.kase;
  const L = { bMenu: T.menu, bFind: T.find, bMark: T.mark, bSet: T.set, bTheme: T.themes, bRun: T.play, bFull: T.full, bClose: T.close, mClose: T.close }; for (const k in L) { $('#' + k).setAttribute('aria-label', L[k]); $('#' + k).title = L[k]; }
  const S = { bMenu: T.topics, bFind: T.findS, bMark: T.markS, bTheme: T.themes, bSet: T.text }; for (const k in S) $('#' + k).dataset.lb = S[k];
  $$('.qPrev').forEach(b => b.setAttribute('aria-label', T.prev)); $$('.qNext').forEach(b => b.setAttribute('aria-label', T.next)); $('#range').setAttribute('aria-label', T.slider);
  $('#bPrev span').textContent = T.prev; $('#bNext span').textContent = T.next; $('#bPrev').setAttribute('aria-label', T.prev); $('#bNext').setAttribute('aria-label', T.next);
  $$('.lang button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.lang === lang); b.onclick = () => setLang(b.dataset.lang); }); drawSet();
}

/* ---------- Start, language, resizing ---------- */
async function setLang(l) { if (l === lang) return; const c = seq[cur.c], b = c.file ? here() : null; await useLang(l); knownNumbers(); const i = Math.max(0, seq.findIndex(x => x.id === c.id)); await go(i, { b, quiet: true }, false); background(); }
async function useLang(l) {
  let r; try { r = await openLang(l); } catch { toast(T.fail); throw 0; }
  lang = l; T = UI[l]; store.set('lang', l); ver++; laid = {}; starts = []; total = 0; spied = -1; seq = r.S; parts = r.P; $('#range').disabled = true; $('#q').value = ''; hits = null; hitRe = null; $('.qnav').hidden = true; $('#mini').hidden = true; labels();
}
function relayout(force) {
  const w = W, h = H, t = two; size(); if (!force && w === W && h === H && t === two) return; if (!laid[cur.c]) return;
  const c = cur.c, b = seq[c].file ? here() : null; cancelAnimationFrame(raf); fold = null; drag = null; ver++; laid = {}; starts = []; total = 0; $('#range').disabled = true;
  knownNumbers(); book.classList.add('inst'); layout(c); go(c, { b, quiet: true }, false).then(() => requestAnimationFrame(() => book.classList.remove('inst'))); background();
}
/* Page numbers of the last visits, so that the book does not have to be measured again on the same screen. */
const numKey = () => [lang, W, H, two ? 2 : 1, dev, zoom, devicePixelRatio, Object.values(FILES).join('').slice(0) && hash(JSON.stringify(FILES) + (document.querySelector('link[rel=stylesheet]').href + [...document.scripts].map(x => x.src).filter(x => /book\.js/.test(x))).replace(/.*?book\//g, ''))].join('|');
const setNumbers = n => { let k = 1; starts = seq.map((c, i) => { const a = k; if (c.file) k += n[i]; return a; }); total = k - 1; $('#range').max = total; $('#range').disabled = false; };
function knownNumbers() { const n = store.get('pages', {})[numKey()]; if (!n || n.length !== seq.length) return false; setNumbers(n); return true; }
let bg = 0, bgOn = false;
const SLICE = 9;   // ms of work at a time; then the phone can react to the finger
/* Quietly, in small steps: first the chapters beside the open one, then, if the page numbers are not known, all others. */
async function background() {
  const me = ++bg, v = ver, gone = () => me !== bg || v !== ver, pause = ms => new Promise(r => setTimeout(r, fold ? 120 : ms || 5)); bgOn = true;
  try {
    let known = total > 0; const all = getAll(); all.catch(() => {});
    const lay = async i => {
      const c = seq[i]; if (laid[i]) return true; if (c.file) { await getText(DIR[lang] + c.file); if (gone()) return false; await pause(); if (gone()) return false; if (!laid[i]) await drawMissing(parse(c, lang).blocks); }
      const g = steps(i); for (;;) { const t = performance.now(); let x; do x = g.next(); while (!x.done && performance.now() - t < SLICE); if (x.done) break; do await pause(); while (fold); if (gone() || laid[i]) { g.return(); if (gone()) return false; break; } }
      if (total && c.file && known && laid[i].pages.length !== (starts[i + 1] ?? total + 1) - starts[i]) { known = false; starts = []; total = 0; }   // the saved numbers do not fit any more
      return true;
    };
    const next = () => [cur.c + 1, cur.c - 1].find(i => seq[i] && !laid[i]) ?? (known ? undefined : seq.findIndex((_, i) => !laid[i]));
    await pause(); if (gone()) return;
    for (let i; (i = next()) !== undefined && i >= 0;) { while (fold) await pause(); if (gone() || !await lay(i)) return; }
    if (!known) { const n = seq.map((c, i) => c.file ? laid[i].pages.length : 0); setNumbers(n); const P = store.get('pages', {}), k = numKey(); delete P[k]; const e = Object.entries(P).slice(-5); store.set('pages', Object.fromEntries([...e, [k, n]])); while (fold) await pause(); if (gone()) return; show(); }
    await all; if (gone()) return; if (!hits) drawList(); await tools; if (gone()) return; document.body.dataset.ready = total;
    for (const c of seq) if (c.file && !reads[lang + c.id]) { await pause(40); while (fold) await pause(); if (gone()) return; parse(c, lang); }   // for the search
  } catch (e) { if (!(e instanceof TypeError) && !/ \d{3}$/.test(e.message)) throw e; } finally { if (me === bg) bgOn = false; }
}
const getAll = () => Promise.all(seq.filter(c => c.file).map(c => getText(DIR[lang] + c.file)));
/* The code runner is loaded after the first page, because the book can be read without it. */
let gotTools; const tools = new Promise(r => { gotTools = r; });
function loadTools() { const L = $$('script[type=late]'); if (!L.length) return gotTools(); let n = L.length; for (const x of L) { const q = document.createElement('script'); q.async = false; q.src = x.getAttribute('src'); q.onload = q.onerror = () => { if (!--n) gotTools(); }; x.remove(); document.body.append(q); } }
async function route(h, push) {
  const m = decodeURIComponent(h).match(/^#(en|hi)(?:\/([\w-]+))?(?:\/(~)?(.+))?$/); if (!m) return go(0, {}, push);
  if (m[1] !== lang) { await useLang(m[1]); knownNumbers(); background(); } const i = Math.max(0, seq.findIndex(c => c.id === m[2]));
  return go(i, m[3] ? { slug: m[4] } : m[4] ? { b: m[4] } : {}, push);
}
/* The code runner and the quiz lie over the book. The back button of the phone closes them and stays on the page. */
let skip = false, owed = 0, extra = 0; const waits = [];   // skip: a step back is on its way; owed, extra: what to do after it
const push1 = () => history.pushState(null, '', location.href), back1 = () => { skip = true; history.back(); };
const settled = () => skip ? new Promise(r => waits.push(r)) : Promise.resolve();
addEventListener('st-opened', () => { if (skip) owed++; else push1(); });
addEventListener('st-closed', () => { if (owed) owed--; else if (skip) extra++; else back1(); });
addEventListener('popstate', () => {
  const B = document.body.classList;
  if (skip) { skip = false; if (extra) { extra--; back1(); return; } for (; owed; owed--) push1(); waits.splice(0).forEach(f => f()); return; }
  if (B.contains('running')) window.STRun.close(true); else if (B.contains('quizon')) window.STQuiz.close(true); else if (B.contains('scnon')) window.STScan.close(true); else if (B.contains('cabon')) window.STCabinet.close(true); else route(location.hash, false);
});
let rt, lastW = innerWidth; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (document.activeElement === $('#q') && innerWidth === lastW) return; lastW = innerWidth; relayout(); }, 160); });
(async () => {
  theme(themeId); labels(); load(T.loading);
  const h = location.hash.match(/^#(en|hi)\b/); if (h) { lang = h[1]; T = UI[lang]; }
  arrange(); if (!drawer() && store.get('side', true)) { document.body.classList.add('side'); side.inert = false; $('#bMenu').setAttribute('aria-expanded', true); }
  try {
    const at = location.hash.match(/^#(?:en|hi)\/(\d\d-[\w-]+)/), first = Promise.all([getText(DIR[lang] + 'README.md'), at ? getText(DIR[lang] + at[1] + '.md').catch(() => {}) : 0]);
    const [, d] = await Promise.all([first, fetch('book/diagrams/index.json' + (FILES['book/diagrams/index.json'] ? '?v=' + FILES['book/diagrams/index.json'] : '')).then(r => r.json()).catch(() => ({})), ...['400 16px Serif4', '600 16px Serif4', '700 16px Serif4', 'italic 16px Serif4', '400 16px Barlow', '600 16px Barlow', '700 16px Barlow', '400 16px Plex', '600 16px Plex'].map(f => document.fonts.load(f).catch(() => {}))]);
    dims = d; await useLang(lang);
  } catch { load(T.fail); return; }
  size(); knownNumbers(); await route(location.hash || '#' + lang, false); requestAnimationFrame(() => setTimeout(() => { loadTools(); background(); }));
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(async () => {
    // Save what this first visit already loaded, plus all chapters and diagrams, so the book opens offline.
    await tools; await getAll(); const c = await caches.open('st-book-2'), base = new URL('./', location.href).href;
    const u = new Set([base, base + 'book/st.wasm' + (FILES['book/st.wasm'] ? '?v=' + FILES['book/st.wasm'] : ''), ...['book/tcvisu.js', 'book/tcdata.json'].map(p => base + p + (FILES[p] ? '?v=' + FILES[p] : '')), ...PICS.map(m => base + `book/machines/${m}.svg`), ...$$('script[type=cab]').map(x => new URL(x.getAttribute('src'), base).href), ...['enc', 'fts', 'ifb', 'ifb_ec', 'fts_cable', 'drive', 'sew', 'sew-open'].map(m => base + `book/devices/${m}.webp`), ...Array.from({ length: 30 }, (_, i) => base + `book/hmi/${String(i + 1).padStart(2, '0')}.svg`), new URL(document.querySelector('meta[name=cm]').content, base).href, ...performance.getEntriesByType('resource').map(r => r.name).filter(n => n.startsWith(base)), ...seq.filter(x => x.file).map(x => { const p = DIR[lang] + x.file; return base + p + (FILES[p] ? '?v=' + FILES[p] : ''); }), ...Object.keys(FILES).filter(p => /quiz\//.test(p)).map(p => base + p + '?v=' + FILES[p]), ...Object.keys(dims).map(h => `${base}book/diagrams/${h}.svg`)]);
    for (const x of u) if (!await c.match(x)) await c.add(x).catch(() => {});
  }).catch(() => {});
})();
window.__book = { paint, runs, themes: THEMES, theme, state: () => ({ dev, cur, total, two, W, H, starts, lang, fold: !!fold }), laid: () => laid, seq: () => seq, parse, go, turn, size, bendAt: (d, x, y) => { begin(d, near(d)); bend(x, y); } };
})();
