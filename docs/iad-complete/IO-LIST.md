# IAD: I/O list, data types aur linking

Ye IAD ke PLC ki poori I/O list hai: kaunsa taar kis channel par, variable ka naam, type, aur matlab.

- **TwinCAT ka code:** [plc/IAD-IO.st](plc/IAD-IO.st), har line par comment. Wahi cheez alag files mein: [plc/TwinCAT](plc/TwinCAT) (`.TcDUT`, `.TcGVL`, `.TcPOU`).
- **Taar ke number:** [WIRE-CODES.md](WIRE-CODES.md).
- **Status:** 26 December 2026. Official manuals se milaya, code simulator mein chalaya. **Asli TwinCAT aur asli machine par abhi test nahi hua.**

## Kaun kya chalata hai

```mermaid
flowchart LR
  LS[Limit switches, button, sensors] -->|BOOL| DI[EL1859]
  WZ[Rope sensor] --> TR[Transmitter] -->|4 se 20 mA| AI[EL3072]
  DI -->|"%I* BOOL"| PLC[PLC program]
  AI -->|"%I* INT + WORD"| PLC
  ENC[Baumer encoder] -->|"%I* STRUCT"| PLC
  FTS[SCHUNK box] -->|"%I* STRUCT"| PLC
  PLC -->|"%Q* BOOL"| V[Valve]
  PLC -->|AXIS_REF| NC[NC] -->|CiA 402| SEW[SEW drives]
  ES[Enabling switches] --> S1[EL1918] -->|safeBOOL| TS[TwinSAFE program] -->|safeBOOL| S2[EL2904] -->|STO| SEW
  TS -.->|copy, %I* BOOL| PLC
  PLC -.->|Run, Error Ack, %Q* BOOL| TS
```

PLC **STO nahi chalata**. Wo sirf TwinSAFE aur safety relay karte hain.

## 1. Digital inputs: EL1859, type `BOOL`

EL1859 ke 8 input = 8 bit, 8 output = 8 bit. Input filter 3 ms hai, isliye 3 ms se chhota signal nahi dikhega. TwinCAT mein input n ka link: **Channel n > Input**.

| Terminal | Input | Taar | Kahan se | Variable (`GVL_In.`) | TRUE | FALSE | Taar toota to |
|---|---|---|---|---|---|---|---|
| no. 1 | 1 | 311 | LS1 | `bLimitJ1Plus_NC` | jagah khaali | J1 plus end par | FALSE, chaal rukti hai |
| no. 1 | 2 | 312 | LS2 | `bLimitJ1Minus_NC` | jagah khaali | J1 minus end par | FALSE, chaal rukti hai |
| no. 1 | 3 | 313 | LS3 | `bLimitJ2Plus_NC` | jagah khaali | J2 plus end par | FALSE, chaal rukti hai |
| no. 1 | 4 | 314 | LS4 | `bLimitJ2Minus_NC` | jagah khaali | J2 minus end par | FALSE, chaal rukti hai |
| no. 1 | 5 | 315 | LS5 | `bLimitJ3_NC` | jagah khaali | J3 +164° ya −167° par | FALSE, chaal rukti hai |
| no. 1 | 6 | 316 | LS6 | `bLimitZTop_NC` | jagah khaali | Z sabse upar | FALSE, chaal rukti hai |
| no. 1 | 7 | 317 | LS7 | `bLimitZBottom_NC` | jagah khaali | Z sabse neeche | FALSE, chaal rukti hai |
| no. 1 | 8 | - | - | khaali | - | - | - |
| no. 2 | 1 | 322 | S3 | `bHandleGripButton` | daba hai | chhoda hai | FALSE, gripper nahi khulega |
| no. 2 | 2 | 342 | B2 | `bAirPressureOk` | hawa theek | hawa kam | FALSE, gripper mat kholo |
| no. 2 | 3 | 324 | B3 | `bGripperIsOpen` | jaws poore khule | nahi khule | FALSE |
| no. 2 | 4 | 327 | B4 | `bGripperIsClosed` | jaws poore band | nahi band | FALSE |
| no. 2 | 5 | 245 | PNOZ Y32 | `bSafetyRelayOn` | safety relay on | relay off | FALSE, program ruke |
| no. 2 | 6, 7, 8 | - | - | khaali | - | - | - |

