# 16. Timers, counters, edge detection

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/16-timers-counters-edge-detection.md) · Part 3: PLC Programming

These are all in the `Tc2_Standard` library, which a standard PLC project already includes.

## Timers

| FB | What it does |
|---|---|
| `TON` | On-delay: Q becomes TRUE after IN has been TRUE for PT |
| `TOF` | Off-delay: Q becomes FALSE after IN has been FALSE for PT |
| `TP` | Pulse: Q is TRUE for PT after a rising edge on IN |

```iecst
PROGRAM P_Timers
VAR
    fbOnDelay  : TON;
    fbOffDelay : TOF;
    fbPulse    : TP;
    bButton    : BOOL;
    bHeater    : BOOL;
    bFan       : BOOL;
    bBuzzer    : BOOL;
    tElapsed   : TIME;
END_VAR
// ---------- Implementation ----------
fbOnDelay(IN := bButton, PT := T#3S);       // hold it for 3 s
bHeater  := fbOnDelay.Q;
tElapsed := fbOnDelay.ET;                   // time elapsed so far

fbOffDelay(IN := bHeater, PT := T#30S);     // fan turns off 30 s after the heater
bFan := fbOffDelay.Q;

fbPulse(IN := bButton, PT := T#200MS);      // 200 ms beep
bBuzzer := fbPulse.Q;
```

A `TON` resets as soon as `IN` becomes FALSE.

## Edge detection

If a button is held for 200 ms and the cycle is 10 ms, the code runs 20 times. To run it only once, you need an edge:

```iecst
PROGRAM P_Edges
VAR
    fbRise : R_TRIG;
    fbFall : F_TRIG;
    bInput : BOOL;
    nCount : UDINT;
    nDone  : UDINT;
END_VAR
// ---------- Implementation ----------
fbRise(CLK := bInput);
IF fbRise.Q THEN                    // FALSE -> TRUE, for one cycle only
    nCount := nCount + 1;
END_IF

fbFall(CLK := bInput);
IF fbFall.Q THEN                    // TRUE -> FALSE
    nDone := nDone + 1;
END_IF
```

Internally, `R_TRIG` is just this: `Q := CLK AND NOT bOld; bOld := CLK;`

## Counters

```iecst
PROGRAM P_Counters
VAR
    fbCount   : CTU;
    bSensor   : BOOL;
    bReset    : BOOL;
    bBoxFull  : BOOL;
    nParts    : WORD;
END_VAR
// ---------- Implementation ----------
fbCount(CU := bSensor, RESET := bReset, PV := 12);
bBoxFull := fbCount.Q;              // TRUE when CV >= PV
nParts   := fbCount.CV;
```

`CTU` already has edge detection built in. `CTD` counts down and `CTUD` counts both ways.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/16-timers-counters-edge-detection/~quiz). You see at once whether an answer is right, and why.

---

[← 15. Variable scopes: all the VAR types](15-variable-scopes.md) | [All chapters](README.md) | [17. I/O mapping →](17-io-mapping.md)
