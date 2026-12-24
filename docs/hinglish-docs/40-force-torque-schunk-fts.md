# 40. Force/torque sensor: SCHUNK FTS 070, interface box FTS IFB-EC ke saath

**🌐 Language:** [English](../english-docs/40-force-torque-schunk-fts.md) | **Hinglish** · Part 6: Asli Devices

**Is chapter me:**

- [Dono devices](#dono-devices)
- [Sab kuch connect karo](#sab-kuch-connect-karo)
- [Lamps kya batate hain](#lamps-kya-batate-hain)
- [ESI file install karo](#esi-file-install-karo)
- [Process data](#process-data)
- [Command kaise chalta hai](#command-kaise-chalta-hai)
- [Practice: scan aur link](#practice-scan-aur-link)
- [Yahin try karo](#yahin-try-karo)
- [1. Force padho](#1-force-padho)
- [2. Tare: abhi ka load zero](#2-tare-abhi-ka-load-zero)
- [3. Filter: shaant ya tez](#3-filter-shaant-ya-tez)
- [4. Limit, hysteresis aur memory ke saath](#4-limit-hysteresis-aur-memory-ke-saath)
- [5. Box me tool save karo](#5-box-me-tool-save-karo)
- [6. Tool ka weight hatao](#6-tool-ka-weight-hatao)
- [7. Batao kya gadbad hai](#7-batao-kya-gadbad-hai)
- [8. Axis ke saath press-fit](#8-axis-ke-saath-press-fit)
- [Kaam karne ke modes ek table me](#kaam-karne-ke-modes-ek-table-me)
- [Agar na chale](#agar-na-chale)
- [SCHUNK Control Center, EtherCAT ke through](#schunk-control-center-ethercat-ke-through)
- [Sources](#sources)
- [Quiz](#quiz)

---

Ye sensor robot aur gripper ke beech lagta hai. Har dhakka aur har marod mehsoos karta hai, saari directions me: teen force aur teen torque. Saath wala interface box in signals ko EtherCAT ke numbers me badalta hai.

![Interface box, cable aur sensor, apna drawing](../book/devices/ifb.webp)

## Dono devices

| | Sensor FTS 070-1200-28 | Interface box FTS IFB-EC |
|---|---|---|
| Order number | 1598247 | 1603604 |
| Kaam | measure karta hai | calculate, filter, aur EtherCAT par baat |
| Size | 70 mm chauda, 42 mm ooncha | 32.5 mm chauda, 105.5 mm ooncha, 84 mm gehra |
| Weight | 0.36 kg | 0.22 kg |
| Jagah | robot par | cabinet me 35 mm rail par |
| Supply | box se | 12 / 24 / 48 V, 0.4 / 0.2 / 0.1 A |

| Sensor kya measure karta hai | |
|---|---|
| Fx, Fy | &plusmn;500 N |
| Fz | &plusmn;1200 N |
| Mx, My, Mz | &plusmn;28 Nm |
| Accuracy | end value ka 1 % se behtar, 22 &deg;C par |
| Naye values | 1000 per second tak |
| Protection | IP67 |

Naam me hi size hai: 070 = 70 mm, 1200 = Fz newton me, 28 = torque Nm me. Koi bhi FTS sensor kisi bhi interface box ke saath chalta hai, isliye box badalne par calibration nahi karna padta.

```mermaid
flowchart LR
    A["FTS 070<br/>strain gauges"] -->|FTS C-M8-M12-15| B["Interface box<br/>FTS IFB-EC"]
    B -->|EtherCAT| C["PLC"]
```

## Sab kuch connect karo

Box ke saamne, upar se neeche:

| Box par | Kya lagta hai |
|---|---|
| ANT | kuch nahi; sirf optional Bluetooth antenna ke liye |
| SENSOR (M12) | sensor cable. Uska doosra end, M8, sensor par lagta hai |
| IN (RJ45) | PC ya pichhle device se network cable |
| OUT (RJ45) | agle device ki network cable; aakhri device ho to khaali |
| 24V / GND | supply, wires 2 mm&sup2; tak |

Sensor cable M8 se M12 in lengths me milti hai:

| Naam | Length | Order number |
|---|---|---|
| FTS C-M8-M12-2 | 2 m | 1620893 |
| FTS C-M8-M12-5 | 5 m | 1608054 |
| FTS C-M8-M12-10 | 10 m | 1608056 |
| FTS C-M8-M12-15 | 15 m | 1608058 |
| FTS C-M8-M12-30 | 30 m | 1608070 |

Is chapter aur 3D model me **FTS C-M8-M12-15** hai. Ye 15 m lambi, 6 mm moti, shielded aur energy chain ke liye sahi hai ([SCHUNK](https://schunk.com/us/en/gripping-systems/accessories/sensor-cable-fts/fts-c-m8-m12-15/p/000000000001608058)).

![Sensor cable FTS C-M8-M12-15, apna drawing](../book/devices/fts_cable.webp)

1. Box ki supply band karo.
2. **M8** plug (6 pins) sensor par lagao. Isme key hai, isliye ek hi position me baithta hai. Phir ring kaso.
3. Cable cabinet tak le jao aur **M12** plug box ke **SENSOR** socket me lagao.
4. Supply on karo. **COM** lamp green ho jaye to sensor aur box baat kar rahe hain.

- Cables jodi ja sakti hain, par kul 30 m se lambi nahi.
- Plugs ko 0.8 Nm se zyada mat kaso.
- Functional earth connect karo, warna paas ke motors values me noise dalenge.
- Chalte robot par cable me loop rakho aur use sensor ko kheenchne mat do: sensor wo force bhi measure karega.

## Lamps kya batate hain

| Lamp | Sahi | Kuch gadbad |
|---|---|---|
| SYS | green: box start ho gaya | band: supply nahi |
| RDY | band | yellow flashing: service ko bulao |
| COM | green: box aur sensor baat kar rahe | band: sensor cable check karo |
| STATUS, RUN/MS | green | red: bada error; green aur red baari-baari: diagnosis ya firmware update |
| ERR/NS | green: OPERATIONAL; flashing green: abhi pahunch raha hai | red flashing: configuration galat; do red flash: PLC ne bhejna band kar diya |
| LINK / ACT | green / flashing | band: network cable check karo |

## ESI file install karo

ESI file ek XML file hai. Isse TwinCAT ko pata chalta hai ki device ke process data aur settings kya hain. Ye company ki file hai, isliye guide uska link deti hai, copy nahi.

- Interface box, Downloads tab: [SCHUNK FTS IFB-EC](https://schunk.com/us/en/automation-technology/accessories/interface-box-fts-ifb/fts-ifb-ec/p/000000000001603604)
- Sensor: [SCHUNK FTS 070-1200-28](https://schunk.com/us/en/automation-technology/force/torque-sensors/fts/fts-070-1200-28/p/000000000001598247)
- Settings ka software (SCHUNK Control Center): [schunk.com/downloads-software](https://schunk.com/downloads-software)

Phir TwinCAT 3 me:

1. TwinCAT XAE band karo.
2. `.xml` file ko `C:\TwinCAT\3.1\Config\Io\EtherCAT` me copy karo. Build 4026 me folder `C:\ProgramData\Beckhoff\TwinCAT\3.1\Config\Io\EtherCAT` hai.
3. TwinCAT dobara kholo, ya **TwinCAT > EtherCAT Devices > Reload Device Descriptions** chuno.
4. Config mode me **I/O > Devices** par right-click karke **Scan** chuno. Ab device apne naam se dikhna chahiye, unknown box ki tarah nahi.

File ka naam `SCHUNK_FTS_ESI_v2.3.0.xml` hai. Devices ki list me box **SCHUNK SE & Co. KG** ke neeche **SCHUNK FTS V2.3** naam se milta hai. Number box ke firmware se milna chahiye.

## Process data

Box PLC ko 34 bytes bhejta hai aur 6 bytes leta hai. Ye asli layout hai, commissioning instructions 1674269-EC (firmware 2.3) aur ESI file V2.3.0 se.

| PLC ko | Type | Matlab |
|---|---|---|
| Status Double Word | UDINT | status bits, neeche table |
| Sample Counter | UINT | aam taur par har nayi value par 2 badhta hai; 1 ya 3 bhi theek hai |
| Fx, Fy, Fz, Tx, Ty, Tz | 6 x DINT | value x 1000: 12 345 matlab 12.345 N |
| Debug | DINT | use nahi hota |

| PLC se | Type | Matlab |
|---|---|---|
| Command Word | WORD | bit 0 tare, bit 1 reset tare, bit 14 control chhodo, bit 15 restart; ek baar me ek hi bit |
| Tool Settings Number | UINT | 0 se 3: kaunsa saved tool use ho |
| Noise Reduction Filter Number | UINT | 0 se 4: 1, 2, 4, 8 ya 16 values ka average |

| Status bit | Matlab |
|---|---|
| 0 | kaam ke liye ready |
| 1 | control fieldbus ke paas hai |
| 2 | process data valid nahi |
| 3 | command error, jaise do bits ek saath |
| 4 | command poora hone par **badalta** hai |
| 5 | tool ya filter number allowed nahi |
| 6 | naya number milne par **badalta** hai |
| 7 | temperature range ke bahar |
| 8 | hardware error |
| 9 | mechanical overload |
| 10 | tumhari apni limit paar hui |
| 11 | sensor aur box ka firmware match nahi karta |

Status bit 2 (valid nahi) tab aata hai jab tool settings unlock hon, hardware error ho, overload hua ho, ya temperature range ke bahar ho.

> **Naam:** Ye naam ESI file V2.3.0 ke hain. Purani files me alag hain, jaise "Status Bits" aur "FT Sensor". Alag hon to sirf neeche ki list ke links badlo, programs wahi rahenge. SCHUNK torque ko Tx, Ty, Tz kehta hai; is guide ke programs me Mx, My, Mz likha hai.

ESI file me distributed clock (DC) nahi hai. Yaani box apne rhythm me measure karta hai, aur **Sample Counter** batata hai ki value nayi hai ya nahi.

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

## Command kaise chalta hai

Box command ka jawab status bit 4 ko **badalkar** deta hai, 0 se 1 ya 1 se 0. Isliye PLC pehle bit yaad rakhta hai, phir command set karta hai, bit alag hone tak rukta hai, aur command wapas leta hai.

```mermaid
sequenceDiagram
    participant P as PLC
    participant B as Interface box
    P->>P: status bit 4 yaad rakho
    P->>B: control bit 0 = TRUE (tare)
    B->>B: 10 values ka average
    B->>P: status bit 4 badalta hai
    P->>B: control word = 0
```

Ye block ye sab karta hai, aur values ko 1000 se divide karke counter par bhi nazar rakhta hai. Is chapter ke saare programs isi ko use karte hain.

```iecst
FUNCTION_BLOCK FB_Fts
VAR_INPUT
    bTare   : BOOL;                 // edge: abhi ka load naya zero
    bClear  : BOOL;                 // edge: asli values wapas
    nTool   : UINT;                 // tool setting, 0 se 3
    nFilter : UINT;                 // 0 = 1, 1 = 2, 2 = 4, 3 = 8, 4 = 16 values ka average
END_VAR
VAR_OUTPUT
    fFx, fFy, fFz : LREAL;          // N
    fMx, fMy, fMz : LREAL;          // Nm
    bValid    : BOOL;               // tabhi values use karo
    bOverload : BOOL;               // mechanical limit paar
    bLimit    : BOOL;               // apni limit paar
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

// counter chalna chahiye, warna values purani hain
tonDead(IN := GVL_Force.nCounter = nLast, PT := T#100MS);
nLast     := GVL_Force.nCounter;
bValid    := GVL_Force.nStatus.0 AND GVL_Force.nStatus.1 AND NOT GVL_Force.nStatus.2 AND NOT tonDead.Q;
bOverload := GVL_Force.nStatus.9;
bLimit    := GVL_Force.nStatus.10;

GVL_Force.nToolNo   := nTool;
GVL_Force.nFilterNo := nFilter;

// command: ek bit set karo, status bit 4 badalne tak ruko, bit wapas lo
fbTare(CLK := bTare);
fbClear(CLK := bClear);
IF NOT bBusy THEN
    IF fbTare.Q OR fbClear.Q THEN
        bOld   := GVL_Force.nStatus.4;
        bBusy  := TRUE;
        bError := FALSE;
        GVL_Force.nControl.0 := fbTare.Q;
        GVL_Force.nControl.1 := NOT fbTare.Q;       // do bits ek saath kabhi nahi
    END_IF
ELSIF GVL_Force.nStatus.4 <> bOld OR tonWait.Q THEN
    bError := GVL_Force.nStatus.4 = bOld;           // jawab nahi aaya
    bBusy  := FALSE;
    GVL_Force.nControl := 0;
END_IF
tonWait(IN := bBusy, PT := T#500MS);
```

> **Important:** Box start hote waqt control word me zero bhejo. Power on par pehle se set bit saaf command nahi hota.

## Practice: scan aur link

Khaali project se pehli force value tak ka raasta khud karo, bina hardware ke: Config mode, **Scan** (ya haath se Add New Item), variables link karo, Activate Configuration, Login, Start.

[Practice kholo](https://araham7.github.io/twincat3-structured-text-guide/#hi/40-force-torque-schunk-fts "Scan fts")

Sensor drive nahi hai, isliye NC axis nahi chahiye. Force aur status `AT %I*` wale variables me aate hain, command word `AT %Q*` wale variable se jaata hai. Ek baar Fx aur Fz ulte link karo, ya command word chhod do, aur dekho kya hota hai. Scan aur device yahan simulate hote hain.

## Yahin try karo

Is page ke kisi bhi program par **Run** dabao. Code ke saath device khulta hai: 3D model, live process data aur controls: sliders se sensor ko dabao aur marodo. Model ke upar ke buttons sensor, poora juda hua system, akela interface box (lamps ke saath) aur cable dikhate hain; neeche saare status aur control bits hain.

> **Dhyan do:** Simulated device public manual dekhkar seekhne ke liye banaya gaya hai. Asli device lagane se pehle naam, units aur defaults apne version ke manual aur ESI file se milao.

## 1. Force padho

Poore force ka size Pythagoras se nikalta hai. Ek number se zyada zaroori ye sawaal hai ki range ke end ke kitne paas ho.

```iecst
PROGRAM P_ForceRead
VAR
    fbFts    : FB_Fts;
    fForce   : LREAL;               // poore force ka size, N
    fSide    : LREAL;               // flange ke aar-paar, N
    fPercent : LREAL;               // measuring range ka istemal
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

> **Important:** Sensor se door laga force bada torque banata hai: 150 mm door 200 N matlab 30 Nm, jo is sensor ki range se zyada hai. Overload se sensor hamesha ke liye kharab ho sakta hai.

## 2. Tare: abhi ka load zero

Kitchen ke tarazu ke button jaisa. Tare tab karo jab gripper khaali latak raha ho, aur tool badalne ke baad phir se. Box 10 values ka average leta hai, isliye us waqt gripper hilna ya kisi cheez se lagna nahi chahiye.

```iecst
PROGRAM P_ForceTare
VAR
    fbFts  : FB_Fts;
    bTare  : BOOL;                  // button: yahan TRUE karo
    bClear : BOOL;                  // button
    nDone  : UDINT;                 // kitne commands poore hue
    fbDone : F_TRIG;
END_VAR
// ---------- Implementation ----------
fbFts(bTare := bTare, bClear := bClear);

fbDone(CLK := fbFts.bBusy);
IF fbDone.Q AND NOT fbFts.bError THEN
    nDone := nDone + 1;
END_IF
IF fbFts.bBusy THEN                 // button apne aap wapas
    bTare  := FALSE;
    bClear := FALSE;
END_IF
```

## 3. Filter: shaant ya tez

Har filter value ko shaant karta hai, par der bhi lagata hai. Display ke liye slow lo. Contact par rukne ke liye fast lo. Sensor ke page par **Noise** on karo aur Scope me dono values compare karo.

```iecst
PROGRAM P_ForceFilter
VAR
    fbFts   : FB_Fts;
    nFilter : UINT := 0;            // 0 se 4, sab try karo
    bWrong  : BOOL;                 // number allowed nahi, 7 try karo
    fSlow   : LREAL;                // PLC me apna filter, 200 ms
END_VAR
VAR CONSTANT
    cCycle  : LREAL := 0.01;        // s
END_VAR
// ---------- Implementation ----------
fbFts(nFilter := nFilter);
bWrong := GVL_Force.nStatus.5;

fSlow := fSlow + (fbFts.fFz - fSlow) * cCycle / (0.2 + cCycle);
```

## 4. Limit, hysteresis aur memory ke saath

```iecst
PROGRAM P_ForceLimit
VAR
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Term 1 (EK1200)^Term 3 (EL2008)^Channel 1^Output'}
    bLamp AT %Q* : BOOL;
    fbFts    : FB_Fts;
    fLimit   : LREAL := 300.0;      // N
    fRelease : LREAL := 250.0;      // kam, taaki lamp flicker na kare
    bHigh    : BOOL;
    tonHigh  : TON;
    bStop    : BOOL;                // bReset tak rehta hai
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
tonHigh(IN := bHigh, PT := T#30MS); // chhoti thokar par mat ruko

IF tonHigh.Q OR NOT fbFts.bValid THEN
    bStop := TRUE;                  // values valid na hon tab bhi stop
ELSIF bReset THEN
    bStop := FALSE;
    fPeak := 0.0;
END_IF
fPeak := MAX(fPeak, ABS(fbFts.fFz));
bLamp := bHigh;
```

> **Safety:** Ye limit tool ko bachati hai, insaan ko nahi. Insaan ki suraksha ke liye certified safety system chahiye.

## 5. Box me tool save karo

Box me chaar **tool settings** rehti hain, 0 se 3. Har ek me do cheezein hoti hain: tool ki nok kahan hai (torque ka zero point), aur tumhari apni limits. Tool badalne par PLC sirf doosra number bhejta hai.

| Object | Kya hai |
|---|---|
| 2060h:01 | unlock: likhne se pehle TRUE, baad me FALSE |
| 2061h, 2063h, 2065h, 2067h | tool 0, 1, 2, 3 ka zero point; subindex 1 se 3: x, y, z **metre** me, 4 se 6: teen angle radian me |
| 2062h, 2064h, 2066h, 2068h | tool 0, 1, 2, 3 ki limits; subindex 1 Fx upar, 2 Fx neeche, 3 Fy upar ... 12 Tz neeche |
| 3021h:01 | scaling, aam taur par 1000 |
| 2035h:01, 2036h:01 | temperature abhi ka, aur ab tak ka sabse zyada |
| 2031h:01 ... 12 | sensor kitni baar overload hua (sirf asli box me, simulator me nahi) |

> **Manual aur file me fark:** Manual subindex 0 se ginta hai. ESI file 1 se ginti hai, jaise EtherCAT me hota hai: subindex 0 sirf entries ki ginti hai. Yaani "Translation z" 2063h:**03** hai, :02 nahi. Likhne se pehle **CoE - Online** tab me check karo.

Settings unlock hone par measured values valid nahi hoti (status bit 2). Isliye robot kaam kar raha ho tab kabhi mat likho.

```iecst
PROGRAM P_ToolSetting
VAR
    fbFts   : FB_Fts;
    fbWrite : FB_EcCoESdoWrite;
    nWrite  : INT := 1;             // 1 se 4 = likh raha hai, 5 = ready, 99 = error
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
    1:  // unlock: ab se values valid nahi
        bUnlock := TRUE;
        nIndex := 16#2060; nSub := 1; pSource := ADR(bUnlock); nLength := SIZEOF(bUnlock);
    2:  // tool 1: zero point 150 mm aage, metre me
        fValue := 0.15;
        nIndex := 16#2063; nSub := 3; pSource := ADR(fValue); nLength := SIZEOF(fValue);
    3:  // tool 1: Fz ki neeche wali limit, status bit 10 deti hai
        fValue := -300.0;
        nIndex := 16#2064; nSub := 6; pSource := ADR(fValue); nLength := SIZEOF(fValue);
    4:  // lock: box values save karke use karta hai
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

> **Dhyan do:** Tool zero point theek wahin ho jahan force lagta hai, to torque 0 dikhata hai, jabki sensor khud bada torque jhel raha hota hai. Isliye in torques se overload ka andaza mat lagao; status bit 9 sensor par khud nazar rakhta hai.

Try karo: **Upar se dabao** aur **Side se dhakka** dabao. Tool 1 ke saath torque My badalta hai, aur Fz -300 N se neeche jaye to status bit 10 aata hai.

## 6. Tool ka weight hatao

Tare robot ki ek hi position ke liye sahi hota hai. Tool jhuke to uska weight Z axis se X axis par chala jata hai. Angle pata ho to calculate kar sakte ho.

```iecst
PROGRAM P_ToolWeight
VAR
    fbFts     : FB_Fts;
    fTilt     : LREAL := 0.0;       // robot tool ko kitna jhukata hai, degree
    fWeight   : LREAL := 20.0;      // tool ka weight, N
    fContactX : LREAL;              // sirf contact ka force
    fContactZ : LREAL;
END_VAR
// ---------- Implementation ----------
fbFts();
// Gravity neeche kheenchti hai. Sensor ke axes me wo jhukne ke saath ghoomti hai.
fContactZ := fbFts.fFz + fWeight * COS(fTilt * 3.14159265 / 180.0);
fContactX := fbFts.fFx - fWeight * SIN(fTilt * 3.14159265 / 180.0);
```

## 7. Batao kya gadbad hai

Operator ke liye ek text, sabse badi wajah pehle. Temperature parameter ke roop me aata hai, process data me nahi.

```iecst
PROGRAM P_FtsCheck
VAR
    fbFts   : FB_Fts;
    fbRead  : FB_EcCoESdoRead;
    tonNext : TON;
    fTemp   : REAL;                 // sensor ke andar, degree C
    sText   : STRING(80);
END_VAR
// ---------- Implementation ----------
fbFts();

IF GVL_Force.nStatus.8 THEN
    sText := 'Hardware error: service ko bulao';
ELSIF GVL_Force.nStatus.11 THEN
    sText := 'Sensor aur box ka firmware alag hai';
ELSIF fbFts.bOverload THEN
    sText := 'Overload: sensor kharab ho sakta hai';
ELSIF GVL_Force.nStatus.7 THEN
    sText := 'Zyada garam ya thanda';
ELSIF fbFts.bLimit THEN
    sText := 'Apni limit paar hui';
ELSIF NOT fbFts.bValid THEN
    sText := 'Start ho raha hai, unlock hai, ya nayi values nahi aa rahi';
ELSE
    sText := 'Sab theek hai';
END_IF

// har 2 second me temperature, parameter 2035h:01
fbRead(sNetId := '1.2.3.4.5.6', nSlaveAddr := 1006, nIndex := 16#2035, nSubIndex := 1,
    pDstBuf := ADR(fTemp), cbBufLen := SIZEOF(fTemp), bExecute := tonNext.Q, tTimeout := T#1S);
tonNext(IN := NOT tonNext.Q, PT := T#2S);
```

## 8. Axis ke saath press-fit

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
    fbFts   : FB_Fts;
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
fbFts();
// Simulation: 60 mm se ek spring. Asli machine par sirf: fForce := ABS(fbFts.fFz);
fForce := MAX(ABS(fbFts.fFz), (Axis1.NcToPlc.ActPos - 60.0) * 20.0);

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
| contact dhoondna | filter 0 ya 1, tare theek pehle | force ka jump |
| set force se dabana | filter 2, har part se pehle tare | force aur path |
| tolna | filter 4, khaali gripper ke saath tare | Fz, shaant hone ka wait |
| process par nazar | filter cycle ke hisaab se, tare shift me ek baar | sabse badi value |

## Agar na chale

| Kya dikhta hai | Ye karo |
|---|---|
| counter ruka hua hai | COM lamp band? Sensor cable aur dono plugs check karo |
| values 1000 guna badi | scaling se divide karo, parameter 3021h:01 |
| tare har doosri baar hi chalta hai | status bit 4 ke **badalne** ka wait karo, TRUE ka nahi |
| status bit 3 | do control bits ek saath set the; 0 bhejo, phir ek bit |
| status bit 2 TRUE hi rehta hai | tool settings abhi bhi unlock hain: 2060h:01 me FALSE likho |
| parameter likhne par error | subindex 0 me likh nahi sakte, values 1 se shuru hoti hain; tool settings unlock honi chahiye |
| status bit 1 FALSE hai, values ruki hain | control bit 14 set hai: control Ethernet ko de diya hai |
| I/O tree me unknown box | ESI file install karke device descriptions reload karo |

## SCHUNK Control Center, EtherCAT ke through

SCHUNK ka settings software PC par chalta hai aur TCP/IP bolta hai. Wo pehle se lagi EtherCAT cable use kar sakta hai (EoE, Ethernet over EtherCAT). Chhote me:

1. PLC ke dono network ports ko fixed address do, jaise 192.168.0.22 (normal network) aur 10.10.10.11 (EtherCAT).
2. EtherCAT master me **Advanced Settings > EoE Support** ke neeche **Connect to TCP/IP Stack** aur **IP Enable Router** on karo. Iske baad PLC restart karna padta hai.
3. Box me **Advanced Settings > Mailbox > EoE** ke neeche **Virtual Ethernet Port** aur **IP Port** on karo. IP address: koi khaali address, jaise 10.10.10.233. Default gateway: EtherCAT port, 10.10.10.11.
4. Configuration activate karo, Run mode me jao, phir box ko band karke on karo.
5. Control Center doosre PC par hai to us PC ko raasta batao, administrator command prompt me: `route ADD 10.10.10.0 MASK 255.255.255.0 192.168.0.22`
6. `ping 10.10.10.233` se test karo, phir Control Center me yahi address jodo.

Iske liye box OPERATIONAL me hona chahiye. Manual ke text me step 3 ke dono address ulte likhe hain; uski picture me waise hi hain jaise yahan.

## Sources

- SCHUNK, Commissioning instructions "FTS with EtherCAT interface", firmware 2.3.x, document 1674269-EC
- SCHUNK, Assembly and operating manual FTS, document 1635592
- `SCHUNK_FTS_ESI_v2.3.0.xml`, ESI file
- SCHUNK, catalog section FTS 070

Ye numbers yahan search karo [schunk.com](https://schunk.com/).

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/40-force-torque-schunk-fts/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 39. Absolute encoder: Baumer EAL580-SC (EtherCAT)](39-encoder-baumer-eal580.md) | [Saare chapters](README.md) | [41. Servo drive: Leadshine EL7-EC400S aur 750 W motor →](41-servo-leadshine-el7.md)
