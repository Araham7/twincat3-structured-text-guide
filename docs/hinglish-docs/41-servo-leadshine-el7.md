# 41. Servo drive: Leadshine EL7-EC400S aur 750 W motor

**🌐 Language:** [English](../english-docs/41-servo-leadshine-el7.md) | **Hinglish** · Part 6: Asli Devices

**Is chapter me:**

- [Pehle check karo: drive aur motor ki jodi sahi hai?](#pehle-check-karo-drive-aur-motor-ki-jodi-sahi-hai)
- [ESI file install karo](#esi-file-install-karo)
- [State machine](#state-machine)
- [Process data](#process-data)
- [State machine ke liye ek block](#state-machine-ke-liye-ek-block)
- [Yahin try karo](#yahin-try-karo)
- [Saat modes](#saat-modes)
- [Normal tareeka: NC ko karne do](#normal-tareeka-nc-ko-karne-do)
- [Practice: scan aur link](#practice-scan-aur-link)
- [Jab na chale](#jab-na-chale)
- [Quiz](#quiz)

---

EtherCAT wala servo drive **CiA 402** standard follow karta hai. Ise samajh liya to lagbhag har company ka drive chala sakte ho. Is chapter me drive ko haath se, step by step on karenge aur saaton modes try karenge.

![Servo drive, uski wiring aur motor, apna drawing](../book/devices/drive.webp)

Drive ke saath uska STO plug, encoder battery aur 230 V wala hissa: breaker, line filter, contactor, earth. Circuit EL7-ECS manual ke hisaab se hai, drive ke bagal ke parts aam size ke hain. Ye seekhne ke liye hai, isse dekhkar asli wiring mat banao.

## Pehle check karo: drive aur motor ki jodi sahi hai?

| Device | Rated current | Peak current |
|---|---|---|
| Drive EL7-EC400S, 400 W | 2.5 A | 9.5 A |
| Drive EL7-EC750S, 750 W | 5.5 A | 16.6 A |
| Motor ELM2H-0750LA80, 750 W | 4.1 A | 13.4 A |

Dono drives 200 se 240 V AC par chalte hain.

> **Dhyan do:** Naam ka 400 power hai, watt me. 750 W motor ko rated torque ke liye 4.1 A chahiye, par EL7-EC400S lagatar sirf 2.5 A deta hai. Ye lagbhag 60 % torque hai (dono currents se andaza). Usse upar drive overload batayega. Company is motor ke saath **EL7-EC750S** batati hai. Apne drive ka label check karo.

Motor data (ELM2H-0750LA80F): flange 80 mm, 2.39 Nm rated, 7.17 Nm peak, 3000 rpm rated, 23-bit encoder. Motor ke naam ka aakhri F matlab bina brake, E matlab brake ke saath. Purane drives me end ka F "full functions" tha (EL7-EC400F). S nayi series hai, STO ke saath.

> **Khatra:** 230 V jaan le sakta hai. Band karne ke baad bhi capacitors me charge rehta hai. Wiring electrician ka kaam hai, aur pehla run motor shaft ko machine se alag karke hota hai.

> **STO plug (CN6):** Drive ke upar jumper wires wala ek chhota plug laga hai. Ye 24 V ko STO1 aur STO2 se jodta hai. Safety wiring na ho to ise laga rehne do: nikaloge to drive motor ka current kaat deta hai aur **Er 1c0** dikhata hai (603Fh = 16#8313). Ghoomti motor tab dheere-dheere rukti hai, aur latka hua load gir sakta hai. Asli machine me jumper ki jagah emergency stop ya safety relay lagta hai. (EL7-ECS manual V1.1, chapter 2 aur 9)

## ESI file install karo

ESI file ek XML file hai. Isse TwinCAT ko pata chalta hai ki device ke process data aur settings kya hain. Ye company ki file hai, isliye guide uska link deti hai, copy nahi.

- Drive aur downloads: [Leadshine EL7-EC750S](https://www.leadshine.com/product-detail/EL7-EC750S.html), saare manuals: [Leadshine Manuals](https://www.leadshine.com/download/Manuals.html), software: [Leadshine Software](https://www.leadshine.com/download/Software.html)
- Manual: [EL7-ECS series (PDF)](https://www.leadshine.com/upfiles/downloads/8efffcb776a1e369e19c918b37ac029a_1788833384824.pdf)
- S wale drive ke liye **EL7-ECS** series ki XML file lo, purani N series ki nahi. Page par na mile to Leadshine support se maango. N series ki file `EL7-ECN_V1.00.xml` hai, usme device ka naam **EL7-ECN** hai.

Phir TwinCAT 3 me:

1. TwinCAT XAE band karo.
2. `.xml` file ko `C:\TwinCAT\3.1\Config\Io\EtherCAT` me copy karo. Build 4026 me folder `C:\ProgramData\Beckhoff\TwinCAT\3.1\Config\Io\EtherCAT` hai.
3. TwinCAT dobara kholo, ya **TwinCAT > EtherCAT Devices > Reload Device Descriptions** chuno.
4. Config mode me **I/O > Devices** par right-click karke **Scan** chuno. Ab device apne naam se dikhna chahiye, unknown box ki tarah nahi.

## State machine

Drive kabhi seedha off se on nahi hota. Wo states se guzarta hai, aur PLC **control word** (6040h) me ek ke baad ek command deta hai. Jawab **status word** (6041h) me aata hai.

```mermaid
flowchart TD
    A["Switch on disabled"] -->|"6040h = 6"| B["Ready to switch on"]
    B -->|"6040h = 7"| C["Switched on"]
    C -->|"6040h = 15"| D["Operation enabled<br/>motor pakad me hai"]
    D -->|"6040h = 0"| A
    D -->|"error"| E["Fault"]
    E -->|"bit 7: FALSE se TRUE"| A
```

| State | Status word AND mask | Agla control word |
|---|---|---|
| Switch on disabled | 16#4F: 16#40 | 6 |
| Ready to switch on | 16#6F: 16#21 | 7 |
| Switched on | 16#6F: 16#23 | 15 |
| Operation enabled | 16#6F: 16#27 | 15 |
| Quick stop | 16#6F: 16#07 | 0 |
| Fault | 16#4F: 16#08 | 16#80, rising edge |

## Process data

10 000 units motor ka ek chakkar hai (6092h:01, default). Speed units per second me hai, torque rated torque ke 0.1 % me.

| Drive ko | Naam | Type |
|---|---|---|
| 6040h | Control word | UINT |
| 6060h | Modes of operation | SINT |
| 607Ah | Profile target position | DINT |
| 60FFh | Target velocity | DINT |
| 6071h | Target Torque | INT |

| Drive se | Naam | Type |
|---|---|---|
| 6041h | Status word | UINT |
| 6061h | Modes of operation display | SINT |
| 6064h | Actual motor position | DINT |
| 606Ch | Actual motor velocity | DINT |
| 6077h | Actual motor torque | INT |
| 603Fh | Last error code | UINT |

Naam ESI file wale hain. Kuch na badlo to drive sirf itna bhejta aur leta hai:

| Set | Bina badle kya hota hai |
|---|---|
| 1600h Receive PDO 1 | 6040h, 607Ah, 60B8h (touch probe): NC aur CSP ke liye kaafi |
| 1601h Receive PDO 2 | 6040h, 60FFh, 60B2h, 6060h: speed ke liye |
| 1602h Receive PDO 3 | 6040h, 6071h, 6087h, 6060h: torque ke liye |
| 1603h Receive PDO 4 | 6040h, 6098h, 6099h, 609Ah, 607Ch, 6060h: homing ke liye |
| 1A00h Transmit PDO 1 | 603Fh, 6041h, 6061h, 60F4h, 6077h, 6064h, 60B9h, 60BAh, 60FDh |

Is chapter me ek hi program se saare modes try karte hain, isliye zyada chahiye. **Process Data** tab me:

1. **Receive PDO 1**: 60B8h hatao, 6060h, 60FFh, 6071h, 6081h, 6083h, 6084h aur 6087h jodo. Ek set me zyada se zyada 10 entries aati hain.
2. **Receive PDO 4**: ise bhi on karo aur 6040h tatha 6060h hatao, kyunki wo pehle set me hain.
3. **Transmit PDO 1**: dasvi entry 606Ch jodo.

> **Important:** ESI file har start par 6060h me mode 8 (CSP) likhti hai. 6060h process data me nahi hai to drive CSP me hi rahega, program kuch bhi chahe.

```iecst
// GVL_Drive
{attribute 'qualified_only'}
VAR_GLOBAL
    // 10 000 units = motor ka ek chakkar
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

## State machine ke liye ek block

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
    bOn      : BOOL;                // motor control me hai
    bFault   : BOOL;
END_VAR
VAR
    fbReset  : R_TRIG;
    wStatus  : WORD;
END_VAR
// ---------- Implementation ----------
wStatus := UINT_TO_WORD(nStatus);
fbReset(CLK := bReset);

// 1. Status word: kaunsi state hai?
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

// 2. Control word: goal ke ek step paas
nControl := 0;
CASE eState OF
    E_DriveState.Fault:
        IF fbReset.Q THEN
            nControl := 16#0080;    // bit 7: fault reset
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

## Yahin try karo

Is page ke kisi bhi program par **Run** dabao. Code ke saath device khulta hai: 3D model, live process data aur controls: dono words ke bits dikhte hain, shaft par brake laga sakte ho aur fault la sakte ho.

> **Dhyan do:** Simulated device public manual dekhkar seekhne ke liye banaya gaya hai. Asli device lagane se pehle naam, units aur defaults apne version ke manual aur ESI file se milao.

## Saat modes

| Mode (6060h) | Path kaun banata hai? | Tum kya dete ho |
|---|---|---|
| 1 PP | drive | target, speed, ramps |
| 3 PV | drive | speed |
| 4 PT | drive | torque |
| 6 HM | drive | homing ka method |
| 8 CSP | PLC ya NC | har cycle me nayi position |
| 9 CSV | PLC ya NC | har cycle me nayi speed |
| 10 CST | PLC ya NC | har cycle me naya torque |

### PP: position par jao

Zyada beginners handshake bhool jate hain: control word ka bit 4 TRUE hota hai, drive status word ke bit 12 se jawab deta hai, phir bit 4 wapas FALSE. "Target reached" bit 10 hai. Bit 6 se target relative hota hai, bit 5 se naya target turant purane ki jagah leta hai.

```iecst
PROGRAM P_ModePP
VAR
    fbDrive : FB_Cia402;
    bEnable : BOOL := TRUE;
    bReset  : BOOL;
    nStep   : INT;
    nGoal   : DINT := 50000;        // paanch chakkar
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
        0:  // target do, phir bit 4 set karo
            GVL_Drive.nTargetPos := nGoal;
            nStep := 10;
        10:
            GVL_Drive.nControl.4 := TRUE;
            IF GVL_Drive.nStatus.12 THEN    // drive ne target le liya
                nStep := 20;
            END_IF
        20: // bit 4 wapas FALSE, "target reached" ka wait
            IF NOT GVL_Drive.nStatus.12 AND GVL_Drive.nStatus.10 THEN
                nStep := 30;
            END_IF
        30:
            IF tonWait.Q THEN
                nGoal := 50000 - nGoal;     // jao aur wapas aao
                nStep := 0;
            END_IF
    END_CASE
END_IF
```

### PV: ek speed se ghumo

Pump, fan aur conveyor ke liye. Ramps drive 6083h aur 6084h se banata hai.

```iecst
PROGRAM P_ModePV
VAR
    fbDrive  : FB_Cia402;
    bEnable  : BOOL := TRUE;
    bReset   : BOOL;
    fSetRpm  : LREAL := 300.0;      // chalte hue badlo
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

### PT: torque se dabao

Winding ya screw kasne ke liye. **Load na ho to speed ki koi limit nahi.** Chalao aur dekho speed kaise badhti hai, phir slider se shaft par load do.

```iecst
PROGRAM P_ModePT
VAR
    fbDrive    : FB_Cia402;
    bEnable    : BOOL := TRUE;
    bReset     : BOOL;
    fSetTorque : LREAL := 8.0;      // rated torque ka percent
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

### HM: zero point dhoondo

Simulator ke methods: 17 aur 18 (limit switch), 33 aur 34 (encoder ka agla index pulse), 35 aur 37 (abhi ki jagah zero hai). Drive me aur bhi hain, manual dekho.

```iecst
PROGRAM P_ModeHM
VAR
    fbDrive  : FB_Cia402;
    bEnable  : BOOL := TRUE;
    bReset   : BOOL;
    nMethod  : SINT := 33;          // 33: minus direction me agla index pulse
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
    GVL_Drive.nControl.4 := TRUE;   // homing khatam hone tak TRUE rakho
    IF GVL_Drive.nStatus.13 THEN
        bFailed := TRUE;
        bStart  := FALSE;
    ELSIF GVL_Drive.nStatus.12 AND GVL_Drive.nStatus.10 THEN
        bHomed := TRUE;             // yahan nActPos 0 hai
        bStart := FALSE;
    END_IF
END_IF
```

### CSP: har cycle nayi position

TwinCAT NC yahi mode use karta hai. Sabse khatarnak galti: target 0 hai aur drive on kar diya. Motor poori taakat se jhatka marta hai. Isliye drive off ho tab tak asli position target me copy karte raho.

```iecst
PROGRAM P_ModeCSP
VAR
    fbDrive : FB_Cia402;
    bEnable : BOOL := TRUE;
    bReset  : BOOL;
    nBase   : DINT;                 // jahan switch on kiya
    fPhase  : LREAL;
    nLag    : DINT;
END_VAR
VAR CONSTANT
    cCycle  : LREAL := 0.01;        // task ka cycle time, second me
END_VAR
// ---------- Implementation ----------
fbDrive(bEnable := bEnable, bReset := bReset, nStatus := GVL_Drive.nStatus);
GVL_Drive.nMode    := 8;            // CSP
GVL_Drive.nControl := fbDrive.nControl;

IF fbDrive.bOn AND GVL_Drive.nModeNow = 8 THEN
    fPhase := fPhase + 2.0 * 3.14159265 * 0.25 * cCycle;            // 0.25 Hz
    GVL_Drive.nTargetPos := nBase + LREAL_TO_DINT(20000.0 * (1.0 - COS(fPhase)));
ELSE
    // ZAROORI: switch on se pehle target = actual, warna motor jhatka marega
    nBase  := GVL_Drive.nActPos;
    fPhase := 0.0;
    GVL_Drive.nTargetPos := GVL_Drive.nActPos;
END_IF
nLag := GVL_Drive.nTargetPos - GVL_Drive.nActPos;
```

### CSV: har cycle nayi speed

```iecst
PROGRAM P_ModeCSV
VAR
    fbDrive : FB_Cia402;
    bEnable : BOOL := TRUE;
    bReset  : BOOL;
    fSetRpm : LREAL := 600.0;
    fRamp   : LREAL;                // yahan drive ramp nahi banata, PLC banata hai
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

### CST: har cycle naya torque

Yahan speed controller PLC me hai. Shaft par load do: torque tab tak badhta hai jab tak speed phir sahi na ho jaye.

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

// apna speed controller: torque PLC decide karta hai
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

## Normal tareeka: NC ko karne do

Asli project me control word khud kam hi likhte hain. CiA 402 drive scan hote hi TwinCAT NC axis banane ka option deta hai. Phir CSP mode aur scaling (ek chakkar ki doori divided by 10 000) set karo aur [chapter 27](27-motion-control.md) ke `MC_` blocks use karo.

```mermaid
flowchart LR
    A["MC_MoveAbsolute"] --> B["NC axis<br/>har 2 ms nayi position"]
    B --> C["607Ah<br/>mode CSP"]
    C --> D["Drive aur motor"]
    D --> E["6064h<br/>asli position"]
    E --> B
```

### Scaling: kahan aur kaise

TwinCAT ko tumhara gearbox pata nahi hota. Do number khud type karne hote hain, **MOTION > NC-Task 1 SAF > Axes > Axis 1 > Enc > Parameter** par. Axis ka unit **Degree** rakho:

```text
Scaling Factor Numerator   = 360 / gear ratio
Scaling Factor Denominator = 10000
```

10000 wo ginti hai jo EL7 motor ke ek chakkar me karta hai (object 6092h:01).

| Gearbox | Numerator | Denominator |
|---|---|---|
| nahi | 360 | 10000 |
| 5:1 | 72 | 10000 |
| 10:1 | 36 | 10000 |

**5:1 ka example:** output ek baar ghoome to motor 5 baar ghoomta hai. Yaani motor ka ek chakkar output par 360 / 5 = 72 degree hai. 90 degree ke liye TwinCAT 90 / 72 * 10000 = 12500 units bhejta hai.

## Practice: scan aur link

Ab khud karo, bina hardware ke: Config mode, **Scan** (ya haath se Add New Item), NC axis, scaling, `AXIS_REF` se link, Activate Configuration, Login, Start. Gearbox nahi, 5:1 ya 10:1 chuno aur scaling khud type karo.

[Practice kholo](https://araham7.github.io/twincat3-structured-text-guide/#hi/41-servo-leadshine-el7 "Scan drv")

Galat number daal kar bhi dekho: table batata hai ki shaft asal me kitna ghooma. Scan aur drive yahan simulate hote hain.

## Practice: STO plug nikalo

Simulator me hara plug nikaal kar dekh sakte ho. Chalte program ke saath drive kholo aur **STO plug nikalo** dabao, ya photo me plug ko chhuo.

| Kahan 24 V nahi | Display | 603Fh | Kaise hatega |
|---|---|---|---|
| STO1 aur STO2 (plug nikala) | Er 1C0 | 16#8313 | khud, plug wapas lagne ke lagbhag 0.2 s baad |
| sirf STO1 | Er 1C1 | 16#8314 | taar wapas, phir fault reset |
| sirf STO2 | Er 1C2 | 16#8315 | taar wapas, phir fault reset |

Simulator me load sirf motor ko dheema karta hai, girta nahi.

**Er 1C0 ko dhyan se dekho.** Ye fault bina reset ke hat jata hai. `FB_Cia402` ka `bEnable` tab bhi TRUE ho to plug lagte hi motor phir chal padta hai. Ye block use rokta hai: fault ke baad `bEnable` ko pehle FALSE aur phir TRUE karna padega.

```iecst
FUNCTION_BLOCK FB_EnableOnce
VAR_INPUT
    bEnable : BOOL;
    bFault  : BOOL;                 // FB_Cia402 ka bFault
END_VAR
VAR_OUTPUT
    bArmed  : BOOL;                 // FB_Cia402 ke bEnable me jata hai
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

> **Dhyan do:** Asli drive ka plug motor chalte samay haath se mat kheencho. Manual me STO ka test taaron me switch lagakar hota hai. Pehle bina load ke karo. Emergency stop ke liye safety relay ya TwinSAFE chahiye, akela PLC code nahi.

## Jab na chale

| Kya dikhta hai | Yahan dekho |
|---|---|
| "Switch on disabled" me atka hai | STO plug (CN6), mains voltage, control word link nahi |
| reset ke baad phir Fault | wajah abhi bhi hai: 603Fh aur display padho |
| on hai par PP me move nahi | do targets ke beech bit 4 FALSE nahi hua, ya 6081h 0 hai |
| CSP me on karte hi jhatka | target asli position ke barabar nahi tha |
| error 8313h se 8315h | STO: CN6 par 24 V nahi, upar ki practice dekho |
| error 8611h | motor peeche reh gaya: jaam, ramp tez, ya drive chhota |

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/41-servo-leadshine-el7/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 40. Force/torque sensor: SCHUNK FTS 070, interface box FTS IFB-EC ke saath](40-force-torque-schunk-fts.md) | [Saare chapters](README.md) | [42. SEW MOVIDRIVE modular: 1 se 4 axis wale robot ke drives →](42-sew-movidrive-modular.md)
