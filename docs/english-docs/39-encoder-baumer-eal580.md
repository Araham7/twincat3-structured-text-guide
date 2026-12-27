# 39. Absolute encoder: Baumer EAL580-SC (EtherCAT)

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/39-encoder-baumer-eal580.md) · Part 6: Real Devices

**On this page:**

- [The device](#the-device)
- [Install the ESI file](#install-the-esi-file)
- [How to read an ESI file](#how-to-read-an-esi-file)
- [Process data](#process-data)
- [Practice: scan and link](#practice-scan-and-link)
- [Try it here](#try-it-here)
- [1. Read angle, turns and speed](#1-read-angle-turns-and-speed)
- [2. A length without jumps](#2-a-length-without-jumps)
- [3. Preset: this place is zero](#3-preset-this-place-is-zero)
- [4. Another number of steps](#4-another-number-of-steps)
- [5. Electronic cam](#5-electronic-cam)
- [6. Can I trust the value?](#6-can-i-trust-the-value)
- [Operating modes](#operating-modes)
- [Lamps on the housing](#lamps-on-the-housing)
- [Quiz](#quiz)

---

An encoder tells the PLC the angle of a shaft. An **absolute** encoder still knows it after the power was off, so the machine needs no homing. The EAL580-SC counts the angle and also the turns.

![Encoder, own drawing](../book/devices/enc.webp)

## The device

| | |
|---|---|
| Shaft | 10 x 20 mm, solid, with a flat |
| Housing | 58 mm, clamping flange |
| Resolution | up to 18 bit in one turn, up to 16 bit turns, together at most 31 bit |
| Accuracy | &plusmn;0.01&deg; |
| Supply | 10 to 30 V DC, 100 mA or less |
| Speed | 6000 rpm electrical, 10 000 rpm mechanical |
| Connection | M12: two D-coded for EtherCAT (port 1 and 2), one for the supply |

The resolution depends on the exact version. This chapter uses MT16-ST13: 8192 steps for one turn, 65 536 turns.

## Install the ESI file

The ESI file is an XML file that tells TwinCAT which process data and settings a device has. It belongs to the maker, so this guide links to it and does not copy it.

- Product page with downloads: [Baumer EAL580-SC EtherCAT](https://www.baumer.com/p/39165)
- Manual: [Baumer EAx EtherCAT (PDF)](https://media.baumer.com/Baumer_EAx_EtherCAT_EN_MNL_1.pdf). It names the file `Baumer_EAx580_EtherCAT_Encoders_ESI_V102.xml`.

Then in TwinCAT 3:

1. Close TwinCAT XAE.
2. Copy the `.xml` file to `C:\TwinCAT\3.1\Config\Io\EtherCAT`. With build 4026 the folder is `C:\ProgramData\Beckhoff\TwinCAT\3.1\Config\Io\EtherCAT`.
3. Open TwinCAT again, or choose **TwinCAT > EtherCAT Devices > Reload Device Descriptions**.
4. In Config mode, right-click **I/O > Devices** and choose **Scan**. The device must now appear with its own name and not as an unknown box.

In the list of devices the encoder is called **Baumer EAx580 EtherCAT Encoder**. The file contains two entries with this name (product code 200h and 300h); a scan picks the right one by itself.

## How to read an ESI file

An ESI file is plain text. Open it in a browser or an editor: everything that TwinCAT shows about the device comes from here. This is a shortened example, not a real file.

```xml
<Vendor>  <Id>#x00001234</Id>  <Name>My Company</Name>  </Vendor>
<Device>
  <Type ProductCode="#x10" RevisionNo="#x1">My Sensor</Type>
  <RxPdo Sm="2">
    <Index>#x1600</Index>  <Name>Commands</Name>
    <Entry>
      <Index>#x7000</Index>  <SubIndex>1</SubIndex>
      <BitLen>16</BitLen>  <Name>Control</Name>  <DataType>UINT</DataType>
    </Entry>
  </RxPdo>
  <TxPdo Sm="3"> ... </TxPdo>
  <Mailbox>  <CoE/>  </Mailbox>
  <Dc> ... </Dc>
</Device>
```

| In the file | What it means for you |
|---|---|
| `Vendor`, `ProductCode`, `RevisionNo` | the scan compares them with the real device |
| `Type` | the name in the I/O tree |
| `RxPdo` | outputs: from the PLC to the device |
| `TxPdo` | inputs: from the device to the PLC |
| `Entry`, `DataType` | one value; your variable needs the same size |
| `Fixed="1"` | you cannot change this set |
| `Exclude` | these sets do not work together |
| `CoE`, `EoE`, `FoE` | parameters, Ethernet, files (firmware) over EtherCAT |
| `Dc` | the device can use the common clock |

The link of a variable is made of these names: `TIID^Device 1 (EtherCAT)^Box 5 (`**Type**`)^`**name of the set**`^`**name of the entry**.

## Process data

The encoder offers seven sets of process data (TxPDO). You choose one in the tab **Process Data**. After power-on, set 1 is active.

| Set | Object | Content |
|---|---|---|
| 1 | 1A00h | position 6004h |
| 2 | 1A01h | position, speed 2004h |
| 3 | 1A02h | position, speed, system time 2000h, alarms 6503h, warnings 6505h |
| 4 | 1A03h | raw position 600Ch, for the shortest cycle times |
| 5 | 1A04h | like 3, and the temperature 2120h |
| 6 | 1A05h | position, warnings, system time |
| 7 | 1A06h | position in 2 bytes 2003h |

The programs here use set 3. The links stand in the code, in the attribute `TcLinkTo`, with the names from the ESI file V102. TwinCAT reads it too, so you need no clicking. Change the names if your I/O tree calls the device differently.

```iecst
// GVL_Encoder
{attribute 'qualified_only'}
VAR_GLOBAL
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 5 (Baumer EAx580 EtherCAT Encoder)^TPDO 3 mapping parameter^Position value'}
    nPosition AT %I* : UDINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 5 (Baumer EAx580 EtherCAT Encoder)^TPDO 3 mapping parameter^Speed value 4 bytes'}
    nSpeed AT %I* : DINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 5 (Baumer EAx580 EtherCAT Encoder)^TPDO 3 mapping parameter^System Time'}
    nTime AT %I* : UDINT;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 5 (Baumer EAx580 EtherCAT Encoder)^TPDO 3 mapping parameter^Alarms'}
    nAlarms AT %I* : WORD;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Box 5 (Baumer EAx580 EtherCAT Encoder)^TPDO 3 mapping parameter^Warnings'}
    nWarnings AT %I* : WORD;
END_VAR
```

## Practice: scan and link

Try the way from the empty project to the first value, without hardware: Config mode, **Scan** (or Add New Item by hand), choose the process data, link the variables, Activate Configuration, Login, Start.

[Open the practice](https://araham7.github.io/twincat3-structured-text-guide/#en/39-encoder-baumer-eal580 "Scan enc")

An encoder is no drive, so TwinCAT needs no NC axis for it. Its values go straight to variables with `AT %I*`. Here you link them by hand with **Linked to...**; in the programs below `TcLinkTo` does it. The scan and the device are simulated.

## Try it here

Press **Run** at any program on this page. The device opens beside the code with a 3D model, its live process data and controls: turn the shaft with the slider, or couple it with the motor of the drive.

> **Careful:** The simulated device was written from the public manual, for learning. Before you use a real one, compare the names, units and defaults with the manual and the ESI file of your version.

## 1. Read angle, turns and speed

The position is one large number. Divided by the steps of one turn it gives the turns; the rest is the angle.

```iecst
PROGRAM P_EncoderRead
VAR
    nTurns  : UDINT;
    fAngle  : LREAL;                // degrees
    fRpm    : LREAL;
END_VAR
VAR CONSTANT
    cSteps  : UDINT := 8192;        // steps per turn, from object 6001h
END_VAR
// ---------- Implementation ----------
nTurns := GVL_Encoder.nPosition / cSteps;
fAngle := UDINT_TO_LREAL(GVL_Encoder.nPosition MOD cSteps) * 360.0 / UDINT_TO_LREAL(cSteps);
fRpm   := DINT_TO_LREAL(GVL_Encoder.nSpeed);
```

## 2. A length without jumps

At the end of its range the encoder starts again at 0. A belt that always runs in one direction reaches this point. Add up the **differences**, then a jump does not matter.

```iecst
PROGRAM P_EncoderLength
VAR
    bFirst   : BOOL := TRUE;
    nOld     : UDINT;
    nDiff    : DINT;
    nSum     : LINT;                // grows without a limit
    fLength  : LREAL;               // mm
    bReset   : BOOL;
END_VAR
VAR CONSTANT
    cSteps   : LREAL := 8192.0;
    cRange   : DINT  := 536870912;  // 8192 x 65536: here the value starts again at 0
    cCircum  : LREAL := 200.0;      // mm of belt per turn
END_VAR
// ---------- Implementation ----------
IF bFirst OR bReset THEN
    nOld   := GVL_Encoder.nPosition;
    nSum   := 0;
    bFirst := FALSE;
END_IF

nDiff := UDINT_TO_DINT(GVL_Encoder.nPosition) - UDINT_TO_DINT(nOld);
IF nDiff > cRange / 2 THEN          // went over 0 backwards
    nDiff := nDiff - cRange;
ELSIF nDiff < -(cRange / 2) THEN    // went over the end forwards
    nDiff := nDiff + cRange;
END_IF
nOld    := GVL_Encoder.nPosition;
nSum    := nSum + nDiff;
fLength := LINT_TO_LREAL(nSum) / cSteps * cCircum;
```

## 3. Preset: this place is zero

Three ways to set the position:

- The button on the housing: press it for 3 to 5 seconds. The encoder takes the value of object 2005h.
- TwinCAT, tab **CoE - Online**: write object 6003h by hand.
- The PLC: `FB_EcCoESdoWrite` from the library `Tc2_EtherCAT`.

```iecst
PROGRAM P_EncoderPreset
VAR
    fbWrite  : FB_EcCoESdoWrite;
    bSet     : BOOL;                // set it TRUE to start
    nPreset  : UDINT := 0;
    bBusy    : BOOL;
    nErrId   : UDINT;
END_VAR
// ---------- Implementation ----------
fbWrite(
    sNetId     := '1.2.3.4.5.6',    // AMS Net ID of the EtherCAT master
    nSlaveAddr := 1005,             // EtherCAT address of the encoder
    nIndex     := 16#6003,          // Preset value
    nSubIndex  := 0,
    pSrcBuf    := ADR(nPreset),
    cbBufLen   := SIZEOF(nPreset),
    bExecute   := bSet,
    tTimeout   := T#2S);
bBusy := fbWrite.bBusy;
IF fbWrite.bError THEN
    nErrId := fbWrite.nErrId;
END_IF
IF bSet AND NOT fbWrite.bBusy THEN  // done: take the command back
    bSet := FALSE;
END_IF
```

> **Important:** The encoder keeps the preset in non-volatile memory. Never write it in every cycle: that wears the memory out. Set it only while the machine stands still.

## 4. Another number of steps

With 3600 steps, one step is 0.1 degree and the sum is easy to read. Two objects belong together: 6001h (steps per turn) and 6002h (total steps).

```mermaid
flowchart LR
    A["Write 6002h<br/>total steps"] --> B["Write 6001h<br/>steps per turn"]
    B --> C["Set the preset again"]
    C --> D["Read the position"]
```

```iecst
PROGRAM P_EncoderScale
VAR
    fbWrite : FB_EcCoESdoWrite;
    nStep   : INT;
    bStart  : BOOL := TRUE;
    nSteps  : UDINT := 3600;        // 0.1 degree per step
    nTotal  : UDINT;
    fAngle  : LREAL;
    bOk     : BOOL;
END_VAR
// ---------- Implementation ----------
nTotal := nSteps * 65536;
CASE nStep OF
    0:
        fbWrite(bExecute := FALSE);
        IF bStart THEN
            bStart := FALSE;
            nStep  := 10;
        END_IF
    10: // 6002h: total number of steps
        fbWrite(sNetId := '1.2.3.4.5.6', nSlaveAddr := 1005, nIndex := 16#6002, nSubIndex := 0,
            pSrcBuf := ADR(nTotal), cbBufLen := SIZEOF(nTotal), bExecute := TRUE, tTimeout := T#2S);
        IF NOT fbWrite.bBusy THEN
            nStep := SEL(fbWrite.bError, 20, 99);
            fbWrite(bExecute := FALSE);
        END_IF
    20: // 6001h: steps per turn
        fbWrite(sNetId := '1.2.3.4.5.6', nSlaveAddr := 1005, nIndex := 16#6001, nSubIndex := 0,
            pSrcBuf := ADR(nSteps), cbBufLen := SIZEOF(nSteps), bExecute := TRUE, tTimeout := T#2S);
        IF NOT fbWrite.bBusy THEN
            nStep := SEL(fbWrite.bError, 30, 99);
            fbWrite(bExecute := FALSE);
        END_IF
    30:
        bOk    := TRUE;
        fAngle := UDINT_TO_LREAL(GVL_Encoder.nPosition MOD nSteps) / 10.0;
END_CASE
```

The manual gives this order. The total must never be more than steps per turn times 65 536, otherwise the encoder refuses the value. So for more steps than before, write 6001h first. A new number of steps also deletes the preset. After a power-off the new values are only still there if you save them: write 16#65766173 (the word "save") to 1010h, subindex 1.

A real encoder uses these two objects only when scaling is switched on in 6000h, bit 2. Bit 0 there turns the direction of counting around.

## 5. Electronic cam

Switch an output at an angle, for example a glue valve. The faster the shaft turns, the earlier the valve must switch.

```iecst
PROGRAM P_EncoderCam
VAR
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Term 1 (EK1200)^Term 3 (EL2008)^Channel 1^Output'}
    bGlue AT %Q* : BOOL;            // glue valve on the first output
    fAngle : LREAL;
    fLead  : LREAL;                 // the valve needs time, so switch earlier
    fOnAt  : LREAL := 90.0;
    fOffAt : LREAL := 180.0;
    tValve : TIME := T#20MS;
END_VAR
// ---------- Implementation ----------
fAngle := UDINT_TO_LREAL(GVL_Encoder.nPosition MOD 8192) * 360.0 / 8192.0;
fLead  := DINT_TO_LREAL(GVL_Encoder.nSpeed) * 6.0 * TIME_TO_LREAL(tValve) / 1000.0;    // 1 rpm = 6 degrees/s
bGlue  := (fAngle + fLead >= fOnAt) AND (fAngle + fLead < fOffAt);
```

## 6. Can I trust the value?

A cable can break while the last value stays in the variable. The system time moves in every cycle; when it stands still, no new data comes. In TwinCAT also look at `WcState` and `InfoData.State` of the box.

```iecst
PROGRAM P_EncoderCheck
VAR
    nLastTime : UDINT;
    tonFrozen : TON;
    bAlarm    : BOOL;
    bTooFast  : BOOL;
    bFrozen   : BOOL;               // no new data
    bUsable   : BOOL;
END_VAR
// ---------- Implementation ----------
tonFrozen(IN := GVL_Encoder.nTime = nLastTime, PT := T#50MS);
nLastTime := GVL_Encoder.nTime;

bAlarm   := GVL_Encoder.nAlarms <> 0;
bTooFast := (GVL_Encoder.nWarnings AND 16#0001) <> 0;
bFrozen  := tonFrozen.Q;
bUsable  := NOT bAlarm AND NOT bFrozen;
```

## Operating modes

| Mode (1C33h:01) | When does it measure? | Use it for |
|---|---|---|
| 0 Free Run | in its own rhythm of 1 ms | display, slow counting |
| 1 SM3 | when the frame reads the data; the cycle time stands in 2201h | normal PLC tasks |
| 2 DC Sync0 | at the same moment as all other devices | axes, several encoders together |

In TwinCAT you choose the mode in the tab **DC** of the device: **DcOff** or **DcSync0**. From a cycle of 100 microseconds on, every set of process data works. Below that, down to 62.5 microseconds, only set 4 works fully.

## Lamps on the housing

| Lamp | Meaning |
|---|---|
| RUN on | OP: everything runs |
| RUN blinks | PRE-OP: not started yet, or a wrong setting |
| RUN flashes once | SAFE-OP: inputs are read, outputs are not used |
| ERR flashes twice | the PLC stopped sending: check the cable and the task |

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/39-encoder-baumer-eal580/~quiz). You see at once whether an answer is right, and why.

---

[← 38. 30 ready HMI projects](38-hmi-projects.md) | [All chapters](README.md) | [40. Force/torque sensor: SCHUNK FTS 070 with interface box FTS IFB-EC →](40-force-torque-schunk-fts.md)
