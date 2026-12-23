# 32. Final project: Conveyor Sorting Station

**🌐 Language:** [English](../english-docs/32-final-project.md) | **Hinglish** · Part 5: Professional Banna

**Is chapter me:**

- [Kaam](#kaam)
- [Step 1: Enum](#step-1-enum)
- [Step 2: Station FB](#step-2-station-fb)
- [Step 3: MAIN](#step-3-main)
- [Kaise test karein](#kaise-test-karein)
- [Ab ise upgrade karo](#ab-ise-upgrade-karo)
- [Quiz](#quiz)

---

Ab tak ka sab ek project me. Bina hardware ke chal jayega, inputs ko online view se write karke test karo.

## Kaam

Conveyor par parts aate hain. Sensor height napta hai. Lamba part pusher se reject hota hai, chhota aage jata hai. Dono ki ginti hoti hai.

```mermaid
flowchart TD
    I[Idle] -->|Start| R[Running]
    R -->|Part sensor ON| M[Measuring, 300 ms]
    M -->|Height theek| G[Good count + 1]
    M -->|Height zyada| P[Pushing]
    G -->|Part sensor OFF| R
    P -->|Pusher bahar pahuncha| B[Retracting]
    B -->|Pusher wapas aaya| R
    P -->|Timeout| E[Error]
    B -->|Timeout| E
    G -->|Timeout| E
    E -->|Reset| I
```

## Step 1: Enum

```iecst
{attribute 'qualified_only'}
{attribute 'strict'}
TYPE E_Station :
(
    Idle       := 0,
    Running    := 10,
    Measuring  := 20,
    Good       := 30,
    Pushing    := 40,
    Retracting := 50,
    Error      := 99
) UINT;
END_TYPE
```

## Step 2: Station FB

```iecst
FUNCTION_BLOCK FB_SortingStation
VAR_INPUT
    bStart       : BOOL;
    bStopNC      : BOOL;            // TRUE = theek
    bReset       : BOOL;
    bPartSensor  : BOOL;
    bPusherOut   : BOOL;            // pusher bahar wala sensor
    bPusherHome  : BOOL;            // pusher andar wala sensor
    fHeight      : LREAL;           // mm
    fMaxHeight   : LREAL := 50.0;   // mm
    tTimeout     : TIME := T#3S;
END_VAR
VAR_OUTPUT
    bConveyor : BOOL;
    bPusher   : BOOL;
    bError    : BOOL;
    eState    : E_Station;
    nGood     : UDINT;
    nReject   : UDINT;
END_VAR
VAR
    eStateOld   : E_Station;
    bEntry      : BOOL;
    fbStep      : TON;
    tStep       : TIME;
    bStepDone   : BOOL;
    fbStartEdge : R_TRIG;
    fbResetEdge : R_TRIG;
END_VAR
// ---------- Implementation ----------
fbStartEdge(CLK := bStart);
fbResetEdge(CLK := bReset);

// Step timer
bEntry    := eState <> eStateOld;
eStateOld := eState;
fbStep(IN := NOT bEntry, PT := tStep);
bStepDone := fbStep.Q AND NOT bEntry;

CASE eState OF
    E_Station.Idle:
        IF fbStartEdge.Q AND bStopNC THEN
            eState := E_Station.Running;
        END_IF

    E_Station.Running:
        IF bPartSensor THEN
            eState := E_Station.Measuring;
        END_IF

    E_Station.Measuring:
        tStep := T#300MS;           // part ke stable hone ka time
        IF bStepDone THEN
            IF fHeight > fMaxHeight THEN
                eState := E_Station.Pushing;
            ELSE
                eState := E_Station.Good;
            END_IF
        END_IF

    E_Station.Good:
        tStep := tTimeout;
        IF bEntry THEN
            nGood := nGood + 1;
        END_IF
        IF NOT bPartSensor THEN
            eState := E_Station.Running;
        ELSIF bStepDone THEN
            eState := E_Station.Error;      // part atak gaya
        END_IF

    E_Station.Pushing:
        tStep := tTimeout;
        IF bEntry THEN
            nReject := nReject + 1;
        END_IF
        IF bPusherOut THEN
            eState := E_Station.Retracting;
        ELSIF bStepDone THEN
            eState := E_Station.Error;
        END_IF

    E_Station.Retracting:
        tStep := tTimeout;
        IF bPusherHome THEN
            eState := E_Station.Running;
        ELSIF bStepDone THEN
            eState := E_Station.Error;
        END_IF

    E_Station.Error:
        IF fbResetEdge.Q THEN
            eState := E_Station.Idle;
        END_IF
ELSE
    eState := E_Station.Error;
END_CASE

// Stop har state se kaam kare, lekin Error ko na chhupaye
IF NOT bStopNC AND eState <> E_Station.Error THEN
    eState := E_Station.Idle;
END_IF

// Outputs ek hi jagah
bConveyor := (eState = E_Station.Running) OR (eState = E_Station.Good);
bPusher   := eState = E_Station.Pushing;
bError    := eState = E_Station.Error;
```

## Step 3: MAIN

```iecst
PROGRAM MAIN
VAR
    fbStation   : FB_SortingStation;
    bStart      : BOOL;
    bStopNC     : BOOL := TRUE;
    bReset      : BOOL;
    bPartSensor : BOOL;
    fHeight     : LREAL := 40.0;

    // Pusher simulation
    fbSimOut    : TON;
    fbSimHome   : TON;
END_VAR
// ---------- Implementation ----------
// Pusher 500 ms me bahar, 500 ms me andar
fbSimOut(IN := fbStation.bPusher, PT := T#500MS);
fbSimHome(IN := NOT fbStation.bPusher, PT := T#500MS);

fbStation(
    bStart      := bStart,
    bStopNC     := bStopNC,
    bReset      := bReset,
    bPartSensor := bPartSensor,
    bPusherOut  := fbSimOut.Q,
    bPusherHome := fbSimHome.Q,
    fHeight     := fHeight);
```

## Kaise test karein

| Step | Kya karo | Kya dikhna chahiye |
|---|---|---|
| 1 | `bStart` TRUE phir FALSE | State `Running`, conveyor ON |
| 2 | `bPartSensor` TRUE, height 40 | 300 ms baad `nGood` = 1 |
| 3 | 3 s ke andar `bPartSensor` FALSE | Wapas `Running` |
| 4 | `fHeight` 60, `bPartSensor` TRUE | Pusher chale, `nReject` = 1 |
| 5 | Pusher wapas aane se pehle `bPartSensor` FALSE | `Running` |
| 6 | Height 40 ka part, sensor TRUE hi chhod do | 3 s baad `Error` |
| 7 | `bReset` TRUE | `Idle` |

## Ab ise upgrade karo

1. PLC Visualization me HMI banao: start/stop buttons, counts, state text.
2. `nGood` aur `nReject` ko persistent banao.
3. Pusher ko alag `FB_Cylinder` se chalao ([Chapter 26](26-error-handling.md) wala).
4. `I_Pusher` interface banao, ek real aur ek simulation implementation ke saath.
5. Conveyor ko `Tc2_MC2` ke simulation axis se chalao.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/32-final-project/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 31. 100 practice exercises, solutions ke saath](31-practice-exercises.md) | [Saare chapters](README.md) | [33. 8-week learning plan →](33-learning-plan.md)
