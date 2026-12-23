# 27. Motion control basics

**🌐 Language:** [English](../english-docs/27-motion-control.md) | **Hinglish** · Part 4: Advanced

Library `Tc2_MC2` add karo. Ye PLCopen standard par bani hai.

> **Pehle simulation axis par chalao.** MOTION me NC Task banao, Axis add karo aur use kisi drive se link mat karo. Real motor par jane se pehle limits, E-stop aur safe area pakka karo.

```mermaid
flowchart TD
    A[ST code, Tc2_MC2 blocks] --> B[AXIS_REF]
    B --> C[NC axis<br/>trajectory calculate karta hai]
    C --> D[EtherCAT]
    D --> E[Servo drive]
    E --> F[Motor + encoder]
    F --> C
```

```iecst
PROGRAM P_Motion
VAR
    Axis      : AXIS_REF;           // NC axis se link karo
    fbPower   : MC_Power;
    fbMove    : MC_MoveAbsolute;
    fbReset   : MC_Reset;
    bEnable   : BOOL;
    bReset    : BOOL;
    bCycle    : BOOL;
    nStep     : UINT;
    fTarget   : LREAL;
END_VAR
// ---------- Implementation ----------
Axis.ReadStatus();                  // har cycle, sabse pehle

fbPower(
    Axis            := Axis,
    Enable          := bEnable,
    Enable_Positive := bEnable,
    Enable_Negative := bEnable,
    Override        := 100.0);

fbReset(Axis := Axis, Execute := bReset);

CASE nStep OF
    0:  // start ka wait
        IF bCycle AND fbPower.Status THEN
            fTarget := 100.0;
            nStep   := 10;
        END_IF

    10: // Execute TRUE karo: rising edge par move start hota hai
        fbMove.Execute := TRUE;
        nStep := 20;

    20: // complete hone ka wait
        IF fbMove.Done THEN
            fbMove.Execute := FALSE;
            fTarget := SEL(fTarget > 50.0, 100.0, 0.0);   // 100 aur 0 ke beech
            nStep   := 30;
        ELSIF fbMove.Error OR fbMove.CommandAborted THEN
            fbMove.Execute := FALSE;
            nStep := 99;
        END_IF

    30: // ek cycle Execute FALSE raha, ab agla move
        IF bCycle THEN
            nStep := 10;
        ELSE
            nStep := 0;
        END_IF

    99: // error
        IF bReset THEN
            nStep := 0;
        END_IF
ELSE
    nStep := 0;
END_CASE

// FB call CASE ke BAHAR, har cycle
fbMove(Axis := Axis, Position := fTarget, Velocity := 50.0);
```

## Execute wale FBs ka rule

1. `Execute` ka **rising edge** command start karta hai.
2. `Done`, `Error` ya `CommandAborted` aane tak FB ko call karte raho.
3. Phir `Execute := FALSE` ke saath **kam se kam ek baar** call karo, tabhi agla command chalega.

"Mera axis dobara move nahi kar raha" ho to sabse pehle step 3 check karo.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/27-motion-control/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 26. Error handling](26-error-handling.md) | [Saare chapters](README.md) | [28. Debugging →](28-debugging.md)
