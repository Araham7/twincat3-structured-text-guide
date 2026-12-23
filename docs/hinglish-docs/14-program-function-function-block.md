# 14. PROGRAM, FUNCTION, FUNCTION_BLOCK

**🌐 Language:** [English](../english-docs/14-program-function-function-block.md) | **Hinglish** · Part 3: PLC Programming

```mermaid
flowchart TD
    T[Task, 10 ms] --> P[PROGRAM MAIN]
    P --> F[FUNCTION<br/>memory nahi, return value deta hai]
    P --> FB1[FB instance 1<br/>apni memory]
    P --> FB2[FB instance 2<br/>apni alag memory]
```

| | FUNCTION | FUNCTION_BLOCK | PROGRAM |
|---|---|---|---|
| Kitni copies | Instance nahi | Jitne chaho | Ek hi |
| Variables yaad rehte hain? | **Nahi** | **Haan** | **Haan** |
| Return value | Haan | Nahi (outputs hote hain) | Nahi |
| C me kaisa | Normal function | Struct + function | `main` with static variables |
| Example | Scaling, math | Motor, timer, valve | MAIN |

## FUNCTION

```iecst
FUNCTION F_Scale : LREAL
VAR_INPUT
    fIn     : LREAL;
    fInMin  : LREAL;
    fInMax  : LREAL;
    fOutMin : LREAL;
    fOutMax : LREAL;
END_VAR
// ---------- Implementation ----------
IF fInMax = fInMin THEN
    F_Scale := fOutMin;             // divide by zero se bachao
    RETURN;
END_IF

F_Scale := (fIn - fInMin) * (fOutMax - fOutMin) / (fInMax - fInMin) + fOutMin;
```

Return value **function ke naam me assign** hoti hai. `RETURN` sirf bahar nikalta hai, value nahi leta.

```iecst
fPressure := F_Scale(
    fIn     := 16384.0,
    fInMin  := 0.0,
    fInMax  := 32767.0,
    fOutMin := 0.0,
    fOutMax := 10.0);
```

Naam ke saath parameters dena (`fIn := ...`) best practice hai, order galat hone ka dar khatam.

## FUNCTION_BLOCK

C me tum aisa karte the:

```c
typedef struct { bool run; uint32_t hours; } Motor;
void Motor_Update(Motor *m, bool start, bool stop) { ... }
```

FB me data aur code ek saath hota hai:

```iecst
FUNCTION_BLOCK FB_Motor
VAR_INPUT
    bStart    : BOOL;
    bStopNC   : BOOL;               // NC button: TRUE = daba nahi hai
    bOverload : BOOL;
    bReset    : BOOL;
END_VAR
VAR_OUTPUT
    bRun        : BOOL;
    bError      : BOOL;
    nStartCount : UDINT;
END_VAR
VAR
    fbStartEdge : R_TRIG;
    fbResetEdge : R_TRIG;
END_VAR
// ---------- Implementation ----------
fbStartEdge(CLK := bStart);
fbResetEdge(CLK := bReset);

// Fault latch
IF bOverload THEN
    bError := TRUE;
ELSIF fbResetEdge.Q THEN
    bError := FALSE;
END_IF

// Start
IF fbStartEdge.Q AND bStopNC AND NOT bError AND NOT bRun THEN
    bRun        := TRUE;
    nStartCount := nStartCount + 1;
END_IF

// Stop hamesha last me, taaki stop ki priority sabse upar ho
IF NOT bStopNC OR bError THEN
    bRun := FALSE;
END_IF
```

Use karna:

```iecst
PROGRAM P_Motors
VAR
    fbPump     : FB_Motor;          // instance 1
    fbFan      : FB_Motor;          // instance 2, alag memory
    bPumpStart : BOOL;
    bPumpStop  : BOOL := TRUE;
    bPumpOut   : BOOL;
END_VAR
// ---------- Implementation ----------
fbPump(bStart := bPumpStart, bStopNC := bPumpStop, bRun => bPumpOut);
fbFan(bStart := fbPump.bRun, bStopNC := TRUE);
```

- `:=` input dene ke liye, `=>` output lene ke liye.
- Output ko baad me `fbPump.bRun` se bhi padh sakte ho.
- **FB ko har cycle call karna zaroori hai.** `IF` ke andar daaloge to condition false hote hi andar ke timers aur edges update hona band.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/14-program-function-function-block/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 13. Strings](13-strings.md) | [Saare chapters](README.md) | [15. Variable scopes: VAR ke saare types →](15-variable-scopes.md)
