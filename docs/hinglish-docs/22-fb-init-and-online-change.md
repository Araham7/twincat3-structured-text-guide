# 22. FB_init, FB_exit aur Online Change

**🌐 Language:** [English](../english-docs/22-fb-init-and-online-change.md) | **Hinglish** · Part 4: Advanced

**Is chapter me:**

- [Constructor: FB_init](#constructor-fb_init)
- [Teen special methods](#teen-special-methods)
- [Calls ka order](#calls-ka-order)
- [Example: __NEW se buffer](#example-__new-se-buffer)
- [Download vs Online Change](#download-vs-online-change)
- [Online Change asal me kya karta hai](#online-change-asal-me-kya-karta-hai)
- [Online Change ke baad pointers](#online-change-ke-baad-pointers)
- [Kaam ke attributes](#kaam-ke-attributes)
- [Aam galtiyan](#aam-galtiyan)
- [Online Change se pehle checklist](#online-change-se-pehle-checklist)
- [Quiz](#quiz)

---

C++ me har class ka constructor aur destructor hota hai. TwinCAT 3 ke function block me bhi yahi cheez hai, bas naam alag hain: `FB_init` aur `FB_exit`. Ye sabse zyada tab kaam aate hain jab machine chalte-chalte program badla jata hai, yaani **Online Change** me.

## Constructor: FB_init

FB par right-click karo, **Add > Method** chuno aur dropdown se `FB_init` lo. Pehle do parameters fixed hain; unke baad apne parameters jod sakte ho:

```iecst
FUNCTION_BLOCK FB_Axis              // apna number FB_init se leta hai (method neeche)
VAR
    _nAxisId : UINT;
    _bReady  : BOOL;
END_VAR
// ---------- Implementation ----------
_bReady := _nAxisId > 0;
```

```iecst
METHOD FB_init : BOOL
VAR_INPUT
    bInitRetains : BOOL;            // TRUE = retain data set ho raha hai
    bInCopyCode  : BOOL;            // TRUE = Online Change ki wajah se call hua
    nAxisId      : UINT;            // apna parameter
END_VAR
// ---------- Implementation ----------
_nAxisId := nAxisId;
FB_init := TRUE;
```

Har instance declaration me, type ke peeche, apni value deta hai:

```iecst
VAR
    fbAxisX : FB_Axis(nAxisId := 1);
    fbAxisY : FB_Axis(nAxisId := 2);
END_VAR
```

Input `nAxisId` sirf method chalne tak zinda rehta hai. Isliye use `_nAxisId` me copy karte hain, jo instance ka apna hai.

> **Dhyan do:** Jab FB ke apne FB_init parameters hon, to har instance ko unhe dena padta hai. Tab `fbAxisZ : FB_Axis;` compile error deta hai. Aise FBs ke array me har element ki value chahiye: `aAxes : ARRAY[1..2] OF FB_Axis[(nAxisId := 1), (nAxisId := 2)];`

## Teen special methods

| Method | Kab chalta hai | Aam kaam |
|---|---|---|
| `FB_init` | Jab instance banta hai: PLC start par, Download ke baad aur Online Change me | Parameters copy karna, memory lena, settings check karna |
| `FB_reinit` | Online Change me instance copy hone ke baad | Pointers aur references dobara set karna |
| `FB_exit` | Instance hatne se pehle: Download, Reset Origin, TwinCAT stop, Online Change | `__NEW` ki memory `__DELETE` se free karna, handles band karna |

Inhe khud call mat karo; TwinCAT apne aap karta hai. `FB_exit` ka bhi ek fixed parameter hai, `bInCopyCode`, bilkul `FB_init` jaisa.

## Calls ka order

Normal start par:

| Step | Kya hota hai |
|---|---|
| 1 | Memory declaration ki start values se bharti hai |
| 2 | Har instance ke liye `FB_init` chalta hai (andar wale FBs pehle) |
| 3 | Task ka pehla cycle shuru hota hai |

Online Change me, jab FB ka layout badla ho:

| Step | Kya hota hai |
|---|---|
| 1 | **Purane** instance ka `FB_exit`, `bInCopyCode := TRUE` ke saath |
| 2 | **Naye** instance ka `FB_init`, `bInCopyCode := TRUE` ke saath |
| 3 | TwinCAT un sab variables ki values copy karta hai jo ab bhi hain (same naam aur type) |
| 4 | Naye instance ka `FB_reinit` |
| 5 | Agla cycle naye code ke saath chalta hai |

Seekh: `bInCopyCode = TRUE` hone par tumhare FB_init ke turant baad purani values wapas aa jati hain. Wahan aisa kaam mat karo jo copy ulta kar de, aur `FB_exit` me wo memory free mat karo jo naya instance abhi bhi use karta hai.

## Example: `__NEW` se buffer

Ek buffer jiska size har instance alag chunta hai. Memory router memory se `__NEW` se aati hai aur wapas free karni padti hai.

```iecst
FUNCTION_BLOCK FB_Buffer            // memory FB_init se, free FB_exit me
VAR
    _pData  : POINTER TO LREAL;
    _nSize  : UDINT;
    _nWrite : UDINT;
END_VAR
// ---------- Implementation ----------
// cyclic code buffer ko tabhi use karta hai jab wo bana ho
IF _pData = 0 THEN
    RETURN;
END_IF
```

```iecst
METHOD FB_init : BOOL
VAR_INPUT
    bInitRetains : BOOL;
    bInCopyCode  : BOOL;
    nSize        : UDINT;
END_VAR
// ---------- Implementation ----------
IF bInCopyCode THEN
    RETURN;                         // purana pointer abhi copy hoke aa jayega
END_IF
_nSize := nSize;
_pData := __NEW(LREAL, nSize);      // memory kam ho to 0
FB_init := _pData <> 0;
```

```iecst
METHOD FB_exit : BOOL
VAR_INPUT
    bInCopyCode : BOOL;
END_VAR
// ---------- Implementation ----------
IF bInCopyCode THEN
    RETURN;                         // naya instance ye memory use karta rahega
END_IF
IF _pData <> 0 THEN
    __DELETE(_pData);               // _pData ko 0 bhi kar deta hai
END_IF
FB_exit := TRUE;
```

Dono `IF bInCopyCode` checks ke bina har Online Change ek doosra buffer banata aur wo wala free kar deta jo abhi use me hai. Online Change ke baad ye classic crash hai.

> **Dhyan do:** `__NEW` router memory se memory leta hai. Wo chhoti ho to `__NEW` 0 deta hai. Use karne se pehle pointer hamesha check karo.

## Download vs Online Change

| | Download | Online Change |
|---|---|---|
| PLC rukta hai? | Haan | Nahi |
| Variables | Initial value par reset | Value bani rehti hai |
| Persistent variables | Value bani rehti hai | Value bani rehti hai |
| Pointers | Naye | **Invalid ho sakte hain** |
| Kab | Bade changes, naya project | Chalti machine par chhote changes |

> Chalti machine par Online Change se pehle yaad rakho ki naya logic turant lagu ho jata hai. Motion chal raha ho to pehle machine ko safe state me lao.

## Online Change asal me kya karta hai

TwinCAT naye code ko controller wale code se compare karta hai aur sirf changes load karta hai. Teen tarah ke changes alag behave karte hain:

| Change | Asar |
|---|---|
| Sirf implementation ka code | Sabse sasta case. Data apni jagah rehta hai. |
| FB me naya ya hataya variable, badla type | Is FB ke har instance ko memory me move aur copy kiya jata hai (upar ke steps) |
| Badla `TYPE` (STRUCT, ENUM) | Is type ka har variable, har jagah, copy hota hai |

- **Rename** kiya variable = delete + naya. Uski value chali jati hai aur use start value milti hai.
- Jis variable ka **type** badla (jaise `INT` se `DINT`), wo jahan ho sake convert hota hai; warna start value milti hai.
- Declaration me badli **start value** chalte variable ko nahi badalti. Wo sirf agle Download par kaam aati hai.
- **Login** ke baad TwinCAT dikhata hai kaunse objects badle. Ye list padho: list lambi ho to safe state me Download behtar hai.

## Online Change ke baad pointers

Pointer sirf ek address hai. Jab Online Change variable ko move karta hai, pointer purani jagah ko hi point karta rehta hai. Padhne par kachra milta hai; uske through likhne se doosra data kharab ho sakta hai.

Sabse safe tareeka: address sambhal ke mat rakho, har cycle naya lo:

```iecst
PROGRAM P_RefEveryCycle
VAR
    aTemps  : ARRAY[1..4] OF REAL := [20.5, 21.0, 22.5, 19.8];
    nSensor : INT := 2;
    refTemp : REFERENCE TO REAL;
    fCopy   : REAL;
END_VAR
// ---------- Implementation ----------
// reference har cycle dobara set karo: Online Change use purani jagah par nahi chhod sakta
nSensor := LIMIT(1, nSensor, 4);
refTemp REF= aTemps[nSensor];
IF __ISVALIDREF(refTemp) THEN
    fCopy := refTemp;
END_IF
```

Agar FB ke andar address rakhna hi pade, to use `FB_reinit` me dobara set karo:

```iecst
METHOD FB_reinit : BOOL
// ---------- Implementation ----------
_pFirst := ADR(_aValues[1]);        // instance move ho gaya: naya address lo
FB_reinit := TRUE;
```

## Kaam ke attributes

| Attribute | Asar |
|---|---|
| `{attribute 'call_after_init'}` FB par aur usi naam ke method par | Wo method `FB_init` ke baad chalta hai, jab start values set ho chuki hon |
| `{attribute 'no_copy'}` variable par | Online Change me copy nahi hota; start value milti hai. Pointers aur handles ke liye kaam ka. |
| `{attribute 'hide'}` | Variable ko online view aur symbol list se chhupata hai |

## Aam galtiyan

1. **FB_init me lamba kaam.** FB_init pehle cycle se pehle chalta hai. Wait loops nahi, file access nahi, ADS calls nahi jo jawab ka intezaar karein. Ye sab cyclic code me state machine se karo.
2. **FB_init me doosre instances use karna.** Instances ke beech FB_init ka order fixed nahi hai. Global FB shayad abhi taiyaar na ho. Sirf apna instance set karo.
3. **bInCopyCode ko ignore karna.** Memory do baar banti hai ya use me rehte hue free ho jati hai (buffer example dekho).
4. **Pointer hamesha ke liye rakhna.** Har cycle ya `FB_reinit` me set karo. `REFERENCE TO` ki bhi yahi problem hai.
5. **State machine ka Online Change.** ENUM value delete ya renumber karoge to chalta state achanak aisi value rakh sakta hai jo ab hai hi nahi. Naye states end me jodo aur CASE me `ELSE` rakho.
6. **FB_exit bhool jana.** `__NEW` ki memory jo kabhi free nahi hui, TwinCAT restart tak gayi.

## Online Change se pehle checklist

- [ ] Machine safe state me hai aur protected area me koi nahi hai.
- [ ] Login ke baad badle objects ki list padh li.
- [ ] Koi pointer ya reference bina `FB_reinit` ke ek cycle se agle cycle tak nahi rakha.
- [ ] Chalti state machine ki koi ENUM value delete ya renumber nahi hui.
- [ ] Project save hai aur version control me hai, taaki wapas ja sakun.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/22-fb-init-and-online-change/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 21. Object-Oriented Programming](21-object-oriented-programming.md) | [Saare chapters](README.md) | [23. Memory alignment →](23-memory-alignment.md)