`P_ReadInputs` NC signals ko ulta karke `GVL_Machine` mein saaf naam deta hai, jaise `bLimitJ1PlusHit`. Baaki program wahin se padhe.

## 2. Digital output: EL1859, type `BOOL`

| Terminal | Output | Point | Taar | Kahan | Variable (`GVL_Out.`) | TRUE | FALSE |
|---|---|---|---|---|---|---|---|
| no. 2 | 1 | 9 | 344 | Y1 | `bGripperValveOpen` | jaws kholo | jaws band |

**Link karte waqt dhyan do:** TwinCAT mein outputs Channel 9 se 16 kehlaate hain. Output 1 = **Channel 9 > Output**.

Baaki 15 output khaali hain. Valve spring wala hai: bijli jaane par jaws band rehte hain.

## 3. Rope sensor: EL3072 channel 1

| Kya | Variable (`GVL_In.`) | Type | TwinCAT mein kis se link |
|---|---|---|---|
| value | `nRopeTensionRaw` | `INT`, 16 bit signed | AI Standard Channel 1 > Value |
| status | `wRopeTensionStatus` | `WORD`, 16 bit | AI Standard Channel 1 > Status |

| Status bit | Naam | Matlab |
|---|---|---|
| 0 | Underrange | range se neeche (4 mA se kam) |
| 1 | Overrange | range se upar (20 mA se zyada) |
| 2 aur 3 | Limit 1 | apni limit 1, yahan use nahi |
| 4 aur 5 | Limit 2 | apni limit 2, yahan use nahi |
| 6 | Error | error limit paar |
| 14 | TxPDO State | TRUE = data galat hai |
| 15 | TxPDO Toggle | naya data aane par badalta hai |

### Dikkat kya hai

1. EL3072 dabbe se **±10 V** mode mein aata hai (CoE `800D:11` = 2). Sensor 4 se 20 mA bhejta hai. Bina setting badle value galat aayegi.
2. Voltage aur current ke **point alag** hain. Humara taar 358 sahi point par hai: **13** (channel 1, current). Point 1 voltage ka hai.
3. Dabbe se scaling **Extended Range** hai: 20 mA = **30518**, na ki 32767. 32767 se hisab karoge to load lagbhag 7 % kam dikhega.

### Current mode mein kaise laayein

**Tareeka A, Startup list (yahi karo).** Terminal badalne par bhi setting apne aap chali jaati hai.

1. TwinCAT ko Config mode mein karo aur I/O tree mein **EL3072** kholo.
2. **Startup** tab kholo aur **New** dabao.
3. List mein `800D` kholo, `800D:11` **Input Interface** chuno (Beckhoff ke manual mein iska naam Input Type hai).
4. Value **19** likho (hex 0x13). Iska matlab 4 se 20 mA.
5. Transition **P -> S** (Pre-Op se Safe-Op) rakho, OK.
6. Isi tarah `800D:12` **Integer Scaler** = **0** (Extended Range) jodo.
7. Isi tarah `800D:17` **Low Range Error** = **-763** jodo. Type `DINT`. ESI file mein ye pehle se -32768 hai, aur taar tootne par value sirf -7629 ke aas-paas jaati hai, isliye bina is setting ke Error bit par bharosa mat karo. Hamara program 3.6 mA khud bhi dekhta hai.
8. **Activate Configuration** karo.

**Tareeka B, CoE - Online tab (jaldi test ke liye).** Terminal online ho, `800D:11` par double-click, 19 likho. Naya terminal lagane par ye dobara karna padega.

`11`, `12` aur `17` **hex** subindex hain. Program se likhna ho to `nSubIndex := 16#11`, type `UINT` (2 byte).

| `800D:11` | Mode |
|---|---|
| 2 | ±10 V (dabbe se) |
| 14 | 0 se 10 V |
| 17 | ±20 mA |
| 18 | 0 se 20 mA |
| **19** | **4 se 20 mA, humara** |
| 20 | 4 se 20 mA NAMUR |

### Check kaise karein

`mA = 4 + raw / 30518 x 16`

| Current | `nRopeTensionRaw` (Extended Range) | Matlab |
|---|---|---|
| 0 mA | lagbhag -7629 | taar toota, F9 gaya ya transmitter band |
| 3.6 mA | -763 | isse neeche = fault |
| 4 mA | 0 | sensor ka zero |
| 12 mA | 15259 | aadha |
| 20 mA | 30518 | poora |
| 21 mA | 32425 | isse upar = fault |

