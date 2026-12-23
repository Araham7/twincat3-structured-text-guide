# 16. Timers, counters, edge detection

**🌐 Language:** [English](../english-docs/16-timers-counters-edge-detection.md) | **Hinglish** · Part 3: PLC Programming

Ye sab `Tc2_Standard` library me hain, jo standard PLC project me pehle se hoti hai.

## Timers

| FB | Kaam |
|---|---|
| `TON` | On-delay: IN TRUE rehne ke PT time baad Q TRUE |
| `TOF` | Off-delay: IN FALSE hone ke PT time baad Q FALSE |
| `TP` | Pulse: IN ke rising edge par PT time tak Q TRUE |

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
fbOnDelay(IN := bButton, PT := T#3S);       // 3 s dabaye rakho
bHeater  := fbOnDelay.Q;
tElapsed := fbOnDelay.ET;                   // kitna time ho gaya

fbOffDelay(IN := bHeater, PT := T#30S);     // heater band hone ke 30 s baad fan band
bFan := fbOffDelay.Q;

fbPulse(IN := bButton, PT := T#200MS);      // 200 ms beep
bBuzzer := fbPulse.Q;
```

`TON` me `IN` FALSE hote hi timer reset ho jata hai.

## Edge detection

Button 200 ms daba raha aur cycle 10 ms hai, to code 20 baar chalega. Ek hi baar chalana ho to edge chahiye:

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
IF fbRise.Q THEN                    // FALSE -> TRUE, sirf ek cycle ke liye
    nCount := nCount + 1;
END_IF

fbFall(CLK := bInput);
IF fbFall.Q THEN                    // TRUE -> FALSE
    nDone := nDone + 1;
END_IF
```

Andar se `R_TRIG` bas itna hai: `Q := CLK AND NOT bOld; bOld := CLK;`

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
bBoxFull := fbCount.Q;              // CV >= PV hone par TRUE
nParts   := fbCount.CV;
```

`CTU` ke andar edge detection pehle se hai. `CTD` neeche ginta hai aur `CTUD` dono taraf.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/16-timers-counters-edge-detection/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 15. Variable scopes: VAR ke saare types](15-variable-scopes.md) | [Saare chapters](README.md) | [17. I/O mapping →](17-io-mapping.md)
