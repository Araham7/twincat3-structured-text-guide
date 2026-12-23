# 14. PROGRAM, FUNCTION, FUNCTION_BLOCK

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/14-program-function-function-block.md) · Part 3: PLC Programming

```mermaid
flowchart TD
    T[Task, 10 ms] --> P[PROGRAM MAIN]
    P --> F[FUNCTION<br/>no memory, returns a value]
    P --> FB1[FB instance 1<br/>its own memory]
    P --> FB2[FB instance 2<br/>its own separate memory]
```

| | FUNCTION | FUNCTION_BLOCK | PROGRAM |
|---|---|---|---|
| How many copies | No instances | As many as you want | Only one |
| Do variables keep their values? | **No** | **Yes** | **Yes** |
| Return value | Yes | No (it has outputs) | No |
| C equivalent | Normal function | Struct + function | `main` with static variables |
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
    F_Scale := fOutMin;             // avoid division by zero
    RETURN;
END_IF

F_Scale := (fIn - fInMin) * (fOutMax - fOutMin) / (fInMax - fInMin) + fOutMin;
```

The return value is **assigned to the function's name**. `RETURN` only exits; it does not take a value.

```iecst
fPressure := F_Scale(
    fIn     := 16384.0,
    fInMin  := 0.0,
    fInMax  := 32767.0,
    fOutMin := 0.0,
    fOutMax := 10.0);
```

Passing parameters by name (`fIn := ...`) is best practice, because you cannot get the order wrong.

## FUNCTION_BLOCK

In C you would write something like this:

```c
typedef struct { bool run; uint32_t hours; } Motor;
void Motor_Update(Motor *m, bool start, bool stop) { ... }
```

In an FB, the data and the code live together:

```iecst
FUNCTION_BLOCK FB_Motor
VAR_INPUT
    bStart    : BOOL;
    bStopNC   : BOOL;               // NC button: TRUE = not pressed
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

// Stop always comes last, so that it has the highest priority
IF NOT bStopNC OR bError THEN
    bRun := FALSE;
END_IF
```

Using it:

```iecst
PROGRAM P_Motors
VAR
    fbPump     : FB_Motor;          // instance 1
    fbFan      : FB_Motor;          // instance 2, separate memory
    bPumpStart : BOOL;
    bPumpStop  : BOOL := TRUE;
    bPumpOut   : BOOL;
END_VAR
// ---------- Implementation ----------
fbPump(bStart := bPumpStart, bStopNC := bPumpStop, bRun => bPumpOut);
fbFan(bStart := fbPump.bRun, bStopNC := TRUE);
```

- `:=` passes an input, `=>` reads an output.
- You can also read an output later with `fbPump.bRun`.
- **The FB must be called every cycle.** If you put the call inside an `IF`, its internal timers and edge detection stop updating as soon as the condition is false.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/14-program-function-function-block/~quiz). You see at once whether an answer is right, and why.

---

[← 13. Strings](13-strings.md) | [All chapters](README.md) | [15. Variable scopes: all the VAR types →](15-variable-scopes.md)
