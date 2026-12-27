/* Code runner: an editor plus live values. The engine is simulator/st.c, compiled to st.wasm. MIT License. */
window.STRun = (() => {
'use strict';
const TX = {
  en: { run: 'Run', pause: 'Pause', step: 'One cycle', reset: 'Restart', speed: 'Speed', real: 'Real time', orig: 'Original code', close: 'Close', code: 'Code', vals: 'Values', name: 'Name', value: 'Value', hist: 'Last 10 s', cyc: (n, t) => `Cycle ${n}, ${t}`,
    hint: 'Press Run. Then tap a TRUE/FALSE value or a number to change it. Tap a line number to stop there. Suggestions appear while you type (Tab accepts, Ctrl+Space opens them).', edited: 'You changed the code. Press Run to start the new version.', ok: 'No errors. Running with a 10 ms cycle.', line: n => `Line ${n}: `, line1: 'One line', into: 'Into', out: 'Out', exp: 'To TwinCAT', okb: n => `No errors. Running until ${n === 1 ? 'the breakpoint' : 'a breakpoint'}.`, bps: n => `${n === 1 ? '1 breakpoint' : n + ' breakpoints'}. The program stops before this line. Press Run.`, bp0: 'No breakpoints. Tap a line number to set one.', stop: (w, l) => `Stopped in ${w}, before line ${l}. One line goes on, Run runs to the next breakpoint.`, calls: 'Where the program stands', vars: w => `Variables of ${w}`, prog: w => `All values of ${w}`, xh: 'Take this code into TwinCAT 3', xzip: 'Download the ZIP file', xdone: f => `${f} is downloaded. Follow the steps below.`, xerr: t => `Your code still has an error: ${t}. You can download it anyway.`, xnote: 'The files are made in the format of TwinCAT 3.1 (Build 4024), but have not been tried in a real TwinCAT yet. If something does not work, please report it on GitHub.', xsteps: (n, pg) => ['Unpack the ZIP file on the PC. Open TwinCAT 3 with any TwinCAT project, or a new one (File > New > Project > TwinCAT XAE Project).', 'In the Solution Explorer, right-click <b>PLC</b> and choose <b>Add Existing Item</b>.', `Choose <code>PLC/${n}/${n}.plcproj</code> and then <b>Copy project to solution directory</b>.`, 'Build. The program is already on <b>PlcTask</b> with a 10 ms cycle.', ...(pg ? ['Activate, log in and press Start. Then open the page in the folder <b>VISUs</b>: it is live.'] : [])], xhmi: [['Integrated visualization (free)', 'Is in the PLC project, under VISUs. Works at once in the engineering environment.'], ['TF1800, PLC HMI on the panel', 'The same page. Right-click <b>Visualization Manager</b>, Add > <b>TargetVisualization</b>. Needs the licence TF1800.'], ['TF1810, PLC HMI Web in the browser', 'The same page. Right-click <b>Visualization Manager</b>, Add > <b>WebVisualization</b>. Needs the licence TF1810.'], ['TE2000 / TF2000, TwinCAT HMI', 'Folder <code>TE2000_HMI</code>: add both files to your HMI project with <b>Add > Existing Item</b>, run <b>Map Automap Symbols</b>, then drag the page onto Desktop.view.']], xoff: 'The export needs the internet the first time. Try again.', xjs: n => `If the TE2000 page stays empty: Properties/tchmiconfig.json must have this entry in "dependencyFiles" for ${n}:`, xstyle: 'If TwinCAT asks for a visualization style, choose the newest one with the name Default.', xone: 'To take only some objects into your own PLC project: right-click a folder there, Add > Existing Item, and choose the files from POUs, DUTs and GVLs.', xhh: 'Your page, for all four HMIs of TwinCAT 3', xnotes: { wr: 'An element that has a key and also writes a value keeps only the key.' }, aftr: n => n === 1 ? 'After one cycle. Press One cycle to go on.' : `After ${n} cycles. Press One cycle to go on.`, why: 'Why, and how to fix it', whyA: 'Why:', whyB: 'Fix:', warn: 'Warning: ', demo: 'A small test program was added at the end, because this code cannot run on its own.', load: 'Loading the simulator…', fail: 'The simulator could not be loaded. Check your internet connection and try again.', none: 'There are no variables to show.', undo: 'Replace your code with the original?', foot: 'Learning simulator, not TwinCAT. The axis is simulated too, without jerk limit.', decl: 'Declaration', impl: 'Implementation', fmt: 'Tidy up', vdel: 'Delete the visualization?', hhint: 'Drag elements from the ToolBox onto the page and connect them with variables in Properties. Then press Run.', hhint2: 'Press Run, then use the page like an operator.', mach: 'Machine', mhint: 'Press Run, then use the buttons of the machine. Your program gets its sensors and switches its outputs.', mgoal: (g, a, b) => `Goal: ${g}. ${b ? `${a} of ${b}` : `So far: ${a}`}`, mwon: 'Goal reached without a mistake. Well done!', mbad: n => n === 1 ? '1 mistake: ' : `${n} mistakes, the last one: `, mrun: 'Press Run first.', mmiss: n => `The machine needs these variables in the first PROGRAM: ${n}. Take them from "Original code".`, check: 'Check', live_: 'Values in code', right: n => `Correct! ${n} tests passed.`, wrong: 'Not right yet', did: 'What was done', want: 'Expected', got: 'Your code', wait: t => `wait ${t}`, after: t => ` (${t})`, missing: n => `Not found: ${n}. The check needs this name. Take it from "Original code".`, stops: 'Your code stopped with an error: ', nextx: 'Next exercise', hintx: 'Write your code below Implementation. Keep the given names, the check needs them; add your own variables as you like. Then press Check.', undo_: 'Undo', redo_: 'Redo', wrap_: 'Wrap long lines', zoom1_: 'Back to normal size', tc: { bar: 'TwinCAT toolbar', act: 'Activate Configuration', run: 'Restart TwinCAT System in Run Mode', cfg: 'Restart TwinCAT System in Config Mode', inn: 'Login', go: 'Start (F5)', st: 'Stop (Shift+F5)', out: 'Logout',
 s: { c: 'Config mode', o0: 'Run mode, logged out', o1: 'Logged out, PLC on', i0: 'Logged in, stopped', i1: 'Logged in, running' }, ok: 'OK', no: 'Cancel', yes: 'Yes',
 q1: 'Activate the configuration? The old configuration on the controller will be overwritten.', q2: 'Restart the TwinCAT system in Run mode?', q3: 'Restart the TwinCAT system in Config mode? The PLC program stops.', q4: 'The program does not exist on the controller yet. Create it and load it?', q5: 'The program was changed since the last download. How do you want to log in?', oc: 'Online change', ocd: 'Loads only the change. The program keeps running and the variables keep their values.', nc: 'Login without changes', ncd: 'The program on the controller stays as it is. Your changes are not loaded.', m11: 'Logged in without changes. The old program is still on the controller. The code here is newer, so not every value fits to it.', dl: 'Download', dld: 'Loads everything again. The program stops and all variables start with their initial values.',
 m1: 'The configuration is activated, but the system still runs in Config mode. Choose "Restart in Run Mode".', m2: 'TwinCAT is in Run mode. The PLC program is not on the controller yet. Next step: Login.', m3: 'TwinCAT is in Config mode. No program runs, now you can change the hardware configuration. Next step: Activate Configuration.', m4: 'Logged in. The program is loaded, but it is stopped. Next step: Start.', m5: 'Logged in again. The values are visible.', m6: 'Online change done. The variables kept their values.', m7: 'Started. The program runs with a 10 ms cycle.', m8: 'Stopped. The variables keep their values. Start continues the program.', m9: 'Logged out. The program keeps running on the controller, you only do not see its values any more. Now you can change the code.', m10: 'Logged out. The program is stopped.',
 e1: 'TwinCAT is in Config mode, so there is no PLC to log in to. First choose Activate Configuration.', e2: 'First log in.', e3: 'You are already logged in.', e4: 'The program is already running.', e5: 'The program is already stopped.', e6: 'You are already logged out.', e7: 'You are logged in, so the code can only be read. Log out to change it.', e8: 'The program stands at a breakpoint. Press Start first, then log out.', chk: 'No errors. Log in to load the change.', gone: 'You are logged out. Log in to see the values.' },
sx: 'Solution Explorer', sxc: 'Close the Solution Explorer', sxw: 'Width of the Solution Explorer', sxadd: 'Add', sxo: 'Open', sxd: 'Delete', ren: 'Rename', more: n => `Menu of ${n}`, sxbad: n => `"${n}" cannot be a name. Use letters, digits and _, start with a letter, and take no keyword.`, sxdup: n => `${n} already exists. Take another name.`,
pgx: 'Close this page', oscope: 'Scope', oaxis: 'Axis', oio: 'Devices', esi: 'Device from ESI file…', esix: 'Close ESI Studio', esiok: (n, m) => `${n} is in your project${m ? ' and is called in ' + m : ''}. Press Run.`, esiw: n => `${n} is not simulated in this book. Its inputs keep the value that you give them.`,
sxi: { ncimg: 'Image: the memory through which PLC and NC exchange the values of the axes in every cycle.', ext: 'External Types: data types from outside this PLC project appear here. This book does not need any.', Tc2_Standard: 'Tc2_Standard: timers, counters, edge detection and string functions, for example TON, CTU, R_TRIG and CONCAT.', Tc2_System: 'Tc2_System: functions of the TwinCAT system, for example MEMCPY, MEMSET and F_CheckMemoryArea, and file access.', Tc2_MC2: 'Tc2_MC2: AXIS_REF and the MC_ blocks for axes.', Tc2_EtherCAT: 'Tc2_EtherCAT: blocks for the EtherCAT master and its devices, for example FB_EcCoESdoWrite.', Tc2_Utilities: 'Tc2_Utilities: helpers such as FB_FormatString and FB_LocalSystemTime.', Tc3_Module: 'Tc3_Module: the basis for TcCOM modules. TwinCAT adds it to every new PLC project.', System_VisuElems: 'The Visu libraries hold the elements of the visualization. TwinCAT adds them together with the first visualization.', tmc: 'The TMC file describes the types and the process image of the PLC project. TwinCAT writes it during every build.', task: 'PlcTask calls the program below it every 10 ms. Here in the book only the first program runs.', inst: 'The instance is the running copy of the PLC project. In TwinCAT the variables with AT %I* and AT %Q* appear below it and are linked to the I/O.', sln: 'The solution is the file (.sln) that you open in TwinCAT XAE. It can hold several projects.', sys: 'SYSTEM: licenses, real-time, tasks and routes of the controller.', License: 'License: here you activate TwinCAT licenses, also the free 7-day trial licenses.', 'Real-Time': 'Real-Time: which CPU cores TwinCAT uses, and the base time.', Tasks: 'Tasks: name, priority and cycle time of every task.', Routes: 'Routes: connections to other controllers over ADS.', 'Type System': 'Type System: all data types that the whole TwinCAT project knows.', 'TcCOM Objects': 'TcCOM Objects: ready modules, for example from C++ or Simulink.', MOTION: 'MOTION: axes of the NC, for example servo drives. You use them with the MC_ blocks. Declare Axis1 : AXIS_REF; and a simulated axis appears here.', SAFETY: 'SAFETY: safety programs for TwinSAFE, for example for the emergency stop.', 'C++': 'C++: real-time modules written in C++.', io: 'I/O: the real hardware, for example EtherCAT terminals.', Devices: 'Devices: EtherCAT masters and their terminals. "Scan" finds connected hardware.', Mappings: 'Mappings: the links between the PLC variables and the terminals. Open a device to link its values.' }, add: 'Add object', del: n => `Delete ${n}?`, fixd: (n, t) => `Declare ${n} : ${t}`, fixn: n => `Change to ${n}`, fixs: 'Add ;', fixa: 'Change = to :=', live: 'No errors. Press Run to start.', noOwner: 'Open a function block first, then add a method or property to it.', drag: 'Height of the declaration part', names: { PROGRAM: 'Program', FUNCTION_BLOCK: 'Function block', FUNCTION: 'Function', METHOD: 'Method', PROPERTY: 'Property', INTERFACE: 'Interface', STRUCT: 'Structure', ENUM: 'Enum', VAR_GLOBAL: 'Global variable list', VISU: 'Visualization (HMI)' }, crash: 'The simulator stopped unexpectedly. Press Run to start again.' },
  hi: { run: 'Run', pause: 'Roko', step: 'Ek cycle', reset: 'Shuru se', speed: 'Speed', real: 'Asli speed', orig: 'Asli code', close: 'Band karo', code: 'Code', vals: 'Values', name: 'Naam', value: 'Value', hist: 'Pichhle 10 s', cyc: (n, t) => `Cycle ${n}, ${t}`,
    hint: 'Run dabao. Phir TRUE/FALSE ya number par tap karke use badlo. Kisi line par rokne ke liye line number par tap karo. Code likhte waqt suggestions aayenge (Tab se lo, Ctrl+Space se kholo).', edited: 'Code badla hai. Naya code chalane ke liye Run dabao.', ok: 'Koi error nahi. 10 ms ke cycle me chal raha hai.', line: n => `Line ${n}: `, line1: 'Ek line', into: 'Andar', out: 'Bahar', exp: 'TwinCAT me', okb: n => `Koi error nahi. ${n === 1 ? 'Breakpoint' : 'Kisi breakpoint'} tak chal raha hai.`, bps: n => `${n} breakpoint. Program is line se pehle rukega. Run dabao.`, bp0: 'Koi breakpoint nahi. Lagane ke liye line number par tap karo.', stop: (w, l) => `${w} me line ${l} se pehle ruka hai. Ek line se aage badho, Run se agle breakpoint tak.`, calls: 'Program kahan ruka hai', vars: w => `${w} ke variables`, prog: w => `${w} ki saari values`, xh: 'Ye code TwinCAT 3 me le jao', xzip: 'ZIP file download karo', xdone: f => `${f} download ho gayi. Neeche ke steps karo.`, xerr: t => `Code me abhi error hai: ${t}. Phir bhi download kar sakte ho.`, xnote: 'Files TwinCAT 3.1 (Build 4024) ke format me hain, par asli TwinCAT me abhi try nahi hui hain. Kuch na chale to GitHub par batao.', xsteps: (n, pg) => ['PC par ZIP ko unpack karo. TwinCAT 3 me koi bhi TwinCAT project kholo, ya naya banao (File > New > Project > TwinCAT XAE Project).', 'Solution Explorer me <b>PLC</b> par right-click karo aur <b>Add Existing Item</b> chuno.', `<code>PLC/${n}/${n}.plcproj</code> chuno, phir <b>Copy project to solution directory</b>.`, 'Build karo. Program pehle se <b>PlcTask</b> par laga hai, 10 ms ke cycle me.', ...(pg ? ['Activate karo, login karo aur Start dabao. Phir <b>VISUs</b> folder me page kholo, wo live chalega.'] : [])], xhmi: [['Integrated visualization (free)', 'PLC project me hi hai, VISUs ke andar. Engineering me turant chalta hai.'], ['TF1800, panel par PLC HMI', 'Yahi page. <b>Visualization Manager</b> par right-click, Add > <b>TargetVisualization</b>. TF1800 ka licence chahiye.'], ['TF1810, browser me PLC HMI Web', 'Yahi page. <b>Visualization Manager</b> par right-click, Add > <b>WebVisualization</b>. TF1810 ka licence chahiye.'], ['TE2000 / TF2000, TwinCAT HMI', 'Folder <code>TE2000_HMI</code>: dono files apne HMI project me <b>Add > Existing Item</b> se jodo, <b>Map Automap Symbols</b> chalao, phir page ko Desktop.view par kheencho.']], xoff: 'Export ko pehli baar internet chahiye. Phir se try karo.', xjs: n => `TE2000 page khaali dikhe to: Properties/tchmiconfig.json me "dependencyFiles" ke andar ${n} ki ye entry honi chahiye:`, xstyle: 'TwinCAT visualization style pooche to Default naam ka sabse naya chuno.', xone: 'Sirf kuch objects apne PLC project me lene hain to: wahan folder par right-click, Add > Existing Item, aur POUs, DUTs, GVLs se files chuno.', xhh: 'Tumhara page, TwinCAT 3 ke chaaron HMI ke liye', xnotes: { wr: 'Jis element me key bhi hai aur value likhna bhi, usme sirf key aati hai.' }, aftr: n => `${n} cycle ke baad. Aage badhne ke liye Ek cycle dabao.`, why: 'Kyun aaya, kaise theek karein', whyA: 'Kyun:', whyB: 'Theek karo:', warn: 'Warning: ', demo: 'End me ek chhota test program joda gaya hai, kyunki ye code akele nahi chal sakta.', load: 'Simulator load ho raha hai…', fail: 'Simulator load nahi hua. Internet check karke phir try karo.', none: 'Dikhane ke liye koi variable nahi hai.', undo: 'Tumhara code hata kar asli code wapas laun?', foot: 'Seekhne ka simulator hai, TwinCAT nahi. Axis bhi simulated hai, jerk limit ke bina.', decl: 'Declaration', impl: 'Implementation', fmt: 'Saaf karo', vdel: 'Visualization delete karun?', hhint: 'ToolBox se elements page par kheencho aur Properties me variable se jodo. Phir Run dabao.', hhint2: 'Run dabao, phir page ko operator ki tarah chalao.', mach: 'Machine', mhint: 'Run dabao, phir machine ke buttons use karo. Tumhare program ko sensors milte hain aur uske outputs machine chalate hain.', mgoal: (g, a, b) => `Lakshya: ${g}. ${b ? `${b} me se ${a}` : `Ab tak: ${a}`}`, mwon: 'Lakshya poora, ek bhi galti nahi. Bahut badhiya!', mbad: n => n === 1 ? '1 galti: ' : `${n} galtiyan, aakhri: `, mrun: 'Pehle Run dabao.', mmiss: n => `Machine ko pehle PROGRAM me ye variables chahiye: ${n}. "Asli code" se le lo.`, check: 'Check karo', live_: 'Code me values', right: n => `Bilkul sahi! ${n} tests pass.`, wrong: 'Abhi sahi nahi hai', did: 'Kya kiya gaya', want: 'Hona chahiye', got: 'Tumhare code me', wait: t => `${t} intezaar`, after: t => ` (${t})`, missing: n => `Nahi mila: ${n}. Check ko ye naam chahiye. "Asli code" se le lo.`, stops: 'Tumhara code error se ruk gaya: ', nextx: 'Agla exercise', hintx: 'Implementation ke neeche apna code likho. Diye gaye naam mat badlo, check ko wahi chahiye; apne variables jitne chaho jodo. Phir Check karo dabao.', undo_: 'Undo: pichla badlav hatao', redo_: 'Redo: badlav wapas lao', wrap_: 'Word wrap: lambi line mod do', zoom1_: 'Normal size par lao', tc: { bar: 'TwinCAT toolbar', act: 'Activate Configuration', run: 'Restart TwinCAT System in Run Mode', cfg: 'Restart TwinCAT System in Config Mode', inn: 'Login', go: 'Start (F5)', st: 'Stop (Shift+F5)', out: 'Logout',
 s: { c: 'Config mode', o0: 'Run mode, logged out', o1: 'Logged out, PLC on', i0: 'Logged in, stopped', i1: 'Logged in, running' }, ok: 'OK', no: 'Cancel', yes: 'Yes',
 q1: 'Configuration activate karein? Controller par purani configuration overwrite ho jayegi.', q2: 'TwinCAT system ko Run mode me restart karein?', q3: 'TwinCAT system ko Config mode me restart karein? PLC program ruk jayega.', q4: 'Ye program abhi controller par nahi hai. Banakar load karein?', q5: 'Pichhle download ke baad program badla hai. Kaise login karna hai?', oc: 'Online change', ocd: 'Sirf badlav load hota hai. Program chalta rehta hai aur variables ki values bani rehti hain.', nc: 'Login without changes', ncd: 'Controller ka program waisa hi rehta hai. Tumhare badlav load nahi hote.', m11: 'Bina badlav ke login ho gaya. Controller par purana program hi hai. Yahan ka code naya hai, isliye har value match nahi karegi.', dl: 'Download', dld: 'Sab kuch dobara load hota hai. Program ruk jata hai aur saare variables initial value se shuru hote hain.',
 m1: 'Configuration activate ho gayi, par system abhi Config mode me hai. "Restart in Run Mode" chuno.', m2: 'TwinCAT Run mode me hai. PLC program abhi controller par nahi hai. Agla step: Login.', m3: 'TwinCAT Config mode me hai. Koi program nahi chal raha, ab hardware configuration badal sakte ho. Agla step: Activate Configuration.', m4: 'Login ho gaya. Program load ho gaya hai, par ruka hua hai. Agla step: Start.', m5: 'Dobara login ho gaya. Values dikh rahi hain.', m6: 'Online change ho gaya. Variables ki values bani rahin.', m7: 'Start ho gaya. Program 10 ms ke cycle me chal raha hai.', m8: 'Stop ho gaya. Variables ki values bani rehti hain. Start se program wahin se aage chalega.', m9: 'Logout ho gaya. Program controller par chalta rahega, bas uski values nahi dikhengi. Ab code badal sakte ho.', m10: 'Logout ho gaya. Program ruka hua hai.',
 e1: 'TwinCAT Config mode me hai, isliye login ke liye koi PLC nahi hai. Pehle Activate Configuration chuno.', e2: 'Pehle Login karo.', e3: 'Tum pehle se logged in ho.', e4: 'Program pehle se chal raha hai.', e5: 'Program pehle se ruka hua hai.', e6: 'Tum pehle se logged out ho.', e7: 'Tum logged in ho, isliye code sirf padh sakte ho. Badalne ke liye Logout karo.', e8: 'Program breakpoint par ruka hai. Pehle Start dabao, phir Logout karo.', chk: 'Koi error nahi. Badlav load karne ke liye Login karo.', gone: 'Tum logged out ho. Values dekhne ke liye Login karo.' },
sx: 'Solution Explorer', sxc: 'Solution Explorer band karo', sxw: 'Solution Explorer ki chaudai', sxadd: 'Add', sxo: 'Open', sxd: 'Delete', ren: 'Rename', more: n => `${n} ka menu`, sxbad: n => `"${n}" naam nahi ho sakta. Letters, digits aur _ use karo, letter se shuru karo, aur keyword mat lo.`, sxdup: n => `${n} pehle se hai. Doosra naam do.`,
pgx: 'Ye page band karo', oscope: 'Scope', oaxis: 'Axis', oio: 'Devices', esi: 'ESI file se device…', esix: 'ESI Studio band karo', esiok: (n, m) => `${n} project me aa gaya${m ? ' aur ' + m + ' me call ho raha hai' : ''}. Run dabao.`, esiw: n => `${n} ka simulation is book me nahi hai. Iske inputs me wahi value rahegi jo tum doge.`,
sxi: { ncimg: 'Image: wo memory jisse PLC aur NC har cycle me axes ki values badalte hain.', ext: 'External Types: is PLC project ke bahar se aane wale data types yahan dikhte hain. Is book me inki zaroorat nahi.', Tc2_Standard: 'Tc2_Standard: timers, counters, edge detection aur string functions, jaise TON, CTU, R_TRIG aur CONCAT.', Tc2_System: 'Tc2_System: TwinCAT system ke functions, jaise MEMCPY, MEMSET aur F_CheckMemoryArea, aur file access.', Tc2_MC2: 'Tc2_MC2: axes ke liye AXIS_REF aur MC_ blocks.', Tc2_EtherCAT: 'Tc2_EtherCAT: EtherCAT master aur uske devices ke blocks, jaise FB_EcCoESdoWrite.', Tc2_Utilities: 'Tc2_Utilities: FB_FormatString aur FB_LocalSystemTime jaise helpers.', Tc3_Module: 'Tc3_Module: TcCOM modules ka base. TwinCAT ise har naye PLC project me khud jodta hai.', System_VisuElems: 'Visu libraries me visualization ke elements hote hain. Pehli visualization ke saath TwinCAT inhe khud jodta hai.', tmc: 'TMC file me PLC project ke types aur process image likhe hote hain. TwinCAT ise har build par banata hai.', task: 'PlcTask apne neeche wale program ko har 10 ms me call karta hai. Is book me sirf pehla program chalta hai.', inst: 'Instance matlab PLC project ki chalti hui copy. TwinCAT me AT %I* aur AT %Q* wale variables iske neeche aate hain aur I/O se link hote hain.', sln: 'Solution wo file (.sln) hai jise tum TwinCAT XAE me kholte ho. Usme kai projects ho sakte hain.', sys: 'SYSTEM: controller ke licenses, real-time, tasks aur routes.', License: 'License: yahan TwinCAT ke licenses activate hote hain, free 7 din wale trial licenses bhi.', 'Real-Time': 'Real-Time: TwinCAT kaun se CPU cores use karega, aur base time.', Tasks: 'Tasks: har task ka naam, priority aur cycle time.', Routes: 'Routes: ADS se doosre controllers ke connections.', 'Type System': 'Type System: wo saare data types jo poora TwinCAT project jaanta hai.', 'TcCOM Objects': 'TcCOM Objects: ready modules, jaise C++ ya Simulink se bane hue.', MOTION: 'MOTION: NC ke axes, jaise servo drives. Inhe MC_ blocks se chalate hain. Axis1 : AXIS_REF; declare karo, yahan ek simulated axis aa jayega.', SAFETY: 'SAFETY: TwinSAFE ke safety programs, jaise emergency stop ke liye.', 'C++': 'C++: C++ me likhe real-time modules.', io: 'I/O: asli hardware, jaise EtherCAT terminals.', Devices: 'Devices: EtherCAT masters aur unke terminals. "Scan" se juda hua hardware mil jata hai.', Mappings: 'Mappings: PLC variables aur terminals ke beech ke links. Kisi device ko kholo aur uski values link karo.' }, add: 'Object jodo', del: n => `${n} delete karun?`, fixd: (n, t) => `${n} : ${t} declare karo`, fixn: n => `${n} kar do`, fixs: '; lagao', fixa: '= ko := karo', live: 'Koi error nahi. Chalane ke liye Run dabao.', noOwner: 'Pehle ek function block kholo, phir usme method ya property jodo.', drag: 'Declaration wale hisse ki height', names: { PROGRAM: 'Program', FUNCTION_BLOCK: 'Function block', FUNCTION: 'Function', METHOD: 'Method', PROPERTY: 'Property', INTERFACE: 'Interface', STRUCT: 'Structure', ENUM: 'Enum', VAR_GLOBAL: 'Global variable list', VISU: 'Visualization (HMI)' }, crash: 'Simulator achanak ruk gaya. Phir se Run dabao.' }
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
  X = await fresh();
}
/* A new, empty engine; the checks use one of their own. */
async function fresh() {
  if (!mod) { let v = ''; try { v = '?v=' + JSON.parse(document.getElementById('files').textContent)['book/st.wasm']; } catch { /* no versions */ } const r = await fetch('book/st.wasm' + v, { cache: 'no-cache' }); if (!r.ok) throw new Error('load'); mod = await WebAssembly.compile(await r.arrayBuffer()); }
  let x = null; const attempt = (n, f) => { const sp = x.__stack_pointer.value; try { return x.st_body(n, f); } catch (e) { if (e.message !== 'ST') throw e; x.__stack_pointer.value = sp; return -1; } };   // __TRY: runs the part, -1 = an error came
  x = (await WebAssembly.instantiate(mod, { env: { fail() { throw new Error('ST'); }, attempt }, wasi_snapshot_preview1: new Proxy({}, { get: () => () => 0 }) })).exports; x._initialize?.(); return x;
}
const str = p => { const b = new Uint8Array(X.memory.buffer); let e = p; while (b[e]) e++; return dec.decode(b.subarray(p, e)); };
const put = (s, f) => { const b = enc.encode(s + '\0'), p = X.st_alloc(b.length); new Uint8Array(X.memory.buffer).set(b, p); try { return f(p); } finally { X.st_release(p); } };
/* Runs f; an error in the ST code comes back as {line, text}. */
function safe(f) { const sp = X.__stack_pointer?.value; try { return { v: f() }; } catch (e) { if (sp != null) X.__stack_pointer.value = sp; if (e.message === 'ST') return { err: { line: X.st_errline(), text: str(X.st_error()) } }; X = null; obj = 0; return { err: { line: 0, text: T.crash } }; } }
const K = { BOOL: 0, INT: 1, REAL: 2, TIME: 3, STR: 4, ENUM: 5, STRUCT: 6, ARRAY: 7, FB: 8 };

/* ---------- screen ---------- */
const S = window.STEdit;
let T = TX.en, box, tree, msg, cur = null, obj = 0, cycles = 0, timer = 0, on = false, speed = 1, dirty = true, rows = [], lastT = 0, debt = 0, busy = false, back = null;
let U = [], ui = 0, ki = 0, E = null, ver = 0, bad = null, check = 0;   // U: objects, ui: open object, ki: 1 = Set of a property, bad: place of the error
const $ = s => box.querySelector(s);
const X_ = 'M6 6l12 12M18 6L6 18', TREE = 'M4 4h6v4H4zM14 10h6v4h-6zM14 17h6v4h-6zM7 8v11h7M7 12h7', UNDO = 'M8 4L3.5 8.5 8 13M3.5 8.5H14a5.5 5.5 0 010 11H8', WRAP = 'M4 6h16M4 12h13a3.5 3.5 0 010 7h-4M15.5 16.5L13 19l2.5 2.5M4 19h5', REDO = 'M16 4l4.5 4.5L16 13M20.5 8.5H10a5.5 5.5 0 000 11h6', KEYS = [':=', ';', '(', ')', '.', "'", '=', '<>', '[', ']', '_', ':', ',', '+', '-', '*', '/'];
function build() {
  box = document.createElement('div'); box.id = 'run'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<header><h2></h2><div class="tcb" role="toolbar">${BAR.map((k, i) => `${i === 3 ? '<i></i>' : ''}<button data-a="tc-${k}"></button>`).join('')}<span class="tst" role="status"></span></div><button class="ib" data-a="close">${ic(X_)}</button></header>
<div class="rt"><button class="go" data-a="run"></button><button data-a="line"></button><button data-a="step"></button><span class="dbs"><button data-a="into"></button><button data-a="out"></button></span><button data-a="reset"></button><button class="ck" data-a="check" hidden></button><label><span></span><select class="sp"><option value="1"></option><option value="10">10x</option><option value="100">100x</option></select></label><span class="cy" aria-live="off"></span><button data-a="live" aria-pressed="true"></button><button data-a="exp"></button><button data-a="orig"></button></div>
<div class="tabs2" role="tablist"><button role="tab" data-a="t0"></button><button role="tab" data-a="t1"></button></div>
<p class="msg" role="status"></p><div class="res" role="status" hidden></div><div class="xp" hidden></div>
<div class="mid"><aside class="sx" hidden><div class="sxh"><b></b><button class="ib" data-a="sx0">${ic(X_)}</button></div><div class="sxt" role="tree"></div><p class="sxi" role="status" hidden></p><div class="sxr" role="separator" aria-orientation="vertical" tabindex="0" aria-valuemin="180" aria-valuemax="460"></div></aside><div class="sxb" data-a="sx0" hidden></div>
<div class="cols"><div class="ed"><div class="objs"><button class="sxo" data-a="sx" aria-expanded="false">${ic(TREE)}</button><div class="ot" role="tablist"></div><select class="add"></select></div>
<section class="pd"><div class="ph"><b></b><button class="zm" data-h="0.zoom1" hidden></button><span class="ur"><button data-h="0.wrap" aria-pressed="false">${ic(WRAP)}</button><button data-h="0.undo" disabled>${ic(UNDO)}</button><button data-h="0.redo" disabled>${ic(REDO)}</button></span></div><div class="pb"></div></section><div class="bar" role="separator" aria-orientation="horizontal" tabindex="0" aria-valuemin="12" aria-valuemax="85"></div>
<section class="pi"><div class="ph"><b></b><button data-a="fmt"></button><button class="zm" data-h="1.zoom1" hidden></button><span class="ur"><button data-h="1.wrap" aria-pressed="false">${ic(WRAP)}</button><button data-h="1.undo" disabled>${ic(UNDO)}</button><button data-h="1.redo" disabled>${ic(REDO)}</button></span></div><div class="pb"></div></section>
<section class="vw" hidden></section><section class="pw" hidden></section>
<div class="keys"><button data-k="tab">Tab</button><button data-k="undo">${ic(UNDO)}</button>${KEYS.map(k => `<button data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div></div>
<div class="vals"><div class="mach" hidden><div class="mv"></div><div class="mb"></div><p class="mg" role="status"></p></div><div class="dbg" hidden></div><div class="tree"></div><p class="note"></p></div></div></div>`;
  document.body.append(box); tree = $('.tree'); msg = $('.msg');
  box.addEventListener('keydown', e => {
    const ed = e.target.closest('.cm-editor');
    if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); if (sxOpen && sxOver()) { side(false); $('.sxo').focus(); } else if (ed) $('.go').focus(); else close(); } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !ed) { e.preventDefault(); act('run'); }
    else if (/^F(5|10|11)$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); act(e.key === 'F5' ? e.shiftKey ? 'tc-st' : 'run' : e.key === 'F10' ? 'line' : e.shiftKey ? 'out' : 'into'); }
    else if (e.key === 'Tab' && !ed) { const f = [...box.querySelectorAll('button,select,input,.cm-content,.bar')].filter(x => x.offsetParent && !x.closest('.keys')); const i = f.indexOf(e.target); if (e.shiftKey ? i === 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
    e.stopPropagation();
  });
  box.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); const r = e.target.closest('[data-r]'); if (r) tap(+r.dataset.r, r); const pg = e.target.closest('[data-go]'); if (pg) openPage(pg.dataset.go); const o = e.target.closest('[data-o]'); if (o) { if (o.dataset.o === 'visu') openVisu(); else if (o.dataset.o === 'page') { /* it is open */ } else { const [u, k] = o.dataset.o.split('.').map(Number); show(u, k); } } const fr = e.target.closest('[data-fr]'); if (fr) { pick(+fr.dataset.fr); return; } const x = e.target.closest('[data-x]'); if (x) { if (x.dataset.x === 'visu') dropVisu(); else if (x.dataset.x === 'page') show(ui, ki); else remove(+x.dataset.x); } });
  /* F5, F10 and F11 also work when the focus was lost, for example after a tap on an empty place. */
  document.addEventListener('keydown', e => { if (!box.hidden && !box.contains(e.target) && /^F(5|10|11)$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); act(e.key === 'F5' ? e.shiftKey ? 'tc-st' : 'run' : e.key === 'F10' ? 'line' : e.shiftKey ? 'out' : 'into'); } });
  $('.sp').onchange = e => { speed = +e.target.value; };
  $('.add').onchange = e => { const k = e.target.value; e.target.selectedIndex = 0; if (k === 'ESI') esiOpen(); else if (k) addObject(k); };
  box.querySelectorAll('.ur,.zm').forEach(r => { r.addEventListener('pointerdown', e => e.preventDefault()); r.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled || !E) return; const [p, k] = b.dataset.h.split('.'); E[p][k](); }); });
  gestures($('.ed')); machineButtons(); explorer();
  const keys = $('.keys'); keys.addEventListener('pointerdown', e => { if (e.target.closest('button')) e.preventDefault(); }); let act_ = 1;
  keys.addEventListener('click', e => { const k = e.target.closest('button')?.dataset.k; if (k) E[act_].insert(k === 'tab' ? '\t' : k); }); box.addEventListener('focusin', e => { if (e.target.closest('.pd')) act_ = 0; else if (e.target.closest('.pi')) act_ = 1; });
  const bar = $('.bar'), ed = $('.ed'), setSp = v => { v = Math.max(12, Math.min(85, v)); ed.style.setProperty('--sp', v + '%'); bar.setAttribute('aria-valuenow', Math.round(v)); save.set('split', String(v)); }; setSp(+save.get('split') || 42);
  bar.addEventListener('pointerdown', e => { e.preventDefault(); bar.setPointerCapture(e.pointerId); const mv = m => { const r = ed.getBoundingClientRect(), y = $('.objs').offsetHeight; setSp((m.clientY - r.top - y) / (r.height - y) * 100); }, up = () => { bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); }; bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up); });
  bar.addEventListener('keydown', e => { const d = { ArrowUp: -4, ArrowDown: 4 }[e.key]; if (d) { e.preventDefault(); setSp(+bar.getAttribute('aria-valuenow') + d); } });
  window.visualViewport?.addEventListener('resize', () => { if (!box.hidden) box.style.height = innerWidth <= 800 ? visualViewport.height + 'px' : ''; });
}
/* Zoom with two fingers, a touch pad, or Ctrl and the mouse wheel. Everything that arrives before the next picture
   is drawn is put together, so the text follows the fingers without delay. */
