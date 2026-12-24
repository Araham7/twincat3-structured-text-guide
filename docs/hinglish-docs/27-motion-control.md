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

## Yahin try karo

Kisi program par **Run** dabao. **Axis 1** page khulta hai: spindle par chalti slide, position aur velocity ke graph, aur axis ko haath se chalane ke buttons. Tree me ye **MOTION > NC-Task 1 SAF > Axes** ke neeche hai. Simulated axis har 2 ms calculate karta hai, NC ki tarah, par jerk limit ke bina.

## Kaunsa block kis kaam ka

| Block | Kya karta hai |
|---|---|
| `MC_Power` | drive ko on karta hai; har cycle call karo |
| `MC_Reset` | axis ka error hatata hai |
| `MC_Home` | reference position dhoondta hai |
| `MC_MoveAbsolute` | ek position par |
| `MC_MoveRelative` | yahan se itni doori |
| `MC_MoveAdditive` | abhi ke target me doori jodta hai |
| `MC_MoveModulo` | gol axis ko ek angle par |
| `MC_MoveVelocity` | tab tak chalta hai jab tak koi na roke |
| `MC_Jog` | button dabe rehne tak chalta hai |
| `MC_Halt` | rokta hai; naya move kabhi bhi shuru ho sakta hai |
| `MC_Stop` | rokta hai aur Execute TRUE rehne tak axis lock rakhta hai |

## Velocity, stop aur override

```iecst
PROGRAM P_Conveyor
VAR
    Axis1     : AXIS_REF;
    fbPower   : MC_Power;
    fbRun     : MC_MoveVelocity;
    fbStop    : MC_Stop;
    bRun      : BOOL := TRUE;
    fSpeed    : LREAL := 150.0;     // mm/s
    fOverride : LREAL := 100.0;     // %, chalte hue badlo
END_VAR
// ---------- Implementation ----------
Axis1();
fbPower(Axis := Axis1, Enable := TRUE, Enable_Positive := TRUE, Enable_Negative := TRUE, Override := fOverride);

fbStop(Axis := Axis1, Execute := NOT bRun, Deceleration := 500.0);
fbRun(Axis := Axis1, Execute := bRun AND fbPower.Status AND NOT fbStop.Busy, Velocity := fSpeed,
      Direction := MC_Positive_Direction);
```

## Switch se homing

Axis dheere neeche jata hai jab tak cam switch TRUE na ho, phir ulta mudta hai. Jahan switch FALSE hota hai wahi reference position hai.

```iecst
PROGRAM P_Homing
VAR
    Axis1    : AXIS_REF;
    fbPower  : MC_Power;
    fbHome   : MC_Home;
    fbMove   : MC_MoveAbsolute;
    bCam     : BOOL;                // asli machine par: input AT %I*
    nPlace   : LREAL := 80.0;       // sirf simulation: slide asal me kahan hai
    fOld     : LREAL;
END_VAR
// ---------- Implementation ----------
Axis1();
fbPower(Axis := Axis1, Enable := TRUE, Enable_Positive := TRUE, Enable_Negative := TRUE);

// switch ki simulation: wo jagah 0 par hai
IF NOT Axis1.Status.Homed THEN
    nPlace := nPlace + Axis1.NcToPlc.ActPos - fOld;
    fOld   := Axis1.NcToPlc.ActPos;
END_IF
bCam := nPlace <= 0.0;

fbHome(Axis := Axis1, Execute := fbPower.Status, Position := 0.0, HomingMode := MC_DefaultHoming, bCalibrationCam := bCam);
fbMove(Axis := Axis1, Execute := fbHome.Done, Position := 100.0, Velocity := 200.0);
```

## Do moves, bina ruke

`BufferMode` batata hai ki ek move ke chalte naya command aaye to kya ho: `MC_Aborting` turant le leta hai, `MC_Buffered` pehle wale ke khatam hone ka wait karta hai, `MC_Blending...` modes pehle target se bina ruke guzarte hain. Iske liye do instances chahiye.

```iecst
PROGRAM P_Blending
VAR
    Axis1   : AXIS_REF;
    fbPower : MC_Power;
    fbFast  : MC_MoveAbsolute;
    fbSlow  : MC_MoveAbsolute;
    fbBack  : MC_MoveAbsolute;
    nStep   : INT;
END_VAR
// ---------- Implementation ----------
Axis1();
fbPower(Axis := Axis1, Enable := TRUE, Enable_Positive := TRUE, Enable_Negative := TRUE);

CASE nStep OF
    0:
        IF fbPower.Status THEN
            nStep := 10;
        END_IF
    10: // 100 tak tez, phir bina ruke 150 tak dheere
        IF fbSlow.Done THEN
            nStep := 20;
        END_IF
    20:
        IF fbBack.Done THEN
            nStep := 0;
        END_IF
END_CASE

fbFast(Axis := Axis1, Execute := nStep = 10, Position := 100.0, Velocity := 300.0);
fbSlow(Axis := Axis1, Execute := nStep = 10, Position := 150.0, Velocity := 50.0, BufferMode := MC_BlendingNext);
fbBack(Axis := Axis1, Execute := nStep = 20, Position := 0.0, Velocity := 300.0);
```

## Aksar aane wale errors

| ErrorID | Matlab | Kya karo |
|---|---|---|
| 16#4221 | velocity 0 ya zyada | `Velocity` dekho |
| 16#4222 | target software limits ke bahar | target aur limits dekho |
| 16#4260 | drive enable nahi hai | `fbPower.Status` ka wait karo |
| 16#42EF | lock hai, `MC_Stop` ka Execute abhi TRUE hai | use FALSE karo |
| 16#4357, 16#4358 | minus ya plus direction enable nahi | `Enable_Negative`, `Enable_Positive` |
| 16#4550 | position lag: motor peeche reh gaya | kuch jaam hai ya ramp zyada tez hai |
| 16#4B01 | axis me error hai ya busy hai | pehle `MC_Reset` |

Axis 1 page par **Motor ko jaam karo** tick karo aur 16#4550 khud dekho.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/27-motion-control/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 26. Error handling](26-error-handling.md) | [Saare chapters](README.md) | [28. Debugging →](28-debugging.md)
