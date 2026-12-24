/* Makes one plain web page for every chapter (docs/en and docs/hi) and docs/sitemap.xml, so that search engines find the chapters.
   The text comes from docs/english-docs and docs/hinglish-docs. update-version.sh runs this; do not edit the made pages. MIT License. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const marked = require('./docs/book/marked.js');
const SITE = 'https://araham7.github.io/twincat3-structured-text-guide/', REPO = 'https://github.com/Araham7/twincat3-structured-text-guide', D = path.join(__dirname, 'docs');
/* number: [title en, description en, title hi, description hi] */
const M = {
  1: ['PLC scan cycle explained for C programmers', 'Why a PLC program has no while(1) and no delay(): the TwinCAT 3 scan cycle explained with a diagram for people who know C.', 'PLC scan cycle kya hai', 'PLC me while(1) aur delay() kyun nahi hote: TwinCAT 3 ka scan cycle, diagram ke saath, unke liye jinhe C aati hai.'],
  2: ['TwinCAT 3 setup and your first program', 'Install TwinCAT 3, create a PLC project and run your first Structured Text program step by step, also without a PLC.', 'TwinCAT 3 setup aur pehla program', 'TwinCAT 3 install karo, PLC project banao aur pehla Structured Text program chalao, step by step, bina PLC ke bhi.'],
  3: ['C vs Structured Text cheat sheet', 'A side-by-side table of C and Structured Text (ST): assignment, comparison, loops, switch, functions, pointers and more.', 'C vs Structured Text cheat sheet', 'C aur Structured Text (ST) saath-saath ek table me: assignment, compare, loops, switch, functions, pointers.'],
  4: ['Comments in TwinCAT 3: // and (* *) with shortcuts', 'Single-line, multi-line and nested comments in TwinCAT 3 Structured Text, with the keyboard shortcuts to comment and uncomment.', 'TwinCAT 3 me comments aur shortcuts', 'TwinCAT 3 Structured Text me single-line, multi-line aur nested comments, keyboard shortcuts ke saath.'],
  5: ['Declaring variables in Structured Text (VAR)', 'How to declare variables in TwinCAT 3: VAR blocks, start values, constants, naming rules and the usual prefixes, with examples.', 'Structured Text me variables declare karna (VAR)', 'TwinCAT 3 me variables kaise declare karein: VAR, start value, constants, naam ke rules aur prefixes, examples ke saath.'],
  6: ['TwinCAT 3 data types: BOOL, INT, REAL, TIME and all others', 'Every TwinCAT 3 data type with size, range and example: BOOL, BYTE, WORD, INT, DINT, REAL, LREAL, STRING, TIME, DATE and more.', 'TwinCAT 3 data types: BOOL, INT, REAL, TIME', 'TwinCAT 3 ka har data type size, range aur example ke saath: BOOL, BYTE, WORD, INT, DINT, REAL, LREAL, STRING, TIME, DATE.'],
  7: ['Structured Text operators: MOD, AND_THEN, SHL, S=, R= and all others', 'All operators of TwinCAT 3 Structured Text one by one with examples: arithmetic, comparison, AND_THEN, XOR, SHL, ROL, SEL, LIMIT, MUX.', 'Structured Text operators: MOD, AND_THEN, SHL, S=, R=', 'TwinCAT 3 Structured Text ke saare operators ek-ek karke, examples ke saath: MOD, AND_THEN, XOR, SHL, ROL, SEL, LIMIT, MUX.'],
  8: ['Type conversion in TwinCAT: REAL_TO_INT, INT_TO_REAL', 'Convert types in Structured Text: REAL_TO_INT rounds, TRUNC cuts. How to fix the error "cannot convert REAL to INT" in TwinCAT 3.', 'TwinCAT me type conversion: REAL_TO_INT, INT_TO_REAL', 'Structured Text me type badalna: REAL_TO_INT round karta hai, TRUNC kaat-ta hai. "cannot convert" error kaise theek karein.'],
  9: ['IF, ELSIF and CASE in Structured Text with examples', 'IF, ELSIF, ELSE and CASE in TwinCAT 3 Structured Text with examples, and the differences from if and switch in C.', 'Structured Text me IF, ELSIF aur CASE', 'TwinCAT 3 me IF, ELSIF, ELSE aur CASE examples ke saath, aur C ke if aur switch se kya alag hai.'],
  10: ['FOR, WHILE and REPEAT loops in Structured Text', 'FOR, WHILE and REPEAT loops in TwinCAT 3 with examples, EXIT and CONTINUE, and why a long loop can stop a PLC.', 'Structured Text me FOR, WHILE aur REPEAT loops', 'TwinCAT 3 me FOR, WHILE aur REPEAT loops examples ke saath, EXIT aur CONTINUE, aur lamba loop PLC ko kyun rok sakta hai.'],
  11: ['Arrays in Structured Text (ARRAY OF)', 'One- and multi-dimensional arrays in TwinCAT 3: ARRAY[0..9] OF INT, start values, loops, limits and arrays of any length.', 'Structured Text me arrays (ARRAY OF)', 'TwinCAT 3 me arrays: ARRAY[0..9] OF INT, start values, loops, limits aur kisi bhi length ke array.'],
  12: ['STRUCT, ENUM, UNION and ALIAS in TwinCAT 3 (DUT)', 'Create your own data types (DUT) in TwinCAT 3: STRUCT, ENUM, UNION and ALIAS with Structured Text examples.', 'TwinCAT 3 me STRUCT, ENUM, UNION, ALIAS (DUT)', 'TwinCAT 3 me apne data types (DUT) banao: STRUCT, ENUM, UNION aur ALIAS, Structured Text examples ke saath.'],
  13: ['Strings in TwinCAT 3: CONCAT, LEFT, FIND, INT_TO_STRING', 'Work with STRING in Structured Text: length, CONCAT, LEFT, MID, FIND, REPLACE, INT_TO_STRING and special characters.', 'TwinCAT 3 me strings: CONCAT, LEFT, FIND', 'Structured Text me STRING: length, CONCAT, LEFT, MID, FIND, REPLACE, INT_TO_STRING aur special characters.'],
  14: ['PROGRAM vs FUNCTION vs FUNCTION_BLOCK in TwinCAT 3', 'When to use PROGRAM, FUNCTION or FUNCTION_BLOCK in TwinCAT 3, what an instance is and which one has memory. With examples.', 'PROGRAM, FUNCTION aur FUNCTION_BLOCK me fark', 'TwinCAT 3 me PROGRAM, FUNCTION aur FUNCTION_BLOCK kab use karein, instance kya hai aur memory kiski hoti hai. Examples ke saath.'],
  15: ['VAR_INPUT, VAR_OUTPUT, VAR_IN_OUT, VAR_GLOBAL explained', 'All variable scopes of TwinCAT 3 with examples: VAR, VAR_INPUT, VAR_OUTPUT, VAR_IN_OUT, VAR_GLOBAL, VAR_TEMP, VAR_STAT, PERSISTENT.', 'VAR_INPUT, VAR_OUTPUT, VAR_IN_OUT, VAR_GLOBAL', 'TwinCAT 3 ke saare variable scopes examples ke saath: VAR, VAR_INPUT, VAR_OUTPUT, VAR_IN_OUT, VAR_GLOBAL, VAR_TEMP, VAR_STAT.'],
  16: ['TON, TOF, TP timers, CTU counter and R_TRIG in TwinCAT 3', 'TwinCAT timer examples in Structured Text: TON, TOF and TP, the counters CTU and CTD, and edge detection with R_TRIG and F_TRIG.', 'TwinCAT timers TON, TOF, TP, counter CTU aur R_TRIG', 'TwinCAT timer examples Structured Text me: TON, TOF, TP, counters CTU aur CTD, aur R_TRIG, F_TRIG se edge detection.'],
  17: ['I/O mapping in TwinCAT 3 with AT %I* and %Q*', 'Connect Structured Text variables with EtherCAT terminals: AT %I*, AT %Q*, a global variable list and linking in TwinCAT 3.', 'TwinCAT 3 me I/O mapping: AT %I* aur %Q*', 'Structured Text ke variables ko EtherCAT terminals se jodo: AT %I*, AT %Q*, GVL aur linking, TwinCAT 3 me.'],
  18: ['State machine in Structured Text with CASE and ENUM', 'A complete TwinCAT 3 state machine example with CASE, ENUM and a TON timer: a traffic light, with timeouts and an error state.', 'Structured Text me state machine (CASE aur ENUM)', 'TwinCAT 3 me poora state machine example: CASE, ENUM aur TON timer se traffic light, timeout aur error state ke saath.'],
  19: ['Analog scaling, low-pass filter and PID in Structured Text', 'Scale a 0 to 10 V analog input in TwinCAT 3, smooth it with a filter and control it with a PID, with Structured Text code.', 'Analog scaling, filter aur PID Structured Text me', 'TwinCAT 3 me 0-10 V analog input scale karo, filter se smooth karo aur PID se control karo, Structured Text code ke saath.'],
  20: ['Pointers and references in TwinCAT 3 (POINTER TO, ADR)', 'POINTER TO, ADR, the ^ operator and REFERENCE TO in Structured Text, compared with C pointers, and what goes wrong most often.', 'TwinCAT 3 me pointers aur references (POINTER TO, ADR)', 'Structured Text me POINTER TO, ADR, ^ aur REFERENCE TO, C ke pointers se compare karke, aur aam galtiyan.'],
  21: ['Object-oriented programming (OOP) in TwinCAT 3', 'OOP in Structured Text: FUNCTION_BLOCK as a class, METHOD, PROPERTY, INTERFACE, EXTENDS and IMPLEMENTS, compared with C++.', 'TwinCAT 3 me OOP: METHOD, PROPERTY, INTERFACE', 'Structured Text me OOP: FUNCTION_BLOCK class ki tarah, METHOD, PROPERTY, INTERFACE, EXTENDS, IMPLEMENTS, C++ se compare karke.'],
  22: ['FB_init, FB_exit and Online Change in TwinCAT 3', 'FB_init, FB_reinit and FB_exit are constructor and destructor of a TwinCAT 3 function block. What happens during an Online Change.', 'TwinCAT 3 me FB_init, FB_exit aur Online Change', 'FB_init, FB_reinit aur FB_exit: TwinCAT 3 function block ke constructor aur destructor. Online Change me kya hota hai.'],
  23: ['Memory alignment and padding in TwinCAT 3 (pack_mode)', 'Why a STRUCT is larger than its parts: 8-byte alignment, padding and pack_mode in TwinCAT 3, important when talking to C or C#.', 'TwinCAT 3 me memory alignment aur pack_mode', 'STRUCT apne hisson se bada kyun hota hai: TwinCAT 3 me 8-byte alignment, padding aur pack_mode, C ya C# ke saath kaam ke liye.'],
  24: ['Persistent variables in TwinCAT 3 (VAR PERSISTENT)', 'Keep counters and settings after a restart: PERSISTENT data in TwinCAT 3, how it is saved and what a power failure does.', 'TwinCAT 3 me persistent data (VAR PERSISTENT)', 'Restart ke baad bhi counter aur settings bachao: TwinCAT 3 me PERSISTENT data, kaise save hota hai aur power failure me kya hota hai.'],
  25: ['Multiple tasks, cycle time and priority in TwinCAT 3', 'Use several tasks in TwinCAT 3: cycle time, priority, exchanging data safely between tasks, with Structured Text examples.', 'TwinCAT 3 me multi-tasking: cycle time aur priority', 'TwinCAT 3 me kai tasks: cycle time, priority aur tasks ke beech data safely bhejna, Structured Text examples ke saath.'],
  26: ['Error handling in TwinCAT 3: division by zero, __TRY, watchdog', 'Avoid the errors that stop a PLC: division by zero, array index out of range, null pointers, endless loops, __TRY and __CATCH.', 'TwinCAT 3 me error handling: __TRY, watchdog', 'PLC ko rokne wali galtiyon se bacho: 0 se division, array index bahar, null pointer, endless loop, __TRY aur __CATCH.'],
  27: ['Motion control in TwinCAT 3: MC_Power, MC_Home, MC_MoveAbsolute', 'First steps with NC motion control in TwinCAT 3: Tc2_MC2, MC_Power, MC_Home, MC_MoveAbsolute and a Structured Text state machine.', 'TwinCAT 3 motion control: MC_Power, MC_MoveAbsolute', 'TwinCAT 3 me NC motion control ki shuruaat: Tc2_MC2, MC_Power, MC_Home, MC_MoveAbsolute aur state machine.'],
  28: ['Debugging in TwinCAT 3: online view, breakpoints, Scope', 'Find errors in a TwinCAT 3 program: online view, write and force, breakpoints, ADSLOGSTR, Scope View and unit tests.', 'TwinCAT 3 me debugging: online view, breakpoint, Scope', 'TwinCAT 3 program me galti dhundho: online view, write aur force, breakpoints, ADSLOGSTR, Scope View aur unit tests.'],
  29: ['PLC naming conventions and coding style for TwinCAT 3', 'Naming conventions for TwinCAT 3: prefixes such as bStart, nCount, fSpeed and FB_, and simple rules for readable Structured Text.', 'TwinCAT 3 naming conventions aur coding style', 'TwinCAT 3 me naam kaise rakhein: bStart, nCount, fSpeed, FB_ jaise prefixes aur saaf Structured Text ke aasan rules.'],
  30: ['15 mistakes C programmers make in Structured Text', 'The 15 most common mistakes when C programmers write TwinCAT 3 Structured Text, each with the wrong and the correct code.', 'Structured Text me C programmers ki 15 galtiyan', 'C programmers TwinCAT 3 Structured Text me jo 15 galtiyan sabse zyada karte hain, galat aur sahi code ke saath.'],
  31: ['100 Structured Text exercises with solutions', '100 PLC programming exercises with solutions in Structured Text, from the first IF to a batch mixer. Run and check them online.', '100 Structured Text exercises, solutions ke saath', 'Structured Text me 100 PLC programming exercises solutions ke saath, pehle IF se batch mixer tak. Online chalao aur check karo.'],
  32: ['PLC project in Structured Text: conveyor sorting station', 'A complete TwinCAT 3 example project: a conveyor sorting station with state machine, timers, counters and simulated sensors.', 'PLC project: conveyor sorting station', 'TwinCAT 3 ka poora example project: conveyor sorting station, state machine, timers, counters aur nakli sensors ke saath.'],
  33: ['How to learn TwinCAT 3: an 8-week plan', 'An 8-week plan to learn Structured Text and TwinCAT 3, with chapters, goals for each week and questions to check yourself.', 'TwinCAT 3 kaise seekhein: 8 hafte ka plan', 'Structured Text aur TwinCAT 3 seekhne ka 8 hafte ka plan: har hafte ke chapters, goal aur khud ko check karne ke sawaal.'],
  34: ['All TwinCAT 3 Structured Text keywords (180 words)', 'A list of 180 keywords and reserved words of TwinCAT 3 Structured Text, each with its meaning and a short example.', 'TwinCAT 3 Structured Text ke saare keywords (180)', 'TwinCAT 3 Structured Text ke 180 keywords aur reserved words ki list, har ek ka matlab aur chhota example.'],
  35: ['Beckhoff TwinCAT 3 documentation: the useful pages', 'Direct links to the most useful Beckhoff Infosys pages for Structured Text, and which TwinCAT 3 library holds which function.', 'Beckhoff TwinCAT 3 documentation ke kaam ke pages', 'Structured Text ke liye Beckhoff Infosys ke sabse kaam ke pages ke links, aur kaunsi TwinCAT 3 library me kya hai.'],
  36: ['PLC simulator online: motor, tank, traffic light, conveyor', 'Practise PLC programming in the browser: four simulated machines (motor, water tank, traffic light, conveyor) run your own code.', 'Online PLC simulator: motor, tank, traffic light, conveyor', 'Browser me PLC programming practice: chaar nakli machines (motor, tank, traffic light, conveyor) tumhare code se chalti hain.'],
  37: ['TwinCAT 3 PLC visualization (HMI) for beginners', 'Build an operator screen in TwinCAT 3: PLC HMI (TF1800), buttons, lamps, sliders and linking elements with variables.', 'TwinCAT 3 PLC visualization (HMI) beginners ke liye', 'TwinCAT 3 me operator screen banao: PLC HMI (TF1800), buttons, lamps, sliders aur elements ko variables se jodna.'],
  38: ['30 PLC HMI project examples for TwinCAT 3', '30 HMI example projects with Structured Text code: star-delta starter, tank, lift, traffic light, servo axis, OEE and more.', '30 PLC HMI projects TwinCAT 3 ke liye', 'Structured Text code ke saath 30 HMI example projects: star-delta starter, tank, lift, traffic light, servo axis, OEE.'],
  39: ['Absolute EtherCAT encoder in TwinCAT 3: Baumer EAL580', 'Baumer EAL580-SC EtherCAT encoder with TwinCAT 3: ESI file, process data, preset, scaling, DC mode and tested ST programs.', 'TwinCAT 3 me absolute EtherCAT encoder: Baumer EAL580', 'Baumer EAL580-SC EtherCAT encoder TwinCAT 3 ke saath: ESI file, process data, preset, scaling, DC mode aur ST programs.'],
  40: ['Force/torque sensor in TwinCAT 3: SCHUNK FTS 070', 'SCHUNK FTS 070-1200-28 force/torque sensor with a PLC: tare, filter, limits, tool weight and press-fit in Structured Text.', 'TwinCAT 3 me force/torque sensor: SCHUNK FTS 070', 'SCHUNK FTS 070-1200-28 force/torque sensor PLC ke saath: tare, filter, limits, tool weight aur press-fit Structured Text me.'],
  41: ['CiA 402 servo drive in TwinCAT 3: Leadshine EL7-EC', 'Leadshine EL7-EC400S servo drive with TwinCAT 3: CiA 402 state machine and all modes PP, PV, PT, HM, CSP, CSV and CST in ST.', 'TwinCAT 3 me CiA 402 servo drive: Leadshine EL7-EC', 'Leadshine EL7-EC400S servo drive TwinCAT 3 ke saath: CiA 402 state machine aur modes PP, PV, PT, HM, CSP, CSV, CST.'],
  42: ['Unit tests in TwinCAT 3 with TcUnit', 'Write unit tests for TwinCAT 3 in Structured Text with TcUnit: test suites, asserts, tests over several cycles, xUnit files and CI.', 'TwinCAT 3 me TcUnit se unit tests', 'TwinCAT 3 ke liye Structured Text me TcUnit se unit tests: test suites, asserts, kai cycles wale tests, xUnit file aur CI.'],
  43: ['Alarms and messages in TwinCAT 3 with Tc3_EventLogger', 'Raise, clear and confirm alarms with FB_TcAlarm, send messages with FB_TcMessage, event classes, arguments and severities.', 'TwinCAT 3 me Tc3_EventLogger se alarms aur messages', 'FB_TcAlarm se alarm raise, clear aur confirm karo, FB_TcMessage se messages bhejo: event classes, arguments, severities.'],
  44: ['TwinCAT 3 OPC UA server (TF6100) for HMI and SCADA', 'Publish PLC variables with OPC UA attributes, build a clean HMI interface, connect UaExpert or Python and call PLC methods.', 'TwinCAT 3 OPC UA server (TF6100): HMI aur SCADA', 'OPC UA attributes se PLC variables publish karo, saaf HMI interface banao, UaExpert ya Python jodo aur PLC methods call karo.']
};
const L = {
  en: { dir: 'english-docs', html: 'en', hl: 'en', other: 'hi', oname: 'Hinglish', all: 'All chapters', prev: 'Previous', next: 'Next', book: 'Open this chapter in the digital book', bookp: 'There you can run the code, change it and do the quiz. It is free.', sol: 'Show solution', site: 'Structured Text for TwinCAT 3', home: 'Learn Structured Text for TwinCAT 3: 44 free chapters', homed: 'A free course in Structured Text (ST) for TwinCAT 3 for people who know C: 44 chapters, 100 exercises with solutions, quizzes and an online simulator.', open: 'Open the digital book', by: 'By Araham Abeddin. Unofficial guide, not affiliated with Beckhoff. The code has not been fully tested on real hardware.', lic: 'Text: CC BY 4.0. Code: MIT.' },
  hi: { dir: 'hinglish-docs', html: 'hi-Latn', hl: 'hi-Latn', other: 'en', oname: 'English', all: 'Saare chapters', prev: 'Pichla', next: 'Agla', book: 'Ye chapter digital book me kholo', bookp: 'Wahan code chala sakte ho, badal sakte ho aur quiz de sakte ho. Free hai.', sol: 'Solution dikhao', site: 'Structured Text for TwinCAT 3', home: 'TwinCAT 3 Structured Text Hinglish me seekho: 44 free chapters', homed: 'TwinCAT 3 ke liye Structured Text (ST) ka free course Hinglish me, unke liye jinhe C aati hai: 44 chapters, 100 exercises, quiz aur online simulator.', open: 'Digital book kholo', by: 'Araham Abeddin. Unofficial guide, Beckhoff se juda nahi. Code asli hardware par poora test nahi hua hai.', lic: 'Text: CC BY 4.0. Code: MIT.' }
};
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* The same colors, anchors and diagram names as in the book: taken from book.js, so that there is only one version. */
const src = fs.readFileSync(path.join(D, 'book/book.js'), 'utf8'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not found in book.js: ' + a); return src.slice(i, j); };
const { paint, slugify, hash } = new Function('esc', cut('const KW = new Set', 'const BLK =') + 'return { paint, slugify, hash };')(esc);
const dims = JSON.parse(fs.readFileSync(path.join(D, 'book/diagrams/index.json'), 'utf8'));
const un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = h => un(h.replace(/<[^>]+>/g, ''));
const sha = f => require('crypto').createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
const css = '../book/page.css?v=' + sha(path.join(D, 'book/page.css'));
function body(md, l, id) {
  let h = marked.parse(md, { gfm: true }); const seen = {};
  h = h.replace(/<pre><code(?: class="language-(\w+)")?>([\s\S]*?)<\/code><\/pre>/g, (_, lg, c) => {
    c = un(c).replace(/\n$/, '');
    if (lg === 'mermaid') { const k = hash(c.trim()), d = dims[k]; if (!d) throw new Error(`${l}/${id}: diagram ${k} is missing`); const alt = c.replace(/<br\/?>/g, ' ').match(/[[{("|]([^\][{}()"|]{3,})[\]})"|]/g)?.map(x => x.slice(1, -1)).join('; ') || 'Diagram'; return `<p class="fig"><img src="../book/diagrams/${k}.svg" width="${d[0]}" height="${d[1]}" loading="lazy" alt="${esc(alt)}"></p>`; }
    return `<pre><code>${paint(c, lg)}</code></pre>`;
  });
  h = h.replace(/<h([1-6])>([\s\S]*?)<\/h\1>/g, (_, n, t) => { let s = slugify(text(t)); if (s in seen) s += '-' + ++seen[s]; else seen[s] = 0; return `<h${n} id="${s}">${t}</h${n}>`; });
  h = h.replace(/<table>[\s\S]*?<\/table>/g, t => `<div class="tb">${t}</div>`);
  h = h.replace(/<img src="(\.\.\/book\/[^"]+)"/g, (_, u) => `<img loading="lazy" width="640" height="${/hmi/.test(u) ? 400 : 320}" src="${u}"`);
  return h.replace(/href="([^"]+)"/g, (a, u) => {
    let m; if ((m = u.match(/^(?:\.\.\/(english|hinglish)-docs\/)?(README|\d\d-[\w-]+)\.md(#.*)?$/))) return `href="${m[1] ? '../' + (m[1] === 'english' ? 'en' : 'hi') + '/' : ''}${m[2] === 'README' ? './' : m[2] + '.html'}${m[3] || ''}"`;
    if (u.startsWith('../../')) return `href="${REPO}/blob/main/${u.slice(6)}"`; if (/^(#|https?:|\.\.\/book)/.test(u)) return a; throw new Error(`${l}/${id}: link ${u}`);
  });
}
function page(l, file, title, desc, main, ld) {   // file: '' for the list of chapters
  const T = L[l], u = x => `${SITE}${x}/${file}`, j = JSON.stringify(ld).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="${T.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="Araham Abeddin">
<link rel="canonical" href="${u(l)}">
<link rel="alternate" hreflang="en" href="${u('en')}">
<link rel="alternate" hreflang="hi-Latn" href="${u('hi')}">
<link rel="alternate" hreflang="x-default" href="${u('en')}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${u(l)}">
<meta property="og:image" content="${SITE}book/cover.png">
<link rel="icon" href="../book/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${css}">
<script type="application/ld+json">${j}</script>
</head>
<body>
<header><a href="../#${l}">${T.site}</a><nav><a href="./">${T.all}</a><a href="../${T.other}/${file}" hreflang="${L[T.other].hl}">${T.oname}</a></nav></header>
<main>
${main}
</main>
<footer><p>${T.by}</p><p>${T.lic} <a href="${REPO}">GitHub</a></p></footer>
</body>
</html>
`;
}
const git = (...a) => { try { return execFileSync('git', a, { cwd: __dirname, encoding: 'utf8' }).trim(); } catch { return ''; } }, today = new Date().toISOString().slice(0, 10);
const changed = f => { const p = 'docs/' + f; return git('status', '--porcelain', '--', p) ? today : git('log', '-1', '--format=%cs', '--', p) || today; };
const urls = [[SITE, changed('english-docs/README.md'), null]], author = { '@type': 'Person', name: 'Araham Abeddin', url: 'https://github.com/Araham7' };
for (const l of ['en', 'hi']) {
  const T = L[l], S = path.join(D, T.dir), out = path.join(D, l); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
  const ch = fs.readdirSync(S).filter(f => /^\d\d-.*\.md$/.test(f)).sort().map(f => ({ f, id: f.slice(0, -3), n: +f.slice(0, 2), md: fs.readFileSync(path.join(S, f), 'utf8').replace(/\r/g, '') }));
  ch.forEach(c => { c.t = c.md.match(/^# \d+\. (.*)/)[1]; if (!M[c.n]) throw new Error('no title for chapter ' + c.n); });
  ch.forEach((c, i) => {
    const [title, desc] = l === 'en' ? M[c.n] : M[c.n].slice(2), p = ch[i - 1], n = ch[i + 1], file = c.id + '.html';
    const md = c.md.replace(/^\s*\*\*🌐[^\n]*\n/m, '').replace(/\n---\n+\[[^\n]*README\.md\)[^\n]*\s*$/, '\n').replace(/<summary>[\s\S]*?<\/summary>/g, `<summary>${T.sol}</summary>`);
    const nav = `<nav class="pn">${p ? `<a href="${p.id}.html"><small>${T.prev}</small>${p.n}. ${esc(p.t)}</a>` : '<span></span>'}${n ? `<a href="${n.id}.html"><small>${T.next}</small>${n.n}. ${esc(n.t)}</a>` : ''}</nav>`;
    const open = `<aside><a class="go" href="../#${l}/${c.id}">${T.book}</a><p>${T.bookp}</p></aside>`;
    let h = body(md, l, c.id); const k = h.indexOf('</h1>') + 5; h = h.slice(0, k) + '\n' + open + h.slice(k);
    fs.writeFileSync(path.join(out, file), page(l, file, title, desc, h + nav, [{ '@context': 'https://schema.org', '@type': 'TechArticle', headline: title, description: desc, inLanguage: T.hl, url: `${SITE}${l}/${file}`, image: SITE + 'book/cover.png', author, dateModified: changed(`${T.dir}/${c.f}`), license: 'https://creativecommons.org/licenses/by/4.0/', isAccessibleForFree: true, proficiencyLevel: 'Beginner' }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: T.all, item: `${SITE}${l}/` }, { '@type': 'ListItem', position: 2, name: title }] }]));
    urls.push([`${SITE}${l}/${file}`, changed(`${T.dir}/${c.f}`), file]);
  });
  const parts = []; for (const x of fs.readFileSync(path.join(S, 'README.md'), 'utf8').split('\n')) { let m; if ((m = x.match(/^## ((?:Part|Bhaag)\s*\d+: .*)/))) parts.push([m[1], []]); else if (parts.length && (m = x.match(/^(\d+)\. \[.+?\]\((\d\d-[\w-]+)\.md\)/))) parts.at(-1)[1].push(ch.find(c => c.id === m[2])); }
  if (parts.flatMap(p => p[1]).length !== ch.length) throw new Error(l + ': the list in README.md is not complete');
  const list = parts.map(([t, C]) => `<h2>${esc(t)}</h2>\n<ol start="${C[0].n}">${C.map(c => `<li><a href="${c.id}.html">${esc(c.t)}</a><p>${esc(M[c.n][l === 'en' ? 1 : 3])}</p></li>`).join('\n')}</ol>`).join('\n');
  fs.writeFileSync(path.join(out, 'index.html'), page(l, '', T.home, T.homed, `<h1>${esc(T.home)}</h1>\n<aside><a class="go" href="../#${l}">${T.open}</a><p>${esc(T.homed)}</p></aside>\n${list}`, { '@context': 'https://schema.org', '@type': 'Course', name: T.home, description: T.homed, inLanguage: T.hl, url: `${SITE}${l}/`, isAccessibleForFree: true, provider: author }));
  urls.push([`${SITE}${l}/`, changed(`${T.dir}/README.md`), '']);
}
const alt = f => f === null ? '' : ['en', 'hi'].map(l => `<xhtml:link rel="alternate" hreflang="${L[l].hl}" href="${SITE}${l}/${f}"/>`).join('');
fs.writeFileSync(path.join(D, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map(([u, d, f]) => `<url><loc>${u}</loc><lastmod>${d}</lastmod>${alt(f)}</url>`).join('\n')}\n</urlset>\n`);
console.log(`${urls.length} addresses in sitemap.xml`);
