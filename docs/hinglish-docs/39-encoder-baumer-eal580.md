# 39. Absolute encoder: Baumer EAL580-SC (EtherCAT)

**🌐 Language:** [English](../english-docs/39-encoder-baumer-eal580.md) | **Hinglish** · Part 6: Asli Devices

**Is chapter me:**

- [Device](#device)
- [ESI file install karo](#esi-file-install-karo)
- [ESI file kaise padhte hain](#esi-file-kaise-padhte-hain)
- [Process data](#process-data)
- [Practice: scan aur link](#practice-scan-aur-link)
- [Yahin try karo](#yahin-try-karo)
- [1. Angle, chakkar aur speed padho](#1-angle-chakkar-aur-speed-padho)
- [2. Length bina jump ke](#2-length-bina-jump-ke)
- [3. Preset: yahi jagah zero hai](#3-preset-yahi-jagah-zero-hai)
- [4. Steps ki ginti badlo](#4-steps-ki-ginti-badlo)
- [5. Electronic cam](#5-electronic-cam)
- [6. Kya value par bharosa kar sakte hain?](#6-kya-value-par-bharosa-kar-sakte-hain)
- [Operating modes](#operating-modes)
- [Housing ki lamps](#housing-ki-lamps)
- [Quiz](#quiz)

---

Encoder PLC ko shaft ka angle batata hai. **Absolute** encoder ko power band hone ke baad bhi angle yaad rehta hai, isliye machine ko homing nahi karni padti. EAL580-SC angle bhi ginta hai aur chakkar bhi.

![Encoder, apna drawing](../book/devices/enc.webp)

## Device

| | |
|---|---|
| Shaft | 10 x 20 mm, solid, ek taraf flat |
| Housing | 58 mm, clamping flange |
| Resolution | ek chakkar me 18 bit tak, chakkar 16 bit tak, dono milakar 31 bit tak |
| Accuracy | &plusmn;0.01&deg; |
| Supply | 10 se 30 V DC, 100 mA ya kam |
| Speed | 6000 rpm electrical, 10 000 rpm mechanical |
| Connection | M12: do D-coded EtherCAT ke liye (port 1 aur 2), ek supply ke liye |

Resolution exact version par depend karta hai. Is chapter me MT16-ST13 hai: ek chakkar me 8192 steps, 65 536 chakkar.

## ESI file install karo

ESI file ek XML file hai. Isse TwinCAT ko pata chalta hai ki device ke process data aur settings kya hain. Ye company ki file hai, isliye guide uska link deti hai, copy nahi.

- Product page, downloads ke saath: [Baumer EAL580-SC EtherCAT](https://www.baumer.com/p/39165)
- Manual: [Baumer EAx EtherCAT (PDF)](https://media.baumer.com/Baumer_EAx_EtherCAT_EN_MNL_1.pdf). Isme file ka naam hai `Baumer_EAx580_EtherCAT_Encoders_ESI_V102.xml`.

Phir TwinCAT 3 me:

1. TwinCAT XAE band karo.
2. `.xml` file ko `C:\TwinCAT\3.1\Config\Io\EtherCAT` me copy karo. Build 4026 me folder `C:\ProgramData\Beckhoff\TwinCAT\3.1\Config\Io\EtherCAT` hai.
3. TwinCAT dobara kholo, ya **TwinCAT > EtherCAT Devices > Reload Device Descriptions** chuno.
4. Config mode me **I/O > Devices** par right-click karke **Scan** chuno. Ab device apne naam se dikhna chahiye, unknown box ki tarah nahi.

Devices ki list me encoder ka naam **Baumer EAx580 EtherCAT Encoder** hai. File me is naam ki do entries hain (product code 200h aur 300h); scan apne aap sahi wali chunta hai.

## ESI file kaise padhte hain

ESI file ek saada text hai. Ise browser ya editor me kholo: TwinCAT device ke baare me jo bhi dikhata hai, yahin se aata hai. Ye chhota kiya hua example hai, asli file nahi.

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

| File me | Tumhare liye matlab |
|---|---|
| `Vendor`, `ProductCode`, `RevisionNo` | scan inhe asli device se milata hai |
| `Type` | I/O tree me naam |
| `RxPdo` | outputs: PLC se device ko |
| `TxPdo` | inputs: device se PLC ko |
| `Entry`, `DataType` | ek value; tumhare variable ka size same hona chahiye |
| `Fixed="1"` | ye set badal nahi sakte |
| `Exclude` | ye sets ek saath nahi chalte |
| `CoE`, `EoE`, `FoE` | EtherCAT par parameters, Ethernet, files (firmware) |
| `Dc` | device common clock use kar sakta hai |

Variable ka link inhi naamon se banta hai: `TIID^Device 1 (EtherCAT)^Box 5 (`**Type**`)^`**set ka naam**`^`**entry ka naam**.

## Process data

Encoder me process data ke saat sets (TxPDO) hain. **Process Data** tab me ek chuno. Power on ke baad set 1 active hota hai.

| Set | Object | Kya aata hai |
|---|---|---|
| 1 | 1A00h | position 6004h |
| 2 | 1A01h | position, speed 2004h |
| 3 | 1A02h | position, speed, system time 2000h, alarms 6503h, warnings 6505h |
| 4 | 1A03h | raw position 600Ch, sabse chhote cycle time ke liye |
| 5 | 1A04h | 3 jaisa, aur temperature 2120h |
| 6 | 1A05h | position, warnings, system time |
| 7 | 1A06h | position 2 bytes me, 2003h |

Yahan ke programs set 3 use karte hain. Naam ESI file V102 wale hain. Links code me hi likhe hain, `TcLinkTo` attribute me. TwinCAT bhi ise padhta hai, isliye click karke link karne ki zaroorat nahi. Tumhare I/O tree me device ka naam alag ho to naam badlo.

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

## Practice: scan aur link

Khaali project se pehli value tak ka raasta khud karo, bina hardware ke: Config mode, **Scan** (ya haath se Add New Item), process data chuno, variables link karo, Activate Configuration, Login, Start.

[Practice kholo](https://araham7.github.io/twincat3-structured-text-guide/#hi/39-encoder-baumer-eal580 "Scan enc")

Encoder drive nahi hai, isliye TwinCAT me iske liye NC axis nahi chahiye. Iski values seedhe `AT %I*` wale variables me jaati hain. Yahan tum **Linked to...** se haath se link karte ho; neeche ke programs me ye kaam `TcLinkTo` karta hai. Scan aur device yahan simulate hote hain.

## Yahin try karo

Is page ke kisi bhi program par **Run** dabao. Code ke saath device khulta hai: 3D model, live process data aur controls: slider se shaft ghumao, ya use drive ke motor se jodo.

> **Dhyan do:** Simulated device public manual dekhkar seekhne ke liye banaya gaya hai. Asli device lagane se pehle naam, units aur defaults apne version ke manual aur ESI file se milao.

## 1. Angle, chakkar aur speed padho

Position ek bada number hai. Ek chakkar ke steps se divide karo to chakkar milte hain, jo bache wo angle hai.

```iecst
PROGRAM P_EncoderRead
VAR
    nTurns  : UDINT;
    fAngle  : LREAL;                // degree
    fRpm    : LREAL;
END_VAR
VAR CONSTANT
    cSteps  : UDINT := 8192;        // ek chakkar ke steps, object 6001h se
END_VAR
// ---------- Implementation ----------
nTurns := GVL_Encoder.nPosition / cSteps;
fAngle := UDINT_TO_LREAL(GVL_Encoder.nPosition MOD cSteps) * 360.0 / UDINT_TO_LREAL(cSteps);
fRpm   := DINT_TO_LREAL(GVL_Encoder.nSpeed);
```

## 2. Length bina jump ke

Range ke end par encoder phir 0 se shuru hota hai. Ek hi direction me chalne wali belt kabhi na kabhi wahan pahunchti hai. **Difference** jodte jao, to jump se fark nahi padta.

```iecst
PROGRAM P_EncoderLength
VAR
    bFirst   : BOOL := TRUE;
    nOld     : UDINT;
    nDiff    : DINT;
    nSum     : LINT;                // bina limit badhta hai
    fLength  : LREAL;               // mm
    bReset   : BOOL;
END_VAR
VAR CONSTANT
    cSteps   : LREAL := 8192.0;
    cRange   : DINT  := 536870912;  // 8192 x 65536: yahan value phir 0 se shuru hoti hai
    cCircum  : LREAL := 200.0;      // ek chakkar me kitne mm belt
END_VAR
// ---------- Implementation ----------
IF bFirst OR bReset THEN
    nOld   := GVL_Encoder.nPosition;
    nSum   := 0;
    bFirst := FALSE;
END_IF

nDiff := UDINT_TO_DINT(GVL_Encoder.nPosition) - UDINT_TO_DINT(nOld);
IF nDiff > cRange / 2 THEN          // 0 ke paar peeche gaya
    nDiff := nDiff - cRange;
ELSIF nDiff < -(cRange / 2) THEN    // end ke paar aage gaya
    nDiff := nDiff + cRange;
END_IF
nOld    := GVL_Encoder.nPosition;
nSum    := nSum + nDiff;
fLength := LINT_TO_LREAL(nSum) / cSteps * cCircum;
```

## 3. Preset: yahi jagah zero hai

Position set karne ke teen tareeke:

- Housing ka button: 3 se 5 second dabao. Encoder object 2005h ki value le leta hai.
- TwinCAT, **CoE - Online** tab: object 6003h haath se likho.
- PLC: `Tc2_EtherCAT` library ka `FB_EcCoESdoWrite`.

```iecst
PROGRAM P_EncoderPreset
VAR
    fbWrite  : FB_EcCoESdoWrite;
    bSet     : BOOL;                // shuru karne ke liye TRUE karo
    nPreset  : UDINT := 0;
    bBusy    : BOOL;
    nErrId   : UDINT;
END_VAR
// ---------- Implementation ----------
fbWrite(
    sNetId     := '1.2.3.4.5.6',    // EtherCAT master ka AMS Net ID
    nSlaveAddr := 1005,             // encoder ka EtherCAT address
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
IF bSet AND NOT fbWrite.bBusy THEN  // ho gaya: command wapas lo
    bSet := FALSE;
END_IF
```

> **Important:** Encoder preset ko permanent memory me rakhta hai. Ise har cycle me kabhi mat likho, memory ghis jati hai. Sirf tab set karo jab machine khadi ho.

## 4. Steps ki ginti badlo

3600 steps ho to ek step 0.1 degree hai aur number padhna aasan hai. Do objects saath chalte hain: 6001h (ek chakkar ke steps) aur 6002h (kul steps).

```mermaid
flowchart LR
    A["6002h likho<br/>kul steps"] --> B["6001h likho<br/>steps per turn"]
    B --> C["Preset dobara karo"]
    C --> D["Position padho"]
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
    10: // 6002h: kul steps
        fbWrite(sNetId := '1.2.3.4.5.6', nSlaveAddr := 1005, nIndex := 16#6002, nSubIndex := 0,
            pSrcBuf := ADR(nTotal), cbBufLen := SIZEOF(nTotal), bExecute := TRUE, tTimeout := T#2S);
        IF NOT fbWrite.bBusy THEN
            nStep := SEL(fbWrite.bError, 20, 99);
            fbWrite(bExecute := FALSE);
        END_IF
    20: // 6001h: ek chakkar ke steps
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

Ye order manual ka hai. Kul steps kabhi bhi ek chakkar ke steps x 65 536 se zyada nahi ho sakte, warna encoder value lene se mana kar deta hai. Isliye pehle se zyada steps chahiye to 6001h pehle likho. Steps badalne par preset bhi mit jata hai. Power band hone ke baad nayi values tabhi bachengi jab unhe save karo: 1010h, subindex 1 me 16#65766173 (yaani "save" shabd) likho.

Asli encoder in do objects ko tabhi use karta hai jab 6000h me scaling on ho, bit 2. Wahin bit 0 ginti ki direction ulta karta hai.

## 5. Electronic cam

Ek angle par output switch karo, jaise glue valve. Shaft jitna tez ghoome, valve ko utna pehle switch karna padta hai.

```iecst
PROGRAM P_EncoderCam
VAR
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Term 1 (EK1200)^Term 3 (EL2008)^Channel 1^Output'}
    bGlue AT %Q* : BOOL;            // pehle output par glue valve
    fAngle : LREAL;
    fLead  : LREAL;                 // valve ko time lagta hai, isliye pehle switch karo
    fOnAt  : LREAL := 90.0;
    fOffAt : LREAL := 180.0;
    tValve : TIME := T#20MS;
END_VAR
// ---------- Implementation ----------
fAngle := UDINT_TO_LREAL(GVL_Encoder.nPosition MOD 8192) * 360.0 / 8192.0;
fLead  := DINT_TO_LREAL(GVL_Encoder.nSpeed) * 6.0 * TIME_TO_LREAL(tValve) / 1000.0;    // 1 rpm = 6 degree/s
bGlue  := (fAngle + fLead >= fOnAt) AND (fAngle + fLead < fOffAt);
```

## 6. Kya value par bharosa kar sakte hain?

Cable toot jaye tab bhi purani value variable me padi rehti hai. System time har cycle badalta hai, wo ruk jaye to naya data nahi aa raha. TwinCAT me box ka `WcState` aur `InfoData.State` bhi dekho.

```iecst
PROGRAM P_EncoderCheck
VAR
    nLastTime : UDINT;
    tonFrozen : TON;
    bAlarm    : BOOL;
    bTooFast  : BOOL;
    bFrozen   : BOOL;               // naya data nahi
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

| Mode (1C33h:01) | Kab measure karta hai? | Kis ke liye |
|---|---|---|
| 0 Free Run | apne 1 ms ke rhythm me | display, dheemi ginti |
| 1 SM3 | jab frame data padhta hai; cycle time 2201h me hota hai | normal PLC tasks |
| 2 DC Sync0 | baaki sabhi devices ke saath, ek hi pal me | axes, kai encoders saath |

TwinCAT me mode device ke **DC** tab me chunte hain: **DcOff** ya **DcSync0**. Cycle 100 microseconds ya zyada ho to process data ke saare sets chalte hain. Usse neeche, 62.5 microseconds tak, sirf set 4 poora chalta hai.

## Housing ki lamps

| Lamp | Matlab |
|---|---|
| RUN jal raha hai | OP: sab chal raha hai |
| RUN blink karta hai | PRE-OP: abhi shuru nahi, ya setting galat |
| RUN ek baar flash karta hai | SAFE-OP: inputs aate hain, outputs use nahi hote |
| ERR do baar flash karta hai | PLC ne bhejna band kiya: cable aur task dekho |

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/39-encoder-baumer-eal580/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 38. 30 ready HMI projects](38-hmi-projects.md) | [Saare chapters](README.md) | [40. Force/torque sensor: SCHUNK FTS 070, interface box FTS IFB-EC ke saath →](40-force-torque-schunk-fts.md)
