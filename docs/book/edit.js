/* Structured Text intelligence for the code runner: splits code into objects with a declaration and an
   implementation part (as in TwinCAT), completion, automatic corrections, formatting, hover help. MIT License. */
window.STEdit = (() => {
'use strict';
/* ---------- what the editor knows ---------- */
const KWI = 'IF THEN ELSIF ELSE END_IF CASE OF END_CASE FOR TO BY DO END_FOR WHILE END_WHILE REPEAT UNTIL END_REPEAT EXIT CONTINUE RETURN AND OR XOR NOT MOD AND_THEN OR_ELSE TRUE FALSE THIS SUPER __TRY __CATCH __FINALLY __ENDTRY'.split(' ');
const KWD = 'PROGRAM FUNCTION FUNCTION_BLOCK METHOD PROPERTY INTERFACE TYPE END_TYPE STRUCT END_STRUCT UNION END_UNION VAR VAR_INPUT VAR_OUTPUT VAR_IN_OUT VAR_TEMP VAR_GLOBAL END_VAR CONSTANT PERSISTENT ARRAY OF POINTER REFERENCE TO EXTENDS IMPLEMENTS ABSTRACT FINAL PUBLIC PRIVATE PROTECTED INTERNAL TRUE FALSE'.split(' ');
const TYPES = 'BOOL BYTE WORD DWORD LWORD SINT INT DINT LINT USINT UINT UDINT ULINT REAL LREAL TIME LTIME STRING'.split(' ');
const MORE = 'WSTRING DATE TOD DT TIME_OF_DAY DATE_AND_TIME PVOID T_MaxString'.split(' ');   // types that are needed less often
const ALL = new Set([...KWI, ...KWD, ...TYPES]);
/* name: [inputs, outputs, English, Hinglish] */
const FBS = {
  TON: ['IN:BOOL PT:TIME', 'Q:BOOL ET:TIME', 'Switch-on delay: Q becomes TRUE when IN was TRUE for the time PT', 'Der se ON: IN jab PT time tak TRUE rahe tab Q TRUE'],
  TOF: ['IN:BOOL PT:TIME', 'Q:BOOL ET:TIME', 'Switch-off delay: Q stays TRUE for the time PT after IN', 'Der se OFF: IN band hone ke PT time baad Q FALSE'],
  TP: ['IN:BOOL PT:TIME', 'Q:BOOL ET:TIME', 'Pulse of the length PT', 'PT time ka ek pulse'],
  R_TRIG: ['CLK:BOOL', 'Q:BOOL', 'Q is TRUE for one cycle when CLK changes from FALSE to TRUE', 'CLK FALSE se TRUE ho to Q ek cycle ke liye TRUE'],
  F_TRIG: ['CLK:BOOL', 'Q:BOOL', 'Q is TRUE for one cycle when CLK changes from TRUE to FALSE', 'CLK TRUE se FALSE ho to Q ek cycle ke liye TRUE'],
  CTU: ['CU:BOOL RESET:BOOL PV:WORD', 'Q:BOOL CV:WORD', 'Counts up, Q is TRUE when CV reaches PV', 'Upar ginta hai, CV jab PV tak pahunche tab Q TRUE'],
  CTD: ['CD:BOOL LOAD:BOOL PV:WORD', 'Q:BOOL CV:WORD', 'Counts down from PV, Q is TRUE at 0', 'PV se neeche ginta hai, 0 par Q TRUE'],
  CTUD: ['CU:BOOL CD:BOOL RESET:BOOL LOAD:BOOL PV:WORD', 'QU:BOOL QD:BOOL CV:WORD', 'Counts up and down', 'Upar aur neeche dono ginta hai'],
  SR: ['SET1:BOOL RESET:BOOL', 'Q1:BOOL', 'Memory, setting has priority', 'Memory, SET ki priority zyada'],
  RS: ['SET:BOOL RESET1:BOOL', 'Q1:BOOL', 'Memory, resetting has priority', 'Memory, RESET ki priority zyada'],
  FB_FormatString: ['sFormat:T_MaxString arg1:T_Arg arg2:T_Arg arg3:T_Arg arg4:T_Arg', 'bError:BOOL nErrId:UDINT sOut:T_MaxString', 'Builds a text with values, like sprintf in C', 'Values wala text banata hai, C ke sprintf jaisa'],
  FB_LocalSystemTime: ['bEnable:BOOL dwCycle:DWORD', 'bValid:BOOL systemTime:TIMESTRUCT', 'Date and time of the controller', 'Controller ki date aur time'],
  AXIS_REF: ['PlcToNc:PLCTONC_AXIS_REF', 'NcToPlc:NCTOPLC_AXIS_REF Status:ST_AxisStatus', 'The connection to one NC axis', 'Ek NC axis se connection'],
  MC_Power: ['Axis:AXIS_REF Enable:BOOL Enable_Positive:BOOL Enable_Negative:BOOL Override:LREAL', 'Status:BOOL Busy:BOOL Active:BOOL Error:BOOL ErrorID:UDINT', 'Switches the drive on, call it in every cycle', 'Drive ko ON karta hai, har cycle me call karo'],
  MC_Reset: ['Axis:AXIS_REF Execute:BOOL', 'Done:BOOL Busy:BOOL Error:BOOL ErrorID:UDINT', 'Clears an error of the axis', 'Axis ka error hatata hai'],
  MC_Home: ['Axis:AXIS_REF Execute:BOOL Position:LREAL HomingMode:MC_HomingMode bCalibrationCam:BOOL', 'Done:BOOL Busy:BOOL Active:BOOL CommandAborted:BOOL Error:BOOL ErrorID:UDINT', 'Finds the reference position', 'Reference position dhoondta hai'],
  MC_MoveAbsolute: ['Axis:AXIS_REF Execute:BOOL Position:LREAL Velocity:LREAL Acceleration:LREAL Deceleration:LREAL Jerk:LREAL BufferMode:MC_BufferMode', 'Done:BOOL Busy:BOOL Active:BOOL CommandAborted:BOOL Error:BOOL ErrorID:UDINT', 'Moves to a position', 'Ek position par jata hai'],
  MC_MoveRelative: ['Axis:AXIS_REF Execute:BOOL Distance:LREAL Velocity:LREAL Acceleration:LREAL Deceleration:LREAL Jerk:LREAL BufferMode:MC_BufferMode', 'Done:BOOL Busy:BOOL Active:BOOL CommandAborted:BOOL Error:BOOL ErrorID:UDINT', 'Moves by a distance from here', 'Yahan se itni doori chalta hai'],
  MC_MoveAdditive: ['Axis:AXIS_REF Execute:BOOL Distance:LREAL Velocity:LREAL Acceleration:LREAL Deceleration:LREAL Jerk:LREAL BufferMode:MC_BufferMode', 'Done:BOOL Busy:BOOL Active:BOOL CommandAborted:BOOL Error:BOOL ErrorID:UDINT', 'Adds a distance to the present target', 'Abhi ke target me doori jodta hai'],
  MC_MoveModulo: ['Axis:AXIS_REF Execute:BOOL Position:LREAL Velocity:LREAL Acceleration:LREAL Deceleration:LREAL Jerk:LREAL Direction:MC_Direction BufferMode:MC_BufferMode', 'Done:BOOL Busy:BOOL Active:BOOL CommandAborted:BOOL Error:BOOL ErrorID:UDINT', 'Moves a round axis to an angle, 0 to 360', 'Gol axis ko 0 se 360 ke angle par le jata hai'],
  MC_MoveVelocity: ['Axis:AXIS_REF Execute:BOOL Velocity:LREAL Acceleration:LREAL Deceleration:LREAL Jerk:LREAL Direction:MC_Direction BufferMode:MC_BufferMode', 'InVelocity:BOOL Busy:BOOL Active:BOOL CommandAborted:BOOL Error:BOOL ErrorID:UDINT', 'Runs with a constant speed until it is stopped', 'Stop hone tak ek hi speed par chalta hai'],
  MC_Halt: ['Axis:AXIS_REF Execute:BOOL Deceleration:LREAL Jerk:LREAL BufferMode:MC_BufferMode', 'Done:BOOL Busy:BOOL Active:BOOL CommandAborted:BOOL Error:BOOL ErrorID:UDINT', 'Stops, a new movement may take over at any time', 'Rokta hai, naya move kabhi bhi le sakta hai'],
  MC_Stop: ['Axis:AXIS_REF Execute:BOOL Deceleration:LREAL Jerk:LREAL', 'Done:BOOL Busy:BOOL Active:BOOL CommandAborted:BOOL Error:BOOL ErrorID:UDINT', 'Stops and locks the axis as long as Execute is TRUE', 'Rokta hai aur Execute TRUE rehne tak axis lock rakhta hai'],
  MC_Jog: ['Axis:AXIS_REF JogForward:BOOL JogBackwards:BOOL Mode:E_JogMode Position:LREAL Velocity:LREAL Acceleration:LREAL Deceleration:LREAL Jerk:LREAL', 'Done:BOOL Busy:BOOL Active:BOOL CommandAborted:BOOL Error:BOOL ErrorID:UDINT', 'Moves as long as a button is pressed', 'Button dabe rehne tak chalta hai'],
  MC_SetPosition: ['Axis:AXIS_REF Execute:BOOL Position:LREAL Mode:BOOL', 'Done:BOOL Busy:BOOL Error:BOOL ErrorID:UDINT', 'Gives the present place another number', 'Abhi ki jagah ko naya number deta hai'],
  MC_ReadActualPosition: ['Axis:AXIS_REF Enable:BOOL', 'Valid:BOOL Busy:BOOL Error:BOOL ErrorID:UDINT Position:LREAL', 'Reads the real position', 'Asli position padhta hai'],
  MC_ReadActualVelocity: ['Axis:AXIS_REF Enable:BOOL', 'Valid:BOOL Busy:BOOL Error:BOOL ErrorID:UDINT ActualVelocity:LREAL', 'Reads the real speed', 'Asli speed padhta hai'],
  MC_ReadStatus: ['Axis:AXIS_REF Enable:BOOL', 'Valid:BOOL Busy:BOOL Error:BOOL ErrorID:UDINT ErrorStop:BOOL Disabled:BOOL Stopping:BOOL StandStill:BOOL DiscreteMotion:BOOL ContinuousMotion:BOOL Status:ST_AxisStatus', 'Reads the state of the axis', 'Axis ki haalat padhta hai']
};
/* Structures and enums of the libraries, for the suggestions after a point. */
const LIBT = {
  PLCTONC_AXIS_REF: 'ControlDWord:DWORD Override:UDINT', NCTOPLC_AXIS_REF: 'StateDWord:DWORD ErrorCode:UDINT ActPos:LREAL ModuloActPos:LREAL ActVelo:LREAL PosDiff:LREAL SetPos:LREAL SetVelo:LREAL SetAcc:LREAL TargetPos:LREAL ActTorque:LREAL',
  ST_AxisStatus: 'Error:BOOL ErrorID:UDINT MotionState:MC_AxisStates ' + 'ErrorStop Disabled Stopping StandStill DiscreteMotion ContinuousMotion SynchronizedMotion Homing ConstantVelocity Accelerating Decelerating Operational Homed Moving PositiveDirection NegativeDirection InPositionArea InTargetPosition HasJob'.replace(/\w+/g, '$&:BOOL'),
  TIMESTRUCT: 'wYear wMonth wDayOfWeek wDay wHour wMinute wSecond wMilliseconds'.replace(/\w+/g, '$&:WORD'),
  MC_BufferMode: ['MC_Aborting', 'MC_Buffered', 'MC_BlendingLow', 'MC_BlendingPrevious', 'MC_BlendingNext', 'MC_BlendingHigh'], MC_Direction: ['MC_Positive_Direction', 'MC_Shortest_Way', 'MC_Negative_Direction', 'MC_Current_Direction'], MC_HomingMode: ['MC_DefaultHoming', 'MC_Direct', 'MC_ForceCalibration', 'MC_ResetCalibration'],
  E_JogMode: ['MC_JOGMODE_STANDARD_SLOW', 'MC_JOGMODE_STANDARD_FAST', 'MC_JOGMODE_CONTINOUS', 'MC_JOGMODE_INCHING'], MC_AxisStates: 'UNDEFINED DISABLED STANDSTILL ERRORSTOP STOPPING HOMING DISCRETEMOTION CONTINUOUSMOTION SYNCHRONIZEDMOTION'.split(' ').map(x => 'MC_AXISSTATE_' + x)
};
const FNS = {
  ABS: ['value', 'Removes the minus sign', 'Minus sign hatata hai'], MIN: ['a, b', 'The smaller value', 'Chhoti value'], MAX: ['a, b', 'The larger value', 'Badi value'],
  LIMIT: ['min, value, max', 'Keeps a value between min and max', 'Value ko min aur max ke beech rakhta hai'], SEL: ['bool, ifFALSE, ifTRUE', 'Picks one of two values, FALSE comes first', 'Do me se ek value, FALSE wali pehle'], MUX: ['index, value0, value1', 'Picks a value by its number', 'Number se value chunta hai'],
  SQRT: ['x', 'Square root', 'Square root'], SIN: ['radians', 'Sine', 'Sine'], COS: ['radians', 'Cosine', 'Cosine'], TAN: ['radians', 'Tangent', 'Tangent'], ASIN: ['x', 'Inverse sine', 'Ulta sine'], ACOS: ['x', 'Inverse cosine', 'Ulta cosine'], ATAN: ['x', 'Inverse tangent', 'Ulta tangent'], LN: ['x', 'Natural logarithm', 'Natural log'], LOG: ['x', 'Logarithm, base 10', 'Log, base 10'], EXP: ['x', 'e to the power of x', 'e ki power x'], EXPT: ['base, exponent', 'Power', 'Power'], TRUNC: ['x', 'Cuts off the decimal part, gives DINT', 'Decimal hata kar DINT deta hai'],
  SHL: ['value, bits', 'Shifts bits to the left', 'Bits left khiskata hai'], SHR: ['value, bits', 'Shifts bits to the right', 'Bits right khiskata hai'], ROL: ['value, bits', 'Rotates bits to the left', 'Bits left ghumata hai'], ROR: ['value, bits', 'Rotates bits to the right', 'Bits right ghumata hai'],
  LEN: ['text', 'Length of a text', 'Text ki length'], LEFT: ['text, count', 'First characters', 'Shuru ke characters'], RIGHT: ['text, count', 'Last characters', 'Aakhri characters'], MID: ['text, length, position', 'Part of a text', 'Text ka beech ka hissa'], CONCAT: ['text1, text2', 'Joins two texts', 'Do text jodta hai'], FIND: ['text, wanted', 'Position of a text, 0 = not found', 'Text ki position, 0 = nahi mila'], INSERT: ['text, new, position', 'Inserts a text', 'Text beech me daalta hai'], DELETE: ['text, length, position', 'Removes characters', 'Characters hatata hai'], REPLACE: ['text, new, length, position', 'Replaces characters', 'Characters badalta hai'], ADR: ['variable', 'Address of a variable', 'Variable ka address'],
  SIZEOF: ['variable', 'Size in bytes', 'Size bytes me'], MEMCPY: ['destAddr, srcAddr, n', 'Copies n bytes', 'n bytes copy karta hai'], MEMMOVE: ['destAddr, srcAddr, n', 'Copies n bytes, the areas may overlap', 'n bytes copy karta hai, overlap chalega'], MEMSET: ['destAddr, fillByte, n', 'Fills n bytes with one value', 'n bytes me ek value bharta hai'], MEMCMP: ['pBuf1, pBuf2, n', 'Compares n bytes, 0 = equal', 'n bytes compare karta hai, 0 = barabar'],
  LOWER_BOUND: ['array, dimension', 'First index of an ARRAY[*]', 'ARRAY[*] ka pehla index'], UPPER_BOUND: ['array, dimension', 'Last index of an ARRAY[*]', 'ARRAY[*] ka aakhri index'], WLEN: ['wtext', 'Length of a WSTRING', 'WSTRING ki length'], WCONCAT: ['wtext1, wtext2', 'Joins two WSTRING', 'Do WSTRING jodta hai'], WLEFT: ['wtext, count', 'First letters of a WSTRING', 'WSTRING ke pehle letters'], WRIGHT: ['wtext, count', 'Last letters of a WSTRING', 'WSTRING ke aakhri letters'], WMID: ['wtext, length, position', 'Part of a WSTRING', 'WSTRING ka hissa'], WFIND: ['wtext, wanted', 'Position in a WSTRING, 0 = not found', 'WSTRING me position, 0 = nahi mila'],
  CONCAT_DATE_TOD: ['date, tod', 'Joins a date and a time of day to DT', 'Date aur time ko DT me jodta hai'], __NEW: ['type, count', 'Creates an object while the program runs, 0 = no memory', 'Chalte program me object banata hai, 0 = memory nahi'], __DELETE: ['pointer', 'Deletes an object of __NEW', '__NEW ka object hatata hai'], __ISVALIDREF: ['reference', 'TRUE when the reference points to a variable', 'Reference kisi variable par ho to TRUE'], __QUERYINTERFACE: ['interface1, interface2', 'Asks an object for another interface', 'Object se doosra interface maangta hai'], F_RaiseException: ['code', 'Raises an exception for __CATCH', '__CATCH ke liye exception uthata hai'],
  F_INT: ['nValue', 'Argument for FB_FormatString', 'FB_FormatString ka argument'], F_DINT: ['nValue', 'Argument for FB_FormatString', 'FB_FormatString ka argument'], F_UDINT: ['nValue', 'Argument for FB_FormatString', 'FB_FormatString ka argument'], F_REAL: ['fValue', 'Argument for FB_FormatString', 'FB_FormatString ka argument'], F_LREAL: ['fValue', 'Argument for FB_FormatString', 'FB_FormatString ka argument'], F_STRING: ['sValue', 'Argument for FB_FormatString', 'FB_FormatString ka argument']
};
const CONV = ['INT_TO_DINT', 'INT_TO_REAL', 'INT_TO_LREAL', 'INT_TO_STRING', 'DINT_TO_INT', 'DINT_TO_REAL', 'DINT_TO_LREAL', 'DINT_TO_STRING', 'UINT_TO_INT', 'UDINT_TO_LREAL', 'UDINT_TO_STRING', 'REAL_TO_INT', 'REAL_TO_DINT', 'REAL_TO_STRING', 'LREAL_TO_INT', 'LREAL_TO_DINT', 'LREAL_TO_REAL', 'LREAL_TO_STRING', 'LREAL_TO_TIME', 'TIME_TO_DINT', 'TIME_TO_LREAL', 'BYTE_TO_WORD', 'BYTE_TO_INT', 'WORD_TO_INT', 'WORD_TO_BYTE', 'INT_TO_BYTE', 'INT_TO_WORD', 'STRING_TO_INT', 'STRING_TO_DINT', 'STRING_TO_LREAL', 'BOOL_TO_INT', 'TO_INT', 'TO_DINT', 'TO_REAL', 'TO_LREAL', 'TO_STRING'];
const SNIP = [
  ['IF ELSIF ELSE', 'all branches', 'IF ${condition1} THEN\n\t${}\nELSIF ${condition2} THEN\n\t${}\nELSE\n\t${}\nEND_IF', 'if'], ['IF ELSE', 'two branches', 'IF ${condition} THEN\n\t${}\nELSE\n\t${}\nEND_IF', 'if'], ['IF', 'one branch', 'IF ${condition} THEN\n\t${}\nEND_IF', 'if'], ['IF ELSIF ELSIF ELSE', 'four branches', 'IF ${condition1} THEN\n\t${}\nELSIF ${condition2} THEN\n\t${}\nELSIF ${condition3} THEN\n\t${}\nELSE\n\t${}\nEND_IF', 'if'], ['CASE', 'CASE ... OF', 'CASE ${nStep} OF\n\t0:\n\t\t${}\n\t10:\n\t\t${}\nELSE\n\t${nStep} := 0;\nEND_CASE'],
  ['FOR', 'FOR ... DO', 'FOR ${i} := ${0} TO ${9} DO\n\t${}\nEND_FOR'], ['FOR BY', 'FOR ... BY ... DO', 'FOR ${i} := ${0} TO ${10} BY ${2} DO\n\t${}\nEND_FOR'], ['WHILE', 'WHILE ... DO', 'WHILE ${condition} DO\n\t${}\nEND_WHILE'], ['REPEAT', 'REPEAT ... UNTIL', 'REPEAT\n\t${}\nUNTIL ${condition}\nEND_REPEAT']
];
/* the blocks that are still open at the end of the text, the innermost one last */
function openBlocks(text) {
  const st = []; clean(text).replace(/'[^'\n]*'/g, m => ' '.repeat(m.length)).split('\n').forEach(l => { for (const m of l.matchAll(/\b(END_)?(IF|CASE|FOR|WHILE|REPEAT)\b|\b(ELSE|UNTIL)\b/gi)) { const w = (m[2] || m[3]).toUpperCase(); if (m[1]) { if (st.some(x => x.w === w)) while (st.pop().w !== w); } else if (w === 'ELSE') { const t = st[st.length - 1]; if (t) t.other = true; } else if (w !== 'UNTIL') st.push({ w, ind: l.match(/^\s*/)[0], other: false }); } }); return st;
}
/* the rest of a statement whose first line is being written: THEN, DO or OF and all lines up to its end */
const TAILS = { IF: ['THEN', ['THEN ... ELSIF ... ELSE', 'THEN\n\t${}\nELSIF ${condition2} THEN\n\t${}\nELSE\n\t${}\nEND_IF'], ['THEN ... ELSE', 'THEN\n\t${}\nELSE\n\t${}\nEND_IF'], ['THEN ... END_IF', 'THEN\n\t${}\nEND_IF']], FOR: ['DO', ['DO ... END_FOR', 'DO\n\t${}\nEND_FOR']], WHILE: ['DO', ['DO ... END_WHILE', 'DO\n\t${}\nEND_WHILE']], CASE: ['OF', ['OF ... END_CASE', 'OF\n\t0:\n\t\t${}\n\t10:\n\t\t${}\nELSE\n\t${}\nEND_CASE']] };
const plainOf = s => s.replace(/\$\{([^}]*)\}/g, (_, x) => x || '...').replace(/\t/g, '    ');
const SNIPD = [['VAR', 'VAR ... END_VAR', 'VAR\n\t${}\nEND_VAR'], ['VAR_INPUT', 'inputs', 'VAR_INPUT\n\t${}\nEND_VAR'], ['VAR_OUTPUT', 'outputs', 'VAR_OUTPUT\n\t${}\nEND_VAR'], ['VAR_IN_OUT', 'by reference', 'VAR_IN_OUT\n\t${}\nEND_VAR'], ['VAR CONSTANT', 'constants', 'VAR CONSTANT\n\t${}\nEND_VAR'], ['VAR_TEMP', 'temporary', 'VAR_TEMP\n\t${}\nEND_VAR']];

/* ---------- objects: one declaration, one implementation ---------- */
const HEAD = /^\s*(PROGRAM|FUNCTION_BLOCK|FUNCTION|METHOD|PROPERTY|INTERFACE|TYPE|VAR_GLOBAL)\b/, MARK = '// ---------- Implementation ----------';
const isMark = l => /^\s*\/\/ -{4,} (Implementation|Get|Set) -{4,}\s*$/.test(l);
const trim = a => { while (a.length && !a[0].trim()) a.shift(); while (a.length && !a[a.length - 1].trim()) a.pop(); return a; };
function split(src) {
  const L = src.replace(/\r/g, '').replace(/\t/g, '    ').split('\n'), at = []; let com = false;
  L.forEach((l, i) => { if (!com && HEAD.test(l)) at.push(i); const c = l.replace(/\/\/.*/, '').replace(/\(\*.*?\*\)/g, ''); if (com ? c.includes('*)') : c.includes('(*')) com = !com; });
  if (!at.length) return [{ kind: 'PROGRAM', decl: 'PROGRAM P_Test\nVAR\nEND_VAR', impl: [L.join('\n').trim()] }];
  const from = at.map((s, k) => { let i = s; while (i > (k ? at[k - 1] + 1 : 0) && /^\s*(\{|\/\/|\(\*.*\*\)\s*$)/.test(L[i - 1]) && !isMark(L[i - 1])) i--; return i; }); from[0] = 0;
  let owner = '', ofItf = false;
  return from.map((a, k) => {
    const T = L.slice(a, k + 1 < from.length ? from[k + 1] : L.length).filter(l => !/^\s*END_(PROGRAM|FUNCTION|FUNCTION_BLOCK|METHOD|PROPERTY|INTERFACE)\s*;?\s*$/.test(l)), kind = L[at[k]].match(HEAD)[1];
    const u = { kind, decl: '', impl: [''] }; const nm = nameOf(L[at[k]]); if (kind === 'FUNCTION_BLOCK' || kind === 'INTERFACE') { owner = nm; ofItf = kind === 'INTERFACE'; } if (kind === 'METHOD' || kind === 'PROPERTY') u.owner = owner;
    if (kind === 'TYPE' || kind === 'INTERFACE' || kind === 'VAR_GLOBAL') { u.decl = trim(T).join('\n'); u.impl = []; return u; }
    let i = at[k] - a + 1, end = i, c = false, v = false;
    for (; i < T.length; i++) { const l = T[i], s = l.trim(); if (isMark(l)) { if (v) end = i; v = false; break; } if (v) { if (/^END_VAR\b/.test(s)) { v = false; end = i + 1; } continue; } if (/^VAR(_\w+)?\b/.test(s)) { v = !/\bEND_VAR\b/.test(s); if (!v) end = i + 1; continue; } if (c) { if (s.includes('*)')) c = false; continue; } if (!s || /^(\/\/|\{)/.test(s)) continue; if (s.startsWith('(*')) { c = !s.includes('*)'); continue; } break; }
    if (v) end = T.length;
    u.decl = trim(T.slice(0, end)).join('\n'); const rest = T.slice(end); const g = [[]]; let set = false;
    for (const l of rest) { if (isMark(l)) { if (/ Set /.test(l) && kind === 'PROPERTY') { g.push([]); set = true; } continue; } g[g.length - 1].push(l); }
    if (kind === 'METHOD' && ofItf && !trim(rest).join('').replace(/\/\/ -+ \w+ -+/g, '').trim()) { u.impl = []; return u; }
    u.impl = g.map(x => trim(x).join('\n')); if (kind === 'PROPERTY' && !set) u.impl.push(null); return u;
  });
}
/* The names of the global variable lists: the name that the code uses for a list (GVL_Main.nCount), else GVL, GVL2, ... */
function gvlNames(U) {
  const L = U.filter(u => u.kind === 'VAR_GLOBAL'), low = x => x.toLowerCase(), text = U.map(u => u.impl.filter(Boolean).map(clean).join('\n')).join('\n'), used = new Map(), out = new Map(), taken = new Set();
  for (const m of text.matchAll(/\b(GVL\w*)\s*\.\s*(\w+)/gi)) if (!used.has(low(m[2]))) used.set(low(m[2]), m[1]);
  for (const u of L) for (const v of varsOf(u.decl)) { const n = used.get(low(v.n)); if (n && !taken.has(low(n))) { out.set(u, n); taken.add(low(n)); break; } }
  for (const u of L) if (!out.has(u)) { let n = 'GVL', i = 2; while (taken.has(low(n))) n = 'GVL' + i++; out.set(u, n); taken.add(low(n)); } return out;
}
/* The whole text for the engine, and for each part the line where it starts. */
function join(U) {
  const out = [], map = []; const add = (t, u, p) => { const n = t.split('\n'); map.push({ from: out.length + 1, to: out.length + n.length, u, p }); out.push(...n); };
  U.forEach((u, k) => { if (k) out.push(''); add(u.decl, k, -1); if (u.kind === 'PROPERTY') { if (u.impl[0] != null) { out.push('// ---------- Get ----------'); add(u.impl[0], k, 0); } if (u.impl[1] != null) { out.push('// ---------- Set ----------'); add(u.impl[1], k, 1); } } else if (u.impl.length) { out.push(MARK); add(u.impl[0], k, 0); } });
  return { text: out.join('\n') + '\n', map };
}
const locate = (map, line) => { let m = map[0]; for (const x of map) if (x.from <= line) m = x; return { u: m.u, p: m.p, line: Math.max(1, Math.min(line, m.to) - m.from + 1) }; };
const nameOf = d => { const l = d.split('\n').find(x => HEAD.test(x)) || ''; const m = l.replace(HEAD, '').replace(/\b(ABSTRACT|FINAL|PUBLIC|PRIVATE|PROTECTED|INTERNAL)\b/g, '').match(/[A-Za-z_]\w*/); return m ? m[0] : '?'; };

/* ---------- declarations ---------- */
function clean(s) { return s.replace(/\/\/.*|\(\*[\s\S]*?\*\)|\{[^}]*\}/g, m => m.replace(/[^\n]/g, ' ')); }
function varsOf(decl) {
  const out = [], c = clean(decl); let m; const re = /\bVAR(_\w+)?\b([^\n]*)([\s\S]*?)(?:\bEND_VAR\b|$)/g;
  while ((m = re.exec(c))) { const con = /CONSTANT/.test(m[2]), head = m[2].replace(/CONSTANT|PERSISTENT|RETAIN/g, ''); fieldsIn(head + m[3], out, con ? 'const' : (m[1] || '').slice(1).toLowerCase() || 'var'); }
  return out;
}
function fieldsIn(s, out, sec) { let d = 0, a = 0; for (let i = 0; i <= s.length; i++) { const ch = s[i]; if (ch === '(' || ch === '[') d++; else if (ch === ')' || ch === ']') d--; else if ((ch === ';' && d <= 0) || i === s.length) { const m = s.slice(a, i).match(/^\s*([A-Za-z_][\w\s,]*?)\s*(?:\bAT\s+\S+\s*)?:(?!=)\s*([\s\S]+?)\s*(?::=[\s\S]*)?$/); if (m) for (const n of m[1].split(',')) if (n.trim()) out.push({ n: n.trim(), t: m[2].replace(/\s+/g, ' ').trim(), s: sec }); a = i + 1; d = 0; } } return out; }
const pairs = (s, sec) => s ? s.split(' ').map(x => { const [n, t] = x.split(':'); return { n, t, s: sec }; }) : [];
function scan(U) {
  let names = null; const db = { t: {}, f: {}, g: [], l: {} }; const low = s => s.toLowerCase();
  for (const k in FBS) db.t[low(k)] = { kind: 'fb', n: k, v: [...pairs(FBS[k][0], 'input'), ...pairs(FBS[k][1], 'output')], m: [], lib: true };
  for (const k in LIBT) db.t[low(k)] = Array.isArray(LIBT[k]) ? { kind: 'enum', n: k, v: LIBT[k].map(n => ({ n, t: k, s: 'enum' })), m: [], lib: true } : { kind: 'struct', n: k, v: pairs(LIBT[k], 'field'), m: [], lib: true };
  for (const u of U) {
    const n = nameOf(u.decl), c = clean(u.decl), h = c.match(/\bEXTENDS\s+([\w\s,]+?)(?=\bIMPLEMENTS\b|\n|$)/), i = c.match(/\bIMPLEMENTS\s+([\w ,]+)/), ext = [...(h ? h[1].split(',') : []), ...(i ? i[1].split(',') : [])].map(x => x.trim()).filter(Boolean);
    if (u.kind === 'FUNCTION_BLOCK' || u.kind === 'PROGRAM') db.t[low(n)] = { kind: u.kind === 'PROGRAM' ? 'prog' : 'fb', n, v: varsOf(u.decl), m: [], ext };
    else if (u.kind === 'INTERFACE') db.t[low(n)] = { kind: 'itf', n, v: [], m: [], ext };
    else if (u.kind === 'VAR_GLOBAL') { const v = varsOf(u.decl), n = (names = names || gvlNames(U)).get(u); db.g.push(...v); db.l[low(n)] = { kind: 'gvl', n, v, m: [] }; }
    else if (u.kind === 'TYPE') { const e = c.match(/:\s*\(([\s\S]*?)\)/), s = c.match(/\b(?:STRUCT|UNION)\b([\s\S]*?)(?:END_STRUCT|END_UNION|$)/); db.t[low(n)] = s ? { kind: 'struct', n, v: fieldsIn(s[1], [], 'field'), m: [], ext } : e ? { kind: 'enum', n, v: e[1].split(',').map(x => x.split(':=')[0].trim()).filter(Boolean).map(x => ({ n: x, t: n, s: 'enum' })), m: [] } : { kind: 'alias', n, v: [], m: [] }; }
    else { const r = c.split('\n').find(x => HEAD.test(x))?.match(/:\s*([^;\n]+)/), f = { n, v: varsOf(u.decl), r: r ? r[1].trim() : '', prop: u.kind === 'PROPERTY', hid: /\b(PRIVATE|PROTECTED)\b/.test(c) }; if (u.kind === 'FUNCTION') db.f[low(n)] = f; else db.t[low(u.owner || '')]?.m.push(f); }
  }
  return db;
}
const typeOf = (db, t) => db.t[(t || '').toLowerCase()];
function members(db, t, self, seen = []) { if (!t || seen.includes(t)) return { v: [], m: [] }; seen.push(t); const o = { v: t.v.filter(x => self || /^(struct|enum|gvl)$/.test(t.kind) || x.s === 'input' || x.s === 'output'), m: t.m.filter(x => self || !x.hid) }; for (const e of t.ext || []) { const b = members(db, typeOf(db, e), self, seen); o.v.push(...b.v); for (const f of b.m) if (!o.m.some(y => y.n.toLowerCase() === f.n.toLowerCase())) o.m.push(f); } return o; }
function scope(db, u) { const v = [...varsOf(u.decl).map(x => ({ ...x, own: true }))]; let self = null; if (u.kind === 'METHOD' || u.kind === 'PROPERTY') self = typeOf(db, u.owner); else if (u.kind === 'FUNCTION_BLOCK') self = typeOf(db, nameOf(u.decl)); const m = []; if (self) { const o = members(db, self, true); v.push(...o.v.filter(x => !v.some(y => y.n === x.n))); m.push(...o.m); } if (u.kind === 'METHOD' || u.kind === 'PROPERTY' || u.kind === 'FUNCTION') { const f = scan([u]).f, r = u.decl.split('\n').find(x => HEAD.test(x))?.match(/:\s*([^;\n{/]+)/); if (r) v.push({ n: nameOf(u.decl), t: r[1].trim(), s: 'result' }); void f; } v.push(...db.g); return { v, m, self }; }
/* Type of the expression that ends at the given position, e.g. aMotor[i].fbTimer */
function chain(db, sc, text) {
  let i = text.length; const seg = [];
  for (;;) {
    let sfx = ''; for (;;) { const c = text[i - 1]; if (c === ']' || c === ')') { const o = c === ']' ? '[' : '('; let d = 0, k = i; while (k > 0) { k--; if (text[k] === c) d++; else if (text[k] === o && !--d) break; } i = k; if (o === '[') sfx = '[' + sfx; } else if (c === '^') { i--; sfx = '^' + sfx; } else break; }
    let k = i; while (k > 0 && /\w/.test(text[k - 1])) k--; if (k === i) return null; seg.unshift([text.slice(k, i), sfx]); i = k; if (text[i - 1] === '.') i--; else break;
  }
  let t = null, self = false;
  const strip = (ty, s) => { for (const c of s) { let m; if (c === '[' && (m = ty.match(/^ARRAY\s*\[[^\]]*\]\s*OF\s+(.*)$/i))) ty = m[1]; else if (c === '^' && (m = ty.match(/^POINTER\s+TO\s+(.*)$/i))) ty = m[1]; } return ty.replace(/^REFERENCE\s+TO\s+/i, ''); };
  for (let q = 0; q < seg.length; q++) {
    const [n, s] = seg[q], l = n.toLowerCase(); let ty;
    if (q === 0) { if (l === 'this') { t = sc.self; self = true; continue; } if (l === 'super') { t = typeOf(db, sc.self?.ext?.[0]); self = true; continue; } const v = sc.v.find(x => x.n.toLowerCase() === l), f = sc.m.find(x => x.n.toLowerCase() === l); if (v) ty = v.t; else if (f) ty = f.r; else { t = typeOf(db, n) || db.l[l]; if (!/^(enum|gvl)$/.test(t?.kind)) return null; continue; } }
    else { const m = members(db, t, self), v = m.v.find(x => x.n.toLowerCase() === l) || m.m.find(x => x.n.toLowerCase() === l); if (!v) return null; ty = v.t || v.r; self = false; }
    ty = strip(ty || '', s); t = typeOf(db, ty) || (/^(BYTE|WORD|DWORD|LWORD|S?INT|[DLU]INT|U[SDL]INT)$/i.test(ty) ? { kind: 'bits', n: ty, v: [], m: [] } : { kind: 'plain', n: ty, v: [], m: [] });
  }
  return t && { t, self };
}

/* ---------- names and first values ----------
   Three usual notations: Hungarian (bMotorRunning), type and width (xMotorRunning, i16Counter), type at the end (MotorRunning_Bool).
   For each type: Hungarian | with width | at the end | other Hungarian prefixes that are fine too */
const PRE = Object.fromEntries('BOOL b x Bool|BYTE by b8 Byte n|WORD w b16 Word n|DWORD dw b32 DWord n|LWORD lw b64 LWord n|SINT n i8 SInt|USINT n u8 USInt|INT n i16 Int i|UINT n u16 UInt|DINT n i32 DInt|UDINT n u32 UDInt|LINT n i64 LInt|ULINT n u64 ULInt|REAL r f32 Real f|LREAL lr f64 LReal f|STRING s str String|WSTRING ws wstr WString s|TIME t t32 Time|LTIME lt t64 LTime t|DATE d d32 Date|TIME_OF_DAY td tod32 Tod|TOD td tod32 Tod|DATE_AND_TIME dt dt32 DT|DT dt dt32 DT|TON fb ton TON|TOF fb tof TOF|TP fb tp TP|CTU fb ctu CTU|CTD fb ctd CTD|CTUD fb ctud CTUD|R_TRIG fb rtrig RTrig|F_TRIG fb ftrig FTrig'.split('|').map(x => { const [k, a, b, c, ...o] = x.split(' '); return [k, [a, b, c, o]]; }));
const HUNG = new Set([...Object.values(PRE).flatMap(x => [x[0], x[1], ...x[3]]), 'a', 'p', 'ref', 'st', 'e', 'ip', 'u', 'g', 'c']);
function prefixes(type, kind) {
  const t = type.trim(), U_ = t.toUpperCase().replace(/[([].*/, '').trim(); let m;
  if ((m = t.match(/^ARRAY\b.*?\]\s*OF\s+(.+)$/i))) { const e = prefixes(m[1], kind); return ['a', 'a' + (e ? e[1] : ''), 'Array', e ? ['a' + e[0]] : []]; } if ((m = t.match(/^POINTER\s+TO\s+(.+)$/i))) { const e = prefixes(m[1], kind); return ['p', 'p' + (e ? e[1] : ''), 'Ptr', []]; } if ((m = t.match(/^REFERENCE\s+TO\s+(.+)$/i))) { const e = prefixes(m[1], kind); return ['ref', 'ref' + (e ? e[1][0].toUpperCase() + e[1].slice(1) : ''), 'Ref', []]; }
  return PRE[U_] || { fb: ['fb', 'inst', 'FB', []], struct: ['st', 'struct', 'Struct', []], enum: ['e', 'enum', 'Enum', []], itf: ['ip', 'itf', 'Itf', ['i']] }[kind(t)] || null;
}
function styles(name, type, sec, kind) {
  const P = prefixes(type, kind); if (!P || name.length < 3 || (sec === 'const' && (name === name.toUpperCase() || /^c_?[A-Z]/.test(name)))) return [];
  const [h, w, z, more] = P, pre = name.match(/^(?:g_|_|i_|q_|io_)?([a-z]+\d*)(?=[A-Z_])/)?.[1]; if (pre && [h, w, ...more].some(x => x === pre)) return []; if (new RegExp(`_${z}$`).test(name)) return [];
  let c = name.replace(/^(?:g_|_|i_|q_|io_)(?=[a-zA-Z])/, ''); if (pre && HUNG.has(pre)) c = c.slice(pre.length); c = c.replace(/_([A-Za-z]+)$/, (x, e) => Object.values(PRE).some(q => q[2] === e) ? '' : x);
  const N = c.split('_').filter(Boolean).map(x => (x === x.toUpperCase() && x.length > 3 ? x[0] + x.slice(1).toLowerCase() : x[0].toUpperCase() + x.slice(1))).join(''); if (!N || /^\d/.test(N)) return [];
  return [[h + N, 'Hungarian'], [w + N, 'Type-width'], [N + '_' + z, 'Suffix']].filter(([n], i, a) => n !== name && a.findIndex(x => x[0] === n) === i);
}
/* the value a new variable starts with; empty for types without a simple one, such as function blocks */
function firstValue(type, of) {
  const t = type.trim(), u = t.toUpperCase().replace(/\(.*/, '').trim(); let m;
  if ((m = t.match(/^ARRAY\s*\[([^\]]+)\]\s*OF\s+(.+)$/i))) { const v = firstValue(m[2], of); let n = 1; for (const d of m[1].split(',')) { const q = d.match(/^\s*(-?\d+)\s*\.\.\s*(-?\d+)\s*$/); if (!q) return ''; n *= q[2] - q[1] + 1; } return v && v[0] !== '[' && n > 0 ? `[${n}(${v})]` : ''; }
  if (/^POINTER\s+TO\s+\S/.test(u)) return '0'; if (u === 'BOOL') return 'FALSE'; if (/^L?REAL$/.test(u)) return '0.0'; if (/^(BYTE|[DL]?WORD|U?[SDL]?INT)$/.test(u)) return '0';
  const T = of(t); return { STRING: "''", WSTRING: '""', TIME: 'T#0S', LTIME: 'LTIME#0S', DATE: 'D#1970-01-01', DT: 'DT#1970-01-01-00:00:00', DATE_AND_TIME: 'DT#1970-01-01-00:00:00', TOD: 'TOD#00:00:00', TIME_OF_DAY: 'TOD#00:00:00' }[u] || (T?.kind === 'enum' && T.v[0] ? T.n + '.' + T.v[0].n : '');
}
/* Every place where a variable is used: not in comments and texts, not the parameter of a call with the same name.
   w.own: the variable belongs to this text, w.inst: names of instances (fbPump.Start), w.unit: name of the program */
function rename(text, from, to, w) {
  const re = /\(\*[\s\S]*?(?:\*\)|$)|\/\/[^\n]*|\{[^}]*\}|'(?:\$.|[^'$])*'|"(?:\$.|[^"$])*"|\w+#[\w.:]+|[A-Za-z_]\w*|:=|=>|[()\[\].^]|[^\s\w]/g, T_ = [], low = x => x.toLowerCase(), f = low(from), out = []; let m; while ((m = re.exec(text))) if (!/^(\(\*|\/\/|\{|'|")/.test(m[0])) T_.push([m[0], m.index]);
  const before = i => { while (i >= 0 && T_[i][0] === ']') { let d = 0; for (; i >= 0; i--) { if (T_[i][0] === ']') d++; else if (T_[i][0] === '[' && !--d) break; } i--; } return i >= 0 ? low(T_[i][0]) : ''; }, st = [];
  T_.forEach(([x, at], i) => {
    if (x === '(') st.push(before(i - 1)); else if (x === ')') st.pop(); if (low(x) !== f) return; const prev = T_[i - 1]?.[0], next = T_[i + 1]?.[0], para = st.length && (next === ':=' || next === '=>') && /^[(,]$/.test(prev || ''); let hit;
    if (prev === '.') { const b = before(i - 2); hit = w.inst?.has(b) || (w.unit && b === low(w.unit)) || (w.own && b === '^' && (low(T_[i - 3]?.[0] || '') === 'this' || (w.sup && low(T_[i - 3]?.[0] || '') === 'super'))); } else if (para) hit = w.inst?.has(st[st.length - 1]); else hit = w.own; if (hit) out.push({ from: at, to: at + x.length, insert: to });
  }); return out;
}
const apply = (text, ch) => { for (const c of [...ch].reverse()) text = text.slice(0, c.from) + c.insert + text.slice(c.to); return text; };

/* ---------- layout of the text ---------- */
const OPEN = /^(IF\b.*\bTHEN|CASE\b.*\bOF|FOR\b.*\bDO|WHILE\b.*\bDO|REPEAT|VAR(_\w+)?(\s+(CONSTANT|PERSISTENT|RETAIN))*|STRUCT|UNION|__TRY|__CATCH\b.*|__FINALLY)$/, bare = l => l.replace(/'(?:\$.|[^'$])*'/g, "''").replace(/\/\/.*|\(\*.*?\*\)|\{[^}]*\}/g, '').trim();
const LABEL = /^[\w.\s,'-]+(\.\.[\w.\s]+)?:(?!=)/;
function indents(text) {   /* for every line: how far it should be moved in */
  const out = []; const st = []; let d = 0, multi = 0, com = false, cont = false;
  for (const raw of text.split('\n')) {
    const l = bare(raw); let x = d;
    if (com) { out.push(-1); if (raw.includes('*)')) com = false; continue; }
    if (/^(END_IF|END_FOR|END_WHILE|END_VAR|END_STRUCT|END_UNION|UNTIL|__CATCH|__FINALLY|__ENDTRY)\b/.test(l)) { st.pop(); d = Math.max(0, d - 1); x = d; if (/^UNTIL/.test(l)) st.push('U'), x = d; }
    else if (/^END_REPEAT\b/.test(l)) { if (st[st.length - 1] === 'U') st.pop(); x = d; }
    else if (/^END_CASE\b/.test(l)) { while (st.length && st[st.length - 1] !== 'C') { st.pop(); d--; } st.pop(); d = Math.max(0, d - 1); x = d; }
    else if (/^(ELSE|ELSIF)\b/.test(l)) { if (/^ELSE\b/.test(l) && st[st.length - 1] === 'L') { st.pop(); d--; st.pop(); d--; x = d; st.push('C'); d++; } else x = st[st.length - 1] === 'C' ? d - 1 : d - 1; }
    else if ((st[st.length - 1] === 'C' || st[st.length - 1] === 'L') && LABEL.test(l)) { if (st[st.length - 1] === 'L') { st.pop(); d--; } x = d; st.push('L'); d++; }
    if ((multi > 0 || cont) && l) x = -1; if (l) cont = !(/[;:]$/.test(l) || OPEN.test(l) || /THEN$/.test(l) || /^(ELSE|END_\w+|UNTIL\b.*|__\w+.*)$/.test(l) || HEAD.test(l) || /^[()]/.test(l));
    out.push(!raw.trim() ? 0 : x);
    if (OPEN.test(l)) { st.push(/^CASE/.test(l) ? 'C' : 'B'); d++; }
    for (const c of l.replace(/''/g, '')) { if (c === '(' || c === '[') multi++; else if (c === ')' || c === ']') multi--; } if (multi < 0) multi = 0;
    if (/\(\*/.test(raw.replace(/\(\*.*?\*\)/g, '').replace(/\/\/.*/, ''))) com = true;
  }
  return out;
}
function format(text) {
  text = text.replace(/\/\/.*|\(\*[\s\S]*?\*\)|\{[^}]*\}|'(?:\$.|[^'$\n])*'|[.#]?\b[A-Za-z_]\w*/g, w => /^[a-z]\w*$/i.test(w) && w !== w.toUpperCase() && (w === w.toLowerCase() || /^[A-Z][a-z]+$/.test(w)) && ALL.has(w.toUpperCase()) && !/^(final|internal|abstract|public|private|type|method|property|interface|program|function|constant|step)$/i.test(w) ? w.toUpperCase() : w);
  const d = indents(text), L = text.split('\n').map(l => l.trimEnd());
  return L.map((l, i) => d[i] < 0 ? l : l.trim() ? '    '.repeat(Math.min(d[i], 24)) + l.trim() : '').join('\n').replace(/\n{3,}/g, '\n\n');
}
function inComment(s) { let i = 0, m = 0; while (i < s.length) { if (m === 0) { if (s.startsWith('//', i)) m = 1; else if (s.startsWith('(*', i)) { m = 2; i++; } else if (s[i] === "'") m = 3; else if (s[i] === '{') m = 4; } else if (m === 1) { if (s[i] === '\n') m = 0; } else if (m === 2) { if (s.startsWith('*)', i)) { m = 0; i++; } } else if (m === 3) { if (s[i] === '$') i++; else if (s[i] === "'" || s[i] === '\n') m = 0; } else if (s[i] === '}') m = 0; i++; } return m; }

