# 40. Force/torque sensor: SCHUNK FTS 070-1200-28

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/40-force-torque-schunk-fts.md) · Part 6: Real Devices

**On this page:**

- [The device](#the-device)
- [Install the ESI file](#install-the-esi-file)
- [Process data](#process-data)
- [Try it here](#try-it-here)
- [1. Read the forces](#1-read-the-forces)
- [2. Tare: the load now is zero](#2-tare-the-load-now-is-zero)
- [3. Filter: calm or fast](#3-filter-calm-or-fast)
- [4. Limit with hysteresis and memory](#4-limit-with-hysteresis-and-memory)
- [5. Take the weight of the tool away](#5-take-the-weight-of-the-tool-away)
- [6. Press-fit with an axis](#6-press-fit-with-an-axis)
- [Working modes in one table](#working-modes-in-one-table)
- [Quiz](#quiz)

---

The sensor sits between the robot and the gripper. It feels every push and every twist, in all directions: three forces and three torques.

![Force/torque sensor, own drawing](../book/devices/fts.webp)

## The device

| | |
|---|---|
| Size | 70 mm wide, 42 mm high, 0.36 kg |
| Fx, Fy | &plusmn;500 N |
| Fz | &plusmn;1200 N |
| Mx, My, Mz | &plusmn;28 Nm |
| Accuracy | better than 1 % of the end value, at 22 &deg;C |
| New values | up to 1000 per second |
| Protection | IP67 |

The name tells the size: 070 = 70 mm, 1200 = Fz in N, 28 = torque in Nm. The sensor has no EtherCAT plug of its own. Between sensor and network stands the interface box **FTS IFB-EC**, number 1603604.

```mermaid
flowchart LR
    A["FTS 070<br/>strain gauges"] --> B["Interface box<br/>FTS IFB-EC"]
    B --> C["EtherCAT"]
    C --> D["PLC"]
```

## Install the ESI file

The ESI file is an XML file that tells TwinCAT which process data and settings a device has. It belongs to the maker, so this guide links to it and does not copy it.

- Interface box, section Downloads: [SCHUNK FTS IFB](https://schunk.com/gb/en/automation-technology/accessories/interface-box-fts-ifb/c/PGR_7867)
- Sensor: [SCHUNK FTS 070-1200-28](https://schunk.com/us/en/automation-technology/force/torque-sensors/fts/fts-070-1200-28/p/000000000001598247)
- Software for settings (SCHUNK Control Center): [schunk.com/downloads-software](https://schunk.com/downloads-software)

Then in TwinCAT 3:

1. Close TwinCAT XAE.
2. Copy the `.xml` file to `C:\TwinCAT\3.1\Config\Io\EtherCAT`. With build 4026 the folder is `C:\ProgramData\Beckhoff\TwinCAT\3.1\Config\Io\EtherCAT`.
3. Open TwinCAT again, or choose **TwinCAT > EtherCAT Devices > Reload Device Descriptions**.
4. In Config mode, right-click **I/O > Devices** and choose **Scan**. The device must now appear with its own name and not as an unknown box.

## Process data

I could not find the exact EtherCAT layout of the interface box in public documents. The layout below is a **learning model**: six numbers in N and Nm, a status word and a counter. The meaning of the status bits comes from the [open driver of SCHUNK](https://github.com/SCHUNK-SE-Co-KG/schunk_force_torque_sensor). The control bits are my own. Take the real names and positions from the ESI file; only the global list changes then, the programs stay the same.

| Status bit | Meaning |
|---|---|
| 0 | ready |
| 1 | process data not valid |
| 2 | temperature out of range |
| 3 | hardware error |
| 4 | mechanical overload |
| 5 | your own limit was passed |

```iecst
// GVL_Force
{attribute 'qualified_only'}
VAR_GLOBAL
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (FTS 070-1200-28)^Inputs^Fx'}
    fFx AT %I* : REAL;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (FTS 070-1200-28)^Inputs^Fy'}
    fFy AT %I* : REAL;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (FTS 070-1200-28)^Inputs^Fz'}
    fFz AT %I* : REAL;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (FTS 070-1200-28)^Inputs^Mx'}
    fMx AT %I* : REAL;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (FTS 070-1200-28)^Inputs^My'}
    fMy AT %I* : REAL;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (FTS 070-1200-28)^Inputs^Mz'}
    fMz AT %I* : REAL;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (FTS 070-1200-28)^Inputs^Status'}
    nStatus AT %I* : DWORD;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (FTS 070-1200-28)^Outputs^Control'}
    nControl AT %Q* : WORD;
END_VAR
```

## Try it here

Press **Run** at any program on this page. The device opens beside the code with a 3D model, its live process data and controls: push and twist the sensor with the sliders. The arrows on the model show the forces.

> **Careful:** The simulated device was written from the public manual, for learning. Before you use a real one, compare the names, units and defaults with the manual and the ESI file of your version.

## 1. Read the forces

The size of the whole force follows from Pythagoras. More important than one number is the question how near you are to the end of the range.

```iecst
PROGRAM P_ForceRead
VAR
    fForce    : LREAL;              // size of the whole force, N
    fSide     : LREAL;              // across the flange, N
    fPercent  : LREAL;              // use of the measuring range
    bReady    : BOOL;
    bOverload : BOOL;
END_VAR
// ---------- Implementation ----------
bReady    := GVL_Force.nStatus.0;
bOverload := GVL_Force.nStatus.4;

fSide  := SQRT(EXPT(GVL_Force.fFx, 2) + EXPT(GVL_Force.fFy, 2));
fForce := SQRT(EXPT(fSide, 2) + EXPT(GVL_Force.fFz, 2));

fPercent := MAX(ABS(GVL_Force.fFx) / 500.0, ABS(GVL_Force.fFy) / 500.0, ABS(GVL_Force.fFz) / 1200.0,
                ABS(GVL_Force.fMx) / 28.0, ABS(GVL_Force.fMy) / 28.0, ABS(GVL_Force.fMz) / 28.0) * 100.0;
```

> **Important:** A force that acts far away from the sensor makes a large torque: 200 N at a distance of 150 mm are 30 Nm, more than this sensor may measure. Overload can damage it for good.

## 2. Tare: the load now is zero

Like the button on kitchen scales. Tare when the gripper hangs free, and again after a tool change.

```iecst
PROGRAM P_ForceTare
VAR
    bTare   : BOOL;                 // button: the present load is the new zero
    bClear  : BOOL;                 // button: back to the real values
    tpTare  : TP;
    tpClear : TP;
END_VAR
// ---------- Implementation ----------
tpTare(IN := bTare, PT := T#100MS);
tpClear(IN := bClear AND NOT tpTare.Q, PT := T#100MS);

GVL_Force.nControl.0 := tpTare.Q;
GVL_Force.nControl.1 := tpClear.Q;
IF tpTare.Q THEN
    bTare := FALSE;
END_IF
IF tpClear.Q THEN
    bClear := FALSE;
END_IF
```

## 3. Filter: calm or fast

Every filter makes the value calmer and later. For a display take a slow one. For stopping at a contact take a fast one. Switch **Noise** on in the page of the sensor and compare the two values in the Scope.

```iecst
PROGRAM P_ForceFilter
VAR
    nFilter : WORD := 0;            // 0 = off, 1 = 2x, 2 = 4x, 3 = 8x, 4 = 16x
    fFast   : LREAL;                // time constant 20 ms
    fSlow   : LREAL;                // time constant 200 ms
END_VAR
VAR CONSTANT
    cCycle  : LREAL := 0.01;        // s
END_VAR
// ---------- Implementation ----------
GVL_Force.nControl := SHL(nFilter AND 16#0007, 2);                  // bits 2 to 4

fFast := fFast + (GVL_Force.fFz - fFast) * cCycle / (0.02 + cCycle);
fSlow := fSlow + (GVL_Force.fFz - fSlow) * cCycle / (0.2 + cCycle);
```

## 4. Limit with hysteresis and memory

```iecst
PROGRAM P_ForceLimit
VAR
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Term 1 (EK1200)^Term 3 (EL2008)^Channel 1^Output'}
    bLamp AT %Q* : BOOL;
    fLimit   : LREAL := 300.0;      // N
    fRelease : LREAL := 250.0;      // lower, so the lamp does not flicker
    bHigh    : BOOL;
    tonHigh  : TON;
    bStop    : BOOL;                // stays until bReset
    bReset   : BOOL;
    fPeak    : LREAL;
END_VAR
// ---------- Implementation ----------
IF ABS(GVL_Force.fFz) > fLimit THEN
    bHigh := TRUE;
ELSIF ABS(GVL_Force.fFz) < fRelease THEN
    bHigh := FALSE;
END_IF
tonHigh(IN := bHigh, PT := T#30MS); // a short knock is no reason to stop

IF tonHigh.Q OR NOT GVL_Force.nStatus.0 THEN
    bStop := TRUE;                  // also stop when the sensor is not ready
ELSIF bReset THEN
    bStop := FALSE;
    fPeak := 0.0;
END_IF
fPeak := MAX(fPeak, ABS(GVL_Force.fFz));
bLamp := bHigh;
```

> **Safety:** This limit protects the tool, not people. Protection of people needs a certified safety system.

## 5. Take the weight of the tool away

Tare is right only for one position of the robot. When the tool tilts, its weight moves from the Z axis to the X axis. With the angle you can calculate it.

```iecst
PROGRAM P_ToolWeight
VAR
    fTilt     : LREAL := 0.0;       // how far the robot tilts the tool, degrees
    fWeight   : LREAL := 20.0;      // weight of the tool, N
    fContactX : LREAL;              // force of the contact alone
    fContactZ : LREAL;
END_VAR
// ---------- Implementation ----------
// Gravity pulls down. In the axes of the sensor it turns with the tilt.
fContactZ := GVL_Force.fFz + fWeight * COS(fTilt * 3.14159265 / 180.0);
fContactX := GVL_Force.fFx - fWeight * SIN(fTilt * 3.14159265 / 180.0);
```

## 6. Press-fit with an axis

The axis moves down until it feels the part, presses until 400 N and checks how deep it went. Force **and** path together tell whether the part is good.

```mermaid
stateDiagram-v2
    [*] --> Down
    Down --> Press: force above 20 N
    Press --> Hold: 400 N or 30 mm
    Hold --> Up: 500 ms
    Up --> [*]
```

```iecst
PROGRAM P_PressFit
VAR
    Axis1   : AXIS_REF;
    fbPower : MC_Power;
    fbDown  : MC_MoveVelocity;
    fbHalt  : MC_Halt;
    fbUp    : MC_MoveAbsolute;
    nStep   : INT;
    fForce  : LREAL;                // N
    fTouch  : LREAL;                // position of the first contact
    fDepth  : LREAL;                // how far it was pressed in
    bOk     : BOOL;
    bNotOk  : BOOL;
    tonHold : TON;
END_VAR
// ---------- Implementation ----------
Axis1();
// Simulation: a spring from 60 mm on. On a real machine only: fForce := ABS(GVL_Force.fFz);
fForce := MAX(ABS(GVL_Force.fFz), (Axis1.NcToPlc.ActPos - 60.0) * 20.0);

fbPower(Axis := Axis1, Enable := TRUE, Enable_Positive := TRUE, Enable_Negative := TRUE);
tonHold(IN := nStep = 30, PT := T#500MS);

CASE nStep OF
    0:  // slowly down
        IF fbPower.Status THEN
            fbDown.Execute := TRUE;
            nStep := 10;
        END_IF
    10: // search the contact
        IF fForce > 20.0 THEN
            fTouch := Axis1.NcToPlc.ActPos;
            nStep  := 20;
        END_IF
    20: // press until 400 N, but not deeper than 30 mm
        fDepth := Axis1.NcToPlc.ActPos - fTouch;
        IF fForce >= 400.0 OR fDepth > 30.0 THEN
            bOk    := (fForce >= 400.0) AND (fDepth > 10.0);
            bNotOk := NOT bOk;
            fbDown.Execute := FALSE;
            fbHalt.Execute := TRUE;
            nStep := 30;
        END_IF
    30: // hold for a moment
        IF tonHold.Q THEN
            fbHalt.Execute := FALSE;
            fbUp.Execute   := TRUE;
            nStep := 40;
        END_IF
    40: // back up
        IF fbUp.Done THEN
            fbUp.Execute := FALSE;
            nStep := 50;
        END_IF
END_CASE

fbDown(Axis := Axis1, Velocity := 25.0, Direction := MC_Positive_Direction);
fbHalt(Axis := Axis1);
fbUp(Axis := Axis1, Position := 0.0, Velocity := 200.0);
```

## Working modes in one table

| You want | Filter and tare | Look at |
|---|---|---|
| find a contact | filter off or 2x, tare just before | a jump of the force |
| press with a set force | filter 4x, tare before each part | force and path |
| weigh | filter 16x, tare with the empty gripper | Fz, wait until it is calm |
| watch the process | filter fits to the cycle, tare once per shift | largest value |

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/40-force-torque-schunk-fts/~quiz). You see at once whether an answer is right, and why.

---

[← 39. Absolute encoder: Baumer EAL580-SC (EtherCAT)](39-encoder-baumer-eal580.md) | [All chapters](README.md) | [41. Servo drive: Leadshine EL7-EC400S and a 750 W motor →](41-servo-leadshine-el7.md)