function gestures(ed) {
  const pane = y => $('.pi').offsetParent && y >= $('.bar').getBoundingClientRect().top ? 1 : 0; let raf = 0, job = null; const next = f => { job = f; raf = raf || requestAnimationFrame(() => { raf = 0; const j = job; job = null; j(); }); };
  let w = null, wt = 0;
  ed.addEventListener('wheel', e => {
    if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); if (!E) return; const p = pane(e.clientY), x = e.clientX, y = e.clientY;
    if (!w || w.p !== p || Math.hypot(w.x - x, w.y - y) > 4) w = { p, x, y, z: E[p].zoom(), at: E[p].hold(x, y) }; clearTimeout(wt); wt = setTimeout(() => { w = null; }, 220);
    const d = e.deltaMode ? Math.sign(e.deltaY) * 10 : e.deltaY; w.z = Math.max(.6, Math.min(3, w.z * Math.exp(-Math.max(-.1, Math.min(.1, d * .01))))); const g = w; next(() => E[p].setZoom(Math.abs(g.z - 1) < .02 ? 1 : g.z, g.at));
  }, { passive: false });
  /* Lines are drawn again while zooming, so a finger can lose the line it started on: listen on that line itself. */
  const F = new Map(), known = new WeakSet(); let g = null;
  const two = () => { const [a, b] = [...F.values()]; return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  const sync = e => { const on = new Map([...e.touches].map(t => [t.identifier, t])); for (const k of [...F.keys()]) { const t = on.get(k); if (t) F.set(k, { x: t.clientX, y: t.clientY }); else F.delete(k); } };
  const end = e => { sync(e); if (F.size < 2 && g) { E[g.p].view.scrollDOM.style.overflow = ''; g = null; } };
  const move = e => { sync(e); if (!g || F.size < 2) return; if (e.cancelable) e.preventDefault(); const t = two(), q = g; next(() => E[q.p].setZoom(q.z * t.d / q.d, q.at, t.x, t.y)); };
  ed.addEventListener('touchstart', e => {
    if (!E || e.target.closest('.bar,.keys,.objs')) return; if (!known.has(e.target)) { known.add(e.target); e.target.addEventListener('touchmove', move, { passive: false }); e.target.addEventListener('touchend', end); e.target.addEventListener('touchcancel', end); }
    for (const t of e.changedTouches) F.set(t.identifier, { x: t.clientX, y: t.clientY }); sync(e);
    if (F.size >= 2) { if (e.cancelable) e.preventDefault(); const t = two(), p = g ? g.p : pane(t.y); E[p].view.scrollDOM.style.overflow = 'hidden'; g = { p, d: t.d, z: E[p].zoom(), at: E[p].hold(t.x, t.y) }; }
  }, { passive: false });
  for (const n of ['gesturestart', 'gesturechange']) ed.addEventListener(n, e => e.preventDefault());
}
function editors() {
  if (E) return; const host = {
    objects: () => U, index: () => ui, version: () => ver + ':' + ui, get lang() { return cur.lang; }, run: () => act('run'), breaks: () => breaks(), saved: (p, k) => save.get(k + (p < 0 ? 0 : 1)), save: (p, k, v) => save.set(k + (p < 0 ? 0 : 1), v), look(p, z, w) { const i = p < 0 ? 0 : 1, b = $(`[data-h="${i}.zoom1"]`); b.textContent = Math.round(z * 100) + '%'; b.hidden = z === 1; $(`[data-h="${i}.wrap"]`).setAttribute('aria-pressed', w); }, history(p, u, r) { const i = p < 0 ? 0 : 1; $(`[data-h="${i}.undo"]`).disabled = !u; $(`[data-h="${i}.redo"]`).disabled = !r; }, format: () => act('fmt'),
    renamed(old, name, sec) {   // the declaration is already changed; now everything else that uses the variable
      const u = U[ui], me = S.nameOf(u.decl), low = x => x.toLowerCase(), has = x => S.varsOf(x.decl).some(v => low(v.n) === low(old));
      for (const x of U) {
        const mine = /^(METHOD|PROPERTY)$/.test(x.kind) && x.owner === me && !has(x), own = x === u || mine || (sec === 'global' && !has(x)), boss = U.find(y => y.kind === 'FUNCTION_BLOCK' && S.nameOf(y.decl) === x.owner), inst = new Set([...S.varsOf(x.decl), ...(boss && x.owner ? S.varsOf(boss.decl) : [])].filter(v => low(v.t.replace(/^ARRAY\b.*?\]\s*OF\s+/i, '').replace(/^(REFERENCE|POINTER)\s+TO\s+/i, '')) === low(me)).map(v => low(v.n)));
        x.impl.forEach((t, k) => { if (t == null) return; const ch = S.rename(t, old, name, { own, inst, unit: u.kind === 'PROGRAM' ? me : '' }); if (!ch.length) return; x.impl[k] = S.apply(t, ch); if (x === u && k === ki) E[1].set(x.impl[k]); else if (x._s) x._s.i[k] = null; });
      }
      if (visu && u.kind === 'PROGRAM') { const a = low(me + '.' + old); let n = 0; for (const e of visu.el) for (const k of ['v', 'tvar', 'cvar', 'inv', 'dis', 'tog', 'wr', 'key', 'mx', 'my', 'ir']) { const neg = /^NOT\s+/i.exec(e[k] || '')?.[0] || '', p = (e[k] || '').slice(neg.length); if (low(p) === a || (low(p).startsWith(a) && /[.[]/.test(p[a.length]))) { e[k] = neg + me + '.' + name + p.slice(a.length); n++; } } if (n) { save.set(cur.key + '.visu', JSON.stringify(visu)); if (V) V.key = null; } }
      ver++; edited();
    },
    focus(p, has) { box.classList.toggle('typing', has); if (has) box.classList.toggle('fd', p < 0); },
    locked, deny, changed(p, text) { if (p < 0) { const n = S.nameOf(U[ui].decl); U[ui].decl = text; if (S.nameOf(text) !== n) { U.forEach(x => { if (x.owner === n && /^(METHOD|PROPERTY)$/.test(x.kind)) x.owner = S.nameOf(text); }); tabs(); } } else U[ui].impl[ki] = text; edited(); }
  };
  E = [S.pane($('.pd .pb'), -1, host), S.pane($('.pi .pb'), 0, host)]; E.forEach(e => e.look());
}
const code = () => S.join(U).text, normal = s => S.join(S.split(s)).text;
/* The parts are saved as they are, so that an unfinished comment or VAR block does not mix up the objects at the next visit. */
const saveParts = () => save.set(cur.key + '.parts', JSON.stringify(U.map(({ kind, decl, impl, owner }) => ({ kind, decl, impl, owner }))));
function keepParts(text) { try { const L = JSON.parse(save.get(cur.key + '.parts')); return Array.isArray(L) && L.length && S.join(L).text === text ? L : null; } catch { return null; } }
function edited() { ver++; if (!bg) PLC.in = PLC.strict = false; dirty = true; pause(); release(); online(); $('.res').hidden = true; save.set(cur.key, code()); saveParts(); tree.classList.add('old'); if (bad) { bad = null; E.forEach(e => e.error(0)); tabs(); } say(T.edited); clearTimeout(check); check = setTimeout(live, 1100); }
function live() { if (!X || !dirty || busy || box.hidden) return; if (E.some(e => e.picking())) { check = setTimeout(live, 700); return; } obj = 0; const r = compile(code()); if (!dirty) return; if (r.err) fault(r.err, true); else say(bg ? T.tc.chk : T.live, 'good'); }
/* ---------- visualization (HMI) ---------- */
let visu = null, V = null, vo = false, where = new Map();   // visu: the page, V: its editor, vo: the page is open
/* Pages that are not code: axis, EtherCAT devices, Scope (plant.js). They lie over the two editors, which stay as they are. */
let po = null; const PNAME = { 'io:dev': 'Device 1 (EtherCAT)', 'io:img': 'Image', 'io:el1': 'EL1004', 'io:el2': 'EL2008', 'io:drive': 'EL7-EC400S', 'io:enc': 'EAL580', 'io:fts': 'FTS IFB-EC', 'io:sewm': 'SEW drives', 'io:t50': 'EK1100', 'io:t51': 'EL1859 (51)', 'io:t52': 'EL1859 (52)', 'io:t53': 'EL3072', 'io:t54': 'EL5102', 'io:t55': 'EK1110', 'sew:0': 'SEW MOVIDRIVE', sc: 'Scope', 'inf:sync': 'SyncUnits', 'inf:wc': 'InfoData' }, pname = id => PNAME[id] || 'Axis ' + (+id.slice(3) + 1);
function openPage(id) {
  if (vo) show(ui, ki); po = id; box.classList.add('page'); $('.ed').classList.add('pgo'); $('.pw').hidden = false; tabs(); if (innerWidth <= 800) tab(0); const [t, k] = id.split(':'); $('.msg').classList.remove('stop');
  window.STPlant.open({ t, k, i: +k }, {
    X: () => X, str, code, ms: MS, nc: () => cur.nc, lang: () => cur.lang, on: () => on, held: () => !!held, conf: () => PLC.strict0 && !PLC.run, locked, ready: () => !!(X && obj && !dirty), broken: () => !!bad, load: async () => { if (!locked() && !(PLC.strict0 && !PLC.run)) await start(false, true); }, play: () => act('run'), say, go: openPage, fields: fieldsOf, type: n => put(n, p => X.st_type(p)), place: placeOf, keep: (k, v) => save.set(cur.key + '.' + k, JSON.stringify(v)),
    vars: scopeVars, links: () => [...ioLinks(), ...fbLinks()].filter(v => v.to), ioVars: ioLinks, sizeOf: t => ({ BOOL: 1, BYTE: 1, SINT: 1, USINT: 1, WORD: 2, INT: 2, UINT: 2, DWORD: 4, DINT: 4, UDINT: 4, REAL: 4 }[t.toUpperCase()] || 0), link: (v, to) => setLink(v, to), unlink: v => setLink(v, ''), newVar
  }, $('.pw')).catch(e => { console.error(e); say(T.crash, 'err'); });
}
function closePage() { if (!po) return; po = null; window.STPlant.close(); box.classList.remove('page'); $('.ed').classList.remove('pgo'); $('.pw').hidden = true; if (E) E.forEach(e => e.view.requestMeasure()); }
/* Every variable with AT %I* or AT %Q*, and what it is linked to by the attribute TcLinkTo above it. */
const LINKRE = /\{\s*attribute\s+'TcLinkTo'\s*:=\s*'([^']*)'\s*\}[ \t]*\n?/i;
function ioLinks() {
  const o = [], N = S.gvlNames(U); U.forEach((u, i) => { if (!/^(PROGRAM|VAR_GLOBAL)$/.test(u.kind)) return; const pre = N.get(u) || S.nameOf(u.decl), L = u.decl.split('\n'); let to = ''; for (const l of L) { const a = l.match(/attribute\s+'TcLinkTo'\s*:=\s*'([^']*)'/i); if (a) to = a[1]; const m = l.replace(/\{[^}]*\}/g, '').match(/^\s*([A-Za-z_]\w*)\s+AT\s+%([IQ])\*\s*:\s*([A-Za-z_]\w*)/i); if (m) { o.push({ v: pre + '.' + m[1], t: m[3], out: /q/i.test(m[2]), to: to.replace(/^.*?\(EtherCAT\)\^/, ''), i }); to = ''; } else if (!a && l.trim() && !/^\s*(\/\/|\(\*)/.test(l)) to = ''; } }); return o;
}
const LINK0 = 'TIID^Device 1 (EtherCAT)^';
function newDecl(i, text) { const live = X && obj && !dirty ? { on, keep: snapshot(), t: X.st_time(), n: cycles, dev: devState() } : null, u = U[i]; u.decl = text; if (u._s) u._s.d = null; if (i === ui) E[0].set(text); else edited(); if (live) relink(live); }
function setLink(v, to) {
  const e = ioLinks().find(x => x.v === v); if (!e || locked()) return; const n = v.split('.').pop(), L = U[e.i].decl.split('\n'), k = L.findIndex(l => new RegExp(`^\\s*(?:\\{[^}]*\\}\\s*)?${n}\\s+AT\\s+%`, 'i').test(l)); if (k < 0) return;
  L[k] = L[k].replace(LINKRE, ''); let q = k; if (q > 0 && LINKRE.test(L[q - 1]) && !L[q - 1].replace(LINKRE, '').trim()) { L.splice(q - 1, 1); q--; } if (to) L.splice(q, 0, (L[q].match(/^\s*/) || [''])[0] + `{attribute 'TcLinkTo' := '${LINK0}${to}'}`); newDecl(e.i, L.join('\n'));
}
function newVar(h) {
  const u = mainU(); if (!u) return ''; const w = h.n.split('^'), last = w[w.length - 1], ch = (h.n.match(/Channel (\d)/) || [])[1] || '', pre = { BOOL: 'b', REAL: 'f' }[h.t] || 'n', base = pre + last.replace(/\b\w/g, c => c.toUpperCase()).replace(/\W/g, '') + ch, used = new Set(S.varsOf(u.decl).map(v => v.n.toLowerCase())); let n = base, k = 2; while (used.has(n.toLowerCase())) n = base + '_' + k++;
  const L = u.decl.split('\n'); let at = L.findIndex(l => /^\s*END_VAR\b/.test(l)); const T_ = [`    {attribute 'TcLinkTo' := '${LINK0}${h.n}'}`, `    ${n} AT %${h.out ? 'Q' : 'I'}* : ${h.t};`]; if (at < 0) { L.push('VAR', ...T_, 'END_VAR'); } else L.splice(at, 0, ...T_); newDecl(U.indexOf(u), L.join('\n')); return S.nameOf(u.decl) + '.' + n;
}
/* After a change of the links: load again and keep all values. */
const devState = () => { const m = new Uint8Array(X.memory.buffer); return [m.slice(X.st_dev(), X.st_dev() + X.st_devsize()), m.slice(X.st_image(), X.st_image() + 768)]; }, devBack = d => { const m = new Uint8Array(X.memory.buffer); m.set(d[0], X.st_dev()); m.set(d[1], X.st_image()); };   // the simulated devices
async function relink(v) { pause(); if (!await start(true)) return; putBack(v.keep); X.st_settime(v.t); cycles = v.n; devBack(v.dev); refresh(); if (v.on) act('run', true); }
/* Variables for the Scope: all numbers and BOOLs, and the values of every axis. */
function scopeVars() { const db = S.scan(U), o = []; for (const v of programVars()) { if (/^AXIS_REF$/i.test(v.t)) for (const m of db.t.nctoplc_axis_ref.v) o.push({ path: `${v.path}.NcToPlc.${m.n}`, t: m.t }); else o.push(v); } return o.filter(v => { const p = placeOf(v.path); return p && p.k <= K.TIME; }).sort((a, b) => a.path.split('.').length - b.path.split('.').length); }
const axisVars = () => { const o = []; for (const u of U) if (/^(PROGRAM|VAR_GLOBAL|FUNCTION_BLOCK)$/.test(u.kind)) for (const v of S.varsOf(u.decl)) if (/\bAXIS_REF$/i.test(v.t) && v.s !== 'in_out') { const a = v.t.match(/\[\s*(\d+)\s*\.\.\s*(\d+)/), n = a ? Math.min(16, a[2] - a[1] + 1) : 1; for (let i = 0; i < n; i++) o.push(v.n); } return o; };
function visuMode() { $('.ed').classList.toggle('vis', vo); $('.vw').hidden = !vo; box.classList.toggle('visu', vo); box.classList.toggle('vlive', vo && (on || locked())); }
function openVisu() {
  closePage();
  if (!visu) visu = window.STVisu.page([]); const was = U[ui]; if (was && !vo && E) { was._s.d = E[0].state(); if (was.impl.length) was._s.i[ki] = E[1].state(); } vo = true; visuMode();
  if (!V) V = new window.STVisu.Editor($('.vw'), { get lang() { return cur.lang; }, vars: programVars, save(p) { visu = p; save.set(cur.key + '.visu', JSON.stringify(p)); }, read: readVar, write: writeVar, time: () => cycles * MS / 1000, message: t => say(t, 'warn') });
  if (V.key !== cur.key || V.P !== visu) { V.go(false); V.load(visu); visu = V.P; V.key = cur.key; } V.go(on || locked()); V.view(); tabs(); if (innerWidth <= 800) tab(0);
}
function dropVisu() { if (deny()) return; if (!confirm(T.vdel)) return; visu = null; vo = false; save.set(cur.key + '.visu', 'null'); visuMode(); show(ui, ki); }
function programVars() {   // [{ path, n, t, out }] of the first PROGRAM, with the inputs and outputs of its function blocks
  const PS = [mainU(), ...U.filter(u => u.kind === 'PROGRAM' && u !== mainU())]; if (!PS[0]) return []; const db = S.scan(U), im = PS.map(P => S.clean(P.impl[0] || '')).join('\n'), o = []; for (const P of PS) { const nm = S.nameOf(P.decl); for (const v of S.varsOf(P.decl)) { const out = new RegExp(`(?:^|;|\\bTHEN|\\bELSE|\\bDO|:)\\s*${v.n}\\s*:=|=>\\s*${v.n}\\b`, 'im').test(im); const q = im && S.clean(P.decl).match(new RegExp(`\\b${v.n}\\b[^;]*?:=\\s*(-?[\\d.]+)\\s*;`, 'i')); o.push({ path: nm + '.' + v.n, n: v.n, t: v.t, out, init: q ? +q[1] : 0 }); const T_ = db.t[v.t.toLowerCase()]; if (T_ && /^(fb|struct)$/.test(T_.kind)) for (const m of T_.v) if (/^(input|output|field)$/.test(m.s)) o.push({ path: `${nm}.${v.n}.${m.n}`, n: m.n, t: m.t, out: m.s !== 'input' }); const a = v.t.match(/^ARRAY\s*\[\s*(-?\d+)\s*\.\.\s*(-?\d+)\s*\]\s*OF\s+(.+)$/i); if (a) for (let i = +a[1]; i <= +a[2] && i < +a[1] + 20; i++) o.push({ path: `${nm}.${v.n}[${i}]`, n: `${v.n}[${i}]`, t: a[3], out }); } } for (const [u, n] of S.gvlNames(U)) for (const v of S.varsOf(u.decl)) if (v.s !== 'const') o.push({ path: n + '.' + v.n, n: v.n, t: v.t, out: new RegExp(`(?:\\b${n}\\s*\\.\\s*|^|;)\\s*${v.n}\\s*:=`, 'im').test(im), init: 0 }); return o;
}
const mainU = () => S.mainOf(U);
const programs = () => U.filter(u => u.kind === 'PROGRAM' && u !== mainU()).map(u => { const n = S.nameOf(u.decl), t = put(n, p => X.st_type(p)); return { n, t, p: t && X.st_inst(t) }; }).filter(x => x.p);   // the other programs
function placeOf(path) {
  if (!obj) return null; const k = path.toLowerCase(); if (where.has(k)) return where.get(k); let q = X.st_type(0), p = obj, w = k.match(/\w+|\[-?\d+\]/g) || [], r = null; const main = str(X.st_tname(q)).toLowerCase(); if (w[0] === main) w = w.slice(1); else if (/^gvl/.test(w[0] || '')) { const g = globals(); if (g) { q = g.t; p = g.p; w = w.slice(1); } } else if (w.length > 1) { const o = programs().find(x => x.n.toLowerCase() === w[0]); if (o) { q = o.t; p = o.p; w = w.slice(1); } }
  for (const x of w) { const kd = X.st_kind(q); if (x[0] === '[') { const i = +x.slice(1, -1); if (kd !== K.ARRAY || X.st_dims(q) !== 1 || i < X.st_lo(q, 0) || i > X.st_hi(q, 0)) { q = 0; break; } const e = X.st_elem(q); p += (i - X.st_lo(q, 0)) * X.st_size(e); q = e; } else { const f = kd === K.FB || kd === K.STRUCT ? fieldsOf(q).find(y => y.n.toLowerCase() === x && y.s !== 3) : null; if (!f) { q = 0; break; } q = f.t; p += f.off; } }
  if (q && w.length && X.st_kind(q) <= K.ENUM) r = { q, p, k: X.st_kind(q) }; where.set(k, r); return r;
}
/* {attribute 'TcLinkTo' := '.a := TIID^...; .b := TIID^...'} above an instance of a function block */
function fbLinks() {
  const o = [], N = S.gvlNames(U); U.forEach((u, i) => { if (!/^(PROGRAM|VAR_GLOBAL)$/.test(u.kind)) return; for (const m of u.decl.matchAll(/\{\s*attribute\s+'TcLinkTo'\s*:=\s*'(\s*\.[^']*)'\s*\}\s*([A-Za-z_]\w*)\s*:\s*([A-Za-z_]\w*)/gi)) {
    const f = U.find(x => x.kind === 'FUNCTION_BLOCK' && S.nameOf(x.decl).toLowerCase() === m[3].toLowerCase()); if (!f) continue;
    for (const p of m[1].split(';')) { const q = p.match(/^\s*\.(\w+)\s*:=\s*(.*?)\s*$/s), a = q && f.decl.match(new RegExp(`\\b${q[1]}\\s+AT\\s+%([IQ])\\*\\s*:\\s*(\\w+)`, 'i')); if (a) o.push({ v: `${N.get(u) || S.nameOf(u.decl)}.${m[2]}.${q[1]}`, t: a[2], out: /q/i.test(a[1]), to: q[2].replace(/^.*?\(EtherCAT\)\^/, ''), i }); }
  } }); return o;
}
function readVar(path) { const a = placeOf(path); if (!a) return null; if (a.k === K.STR) { const s = str(X.st_text(a.q, a.p)); return { v: s, s, k: 4 }; } return { v: X.st_geti(a.q, a.p), s: str(X.st_show(a.q, a.p)), k: a.k }; }
function writeVar(path, v) { const a = placeOf(path); if (!a) return; if (a.k === K.STR) put(String(v), p => X.st_sets(a.q, a.p, p)); else X.st_setd(a.q, a.p, Number(v)); }

function put_(text, keep) { const v0 = vo; U = keepParts(text) || S.split(text); U.forEach(u => { u._s = { i: [] }; }); ver++; bad = null; const u = keep && ui < U.length ? ui : Math.max(0, U.findIndex(x => x.impl.length)); ui = -1; show(u, 0); if (keep && v0) openVisu(); }
function show(u, k = 0) {
  if (U[ui] && !vo) { U[ui]._s.d = E[0].state(); if (U[ui].impl.length) U[ui]._s.i[ki] = E[1].state(); }
  closePage(); vo = false; visuMode(); ui = u; ki = k; const o = U[u]; E[0].show(o._s.d || o.decl); $('.ed').classList.toggle('only', !o.impl.length); if (o.impl.length) E[1].show(o._s.i[k] || o.impl[k] || '');
  tabs(); if (bad) flag(); mark(); online();
}
function tabs() {
  const h = []; U.forEach((u, i) => { const n = title(u), full = (u.kind === 'METHOD' || u.kind === 'PROPERTY') && u.owner ? u.owner + '.' + n : n; (u.kind === 'PROPERTY' ? [0, 1] : [0]).forEach(k => { const a = !vo && !po && i === ui && k === ki; h.push(`<span class="o${a ? ' on' : ''}${bad?.u === i && (bad.p < 1 ? 0 : bad.p) === k ? ' er' : ''}"><button role="tab" aria-selected="${a}" data-o="${i}.${k}">${esc(full)}${u.kind === 'PROPERTY' ? k ? ' (Set)' : ' (Get)' : ''}</button>${a && U.length > 1 ? `<button class="rm" data-x="${i}" aria-label="${esc(T.del(full))}">${ic(X_)}</button>` : ''}</span>`); }); });
  if (visu) h.push(`<span class="o vt_${vo ? ' on' : ''}"><button role="tab" aria-selected="${vo}" data-o="visu">Visualization</button>${vo ? `<button class="rm" data-x="visu" aria-label="${esc(T.vdel)}">${ic(X_)}</button>` : ''}</span>`);
  if (po) h.push(`<span class="o on"><button role="tab" aria-selected="true" data-o="page">${esc(pname(po))}</button><button class="rm" data-x="page" aria-label="${esc(T.pgx)}">${ic(X_)}</button></span>`);
  const t = $('.ot'), y = t.scrollLeft; t.innerHTML = h.join(''); t.scrollLeft = y; const a = t.querySelector('.on'); if (a) { if (a.offsetLeft < t.scrollLeft) t.scrollLeft = a.offsetLeft - 8; else if (a.offsetLeft + a.offsetWidth > t.scrollLeft + t.clientWidth) t.scrollLeft = a.offsetLeft + a.offsetWidth - t.clientWidth + 8; }
  if (SX && sxOpen) SX.draw();
}
/* ---------- ESI Studio (docs/esi-studio): reads the device file of any maker and sends the code of the device back ---------- */
let esiBack = null;
function esiOpen() {
  if (deny() || box.querySelector('.esi')) return; esiBack = document.activeElement; const w = document.createElement('div'); w.className = 'esi';
  w.innerHTML = `<div class="esih"><b>ESI Studio</b><button class="ib" aria-label="${esc(T.esix)}">${ic(X_)}</button></div><iframe title="ESI Studio" src="esi-studio/index.html?lang=${cur.lang}"></iframe>`; w.querySelector('button').onclick = esiClose; box.append(w); w.querySelector('button').focus();
}
function esiClose() { const w = box?.querySelector('.esi'); if (!w) return; w.remove(); esiBack?.isConnected && esiBack.focus({ preventScroll: true }); }
addEventListener('message', e => { const f = box?.querySelector('.esi iframe'); if (!f || e.source !== f.contentWindow || e.origin !== location.origin || e.data?.esi == null) return; if (e.data.close) return esiClose(); esiAdd(e.data); });
/* The same device again replaces its old objects. A function block is also called in the main program. */
function esiAdd({ esi, text, call }) {
  if (deny() || typeof text !== 'string') return; const vars = u => S.varsOf(u.decl).map(v => v.n.toLowerCase()), same = (a, b) => a.kind === b.kind && (a.kind === 'VAR_GLOBAL' ? vars(a).some(n => vars(b).includes(n)) : S.nameOf(a.decl).toLowerCase() === S.nameOf(b.decl).toLowerCase());
  if (U[ui] && po) closePage(); const N = S.split(text).filter(u => /^(TYPE|FUNCTION_BLOCK|VAR_GLOBAL|PROGRAM)$/.test(u.kind)), L = U.map(u => ({ kind: u.kind, decl: u.decl, impl: [...u.impl], owner: u.owner })); const m0 = S.mainOf(L); for (const n of N) { const i = L.findIndex(u => same(u, n)); if (i < 0) L.push(n); else L[i] = n; }
  const m = m0 && L.includes(m0) ? m0 : S.mainOf(L), c = String(call || ''), id = /^P_(\w+)\(/.exec(c)?.[1];
  if (m && c) {   // every call once; the program P_X calls the blocks itself
    let t = m.impl[0] || ''; if (id) t = t.split('\n').filter(q => !new RegExp(`^\\s*GVL_${id}\\.fb${id}_\\d+\\(\\);\\s*$`).test(q)).join('\n'); const was = S.clean(t), more = c.split('\n').filter(q => q && !was.includes(q.replace(/\(.*/, '') + '(')); m.impl[0] = more.length ? t.replace(/\s*$/, '') + (t.trim() ? '\n' : '') + more.join('\n') : t;
  }
  esiClose(); U = L; U.forEach(u => { u._s = { i: [] }; }); ver++; bad = null; ui = -1; show(Math.max(0, L.indexOf(c && m ? m : L.find(u => N.includes(u)))), 0); edited(); tab(0); say(T.esiok(String(esi), c && m ? S.nameOf(m.decl) : ''), 'good');
}
function addObject(kind, from = ui) {
  if (deny()) return;
  if (kind === 'VISU') { openVisu(); V.saved(); return; }
  const names = new Set(U.map(u => S.nameOf(u.decl).toLowerCase())), nm = b => { let n = b, i = 2; while (names.has(n.toLowerCase())) n = b + i++; return n; }; let at = U.length, owner;
  if (kind === 'METHOD' || kind === 'PROPERTY') { const o = U[from]; owner = o.kind === 'FUNCTION_BLOCK' || o.kind === 'INTERFACE' ? S.nameOf(o.decl) : o.owner; if (!owner) return say(T.noOwner, 'warn'); at = U.findIndex(u => S.nameOf(u.decl) === owner) + 1; while (at < U.length && /^(METHOD|PROPERTY)$/.test(U[at].kind)) at++; }
  const D = { PROGRAM: () => `PROGRAM ${nm('P_New')}\nVAR\nEND_VAR`, FUNCTION_BLOCK: () => `FUNCTION_BLOCK ${nm('FB_New')}\nVAR_INPUT\nEND_VAR\nVAR_OUTPUT\nEND_VAR\nVAR\nEND_VAR`, FUNCTION: () => `FUNCTION ${nm('F_New')} : INT\nVAR_INPUT\nEND_VAR\nVAR\nEND_VAR`, METHOD: () => `METHOD PUBLIC ${nm('NewMethod')} : BOOL\nVAR_INPUT\nEND_VAR`, PROPERTY: () => `PROPERTY PUBLIC ${nm('NewProperty')} : INT`, INTERFACE: () => `INTERFACE ${nm('I_New')}`, VAR_GLOBAL: () => `{attribute 'qualified_only'}\nVAR_GLOBAL\n    nGlobal${GL().length || ''} : INT;\nEND_VAR`, STRUCT: () => `TYPE ${nm('ST_New')} :\nSTRUCT\n    nValue : INT;\nEND_STRUCT\nEND_TYPE`, ENUM: () => `{attribute 'qualified_only'}\n{attribute 'strict'}\nTYPE ${nm('E_New')} :\n(\n    Idle    := 0,\n    Running := 10\n) UINT;\nEND_TYPE` };
  const ow = owner && U.find(u => S.nameOf(u.decl) === owner), noImpl = /^(INTERFACE|STRUCT|ENUM|VAR_GLOBAL)$/.test(kind) || ow?.kind === 'INTERFACE'; const u = { kind: kind === 'STRUCT' || kind === 'ENUM' ? 'TYPE' : kind, decl: D[kind](), impl: noImpl ? [] : kind === 'PROPERTY' ? ['', null] : [''], owner, _s: { i: [] } };
  const old = U[ui]; if (old) { old._s.d = E[0].state(); if (old.impl.length) old._s.i[ki] = E[1].state(); } U.splice(at, 0, u); ui = -1; ver++; show(at, 0); edited(); E[0].view.focus();
}
function remove(i) { if (deny()) return; const u = U[i], n = title(u); if (!confirm(T.del(n))) return; let c = 1; if (u.kind === 'FUNCTION_BLOCK' || u.kind === 'INTERFACE') while (i + c < U.length && U[i + c].owner === n) c++; if (c >= U.length) return; U.splice(i, c); ui = -1; ver++; show(Math.min(i, U.length - 1), 0); edited(); }
/* ---------- Solution Explorer: the project tree on the left, as in TwinCAT ---------- */
let SX = null, sxOpen = false, sxMap = new Map();
const sxWide = () => innerWidth > 1100, sxOver = () => !sxWide(), GL = () => U.filter(u => u.kind === 'VAR_GLOBAL');
/* While the first line is being changed it can be without a name for a moment; then the last name stays. */
const title = u => { if (u.kind === 'VAR_GLOBAL') return S.gvlNames(U).get(u) || 'GVL'; const n = S.nameOf(u.decl); if (n !== '?') u._n = n; return u._n || n; };
function side(open, quiet) {
  sxOpen = open; $('.sx').hidden = !open; $('.sxb').hidden = !open || !sxOver(); $('.sxo').setAttribute('aria-expanded', open); if (!quiet && sxWide()) save.set('sx', open ? null : '0'); if (open) { withPics(); if (SX && U.length) SX.draw(); } if (!quiet && E) E.forEach(e => e.view.requestMeasure()); if (!quiet && vo && V) V.view();
}
/* The names wait for their icons, at most one second, so that both appear together. */
function withPics() { const t = $('.sxt'), p = window.__pics; if (!p) return; t.classList.add('wait'); const go = () => t.classList.remove('wait'); p.then(go); setTimeout(go, 1000); }
function explorer() {
  let shut; try { shut = new Set(JSON.parse(save.get('sx.shut') || '[]')); } catch { shut = new Set(); }
  SX = new window.STTree.Tree($('.sxt'), { nodes: sxNodes, closed: shut, save: () => save.set('sx.shut', JSON.stringify([...shut])), get T() { return T; }, open: sxGo, menu: sxMenu, act: sxAct, rename: sxRename });
  const s = $('.sx'), r = $('.sxr'), set = w => { w = Math.round(Math.max(180, Math.min(460, w))); s.style.setProperty('--sw', w + 'px'); r.setAttribute('aria-valuenow', w); save.set('sx.w', String(w)); }; set(+save.get('sx.w') || 290);
  r.addEventListener('pointerdown', e => { e.preventDefault(); r.setPointerCapture(e.pointerId); const mv = m => set(m.clientX - s.getBoundingClientRect().left), up = () => { for (const [n, f] of [['pointermove', mv], ['pointerup', up], ['pointercancel', up]]) r.removeEventListener(n, f); }; for (const [n, f] of [['pointermove', mv], ['pointerup', up], ['pointercancel', up]]) r.addEventListener(n, f); });
  r.addEventListener('keydown', e => { const d = { ArrowLeft: -16, ArrowRight: 16 }[e.key]; if (d) { e.preventDefault(); set(+r.getAttribute('aria-valuenow') + d); } });
  let wide = sxWide(); addEventListener('resize', () => { if (wide === sxWide()) return; wide = !wide; if (!box.hidden) side(wide && save.get('sx') !== '0', true); });
}
function sxNodes() {
  sxMap = new Map(); const prog = mainU(), main = prog ? S.nameOf(prog.decl) : '', name = 'Book_' + (main || title(U[0])), by = (a, b) => a.label.localeCompare(b.label, 'en', { sensitivity: 'base' });
  const leaf = (id, label, ico = 'sys', more) => ({ id, label, ico, dim: !more?.kids, ...more }), ax = axisVars(), io = [...ioLinks(), ...fbLinks()], pg = (id, label, ico) => ({ id, label, ico, on: po === id, obj: true }), er = (i, k) => bad?.u === i && (bad.p < 1 ? 0 : bad.p) === k, at = (i, k) => !vo && !po && i === ui && k === ki;
  const obj_ = (i, id, label, ico, k = 0, kids) => { let q = id, n = 2; while (sxMap.has(q)) q = id + '#' + n++; sxMap.set(q, [i, k]); return { id: q, label, ico, on: at(i, k), err: er(i, k), name: U[i].kind === 'VAR_GLOBAL' ? '' : S.nameOf(U[i].decl), menu: true, kids, obj: true, tip: T.names[{ prg: 'PROGRAM', fb: 'FUNCTION_BLOCK', fun: 'FUNCTION', itf: 'INTERFACE', met: 'METHOD', prop: 'PROPERTY', acc: 'PROPERTY', str: 'STRUCT', enm: 'ENUM', gvl: 'VAR_GLOBAL' }[ico]] }; };
  const parts = (o, n) => U.map((u, i) => [u, i]).filter(([u]) => /^(METHOD|PROPERTY)$/.test(u.kind) && u.owner === n).map(([u, i]) => { const m = S.nameOf(u.decl), id = `o:${n}.${m}`; if (u.kind === 'METHOD') return obj_(i, id, m, 'met'); const p = obj_(i, id, m, 'prop'); p.on = false; p.err = false; p.kids = [0, 1].map(k => { const a = obj_(i, `${id}.${k ? 'Set' : 'Get'}`, k ? 'Set' : 'Get', 'acc', k); a.name = ''; a.menu = false; return a; }); return p; }).sort(by);
  const pick = f => U.map((u, i) => [u, i]).filter(([u]) => f(u)), P = { PROGRAM: ['prg', ' (PRG)'], FUNCTION_BLOCK: ['fb', ' (FB)'], FUNCTION: ['fun', ' (FUN)'], INTERFACE: ['itf', ''] };
  const pous = pick(u => P[u.kind]).map(([u, i]) => { const n = S.nameOf(u.decl); return obj_(i, 'o:' + n, title(u) + P[u.kind][1], P[u.kind][0], 0, /^(FUNCTION_BLOCK|INTERFACE)$/.test(u.kind) ? parts(u, n) : null); }).sort(by);
  const duts = pick(u => u.kind === 'TYPE').map(([u, i]) => { const n = title(u); return obj_(i, 'o:' + n, n, /\b(STRUCT|UNION)\b/.test(S.clean(u.decl)) ? 'str' : 'enm'); }).sort(by), gvls = pick(u => u.kind === 'VAR_GLOBAL').map(([u, i]) => obj_(i, 'g:' + title(u), title(u), 'gvl'));
  const dir = (id, label, kids) => ({ id: 'd:' + id, label, ico: id.toLowerCase(), kids, menu: true, dir: id }), src = U.map(u => u.decl).join('\n'), libs = ['Tc2_Standard', 'Tc2_System', ...(/\b(MC_\w+|AXIS_REF)\b/i.test(src) ? ['Tc2_MC2'] : []), ...(/\bFB_EcCoESdo/i.test(src) ? ['Tc2_EtherCAT'] : []), ...(/\bFB_(FormatString|LocalSystemTime)\b/i.test(src) ? ['Tc2_Utilities'] : []), 'Tc3_Module', ...(visu ? ['System_VisuElems'] : [])];
  const prj = { id: 'prj', label: name + ' Project', ico: 'prj', menu: true, dir: 'ALL', kids: [
    leaf('i:ext', 'External Types', 'ext'), { id: 'd:ref', label: 'References', ico: 'ref', kids: libs.map(l => leaf('i:' + l, l, 'ref')), shut: true },
    dir('DUTs', 'DUTs', duts), dir('GVLs', 'GVLs', gvls), dir('POUs', 'POUs', pous), dir('VISUs', 'VISUs', visu ? [{ id: 'v', label: 'Visualization', ico: 'vis', on: vo, menu: true, obj: true }] : []),
    leaf('i:tmc', name + '.tmc', 'tmc'), { id: 'i:task', label: 'PlcTask (PlcTask)', ico: 'task', kids: main ? [{ id: 'call', label: main, ico: 'call' }] : [] }] };
  return [{ id: 'sln', label: `Solution 'Book' (1 project)`, ico: 'sln' }, { id: 'tc', label: 'Book', ico: 'tc', kids: [
    { id: 'i:sys', label: 'SYSTEM', ico: 'sys', kids: [['License', 'lic'], ['Real-Time', 'rt'], ['Tasks', 'tasks'], ['Routes', 'routes'], ['Type System', 'ext'], ['TcCOM Objects', 'com']].map(([x, c]) => leaf('i:' + x, x, c)), shut: true }, ax.length ? { id: 'd:mo', label: 'MOTION', ico: 'motion', kids: [{ id: 'd:nc', label: 'NC-Task 1 SAF', ico: 'task', kids: [leaf('i:ncimg', 'Image', 'img'), { id: 'd:axs', label: 'Axes', ico: 'tasks', kids: ax.map((n, i) => ({ id: 'ax:' + i, label: 'Axis ' + (i + 1), ico: 'axis', on: po === 'ax:' + i, obj: true })) }] }] } : leaf('i:MOTION', 'MOTION', 'motion'),
    { id: 'plc', label: 'PLC', ico: 'plc', kids: [{ id: 'plc1', label: name, ico: 'prjf', kids: [prj, io.length ? { id: 'i:inst', label: name + ' Instance', ico: 'inst', shut: true, kids: [['PlcTask Inputs', 'pin', 0, 'vin'], ['PlcTask Outputs', 'pout', 1, 'vout']].map(([l, c, q, w]) => ({ id: 'd:' + c, label: l, ico: c, kids: io.filter(v => +v.out === q).map(v => ({ id: 'n:' + v.v, label: v.v, ico: w, obj: true, go: v.i })) })).filter(n => n.kids.length) } : leaf('i:inst', name + ' Instance', 'inst')] }] },
    leaf('i:SAFETY', 'SAFETY', 'safety'), leaf('i:C++', 'C++', 'cpp'), { id: 'i:io', label: 'I/O', ico: 'io', kids: [{ id: 'd:dev', label: 'Devices', ico: 'dev', kids: [{ id: 'io:dev', label: 'Device 1 (EtherCAT)', ico: 'ecat', on: po === 'io:dev', obj: true, kids: [pg('io:img', 'Image', 'img'), pg('inf:sync', 'SyncUnits', 'sync'), pg('inf:wc', 'InfoData', 'inf'), { id: 'd:t1', label: 'Term 1 (EK1200)', ico: 'ek', kids: [pg('io:el1', 'Term 2 (EL1004)', 'el1'), pg('io:el2', 'Term 3 (EL2008)', 'el2')] }, pg('io:drive', 'Drive 4 (EL7-EC400S)', 'drv'), pg('io:enc', 'Box 5 (Baumer EAx580 EtherCAT Encoder)', 'enc'), pg('io:fts', 'Box 6 (SCHUNK FTS V2.3)', 'fts'), pg('io:sewm', 'Drive 11 ... 42 (MOVI-C MOVIDRIVE CiA402)', 'drv'), { id: 'd:t50', label: 'Term 50 (EK1100)', ico: 'ek', shut: !/^io:t5/.test(po || ''), kids: [pg('io:t50', 'Term 50 (EK1100)', 'ek'), pg('io:t51', 'Term 51 (EL1859)', 'el1'), pg('io:t52', 'Term 52 (EL1859)', 'el1'), pg('io:t53', 'Term 53 (EL3072)', 'el1'), pg('io:t54', 'Term 54 (EL5102)', 'el1'), pg('io:t55', 'Term 55 (EK1110)', 'ek')] }, ...(cur?.page === 'sew:0' ? [pg('sew:0', cur.nc ? cur.nc.many ? 'Drive 3 ... (EL7, MOVIDRIVE)' : cur.nc.J[0].k === 'drv' ? 'Drive 1 (EL7-EC400S)' : 'Drive 1 ... (MOVI-C MOVIDRIVE CiA402)' : 'Drive 7 to 10 (MOVI-C MOVIDRIVE CiA402)', 'drv')] : [])] }, { id: 'esi', label: T.esi, ico: 'ecat', obj: true }] }, { id: 'i:Mappings', label: 'Mappings', ico: 'map', kids: io.filter(v => v.to).map((v, i) => ({ id: 'm:' + i + ':' + v.v, label: `${v.v} ${v.out ? '->' : '<-'} ${v.to.split('^').slice(-1)}`, ico: v.out ? 'vout' : 'vin', dim: false, obj: true, go: v.i })), shut: true }], shut: !io.length && !/^(io|inf):/.test(po || '') }] },
    { id: 'sc', label: 'Scope', ico: 'scope', on: po === 'sc', obj: true }];
}
function sxGo(id) {
  const h = $('.sxi'), m = sxMap.get(id); if (id === 'call') { const i = U.indexOf(mainU()); show(i, 0); } else if (id === 'v') openVisu(); else if (id === 'esi') { if (sxOver()) side(false); return esiOpen(); } else if (/^(ax:|io:|inf:|sew:|sc$)/.test(id)) openPage(id); else if (/^[mn]:/.test(id)) show(SX.node(id).go, 0); else if (m) show(...m); else { const t = T.sxi[id.replace(/^[id]:/, '')]; h.hidden = !t; h.textContent = t || ''; return; }
  h.hidden = true; const n = SX.node(id); if (n?.tip) { h.hidden = false; h.textContent = `${n.name || n.label}: ${n.tip}`; } if (innerWidth <= 800) tab(0); if (sxOver()) side(false);
}
function sxMenu(id) {
  const n = SX.node(id), add = L => L.map(k => ['add:' + k, T.names[k]]), D = { DUTs: ['STRUCT', 'ENUM'], GVLs: ['VAR_GLOBAL'], POUs: ['PROGRAM', 'FUNCTION_BLOCK', 'FUNCTION', 'INTERFACE'], VISUs: visu ? [] : ['VISU'] }; if (!n) return [];
  if (n.dir) { const L = add(n.dir === 'ALL' ? Object.values(D).flat() : D[n.dir]); return L.length ? [['-', T.sxadd], ...L] : []; } if (id === 'v') return [['open', T.sxo], ['del', T.sxd]];
  const m = sxMap.get(id); if (!m || !n.menu) return []; const u = U[m[0]], L = []; if (/^(FUNCTION_BLOCK|INTERFACE)$/.test(u.kind)) L.push(['-', T.sxadd], ...add(['METHOD', 'PROPERTY']), ['-', n.name]); L.push(['open', T.sxo]); if (n.name) L.push(['ren', T.ren, 'F2']); if (U.length > 1) L.push(['del', T.sxd, 'Del']); return L;
}
function sxAct(id, k) {
  if (k === 'open') return sxGo(id); if (k === 'del') { if (id === 'v') dropVisu(); else { const m = sxMap.get(id); if (m && U.length > 1) remove(m[0]); } return; }
  const m = sxMap.get(id); addObject(k.slice(4), m ? m[0] : ui); if (innerWidth <= 800) tab(0); if (sxOver()) side(false);
}
/* A new name for an object: its declaration and every place that uses it are changed. */
function sxRename(id, to) {
  const m = sxMap.get(id), u = m && U[m[0]]; if (!u) return ''; const old = S.nameOf(u.decl), low = x => x.toLowerCase(), part = /^(METHOD|PROPERTY)$/.test(u.kind);
  if (deny()) return 'locked';
  if (!/^[A-Za-z_]\w*$/.test(to) || S.word(to)) { say(T.sxbad(to), 'warn'); return 'bad'; }
  if (low(to) !== low(old) && U.some(x => x !== u && low(S.nameOf(x.decl)) === low(to) && (part ? x.owner === u.owner : !x.owner && x.kind !== 'VAR_GLOBAL'))) { say(T.sxdup(to), 'warn'); return 'dup'; }
  if (U[ui] && !vo) { U[ui]._s.d = E[0].state(); if (U[ui].impl.length) U[ui]._s.i[ki] = E[1].state(); }
  const fam = new Set([low(u.owner || '')]), head = new Map(U.filter(x => /^(FUNCTION_BLOCK|INTERFACE)$/.test(x.kind)).map(x => [low(S.nameOf(x.decl)), ((S.clean(x.decl).match(/\b(?:EXTENDS|IMPLEMENTS)\b[^\n]*/i) || [''])[0].match(/\w+/g) || []).map(low)]));
  if (part) for (let n = 0; n !== fam.size;) { n = fam.size; for (const [k, L] of head) if (fam.has(k)) L.forEach(b => head.has(b) && fam.add(b)); else if (L.some(b => fam.has(b))) fam.add(k); }
  const base = t => low(t.replace(/^ARRAY\b.*?\]\s*OF\s+/i, '').replace(/^(REFERENCE|POINTER)\s+TO\s+/i, '').trim()), G = GL().flatMap(x => S.varsOf(x.decl));
  U.forEach(x => {
    const mine = part && fam.has(low(x.owner || (head.has(low(S.nameOf(x.decl))) ? S.nameOf(x.decl) : '-'))), vars = S.varsOf(x.decl), boss = x.owner && U.find(y => !y.owner && S.nameOf(y.decl) === x.owner), hides = vars.some(v => low(v.n) === low(old));
    const inst = new Set(part ? [...vars, ...(boss ? S.varsOf(boss.decl) : []), ...G].filter(v => fam.has(base(v.t))).map(v => low(v.n)) : []), w = { own: part ? mine && !hides : !hides, inst, sup: true };
    const same = mine && x.kind === u.kind && low(S.nameOf(x.decl)) === low(old), fix = (t, w) => { const ch = S.rename(t, old, to, w); return ch.length ? S.apply(t, ch) : null; };
    const d = part ? same ? fix(x.decl, { own: true }) : null : fix(x.decl, { own: true }); if (d != null) { x.decl = d; x._s.d = null; } if (!part && x.owner === old) x.owner = to;
    x.impl.forEach((t, k) => { if (t == null) return; const n = fix(t, w); if (n != null) { x.impl[k] = n; x._s.i[k] = null; } });
  });
  if (visu && u.kind === 'PROGRAM') { const re = new RegExp('^((?:NOT\\s+)?)' + old + '\\.', 'i'); for (const e of visu.el) for (const k in e) if (typeof e[k] === 'string') e[k] = e[k].replace(re, (_, a) => a + to + '.'); save.set(cur.key + '.visu', JSON.stringify(visu)); if (V) V.key = null; }
  const v0 = vo, a = ui, b = ki; ui = -1; vo = false; show(a, b); if (v0) openVisu(); edited(); return '';
}
function say(t, k, fix) { msg.textContent = t; msg.className = 'msg' + (k ? ' ' + k : ''); if (fix) { const b = document.createElement('button'); b.textContent = fix.label; b.onclick = fix.apply; msg.append(' ', b); } }
/* Below the message: why the error appeared and how to fix it. Open after Run, only a line while typing. */
let whyOpen = false;
function explain(text, openIt) {
  const w = window.STWhy?.why(text, cur.lang); if (!w) return; const d = document.createElement('details'); d.className = 'why'; d.open = openIt || whyOpen;
  d.innerHTML = `<summary>${esc(T.why)}</summary><p><b>${esc(T.whyA)}</b> ${esc(w.why)}</p><p><b>${esc(T.whyB)}</b> ${esc(w.fix)}</p>`; d.firstChild.onclick = () => { whyOpen = !d.open; }; msg.append(d);
}
function labels() {
  const L = { run: T.run, line: T.line1, into: T.into, out: T.out, exp: innerWidth <= 800 ? 'TwinCAT' : T.exp, step: T.step, reset: T.reset, orig: T.orig, t0: T.code, t1: cur?.mach ? T.mach : T.vals, fmt: T.fmt, check: innerWidth <= 800 ? 'Check' : T.check, live: innerWidth <= 800 ? 'Live' : T.live_ }; for (const k in L) $(`[data-a=${k}]`).textContent = L[k];
  $('.rt label span').textContent = T.speed; $('.sp option').textContent = innerWidth <= 800 ? '1x' : T.real; $('.sp').setAttribute('aria-label', T.speed); $('[data-a=close]').setAttribute('aria-label', T.close); $('.note').textContent = T.foot; $('.pd .ph b').textContent = T.decl; box.querySelectorAll('[data-h]').forEach(b => { const k = b.dataset.h.slice(2); b.title = T[k + '_'] + { undo: ' (Ctrl+Z)', redo: ' (Ctrl+Y)', wrap: ' (Alt+Z)', zoom1: ' (Ctrl+0)' }[k]; b.setAttribute('aria-label', T[k + '_'] + ', ' + (b.dataset.h[0] === '0' ? T.decl : T.impl)); }); $('.bar').setAttribute('aria-label', T.drag);
  $('.tcb').setAttribute('aria-label', T.tc.bar); $('.sxh b').textContent = T.sx; $('.sxh button').setAttribute('aria-label', T.sxc); $('.sxo').setAttribute('aria-label', T.sx); $('.sxo').title = T.sx; $('.sxt').setAttribute('aria-label', T.sx); $('.sxr').setAttribute('aria-label', T.sxw); $('.sxi').hidden = true; side(sxWide() && save.get('sx') !== '0', true);
  $('.add').setAttribute('aria-label', T.add); $('.add').innerHTML = `<option value="">+${innerWidth <= 800 ? '' : ' ' + T.add}</option>` + Object.entries(T.names).map(([k, v]) => `<option value="${k}">${v}</option>`).join('') + `<option value="ESI">${esc(T.esi)}</option>`; goBtn();
}
function goBtn() { plcBar(); const b = $('.go'); b.innerHTML = on ? ic('M8 5v14M16 5v14') + esc(T.pause) : ic('M7 4.5v15l12-7.5z') + esc(T.run); b.classList.toggle('on', on); }
/* Shows the error at its place; quick corrections for the most common mistakes. */
function flag() { E.forEach(e => e.error(0)); if (bad.u !== ui || (bad.p > 0 ? bad.p : 0) !== ki) return; E[bad.p < 0 ? 0 : 1].error(bad.line, bad.text, bad.fix); }
function quick(b) {
  const o = U[b.u], text = b.p < 0 ? o.decl : o.impl[b.p] ?? '', L = text.split('\n'), l = L[b.line - 1] ?? ''; let m;
  const line = n => ({ apply() { show(b.u, Math.max(0, b.p)); L[b.line - 1] = n; E[b.p < 0 ? 0 : 1].set(L.join('\n')); } });
  if ((m = b.text.match(/^unknown name (\w+)/)) && b.p >= 0) { const near = S.near(U, b.u, m[1]); if (near) return { label: T.fixn(near), ...line(l.replace(new RegExp('\\b' + m[1] + '\\b', 'g'), near)) }; const t = S.guess(m[1], l); return { label: T.fixd(m[1], t), apply() { show(b.u, b.p); E[0].set(S.declare(U[b.u].decl, m[1], t)); } }; }
  if (/^';' expected/.test(b.text)) { const c = l.search(/\s*(\/\/|\(\*)/), n = c < 0 ? l.trimEnd() + ';' : l.slice(0, c) + ';' + l.slice(c); return { label: T.fixs, ...line(n) }; }
  if (/^use := to assign/.test(b.text) && (m = l.match(/^([^=:<>]*?)\s*=\s*(.*)$/))) return { label: T.fixa, ...line(m[1] + ' := ' + m[2]) }; return null;
}
const tab = i => { box.classList.toggle('v', i === 1);['t0', 't1'].forEach((t, k) => $(`[data-a=${t}]`).setAttribute('aria-selected', k === i)); };

/* ---------- the TwinCAT toolbar: Config and Run mode, Login, Start, Stop, Logout ---------- */
/* run: Run mode; in: logged in; strict: logged in with the Login button, then the code is read-only as in TwinCAT.
   bg: the program that keeps running on the controller after a logout; it has an engine of its own, so the code can be changed meanwhile. */
const PLC = { run: false, in: false, strict: false }; let bg = null;
const BAR = ['act', 'run', 'cfg', 'inn', 'go', 'st', 'out'], PIC = { act: 0, run: 1, runon: 2, cfg: 3, cfgon: 4, inn: 5, inn0: 6, go: 7, go0: 8, st: 9, st0: 10, out: 11, out0: 12 };
const locked = () => PLC.in && PLC.strict;
function deny() { if (!locked()) return false; setTimeout(() => say(T.tc.e7, 'warn')); return true; }
function plcBar() {
  if (!box) return; const goes = on || !!bg?.on, has = { act: true, run: true, cfg: true, inn: PLC.run && !PLC.in, go: PLC.in && !on, st: PLC.in && on, out: PLC.in }, next = !PLC.run ? 'act' : !PLC.in ? 'inn' : !on ? 'go' : '';
  for (const k of BAR) { const b = $(`[data-a=tc-${k}]`), ico = k === 'run' && PLC.run ? 'runon' : k === 'cfg' && !PLC.run ? 'cfgon' : has[k] ? k : k + '0'; b.style.setProperty('--b', PIC[ico]); b.title = T.tc[k]; b.setAttribute('aria-label', T.tc[k]); b.setAttribute('aria-disabled', !has[k]); b.classList.toggle('nx', k === next); if (k === 'run' || k === 'cfg') b.setAttribute('aria-pressed', (k === 'run') === PLC.run); }
  const s = !PLC.run ? 'c' : (PLC.in ? 'i' : 'o') + (goes ? 1 : 0), e = $('.tst'); if (e.dataset.s !== s || e.lang !== cur?.lang) { e.dataset.s = s; e.lang = cur?.lang || 'en'; e.textContent = T.tc.s[s]; }
  box.classList.toggle('locked', locked());
}
/* A question in the middle of the editor; gives the key of the button, or null. */
function ask(text, btns) {
  return new Promise(ok => {
    const old = document.activeElement, d = document.createElement('div'); d.className = 'ask'; d.innerHTML = `<div role="alertdialog" aria-modal="true" aria-label="${esc(text)}"><p>${esc(text)}</p><div class="${btns.some(b => b[2]) ? 'big' : ''}">${btns.map(([k, l, t]) => `<button data-q="${k}">${esc(l)}${t ? `<small>${esc(t)}</small>` : ''}</button>`).join('')}</div></div>`; box.append(d); const B = [...d.querySelectorAll('button')];
    const end = k => { d.remove(); removeEventListener('st-closed', off); if (old?.isConnected && !box.hidden) old.focus({ preventScroll: true }); ok(k); }, off = () => end(null); addEventListener('st-closed', off);
    d.addEventListener('click', e => { e.stopPropagation(); const k = e.target.closest('[data-q]')?.dataset.q; if (k) end(k === 'no' ? null : k); else if (e.target === d) end(null); });
    d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); end(null); } if (/^(Tab|Arrow)/.test(e.key)) { e.preventDefault(); const i = B.indexOf(document.activeElement); B[(i + (e.shiftKey || /Up|Left/.test(e.key) ? B.length - 1 : 1)) % B.length].focus(); } }); B[0].focus();
  });
}
function noValues(text) { rows = []; tree.classList.remove('old'); tree.innerHTML = text ? `<p>${esc(text)}</p>` : ''; }
/* The controller restarts: the program and its values are gone. */
function restart(run) { pause(); release(); bg = null; obj = 0; dirty = true; cycles = 0; mio = null; Object.assign(PLC, { run, in: false, strict: false, strict0: true, old: '' }); noValues(''); showCycle(); online(); goBtn(); say(run ? T.tc.m2 : T.tc.m3, 'good'); }
/* All values of the program by name, to keep them in an online change. */
function snapshot() {
  const M = new Map(), mine = new Set(U.filter(u => /^(FUNCTION_BLOCK|PROGRAM)$/.test(u.kind)).map(u => S.nameOf(u.decl).toLowerCase())), mem = () => new Uint8Array(X.memory.buffer);
  const walk = (t, p, path, d) => {
    const k = X.st_kind(t), n = X.st_size(t), raw = a => M.set(path, { t, p, a, n, k: k + ':' + n + ':' + str(X.st_tname(t)), b: mem().slice(p + a, p + n) }); if (d > 12) return;
    if (k <= K.ENUM) raw(0); else if (k === K.FB && d && !mine.has(str(X.st_tname(t)).toLowerCase())) raw(4);
    else if (k === K.FB || k === K.STRUCT) { for (const f of fieldsOf(t)) if (f.s !== 3 && f.s !== 4) walk(f.t, p + f.off, path + '.' + f.n.toLowerCase(), d + 1); }
    else if (k === K.ARRAY) { const e = X.st_elem(t), z = X.st_size(e); if (X.st_kind(e) <= K.ENUM) raw(0); else for (let i = 0; i < n / z; i++) walk(e, p + i * z, `${path}[${i}]`, d + 1); }
  };
  walk(X.st_type(0), obj, '', 0); for (const o of programs()) walk(o.t, o.p, o.n.toLowerCase() + ':', 0); const g = X.st_global(); if (g) for (const f of fieldsOf(g)) if (f.s !== 4) walk(f.t, X.st_gimg() + f.off, 'gvl.' + f.n.toLowerCase(), 1); return M;
}
function putBack(old) { for (const [k, v] of snapshot()) { const o = old.get(k); if (o && o.k === v.k) new Uint8Array(X.memory.buffer).set(o.b, v.p + v.a); } }
/* The time that passed on the controller while nobody was logged in; at most one minute is really calculated. */
function catchUp(b) { X = b.X; obj = b.obj; cycles = b.cycles; warned = b.warned; dirty = false; clearTimeout(check); connect(true); if (b.on) { const n = Math.floor((performance.now() - b.t) * b.speed / MS), skip = Math.max(0, n - 6000); cycles += skip; return cyclesRun(n - skip); } return true; }
async function login() {
  if (!PLC.run) return say(T.tc.e1, 'warn'); if (PLC.in) return say(T.tc.e3, 'warn'); let how = 'dl', keep = null, at = 0, was = false; const b = bg;
  const enter = () => { PLC.in = PLC.strict = true; };
  if (b && b.code === code()) { bg = null; where = new Map(); bad = null; E.forEach(e => e.error(0)); enter(); if (!catchUp(b)) return; setBreaks(); makeRows(); tabs(); if (b.on) act('run', true); else goBtn(); say(T.tc.m5, 'good'); if (!vo && !po) tab(1); return; }
  if (b) { how = await ask(T.tc.q5, [['oc', T.tc.oc, T.tc.ocd], ['dl', T.tc.dl, T.tc.dld], ['nc', T.tc.nc, T.tc.ncd], ['no', T.tc.no]]); if (!how || bg !== b) return; } else if (!await ask(T.tc.q4, [['yes', T.tc.yes], ['no', T.tc.no]])) return;
  if (b && how === 'nc') { bg = null; where = new Map(); enter(); PLC.old = b.code; if (!catchUp(b)) return; makeRows(); tabs(); if (b.on) await act('run', true); else goBtn(); say(T.tc.m11, 'warn'); if (!vo && !po) tab(1); return; }
  if (b && how === 'oc') { const x = X; if (!catchUp(b)) { bg = null; return; } keep = snapshot(); keep.dev = devState(); at = X.st_time(); was = b.on; b.cycles = cycles; b.t = performance.now(); X = x; obj = 0; dirty = true; }
  const n = cycles; if (!await start()) { if (b) bg = b; PLC.in = PLC.strict = false; plcBar(); return; } enter();
  if (keep) { putBack(keep); devBack(keep.dev); X.st_settime(at); cycles = n; refresh(); online(); } if (was) await act('run', true); else goBtn(); say(keep ? T.tc.m6 : T.tc.m4, 'good'); if (!vo && !po) tab(1);
}
function logout() {
  if (!PLC.in) return say(T.tc.e6, 'warn'); if (held) return say(T.tc.e8, 'warn'); const go = on; pause(); bg = obj ? { X, obj, cycles, warned, on: go, t: performance.now(), speed, code: PLC.old || code() } : null; PLC.old = '';
  X = null; obj = 0; dirty = true; PLC.in = PLC.strict = false; noValues(T.tc.gone); online(); goBtn(); say(go ? T.tc.m9 : T.tc.m10, 'good'); tab(0); engine().catch(() => {});
}
async function plcAct(k) {
  if (busy || $('.ask')) return; const Y = [['yes', T.tc.ok], ['no', T.tc.no]];
  if (k === 'act') { if (!await ask(T.tc.q1, Y)) return; if (await ask(T.tc.q2, Y)) restart(true); else if (!PLC.run) say(T.tc.m1, 'warn'); }
  else if (k === 'run') { if (await ask(T.tc.q2, Y)) restart(true); } else if (k === 'cfg') { if (await ask(T.tc.q3, Y)) restart(false); }
  else if (k === 'inn') await login(); else if (k === 'out') logout();
  else if (!PLC.in) say(PLC.run ? T.tc.e2 : T.tc.e1, 'warn');
  else if (k === 'go') { if (on) return say(T.tc.e4, 'warn'); await act('run'); if (on) say(nb ? T.okb(nb) : T.tc.m7, 'good'); }
  else if (k === 'st') { if (!on && !held) return say(T.tc.e5, 'warn'); pause(); say(T.tc.m8, 'good'); }
}

/* ---------- run ---------- */
async function start(quiet, stay) {   // stay: an error does not close the page of the device
  if (busy) return false; busy = true;
  try {
    if (!X) { say(T.load); try { await engine(); } catch { say(T.fail, 'err'); return false; } }
    obj = 0; clearTimeout(check); let c = code(), r = compile(c), added = false; const parts = S.split(c); if (parts.length > U.length) put_(c, true);
    if (r.err && cur.alt && c === normal(cur.code)) { const a = normal(cur.alt), q = compile(a); if (!q.err) { r = q; put_(a); } }
    if (!r.err && !X.st_type(0)) { const d = str(X.st_demo()); if (d) { c = code() + '\n' + d; const q = compile(normal(c)); if (!q.err) { put_(c, true); added = true; } r = q; } }
    if (!r.err) { r = safe(() => X.st_new(X.st_type(0))); if (!r.err) obj = r.v; }
    cycles = 0; debt = 0; showCycle();
    if (r.err) { fault(r.err, stay); if (stay) again(); return false; }
    dirty = false; bad = null; bg = null; PLC.run = PLC.in = true; release(); setBreaks(); E.forEach(e => e.error(0)); tabs(); if (!quiet) say(added ? T.demo : T.ok, 'good'); where = new Map(); connect(); setNc(); X.st_clock(Date.now() / 1000 - new Date().getTimezoneOffset() * 60); makeRows(); if (po) window.STPlant.fresh(); return true;
  } finally { busy = false; }
}
/* The settings of the practice with scan and links (scan.js): speed limit of the motor, direction, position lag, AXIS_REF without an axis. */
function setNc() { const nc = cur?.nc; if (!nc) return; for (let i = 0; i < Math.min(X.st_axes(), nc.ax.length); i++) { const a = X.st_axis(i), s = nc.ax[i]; if (!s) { X.st_axcmd(a, 12, 1, 0); continue; } X.st_axcmd(a, 8, s.top, 0); X.st_axcmd(a, 9, s.rev ? 1 : 0, 0); X.st_axcmd(a, 10, s.lag, 0); X.st_axcmd(a, 11, s.vmax, 0); } }
const compile = code => put(code, p => safe(() => X.st_load(p)));
function fault(e, quiet) {
  if (!bg) PLC.in = PLC.strict = false; pause(); release(); obj = 0; dirty = true; tree.classList.add('old'); if (!e.line) { say(e.text, 'err'); explain(e.text, !quiet); if (!quiet) again(); return; }
  const m = S.join(U).map, q = S.locate(m, e.line); bad = { ...q, text: e.text }; bad.fix = quick(bad); if (bad.fix) { const f = bad.fix.apply; bad.fix.apply = () => { f(); setTimeout(() => { clearTimeout(check); live(); }, 30); }; }
  if (!quiet && po) closePage(); if (!quiet) { tab(0); show(q.u, Math.max(0, q.p)); E[q.p < 0 ? 0 : 1].go(q.line); } else { tabs(); flag(); }
  say(`${title(U[q.u])}, ${q.p < 0 ? T.decl : T.impl}, ${T.line(q.line)}${e.text}`, 'err', bad.fix); explain(e.text, !quiet); if (!quiet) again();
}
/* A changed program with an error: one button brings the original back and starts it. */
function again() {
  if (!cur.code || code() === normal(cur.code) || cur.ex) return; const b = document.createElement('button'); b.textContent = T.orig; msg.append(b);
  b.onclick = async () => { await act('orig'); if (code() !== normal(cur.code)) return; await act('run'); if (cur.page && on && !box.hidden) openPage(cur.page); };
}
let warned = '';
function cyclesRun(n) {
  if (nb || held) { for (; n > 0; n--) { const r = debug(D_GO); if (r !== 'end') return false; } }
  while (n > 0) {
    const k = mio ? 1 : Math.min(n, EVERY - cycles % EVERY), r = mio ? machineCycle() : safe(() => X.st_run(obj, k, MS)); if (r.err) { fault(r.err); return false; }
    cycles += k; n -= k; if (cycles % EVERY === 0) sample();
  }
  const w = str(X.st_warnings()).trim().split(/\n(?=line \d+:)/).pop().split(/;?\s*\n/)[0]; if (w && w !== warned) { warned = w; const q = w.match(/there is no '(?:TIID\^)?(?:[^'^]*\(EtherCAT\)\^)?([^^']+)\^/); if (q && !/^(Term [1-3] \((EK1200|EL1004|EL2008)|Drive \d+ \((EL7|MOVI)|Box 5 \(Baumer|Box 6 \(SCHUNK)/.test(q[1])) say(T.esiw(q[1]), 'warn'); else { say(T.warn + w, 'warn'); explain(w, false); } } return true;
}
function loop(t) {
  if (!on) return; const dt = Math.min(200, t - lastT); lastT = t; debt += dt * speed; const n = Math.floor(debt / MS); debt -= n * MS;
  const t0 = performance.now(); let left = n; while (left > 0 && on) { const k = Math.min(left, 100); if (!cyclesRun(k)) return; left -= k; if (performance.now() - t0 > 40) { debt = 0; break; } }
  refresh(); timer = requestAnimationFrame(loop);
}
function pause() { const was = on; on = false; cancelAnimationFrame(timer); if (box) { goBtn(); if (V) V.go(locked()); visuMode(); if (was && held) mark(); } }
function showCycle() { const s = cycles * MS / 1000; $('.cy').textContent = T.cyc(cycles + (held ? 1 : 0), s < 60 ? s.toFixed(2) + ' s' : `${Math.floor(s / 60)} min ${(s % 60).toFixed(0)} s`); }
async function act(a, again) {
  if (a.startsWith('tc-')) return plcAct(a.slice(3)); if (locked() && (a === 'fmt' || a === 'check')) return void deny();
  if (a === 'close') return close(); if (a === 'sx' || a === 'sx0') { side(a === 'sx' ? !sxOpen : false); if (sxOpen) { if (matchMedia('(pointer:fine)').matches || sxOver()) SX.focus(SX.cur); } else $('.sxo').focus(); return; } if (a === 't0' || a === 't1') return tab(+a[1]);
  if (a === 'run') { if (on) return pause(); if ((dirty || !obj) && !await start()) return; on = true; if ((held || nb) && !msg.classList.contains('err')) say(nb ? T.okb(nb) : T.ok, 'good'); mark(); goBtn(); if (vo) V.go(true); visuMode(); if (!vo && !po && !again) tab(1); lastT = performance.now(); timer = requestAnimationFrame(loop); return; }
  if (a === 'step') { pause(); if ((dirty || !obj) && !await start()) return; if (cyclesRun(1)) { release(); online(); if (cycles % EVERY) sample(); refresh(); } if (!vo && !po && !held) tab(1); return; }
  if (a === 'line' || a === 'into' || a === 'out') return stepLine(a);
  if (a === 'exp') return exporter(); if (a === 'xpx') { $('.xp').hidden = true; return; } if (a === 'zip') return saveZip();
  if (a === 'reset') { const go = on; pause(); if (await start() && go) act('run'); return; }
  if (a === 'check') return checkIt(); if (a === 'nextx') { close(); dispatchEvent(new CustomEvent('st-next', { detail: cur.ex })); return; } if (a === 'resx') { $('.res').hidden = true; return; }
  if (a === 'live') { liveOn = !liveOn; save.set('live', liveOn ? null : '0'); online(); return; }
  if (a === 'fmt') { E[0].set(S.format(U[ui].decl)); if (U[ui].impl.length) E[1].set(S.format(U[ui].impl[ki] ?? '')); return; }
  if (a === 'orig') { PLC.strict = false; const own = cur.visu ? cur.visu() : null; if ((code() !== normal(cur.code) || (visu && visu.el.length && JSON.stringify(visu) !== JSON.stringify(own))) && !confirm(T.undo)) return; pause(); release(); bg = null; PLC.in = false; $('.xp').hidden = true; clearTimeout(check); put_(cur.code); save.set(cur.key, null); save.set(cur.key + '.parts', null); dirty = true; obj = 0; rows = []; tree.innerHTML = ''; $('.res').hidden = true; online(); say(cur.hint ? T[cur.hint] : cur.mach ? T.mhint : cur.ex ? T.hintx : T.hint); if (mac) { mac.reset(); mio = null; drawMachine(); } save.set(cur.key + '.visu', null); visu = cur.visu ? cur.visu() : null; if (V) V.key = null; if (visu) openVisu(); else tabs(); tab(0); }
}

/* ---------- breakpoints and single steps ---------- */
const D_GO = 0, D_IN = 1, D_OVER = 2, D_OUT = 3; let nb = 0, held = null, fk = 0;   // nb: breakpoints, held: the calls while the program stands inside a cycle, fk: the one shown
const partState = (u, p) => u === ui && p === ki && !vo ? E[1].view.state : U[u]._s?.i[p];
/* Tells the engine the breakpoints; one in a line without a statement works at the next statement. */
function setBreaks() {
  nb = 0; if (!X || !obj || PLC.old) return; X.st_break(0, 0); for (const m of S.join(U).map) { if (m.p < 0) continue; const st = partState(m.u, m.p); if (!st || typeof st === 'string') continue; for (const l of E[1].bps(st)) { let g = m.from + l - 1; while (g <= m.to && !X.st_isline(g)) g++; if (g <= m.to) { X.st_break(g, 1); nb++; } } }
}
function breaks() { if (obj && !dirty) setBreaks(); const n = U.reduce((s, u, i) => s + u.impl.reduce((a, t, p) => { const st = t == null ? null : partState(i, p); return a + (st && typeof st !== 'string' ? E[1].bps(st).length : 0); }, 0), 0); if (!held && !bad) say(n ? T.bps(n) : T.bp0); }
/* One cycle, or the rest of it. Gives 'end', 'stop' or false after an error. */
function debug(mode) {
  if (!held && mio) sensors(); const r = safe(() => X.st_debug(obj, MS, mode)); if (r.err) { if (X && X.st_hold()) { stopped(); return 'stop'; } held = null; fault(r.err); return false; }
  held = null; if (mio) outputs(); cycles++; if (cycles % EVERY === 0) sample(); return 'end';
}
async function stepLine(a) {
  pause(); if ((dirty || !obj) && !await start()) return; if (vo) show(ui, ki); const r = debug(held ? { line: D_OVER, into: D_IN, out: D_OUT }[a] : D_IN); if (r === 'end' && debug(D_IN) === 'end') { release(); refresh(); }
}
const ptr = a => new DataView(X.memory.buffer).getUint32(a, true);
function stopped() {
  const map = S.join(U).map, main = X.st_type(0); held = []; for (let k = 1; k <= X.st_dtop(); k++) {
    const f = X.st_dfunc(k), self = X.st_dself(k), base = X.st_dframe(k), own = X.st_dtype(k), t = self ? ptr(self) : 0, q = S.locate(map, X.st_dline(k)), vars = new Map(), put1 = (v, b) => { const n = str(X.st_vname(v)); vars.set(n.toLowerCase(), { n, t: X.st_vtype(v), p: X.st_at(v, b), s: X.st_vsec(v) }); };
    if (f) { for (let v = X.st_fvars(f); v; v = X.st_next(v)) put1(v, base); if (X.st_fret(f)) put1(X.st_fret(f), base); }
    else for (let y = own; y; y = X.st_base(y)) for (let v = X.st_vars(y); v; v = X.st_next(v)) { const s = X.st_vsec(v); if (s === 3 || s === 4) put1(v, s === 4 ? base : self); }
    const inst = self && self !== obj && t ? instance(main, obj, t, 0, self) : null, name = f ? (own ? str(X.st_tname(own)) + '.' : '') + str(X.st_fname(f)) + (X.st_dset(k) ? ' (Set)' : '') : str(X.st_tname(own)); held.push({ name: inst?.n || '', title: name, u: q.u, p: Math.max(0, q.p), line: q.line, t: own ? t : 0, self, vars, fb: !f && k > 1 });
  }
  fk = held.length - 1; pause(); const h = held[fk]; if (vo || h.u !== ui || h.p !== ki) show(h.u, h.p); else { mark(); online(); } tab(0); say(T.stop(h.title + (h.name ? ` (${h.name})` : ''), h.line), 'stop'); refresh();
}
function release() { if (!held && !box?.classList.contains('held')) return; held = null; mark(); }
const atFrame = () => { const h = held && !on ? held[fk] : null; return h && h.u === ui && h.p === ki ? h : null; };
function pick(k) { fk = k; const h = held[k]; show(h.u, h.p); if (innerWidth <= 800) tab(0); }
/* Shows where the program stands: the line, the calls and the variables of the call. */
function mark() {
  if (!E) return; const h = atFrame(), go = held && !on; box.classList.toggle('held', !!go); E[1].stop(h ? h.line : 0, h && fk < held.length - 1); const d = $('.dbg'); d.hidden = !go; if (!go) { d.innerHTML = ''; return; }
  const c = held[fk], v = c.fb ? fieldsOf(c.t).filter(f => f.s !== 3 && f.s !== 4).map(f => ({ n: f.n, t: f.t, p: c.self + f.off })).concat([...c.vars.values()]) : [...c.vars.values()];
  d.innerHTML = `<h3>${esc(T.calls)}</h3><ol>${held.map((x, k) => `<li><button data-fr="${k}"${k === fk ? ' aria-current="true"' : ''}>${esc(x.title)}${x.name ? ` <small>${esc(x.name)}</small>` : ''}<span>${esc(T.line(x.line).replace(/:\s*$/, ''))}</span></button></li>`).reverse().join('')}</ol>` + (v.length ? `<h3>${esc(T.vars(c.title))}</h3><table><tbody>${v.map(x => { const k = X.st_kind(x.t), s = k === K.FB ? '' : str(X.st_show(x.t, x.p)); return `<tr><th scope="row">${esc(x.n)}<small>${esc(str(X.st_tname(x.t)))}</small></th><td>${esc(s.length > 80 ? s.slice(0, 79) + '...' : s)}</td></tr>`; }).join('')}</tbody></table>` : '') + `<h3>${esc(T.prog(str(X.st_tname(X.st_type(0)))))}</h3>`;
}

/* ---------- files for TwinCAT ---------- */
/* tcvisu.js and its templates are only loaded here. */
let tcv = null; const asset = p => { const F = JSON.parse(document.getElementById('files').textContent); return p + (F[p] ? '?v=' + F[p] : ''); };
const tcTools = () => tcv || (tcv = (async () => { if (!window.STTcVisu) await new Promise((ok, no) => { const e = document.createElement('script'); e.src = asset('book/tcvisu.js'); e.onload = ok; e.onerror = no; document.head.append(e); }); await window.STTcVisu.load(asset('book/tcdata.json')); const src = [...document.scripts].find(x => /book\/visu\.js/.test(x.src))?.src || 'book/visu.js'; return { visu: window.STTcVisu, src: await (await fetch(src)).text() }; })().catch(e => { tcv = null; throw e; }));
async function makeProject() { const t = await tcTools(); if (vo && U[ui]) save.set(cur.key + '.visu', JSON.stringify(visu)); const V_ = new Map(programVars().map(v => [v.path.toLowerCase(), v.t])); return window.STExport.project(U, { page: visu, ...t, lang: cur.lang, ms: MS, typeOf: p => V_.get(p.toLowerCase()) || '' }); }
let made = null;
async function exporter() {
  const h = $('.xp'); if (!h.hidden) { h.hidden = true; return; } pause(); if (!window.STExport.files(U).length) return say(T.noOwner, 'warn'); let err = null; if (X && (dirty || !obj)) { release(); obj = 0; dirty = true; const r = compile(code()); err = r.err; }
  try { made = await makeProject(); } catch (e) { console.error(e); return say(T.xoff, 'warn'); } const pg = made.hmi.length > 0, F = made.plc.filter(f => !/\.(TcVMO|TcGTLO)$/.test(f.name));
  h.innerHTML = `<button class="ib" data-a="xpx" aria-label="${esc(T.close)}">${ic(X_)}</button><b>${esc(T.xh)}</b><p class="xf">${[...F, ...made.hmi].map(f => `<code>${esc(f.name.replace(/^.*\//, ''))}</code>`).join(' ')}</p>${err ? `<p class="xe">${esc(T.xerr(err.text))}</p>` : ''}<button data-a="zip">${esc(T.xzip)}</button><ol>${T.xsteps(made.name, pg).map(s => `<li>${s}</li>`).join('')}</ol>${pg ? `<b>${esc(T.xhh)}</b><dl>${T.xhmi.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${b}</dd>`).join('')}</dl>${made.notes.map(n => `<p>${esc(T.xnotes[n])}</p>`).join('')}` : ''}<p>${esc(T.xnote)}</p>`; h.hidden = false; h.scrollTop = 0;
}
const strip = s => s.replace(/<[^>]+>/g, '').replace(/&gt;/g, '>');
function readme() {
  const pg = made.hmi.length > 0, L = [T.xh, '='.repeat(T.xh.length), '', ...T.xsteps(made.name, pg).map((s, i) => `${i + 1}. ${strip(s)}`), '']; if (pg) { const n = made.hmi[1].name; L.push(T.xhh, '-'.repeat(T.xhh.length), '', ...T.xhmi.flatMap(([a, b]) => [`* ${a}`, `  ${strip(b)}`]), '', ...made.notes.map(n => '* ' + T.xnotes[n]), T.xjs(n), `  { "name": "${n}", "description": "", "type": "JavaScript" }`, '', T.xstyle, ''); } L.push(T.xone, '', T.xnote, 'https://araham7.github.io/twincat3-structured-text-guide/'); return L.join('\r\n');
}
async function saveZip() { if (!made) return; const n = `TwinCAT_${made.name.replace(/^Book_/, '')}.zip`; window.STExport.download(await window.STExport.zip([{ name: 'README.txt', text: '\ufeff' + readme() }, ...made.files]), n); say(T.xdone(n), 'good'); }

/* ---------- simulated machine ---------- */
let mac = null, mio = null, mq = null, mtext = '';
function machine(id) {
  mac = null; mio = null; const h = $('.mach'); h.hidden = !id; box.classList.toggle('hasm', !!id); if (!id) return; const L = cur.lang === 'hi' ? 1 : 0; mac = new window.STMachine.Machine(id); $('.mv').innerHTML = mac.m.svg(); const sv = $('.mv svg'), R = {}; sv.setAttribute('aria-label', mac.m.name[L]); sv.querySelectorAll('[data-k]').forEach(e => { R[e.dataset.k] = e; }); mq = k => R[k];
  $('.mb').innerHTML = mac.m.btn.map(b => `<button data-m="${b.k}" class="${b.c || 'tog'}"${b.sw ? ` aria-pressed="${!!b.on}"` : ''}>${esc(b.l[L])}${b.sw ? '' : `<small>${b.k}</small>`}</button>`).join(''); mtext = ''; drawMachine();
}
function machineButtons() {
  const mb = $('.mb'), held = new Map(), rel = id => { const b = held.get(id); if (b) { held.delete(id); b.classList.remove('dn'); mac?.up(b.dataset.m); } }, press = (b, id) => { if (!on) { say(T.mrun, 'warn'); return; } const d = mac.m.btn.find(x => x.k === b.dataset.m); if (d.sw) return; held.set(id, b); b.classList.add('dn'); mac.down(d.k); };
  mb.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || e.button) return; try { b.setPointerCapture(e.pointerId); } catch { /* pointer is gone */ } press(b, e.pointerId); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) mb.addEventListener(n, e => rel(e.pointerId)); mb.addEventListener('contextmenu', e => e.preventDefault());
  mb.addEventListener('keydown', e => { const b = e.target.closest('button'); if (b && (e.key === ' ' || e.key === 'Enter') && !e.repeat) press(b, 'key'); }); mb.addEventListener('keyup', () => rel('key')); mb.addEventListener('focusout', () => rel('key'));
  mb.addEventListener('click', e => { const b = e.target.closest('button'), d = b && mac.m.btn.find(x => x.k === b.dataset.m); if (d?.sw) { mac.flip(d.k); b.setAttribute('aria-pressed', mac.sw[d.k]); mac.i[d.k] = mac.sw[d.k]; drawMachine(); } });
}
function connect(keep) {   // finds the variables of the machine in the program
  mio = null; if (!mac) return; if (!keep) mac.reset(); const F = new Map(fieldsOf(X.st_type(0)).filter(f => f.s !== 3).map(f => [f.n.toLowerCase(), f])), get = k => { const f = F.get(k.toLowerCase()); return f && X.st_kind(f.t) <= K.REAL ? [k, f.t, obj + f.off] : null; }, all = [...mac.m.inp, ...mac.m.out], miss = all.filter(k => !get(k)); if (miss.length) { say(T.mmiss(miss.join(', ')), 'err'); return; } mio = { i: mac.m.inp.map(get), o: mac.m.out.map(get) };
}
const sensors = () => { const i = mac.before(); for (const [k, t, p] of mio.i) X.st_setd(t, p, Number(i[k])); }, outputs = () => { const o = {}; for (const [k, t, p] of mio.o) o[k] = !!X.st_geti(t, p); mac.after(o); };
function machineCycle() { sensors(); const r = safe(() => X.st_run(obj, 1, MS)); if (!r.err) outputs(); return r; }
function drawMachine() {
  if (!mac) return; mac.m.draw(mq, mac.s, mac.i, mac.o); const L = cur.lang === 'hi' ? 1 : 0, [a, b] = mac.m.prog(mac.s), h = `<b>${esc(mac.won ? T.mwon : T.mgoal(mac.m.goal[L], a, b))}</b>` + (mac.bad ? `<span>${esc(T.mbad(mac.bad) + mac.why[L])}</span>` : ''); if (h !== mtext) { mtext = h; const p = $('.mg'); p.innerHTML = h; p.classList.toggle('won', mac.won); }
}

/* ---------- check an exercise ---------- */
async function checkIt() {
  if (busy || !cur.ex) return; pause(); clearTimeout(check); if (!X) { say(T.load); try { await engine(); } catch { say(T.fail, 'err'); return; } }
  release(); const c = code(), e = compile(c); obj = 0; dirty = true; online(); if (e.err) { $('.res').hidden = true; return fault(e.err); }
  let r; try { r = window.STCheck.check(cur.ex, c, cur.sol, await fresh()); } catch (x) { console.error(x); say(T.crash, 'err'); return; }
  const h = $('.res'), L = cur.lang === 'hi' ? 1 : 0, pick = a => a[L] ?? a[0]; h.className = 'res ' + (r.ok ? 'yes' : 'no'); h.hidden = false; tab(0); document.activeElement?.closest('.cm-editor') && document.activeElement.blur();
  const x = `<button class="ib" data-a="resx" aria-label="${esc(T.close)}">${ic(X_)}</button>`; if (r.ok) { h.innerHTML = `<b>${ic('M5 12.5l4.5 4.5L19 7.5')}${esc(T.right(r.n))}</b><button data-a="nextx">${esc(T.nextx)}</button>${x}`; say(T.live, 'good'); if (!/^ex-/.test(cur.key)) dispatchEvent(new CustomEvent('st-solved', { detail: cur.ex })); return; }
  const steps = (r.trace || []).map(s => [s.sets.join(', '), s.time ? window.STCheck.ms(s.time) : '']).map(([a, t]) => a ? esc(a) + (t ? esc(T.after(t)) : '') : esc(T.wait(t)));
  h.innerHTML = `<b>${esc(T.wrong)}</b>${x}` + (r.miss ? `<p>${esc(T.missing(r.miss))}</p>` : '') + (steps.length && !r.miss ? `<p>${esc(T.did)}:</p><ol>${steps.map(s => `<li><code>${s}</code></li>`).join('')}</ol>` : '') + (r.want ? `<dl><dt>${esc(T.want)}</dt><dd><code>${esc(pick(r.want))}</code></dd><dt>${esc(T.got)}</dt><dd><code>${esc(pick(r.got))}</code></dd></dl>` : '');
  if (r.st) { fault(r.st); say(T.stops + msg.textContent, 'err'); } else say(T.wrong, 'warn'); h.scrollTop = 0;
}

/* ---------- online view: values inside the code, as in TwinCAT ---------- */
let liveOn = save.get('live') !== '0', shownAt = 0;
function instance(t, p, want, d = 0, adr = 0) {   // the first instance of a function block in the running program
  if (t === want && (!adr || p === adr)) return { t, p, n: '' }; const k = X.st_kind(t); if (d > 5) return null;
  if (k === K.FB || k === K.STRUCT) { for (const f of fieldsOf(t)) { if (f.s === 3) continue; const r = instance(f.t, p + f.off, want, d + 1, adr); if (r) return { ...r, n: f.n + (r.n && r.n[0] !== '[' ? '.' : '') + r.n }; } } else if (k === K.ARRAY) { const e = X.st_elem(t), z = X.st_size(e), n = adr && X.st_dims(t) === 1 ? X.st_hi(t, 0) - X.st_lo(t, 0) + 1 : 1; for (let i = 0; i < n; i++) { if (adr && (adr < p + i * z || adr >= p + (i + 1) * z)) continue; const r = instance(e, p + i * z, want, d + 1, adr); if (r) return { ...r, n: `[${X.st_lo(t, 0) + i}]` + (r.n && r.n[0] !== '[' ? '.' : '') + r.n }; } } return null;
}
function online() {
  if (!E) return; const F = atFrame(); $('[data-a=live]').setAttribute('aria-pressed', liveOn); const head = $('.pi .ph b'), o = U[ui], base = T.impl + (o?.kind === 'PROPERTY' ? ki ? ': Set' : ': Get' : ''); head.textContent = base; if (!liveOn || !obj || dirty || !o?.impl.length) { E[1].live(null); return; }
  const nm = /^(METHOD|PROPERTY)$/.test(o.kind) ? o.owner : S.nameOf(o.decl), t = nm && o.kind !== 'FUNCTION' ? put(nm, p => X.st_type(p)) : 0, at = F ? { t: F.t, p: F.self, n: F.name } : t ? (o.kind === 'PROGRAM' && X.st_inst(t) ? { t, p: X.st_inst(t), n: '' } : instance(X.st_type(0), obj, t)) : null; if (!at) { E[1].live(null); return; } if (at.n) head.textContent = `${base}, ${at.n}`;
  const own = new Set(o.kind === 'FUNCTION_BLOCK' || o.kind === 'PROGRAM' ? [] : S.varsOf(o.decl).map(v => v.n.toLowerCase())), loc = F ? F.vars : new Map(), G = globals(), cache = new Map(), kids = q => cache.get(q) || (cache.set(q, new Map(fieldsOf(q).map(f => [f.n.toLowerCase(), f]))), cache.get(q));
  /* place of a variable, worked out again each time because an index can change */
  const find = path => {
    let q = at.t, p = at.p, first = true; for (const w of path.match(/\[[^\]]*\]|[A-Za-z_]\w*|\.\d+/g)) {
      if (first) { first = false; const l = loc.get(w.toLowerCase()); if (l) { q = l.t; p = l.p; continue; } if (G && !(q && kids(q).has(w.toLowerCase()))) { if (/^gvl/i.test(w)) { q = G.t; p = G.p; continue; } if (G.F.has(w.toLowerCase())) { q = G.t; p = G.p; } } if (!q) return null; }
      const k = X.st_kind(q); if (w[0] === '[') { if (k !== K.ARRAY) return null; const D = X.st_dims(q), ix = w.slice(1, -1).split(','); if (ix.length !== D) return null; let n = 0; for (let i = 0; i < D; i++) { const v = index(ix[i]); if (v == null || v < X.st_lo(q, i) || v > X.st_hi(q, i)) return null; n = n * (X.st_hi(q, i) - X.st_lo(q, i) + 1) + v - X.st_lo(q, i); } const e = X.st_elem(q); p += n * X.st_size(e); q = e; }
      else if (w[0] === '.') { return k === K.INT ? { bit: +w.slice(1), q, p } : null; } else { if (k !== K.FB && k !== K.STRUCT) return null; const f = kids(q).get(w.toLowerCase()); if (!f || f.s === 3) return null; q = f.t; p += f.off; }
    } return X.st_kind(q) <= K.ENUM || X.st_ref(q) ? { q, p } : null;
  };
  const index = s => { const m = s.trim().match(/^(-?\d+|[A-Za-z_][\w.]*)\s*(?:([+-])\s*(\d+|[A-Za-z_][\w.]*))?$/); if (!m) return null; const one = x => { if (/^-?\d+$/.test(x)) return +x; if (own.has(x.toLowerCase()) && !loc.has(x.toLowerCase())) return null; const f = find(x); return f && f.bit == null ? X.st_geti(f.q, f.p) : null; }; const a = one(m[1]); if (a == null || !m[2]) return a; const b = one(m[3]); return b == null ? null : m[2] === '+' ? a + b : a - b; };
  E[1].live(path => { const w0 = path.match(/^\w+/)[0].toLowerCase(); if (own.has(w0) && !loc.has(w0)) return null; const dyn = /\[/.test(path), f = find(path); if (!f && !dyn) return null; return () => { if (!obj) return ''; const g = dyn ? find(path) : f; if (!g) return '?'; if (g.bit != null) return Math.floor(X.st_geti(g.q, g.p) / 2 ** g.bit) % 2 ? 'TRUE' : 'FALSE'; const s = str(X.st_show(g.q, g.p)); return s.length > 26 ? s.slice(0, 25) + '...' : s; }; });
}

/* ---------- live values ---------- */
/* The global variables of all lists; [name of the list, field] for each of them. */
function globals() { const t = X?.st_global?.(); if (!t) return null; const N = S.gvlNames(U), F = new Map(fieldsOf(t).map(f => [f.n.toLowerCase(), f])), L = []; for (const [u, n] of N) for (const v of S.varsOf(u.decl)) { const f = v.s !== 'const' && F.get(v.n.toLowerCase()); if (f) L.push([n, f]); } return { t, p: X.st_gimg(), F, L }; }
function fieldsOf(t) { const o = [], b = X.st_base(t); if (b) o.push(...fieldsOf(b)); for (let v = X.st_vars(t); v; v = X.st_next(v)) o.push({ n: str(X.st_vname(v)), t: X.st_vtype(v), off: X.st_voff(v), s: X.st_vsec(v) }); return o; }
const soft = n => esc(n).replace(/\./g, '.<wbr>');   // a long name breaks after a point
/* the variables of function blocks that belong to a device (AT %I*, AT %Q*) are in the list of values too: they are set by hand there */
const wired = () => new Set(U.filter(u => u.kind === 'FUNCTION_BLOCK').flatMap(u => [...S.clean(u.decl).matchAll(/([A-Za-z_]\w*)\s+AT\s+%[IQ]\*/gi)].map(m => m[1].toLowerCase())));
function makeRows() {
  const hw = wired();
  tree.classList.remove('old'); rows = []; const add = (n, t, p, d, par) => {
    const k = X.st_kind(t), r = { n, t, p, k, d, par, open: false, kids: false, h: [], i: rows.length }; rows.push(r);
    const kids = k === K.FB || k === K.STRUCT ? fieldsOf(t).filter(f => k === K.STRUCT || f.s === 1 || f.s === 2 || f.s !== 3 && hw.has(f.n.toLowerCase())).map(f => [f.n, f.t, p + f.off]) : k === K.ARRAY && X.st_dims(t) === 1 ? Array.from({ length: Math.min(32, X.st_hi(t, 0) - X.st_lo(t, 0) + 1) }, (_, i) => [`[${X.st_lo(t, 0) + i}]`, X.st_elem(t), p + i * X.st_size(X.st_elem(t))]) : [];
    if (kids.length && d < 4) { r.kids = true; if (k === K.ARRAY && kids.length <= 8 && d === 0) r.open = true; kids.forEach(c => add(c[0], c[1], c[2], d + 1, r)); }
  };
  fieldsOf(X.st_type(0)).filter(f => f.s < 3).forEach(f => add(f.n, f.t, obj + f.off, 0, null)); for (const o of programs()) fieldsOf(o.t).filter(f => f.s < 3).forEach(f => add(o.n + '.' + f.n, f.t, o.p + f.off, 0, null)); { const g = globals(); if (g) g.L.filter(([, f]) => f.s !== 3).forEach(([n, f]) => add(n + '.' + f.n, f.t, g.p + f.off, 0, null)); }
  const ax = axisVars(), lk = `<div class="tlk"><button data-go="sc">${esc(T.oscope)}</button>${ax.map((n, i) => `<button data-go="ax:${i}">${esc(T.oaxis)} ${i + 1}</button>`).join('')}${ioLinks().length ? `<button data-go="io:dev">${esc(T.oio)}</button>` : ''}</div>`;
  tree.innerHTML = rows.length ? lk + `<table><thead><tr><th>${T.name}</th><th>${T.value}</th><th>${T.hist}</th></tr></thead><tbody></tbody></table>` : `<p>${T.none}</p>`; const tb = tree.querySelector('tbody'); if (!tb) return;
  for (const r of rows) {
    const e = document.createElement('tr'), pad = `style="padding-left:${10 + r.d * 16}px"`; r.el = e;
    const val = r.k === K.BOOL || (r.k >= K.INT && r.k <= K.ENUM) ? `<button data-r="${r.i}" class="vv${r.k === K.BOOL ? ' bo' : ''}" aria-label="${esc(r.n)}"></button>` : '<span class="vs"></span>';
    e.innerHTML = `<th scope="row" ${pad}>${r.kids ? `<button class="tw" data-r="${r.i}" aria-expanded="${r.open}">${ic('M9 6l6 6-6 6')}${soft(r.n)}</button>` : soft(r.n)}<small>${esc(str(X.st_tname(r.t)))}</small></th><td>${val}</td><td>${r.k <= K.TIME || r.k === K.ENUM ? '<canvas width="240" height="44"></canvas>' : ''}</td>`;
    r.b = e.querySelector('.vv,.vs'); r.c = e.querySelector('canvas'); tb.append(e);
  }
  vis(); refresh(); online();
}
const seen = r => { for (let p = r.par; p; p = p.par) if (!p.open) return false; return true; };
function vis() { rows.forEach(r => { r.el.hidden = !seen(r); }); }
function sample() { for (const r of rows) if (r.c && !r.el.hidden) { r.h.push(X.st_geti(r.t, r.p)); if (r.h.length > SAMPLES) r.h.shift(); } }
function refresh() {
  if (held && !on) mark(); showCycle(); drawMachine(); if (vo) V.tick(); if (liveOn && E && (!on || performance.now() - shownAt > 90)) { shownAt = performance.now(); E[1].tick(); } const st = getComputedStyle(box), ink = st.getPropertyValue('--accent');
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
  else { f = document.createElement('input'); f.value = r.k === K.STR ? str(X.st_text(r.t, r.p)) : r.k === K.REAL || X.st_date(r.t) ? str(X.st_show(r.t, r.p)) : now; if (r.k !== K.STR && !X.st_date(r.t)) f.inputMode = r.k === K.REAL ? 'decimal' : 'numeric'; }
  f.setAttribute('aria-label', r.n + (r.k === K.TIME && !X.st_date(r.t) ? ' (ms)' : '')); let done = false;
  const end = ok => {
    if (done) return; done = true; r.edit = false; r.last = null; f.replaceWith(r.b); if (!ok || !obj) return refresh();
    if (r.k === K.STR) put(f.value, p => X.st_sets(r.t, r.p, p)); else if (X.st_date(r.t)) { const e = put(f.value, p => safe(() => X.st_setdate(r.t, r.p, p))); if (e.err) say(e.err.text, 'warn'); } else { const v = Number(String(f.value).replace(',', '.')); if (Number.isFinite(v) && String(f.value).trim() !== '') X.st_setd(r.t, r.p, r.k === K.REAL ? v : Math.trunc(v)); } refresh();
  };
  f.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); end(true); r.b.focus(); } else if (e.key === 'Escape') { e.stopPropagation(); end(false); r.b.focus(); } }; f.onblur = () => end(true); if (r.k === K.ENUM) f.onchange = () => end(true);
  r.b.replaceWith(f); f.focus(); f.select?.();
}

/* ---------- open and close ---------- */
async function open(o) {
  if (o.fresh) { save.set(o.key, null); save.set(o.key + '.visu', null); }
  T = TX[o.lang] || TX.en; if (!box) build(); cur = o; esiClose(); if (box.hidden) dispatchEvent(new Event('st-opened')); back = document.activeElement; bg = null; Object.assign(PLC, { run: false, in: false, strict: false }); pause(); release(); $('.xp').hidden = true; labels(); $('h2').textContent = o.title; dirty = true; obj = 0; rows = []; tree.innerHTML = ''; cycles = 0; warned = ''; showCycle(); tab(0); box.classList.remove('typing'); box.style.height = '';
  if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) document.querySelector('meta[name=viewport]').content = 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover';
  box.hidden = false; document.body.classList.add('running'); $('.go').focus({ preventScroll: true }); if (!E) say(T.load);
  try { await S.load(); } catch { say(T.fail, 'err'); return; } if (cur !== o || box.hidden) return;
  machine(o.mach); $('.ck').hidden = !(o.ex && window.STCheck.has(o.ex)); $('.res').hidden = true; editors(); closePage(); vo = false; visu = null; window.STPlant.scope = JSON.parse(save.get(o.key + '.scope') || 'null') || (o.scope ? [...o.scope] : null); if (V) V.key = null; { const c0 = save.get(o.key) ?? o.code; put_(o.fix ? o.fix(c0) : c0); } { const s = save.get(o.key + '.visu'); try { visu = s ? JSON.parse(s) : o.visu ? o.visu() : null; } catch { visu = null; } if (visu && o.visu) openVisu(); else tabs(); } say(o.hint ? T[o.hint] : o.mach ? T.mhint : o.ex && !o.auto ? T.hintx : T.hint); online(); if (o.cycles) { if (await start() && cyclesRun(o.cycles)) { if (cycles % EVERY) sample(); refresh(); tab(1); say(T.aftr(o.cycles), 'good'); } } else if (o.auto) { await act('run'); if (o.page && on && !box.hidden) openPage(o.page); } else if (matchMedia('(pointer:fine)').matches) E[1].view.focus(); engine().catch(() => {});
}
function close(popped) { if (box.hidden) return; clearTimeout(check); pause(); release(); bg = null; box.hidden = true; document.body.classList.remove('running'); if (popped !== true) dispatchEvent(new Event('st-closed')); back?.isConnected && back.focus({ preventScroll: true }); }
return { plc: () => ({ ...PLC, on, bg: !!bg, cycles }), open, close, page: id => openPage(id), pageId: () => po, links: ioLinks, link: setLink, newVar, scopeVars, get: () => code(), panes: () => E, machine: () => mac, set: t => { put_(t); edited(); } };
})();
