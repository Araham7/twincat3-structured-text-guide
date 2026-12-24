# 40. Force/torque sensor: SCHUNK FTS 070-1200-28

**🌐 Language:** [English](../english-docs/40-force-torque-schunk-fts.md) | **Hinglish** · Part 6: Asli Devices

**Is chapter me:**

- [Device](#device)
- [ESI file install karo](#esi-file-install-karo)
- [Process data](#process-data)
- [Yahin try karo](#yahin-try-karo)
- [1. Force padho](#1-force-padho)
- [2. Tare: abhi ka load zero](#2-tare-abhi-ka-load-zero)
- [3. Filter: shaant ya tez](#3-filter-shaant-ya-tez)
- [4. Limit, hysteresis aur memory ke saath](#4-limit-hysteresis-aur-memory-ke-saath)
- [5. Tool ka weight hatao](#5-tool-ka-weight-hatao)
- [6. Axis ke saath press-fit](#6-axis-ke-saath-press-fit)
- [Kaam karne ke modes ek table me](#kaam-karne-ke-modes-ek-table-me)
- [Quiz](#quiz)

---

Ye sensor robot aur gripper ke beech lagta hai. Har dhakka aur har marod mehsoos karta hai, saari directions me: teen force aur teen torque.

![Force/torque sensor, apna drawing](../book/devices/fts.webp)

## Device

| | |
|---|---|
| Size | 70 mm chauda, 42 mm ooncha, 0.36 kg |
| Fx, Fy | &plusmn;500 N |
| Fz | &plusmn;1200 N |
| Mx, My, Mz | &plusmn;28 Nm |
| Accuracy | end value ka 1 % se behtar, 22 &deg;C par |
| Naye values | 1000 per second tak |
| Protection | IP67 |

Naam me hi size hai: 070 = 70 mm, 1200 = Fz newton me, 28 = torque Nm me. Sensor me apna EtherCAT plug nahi hota. Sensor aur network ke beech interface box **FTS IFB-EC** lagta hai, number 1603604.

```mermaid
flowchart LR
    A["FTS 070<br/>strain gauges"] --> B["Interface box<br/>FTS IFB-EC"]
    B --> C["EtherCAT"]
    C --> D["PLC"]
```

## ESI file install karo

ESI file ek XML file hai. Isse TwinCAT ko pata chalta hai ki device ke process data aur settings kya hain. Ye company ki file hai, isliye guide uska link deti hai, copy nahi.

- Interface box, Downloads section: [SCHUNK FTS IFB](https://schunk.com/gb/en/automation-technology/accessories/interface-box-fts-ifb/c/PGR_7867)
- Sensor: [SCHUNK FTS 070-1200-28](https://schunk.com/us/en/automation-technology/force/torque-sensors/fts/fts-070-1200-28/p/000000000001598247)
- Settings ka software (SCHUNK Control Center): [schunk.com/downloads-software](https://schunk.com/downloads-software)

Phir TwinCAT 3 me:

1. TwinCAT XAE band karo.
2. `.xml` file ko `C:\TwinCAT\3.1\Config\Io\EtherCAT` me copy karo. Build 4026 me folder `C:\ProgramData\Beckhoff\TwinCAT\3.1\Config\Io\EtherCAT` hai.
3. TwinCAT dobara kholo, ya **TwinCAT > EtherCAT Devices > Reload Device Descriptions** chuno.
4. Config mode me **I/O > Devices** par right-click karke **Scan** chuno. Ab device apne naam se dikhna chahiye, unknown box ki tarah nahi.

## Process data

Interface box ka exact EtherCAT layout public documents me nahi mila. Neeche wala layout ek **learning model** hai: chhe numbers N aur Nm me, ek status word aur ek counter. Status bits ka matlab [SCHUNK ke open driver](https://github.com/SCHUNK-SE-Co-KG/schunk_force_torque_sensor) se hai. Control bits mere apne hain. Asli naam aur jagah ESI file se lo. Tab sirf global list badlegi, programs wahi rahenge.

| Status bit | Matlab |
|---|---|
| 0 | ready |
| 1 | process data valid nahi |
| 2 | temperature range ke bahar |
| 3 | hardware error |
| 4 | mechanical overload |
| 5 | tumhari apni limit paar hui |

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

## Yahin try karo

Is page ke kisi bhi program par **Run** dabao. Code ke saath device khulta hai: 3D model, live process data aur controls: sliders se sensor ko dabao aur marodo. Model par arrows force dikhate hain.

> **Dhyan do:** Simulated device public manual dekhkar seekhne ke liye banaya gaya hai. Asli device lagane se pehle naam, units aur defaults apne version ke manual aur ESI file se milao.

## 1. Force padho

Poore force ka size Pythagoras se nikalta hai. Ek number se zyada zaroori ye sawaal hai ki range ke end ke kitne paas ho.

```iecst
PROGRAM P_ForceRead
VAR
    fForce    : LREAL;              // poore force ka size, N
    fSide     : LREAL;              // flange ke aar-paar, N
    fPercent  : LREAL;              // measuring range ka istemal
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

> **Important:** Sensor se door laga force bada torque banata hai: 150 mm door 200 N matlab 30 Nm, jo is sensor ki range se zyada hai. Overload se sensor hamesha ke liye kharab ho sakta hai.

## 2. Tare: abhi ka load zero

Kitchen ke tarazu ke button jaisa. Tare tab karo jab gripper khaali latak raha ho, aur tool badalne ke baad phir se.

```iecst
PROGRAM P_ForceTare
VAR
    bTare   : BOOL;                 // button: abhi ka load naya zero
    bClear  : BOOL;                 // button: asli values wapas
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

## 3. Filter: shaant ya tez

Har filter value ko shaant karta hai, par der bhi lagata hai. Display ke liye slow lo. Contact par rukne ke liye fast lo. Sensor ke page par **Noise** on karo aur Scope me dono values compare karo.

```iecst
PROGRAM P_ForceFilter
VAR
    nFilter : WORD := 0;            // 0 = band, 1 = 2x, 2 = 4x, 3 = 8x, 4 = 16x
    fFast   : LREAL;                // time constant 20 ms
    fSlow   : LREAL;                // time constant 200 ms
END_VAR
VAR CONSTANT
    cCycle  : LREAL := 0.01;        // s
END_VAR
// ---------- Implementation ----------
GVL_Force.nControl := SHL(nFilter AND 16#0007, 2);                  // bits 2 se 4

fFast := fFast + (GVL_Force.fFz - fFast) * cCycle / (0.02 + cCycle);
fSlow := fSlow + (GVL_Force.fFz - fSlow) * cCycle / (0.2 + cCycle);
```

## 4. Limit, hysteresis aur memory ke saath

```iecst
PROGRAM P_ForceLimit
VAR
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Term 1 (EK1200)^Term 3 (EL2008)^Channel 1^Output'}
    bLamp AT %Q* : BOOL;
    fLimit   : LREAL := 300.0;      // N
    fRelease : LREAL := 250.0;      // thoda kam, taaki lamp flicker na kare
    bHigh    : BOOL;
    tonHigh  : TON;
    bStop    : BOOL;                // bReset tak rehta hai
    bReset   : BOOL;
    fPeak    : LREAL;
END_VAR
// ---------- Implementation ----------
IF ABS(GVL_Force.fFz) > fLimit THEN
    bHigh := TRUE;
ELSIF ABS(GVL_Force.fFz) < fRelease THEN
    bHigh := FALSE;
END_IF
tonHigh(IN := bHigh, PT := T#30MS); // chhoti si thokar par rukna nahi hai

IF tonHigh.Q OR NOT GVL_Force.nStatus.0 THEN
    bStop := TRUE;                  // sensor ready na ho tab bhi stop
ELSIF bReset THEN
    bStop := FALSE;
    fPeak := 0.0;
END_IF
fPeak := MAX(fPeak, ABS(GVL_Force.fFz));
bLamp := bHigh;
```

> **Safety:** Ye limit tool ko bachati hai, insaan ko nahi. Insaan ki suraksha ke liye certified safety system chahiye.

## 5. Tool ka weight hatao

Tare robot ki ek hi position ke liye sahi hota hai. Tool jhuke to uska weight Z axis se X axis par chala jata hai. Angle pata ho to calculate kar sakte ho.

```iecst
PROGRAM P_ToolWeight
VAR
    fTilt     : LREAL := 0.0;       // robot tool ko kitna jhukata hai, degree
    fWeight   : LREAL := 20.0;      // tool ka weight, N
    fContactX : LREAL;              // sirf contact ka force
    fContactZ : LREAL;
END_VAR
// ---------- Implementation ----------
// Gravity neeche kheenchti hai. Sensor ke axes me wo tilt ke saath ghoomti hai.
fContactZ := GVL_Force.fFz + fWeight * COS(fTilt * 3.14159265 / 180.0);
fContactX := GVL_Force.fFx - fWeight * SIN(fTilt * 3.14159265 / 180.0);
```

## 6. Axis ke saath press-fit

Axis neeche jata hai jab tak part mehsoos na ho, phir 400 N tak dabata hai aur dekhta hai kitna andar gaya. Force **aur** path dono milkar batate hain ki part sahi hai ya nahi.

```mermaid
stateDiagram-v2
    [*] --> Neeche
    Neeche --> Dabao: force 20 N se upar
    Dabao --> Ruko: 400 N ya 30 mm
    Ruko --> Upar: 500 ms
    Upar --> [*]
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
    fTouch  : LREAL;                // pehle contact ki position
    fDepth  : LREAL;                // kitna andar dabaya
    bOk     : BOOL;
    bNotOk  : BOOL;
    tonHold : TON;
END_VAR
// ---------- Implementation ----------
Axis1();
// Simulation: 60 mm se ek spring. Asli machine par sirf: fForce := ABS(GVL_Force.fFz);
fForce := MAX(ABS(GVL_Force.fFz), (Axis1.NcToPlc.ActPos - 60.0) * 20.0);

fbPower(Axis := Axis1, Enable := TRUE, Enable_Positive := TRUE, Enable_Negative := TRUE);
tonHold(IN := nStep = 30, PT := T#500MS);

CASE nStep OF
    0:  // dheere neeche
        IF fbPower.Status THEN
            fbDown.Execute := TRUE;
            nStep := 10;
        END_IF
    10: // contact dhoondo
        IF fForce > 20.0 THEN
            fTouch := Axis1.NcToPlc.ActPos;
            nStep  := 20;
        END_IF
    20: // 400 N tak dabao, par 30 mm se zyada nahi
        fDepth := Axis1.NcToPlc.ActPos - fTouch;
        IF fForce >= 400.0 OR fDepth > 30.0 THEN
            bOk    := (fForce >= 400.0) AND (fDepth > 10.0);
            bNotOk := NOT bOk;
            fbDown.Execute := FALSE;
            fbHalt.Execute := TRUE;
            nStep := 30;
        END_IF
    30: // thodi der ruko
        IF tonHold.Q THEN
            fbHalt.Execute := FALSE;
            fbUp.Execute   := TRUE;
            nStep := 40;
        END_IF
    40: // wapas upar
        IF fbUp.Done THEN
            fbUp.Execute := FALSE;
            nStep := 50;
        END_IF
END_CASE

fbDown(Axis := Axis1, Velocity := 25.0, Direction := MC_Positive_Direction);
fbHalt(Axis := Axis1);
fbUp(Axis := Axis1, Position := 0.0, Velocity := 200.0);
```

## Kaam karne ke modes ek table me

| Kya chahiye | Filter aur tare | Kya dekhna hai |
|---|---|---|
| contact dhoondna | filter band ya 2x, tare theek pehle | force ka jump |
| set force se dabana | filter 4x, har part se pehle tare | force aur path |
| tolna | filter 16x, khaali gripper ke saath tare | Fz, shaant hone ka wait |
| process par nazar | filter cycle ke hisaab se, tare shift me ek baar | sabse badi value |

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/40-force-torque-schunk-fts/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 39. Absolute encoder: Baumer EAL580-SC (EtherCAT)](39-encoder-baumer-eal580.md) | [Saare chapters](README.md) | [41. Servo drive: Leadshine EL7-EC400S aur 750 W motor →](41-servo-leadshine-el7.md)
