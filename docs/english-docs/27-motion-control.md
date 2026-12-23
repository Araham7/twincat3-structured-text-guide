# 27. Motion control basics

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/27-motion-control.md) · Part 4: Advanced

Add the `Tc2_MC2` library. It is based on the PLCopen standard.

> **Run it on a simulation axis first.** Under MOTION, create an NC task, add an axis and do not link it to a drive. Before moving a real motor, make sure the limits, the E-stop and the safe area are in place.

```mermaid
flowchart TD
    A[ST code, Tc2_MC2 blocks] --> B[AXIS_REF]
    B --> C[NC axis<br/>calculates the trajectory]
    C --> D[EtherCAT]
    D --> E[Servo drive]
    E --> F[Motor + encoder]
    F --> C
```

```iecst
PROGRAM P_Motion
VAR
    Axis      : AXIS_REF;           // link this to the NC axis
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
Axis.ReadStatus();                  // every cycle, before anything else

fbPower(
    Axis            := Axis,
    Enable          := bEnable,
    Enable_Positive := bEnable,
    Enable_Negative := bEnable,
    Override        := 100.0);

fbReset(Axis := Axis, Execute := bReset);

CASE nStep OF
    0:  // wait for start
        IF bCycle AND fbPower.Status THEN
            fTarget := 100.0;
            nStep   := 10;
        END_IF

    10: // set Execute TRUE: the rising edge starts the move
        fbMove.Execute := TRUE;
        nStep := 20;

    20: // wait until it is complete
        IF fbMove.Done THEN
            fbMove.Execute := FALSE;
            fTarget := SEL(fTarget > 50.0, 100.0, 0.0);   // alternate between 100 and 0
            nStep   := 30;
        ELSIF fbMove.Error OR fbMove.CommandAborted THEN
            fbMove.Execute := FALSE;
            nStep := 99;
        END_IF

    30: // Execute was FALSE for one cycle, now the next move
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

// The FB call is OUTSIDE the CASE, every cycle
fbMove(Axis := Axis, Position := fTarget, Velocity := 50.0);
```

## The rule for FBs with Execute

1. The **rising edge** of `Execute` starts the command.
2. Keep calling the FB until `Done`, `Error` or `CommandAborted` appears.
3. Then call it **at least once** with `Execute := FALSE`; only then will the next command work.

If your axis will not move a second time, check step 3 first.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/27-motion-control/~quiz). You see at once whether an answer is right, and why.

---

[← 26. Error handling](26-error-handling.md) | [All chapters](README.md) | [28. Debugging →](28-debugging.md)