Multimeter ko mA mein taar 358 ke saath series mein lagao aur `fMilliAmp` se milao. 0 mA wali value hisaab se nikli hai; asli terminal par taar nikaalkar ek baar dekh lena.

### kg mein kaise badlein

`FB_RopeTension` do point se calibration karta hai, load **ruka hua** ho:

1. Rope par sirf khaali tool: `bTeachZero` ko TRUE karo, phir FALSE.
2. 10 kg ka pata wazan lagao: `bTeachLoad` ko TRUE karo, phir FALSE.
3. 5 kg lagakar dekho, `fRopeLoadKg` 5 ke paas aana chahiye.

`bRopeLoadValid` FALSE ho to kg par bharosa mat karo.

## 4. TwinSAFE: EL1918 aur EL2904

TwinSAFE ke andar type **`safeBOOL`** hai. Safe data EtherCAT par FSoE ke packet mein jaata hai, isliye PLC mein seedha `BOOL` link karke kaam nahi chalta. Safety ka program alag **TwinCAT Safety Project** mein banta hai.

| Terminal | Taar | Kya | Safety project mein | PLC mein copy (`GVL_In.stSafety.`) |
|---|---|---|---|---|
| EL1918 input 1 (point 1, 2) | 331, 332 | enabling switch baayan | `safeBOOL` | `bEnableSwitchLeft`, `BOOL` |
| EL1918 input 2 (point 9, 10) | 333, 334 | enabling switch daayan | `safeBOOL` | `bEnableSwitchRight`, `BOOL` |
| EL2904 output 1 (point 1) | 204 | STO channel 1 | `safeBOOL` | `bStoReleaseCh1`, `BOOL` |
| EL2904 output 2 (point 5) | 205 | STO channel 2 | `safeBOOL` | `bStoReleaseCh2`, `BOOL` |

ESI file mein inke naam: EL1918 mein `FSIN Module 1.Input` aur `FSIN Module 2.Input`, saath mein har input ka `Module Fault`. EL2904 mein `OutputChannel1` aur `OutputChannel2`.

Group ke signals saade `BOOL` hain:

| TwinSAFE ka naam | Taraf | Variable |
|---|---|---|
| Run/Stop | PLC se safety, `%Q*` | `GVL_Out.stSafetyCmd.bGroupRun` |
| Err Ack | PLC se safety, `%Q*` | `GVL_Out.stSafetyCmd.bGroupErrorAck` |
| FB Err, Com Err, Out Err | safety se PLC, `%I*` | `bGroupFbError`, `bGroupComError`, `bGroupOutError` |

Kaise jodein:

1. Solution mein TwinCAT Safety Project jodo, target system **EL1918** (safety program isi terminal mein chal sakta hai; TwinCAT 3.1 build 4022.25 ya naya chahiye).
2. EL1918 aur EL2904 ke Alias Devices import karo aur dono ka FSoE address terminal ke switch se milao.
3. Logic: baayan AUR daayan enabling switch = output 1 aur output 2.
4. PLC wale har signal ke liye **standard** alias device banao aur upar ke variables se link karo. `Run/Stop` aur `Err Ack` link kiye bina project valid nahi hota.

> **EL2904 ki ek zaroori setting:** parameter **Current measurement active** = **FALSE** karna hai. **Beckhoff ki ESI file mein ye pehle se TRUE hai**, isliye khud badalna padega. TRUE hone par har output se kam se kam 20 mA behna chahiye. Humare output PNOZ ke contacts se hokar STO tak jaate hain: relay khulte hi current 0 ho jaata hai aur terminal error dega.

> **Safety:** Ye logic aur dono setting ek machine safety specialist risk assessment ke baad pakka kare. EL2904 ke test pulse SEW ke STO input ko pasand hain ya nahi, wo check abhi baaki hai.

## 5. EtherCAT devices

**Index = joint ka number, bus ka kram nahi.** Bus par encoder J1, **J4**, J2, J3 ke kram mein lage hain. Link karte waqt yahi galti sabse aasan hai.

| Index | Joint | Encoder bus par | SEW axis |
|---|---|---|---|
| 1 | J1, column | pehla | pehla |
| 2 | J2, Arm-2 | **teesra** | doosra |
| 3 | J3, tool | **chautha** | teesra |
| 4 | winch, Z | **doosra** | chautha |

### Baumer EAL580: `GVL_In.aEncoder[1..4]`, `ST_EncoderIn`

