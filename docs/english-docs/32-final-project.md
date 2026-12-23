# 32. Final project: Conveyor Sorting Station

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/32-final-project.md) · Part 5: Becoming a Professional

**On this page:**

- [The task](#the-task)
- [Step 1: Enum](#step-1-enum)
- [Step 2: Station FB](#step-2-station-fb)
- [Step 3: MAIN](#step-3-main)
- [How to test it](#how-to-test-it)
- [Now upgrade it](#now-upgrade-it)
- [Quiz](#quiz)

---

Everything so far in one project. It works without hardware; test it by writing the inputs from the online view.

## The task

Parts arrive on a conveyor. A sensor measures their height. Parts that are too tall are rejected by a pusher, the others move on. Both are counted.

```mermaid
flowchart TD
    I[Idle] -->|Start| R[Running]
    R -->|Part sensor ON| M[Measuring, 300 ms]
    M -->|Height OK| G[Good count + 1]
    M -->|Too tall| P[Pushing]
    G -->|Part sensor OFF| R
    P -->|Pusher extended| B[Retracting]
    B -->|Pusher back home| R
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
    bStopNC      : BOOL;            // TRUE = OK
    bReset       : BOOL;
    bPartSensor  : BOOL;
    bPusherOut   : BOOL;            // pusher extended sensor
    bPusherHome  : BOOL;            // pusher home sensor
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
        tStep := T#300MS;           // time for the part to settle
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
            eState := E_Station.Error;      // the part is stuck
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

// Stop works from every state, but must not hide an Error
IF NOT bStopNC AND eState <> E_Station.Error THEN
    eState := E_Station.Idle;
END_IF

// Outputs in one place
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
// The pusher takes 500 ms to extend and 500 ms to retract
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

## How to test it

| Step | What to do | What you should see |
|---|---|---|
| 1 | Set `bStart` TRUE, then FALSE | State `Running`, conveyor ON |
| 2 | `bPartSensor` TRUE, height 40 | `nGood` = 1 after 300 ms |
| 3 | `bPartSensor` FALSE within 3 s | Back to `Running` |
| 4 | `fHeight` 60, `bPartSensor` TRUE | Pusher moves, `nReject` = 1 |
| 5 | `bPartSensor` FALSE before the pusher is back | `Running` |
| 6 | A part with height 40, leave the sensor TRUE | `Error` after 3 s |
| 7 | `bReset` TRUE | `Idle` |

## Now upgrade it

1. Build an HMI in PLC Visualization: start/stop buttons, counts, state text.
2. Make `nGood` and `nReject` persistent.
3. Drive the pusher with a separate `FB_Cylinder` (from [Chapter 26](26-error-handling.md)).
4. Create an `I_Pusher` interface with one real and one simulated implementation.
5. Run the conveyor on a simulation axis with `Tc2_MC2`.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/32-final-project/~quiz). You see at once whether an answer is right, and why.

---

[← 31. 100 practice exercises with solutions](31-practice-exercises.md) | [All chapters](README.md) | [33. 8-week learning plan →](33-learning-plan.md)
