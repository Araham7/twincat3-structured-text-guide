# 42. SEW MOVIDRIVE modular: drives for a robot with 1 to 4 axes

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/42-sew-movidrive-modular.md) · Part 6: Real Devices

**On this page:**

- [See the system in 3D](#see-the-system-in-3d)
- [The way of the power](#the-way-of-the-power)
- [Which drive moves which motor](#which-drive-moves-which-motor)
- [Behind the covers](#behind-the-covers)
- [Rules for the cabinet](#rules-for-the-cabinet)
- [Before you order: E or S](#before-you-order-e-or-s)
- [Install the ESI file](#install-the-esi-file)
- [Into TwinCAT, step by step](#into-twincat-step-by-step)
- [From degrees to increments](#from-degrees-to-increments)
- [Practice: from the scan to the turning motor](#practice-from-the-scan-to-the-turning-motor)
- [One, two, three motors](#one-two-three-motors)
- [Move all four joints](#move-all-four-joints)
- [When it does not run](#when-it-does-not-run)
- [Quiz](#quiz)

---

A robot with four joints needs four motors, and each motor needs its own drive. In a **modular** system the drives do not each connect to the mains: one power supply feeds all of them. This chapter shows such a system from SEW-EURODRIVE, part by part, and how its axes come into TwinCAT.

![SEW drive system with four axes, own drawing](../book/devices/sew.webp)

## See the system in 3D

Turn it, zoom in, choose 1 to 4 axes, take the covers off and let the motors turn.

[Open the 3D model](https://araham7.github.io/twincat3-structured-text-guide/#en/42-sew-movidrive-modular "3D")

> **Note:** The sizes of the SEW parts were measured on the CAD files that SEW-EURODRIVE offers for download. The ways of the cables are drawn freely. Controller, safety relay and emergency stop button have a usual size. The model shows how the parts belong together; it is **not a wiring plan**.

## The way of the power

The current passes the parts in this order:

1. **Fuses F1** protect the line.
2. **Line contactor K1** switches the mains on and off.
3. **Line choke ND0300-503** smooths the current from the mains. It is optional.
4. **Line filter NF0420-513** keeps electrical noise out of the mains. Nothing else may sit between the filter and the power supply.
5. **Power supply MDP90A-0100** makes DC voltage out of AC voltage: the **DC link**.
6. **Axis modules MDA90A** take the DC link and make the currents for their motors.
7. **Braking resistor BW047-010-T** turns energy into heat when the motors brake.

A separate **24 V supply** feeds the electronics of all modules. So the drives can already talk over EtherCAT while the mains is still off.

> **Careful:** The surface of the braking resistor can reach 250 °C. A good place is the roof of the cabinet, away from cables and plastic.

## Which drive moves which motor

This is the robot of the 3D model:

| Joint | Drive | Rated current | Gear motor | Gear ratio |
|---|---|---|---|---|
| 1 | MDA90A-0080 | 8 A | P5CG42 / CM3C71S | 100:1 |
| 2 | MDA90A-0040 | 4 A | P5CG32 / CM3C63S | 100:1 |
| 3 | MDA90A-0020 | 2 A | P5CG22 / CM3C63S | 28:1 |
| 4 | MDA90A-0020 | 2 A | P5CG22 / CM3C63S | 28:1 |

- The last four digits of the drive are its current: 0080 is 8 A.
- Joint 1 carries the whole arm, so it gets the largest motor and the largest drive.
- A ratio of 100:1 means: the motor turns 100 times while the joint turns once. The joint is slow and strong.

## Behind the covers

![The drives without their covers, own drawing](../book/devices/sew-open.webp)

Bars connect the modules side by side. No cable is needed between them for power.

| Terminal | What it is for |
|---|---|
| X5 | 24 V and GND for the electronics, bar from module to module |
| PE | protective conductor, bar from module to module |
| X4 | DC link, +UZ and -UZ, bar from module to module |
| X30 IN, X30 OUT | EtherCAT, on top of the module |
| X2 | motor, below |
| X10 | brake and temperature of the motor, below |
| X16 | data line of the motor (MOVILINK DDI), below |
| X15 | encoder, for motors without the data line |
| X20, X21 | digital inputs and outputs |
| X31 | service interface for the software of SEW |
| X6 | Safe Torque Off (STO), on top of the module |

EtherCAT goes from **X30 OUT** of one module to **X30 IN** of the next one at its right. The cable has one red and one black plug, but the papers of SEW do not agree which one is for IN: go by the words **X30 IN** and **X30 OUT** at the sockets, not by the color. In the 3D model OUT is red and IN is black.

> **Danger:** The DC link stays charged after the mains is off, and it can kill. Never take a cover off before the waiting time printed on the device is over and an electrician has measured that there is no voltage. In the 3D model you may look inside at any time.

## Rules for the cabinet

- The power supply is on the left. The axis modules follow at its right, **the largest current first**.
- The modules stand side by side **without a gap**.
- Leave at least **100 mm free above and below** them, so that the air can pass.
- Mount them upright on a plate of bare, galvanized metal. Paint would stop the connection to earth.
- Connect the shield of the motor cable to the shield plate below the drive.

## Before you order: E or S

The type code decides who may control the drive. Look at the letter in the last group, for example `MDA90A-0080-503-X-S00`:

| Letter | Who controls the drive |
|---|---|
| **E** | any EtherCAT master with CiA 402, for example **TwinCAT** |
| **S** | the MOVI-C CONTROLLER of SEW |

For this chapter you need **E**. Ask SEW to confirm it in writing before you order: the housing looks the same.

## Install the ESI file

The files for the variant E are:

- `SEW_MOVI-C_MOVIDRIVE_CiA402.xml`
- `SEW_SharedModulesDescription_CiA402_Vxxxx.xml` (xxxx is the version)

One file covers all sizes of the MDA90A. You find it on the [website of SEW-EURODRIVE](https://www.seweurodrive.com). Copy both files to the folder that [chapter 41](41-servo-leadshine-el7.md#install-the-esi-file) names, and read the device descriptions again.

Manuals:

- [MOVIDRIVE modular and system with CiA 402 (PDF)](https://media.sew-eurodrive.com/sew_in/media/sew-eurodrive/sew-ind-pdf/manuals-electronics/25931873-movidrive-modular-system-with-cia402-device-profile.pdf)
- [MOVIDRIVE modular, operating instructions (PDF)](https://download.sew-eurodrive.com/download/pdf/33349126.pdf)

## Into TwinCAT, step by step

1. **First the software of SEW, MOVISUITE:** enter motor, gear unit and brake, and move every axis in manual mode. TwinCAT comes after that.
2. Set TwinCAT to Config mode, right-click **I/O > Devices** and choose **Scan**.
3. The drives appear as **MOVI-C MOVIDRIVE CiA402**. Say yes when TwinCAT offers to link them to NC axes.
4. Set the scaling of every axis, see the next section.
5. Compare the cycle time. The NC task of TwinCAT normally runs with **2 ms**; the interpolation time `0x60C2.1` of the drive must be the same.
6. Test every joint alone, slowly and with free space around the robot.

The drive follows CiA 402, so state machine, control word and status word are the ones of [chapter 41](41-servo-leadshine-el7.md#the-state-machine). It knows these modes:

| Number | Mode |
|---|---|
| 1 | PP, drive to a position |
| 3 | PV, turn with a speed |
| 6 | HM, find the zero point |
| 8 | CSP, a new position in every cycle |
| 9 | CSV, a new speed in every cycle |
| 10 | CST, a new torque in every cycle |

There is no PT mode as in chapter 41. For a robot you use CSP: the NC calculates the path, all joints follow it together.

## From degrees to increments

The drive counts in **increments**: 65 536 for one turn of the **motor**. It knows nothing about the gear unit; that is your part.

```text
increments = degrees / 360 * gear ratio * 65536
```

You type these two numbers in yourself, for every axis: **MOTION > NC-Task 1 SAF > Axes > Axis 1 > Enc > Parameter**, with the unit of the axis set to **Degree**. Numerator = 360 / gear ratio, denominator = 65536:

| Joint | Scaling factor numerator | Scaling factor denominator |
|---|---|---|
| 1 and 2, 100:1 | 360 / 100 = 3.6 | 65536 |
| 3 and 4, 28:1 | 360 / 28 = 12.857142857 | 65536 |

This program calculates it for all four joints. Change `aTarget` or `fMotorRpm` and watch the results:

```iecst
TYPE ST_Joint :
STRUCT
    fRatio     : LREAL;     // motor turns for one turn of the joint
    fTarget    : LREAL;     // degrees
    nTarget    : DINT;      // increments, for the drive
    fSpeed     : LREAL;     // degrees per second at fMotorRpm
    fTime      : LREAL;     // seconds to the target, without ramps
END_STRUCT
END_TYPE
```

```iecst
FUNCTION F_DegToInc : DINT
VAR_INPUT
    fDeg   : LREAL;
    fRatio : LREAL;
END_VAR
VAR CONSTANT
    cIncPerTurn : LREAL := 65536.0;
END_VAR
// ---------- Implementation ----------
F_DegToInc := LREAL_TO_DINT(fDeg / 360.0 * fRatio * cIncPerTurn);
```

```iecst
PROGRAM P_FourJoints
VAR
    aRatio    : ARRAY[1..4] OF LREAL := [100.0, 100.0, 28.0, 28.0];
    aTarget   : ARRAY[1..4] OF LREAL := [90.0, -45.0, 30.0, 180.0];
    aJoint    : ARRAY[1..4] OF ST_Joint;
    fMotorRpm : LREAL := 1500.0;
    fLongest  : LREAL;      // the slowest joint decides
    i         : INT;
END_VAR
// ---------- Implementation ----------
fLongest := 0.0;
FOR i := 1 TO 4 DO
    aJoint[i].fRatio  := aRatio[i];
    aJoint[i].fTarget := aTarget[i];
    aJoint[i].nTarget := F_DegToInc(fDeg := aTarget[i], fRatio := aRatio[i]);
    aJoint[i].fSpeed  := fMotorRpm / 60.0 * 360.0 / aRatio[i];
    IF aJoint[i].fSpeed > 0.0 THEN
        aJoint[i].fTime := ABS(aTarget[i]) / aJoint[i].fSpeed;
    END_IF
    fLongest := MAX(fLongest, aJoint[i].fTime);
END_FOR
```

Joint 1 needs 1 638 400 increments for 90 degrees. At 1500 rpm it turns with 90 degrees per second, joints 3 and 4 with about 321 degrees per second.

> **Careful:** A `DINT` ends at 2 147 483 647. With 100:1 that is about 327 turns of the joint. A robot joint never comes there, a turntable that always turns the same way does.

## Practice: from the scan to the turning motor

Now do it yourself, without hardware. The practice opens an empty project like the one in TwinCAT 3, and you take it to the turning motor: Config mode, **Scan**, NC axes, scaling, links, Activate Configuration, Login, Start.

[Open the practice](https://araham7.github.io/twincat3-structured-text-guide/#en/42-sew-movidrive-modular "Scan")

| Step | Where in TwinCAT |
|---|---|
| Find the drives | I/O > Devices > Scan, or Add New Item by hand |
| NC axis for each drive | the question "Append linked axis to", or MOTION > Add New Item |
| Unit | Axis > Settings > Unit |
| Scaling | Axis > Enc > Parameter > Scaling Factor Numerator and Denominator |
| Axis and drive | Axis > Settings > Link To I/O |
| Axis and program | Axis > Settings > Link To PLC |

Start with one motor and go up to four. Mistakes are allowed: swap two links, or forget the gear ratio, and see in 3D where the motors go. With **ESI file is missing** the scan does not know the drives, and you repair that too.

After Activate Configuration a button appears: **Run my ST program with these settings**. The program then runs in the simulator with exactly your links, your scaling and your limits. If the PLC says 90 degrees and the real motor stands at 25, you see both.

| Setting | Where | What happens if it is wrong |
|---|---|---|
| Maximum Velocity | Axis > Parameter | too high: the motor cannot follow; too low: `MC_MoveAbsolute` gives error `16#4221` |
| Position Lag Monitoring | Axis > Parameter | switched off: nothing stops an axis that runs away |
| Invert Encoder Counting Direction | Axis > Enc > Parameter | does not match the motor: error `16#4550` at the first movement |
| Invert Motor Polarity | Axis > Drive > Parameter | the same |

The **Online** tab moves an axis by hand. Use it before the first program: that is how scaling and direction are checked.

### All devices on one cable

The robot has the encoder, the force/torque sensor, the EL7 drive and the SEW drives on one EtherCAT cable. Here you put them all into one project:

[Open the practice with all devices](https://araham7.github.io/twincat3-structured-text-guide/#en/42-sew-movidrive-modular "Scan all")

> **Note:** The scan and the motors are simulated, and some windows are shorter than in TwinCAT. The start values of the settings are examples; on a real machine they come from the data of motor, gearbox and mechanics.

## One, two, three motors

Now the drives move. Every joint is an NC axis that counts in degrees, as set in the scaling above. Start with one motor and add one after the other. After **Run** the 3D view opens with exactly as many motors as the program has axes.

### One motor

The smallest program: switch on, drive to the target, drive back.

```iecst
PROGRAM P_OneMotor
VAR
    Axis1     : AXIS_REF;           // link it to the NC axis
    fbPower1  : MC_Power;
    fbMove1   : MC_MoveAbsolute;
    bEnable   : BOOL := TRUE;
    fTarget1  : LREAL := 90.0;      // degrees
    fVelocity : LREAL := 45.0;      // degrees per second
    bBack     : BOOL;               // TRUE: back to zero
END_VAR
// ---------- Implementation ----------
Axis1.ReadStatus();                 // every cycle, first of all
fbPower1(Axis := Axis1, Enable := bEnable, Enable_Positive := bEnable,
         Enable_Negative := bEnable, Override := 100.0);

fbMove1(Axis := Axis1, Execute := fbPower1.Status AND NOT fbMove1.Done,
        Position := SEL(bBack, fTarget1, 0.0), Velocity := fVelocity);

IF fbMove1.Done THEN
    bBack := NOT bBack;             // there, now the other way
END_IF
```

Change `fTarget1` and `fVelocity` while it runs. The joint turns with 45 degrees per second, its motor with 750 rpm, because the ratio is 100:1.

### Two motors

Every axis needs its **own** `MC_Power` and its **own** `MC_MoveAbsolute`. Never use one block for two axes. Here both start together, and the program waits until both have arrived.

```iecst
PROGRAM P_TwoMotors
VAR
    Axis1    : AXIS_REF;
    Axis2    : AXIS_REF;
    fbPower1 : MC_Power;
    fbPower2 : MC_Power;
    fbMove1  : MC_MoveAbsolute;
    fbMove2  : MC_MoveAbsolute;
    bEnable  : BOOL := TRUE;
    fTarget1 : LREAL := 90.0;       // degrees
    fTarget2 : LREAL := -45.0;
    bReady   : BOOL;
    bBoth    : BOOL;                // both have arrived
    bBack    : BOOL;
END_VAR
// ---------- Implementation ----------
Axis1.ReadStatus();
Axis2.ReadStatus();
fbPower1(Axis := Axis1, Enable := bEnable, Enable_Positive := bEnable,
         Enable_Negative := bEnable, Override := 100.0);
fbPower2(Axis := Axis2, Enable := bEnable, Enable_Positive := bEnable,
         Enable_Negative := bEnable, Override := 100.0);
bReady := fbPower1.Status AND fbPower2.Status;

// both start together, the shorter way is finished first
fbMove1(Axis := Axis1, Execute := bReady AND NOT bBoth,
        Position := SEL(bBack, fTarget1, 0.0), Velocity := 45.0);
fbMove2(Axis := Axis2, Execute := bReady AND NOT bBoth,
        Position := SEL(bBack, fTarget2, 0.0), Velocity := 45.0);

bBoth := fbMove1.Done AND fbMove2.Done;
IF bBoth THEN                       // only now the next movement
    bBack := NOT bBack;
END_IF
```

Motor 2 has only half the way, so it stands still and waits for motor 1.

### Three motors

With three axes, copying lines is no fun any more. An `ARRAY` and a `FOR` loop do the same with less code. Here the motors move **one after the other**: that is how you test a new robot.

```iecst
PROGRAM P_ThreeMotors
VAR CONSTANT
    cAxes   : INT := 3;
END_VAR
VAR
    aAxis   : ARRAY[1..cAxes] OF AXIS_REF;
    aPower  : ARRAY[1..cAxes] OF MC_Power;
    aMove   : ARRAY[1..cAxes] OF MC_MoveAbsolute;
    aTarget : ARRAY[1..cAxes] OF LREAL := [90.0, -45.0, 60.0];    // degrees
    bEnable : BOOL := TRUE;
    bAllOn  : BOOL;
    nActive : INT := 1;             // the motor whose turn it is
    bBack   : BOOL;
    i       : INT;
END_VAR
// ---------- Implementation ----------
bAllOn := TRUE;
FOR i := 1 TO cAxes DO
    aAxis[i].ReadStatus();
    aPower[i](Axis := aAxis[i], Enable := bEnable, Enable_Positive := bEnable,
              Enable_Negative := bEnable, Override := 100.0);
    bAllOn := bAllOn AND aPower[i].Status;
END_FOR

FOR i := 1 TO cAxes DO
    aMove[i](Axis := aAxis[i], Execute := bAllOn AND nActive = i,
             Position := SEL(bBack, aTarget[i], 0.0), Velocity := 45.0);
END_FOR

IF aMove[nActive].Done THEN
    nActive := nActive + 1;         // the next motor
    IF nActive > cAxes THEN
        nActive := 1;
        bBack   := NOT bBack;
    END_IF
END_IF
```

For another number of axes you change `cAxes` and the list `aTarget`, nothing else.

| | One after the other | Together |
|---|---|---|
| Example | `P_ThreeMotors` | `P_TwoMotors` |
| Good for | the first test, tight places | short cycle time |
| Waits for | `Done` of the active motor | `Done` of all motors |

## Move all four joints

Four joints, and now they shall start **and** arrive together, although every joint has another way to go. For that the program calculates a speed for each one. Change `aTarget` or `fTime` while it runs.

```iecst
PROGRAM P_RobotMove
VAR
    aAxis     : ARRAY[1..4] OF AXIS_REF;            // link them to the NC axes
    aPower    : ARRAY[1..4] OF MC_Power;
    aMove     : ARRAY[1..4] OF MC_MoveAbsolute;
    aTarget   : ARRAY[1..4] OF LREAL := [90.0, -45.0, 60.0, 180.0];    // degrees
    aGoal     : ARRAY[1..4] OF LREAL;
    aVelocity : ARRAY[1..4] OF LREAL;               // degrees per second
    fTime     : LREAL := 4.0;                       // seconds for the whole movement
    bEnable   : BOOL := TRUE;
    bAllOn    : BOOL;
    bAllDone  : BOOL;
    bBack     : BOOL;                               // TRUE: back to zero
    nStep     : INT;
    tonWait   : TON;
    i         : INT;
END_VAR
VAR CONSTANT
    cRamp     : LREAL := 0.5;                       // seconds to speed up and to slow down
END_VAR
// ---------- Implementation ----------
bAllOn := TRUE;
FOR i := 1 TO 4 DO
    aAxis[i].ReadStatus();
    aPower[i](Axis := aAxis[i], Enable := bEnable, Enable_Positive := bEnable,
              Enable_Negative := bEnable, Override := 100.0);
    bAllOn := bAllOn AND aPower[i].Status;
END_FOR

tonWait(IN := nStep = 30, PT := T#1S);

IF NOT bAllOn THEN
    nStep := 0;                     // a drive is off: start again
END_IF

CASE nStep OF
    0:  // wait until all drives are ready
        IF bAllOn THEN
            nStep := 10;
        END_IF

    10: // the same time for every joint: a long way needs a high speed
        FOR i := 1 TO 4 DO
            aGoal[i]     := SEL(bBack, aTarget[i], 0.0);
            aVelocity[i] := MAX(ABS(aGoal[i] - aAxis[i].NcToPlc.ActPos) / MAX(fTime - cRamp, 0.1), 0.01);
        END_FOR
        nStep := 20;

    20: // all joints arrive together
        IF bAllDone THEN
            nStep := 30;
        END_IF

    30: // wait a second, then the other way
        IF tonWait.Q THEN
            bBack := NOT bBack;
            nStep := 10;
        END_IF
END_CASE

bAllDone := nStep = 20;
FOR i := 1 TO 4 DO
    aMove[i](Axis := aAxis[i], Execute := nStep = 20, Position := aGoal[i], Velocity := aVelocity[i],
             Acceleration := aVelocity[i] / cRamp, Deceleration := aVelocity[i] / cRamp);
    bAllDone := bAllDone AND aMove[i].Done;
END_FOR
```

Look at the table below the 3D view: joint 4 has twice the way of joint 1, so it turns twice as fast. But its **motor** turns slower, because its ratio is only 28:1.

| Try this | What happens |
|---|---|
| `aTarget[1] := 45.0` | joint 1 turns only half as far, all four still arrive together |
| `fTime := 2.0` | everything gets faster, watch the column "Motor (rpm)" |
| `fTime := 0.9` | the view warns: joint 1 would need more than 3000 rpm |
| `bEnable := FALSE` | the drives switch off, the movement stops |

> **Careful:** The simulator knows no weight and no limits of the joints. On a real robot the first movements are slow, one joint after the other, with an emergency stop within reach.

## When it does not run

| What you see | Look here |
|---|---|
| Scan finds an unknown box | ESI file is missing, or the drive is the variant S |
| Scan finds only the first drives | X30 OUT and X30 IN are swapped, or a plug is loose |
| Drives answer, but report no DC link | mains is off: F1, K1; the 24 V supply works alone |
| The joint turns 100 times too far or too little | the gear ratio is missing in the scaling, or it is there twice |
| Lag error in every movement | cycle time of the NC and `0x60C2.1` are different |
| Drive stays in "Switch on disabled" | STO at X6 has no release |

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/42-sew-movidrive-modular/~quiz). You see at once whether an answer is right, and why.

---

[← 41. Servo drive: Leadshine EL7-EC400S and a 750 W motor](41-servo-leadshine-el7.md) | [All chapters](README.md)