Process Data tab mein **set 3** (`1A02h`) chuno; power on par set 1 hota hai, usme sirf position hai. Set 3 kul 16 byte ka hai. ESI file mein alarms aur warnings `UINT` hain; yahan `WORD` rakha hai, size wahi 16 bit hai aur bits padhna aasan.

| Member | Type | Object | Matlab |
|---|---|---|---|
| `nPosition` | `UDINT` | 6004h | steps, 8192 = 1 chakkar |
| `nSpeed` | `DINT` | 2004h | speed |
| `nTime` | `UDINT` | 2000h | system time |
| `wAlarms` | `WORD` | 6503h | 0 = theek |
| `wWarnings` | `WORD` | 6505h | 0 = theek |

### SCHUNK FTS, box IFB-EC: 34 byte aata hai, 6 byte jaata hai

| Variable | Type | Box mein naam | Unit |
|---|---|---|---|
| `GVL_In.stForceSensor.nStatus` | `DWORD` | Status Double Word | bits |
| `.nCounter` | `UINT` | Sample Counter | - |
| `.nFx`, `.nFy`, `.nFz` | `DINT` | Fx, Fy, Fz | N x 1000 |
| `.nMx`, `.nMy`, `.nMz` | `DINT` | Tx, Ty, Tz | Nm x 1000 |
| `.nDebug` | `DINT` | Debug | use nahi |
| `GVL_Out.stForceSensorCmd.wControl` | `WORD` | Command Word | bit 0 = tare |
| `.nToolNo` | `UINT` | Tool Settings Number | 0 se 3 |
| `.nFilterNo` | `UINT` | Noise Reduction Filter Number | 0 se 4 |

### SEW MDA90A: `GVL_Axis.aAxis[1..4]`, `AXIS_REF`

`AXIS_REF` par `AT %I*` nahi lagta. Har element ko **MOTION > NC axis** se link karo. NC khud ye baat karta hai:

| Object | Kya | Type | Taraf |
|---|---|---|---|
| 6040h | control word | `UINT` | drive ko |
| 6041h | status word | `UINT` | drive se |
| 607Ah | target position | `DINT` | drive ko |
| 6064h | asli position | `DINT` | drive se |

Extra jaankari: `aDriveInfo[i].nErrorCode` `UINT` 603Fh, `aDriveInfo[i].nTorqueActual` `INT` 6077h (0.1 %).

Types SEW ki asli ESI file se mile (`SEW_MOVI-C_MOVIDRIVE_CiA402.xml` V12, 26 December 2026): sab sahi. Drive **E variant** (`-E00`, CiA 402) hona chahiye, `-S00` TwinCAT NC se is tarah nahi chalega. Firmware 5.00 ya naya.

**TwinCAT mein slot bharna:** drive ke **Slots** tab mein har axis ke liye module chuno.

| Slot | Module | Kyun |
|---|---|---|
| Axis 1 | **Mode of operation - CSP** (`04020002h`) | NC har cycle nayi position bhejta hai. Mode 8 (CSP) start par khud likha jaata hai |
| DriveSafety Axis 1 | **FSoE empty** (khaali) | hamara STO taar se hai (X6), EtherCAT se nahi |
| Axis 2 | khaali | MDA90A mein ek hi axis hai |

> **Dhyan do:** TwinCAT mein pehle se **Switching modes of operation** laga aata hai, CSP nahi. Usme mode (6060h) har cycle PLC ko bhejna padta hai; 0 raha to motor nahi chalegi. Isliye module khud badlo.

CSP module mein pehle se kya aata hai:

| PDO | Data |
|---|---|
| 1600h, drive ko | 6040h `UINT`, 607Ah `DINT` |
| 1A00h, drive se | 6061h `SINT`, 1 byte khaali, 6041h `UINT`, 6064h `DINT` |

**603Fh aur 6077h isme nahi hain.** `aDriveInfo` ke liye inhe 1A00h mein khud jodo: Process Data tab, 1A00h, PDO Content, Insert. File dono ko process data mein jodne deti hai.

**Axis scaling**, SEW gear aur belt dono milakar (65536 = motor ka 1 chakkar):

