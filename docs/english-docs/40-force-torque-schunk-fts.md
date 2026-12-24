# 40. Force/torque sensor: SCHUNK FTS 070 with interface box FTS IFB-EC

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/40-force-torque-schunk-fts.md) · Part 6: Real Devices

**On this page:**

- [The two devices](#the-two-devices)
- [Connect everything](#connect-everything)
- [What the lamps say](#what-the-lamps-say)
- [Install the ESI file](#install-the-esi-file)
- [Process data](#process-data)
- [How a command works](#how-a-command-works)
- [Practice: scan and link](#practice-scan-and-link)
- [Try it here](#try-it-here)
- [1. Read the forces](#1-read-the-forces)
- [2. Tare: the load now is zero](#2-tare-the-load-now-is-zero)
- [3. Filter: calm or fast](#3-filter-calm-or-fast)
- [4. Limit with hysteresis and memory](#4-limit-with-hysteresis-and-memory)
- [5. Store a tool in the box](#5-store-a-tool-in-the-box)
- [6. Take the weight of the tool away](#6-take-the-weight-of-the-tool-away)
- [7. Say what is wrong](#7-say-what-is-wrong)
- [8. Press-fit with an axis](#8-press-fit-with-an-axis)
- [Working modes in one table](#working-modes-in-one-table)
- [If it does not work](#if-it-does-not-work)
- [The SCHUNK Control Center over EtherCAT](#the-schunk-control-center-over-ethercat)
- [Sources](#sources)
- [Quiz](#quiz)

---

The sensor sits between the robot and the gripper. It feels every push and every twist, in all directions: three forces and three torques. The interface box beside it turns these signals into numbers for EtherCAT.

![Interface box, cable and sensor, own drawing](../book/devices/ifb.webp)

## The two devices

| | Sensor FTS 070-1200-28 | Interface box FTS IFB-EC |
|---|---|---|
| Order number | 1598247 | 1603604 |
| Job | measures | calculates, filters, talks EtherCAT |
| Size | 70 mm wide, 42 mm high | 32.5 mm wide, 105.5 mm high, 84 mm deep |
| Weight | 0.36 kg | 0.22 kg |
| Place | on the robot | 35 mm rail in the cabinet |
| Supply | from the box | 12 / 24 / 48 V, 0.4 / 0.2 / 0.1 A |

| The sensor measures | |
|---|---|
| Fx, Fy | &plusmn;500 N |
| Fz | &plusmn;1200 N |
| Mx, My, Mz | &plusmn;28 Nm |
| Accuracy | better than 1 % of the end value, at 22 &deg;C |
| New values | up to 1000 per second |
| Protection | IP67 |

The name tells the size: 070 = 70 mm, 1200 = Fz in N, 28 = torque in Nm. Any FTS sensor works with any interface box, so a spare box needs no calibration.

```mermaid
flowchart LR
    A["FTS 070<br/>strain gauges"] -->|FTS C-M8-M12-15| B["Interface box<br/>FTS IFB-EC"]
    B -->|EtherCAT| C["PLC"]
```

## Connect everything

From top to bottom, the front of the box has:

| On the box | What goes there |
|---|---|
| ANT | nothing; only for the optional Bluetooth antenna |
| SENSOR (M12) | the sensor cable. Its other end, M8, goes on the sensor |
| IN (RJ45) | network cable from the PC or from the device before |
| OUT (RJ45) | network cable to the next device; empty if this is the last one |
| 24V / GND | supply, wires up to 2 mm&sup2; |

The sensor cable M8 to M12 comes in fixed lengths:

| Name | Length | Order number |
|---|---|---|
| FTS C-M8-M12-2 | 2 m | 1620893 |
| FTS C-M8-M12-5 | 5 m | 1608054 |
| FTS C-M8-M12-10 | 10 m | 1608056 |
| FTS C-M8-M12-15 | 15 m | 1608058 |
| FTS C-M8-M12-30 | 30 m | 1608070 |

This chapter and the 3D model use the **FTS C-M8-M12-15**. It is 15 m long, 6 mm thick, shielded and suitable for energy chains ([SCHUNK](https://schunk.com/us/en/gripping-systems/accessories/sensor-cable-fts/fts-c-m8-m12-15/p/000000000001608058)).

![Sensor cable FTS C-M8-M12-15, own drawing](../book/devices/fts_cable.webp)

1. Switch the supply of the box off.
2. Push the **M8** plug (6 pins) on the sensor. It has a key, so it fits in one position only. Then tighten the ring.
3. Lay the cable to the cabinet and connect the **M12** plug to the socket **SENSOR** of the box.
4. Switch the supply on. When the lamp **COM** is green, sensor and box talk.

- Cables may be plugged together, but not longer than 30 m.
- Tighten the plugs with at most 0.8 Nm.
- Connect the functional earth, otherwise motors nearby disturb the values.
- Lay the cable of a moving robot with a loop and never let it pull on the sensor: the sensor would measure that too.

## What the lamps say

| Lamp | Good | Something is wrong |
|---|---|---|
| SYS | green: the box has started | off: no supply |
| RDY | off | yellow flashing: call the service |
| COM | green: box and sensor talk | off: check the sensor cable |
| STATUS, RUN/MS | green | red: serious error; green and red in turn: diagnosis or firmware update |
| ERR/NS | green: OPERATIONAL; flashing green: on the way there | red flashing: wrong configuration; two red flashes: the PLC stopped sending |
| LINK / ACT | green / flashing | off: check the network cable |

## Install the ESI file

The ESI file is an XML file that tells TwinCAT which process data and settings a device has. It belongs to the maker, so this guide links to it and does not copy it.

- Interface box, tab Downloads: [SCHUNK FTS IFB-EC](https://schunk.com/us/en/automation-technology/accessories/interface-box-fts-ifb/fts-ifb-ec/p/000000000001603604)
- Sensor: [SCHUNK FTS 070-1200-28](https://schunk.com/us/en/automation-technology/force/torque-sensors/fts/fts-070-1200-28/p/000000000001598247)
- Software for settings (SCHUNK Control Center): [schunk.com/downloads-software](https://schunk.com/downloads-software)

Then in TwinCAT 3:

1. Close TwinCAT XAE.
2. Copy the `.xml` file to `C:\TwinCAT\3.1\Config\Io\EtherCAT`. With build 4026 the folder is `C:\ProgramData\Beckhoff\TwinCAT\3.1\Config\Io\EtherCAT`.
3. Open TwinCAT again, or choose **TwinCAT > EtherCAT Devices > Reload Device Descriptions**.
4. In Config mode, right-click **I/O > Devices** and choose **Scan**. The device must now appear with its own name and not as an unknown box.

The file is called `SCHUNK_FTS_ESI_v2.3.0.xml`. In the list of devices you find the box under **SCHUNK SE & Co. KG** as **SCHUNK FTS V2.3**. The number must fit the firmware of the box.

## Process data

The box sends 34 bytes to the PLC and receives 6 bytes. This is the real layout from the commissioning instructions 1674269-EC (firmware 2.3) and the ESI file V2.3.0.

| To the PLC | Type | Meaning |
|---|---|---|
| Status Double Word | UDINT | status bits, table below |
| Sample Counter | UINT | normally grows by 2 with each new value; 1 or 3 is also fine |
| Fx, Fy, Fz, Tx, Ty, Tz | 6 x DINT | value x 1000: 12 345 means 12.345 N |
| Debug | DINT | not used |

| From the PLC | Type | Meaning |
|---|---|---|
| Command Word | WORD | bit 0 tare, bit 1 reset tare, bit 14 release control, bit 15 restart; only one bit at a time |
| Tool Settings Number | UINT | 0 to 3: which stored tool is used |
| Noise Reduction Filter Number | UINT | 0 to 4: mean of 1, 2, 4, 8 or 16 values |

| Status bit | Meaning |
|---|---|
| 0 | ready for operation |
| 1 | the fieldbus has control |
| 2 | process data not valid |
| 3 | command error, for example two bits together |
| 4 | **changes** when a command is done |
| 5 | tool or filter number not allowed |
| 6 | **changes** when a new number is accepted |
| 7 | temperature out of range |
| 8 | hardware error |
| 9 | mechanical overload |
| 10 | your own limit was passed |
| 11 | the firmware of sensor and box does not match |

Status bit 2 (not valid) comes while the tool settings are unlocked, after a hardware error, after an overload and when the temperature is out of range.

> **The names:** These are the names of the ESI file V2.3.0. Older files use others, for example "Status Bits" and "FT Sensor". If yours differ, change only the links in the list below; the programs stay the same. SCHUNK says Tx, Ty, Tz for the torques; this guide writes Mx, My, Mz in the programs.

The ESI file offers no distributed clock (DC). So the box measures in its own rhythm, and the **Sample Counter** tells you whether a value is new.

```iecst
// GVL_Force
{attribute 'qualified_only'}
VAR_GLOBAL
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (SCHUNK FTS V2.3)^TxPDO^Status Double Word'}
    nStatus AT %I* : DWORD;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (SCHUNK FTS V2.3)^TxPDO^Sample Counter'}
    nCounter AT %I* : UINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (SCHUNK FTS V2.3)^TxPDO^Fx'}
    nFx AT %I* : DINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (SCHUNK FTS V2.3)^TxPDO^Fy'}
    nFy AT %I* : DINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (SCHUNK FTS V2.3)^TxPDO^Fz'}
    nFz AT %I* : DINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (SCHUNK FTS V2.3)^TxPDO^Tx'}
    nMx AT %I* : DINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (SCHUNK FTS V2.3)^TxPDO^Ty'}
    nMy AT %I* : DINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (SCHUNK FTS V2.3)^TxPDO^Tz'}
    nMz AT %I* : DINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (SCHUNK FTS V2.3)^RxPDO^Command Word'}
    nControl AT %Q* : WORD;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (SCHUNK FTS V2.3)^RxPDO^Tool Settings Number'}
    nToolNo AT %Q* : UINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 6 (SCHUNK FTS V2.3)^RxPDO^Noise Reduction Filter Number'}
    nFilterNo AT %Q* : UINT;
END_VAR
```

## How a command works

The box answers a command by **changing** status bit 4, from 0 to 1 or from 1 to 0. So the PLC first remembers the bit, then sets the command, waits until the bit is different, and takes the command back.

```mermaid
sequenceDiagram
    participant P as PLC
    participant B as Interface box
    P->>P: remember status bit 4
    P->>B: control bit 0 = TRUE (tare)
    B->>B: mean of 10 values
    B->>P: status bit 4 changes
    P->>B: control word = 0
```

This block does all that, and it also divides the values by 1000 and watches the counter. All programs of this chapter use it.

```iecst
FUNCTION_BLOCK FB_Fts
VAR_INPUT
    bTare   : BOOL;                 // edge: the present load is the new zero
    bClear  : BOOL;                 // edge: back to the real values
    nTool   : UINT;                 // tool setting, 0 to 3
    nFilter : UINT;                 // mean of 0 = 1, 1 = 2, 2 = 4, 3 = 8, 4 = 16 values
END_VAR
VAR_OUTPUT
    fFx, fFy, fFz : LREAL;          // N
    fMx, fMy, fMz : LREAL;          // Nm
    bValid    : BOOL;               // only then use the values
    bOverload : BOOL;               // mechanical limit passed
    bLimit    : BOOL;               // own limit passed
    bBusy     : BOOL;
    bError    : BOOL;
END_VAR
VAR
    fbTare    : R_TRIG;
    fbClear   : R_TRIG;
    tonWait   : TON;
    tonDead   : TON;
    bOld      : BOOL;
    nLast     : UINT;
END_VAR
VAR CONSTANT
    cScale    : LREAL := 1000.0;    // parameter 3021h:01
END_VAR
// ---------- Implementation ----------
fFx := DINT_TO_LREAL(GVL_Force.nFx) / cScale;
fFy := DINT_TO_LREAL(GVL_Force.nFy) / cScale;
fFz := DINT_TO_LREAL(GVL_Force.nFz) / cScale;
fMx := DINT_TO_LREAL(GVL_Force.nMx) / cScale;
fMy := DINT_TO_LREAL(GVL_Force.nMy) / cScale;
fMz := DINT_TO_LREAL(GVL_Force.nMz) / cScale;

// the counter must run, otherwise the values are old
tonDead(IN := GVL_Force.nCounter = nLast, PT := T#100MS);
nLast     := GVL_Force.nCounter;
bValid    := GVL_Force.nStatus.0 AND GVL_Force.nStatus.1 AND NOT GVL_Force.nStatus.2 AND NOT tonDead.Q;
bOverload := GVL_Force.nStatus.9;
bLimit    := GVL_Force.nStatus.10;

GVL_Force.nToolNo   := nTool;
GVL_Force.nFilterNo := nFilter;

// a command: set one bit, wait until status bit 4 changes, take the bit back
fbTare(CLK := bTare);
fbClear(CLK := bClear);
IF NOT bBusy THEN
    IF fbTare.Q OR fbClear.Q THEN
        bOld   := GVL_Force.nStatus.4;
        bBusy  := TRUE;
        bError := FALSE;
        GVL_Force.nControl.0 := fbTare.Q;
        GVL_Force.nControl.1 := NOT fbTare.Q;       // never two bits together
    END_IF
ELSIF GVL_Force.nStatus.4 <> bOld OR tonWait.Q THEN
    bError := GVL_Force.nStatus.4 = bOld;           // no answer
    bBusy  := FALSE;
    GVL_Force.nControl := 0;
END_IF
tonWait(IN := bBusy, PT := T#500MS);
```

> **Important:** Send zero in the control word while the box starts. A bit that is already set at power-on is not a clean command.

## Practice: scan and link

Try the way from the empty project to the first force value, without hardware: Config mode, **Scan** (or Add New Item by hand), link the variables, Activate Configuration, Login, Start.

[Open the practice](https://araham7.github.io/twincat3-structured-text-guide/#en/40-force-torque-schunk-fts "Scan fts")

The sensor is no drive, so it needs no NC axis. Forces and status go to variables with `AT %I*`, the command word comes from a variable with `AT %Q*`. Swap Fx and Fz once, or leave out the command word, and see what happens. The scan and the device are simulated.

## Try it here

Press **Run** at any program on this page. The device opens beside the code with a 3D model, its live process data and controls: push and twist the sensor with the sliders. The buttons above the model show the sensor, everything connected, the interface box alone (with its lamps) and the cable; below stand all status and control bits.

> **Careful:** The simulated device was written from the public manual, for learning. Before you use a real one, compare the names, units and defaults with the manual and the ESI file of your version.

## 1. Read the forces

The size of the whole force follows from Pythagoras. More important than one number is the question how near you are to the end of the range.

```iecst
PROGRAM P_ForceRead
VAR
    fbFts    : FB_Fts;
    fForce   : LREAL;               // size of the whole force, N
    fSide    : LREAL;               // across the flange, N
    fPercent : LREAL;               // use of the measuring range
END_VAR
// ---------- Implementation ----------
fbFts();

IF fbFts.bValid THEN
    fSide  := SQRT(EXPT(fbFts.fFx, 2) + EXPT(fbFts.fFy, 2));
    fForce := SQRT(EXPT(fSide, 2) + EXPT(fbFts.fFz, 2));

    fPercent := MAX(ABS(fbFts.fFx) / 500.0, ABS(fbFts.fFy) / 500.0, ABS(fbFts.fFz) / 1200.0,
                    ABS(fbFts.fMx) / 28.0, ABS(fbFts.fMy) / 28.0, ABS(fbFts.fMz) / 28.0) * 100.0;
END_IF
```

> **Important:** A force that acts far away from the sensor makes a large torque: 200 N at a distance of 150 mm are 30 Nm, more than this sensor may measure. Overload can damage it for good.

## 2. Tare: the load now is zero

Like the button on kitchen scales. Tare when the gripper hangs free, and again after a tool change. The box takes the mean of 10 values, so nothing may move or touch the gripper at that moment.

```iecst
PROGRAM P_ForceTare
VAR
    fbFts  : FB_Fts;
    bTare  : BOOL;                  // button: set TRUE here
    bClear : BOOL;                  // button
    nDone  : UDINT;                 // commands that were carried out
    fbDone : F_TRIG;
END_VAR
// ---------- Implementation ----------
fbFts(bTare := bTare, bClear := bClear);

fbDone(CLK := fbFts.bBusy);
IF fbDone.Q AND NOT fbFts.bError THEN
    nDone := nDone + 1;
END_IF
IF fbFts.bBusy THEN                 // the button jumps back
    bTare  := FALSE;
    bClear := FALSE;
END_IF
```

## 3. Filter: calm or fast

Every filter makes the value calmer and later. For a display take a slow one. For stopping at a contact take a fast one. Switch **Noise** on in the page of the sensor and compare the two values in the Scope.

```iecst
PROGRAM P_ForceFilter
VAR
    fbFts   : FB_Fts;
    nFilter : UINT := 0;            // 0 to 4, try them all
    bWrong  : BOOL;                 // number not allowed, try 7
    fSlow   : LREAL;                // own filter in the PLC, 200 ms
END_VAR
VAR CONSTANT
    cCycle  : LREAL := 0.01;        // s
END_VAR
// ---------- Implementation ----------
fbFts(nFilter := nFilter);
bWrong := GVL_Force.nStatus.5;

fSlow := fSlow + (fbFts.fFz - fSlow) * cCycle / (0.2 + cCycle);
```

## 4. Limit with hysteresis and memory

```iecst
PROGRAM P_ForceLimit
VAR
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Term 1 (EK1200)^Term 3 (EL2008)^Channel 1^Output'}
    bLamp AT %Q* : BOOL;
    fbFts    : FB_Fts;
    fLimit   : LREAL := 300.0;      // N
    fRelease : LREAL := 250.0;      // lower, so the lamp does not flicker
    bHigh    : BOOL;
    tonHigh  : TON;
    bStop    : BOOL;                // stays until bReset
    bReset   : BOOL;
    fPeak    : LREAL;
END_VAR
// ---------- Implementation ----------
fbFts();

IF ABS(fbFts.fFz) > fLimit THEN
    bHigh := TRUE;
ELSIF ABS(fbFts.fFz) < fRelease THEN
    bHigh := FALSE;
END_IF
tonHigh(IN := bHigh, PT := T#30MS); // a short knock is no reason to stop

IF tonHigh.Q OR NOT fbFts.bValid THEN
    bStop := TRUE;                  // also stop when the values are not valid
ELSIF bReset THEN
    bStop := FALSE;
    fPeak := 0.0;
END_IF
fPeak := MAX(fPeak, ABS(fbFts.fFz));
bLamp := bHigh;
```

> **Safety:** This limit protects the tool, not people. Protection of people needs a certified safety system.

## 5. Store a tool in the box

The box keeps four **tool settings**, 0 to 3. Each one holds two things: where the tip of the tool is (the zero point for the torques), and your own limits. After a tool change the PLC only sends another number.

| Object | Content |
|---|---|
| 2060h:01 | unlock: TRUE before writing, FALSE after it |
| 2061h, 2063h, 2065h, 2067h | zero point of tool 0, 1, 2, 3; subindex 1 to 3: x, y, z in **metres**, 4 to 6: three angles in radians |
| 2062h, 2064h, 2066h, 2068h | limits of tool 0, 1, 2, 3; subindex 1 Fx upper, 2 Fx lower, 3 Fy upper ... 12 Tz lower |
| 3021h:01 | scaling, normally 1000 |
| 2035h:01, 2036h:01 | temperature now, and the highest one so far |
| 2031h:01 ... 12 | how often the sensor was overloaded (only on the real box, not in the simulator) |

> **Manual and file differ:** The manual counts the subindices from 0. The ESI file counts from 1, as EtherCAT does: subindex 0 is only the number of entries. So "Translation z" is 2063h:**03**, and not :02. Check it in the tab **CoE - Online** before you write.

While the settings are unlocked, the measured values are not valid (status bit 2). So never write them while the robot works.

```iecst
PROGRAM P_ToolSetting
VAR
    fbFts   : FB_Fts;
    fbWrite : FB_EcCoESdoWrite;
    nWrite  : INT := 1;             // 1 to 4 = being written, 5 = ready, 99 = error
    bUnlock : BOOL;
    fValue  : REAL;
    nIndex  : WORD;
    nSub    : BYTE;
    pSource : PVOID;
    nLength : UDINT;
    bUse    : BOOL := TRUE;         // TRUE = tool 1, FALSE = tool 0
END_VAR
// ---------- Implementation ----------
CASE nWrite OF
    1:  // unlock: the values are not valid from now on
        bUnlock := TRUE;
        nIndex := 16#2060; nSub := 1; pSource := ADR(bUnlock); nLength := SIZEOF(bUnlock);
    2:  // tool 1: the zero point is 150 mm further out, in metres
        fValue := 0.15;
        nIndex := 16#2063; nSub := 3; pSource := ADR(fValue); nLength := SIZEOF(fValue);
    3:  // tool 1: lower limit of Fz, sets status bit 10
        fValue := -300.0;
        nIndex := 16#2064; nSub := 6; pSource := ADR(fValue); nLength := SIZEOF(fValue);
    4:  // lock: the box saves and uses the values
        bUnlock := FALSE;
        nIndex := 16#2060; nSub := 1; pSource := ADR(bUnlock); nLength := SIZEOF(bUnlock);
END_CASE

IF nWrite >= 1 AND nWrite <= 4 THEN
    fbWrite(sNetId := '1.2.3.4.5.6', nSlaveAddr := 1006, nIndex := nIndex, nSubIndex := nSub,
        pSrcBuf := pSource, cbBufLen := nLength, bExecute := TRUE, tTimeout := T#2S);
    IF NOT fbWrite.bBusy THEN
        nWrite := SEL(fbWrite.bError, nWrite + 1, 99);
        fbWrite(bExecute := FALSE);
    END_IF
END_IF

fbFts(nTool := BOOL_TO_UINT(bUse AND nWrite = 5));
```

> **Careful:** If the tool zero point is exactly where the force acts, the torque shows 0, although the sensor itself feels a large one. So never judge the overload from these torques; status bit 9 watches the sensor itself.

Try it: press **Press from above** and **Push from the side**. With tool 1 the torque My changes, and Fz below -300 N sets status bit 10.

## 6. Take the weight of the tool away

Tare is right only for one position of the robot. When the tool tilts, its weight moves from the Z axis to the X axis. With the angle you can calculate it.

```iecst
PROGRAM P_ToolWeight
VAR
    fbFts     : FB_Fts;
    fTilt     : LREAL := 0.0;       // how far the robot tilts the tool, degrees
    fWeight   : LREAL := 20.0;      // weight of the tool, N
    fContactX : LREAL;              // force of the contact alone
    fContactZ : LREAL;
END_VAR
// ---------- Implementation ----------
fbFts();
// Gravity pulls down. In the axes of the sensor it turns with the tilt.
fContactZ := fbFts.fFz + fWeight * COS(fTilt * 3.14159265 / 180.0);
fContactX := fbFts.fFx - fWeight * SIN(fTilt * 3.14159265 / 180.0);
```

## 7. Say what is wrong

One text for the operator, the most serious reason first. The temperature comes as a parameter, not as process data.

```iecst
PROGRAM P_FtsCheck
VAR
    fbFts   : FB_Fts;
    fbRead  : FB_EcCoESdoRead;
    tonNext : TON;
    fTemp   : REAL;                 // inside the sensor, degrees C
    sText   : STRING(80);
END_VAR
// ---------- Implementation ----------
fbFts();

IF GVL_Force.nStatus.8 THEN
    sText := 'Hardware error: call the service';
ELSIF GVL_Force.nStatus.11 THEN
    sText := 'Sensor and box have different firmware';
ELSIF fbFts.bOverload THEN
    sText := 'Overload: the sensor may be damaged';
ELSIF GVL_Force.nStatus.7 THEN
    sText := 'Too hot or too cold';
ELSIF fbFts.bLimit THEN
    sText := 'Own limit passed';
ELSIF NOT fbFts.bValid THEN
    sText := 'Starting, unlocked, or no new values';
ELSE
    sText := 'Everything is fine';
END_IF

// the temperature every 2 seconds, parameter 2035h:01
fbRead(sNetId := '1.2.3.4.5.6', nSlaveAddr := 1006, nIndex := 16#2035, nSubIndex := 1,
    pDstBuf := ADR(fTemp), cbBufLen := SIZEOF(fTemp), bExecute := tonNext.Q, tTimeout := T#1S);
tonNext(IN := NOT tonNext.Q, PT := T#2S);
```

## 8. Press-fit with an axis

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
    fbFts   : FB_Fts;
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
fbFts();
// Simulation: a spring from 60 mm on. On a real machine only: fForce := ABS(fbFts.fFz);
fForce := MAX(ABS(fbFts.fFz), (Axis1.NcToPlc.ActPos - 60.0) * 20.0);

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
| find a contact | filter 0 or 1, tare just before | a jump of the force |
| press with a set force | filter 2, tare before each part | force and path |
| weigh | filter 4, tare with the empty gripper | Fz, wait until it is calm |
| watch the process | filter fits to the cycle, tare once per shift | largest value |

## If it does not work

| You see | Try this |
|---|---|
| the counter stands still | COM lamp off? Check the sensor cable and both plugs |
| values are 1000 times too large | divide by the scaling, parameter 3021h:01 |
| tare works only every second time | wait for a **change** of status bit 4, not for TRUE |
| status bit 3 | two control bits were set together; send 0, then one bit |
| status bit 2 stays TRUE | the tool settings are still unlocked: write FALSE to 2060h:01 |
| writing a parameter gives an error | subindex 0 cannot be written, the values start at 1; the tool settings must be unlocked |
| status bit 1 is FALSE, the values stand still | control bit 14 is set: the control was given to Ethernet |
| unknown box in the I/O tree | install the ESI file and reload the device descriptions |

## The SCHUNK Control Center over EtherCAT

The settings software of SCHUNK runs on the PC and speaks TCP/IP. It can use the EtherCAT cable that is already there (EoE, Ethernet over EtherCAT). In short:

1. Give the two network ports of the PLC fixed addresses, for example 192.168.0.22 (normal network) and 10.10.10.11 (EtherCAT).
2. In the EtherCAT master, under **Advanced Settings > EoE Support**, switch on **Connect to TCP/IP Stack** and **IP Enable Router**. This needs a restart of the PLC.
3. In the box, under **Advanced Settings > Mailbox > EoE**, switch on **Virtual Ethernet Port** and **IP Port**. IP address: a free one, for example 10.10.10.233. Default gateway: the EtherCAT port, 10.10.10.11.
4. Activate the configuration, go to Run mode, then switch the box off and on.
5. If the Control Center runs on another PC, tell that PC the way, in a command prompt as administrator: `route ADD 10.10.10.0 MASK 255.255.255.0 192.168.0.22`
6. Test it with `ping 10.10.10.233`, then add this address in the Control Center.

The box must be in OPERATIONAL for this. In the text of the manual the two addresses of step 3 are swapped; its picture shows them as here.

## Sources

- SCHUNK, Commissioning instructions "FTS with EtherCAT interface", firmware 2.3.x, document 1674269-EC
- SCHUNK, Assembly and operating manual FTS, document 1635592
- `SCHUNK_FTS_ESI_v2.3.0.xml`, the ESI file
- SCHUNK, catalog section FTS 070

Search for the numbers on [schunk.com](https://schunk.com/).

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/40-force-torque-schunk-fts/~quiz). You see at once whether an answer is right, and why.

---

[← 39. Absolute encoder: Baumer EAL580-SC (EtherCAT)](39-encoder-baumer-eal580.md) | [All chapters](README.md) | [41. Servo drive: Leadshine EL7-EC400S and a 750 W motor →](41-servo-leadshine-el7.md)