/* ---------- editors ---------- */
let CM = null, loading = null;
function load() {
  if (CM) return Promise.resolve(); return loading = loading || new Promise((ok, no) => { const s = document.createElement('script'); s.src = document.querySelector('meta[name=cm]').content; s.onload = () => { CM = window.CM; ok(); }; s.onerror = () => { loading = null; s.remove(); no(new Error('load')); }; document.head.append(s); });
}
const guess = (n, line) => {
  if (/^t[A-Z]/.test(n)) return 'TIME'; if (/^fb[A-Z]/.test(n)) return /edge|trig|rise|press|start/i.test(n) ? 'R_TRIG' : /count/i.test(n) ? 'CTU' : 'TON'; if (/^b[A-Z]/.test(n)) return 'BOOL'; if (/^f[A-Z]/.test(n)) return 'LREAL'; if (/^s[A-Z]/.test(n)) return 'STRING(80)'; if (/^a[A-Z]/.test(n)) return 'ARRAY[0..9] OF INT'; if (/^(n[A-Z]|[ijk]$)/.test(n)) return 'INT'; if (/^w[A-Z]/.test(n)) return 'WORD'; if (/^by[A-Z]/.test(n)) return 'BYTE';
  const esc = n.replace(/\W/g, ''); if (new RegExp(`\\b(IF|WHILE|UNTIL|AND|OR|NOT)\\s+${esc}\\s*(THEN|DO|AND|OR|;|\\)|$)`).test(line) || new RegExp(`\\b${esc}\\s*:=\\s*(TRUE|FALSE|NOT)\\b`).test(line)) return 'BOOL'; if (new RegExp(`\\b${esc}\\s*:=.*T#`).test(line)) return 'TIME'; if (new RegExp(`\\b${esc}\\s*:=\\s*'`).test(line)) return 'STRING(80)'; if (/\d\.\d/.test(line)) return 'LREAL'; return 'INT';
};
function declare(decl, n, t, of = () => null) {   const v0 = firstValue(t, of); if (v0) t += ' := ' + v0;   /* adds a variable to the VAR block, creates the block if needed */
  const L = decl.split('\n'); let s = -1, e = -1; for (let i = 0; i < L.length; i++) { const l = bare(L[i]); if (s < 0 && /^VAR$/.test(l)) s = i; else if (s >= 0 && /^END_VAR\b/.test(l)) { e = i; break; } }
  if (e < 0) return decl + `\nVAR\n    ${n} : ${t};\nEND_VAR`; let w = 0; const ws = new Set(); for (let i = s + 1; i < e; i++) { const m = L[i].match(/^ {4}(\w+ *):(?!=)/); if (m) ws.add(m[1].length); } if (ws.size === 1) w = [...ws][0]; L.splice(e, 0, `    ${(n + ' ').padEnd(w)}: ${t};`); return L.join('\n');
}
/* the declared name that a misspelt one was probably meant to be */
function near(U, u, w) {
  const a = w.toLowerCase(), sc = scope(scan(U), U[u]); let best = null, bd = a.length > 5 ? 3 : a.length > 3 ? 2 : 1;
  for (const { n } of [...sc.v, ...sc.m]) { const b = n.toLowerCase(); if (a[0] !== b[0] || Math.abs(a.length - b.length) >= bd) continue; let P = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const Q = [i]; for (let j = 1; j <= b.length; j++) Q[j] = Math.min(P[j] + 1, Q[j - 1] + 1, P[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); P = Q; } if (P[b.length] < bd) { bd = P[b.length]; best = n; } }
  return best;
}
/* Variables in a piece of code with their places, for the online view: [{ to, path }], path as in  fbMixer.bError  or  aX[i]  */
function names(text) {
  const c = text.replace(/\/\/.*|\(\*[\s\S]*?\*\)|\{[^}\n]*\}|'(?:\$.|[^'$\n])*'/g, m => m.replace(/[^\n]/g, ' ')), out = [], re = /(?<![\w.#])[A-Za-z_]\w*(?:\[[^\]\n]*\]|\.[A-Za-z_]\w*|\.\d+(?!\d*\.))*(?!\w)/g; let m;
  while ((m = re.exec(c))) { const w = m[0], after = c.slice(re.lastIndex, re.lastIndex + 40), before = c.slice(0, m.index); if (ALL.has(w.toUpperCase()) || /^\s*(\(|#|\^|=>)/.test(after)) continue; if (/^\s*:=/.test(after) && /[(,]\s*$/.test(before) && !/;\s*$/.test(before)) continue; out.push({ to: re.lastIndex, path: w }); const ix = /\[([^\]\n]*)\]/g; let q; while ((q = ix.exec(w))) for (const v of q[1].matchAll(/[A-Za-z_]\w*(?:\.\w+)*/g)) out.push({ to: m.index + q.index + 1 + v.index + v[0].length, path: v[0] }); }
  return out.sort((a, b) => a.to - b.to);
}
/* host: { objects(), index(), part, lang, changed(), run() } */
function pane(parent, part, host) {
  const C = CM, D = part < 0, t = () => host.lang === 'hi', unit = () => host.objects()[host.index()];
  let cache = null, key = ''; const db = () => { const k = host.version(); if (k !== key) { key = k; cache = scan(host.objects()); } return cache; };
  const lang = C.StreamLanguage.define({
    name: 'st', startState: () => ({ c: false }), copyState: s => ({ ...s }),
    token(s, st) {
      if (st.c) { if (s.skipTo('*)')) { s.next(); s.next(); st.c = false; } else s.skipToEnd(); return 'comment'; }
      if (s.eatSpace()) return null; if (s.match('//')) { s.skipToEnd(); return 'comment'; } if (s.match('(*')) { st.c = true; return 'comment'; } if (s.match(/^\{[^}]*\}?/)) return 'meta'; if (s.match(/^'(?:\$.|[^'$])*'?/)) return 'string';
      if (s.match(/^(L?TIME|T|LT)#[\w.]+/i) || s.match(/^\d+#[0-9A-Fa-f_]+/) || s.match(/^\d[\d_]*(\.\d+)?([eE][+-]?\d+)?/)) return 'number';
      const m = s.match(/^[A-Za-z_]\w*/); if (m) { const w = m[0], u = w.toUpperCase(); if (w === 'TRUE' || w === 'FALSE') return 'number'; if (TYPES.includes(w) || MORE.includes(w) || FBS[w]) return 'typeName'; if (w === u && ALL.has(u)) return 'keyword'; if (typeOf(db(), w)) return 'typeName'; if (FNS[w] || /^([A-Z]+_)?TO_[A-Z]+$/.test(w)) return 'propertyName'; return 'variableName'; }
      s.next(); return 'operator';
    },
    languageData: { commentTokens: { line: '//', block: { open: '(*', close: '*)' } }, closeBrackets: { brackets: ['(', '[', "'"], before: ')]:;>,' }, indentOnInput: /^\s*(END_\w+|ELSE|ELSIF|UNTIL)$/, wordChars: '_' }
  });
  const tg = C.tags, style = C.HighlightStyle.define([{ tag: tg.keyword, color: 'var(--kw)', fontWeight: '600' }, { tag: tg.typeName, color: 'var(--ty)' }, { tag: tg.string, color: 'var(--st)' }, { tag: tg.comment, color: 'var(--cm)' }, { tag: tg.number, color: 'var(--nu)' }, { tag: tg.meta, color: 'var(--cm)' }, { tag: tg.propertyName, color: 'var(--kw)' }]);
  const doc = (a, b) => t() ? b : a, sig = v => v.map(x => x.n + ' : ' + x.t).join('\n');
  const SEC = { input: ['input', 'input'], output: ['output', 'output'], in_out: ['in/out', 'in/out'], const: ['constant', 'constant'], result: ['result of this function', 'is function ka result'], enum: ['enum value', 'enum value'], field: ['field', 'field'] };
  const varItem = (x, boost) => { const T = typeOf(db(), x.t), o = { label: x.n, type: x.s === 'const' || x.s === 'enum' ? 'constant' : 'variable', detail: x.t, boost, info: SEC[x.s] ? SEC[x.s][t() ? 1 : 0] : undefined }; if (!D && T?.kind === 'fb' && x.s !== 'field') { o.info = callText(T); } return o; };
  const callText = T => { const m = members(db(), T, false), i = m.v.filter(x => x.s === 'input'), q = m.v.filter(x => x.s === 'output'); const L = FBS[T.n]; return (L ? L[t() ? 3 : 2] + '\n\n' : '') + (i.length ? 'VAR_INPUT\n' + sig(i) : '') + (q.length ? '\nVAR_OUTPUT\n' + sig(q) : ''); };
  const methItem = f => ({ label: f.n, type: f.prop ? 'property' : 'method', detail: f.prop ? f.r : `(${f.v.filter(x => x.s === 'input').map(x => x.n).join(', ')})${f.r ? ' : ' + f.r : ''}`, boost: 2, apply: f.prop ? f.n : call(f.n, f.v) });
  const call = (n, v) => { const p = v.filter(x => x.s === 'input' || x.s === 'in_out'); return C.snippet(p.length ? `${n}(${p.map(x => `${x.n} := \${${x.n}}`).join(', ')})` : `${n}()`); };
  /* ---- symbols: what can follow here ---- */
  const LV = '[A-Za-z_]\\w*(?:\\[[^\\]]*\\]|\\^|\\.\\w+)*', NUM = /^(S?INT|[DLU]INT|U[SDL]INT|L?REAL|BYTE|L?WORD|DWORD)$/i;
  const HELP = { ':=': ['assign a value', 'value daalo'], '=': ['equal', 'barabar'], '<>': ['not equal', 'barabar nahi'], '<': ['less than', 'se chhota'], '>': ['greater than', 'se bada'], '<=': ['less than or equal', 'chhota ya barabar'], '>=': ['greater than or equal', 'bada ya barabar'], '=>': ['read an output', 'output padho'], AND: ['both', 'dono sahi'], AND_THEN: ['second only if the first is TRUE', 'pehla TRUE ho tabhi doosra'], OR: ['at least one', 'koi ek sahi'], OR_ELSE: ['second only if the first is FALSE', 'pehla FALSE ho tabhi doosra'], XOR: ['exactly one', 'sirf ek sahi'], NOT: ['opposite', 'ulta'], MOD: ['remainder', 'baaki (remainder)'], '+': ['plus', 'jodo'], '-': ['minus', 'ghatao'], '*': ['times', 'guna'], '/': ['divided by', 'bhaag'], ';': ['end of the statement', 'statement khatam'], THEN: ['', ''], DO: ['', ''], OF: ['', ''], TO: ['', ''], BY: ['step', 'kitna badhe'] };
  const sym = (k, apply, detail) => ({ label: k, type: 'operator', detail: detail ?? (HELP[k] ? doc(...HELP[k]) : ''), apply: apply ?? k + ' ' });
  const SEMI = () => ({ ...sym(';'), apply: (v, _c, a, b) => { const q = v.state.sliceDoc(a - 1, a) === ' ' ? a - 1 : a; v.dispatch({ changes: { from: q, to: b, insert: ';' }, selection: { anchor: q + 1 }, userEvent: 'input.complete' }); C.closeCompletion(v); } });
  const list = (from, options) => options.length ? { from, options, filter: false } : null;
  const typeName = t => t ? (t.kind === 'bits' || t.kind === 'plain' || t.kind === 'enum' ? t.n : null) : null;
  const same = (a, b) => { a = (a || '').toUpperCase().replace(/\(.*/, ''); b = (b || '').toUpperCase().replace(/\(.*/, ''); return a === b || (NUM.test(a) && NUM.test(b)); };
  function openCall(base) { let d = 0; for (let k = base.length - 1; k >= 0; k--) { const c = base[k]; if (c === ')' || c === ']') d++; else if (c === '(' || c === '[') { if (!d) return c === '(' ? k : -1; d--; } else if (c === ';') return -1; } return -1; }
  function params(B, sc, base, k) {
    const fn = base.slice(0, k).match(/([\w.^\]\[]+)$/); if (!fn) return null; const nm = fn[1], own = B.f[nm.toLowerCase()]; if (own) return own.v;
    const last = nm.split('.').pop().toLowerCase(); let mt; if (nm.includes('.')) { const q = chain(B, sc, nm.slice(0, nm.lastIndexOf('.'))); mt = q && members(B, q.t, q.self).m.find(x => x.n.toLowerCase() === last); } else mt = sc.m.find(x => x.n.toLowerCase() === last); if (mt) return mt.v;
    const q = chain(B, sc, base.slice(0, k)); return q?.t.kind === 'fb' ? members(B, q.t, false).v.concat(q.t.v.filter(x => x.s === 'in_out')) : null;
  }
  /* the type that is wanted at the end of the text, e.g. after  tDelay :=  or  eState =  */
  function wanted(B, sc, base) {
    const m = base.match(new RegExp(`(${LV})\\s*(:=|=|<>|<=|>=|<|>)\\s*$`)); if (!m) return null;
    if (m[2] === ':=') { const k = openCall(base); if (k >= 0) { const x = params(B, sc, base, k)?.find(y => y.n.toLowerCase() === m[1].toLowerCase()); if (x) return x.t; } }
    return typeName(chain(B, sc, m[1])?.t);
  }
  /* values that fit a type */
  function values(B, sc, ty, decl) {
    if (!ty) return []; const o = [], T = typeOf(B, ty), v = (l, d = '') => ({ label: l, type: 'constant', detail: d });
    if (T?.kind === 'enum') o.push(...T.v.map(x => v(T.n + '.' + x.n))); else if (/^BOOL$/i.test(ty)) o.push(v('TRUE'), v('FALSE')); else if (/^L?TIME$/i.test(ty)) o.push(v('T#1S', doc('1 second', '1 second')), v('T#500MS'), v('T#100MS'), v('T#5S'), v('T#1M', doc('1 minute', '1 minute'))); else if (/^W?STRING/i.test(ty)) o.push(v("''", doc('text', 'text'))); else if (/REAL$/i.test(ty)) o.push(v('0.0')); else if (NUM.test(ty)) o.push(v('0'));
    if (!decl) { const q = sc.v.filter(x => same(x.t, ty)).slice(0, 20).map(x => varItem(x)); T?.kind === 'enum' || /^L?TIME$/i.test(ty) ? o.push(...q) : o.unshift(...q); if (/^BOOL$/i.test(ty)) { o.push(sym('NOT')); for (const x of sc.v) if (typeOf(B, x.t)?.v.some(y => y.n === 'Q' && y.s === 'output')) o.push(v(x.n + '.Q', x.t)); } }
    return o;
  }
  /* ways to finish an assignment to the variable n */
  function assigns(B, n, ty, sp) {
    const a = x => sym(':= ' + x, sp + ':= ' + x, ''), T = typeOf(B, ty || ''), o = [{ ...sym(':='), apply: sp + ':= ' }]; if (!ty) return o;
    if (/^BOOL$/i.test(ty)) o.push(a('TRUE;'), a('FALSE;'), a(`NOT ${n};`)); else if (T?.kind === 'enum') o.push(...T.v.map(x => a(`${T.n}.${x.n};`))); else if (/^L?TIME$/i.test(ty)) o.push(a('T#1S;'), a('T#500MS;')); else if (/^W?STRING/i.test(ty)) o.push(a("'';")); else if (NUM.test(ty)) o.push(a('0;'), a(`${n} + 1;`), a(`${n} - 1;`)); return o;
  }
  /* names in the usual styles for the variable that was just declared */
  const pref = (k, v) => { try { if (v) localStorage.setItem('stbook.' + k, v); return localStorage.getItem('stbook.' + k) || ''; } catch { return ''; } }, liked = v => pref('style', v);
  let naming = -1;   // the place where names are offered directly after the type
  function nameStyles(B, sc, n, ty) {
    const sec = sc.v.find(x => x.own && x.n.toLowerCase() === n.toLowerCase())?.s || (unit().kind === 'TYPE' ? 'field' : 'var'), used = new Set(sc.v.map(x => x.n.toLowerCase())), L = styles(n, ty, sec, x => typeOf(B, x)?.kind).filter(([x]) => !ALL.has(x.toUpperCase()) && (!used.has(x.toLowerCase()) || x.toLowerCase() === n.toLowerCase())), k = L.findIndex(x => x[1] === liked()); if (k > 0) L.unshift(...L.splice(k, 1));
    return L.map(([x, how]) => ({ label: x, type: 'variable', detail: how, apply(v) {
      liked(how); const all = v.state.doc.toString(), at = v.state.doc.lineAt(v.state.selection.main.head), ch = sec === 'field' ? [{ from: at.from + at.text.search(/\S/), to: at.from + at.text.search(/\S/) + n.length, insert: x }] : rename(all, n, x, { own: true, unit: unit().kind === 'PROGRAM' ? nameOf(unit().decl) : '' }), gap = at.text.match(/^\s*\w+( +):/)?.[1].length || 0, cut = Math.min(gap - 1, x.length - n.length); if (cut > 0) { const p = at.from + at.text.match(/^\s*\w+/)[0].length; ch.push({ from: p, to: p + cut }); ch.sort((a, b) => a.from - b.from); }
      if (host.locked()) return host.deny(); v.dispatch({ changes: ch, userEvent: 'input.complete', scrollIntoView: true }); C.closeCompletion(v); if (sec !== 'field') host.renamed(n, x, sec);} }));
  }
  /* ' := FALSE' and the like for the declaration that ends at the cursor; null if no declaration ends here */
  function startValue(v, p) {
    const ln = v.state.doc.lineAt(p), a = ln.text.slice(0, p - ln.from); if (HEAD.test(a) || /^\s*[^\s/(]/.test(ln.text.slice(p - ln.from))) return null; const all = clean(v.state.sliceDoc(0, p)), m = a.match(/^\s*[A-Za-z_]\w*(?:\s*,\s*\w+)*(\s+AT\s+%[\w*.]+)?\s*:(?!=)\s*([A-Za-z_][^:;=]*?[\w)])\s*$/), blk = all.match(/\b(VAR(?:_\w+)?|STRUCT|UNION)\b(?![\s\S]*\b(?:VAR(?:_\w+)?|STRUCT|UNION|END_VAR|END_STRUCT|END_UNION)\b)/); if (!m || !blk || inComment(v.state.sliceDoc(0, p))) return null;
    const B = db(), t = m[2]; if (/\b(OF|TO|ARRAY|POINTER|REFERENCE)$/i.test(t) || !(prefixes(t, x => typeOf(B, x)?.kind) || typeOf(B, t))) return null; const x = m[1] || /^VAR_(IN_OUT|EXTERNAL)$/.test(blk[1]) ? '' : firstValue(t, q => typeOf(B, q)); return x ? ' := ' + x : '';
  }
  const semicolon = (v, p) => { const x = D ? startValue(v, p) : null; if (x === null) return false; const q = p - v.state.sliceDoc(v.state.doc.lineAt(p).from, p).match(/\s*$/)[0].length; v.dispatch({ changes: { from: q, to: p, insert: x + ';' }, selection: { anchor: q + x.length + 1 }, scrollIntoView: true, userEvent: 'input.type' }); return true; };
  const ending = w => { const c = clean(view.state.doc.toString()).replace(/'[^'\n]*'/g, "''"), n = x => (c.match(new RegExp(`\\b${x}\\b`, 'g')) || []).length, [k, ...L] = TAILS[w]; return [sym(k, k), ...(n(w) > n('END_' + w) ? L.map(([l, s]) => ({ label: l, type: 'keyword', detail: '', info: plainOf(s), apply: C.snippet(s) })) : [])]; };
  const TAIL = /(?:[\w\])']|\^)$/, notOp = s => { const m = s.match(/([A-Za-z_]\w*)$/); return !m || !ALL.has(m[1].toUpperCase()) || /^(TRUE|FALSE)$/i.test(m[1]); };
  function symbols(cx, all) {
    const { pos } = cx, ln = cx.state.doc.lineAt(pos), L = ln.text.slice(0, pos - ln.from); let m;
    if (/\{$/.test(all) && !inComment(all.slice(0, -1))) return list(pos - 1, [["{attribute 'qualified_only'}", doc('enum: name must be written in front', 'enum: naam aage likhna zaroori')], ["{attribute 'strict'}", doc('enum: only its own values', 'enum: sirf apni values')], ["{region 'Name'}", doc('foldable section', 'band hone wala hissa')], ['{endregion}', ''], ["{warning 'Text'}", doc('own warning in TwinCAT', 'TwinCAT me apni warning')]].map(([a, b]) => ({ label: a, type: 'keyword', detail: b })));
    if (inComment(all)) return null;
    if ((m = L.match(/\b(L?TIME|L?T)#(\d*)$/i))) { const h = m[1].toUpperCase() + '#', u = { MS: doc('milliseconds', 'milliseconds'), S: doc('seconds', 'seconds'), M: doc('minutes', 'minutes'), H: doc('hours', 'hours'), D: doc('days', 'din') }; return list(pos - m[0].length, m[2] ? Object.keys(u).map(k => ({ label: h + m[2] + k, type: 'constant', detail: u[k] })) : ['100MS', '500MS', '1S', '5S', '1M', '1H', '1M30S'].map(k => ({ label: h + k, type: 'constant' }))); }
    const B = db(), sc = scope(B, unit()), sp = n => /\s$/.test(L.slice(0, -n)) || L.length === n ? '' : ' ', space = /\S\s$/.test(L);
    if (D) {
      if (HEAD.test(L) || /^\s*END_/.test(L)) return null; const names = '^\\s*([A-Za-z_]\\w*)(?:\\s*,\\s*\\w+)*(?:\\s+AT\\s+%[\\w*.]+)?', inVar = /\b(VAR(_\w+)?|STRUCT|UNION)\b(?![\s\S]*\b(END_VAR|END_STRUCT|END_UNION)\b)/.test(clean(all)); if (!inVar) return null;
      if ((m = L.match(new RegExp(names + '\\s*:$')))) { const g = guess(m[1], ''), t0 = [g, 'BOOL', 'INT', 'DINT', 'LREAL', 'TIME', 'STRING(80)', 'TON', 'R_TRIG', ...Object.values(B.t).filter(x => !x.lib && x.kind !== 'prog').map(x => x.n), ...TYPES, ...Object.keys(FBS), ...MORE]; return list(pos, [...new Set(t0)].filter(x => x !== 'STRING').map(x => ({ label: x, type: FBS[x] ? 'class' : 'type', apply: ' ' + x }))); }
      if ((m = L.match(/^\s*([A-Za-z_]\w*)(?:\s+AT\s+%[\w*.]+)?\s*:(?!=)\s*([A-Za-z_][^:;]*?)\s*(:=[^;]*)?(;| |)$/)) && (m[4] || / $/.test(L) || cx.explicit) && !(m[3] && m[4] !== ';')) {
        const N = nameStyles(B, sc, m[1], m[2]), ty = m[2], keep = { label: m[1], type: 'variable', detail: doc('keep this name', 'yahi naam rakho'), apply(v) { C.closeCompletion(v); enter(v) || C.insertNewlineAndIndent(v); } };
        if (m[4] === ';') { if (N.length) return list(pos, naming === pos ? [...N, keep] : [keep, ...N]); }
        else { const x = startValue(view, pos), q = / $/.test(L) ? '' : ' ', fin = (l, t) => sym(l, q + l, t), vs = values(B, sc, ty, true).map(y => y.label); if (x !== null) return list(pos, [...(x ? [fin(x.trim() + ';', doc('start value', 'shuru ki value'))] : [SEMI()]), ...(x ? vs.filter(y => ' := ' + y !== x).slice(0, 6).map(y => fin(`:= ${y};`, '')) : []), sym(':=', q + ':= '), ...(x ? [SEMI()] : [])]); }
      }
      if ((m = L.match(new RegExp(names + '\\s*:(?!=)\\s*([A-Za-z_][^:;]*?)\\s*(:=?| )$')))) { const n = m[3] === ' ' ? 0 : m[3].length, ty = m[2].trim(); if (/^(ARRAY|POINTER|REFERENCE)\b(?!.*\b(OF|TO)\s+\w)/i.test(ty) || /\b(OF|TO)$/i.test(ty)) return null; const vs = values(B, sc, ty, true), q = n || !sp(1) ? '' : ' '; return list(pos - n, [...(n ? [] : [SEMI()]), ...vs.map(x => sym(`:= ${x.label};`, (n ? sp(n) : q) + `:= ${x.label};`, '')), sym(':=', (n ? sp(n) : q) + ':= ')]); }
      if ((m = L.match(/^\s*([A-Za-z_]\w*) $/)) && !ALL.has(m[1].toUpperCase())) { const g = guess(m[1], ''); return list(pos, [(z => sym(z, z, ''))(`: ${g}${firstValue(g, () => null) ? ' := ' + firstValue(g, () => null) : ''};`), sym(':', ': ', doc('then the type', 'phir type')), sym('AT %I* :', 'AT %I* : ', doc('input terminal', 'input terminal')), sym('AT %Q* :', 'AT %Q* : ', doc('output terminal', 'output terminal'))]); }
      return null;
    }
    /* symbols from C and similar languages */
    if (/(^|[^=!<>:+\-*/])==$/.test(L)) return list(pos - 2, [sym('=', sp(2) + '= '), sym('<>', sp(2) + '<> ')]); if (/!=$/.test(L)) return list(pos - 2, [sym('<>', sp(2) + '<> ')]);
    if ((m = L.match(/&&?$/))) return list(pos - m[0].length, [sym('AND', sp(m[0].length) + 'AND '), sym('AND_THEN', sp(m[0].length) + 'AND_THEN ')]); if ((m = L.match(/\|\|?$/))) return list(pos - m[0].length, [sym('OR', sp(m[0].length) + 'OR '), sym('OR_ELSE', sp(m[0].length) + 'OR_ELSE ')]);
    if (/!$/.test(L)) return list(pos - 1, TAIL.test(L.slice(0, -1).trimEnd()) && notOp(L.slice(0, -1).trimEnd()) ? [sym('<>', sp(1) + '<> ')] : [sym('NOT')]); if (/%$/.test(L)) return list(pos - 1, [sym('MOD', sp(1) + 'MOD ')]); if (/"$/.test(L)) return list(pos - 1, [{ ...sym("''", undefined, doc('text goes in single quotes', 'text single quotes me')), apply: C.snippet("'${}'") }]);
    if (/[^<>=:]<$/.test(L)) return list(pos - 1, ['<>', '<=', '<'].map(k => sym(k, sp(1) + k + ' '))); if (/[^<>=:]>$/.test(L)) return list(pos - 1, ['>=', '>'].map(k => sym(k, sp(1) + k + ' ')));
    const call = openCall(all) >= 0;
    if (call && (m = L.match(/[(,]?\s*\b([A-Za-z_]\w*)\s*(:|=)$/)) && !/[:<>]=$/.test(L)) { const x = params(B, sc, all, openCall(all))?.find(y => y.n.toLowerCase() === m[1].toLowerCase()); if (x) { const k = x.s === 'output' ? '=>' : ':='; return list(pos - 1, [sym(k, sp(1) + k + ' ')]); } }
    let st = L.split(';').pop().replace(/^\s*(ELSE|REPEAT)\s+/i, ''); if ((m = st.match(/^\s*(?:[\w.]+(?:\s*(?:,|\.\.)\s*[\w.]+)*)\s*:(?!=)(\s*\S.*)$/))) st = m[1]; if ((m = st.match(/^\s*(?:IF|ELSIF|WHILE|FOR)\b.*\b(?:THEN|DO)\s+(\S.*)$/i))) st = m[1];
    if (!call && (m = st.match(new RegExp(`^\\s*(${LV})\\s*(:=?|=|\\+[+=]?|-[-=]?)$`)))) {
      const n = m[1], k = m[2], up = n.toUpperCase(); if (ALL.has(up) && !/^(THIS|SUPER)/.test(up)) return null; const c = chain(B, sc, n), v = sc.v.find(x => x.n.toUpperCase() === up); if (v?.s === 'const' || v?.s === 'enum' || (c?.t.kind === 'enum' && n.includes('.') && typeOf(B, n.split('.')[0])?.kind === 'enum') || c?.t.kind === 'fb') return null;
      if (/^[+-]/.test(k)) return list(pos - k.length, [k[1] === '=' ? null : sym(`:= ${n} ${k[0]} 1;`, sp(k.length) + `:= ${n} ${k[0]} 1;`, ''), sym(`:= ${n} ${k[0]}`, sp(k.length) + `:= ${n} ${k[0]} `, '')].filter(Boolean)); return list(pos - k.length, assigns(B, n, typeName(c?.t), sp(k.length)));
    }
    if (!space) return null;
    /* after a space */
    const T_ = st.trim(); if ((m = T_.match(/^CASE\s+(.+)$/i))) return /\bOF$/i.test(T_) ? null : list(pos, ending('CASE'));
    if (/^FOR\b/i.test(T_) && !/\bDO$/i.test(T_)) { if (/^FOR\s+\w+$/i.test(T_)) return list(pos, [sym(':= 0 TO 9 DO', ':= 0 TO 9 DO', ''), sym(':=')]); if (/\bBY\s+\S+$/i.test(T_)) return list(pos, ending('FOR')); if (/\bTO\s+\S+$/i.test(T_)) return list(pos, [...ending('FOR'), sym('BY')]); if (/:=\s*[^\s:=]+$/.test(T_) && !/\b(TO|BY)$/i.test(T_)) return list(pos, [sym('TO')]); }
    if ((m = T_.match(new RegExp(`^(${LV})$`))) && !call && !ALL.has(m[1].toUpperCase())) { const c = chain(B, sc, m[1]); if (c && ['plain', 'bits', 'enum'].includes(c.t.kind)) return list(pos, assigns(B, m[1], typeName(c.t), '')); return null; }
    const want = wanted(B, sc, all); if (want) return list(pos, values(B, sc, want));
    if (!TAIL.test(T_) || !notOp(T_)) return null; const cond = T_.match(/^(IF|ELSIF|WHILE|UNTIL)\s/i), rhs = /:=/.test(T_); if (!cond && !rhs) return null;
    const last = T_.match(new RegExp(`(${LV})$`))?.[1], lt = last ? typeName(chain(B, sc, last)?.t) : null, part = T_.split(/\b(?:AND|OR|XOR|AND_THEN|OR_ELSE|NOT|IF|ELSIF|WHILE|UNTIL)\b|:=|[(,]/i).pop(), cmp = /[=<>]/.test(part), num = lt ? NUM.test(lt) || /^L?TIME$/i.test(lt) : /\d$/.test(T_), logic = ['AND', 'OR', 'XOR'].map(k => sym(k)), comp = ['=', '<>', '<', '>', '<=', '>='].map(k => sym(k)), math = ['+', '-', '*', '/', 'MOD'].map(k => sym(k));
    const end = call ? [] : cond ? /^UNTIL/i.test(T_) ? [] : /^WHILE/i.test(T_) ? ending('WHILE') : /^IF/i.test(T_) ? ending('IF') : [sym('THEN', 'THEN')] : [SEMI()];
    if (cmp || /^BOOL$/i.test(lt || '')) return list(pos, [...end, ...logic, ...(cmp && num ? math : [])]); if (num) return list(pos, cond ? [...comp, ...math] : [...end, ...math, ...comp]); if (typeOf(B, lt || '')?.kind === 'enum') return list(pos, comp.slice(0, 2)); return list(pos, [...end, ...(cond ? [...logic, ...comp.slice(0, 2)] : [])]);
  }
  /* CASE of an enum: its values as labels */
  function caseEnum(B, sc, base) { const c = clean(base).split('\n'); let d = 0; for (let i = c.length - 1; i >= 0; i--) { const l = c[i].trim(); if (/^END_CASE\b/i.test(l)) d++; else { const m = l.match(/^CASE\s+(.+?)\s+OF\b/i); if (m && d-- === 0) { const T = chain(B, sc, m[1])?.t; return T?.kind === 'enum' ? T : null; } } } return null; }
  function complete(cx) {
    const { state, pos } = cx, all = state.sliceDoc(0, pos), w = cx.matchBefore(/\w*/); const y = symbols(cx, all); if (y) return y; if (inComment(all)) return null; const u = unit(), base = all.slice(0, w.from), line = state.doc.lineAt(pos), before = line.text.slice(0, w.from - line.from);
    if (/\d$/.test(before) || /#$/.test(before) || /^\d/.test(w.text)) return null; const B = db(), sc = scope(B, u);
    if (base.endsWith('.')) {
      if (/\.\.$/.test(base)) return null; const r = chain(B, sc, base.slice(0, -1)); if (!r) return null; if (r.t.kind === 'bits') return { from: w.from, options: Array.from({ length: { BYTE: 8, SINT: 8, USINT: 8, WORD: 16, INT: 16, UINT: 16, LWORD: 64, LINT: 64, ULINT: 64 }[r.t.n.toUpperCase()] || 32 }, (_, i) => ({ label: String(i), type: 'constant', detail: 'bit', boost: -i })), validFor: /^\d*$/ };
      const m = members(B, r.t, r.self); return { from: w.from, options: [...m.v.map(x => ({ ...varItem(x, 1), apply: undefined })), ...m.m.map(methItem)], validFor: /^\w*$/ };
    }
    const o = [], want = D ? null : wanted(B, sc, base);
    if (D) {
      const inVar = /\bVAR(_\w+)?\b(?![\s\S]*\bEND_VAR\b)/.test(clean(base)) || /\b(STRUCT|UNION)\b(?![\s\S]*END_(STRUCT|UNION))/.test(clean(base));
      if (/:\s*(ARRAY\s*\[.*\]\s*OF\s+|POINTER\s+TO\s+)?$/.test(before)) {
        if (!cx.explicit && !w.text && !/ $/.test(before)) return null; for (const x of TYPES) o.push({ label: x, type: 'type', boost: ['BOOL', 'INT', 'DINT', 'LREAL', 'TIME', 'STRING'].includes(x) ? 3 : 0 }); for (const x of MORE) o.push({ label: x, type: 'type', boost: -2 }); for (const k in FBS) o.push({ label: k, type: 'class', detail: 'FB', info: callText(B.t[k.toLowerCase()]), boost: 1 }); for (const k in B.t) if (!B.t[k].lib && B.t[k].kind !== 'prog') o.push({ label: B.t[k].n, type: B.t[k].kind === 'enum' ? 'enum' : 'class', detail: B.t[k].kind, boost: 4 });
        o.push({ label: 'ARRAY', type: 'keyword', detail: '[0..9] OF', apply: C.snippet('ARRAY[${0}..${9}] OF ${INT}') }, { label: 'POINTER TO', type: 'keyword', apply: 'POINTER TO ' }, { label: 'REFERENCE TO', type: 'keyword', apply: 'REFERENCE TO ' }, { label: 'STRING(80)', type: 'type' });
      } else if (/:=\s*$/.test(before)) { o.push({ label: 'TRUE', type: 'constant' }, { label: 'FALSE', type: 'constant' }, { label: 'T#', type: 'constant', detail: 'TIME', apply: 'T#' }); for (const k in B.t) if (B.t[k].kind === 'enum') o.push({ label: B.t[k].n, type: 'enum', apply: B.t[k].n + '.' }); }
      else if (/^\s*$/.test(before)) { if (!w.text && !cx.explicit) return null; if (inVar) o.push({ label: 'END_VAR', type: 'keyword' }, { label: 'END_STRUCT', type: 'keyword' }); else for (const [l, d, s] of SNIPD) o.push({ label: l, type: 'keyword', detail: d, apply: C.snippet(s) }); }
      else if (HEAD.test(line.text)) for (const k of ['EXTENDS', 'IMPLEMENTS', 'ABSTRACT', 'PUBLIC', 'PRIVATE', 'PROTECTED']) o.push({ label: k, type: 'keyword' }); else return null;
      if (HEAD.test(line.text)) for (const k in B.t) if (!B.t[k].lib && ['fb', 'itf'].includes(B.t[k].kind)) o.push({ label: B.t[k].n, type: 'class' });
      return { from: w.from, options: o, validFor: /^\w*$/ };
    }
    /* inside a call: offer the parameters first */
    let d = 0, k = base.length; while (k > 0) { k--; const c = base[k]; if (c === ')' || c === ']') d++; else if (c === '[' && !d) break; else if (c === '(' || c === '[') { if (!d) break; d--; } else if (c === ';' && !d) { k = -1; break; } } let inCall = false;
    if (k >= 0 && base[k] === '(' && /[(,]\s*$/.test(base)) {
      const fn = base.slice(0, k).match(/([\w.^\]\[]+)$/); if (fn) {
        const r = chain(B, sc, base.slice(0, k)), nm = fn[1], used = clean(base.slice(k)); let ps = null; const own = B.f[nm.toLowerCase()], mt = nm.includes('.') ? (() => { const q = chain(B, sc, nm.slice(0, nm.lastIndexOf('.'))); return q && members(B, q.t, q.self).m.find(x => x.n.toLowerCase() === nm.split('.').pop().toLowerCase()); })() : sc.m.find(x => x.n.toLowerCase() === nm.toLowerCase());
        if (own) ps = own.v; else if (mt) ps = mt.v; else if (r?.t.kind === 'fb') ps = members(B, r.t, false).v.concat(r.t.v.filter(x => x.s === 'in_out'));
        if (ps) { inCall = true; for (const x of ps.filter(x => ['input', 'output', 'in_out'].includes(x.s))) if (!new RegExp(`\\b${x.n}\\s*(:=|=>)`, 'i').test(used)) o.push({ label: x.n + (x.s === 'output' ? ' => ' : ' := '), type: 'property', detail: x.t, boost: x.s === 'output' ? 20 : 50 }); }
      }
    }
    if (!w.text && !cx.explicit && !inCall) return null;
    for (const x of sc.v) o.push(varItem(x, x.own ? 10 : 6)); for (const f of sc.m) o.push(methItem(f));
    for (const k in B.l) o.push({ label: B.l[k].n, type: 'namespace', detail: 'VAR_GLOBAL', boost: 3 });
    for (const x of sc.v) { const T = typeOf(B, x.t); if (T?.kind === 'fb' && /^\s*$/.test(before)) { const i = members(B, T, false).v.filter(y => y.s === 'input'); if (i.length) o.push({ label: x.n + '(...)', type: 'function', detail: T.n, boost: 9, info: callText(T), apply: C.snippet(`${x.n}(${i.map(y => `${y.n} := \${${y.t}}`).join(', ')});`) }); } }
    for (const n in B.f) o.push({ label: B.f[n].n, type: 'function', detail: `(${B.f[n].v.filter(x => x.s === 'input').map(x => x.n).join(', ')}) : ${B.f[n].r}`, boost: 5, apply: call(B.f[n].n, B.f[n].v) });
    for (const n in B.t) if (B.t[n].kind === 'enum') o.push({ label: B.t[n].n, type: 'enum', boost: 4, apply: B.t[n].n + '.' });
    if (want) { const f = values(B, sc, want).filter(x => x.type === 'constant'); o.push(...f.map((x, i) => ({ ...x, boost: 40 - i }))); for (const x of o) if (x.type === 'variable' && same(x.detail, want)) x.boost = 30; }
    if (/^\s*$/.test(before)) { const E_ = caseEnum(B, sc, base); if (E_) { const rest = E_.v.filter(x => !new RegExp(`^\\s*${E_.n}\\.${x.n}\\s*:`, 'im').test(clean(state.doc.toString()))); for (const x of rest) o.push({ label: `${E_.n}.${x.n}:`, type: 'enum', detail: 'CASE', boost: 8, apply: C.snippet(`${E_.n}.${x.n}:\n\t\${}`) }); if (rest.length > 1) o.push({ label: `${E_.n}...`, type: 'enum', detail: doc('all missing cases', 'baaki saare cases'), boost: 9, apply: C.snippet(rest.map(x => `${E_.n}.${x.n}:\n\t\${}`).join('\n')) }); } }
    if (/^\s*$/.test(before)) {
      const last = pref('if'); SNIP.forEach(([l, d2, s, g], i) => { const f = C.snippet(s); o.push({ label: l, type: 'keyword', detail: d2, info: plainOf(s), boost: g ? (l === last ? 180 : [130, 115, -10, 112][i])   /* long labels count less, so they need more */ : 3, apply: g ? (...a) => { pref('if', l); f(...a); } : f }); });
      const T_ = openBlocks(base).pop();   // ELSIF, ELSE and the end of the block that is open here, moved out to its level
      if (T_) { const out = (l, s, b) => o.push({ label: l, type: 'keyword', detail: T_.w, info: plainOf(s), boost: b, apply(v, c, a, z) { const ln = v.state.doc.lineAt(a); v.dispatch({ changes: { from: ln.from, to: a, insert: T_.ind } }); const d = a - ln.from - T_.ind.length; C.snippet(s)(v, c, a - d, z - d); } }), end = clean(state.doc.toString()).match(new RegExp(`\\b(END_)?${T_.w}\\b`, 'gi')) || [], miss = end.filter(x => !/^END_/i.test(x)).length > end.filter(x => /^END_/i.test(x)).length;
        if (T_.w === 'IF' && !T_.other) { out('ELSIF ... THEN', 'ELSIF ${condition} THEN\n\t${}', 90); out('ELSE ', 'ELSE\n\t${}', 80); out('ELSIF ... ELSE', 'ELSIF ${condition} THEN\n\t${}\nELSE\n\t${}', 70); } else if (T_.w === 'CASE' && !T_.other) out('ELSE ', 'ELSE\n\t${}', 60); if (miss) out('END_' + T_.w + (T_.w === 'REPEAT' ? ' ' : ';'), T_.w === 'REPEAT' ? 'UNTIL ${condition}\nEND_REPEAT' : 'END_' + T_.w, 50); }
    }
    const st = new Set(SNIP.map(x => x[0])); const dup = /^\s*$/.test(before) ? new Set(o.filter(x => x.type === 'keyword').map(x => x.label.trim().replace(/;$| \.\.\. THEN$/, ''))) : new Set(); for (const x of KWI) if (!dup.has(x) && !(st.has(x) && /^\s*$/.test(before))) o.push({ label: x, type: 'keyword' });
    for (const n in FNS) o.push({ label: n, type: 'function', detail: `(${FNS[n][0]})`, info: FNS[n][t() ? 2 : 1], apply: C.snippet(`${n}(${FNS[n][0].split(', ').map(x => `\${${x}}`).join(', ')})`) }); for (const n of CONV) o.push({ label: n, type: 'function', boost: -5, apply: C.snippet(`${n}(\${})`) });
    return { from: w.from, options: o, validFor: /^\w*$/ };
  }
  /* bstart -> bStart, if -> IF */
  function fixCase(view, pos) {
    const s = view.state, line = s.doc.lineAt(pos), m = line.text.slice(0, pos - line.from).match(/([A-Za-z_]\w*)$/); if (!m) return; const w = m[1], a = pos - w.length, up = w.toUpperCase(), pre = line.text.slice(0, a - line.from); if (/#$/.test(pre) || inComment(s.sliceDoc(0, a))) return; let r = null;
    if (/\.$/.test(pre)) { if (/\.\.$/.test(pre)) return; const c = chain(db(), scope(db(), unit()), s.sliceDoc(0, a - 1)); if (c) { const q = members(db(), c.t, c.self); r = [...q.v, ...q.m].find(x => x.n.toUpperCase() === up)?.n; } }
    else { const first = /^\s*$/.test(pre); if (!(D && first && !/^(VAR|END_|TYPE|STRUCT)/.test(up))) { if (!D) r = scope(db(), unit()).v.find(x => x.n.toUpperCase() === up)?.n; if (!r && (ALL.has(up) || FBS[up] || (!D && (FNS[up] || /^([A-Z]+_)?TO_[A-Z]+$/.test(up) && CONV.includes(up))))) r = up; if (!r) r = typeOf(db(), w)?.n; } }
    if (r && r !== w) view.dispatch({ changes: { from: a, to: pos, insert: r }, userEvent: 'input.fix' });
  }
  const END = { IF: 'END_IF', CASE: 'END_CASE', FOR: 'END_FOR', WHILE: 'END_WHILE', REPEAT: 'UNTIL \nEND_REPEAT', VAR: 'END_VAR', STRUCT: 'END_STRUCT', UNION: 'END_UNION', __TRY: '__CATCH\n__ENDTRY' };
  function enter(view) {
    if (!view.state.selection.main.empty) return false; const pos0 = view.state.selection.main.head; if (inComment(view.state.sliceDoc(0, pos0)) > 1) return false; fixCase(view, pos0);
    const s = view.state, pos = s.selection.main.head, line = s.doc.lineAt(pos), l = bare(line.text.slice(0, pos - line.from)), ind = line.text.match(/^\s*/)[0], rest = line.text.slice(pos - line.from);
    if (OPEN.test(l) && !rest.trim()) {
      const w = (l.match(/^__[A-Z]+|^[A-Z]+/) || [''])[0], e = END[w], c = clean(s.doc.toString()).replace(/'[^'\n]*'/g, "''"), n = x => (c.match(new RegExp(`\\b${x}\\b`, 'g')) || []).length, close = w === 'REPEAT' ? 'END_REPEAT' : w === '__TRY' ? '__ENDTRY' : e, op = w === 'VAR' ? (c.match(/\bVAR(_\w+)?\b/g) || []).length : n(w), miss = e && op > n(close);
      const ins = '\n' + ind + '    ' + (miss ? '\n' + ind + e.replace('\n', '\n' + ind) : ''); view.dispatch({ changes: { from: pos, to: line.to, insert: ins }, selection: { anchor: pos + 1 + ind.length + 4 }, scrollIntoView: true, userEvent: 'input' }); return true;
    }
    const a = s.sliceDoc(pos - 1, pos), b = s.sliceDoc(pos, pos + 1); if (a === '(' && b === ')') { view.dispatch({ changes: { from: pos, insert: '\n' + ind + '    ' + '\n' + ind }, selection: { anchor: pos + 1 + ind.length + 4 }, userEvent: 'input' }); return true; }
    const more = /^(ELSE|ELSIF\b.*\bTHEN)$/.test(l) || (LABEL.test(l) && /:$/.test(l) && !D) ? '    ' : ''; view.dispatch({ changes: { from: pos, insert: '\n' + ind + more }, selection: { anchor: pos + 1 + ind.length + more.length }, scrollIntoView: true, userEvent: 'input' }); return true;
  }
  const hover = C.hoverTooltip((view, pos) => {
    const line = view.state.doc.lineAt(pos), k = pos - line.from; let a = k, b = k; while (a > 0 && /\w/.test(line.text[a - 1])) a--; while (b < line.text.length && /\w/.test(line.text[b])) b++; if (a === b || inComment(view.state.sliceDoc(0, line.from + a))) return null; const w = line.text.slice(a, b), l = w.toLowerCase(), B = db(), sc = scope(B, unit()); let txt = '';
    if (line.text[a - 1] === '.') { const c = chain(B, sc, view.state.sliceDoc(0, line.from + a - 1)); if (c) { const m = members(B, c.t, c.self), v = m.v.find(x => x.n.toLowerCase() === l), f = m.m.find(x => x.n.toLowerCase() === l); txt = v ? `${v.n} : ${v.t}` : f ? `${f.n}(${f.v.filter(x => x.s === 'input').map(x => x.n + ' : ' + x.t).join('; ')})${f.r ? ' : ' + f.r : ''}` : ''; } }
    else { const v = sc.v.find(x => x.n.toLowerCase() === l), T = v ? typeOf(B, v.t) : typeOf(B, w); if (v) txt = `${v.n} : ${v.t}` + (T?.kind === 'fb' ? '\n\n' + callText(T) : ''); else if (T) txt = T.kind === 'fb' ? callText(T) : `${T.n}\n${T.v.map(x => x.n).join(', ')}`; else if (FNS[w]) txt = `${w}(${FNS[w][0]})\n${FNS[w][t() ? 2 : 1]}`; }
    if (!txt) return null; return { pos: line.from + a, end: line.from + b, create() { const dom = document.createElement('div'); dom.className = 'cm-help'; dom.textContent = txt; return { dom }; } };
  });
  const input = C.EditorView.inputHandler.of((view, from, to, text) => {
    if (from === to && text === '*' && view.state.sliceDoc(from - 1, from + 1) === '()') { view.dispatch({ changes: { from, insert: '*  *' }, selection: { anchor: from + 2 }, userEvent: 'input.type' }); return true; }
    if (from === to && text.length === 1 && /[\s;,()[\]:=<>+*/.^-]/.test(text)) fixCase(view, from);
    /* The start value came by itself, but := is typed anyway: then the typed one takes its place. */
    if (D && from === to && text === ':') { const l = view.state.doc.lineAt(from), m = l.text.slice(0, from - l.from).match(/^(\s*[A-Za-z_][\w, ]*:\s*[^:;]*?\S)\s*:=[^;]*;\s*$/); if (m && !l.text.slice(from - l.from).trim()) { naming = -1; view.dispatch({ changes: { from: l.from + m[1].length, to: from, insert: ' :' }, selection: { anchor: l.from + m[1].length + 2 }, userEvent: 'input.type' }); return true; } }
    if (from === to && text === ';') { naming = -1; return semicolon(view, from); } return false;
  });
  const chord = k => ({ key: k, run: v => C.toggleComment(v) });
  /* zoom and line wrap, for this window only */
  const setLive = C.StateEffect.define(), liveF = C.StateField.define({ create: () => C.Decoration.none, update(v, tr) { for (const e of tr.effects) if (e.is(setLive)) return e.value; return tr.docChanged ? C.Decoration.none : v; }, provide: f => C.EditorView.decorations.from(f) });
  /* breakpoints and the line where the program stands */
  const setBp = C.StateEffect.define(), bpF = C.StateField.define({ create: () => C.RangeSet.empty, update(v, tr) { if (tr.docChanged && v.size) { const at = new Set(); v.map(tr.changes).between(0, tr.newDoc.length, p => { at.add(tr.newDoc.lineAt(p).from); }); v = dots(at); } for (const e of tr.effects) if (e.is(setBp)) { const at = new Set(); v.between(0, tr.newDoc.length, p => { at.add(p); }); if (at.has(e.value)) at.delete(e.value); else at.add(e.value); v = dots(at); } return v; } });
  class Dot extends C.GutterMarker { toDOM() { const e = document.createElement('span'); e.className = 'bpdot'; return e; } } const dot = new Dot(), dots = at => C.RangeSet.of([...at].sort((a, b) => a - b).map(p => dot.range(p)));
  const setStop = C.StateEffect.define(), stopF = C.StateField.define({ create: () => C.Decoration.none, update(v, tr) { for (const e of tr.effects) if (e.is(setStop)) return e.value; return tr.docChanged ? C.Decoration.none : v; }, provide: f => C.EditorView.decorations.from(f) });
  const breakAt = (v, pos) => { v.dispatch({ effects: setBp.of(v.state.doc.lineAt(pos).from) }); host.breaks(); return true; }, onLine = { click: (v, b) => breakAt(v, b.from) };
  const bps = (st = view.state) => { const o = []; st.field(bpF, false)?.between(0, st.doc.length, p => { o.push(st.doc.lineAt(p).number); }); return o; };
  let boxes = new Set(); const paintBox = b => { const s = b.w.read(); if (s !== b.s) { b.s = s; b.el.textContent = s; b.el.className = 'lv' + (s === 'TRUE' ? ' b t' : s === 'FALSE' ? ' b' : ''); } };
  class Box extends C.WidgetType { constructor(path, read) { super(); this.path = path; this.read = read; } eq(o) { return o.read === this.read; } toDOM() { const el = document.createElement('span'); el.className = 'lv'; el.setAttribute('aria-hidden', 'true'); const b = { el, w: this, s: null }; el._b = b; boxes.add(b); paintBox(b); return el; } destroy(el) { boxes.delete(el._b); } ignoreEvent() { return false; } }
  /* read(path) gives a function that returns the present value, or null */
  function live(read) {
    if (!read) { if (view.state.field(liveF).size) view.dispatch({ effects: setLive.of(C.Decoration.none) }); return; } const made = {}, d = []; for (const { to, path } of names(view.state.doc.toString())) { const k = path.toLowerCase(); if (!(k in made)) made[k] = read(path); if (made[k]) d.push(C.Decoration.widget({ widget: new Box(k, made[k]), side: 1 }).range(to)); }
    view.dispatch({ effects: setLive.of(C.Decoration.set(d)) });
  }
  const wrapC = new C.Compartment(); let wrap = host.saved(part, 'wrap') === '1', zoom = Math.max(.6, Math.min(3, +host.saved(part, 'zoom') || 1));
  /* Text, line numbers and scroll position change together, before the next picture is drawn. */
  let rest = 0; const now = () => { window.cmMargin = 40; clearTimeout(rest); rest = setTimeout(() => { window.cmMargin = 0; view.requestMeasure(); }, 180); view.viewState.mustMeasureContent = true; view.measure(); };
  function hold(x, y) {   // remembers which place of the code is under the fingers or the mouse
    const s = view.scrollDOM, r = s.getBoundingClientRect(); x = Math.max(r.left, Math.min(r.right, x ?? r.left)); y = Math.max(r.top, Math.min(r.bottom, y ?? r.top)); const h = y - view.documentTop, b = view.lineBlockAtHeight(h);
    return { x, y, pos: b.from, part: (h - b.top) / b.height, left: s.scrollLeft < 2, col: (s.scrollLeft + x - r.left) / zoom };
  }
  let keep = 0; const store = () => { clearTimeout(keep); keep = setTimeout(() => host.save(part, 'zoom', zoom === 1 ? null : zoom.toFixed(3)), 250); };
  function setZoom(z, at = hold(), x = at.x, y = at.y) {
    z = Math.max(.6, Math.min(3, z)); const s = view.scrollDOM, r = s.getBoundingClientRect(); if (z !== zoom) { zoom = z; parent.style.setProperty('--z', z); now(); host.look(part, zoom, wrap); store(); }
    const b = view.lineBlockAt(Math.min(at.pos, view.state.doc.length)), t = Math.max(0, b.top + 8 + at.part * b.height - (y - r.top)), l = at.left ? 0 : Math.max(0, at.col * z - (x - r.left)); if (Math.abs(s.scrollTop - t) > .5 || Math.abs(s.scrollLeft - l) > .5) { s.scrollTop = t; s.scrollLeft = l; view.measure(); }
  }
  function setWrap(w) { wrap = w; view.dispatch({ effects: wrapC.reconfigure(w ? C.EditorView.lineWrapping : []) }); host.save(part, 'wrap', w ? '1' : null); host.look(part, zoom, wrap); }
  parent.style.setProperty('--z', zoom);
  const ext = [
    liveF, wrapC.of(wrap ? C.EditorView.lineWrapping : []),
    C.EditorView.contentAttributes.of({ 'aria-label': D ? 'Declaration' : 'Implementation', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }), C.Prec.highest(input),
    C.Prec.highest(C.keymap.of([{ key: 'Enter', run: v => { const p = v.state.selection.main.head, l = v.state.doc.lineAt(p).text.slice(0, p - v.state.doc.lineAt(p).from), w = (l.match(/\w+$/) || [''])[0].toUpperCase(); return ALL.has(w) && naming !== p && !([...SNIP, ...SNIPD].some(x => x[0] === w) && l.trim().toUpperCase() === w) && enter(v); } }, { key: 'Mod-Enter', run: () => { host.run(); return true; } }, { key: 'Tab', run: v => C.acceptCompletion(v) || C.nextSnippetField(v) || (v.state.selection.main.empty ? (v.dispatch(v.state.replaceSelection('    ')), true) : C.indentMore(v)) }, { key: 'Shift-Tab', run: v => C.prevSnippetField(v) || C.indentLess(v) }, { key: 'Mod-=', run: () => (setZoom(zoom * 1.1), true) }, { key: 'Mod-+', run: () => (setZoom(zoom * 1.1), true) }, { key: 'Mod--', run: () => (setZoom(zoom / 1.1), true) }, { key: 'Mod-0', run: () => (setZoom(1), true) }, { key: 'Alt-z', run: () => (setWrap(!wrap), true) }, { key: 'Shift-Alt-f', run: () => { host.format(); return true; } }, chord('Mod-k Mod-c'), chord('Mod-k Mod-u'), chord('Mod-/')])),
    C.Prec.high(C.keymap.of([...C.closeBracketsKeymap, ...C.completionKeymap])), C.keymap.of([{ key: 'Enter', run: enter }, ...C.searchKeymap, ...C.historyKeymap, ...C.defaultKeymap]),
    ...(D ? [C.lineNumbers()] : [bpF, stopF, C.gutter({ class: 'cm-bp', markers: v => v.state.field(bpF), initialSpacer: () => dot, domEventHandlers: onLine }), C.lineNumbers({ domEventHandlers: onLine }), C.keymap.of([{ key: 'F9', run: v => breakAt(v, v.state.selection.main.head) }])]), C.history(), C.drawSelection(), C.highlightActiveLine(), C.highlightActiveLineGutter(), C.bracketMatching(), C.closeBrackets(), C.highlightSelectionMatches(), C.search({ top: true }), C.EditorState.tabSize.of(4), C.indentUnit.of('    '), C.indentOnInput(),
    lang, C.indentService.of((cx, pos) => { const n = cx.state.doc.lineAt(pos).number; const d = indents(cx.state.sliceDoc(0, cx.state.doc.lineAt(pos).to))[n - 1]; return d < 0 ? null : d * 4; }), C.syntaxHighlighting(style), C.autocompletion({ override: [complete], maxRenderedOptions: 60, icons: true, activateOnTypingDelay: 0, updateSyncTime: 0, interactionDelay: 0 }), hover,
    C.EditorState.changeFilter.of(tr => { if (!tr.docChanged || !host.locked()) return true; host.deny(); return false; }),   /* logged in: the code can only be read */
    C.EditorView.updateListener.of(e => { if (D && e.docChanged && e.transactions.some(x => x.isUserEvent('input.complete'))) { const p = e.state.selection.main.head, l = e.state.doc.lineAt(p); if (e.view.hasFocus && !/[\s;]$/.test(l.text.slice(0, p - l.from))) setTimeout(() => { const v = e.view; if (v.state.selection.main.head !== p || !v.hasFocus || !semicolon(v, p)) return; naming = v.state.selection.main.head; C.startCompletion(v); }); } if (e.docChanged) hist(); if (e.docChanged && !quiet) host.changed(part, e.state.doc.toString()); if (e.focusChanged) host.focus(part, e.view.hasFocus); })
  ];
  const hist = () => host.history(part, C.undoDepth(view.state) > 0, C.redoDepth(view.state) > 0);
  let quiet = false; const make = text => C.EditorState.create({ doc: text, extensions: ext }); const view = new C.EditorView({ state: make(''), parent });
  return {
    bps, stop(line, soft) { const f = view.state.field(stopF); if (!line) { if (f.size) view.dispatch({ effects: setStop.of(C.Decoration.none) }); return; } const l = view.state.doc.line(Math.min(line, view.state.doc.lines)); view.dispatch({ effects: [setStop.of(C.Decoration.set([C.Decoration.line({ class: soft ? 'cm-stop soft' : 'cm-stop' }).range(l.from)])), C.EditorView.scrollIntoView(l.from, { y: 'nearest', yMargin: 40 })] }); },
    live, tick() { for (const b of boxes) if (b.el.isConnected) paintBox(b); }, picking: () => C.completionStatus(view.state) != null, view, state: () => view.state, show(st) { quiet = true; view.setState(typeof st === 'string' ? make(st) : st); quiet = false; view.dispatch({ effects: wrapC.reconfigure(wrap ? C.EditorView.lineWrapping : []) }); hist(); }, zoom1() { setZoom(1); }, hold, setZoom, zoom: () => zoom, wrap() { setWrap(!wrap); }, look() { host.look(part, zoom, wrap); }, undo() { C.undo(view); }, redo() { C.redo(view); }, set(text) { const o = view.state.doc.toString(); if (o === text) return; let a = 0, z = 0; const n = Math.min(o.length, text.length); while (a < n && o[a] === text[a]) a++; while (z < n - a && o[o.length - 1 - z] === text[text.length - 1 - z]) z++; view.dispatch({ changes: { from: a, to: o.length - z, insert: text.slice(a, text.length - z) } }); },
    error(line, msg, fix) { const D_ = view.state.doc; if (!line) return view.dispatch(C.setDiagnostics(view.state, [])); const l = D_.line(Math.min(line, D_.lines)), a = l.from + l.text.match(/^\s*/)[0].length; view.dispatch(C.setDiagnostics(view.state, [{ from: Math.min(a, l.to), to: l.to, severity: 'error', message: msg, actions: fix ? [{ name: fix.label, apply: () => fix.apply() }] : [] }])); },
    go(line) { const l = view.state.doc.line(Math.min(line, view.state.doc.lines)); view.dispatch({ effects: C.EditorView.scrollIntoView(l.from, { y: 'center' }) }); },
    insert(s) { if (s === '\t') { if (!C.acceptCompletion(view) && !C.nextSnippetField(view)) view.dispatch(view.state.replaceSelection('    ')); } else if (s === 'undo') C.undo(view); else if (s === '?') C.startCompletion(view); else { const r = view.state.selection.main; if (/^\W/.test(s)) fixCase(view, r.from); if (s === ';' && r.empty) { naming = -1; if (semicolon(view, view.state.selection.main.head)) return view.focus(); } const q = view.state.selection.main, close = { '(': ')', '[': ']', "'": "'" }[s]; if (view.state.sliceDoc(q.to, q.to + 1) === s && /[)\]']/.test(s)) view.dispatch({ selection: { anchor: q.to + 1 } }); else view.dispatch({ changes: { from: q.from, to: q.to, insert: s + (close || '') }, selection: { anchor: q.from + s.length }, userEvent: 'input.type' }); if (s === '.') C.startCompletion(view); } view.focus(); }
  };
}
const WORDS = new Set((KWD + ' IF THEN ELSIF ELSE END_IF CASE END_CASE FOR TO BY DO END_FOR WHILE END_WHILE REPEAT UNTIL END_REPEAT EXIT CONTINUE RETURN AND OR XOR NOT MOD TRUE FALSE THIS SUPER BOOL BYTE WORD DWORD LWORD SINT USINT INT UINT DINT UDINT LINT ULINT REAL LREAL STRING WSTRING TIME LTIME DATE TOD DT').toLowerCase().split(/\s+/)), word = n => WORDS.has(n.toLowerCase());
/* The PROGRAM that the task calls: MAIN, otherwise the last one that no other program calls. The engine decides in the same way. */
function mainOf(U) { const L = U.filter(u => u.kind === 'PROGRAM'); return L.find(u => /^main$/i.test(nameOf(u.decl))) || [...L].reverse().find(u => { const re = new RegExp(`\\b${nameOf(u.decl).replace(/\W/g, '')}\\s*[(.]`, 'i'); return !U.some(x => x !== u && (x.impl || []).some(t => t && re.test(clean(t)))); }) || L[0]; }
return { mainOf, word, gvlNames, split, join, locate, near, nameOf, format, declare, guess, load, pane, scan, clean, varsOf, styles, firstValue, rename, apply, bare, MARK };
})();
