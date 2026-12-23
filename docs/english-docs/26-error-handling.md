# 26. Error handling

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/26-error-handling.md) · Part 4: Advanced

## Things that crash a PLC

| Mistake | Protection |
|---|---|
| Division by zero | Check before dividing |
| Null pointer | `IF p <> 0 AND_THEN ...` |
| Array out of bounds | `CheckBounds` + limit check |
| Infinite loop | Use FOR; add a maximum count to WHILE |

A crash means the PLC program stops. On a running machine, that is serious.

## Standard error pattern

Beckhoff's FBs follow a pattern like `bBusy`, `bError`, `nErrId`. Use the same pattern in your own FBs:

```iecst
FUNCTION_BLOCK FB_Cylinder
VAR_INPUT
    bExtend     : BOOL;
    bSensorOut  : BOOL;
    bReset      : BOOL;
    tTimeout    : TIME := T#3S;
END_VAR
VAR_OUTPUT
    bValve : BOOL;
    bDone  : BOOL;
    bBusy  : BOOL;
    bError : BOOL;
    nErrId : UDINT;
END_VAR
VAR
    fbTimeout : TON;
END_VAR
VAR CONSTANT
    cErrTimeout : UDINT := 16#8001;
END_VAR
// ---------- Implementation ----------
bValve := bExtend AND NOT bError;
bDone  := bValve AND bSensorOut;
bBusy  := bValve AND NOT bSensorOut;

fbTimeout(IN := bBusy, PT := tTimeout);
IF fbTimeout.Q THEN
    bError := TRUE;
    nErrId := cErrTimeout;
END_IF

IF bReset AND NOT bExtend THEN
    bError := FALSE;
    nErrId := 0;
END_IF
```

## Try-catch

```iecst
PROGRAM P_TryCatch
VAR
    exc     : __SYSTEM.ExceptionCode;
    nA      : INT := 10;
    nB      : INT := 0;
    nResult : INT;
    nErrors : UDINT;
END_VAR
// ---------- Implementation ----------
__TRY
    nResult := nA / nB;
__CATCH(exc)
    nErrors := nErrors + 1;
    nResult := 0;
__FINALLY
    ;                               // always runs
__ENDTRY
```

Check your version: this is available from **Build 4024** on 32-bit runtimes and from **Build 4026** on 64-bit runtimes. Do not use it instead of writing checks; treat it as the last safety net.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/26-error-handling/~quiz). You see at once whether an answer is right, and why.

---

[← 25. Multi-tasking](25-multi-tasking.md) | [All chapters](README.md) | [27. Motion control basics →](27-motion-control.md)
