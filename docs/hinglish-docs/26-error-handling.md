# 26. Error handling

**🌐 Language:** [English](../english-docs/26-error-handling.md) | **Hinglish** · Part 4: Advanced

## PLC ko crash karne wali cheezein

| Galti | Bachav |
|---|---|
| Zero se divide | Divide se pehle check |
| Null pointer | `IF p <> 0 AND_THEN ...` |
| Array out of bounds | `CheckBounds` + limit check |
| Infinite loop | FOR use karo, WHILE me max count |

Crash matlab PLC program ruk jana. Chalti machine par ye serious hai.

## Standard error pattern

Beckhoff ke FBs `bBusy`, `bError`, `nErrId` jaisa pattern follow karte hain. Apne FBs me bhi yahi rakho:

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
    ;                               // hamesha chalega
__ENDTRY
```

Version dhyan se: 32-bit runtime ke liye **Build 4024** se, 64-bit runtime ke liye **Build 4026** se available hai. Ise check likhne ka replacement mat banao, last safety net samjho.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/26-error-handling/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 25. Multi-tasking](25-multi-tasking.md) | [Saare chapters](README.md) | [27. Motion control basics →](27-motion-control.md)
