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

## Try it on this page

Press **Run** at a program. The page **Axis 1** opens: a slide on a spindle, position and velocity as graphs, and buttons to move the axis by hand. In the tree it stands under **MOTION > NC-Task 1 SAF > Axes**. The simulated axis calculates every 2 ms, like the NC, but without a jerk limit.

## Which block for what

| Block | Does |
|---|---|
| `MC_Power` | switches the drive on; call it in every cycle |
| `MC_Reset` | clears an error of the axis |
| `MC_Home` | finds the reference position |
| `MC_MoveAbsolute` | to a position |
| `MC_MoveRelative` | by a distance from here |
| `MC_MoveAdditive` | adds a distance to the present target |
| `MC_MoveModulo` | round axis to an angle |
| `MC_MoveVelocity` | runs until something stops it |
| `MC_Jog` | moves while a button is pressed |
| `MC_Halt` | stops; a new movement may start at any time |
| `MC_Stop` | stops and locks the axis while Execute is TRUE |

## Velocity, stop and override

```iecst
PROGRAM P_Conveyor
VAR
    Axis1     : AXIS_REF;
    fbPower   : MC_Power;
    fbRun     : MC_MoveVelocity;
    fbStop    : MC_Stop;
    bRun      : BOOL := TRUE;
    fSpeed    : LREAL := 150.0;     // mm/s
    fOverride : LREAL := 100.0;     // %, change it while it runs
END_VAR
// ---------- Implementation ----------
Axis1();
fbPower(Axis := Axis1, Enable := TRUE, Enable_Positive := TRUE, Enable_Negative := TRUE, Override := fOverride);

fbStop(Axis := Axis1, Execute := NOT bRun, Deceleration := 500.0);
fbRun(Axis := Axis1, Execute := bRun AND fbPower.Status AND NOT fbStop.Busy, Velocity := fSpeed,
      Direction := MC_Positive_Direction);
```

## Homing with a switch

The axis moves slowly down until the cam switch is TRUE, turns around, and where the switch becomes FALSE is the reference position.

```iecst
PROGRAM P_Homing
VAR
    Axis1    : AXIS_REF;
    fbPower  : MC_Power;
    fbHome   : MC_Home;
    fbMove   : MC_MoveAbsolute;
    bCam     : BOOL;                // on a real machine: an input AT %I*
    nPlace   : LREAL := 80.0;       // simulation only: where the slide really is
    fOld     : LREAL;
END_VAR
// ---------- Implementation ----------
Axis1();
fbPower(Axis := Axis1, Enable := TRUE, Enable_Positive := TRUE, Enable_Negative := TRUE);

// simulation of the switch: it is at the place 0
IF NOT Axis1.Status.Homed THEN
    nPlace := nPlace + Axis1.NcToPlc.ActPos - fOld;
    fOld   := Axis1.NcToPlc.ActPos;
END_IF
bCam := nPlace <= 0.0;

fbHome(Axis := Axis1, Execute := fbPower.Status, Position := 0.0, HomingMode := MC_DefaultHoming, bCalibrationCam := bCam);
fbMove(Axis := Axis1, Execute := fbHome.Done, Position := 100.0, Velocity := 200.0);
```

## Two movements without a stop

`BufferMode` says what happens when a new command comes while another one runs: `MC_Aborting` takes over at once, `MC_Buffered` waits until the first one is done, the `MC_Blending...` modes pass the first target without stopping. This needs two instances.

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
    10: // fast to 100, then on to 150 slowly, without standing still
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

## Frequent errors

| ErrorID | Meaning | What to do |
|---|---|---|
| 16#4221 | velocity 0 or too high | check `Velocity` |
| 16#4222 | target outside of the software limits | check target and limits |
| 16#4260 | the drive is not enabled | wait for `fbPower.Status` |
| 16#42EF | locked, `MC_Stop` still has Execute = TRUE | set it FALSE |
| 16#4357, 16#4358 | direction minus or plus is not enabled | `Enable_Negative`, `Enable_Positive` |
| 16#4550 | position lag: the motor does not follow | look for something that blocks, or a ramp too steep |
| 16#4B01 | the axis has an error or is busy | `MC_Reset` first |

Tick **Block the motor** on the page Axis 1 and see 16#4550 yourself.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/27-motion-control/~quiz). You see at once whether an answer is right, and why.

---

[← 26. Error handling](26-error-handling.md) | [All chapters](README.md) | [28. Debugging →](28-debugging.md)
