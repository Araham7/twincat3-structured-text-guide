# 41. Servo drive: Leadshine EL7-EC400S and a 750 W motor

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/41-servo-leadshine-el7.md) · Part 6: Real Devices

**On this page:**

- [Check first: do drive and motor fit?](#check-first-do-drive-and-motor-fit)
- [Install the ESI file](#install-the-esi-file)
- [The state machine](#the-state-machine)
- [Process data](#process-data)
- [One block for the state machine](#one-block-for-the-state-machine)
- [Try it here](#try-it-here)
- [The seven modes](#the-seven-modes)
- [The normal way: let the NC do it](#the-normal-way-let-the-nc-do-it)
- [Practice: scan and link](#practice-scan-and-link)
- [When it does not run](#when-it-does-not-run)
- [Quiz](#quiz)

---

A servo drive with EtherCAT follows the standard **CiA 402**. Whoever understands it can run drives of almost every maker. This chapter switches the drive on by hand, step by step, and tries all seven modes.

![Servo drive with its wiring and motor, own drawing](../book/devices/drive.webp)

The drive with its STO plug, encoder battery and 230 V side: breaker, line filter, contactor, earth. The circuit follows the EL7-ECS manual; the parts beside the drive are typical ones. It is a picture to learn from, not a plan to build from.

## Check first: do drive and motor fit?

| Device | Rated current | Peak current |
|---|---|---|
| Drive EL7-EC400S, 400 W | 2.5 A | 9.5 A |
| Drive EL7-EC750S, 750 W | 5.5 A | 16.6 A |
| Motor ELM2H-0750LA80, 750 W | 4.1 A | 13.4 A |

Both drives run on 200 to 240 V AC.

> **Careful:** The 400 in the name is the power in watts. A 750 W motor needs 4.1 A for its rated torque, but the EL7-EC400S gives only 2.5 A all the time. That is about 60 % of the torque (estimated from the two currents); above it the drive reports overload. The maker pairs this motor with the **EL7-EC750S**. Check the label on your drive.

Motor data (ELM2H-0750LA80F): flange 80 mm, 2.39 Nm rated, 7.17 Nm peak, 3000 rpm rated, 23-bit encoder. The last letter F of the motor means without brake, E with brake. In older drive names, F at the end meant "full functions" (EL7-EC400F); S is the newer series with STO.

> **Danger:** 230 V can kill. The capacitors stay charged after switching off. Wiring is work for an electrician, and the first run is done with an uncoupled motor shaft.

> **STO plug (CN6):** On top of the drive sits a small plug with jumper wires. It joins 24 V with STO1 and STO2. Without safety wiring it must stay in: if you take it out, the drive cuts the motor current and shows **Er 1c0** (603Fh = 16#8313). A turning motor then runs out slowly, and a hanging load can fall. In a real machine an emergency stop or safety relay takes the place of the jumpers. (EL7-ECS manual V1.1, chapters 2 and 9)

## Install the ESI file

The ESI file is an XML file that tells TwinCAT which process data and settings a device has. It belongs to the maker, so this guide links to it and does not copy it.

- Drive and downloads: [Leadshine EL7-EC750S](https://www.leadshine.com/product-detail/EL7-EC750S.html), all manuals: [Leadshine Manuals](https://www.leadshine.com/download/Manuals.html), software: [Leadshine Software](https://www.leadshine.com/download/Software.html)
- Manual: [EL7-ECS series (PDF)](https://www.leadshine.com/upfiles/downloads/8efffcb776a1e369e19c918b37ac029a_1788833384824.pdf)
- Take the XML file of the **EL7-ECS** series for a drive with S at the end, not the one of the older N series. If it is not on the page, the support of Leadshine sends it. For the N series the file is `EL7-ECN_V1.00.xml`, and the device is called **EL7-ECN** there.

Then in TwinCAT 3:

1. Close TwinCAT XAE.
2. Copy the `.xml` file to `C:\TwinCAT\3.1\Config\Io\EtherCAT`. With build 4026 the folder is `C:\ProgramData\Beckhoff\TwinCAT\3.1\Config\Io\EtherCAT`.
3. Open TwinCAT again, or choose **TwinCAT > EtherCAT Devices > Reload Device Descriptions**.
4. In Config mode, right-click **I/O > Devices** and choose **Scan**. The device must now appear with its own name and not as an unknown box.

## The state machine

A drive never jumps from off to on. It goes through states, and the PLC gives one command after the other in the **control word** (6040h). The answer stands in the **status word** (6041h).

```mermaid
flowchart TD
    A["Switch on disabled"] -->|"6040h = 6"| B["Ready to switch on"]
    B -->|"6040h = 7"| C["Switched on"]
    C -->|"6040h = 15"| D["Operation enabled<br/>motor holds"]
    D -->|"6040h = 0"| A
    D -->|"error"| E["Fault"]
    E -->|"bit 7: FALSE to TRUE"| A
```

| State | Status word AND mask | Next control word |
|---|---|---|
| Switch on disabled | 16#4F: 16#40 | 6 |
| Ready to switch on | 16#6F: 16#21 | 7 |
| Switched on | 16#6F: 16#23 | 15 |
| Operation enabled | 16#6F: 16#27 | 15 |
| Quick stop | 16#6F: 16#07 | 0 |
| Fault | 16#4F: 16#08 | 16#80, a rising edge |

## Process data

10 000 units are one turn of the motor (6092h:01, the default). Speed is in units per second, torque in 0.1 % of the rated torque.

| To the drive | Name | Type |
|---|---|---|
| 6040h | Control word | UINT |
| 6060h | Modes of operation | SINT |
| 607Ah | Profile target position | DINT |
| 60FFh | Target velocity | DINT |
| 6071h | Target Torque | INT |

| From the drive | Name | Type |
|---|---|---|
| 6041h | Status word | UINT |
| 6061h | Modes of operation display | SINT |
| 6064h | Actual motor position | DINT |
| 606Ch | Actual motor velocity | DINT |
| 6077h | Actual motor torque | INT |
| 603Fh | Last error code | UINT |

The names are those of the ESI file. Without your help the drive sends and receives only this:

| Set | Content without changes |
|---|---|
| 1600h Receive PDO 1 | 6040h, 607Ah, 60B8h (touch probe): enough for NC and CSP |
| 1601h Receive PDO 2 | 6040h, 60FFh, 60B2h, 6060h: for speed |
| 1602h Receive PDO 3 | 6040h, 6071h, 6087h, 6060h: for torque |
| 1603h Receive PDO 4 | 6040h, 6098h, 6099h, 609Ah, 607Ch, 6060h: for homing |
| 1A00h Transmit PDO 1 | 603Fh, 6041h, 6061h, 60F4h, 6077h, 6064h, 60B9h, 60BAh, 60FDh |

This chapter tries all modes with one program, so it needs more. In the tab **Process Data**:

1. **Receive PDO 1**: take 60B8h out, add 6060h, 60FFh, 6071h, 6081h, 6083h, 6084h and 6087h. One set holds at most 10 entries.
2. **Receive PDO 4**: switch it on as well and take 6040h and 6060h out, because they are already in the first set.
3. **Transmit PDO 1**: add 606Ch as the tenth entry.

> **Important:** The ESI file writes mode 8 (CSP) into 6060h at each start. If 6060h is not in the process data, the drive stays in CSP, whatever your program wants.

```iecst
// GVL_Drive
{attribute 'qualified_only'}
VAR_GLOBAL
    // 10 000 units = one turn of the motor
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Transmit PDO 1^Status word'}
    nStatus AT %I* : UINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Transmit PDO 1^Last error code'}
    nErrorCode AT %I* : UINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Transmit PDO 1^Modes of operation display'}
    nModeNow AT %I* : SINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Transmit PDO 1^Actual motor position'}
    nActPos AT %I* : DINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Transmit PDO 1^Actual motor velocity'}
    nActVel AT %I* : DINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Transmit PDO 1^Actual motor torque'}
    nActTorque AT %I* : INT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 1^Control word'}
    nControl AT %Q* : UINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 1^Modes of operation'}
    nMode AT %Q* : SINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 1^Profile target position'}
    nTargetPos AT %Q* : DINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 1^Target velocity'}
    nTargetVel AT %Q* : DINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 1^Target Torque'}
    nTargetTorque AT %Q* : INT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 4^Homing method'}
    nHomeMethod AT %Q* : SINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 4^Homing velocity (fast)'}
    nHomeFast AT %Q* : UDINT := 50000;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 4^Homing velocity (slow)'}
    nHomeSlow AT %Q* : UDINT := 10000;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 1^Profile target velocity'}
    nProfVel AT %Q* : UDINT := 100000;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 1^Profile target acceleration'}
    nProfAcc AT %Q* : UDINT := 500000;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 1^Profile target deceleration'}
    nProfDec AT %Q* : UDINT := 500000;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Receive PDO 1^Torque slope'}
    nTorqueSlope AT %Q* : UDINT := 1000;
END_VAR
```

## One block for the state machine

```iecst
TYPE E_DriveState :
(
    NotReady,
    SwitchOnDisabled,
    ReadyToSwitchOn,
    SwitchedOn,
    OperationEnabled,
    QuickStop,
    Fault
);
END_TYPE
```

```iecst
FUNCTION_BLOCK FB_Cia402
VAR_INPUT
    bEnable  : BOOL;
    bReset   : BOOL;
    nStatus  : UINT;                // 6041h
END_VAR
VAR_OUTPUT
    nControl : UINT;                // 6040h
    eState   : E_DriveState;
    bOn      : BOOL;                // the motor is controlled
    bFault   : BOOL;
END_VAR
VAR
    fbReset  : R_TRIG;
    wStatus  : WORD;
END_VAR
// ---------- Implementation ----------
wStatus := UINT_TO_WORD(nStatus);
fbReset(CLK := bReset);

// 1. Status word: which state is it?
IF (wStatus AND 16#004F) = 16#0008 THEN
    eState := E_DriveState.Fault;
ELSIF (wStatus AND 16#004F) = 16#0040 THEN
    eState := E_DriveState.SwitchOnDisabled;
ELSIF (wStatus AND 16#006F) = 16#0021 THEN
    eState := E_DriveState.ReadyToSwitchOn;
ELSIF (wStatus AND 16#006F) = 16#0023 THEN
    eState := E_DriveState.SwitchedOn;
ELSIF (wStatus AND 16#006F) = 16#0027 THEN
    eState := E_DriveState.OperationEnabled;
ELSIF (wStatus AND 16#006F) = 16#0007 THEN
    eState := E_DriveState.QuickStop;
ELSE
    eState := E_DriveState.NotReady;
END_IF

// 2. Control word: one step nearer to the goal
nControl := 0;
CASE eState OF
    E_DriveState.Fault:
        IF fbReset.Q THEN
            nControl := 16#0080;    // bit 7: reset the fault
        END_IF
    E_DriveState.SwitchOnDisabled:
        IF bEnable THEN
            nControl := 16#0006;    // Shutdown command
        END_IF
    E_DriveState.ReadyToSwitchOn:
        IF bEnable THEN
            nControl := 16#0007;    // Switch on
        END_IF
    E_DriveState.SwitchedOn, E_DriveState.OperationEnabled:
        IF bEnable THEN
            nControl := 16#000F;    // Enable operation
        END_IF
END_CASE

bOn    := eState = E_DriveState.OperationEnabled;
bFault := eState = E_DriveState.Fault;
```

## Try it here

Press **Run** at any program on this page. The device opens beside the code with a 3D model, its live process data and controls: you see the bits of both words, can brake the shaft and trigger a fault.

> **Careful:** The simulated device was written from the public manual, for learning. Before you use a real one, compare the names, units and defaults with the manual and the ESI file of your version.

## The seven modes

| Mode (6060h) | Who makes the path? | You give |
|---|---|---|
| 1 PP | drive | target, speed, ramps |
| 3 PV | drive | speed |
| 4 PT | drive | torque |
| 6 HM | drive | method of homing |
| 8 CSP | PLC or NC | a new position in every cycle |
| 9 CSV | PLC or NC | a new speed in every cycle |
| 10 CST | PLC or NC | a new torque in every cycle |

### PP: drive to a position

The handshake is what most beginners miss: bit 4 of the control word goes TRUE, the drive answers with bit 12 of the status word, then bit 4 goes back to FALSE. "Target reached" is bit 10. With bit 6 the target is relative, with bit 5 a new target replaces the running one at once.

```iecst
PROGRAM P_ModePP
VAR
    fbDrive : FB_Cia402;
    bEnable : BOOL := TRUE;
    bReset  : BOOL;
    nStep   : INT;
    nGoal   : DINT := 50000;        // five turns
    tonWait : TON;
END_VAR
// ---------- Implementation ----------
fbDrive(bEnable := bEnable, bReset := bReset, nStatus := GVL_Drive.nStatus);
GVL_Drive.nMode    := 1;            // PP
GVL_Drive.nControl := fbDrive.nControl;
tonWait(IN := nStep = 30, PT := T#1S);

IF NOT fbDrive.bOn THEN
    nStep := 0;
ELSE
    CASE nStep OF
        0:  // give the target, then raise bit 4
            GVL_Drive.nTargetPos := nGoal;
            nStep := 10;
        10:
            GVL_Drive.nControl.4 := TRUE;
            IF GVL_Drive.nStatus.12 THEN    // the drive has taken it
                nStep := 20;
            END_IF
        20: // bit 4 is FALSE again, wait for "target reached"
            IF NOT GVL_Drive.nStatus.12 AND GVL_Drive.nStatus.10 THEN
                nStep := 30;
            END_IF
        30:
            IF tonWait.Q THEN
                nGoal := 50000 - nGoal;     // there and back
                nStep := 0;
            END_IF
    END_CASE
END_IF
```

### PV: turn with a speed

For pumps, fans and conveyors. The drive makes the ramps with 6083h and 6084h.

```iecst
PROGRAM P_ModePV
VAR
    fbDrive  : FB_Cia402;
    bEnable  : BOOL := TRUE;
    bReset   : BOOL;
    fSetRpm  : LREAL := 300.0;      // change it while it runs
    fActRpm  : LREAL;
    bAtSpeed : BOOL;
END_VAR
// ---------- Implementation ----------
fbDrive(bEnable := bEnable, bReset := bReset, nStatus := GVL_Drive.nStatus);
GVL_Drive.nMode      := 3;          // PV
GVL_Drive.nControl   := fbDrive.nControl;
GVL_Drive.nTargetVel := LREAL_TO_DINT(fSetRpm / 60.0 * 10000.0);    // units per second

fActRpm  := DINT_TO_LREAL(GVL_Drive.nActVel) / 10000.0 * 60.0;
bAtSpeed := fbDrive.bOn AND GVL_Drive.nStatus.10;
```

### PT: push with a torque

For winding or for screwing. **Nothing limits the speed when there is no load.** Run it and watch the speed grow; then put load on the shaft with the slider.

```iecst
PROGRAM P_ModePT
VAR
    fbDrive    : FB_Cia402;
    bEnable    : BOOL := TRUE;
    bReset     : BOOL;
    fSetTorque : LREAL := 8.0;      // percent of the rated torque
    fActTorque : LREAL;
    fActRpm    : LREAL;
END_VAR
// ---------- Implementation ----------
fbDrive(bEnable := bEnable AND ABS(fActRpm) < 2500.0, bReset := bReset, nStatus := GVL_Drive.nStatus);
GVL_Drive.nMode         := 4;       // PT
GVL_Drive.nControl      := fbDrive.nControl;
GVL_Drive.nTorqueSlope  := 100;     // 10 % per second
GVL_Drive.nTargetTorque := LREAL_TO_INT(fSetTorque * 10.0);         // unit 0.1 %

fActTorque := INT_TO_LREAL(GVL_Drive.nActTorque) / 10.0;
fActRpm    := DINT_TO_LREAL(GVL_Drive.nActVel) / 10000.0 * 60.0;
```

### HM: find the zero point

Methods in the simulator: 17 and 18 (limit switch), 33 and 34 (next index pulse of the encoder), 35 and 37 (the present place is zero). The drive knows more, see its manual.

```iecst
PROGRAM P_ModeHM
VAR
    fbDrive  : FB_Cia402;
    bEnable  : BOOL := TRUE;
    bReset   : BOOL;
    nMethod  : SINT := 33;          // 33: next index pulse in minus direction
    bStart   : BOOL := TRUE;
    bHomed   : BOOL;
    bFailed  : BOOL;
END_VAR
// ---------- Implementation ----------
fbDrive(bEnable := bEnable, bReset := bReset, nStatus := GVL_Drive.nStatus);
GVL_Drive.nMode       := 6;         // HM
GVL_Drive.nHomeMethod := nMethod;
GVL_Drive.nControl    := fbDrive.nControl;

IF fbDrive.bOn AND GVL_Drive.nModeNow = 6 AND bStart THEN
    GVL_Drive.nControl.4 := TRUE;   // keep it TRUE until homing is over
    IF GVL_Drive.nStatus.13 THEN
        bFailed := TRUE;
        bStart  := FALSE;
    ELSIF GVL_Drive.nStatus.12 AND GVL_Drive.nStatus.10 THEN
        bHomed := TRUE;             // here nActPos is 0
        bStart := FALSE;
    END_IF
END_IF
```

### CSP: a new position in every cycle

TwinCAT NC uses this mode. The most dangerous mistake: switching on while the target is still 0. The motor then jumps with full power. So copy the actual position into the target as long as the drive is off.

```iecst
PROGRAM P_ModeCSP
VAR
    fbDrive : FB_Cia402;
    bEnable : BOOL := TRUE;
    bReset  : BOOL;
    nBase   : DINT;                 // the place where we switched on
    fPhase  : LREAL;
    nLag    : DINT;
END_VAR
VAR CONSTANT
    cCycle  : LREAL := 0.01;        // cycle time of the task in s
END_VAR
// ---------- Implementation ----------
fbDrive(bEnable := bEnable, bReset := bReset, nStatus := GVL_Drive.nStatus);
GVL_Drive.nMode    := 8;            // CSP
GVL_Drive.nControl := fbDrive.nControl;

IF fbDrive.bOn AND GVL_Drive.nModeNow = 8 THEN
    fPhase := fPhase + 2.0 * 3.14159265 * 0.25 * cCycle;            // 0.25 Hz
    GVL_Drive.nTargetPos := nBase + LREAL_TO_DINT(20000.0 * (1.0 - COS(fPhase)));
ELSE
    // IMPORTANT: before switching on, target = actual, otherwise the motor jumps
    nBase  := GVL_Drive.nActPos;
    fPhase := 0.0;
    GVL_Drive.nTargetPos := GVL_Drive.nActPos;
END_IF
nLag := GVL_Drive.nTargetPos - GVL_Drive.nActPos;
```

### CSV: a new speed in every cycle

```iecst
PROGRAM P_ModeCSV
VAR
    fbDrive : FB_Cia402;
    bEnable : BOOL := TRUE;
    bReset  : BOOL;
    fSetRpm : LREAL := 600.0;
    fRamp   : LREAL;                // the drive has no ramp here, so the PLC makes one
END_VAR
VAR CONSTANT
    cStep   : LREAL := 5.0;         // rpm per cycle
END_VAR
// ---------- Implementation ----------
fbDrive(bEnable := bEnable, bReset := bReset, nStatus := GVL_Drive.nStatus);
GVL_Drive.nMode    := 9;            // CSV
GVL_Drive.nControl := fbDrive.nControl;

IF fbDrive.bOn THEN
    fRamp := LIMIT(fRamp - cStep, fSetRpm, fRamp + cStep);
ELSE
    fRamp := 0.0;
END_IF
GVL_Drive.nTargetVel := LREAL_TO_DINT(fRamp / 60.0 * 10000.0);
```

### CST: a new torque in every cycle

Here the speed controller is in the PLC. Put load on the shaft: the torque rises until the speed is right again.

```iecst
PROGRAM P_ModeCST
VAR
    fbDrive : FB_Cia402;
    bEnable : BOOL := TRUE;
    bReset  : BOOL;
    fSetRpm : LREAL := 200.0;
    fActRpm : LREAL;
    fError  : LREAL;
    fSum    : LREAL;
    fTorque : LREAL;                // %
END_VAR
// ---------- Implementation ----------
fbDrive(bEnable := bEnable, bReset := bReset, nStatus := GVL_Drive.nStatus);
GVL_Drive.nMode    := 10;           // CST
GVL_Drive.nControl := fbDrive.nControl;
fActRpm := DINT_TO_LREAL(GVL_Drive.nActVel) / 10000.0 * 60.0;

// our own speed controller: the PLC decides about the torque
IF fbDrive.bOn THEN
    fError  := fSetRpm - fActRpm;
    fSum    := LIMIT(-30.0, fSum + fError * 0.0005, 30.0);
    fTorque := LIMIT(-50.0, fError * 0.05 + fSum, 50.0);
ELSE
    fSum    := 0.0;
    fTorque := 0.0;
END_IF
GVL_Drive.nTargetTorque := LREAL_TO_INT(fTorque * 10.0);
```

## The normal way: let the NC do it

In a real project you rarely write the control word yourself. TwinCAT offers to create an NC axis when it scans a CiA 402 drive. Then set the mode CSP, the scaling (distance of one turn divided by 10 000) and use the `MC_` blocks of [chapter 27](27-motion-control.md).

```mermaid
flowchart LR
    A["MC_MoveAbsolute"] --> B["NC axis<br/>new position every 2 ms"]
    B --> C["607Ah<br/>mode CSP"]
    C --> D["Drive and motor"]
    D --> E["6064h<br/>real position"]
    E --> B
```

### Scaling: where and how

TwinCAT does not know your gearbox. You type two numbers in yourself, at **MOTION > NC-Task 1 SAF > Axes > Axis 1 > Enc > Parameter**, with the unit of the axis set to **Degree**:

```text
Scaling Factor Numerator   = 360 / gear ratio
Scaling Factor Denominator = 10000
```

10000 is what the EL7 counts in one turn of the motor (object 6092h:01).

| Gearbox | Numerator | Denominator |
|---|---|---|
| none | 360 | 10000 |
| 5:1 | 72 | 10000 |
| 10:1 | 36 | 10000 |

**Example with 5:1:** the motor turns 5 times while the output turns once. One motor turn is 360 / 5 = 72 degrees at the output. For 90 degrees TwinCAT then sends 90 / 72 * 10000 = 12500 units.

## Practice: scan and link

Now do it yourself, without hardware: Config mode, **Scan** (or Add New Item by hand), NC axis, scaling, link to `AXIS_REF`, Activate Configuration, Login, Start. Choose no gearbox, 5:1 or 10:1 and type the scaling in yourself.

[Open the practice](https://araham7.github.io/twincat3-structured-text-guide/#en/41-servo-leadshine-el7 "Scan drv")

A wrong number is allowed: the table shows the angle the shaft really reaches. The scan and the drive are simulated.

## Practice: pull the STO plug

The green plug can be pulled in the simulator. Open the drive beside a running program and press **Pull the STO plug**, or tap the plug in the picture.

| What is without 24 V | Display | 603Fh | How it goes away |
|---|---|---|---|
| STO1 and STO2 (plug pulled) | Er 1C0 | 16#8313 | by itself, about 0.2 s after the plug is back |
| only STO1 | Er 1C1 | 16#8314 | wire back, then a fault reset |
| only STO2 | Er 1C2 | 16#8315 | wire back, then a fault reset |

In the simulator the load only slows the motor down, it does not fall.

**Look closely at Er 1C0.** The fault goes away without a reset. If `bEnable` of `FB_Cia402` is still TRUE, the motor starts again as soon as the plug is back. This block stops that: after a fault, `bEnable` must go to FALSE and to TRUE again.

```iecst
FUNCTION_BLOCK FB_EnableOnce
VAR_INPUT
    bEnable : BOOL;
    bFault  : BOOL;                 // bFault of FB_Cia402
END_VAR
VAR_OUTPUT
    bArmed  : BOOL;                 // goes to bEnable of FB_Cia402
END_VAR
VAR
    fbStart : R_TRIG;
END_VAR
// ---------- Implementation ----------
fbStart(CLK := bEnable);
bArmed := (bArmed OR fbStart.Q) AND bEnable AND NOT bFault;
```

```iecst
fbEnable(bEnable := bEnable, bFault := fbCia.bFault);
fbCia(bEnable := fbEnable.bArmed, bReset := bReset, nStatus := GVL_Drive.nStatus);
```

> **Careful:** Do not pull the plug of a real drive by hand while the motor turns. The manual tests STO with switches in the wires. Begin without a load. An emergency stop needs a safety relay or TwinSAFE, not PLC code alone.

## When it does not run

| What you see | Look here |
|---|---|
| stays in "Switch on disabled" | STO plug (CN6), mains voltage, control word is not linked |
| Fault again after each reset | the cause is still there: read 603Fh and the display |
| switched on, but no movement in PP | bit 4 was not FALSE between two targets, or 6081h is 0 |
| jump when switching on in CSP | target was not equal to the actual position |
| error 8313h to 8315h | STO: no 24 V at CN6, see the practice above |
| error 8611h | the motor cannot follow: blocked, ramp too steep, drive too small |

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/41-servo-leadshine-el7/~quiz). You see at once whether an answer is right, and why.

---

[← 40. Force/torque sensor: SCHUNK FTS 070 with interface box FTS IFB-EC](40-force-torque-schunk-fts.md) | [All chapters](README.md) | [42. SEW MOVIDRIVE modular: drives for a robot with 1 to 4 axes →](42-sew-movidrive-modular.md)
