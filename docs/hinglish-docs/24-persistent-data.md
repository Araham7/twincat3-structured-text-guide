# 24. Persistent data

**🌐 Language:** [English](../english-docs/24-persistent-data.md) | **Hinglish** · Part 4: Advanced

**Is chapter me:**

- [Persistent variables declare karna](#persistent-variables-declare-karna)
- [TwinCAT inhe kaise save karta hai](#twincat-inhe-kaise-save-karta-hai)
- [PERSISTENT ya RETAIN?](#persistent-ya-retain)
- [Command par save karna](#command-par-save-karna)
- [Kuch load hua? Start par check karo](#kuch-load-hua-start-par-check-karo)
- [Values check karo](#values-check-karo)
- [Kya persistent hona chahiye?](#kya-persistent-hona-chahiye)
- [Aam galtiyan](#aam-galtiyan)
- [Quiz](#quiz)

---

Production count, operating hours ya calibration offset jaisi values restart ke baad bhi bachni chahiye. Normal variable ye nahi kar sakta: TwinCAT ke har start ke baad use phir se start value milti hai.

## Persistent variables declare karna

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL PERSISTENT
    nTotalParts   : UDINT;
    fSensorOffset : LREAL := 0.0;
END_VAR
```

`PERSISTENT` PROGRAM ya FB me `VAR PERSISTENT` se bhi chalta hai. Phir bhi saari persistent values **ek alag GVL** me rakho (yahan `GVL_Persistent`): sab ek nazar me dekh lete hain kya save hota hai, aur values is par depend nahi karti ki FB instance kahan baitha hai.

## TwinCAT inhe kaise save karta hai

TwinCAT ye values **normal shutdown ya stop ke time** `.bootdata` file me save karta hai. Har PLC runtime ki ek file hoti hai, controller ke `Boot\Plc` folder me (pehle runtime, port 851, ke liye `Port_851.bootdata`). Nayi file likhne se pehle purani ka naam backup ke taur par `.bootdata-old` ho jata hai.

Agle start par TwinCAT file padhta hai aur values wapas rakhta hai. Values apne **naam aur type** se dhoondhi jati hain.

| Kya hua | Persistent values ka kya hota hai |
|---|---|
| TwinCAT ka normal stop ya shutdown | `.bootdata` me save |
| TwinCAT start | `.bootdata` se padhi jati hain, wo na ho to `.bootdata-old` se |
| Online Change | Value bani rehti hai |
| Download | Value bani rehti hai, agar naam aur type same hon |
| Reset Cold | Value bani rehti hai; normal variables ko start value |
| Reset Origin | **Sab kuch** start value par, persistent bhi |
| Achanak bijli gayi | Kuch save nahi: pichhle save ki values wapas aati hain |

> **Trap:** Bijli achanak jaye to kuch save nahi hota aur purani values wapas aa jati hain. Do solution hain:
> 1. UPS wale controller par Beckhoff ka UPS function block use karo (jaise built-in 1-second UPS wale CX controllers par library `Tc2_SUPS` se). Exact block controller model par depend karta hai.
> 2. Value badalne par khud save karo, `FB_WritePersistentData` (library `Tc2_Utilities`) se.

## PERSISTENT ya RETAIN?

| | `PERSISTENT` | `RETAIN` |
|---|---|---|
| Kahan rakhi | Disk par `.bootdata` file | NOVRAM (controller par bina battery wali memory) |
| Kya chahiye | Kuch khaas nahi | NOVRAM wala hardware aur project me retain handler |
| Kab save | Shutdown par ya `FB_WritePersistentData` se | Turant, har change par |
| Aam use | Lagbhag har project | Values jo bahut baar badalti hain aur kabhi nahi khoni chahiye |

Zyada TwinCAT 3 projects me `PERSISTENT` hi normal choice hai.

## Command par save karna

```iecst
PROGRAM P_SavePersistent
VAR
    fbWrite : FB_WritePersistentData;
    fbEdge  : R_TRIG;
    bSave   : BOOL;
END_VAR
// ---------- Implementation ----------
fbEdge(CLK := bSave);
fbWrite(
    NETID := '',                    // '' = local system
    PORT  := 851,                   // pehla PLC runtime
    START := fbEdge.Q);
```

Har cycle save mat karo; flash/SSD ki umar kam hoti hai.

Behtar version khud save karta hai: value badalne ke kuch der baad, aur kuch minute me ek baar se zyada kabhi nahi. Errors bhi dikhata hai:

```iecst
PROGRAM P_AutoSave
VAR
    fbWrite     : FB_WritePersistentData;
    fbWait      : TON;
    nLastParts  : UDINT;
    fLastOffset : LREAL;
    bChanged    : BOOL;
    bStart      : BOOL;
    bSaveError  : BOOL;
    nSaveErrId  : UDINT;
END_VAR
// ---------- Implementation ----------
// yaad rakho ki kuch badla hai
IF GVL_Persistent.nTotalParts <> nLastParts OR GVL_Persistent.fSensorOffset <> fLastOffset THEN
    nLastParts  := GVL_Persistent.nTotalParts;
    fLastOffset := GVL_Persistent.fSensorOffset;
    bChanged    := TRUE;
END_IF

// 5 minute me zyada se zyada ek save
fbWait(IN := bChanged AND NOT fbWrite.BUSY, PT := T#5M);
bStart := fbWait.Q;
IF bStart THEN
    bChanged := FALSE;
END_IF

fbWrite(NETID := '', PORT := 851, START := bStart);
IF fbWrite.ERR THEN
    bSaveError := TRUE;
    nSaveErrId := fbWrite.ERRID;
END_IF
```

Jo value operator jaan-boojh kar badalta hai, jaise nayi calibration, use operator ke confirm karte hi save karo.

## Kuch load hua? Start par check karo

TwinCAT system variable `_AppInfo` me batata hai ki file padhi ja saki ya nahi:

| Variable | TRUE ka matlab |
|---|---|
| `TwinCAT_SystemInfoVarList._AppInfo.BootDataLoaded` | Persistent values bina error ke load hui |
| `TwinCAT_SystemInfoVarList._AppInfo.OldBootData` | Normal file nahi thi, backup `.bootdata-old` use hua |

`_AppInfo.PersistentStatus` ye bhi batata hai ki saari (`PS_All`), sirf kuch (`PS_Partial`) ya koi bhi nahi (`PS_None`) persistent values wapas aayi.

```iecst
PROGRAM P_CheckBootData
VAR
    bFirst      : BOOL := TRUE;
    bDataWarn   : BOOL;
END_VAR
// ---------- Implementation ----------
IF bFirst THEN
    bFirst := FALSE;
    // backup use hua: bijli jaane se pehle ke aakhri minute missing hain
    bDataWarn := NOT TwinCAT_SystemInfoVarList._AppInfo.BootDataLoaded
                 OR TwinCAT_SystemInfoVarList._AppInfo.OldBootData;
END_IF
```

`bDataWarn` ko HMI par dikhao, taaki operator jaane ki count thoda kam ho sakta hai.

## Values check karo

File kharab ho sakti hai, ya do software versions ke beech kisi value ka matlab badal sakta hai. Start par persistent values ko aise check karo jaise bahar se aayi hon:

```iecst
PROGRAM P_Plausible
VAR
    fOffset  : LREAL := 12.5;       // GVL_Persistent.fSensorOffset ki jagah
    nRecipe  : INT := 37;           // persistent recipe number ki jagah
    bFixed   : BOOL;
END_VAR
// ---------- Implementation ----------
IF fOffset < -5.0 OR fOffset > 5.0 THEN
    fOffset := 0.0;                 // safe value
    bFixed  := TRUE;                // operator ko batao
END_IF
IF nRecipe < 1 OR nRecipe > 20 THEN
    nRecipe := 1;
    bFixed  := TRUE;
END_IF
```

Chalao: dono values range se bahar hain aur safe values par set ho jati hain.

## Kya persistent hona chahiye?

| Haan | Nahi |
|---|---|
| Total parts, operating hours | Start aur stop commands |
| Calibration aur offsets | State machine ke states |
| Aakhri chuna recipe number | Timers aur edges |
| Maintenance ke counters | Values jo PLC dobara naap sakta hai |

Persistent start command machine ko power on ke baad khud start kar dega. Persistent state machine ko kisi aise step ke beech me daal sakta hai jo asli machine se match hi nahi karta.

## Aam galtiyan

1. **Persistent variable ka naam badalna.** Value naam se dhoondhi jati hai. Rename ke baad wo start value se shuru hota hai. Rename zaroori ho to naye software version me ek baar purani value copy karo.
2. **Type badalna.** `UINT` se `UDINT` convert ho sakta hai, par badla STRUCT values kho sakta hai. Asli `.bootdata` ki copy se test karo.
3. **Kai baar use hone wale FB me PERSISTENT.** Har instance apni value apne path par save karta hai. Instance array ya doosre program me gaya, value gayi.
4. **Galti se Reset Origin.** Ye saari persistent values bhi mita deta hai. Use karne se pehle important values likh lo.
5. **Bada data.** `PERSISTENT` me bade arrays har start aur save ko slow karte hain. Recipes aur logs files ya database me rakho.
6. **Test nahi kiya.** Delivery se pehle test karo: save karo, hard switch off, switch on, compare karo.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/24-persistent-data/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 23. Memory alignment](23-memory-alignment.md) | [Saare chapters](README.md) | [25. Multi-tasking →](25-multi-tasking.md)