| Axis | Gear x belt | Kul ratio | Numerator | Denominator | Unit |
|---|---|---|---|---|---|
| 1 | 100 x 72/28 | 257.142857 | 1.4 | 65536 | degree |
| 2 | 100 x 80/22 | 363.636364 | 0.99 | 65536 | degree |
| 3 | 28 x 60/25 | 67.2 | 5.357142857 | 65536 | degree |
| 4 | 28 | 28 | 23.113 | 65536 | mm (rope 103 mm radius par) |

Axis 4 ko naapkar theek karna hai: 1000 mm chalao aur asli doori dekho.

### Har device ki sehat: `ST_EcDeviceDiag`

| Member | Type | Kis se link | Theek kab |
|---|---|---|---|
| `bWcState` | `BOOL` | WcState > WcState | FALSE |
| `nState` | `UINT` | InfoData > State | 8 (OP) |

Kyun zaroori: EtherCAT taar tootne par input apni **purani** value par atak sakta hai. Limit switch TRUE par atka to machine end ko nahi dekhegi. Isliye `P_ReadInputs` terminal ke bina saari limit ko "daba hua" maanta hai.

## TwinCAT mein daalna

1. PLC project mein `plc/TwinCAT` ki files **Add > Existing Item** se jodo, ya `IAD-IO.st` se copy-paste karo. References mein library **Tc2_MC2** jodo, `AXIS_REF` usi mein hai.
2. Task mein `P_ReadInputs` sabse pehle rakho, 2 ms.
3. PLC project **Build** karo. Tab har `AT %I*` aur `AT %Q*` variable link karne ke liye dikhega.
4. Upar ki tables dekhkar har variable ko channel se link karo.
5. Pehle ek-ek switch haath se dabao aur Online value dekho. Motor uske baad.

## Khaali jagah (reserve)

EL1859 no. 1: input 8, output 1 se 8. EL1859 no. 2: input 6 se 8, output 2 se 8. EL3072 channel 2. EL1918 input 3 se 8. EL2904 output 3 aur 4. EL5102 poora.

## Kya kahan se confirm hua

| Cheez | Source |
|---|---|
| EL1859: 8 + 8 bit, 3 ms | [Beckhoff EL1859](https://infosys.beckhoff.com/content/1033/el18xx/13739577995.html), channel ke naam ESI file `Beckhoff EL1xxx.xml` se |
| EL3072: Input Type, Scaler, limits | [Beckhoff EL30xx, configuration data](https://infosys.beckhoff.com/content/1033/el30xx/11991225483.html) |
| EL3072: 30518, Extended Range | [Beckhoff EL30xx, measurement ranges](https://infosys.beckhoff.com/content/1033/el30xx/11335311627.html) |
| EL3072: Value `INT16`, status bits | [Beckhoff EL30xx manual, 6.5.7.1](https://download.beckhoff.com/download/document/io/ethercat-terminals/el30xx_en.pdf) |
| EL3072, EL1918, EL2904: PDO, types, defaults | Beckhoff ki ESI files (`Beckhoff EL30xx.xml`, `EL19xx.xml`, `ELx9xx.xml`), 26 December 2026 |
| EL1918: process image, safety program | [Beckhoff EL1918 manual](https://download.beckhoff.com/download/document/automation/twinsafe/el1918_en.pdf) |
| EL2904: parameters, 20 mA | [Beckhoff EL2904 manual](https://download.beckhoff.com/download/Document/automation/twinsafe/el2904_en.pdf) |
| `safeBOOL`, Standard-In, Standard-Out | [Beckhoff TwinSAFE function blocks](https://download.beckhoff.com/download/document/automation/twinsafe/twinsafe-logic-fb_en.pdf) |
| SEW types, modules, PDO | SEW ESI V12: [ZIP, 24 kB](https://download.sew-eurodrive.com/download/soft/SEW_XML-EC_MOVI-C_CiA402_MOVIDRIVEmodular-MOVIDRIVEsystem_V12-0.zip) |
| SEW 65536 | [SEW manual 27805557](https://download.sew-eurodrive.com/download/pdf/27805557.pdf) |
| Baumer aur SCHUNK types | asli ESI files: `Baumer_EAx580_EtherCAT_Encoders_ESI_V102.xml`, `SCHUNK_FTS_ESI_v2.3.0.xml`, 26 December 2026 |

ESI files company ki hain, isliye yahan nahi rakhi. [Beckhoff ki ESI files](https://download.beckhoff.com/download/configuration-files/io/ethercat/xml-device-description/_history) TwinCAT ke saath aati hain; SEW ki file upar ke link se.
