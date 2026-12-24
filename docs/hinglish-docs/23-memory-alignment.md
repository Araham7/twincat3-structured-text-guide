# 23. Memory alignment

**🌐 Language:** [English](../english-docs/23-memory-alignment.md) | **Hinglish** · Part 4: Advanced

**Is chapter me:**

- [Rule](#rule)
- [SIZEOF se naapo](#sizeof-se-naapo)
- [Padding kahan hai: mixed types ka struct](#padding-kahan-hai-mixed-types-ka-struct)
- [pack_mode: bilkul padding nahi](#pack_mode-bilkul-padding-nahi)
- [Byte order](#byte-order)
- [BIT type](#bit-type)
- [Aam galtiyan](#aam-galtiyan)
- [Quiz](#quiz)

---

Jab tak data PLC ke andar rehta hai, memory layout ka pata bhi nahi chalta. Ye tab important hota hai jab data PLC se bahar jata hai: TCP ya serial ka telegram, ADS se C#, C++ ya Python ka padha struct, byte buffer me `MEMCPY`. Tab ek galat byte uske peeche ki har value ko khiska deta hai.

## Rule

TwinCAT 3 me **8-byte alignment** hai, matlab 64-bit PC ke C jaisi padding hoti hai: har member aise address par shuru hota hai jo uske apne size se (zyada se zyada 8) divide ho.

| Type | Size | Kis multiple par shuru |
|---|---|---|
| `BOOL`, `BYTE`, `SINT`, `USINT` | 1 | 1 |
| `INT`, `UINT`, `WORD` | 2 | 2 |
| `DINT`, `UDINT`, `DWORD`, `REAL`, `TIME` | 4 | 4 |
| `LREAL`, `LINT`, `ULINT`, `LWORD`, `LTIME` | 8 | 8 |
| `STRING(n)` | n + 1 | 1 |
| `WSTRING(n)` | 2 · (n + 1) | 2 |
| `POINTER`, `REFERENCE`, interface | 64-bit system par 8, 32-bit par 4 | wahi |
| `STRUCT` | jod + padding | uska sabse bada member |

STRUCT ka total size bhi uske sabse bade member ke multiple tak round up hota hai. Isse uske array ka har element phir se aligned rehta hai.

```iecst
TYPE ST_Bad :
STRUCT
    nSmall1 : SINT;                 // 1 byte + 7 padding
    fValue  : LREAL;                // 8 bytes
    nSmall2 : SINT;                 // 1 byte + 7 padding
END_STRUCT                          // total 24 bytes
END_TYPE
```

```iecst
TYPE ST_Good :
STRUCT
    fValue  : LREAL;                // 8 bytes
    nSmall1 : SINT;                 // 1 byte
    nSmall2 : SINT;                 // 1 byte + 6 padding
END_STRUCT                          // total 16 bytes
END_TYPE
```

**Rule:** bade types pehle, chhote baad me.

## SIZEOF se naapo

Bytes kabhi haath se gin ke number code me mat likho. Compiler se poochho:

```iecst
PROGRAM P_Sizes
VAR
    stBad   : ST_Bad;
    stGood  : ST_Good;
    aGood   : ARRAY[1..10] OF ST_Good;
    nBad    : UDINT;
    nGood   : UDINT;
    nArray  : UDINT;
    nString : UDINT;
    sName   : STRING(20);
END_VAR
// ---------- Implementation ----------
nBad    := SIZEOF(stBad);           // 24
nGood   := SIZEOF(stGood);          // 16
nArray  := SIZEOF(aGood);           // 160: 10 x 16, elements ke beech gap nahi
nString := SIZEOF(sName);           // 21: 20 characters + aakhri 0
```

Chalao aur values ko comments se milao. TwinCAT me bhi online view yahi numbers dikhata hai.

## Padding kahan hai: mixed types ka struct

```iecst
TYPE ST_Motor :
STRUCT
    bEnable   : BOOL;               // offset 0
    nMode     : INT;                // offset 2  (pehle 1 byte padding)
    fSpeed    : REAL;               // offset 4
    fPosition : LREAL;              // offset 8
    sName     : STRING(15);         // offset 16, 16 bytes
END_STRUCT                          // 32 bytes, 8 ke multiple tak round up
END_TYPE
```

```iecst
PROGRAM P_Offsets
VAR
    stMotor : ST_Motor;
    nSize   : UDINT;
    nName   : UDINT;
END_VAR
// ---------- Implementation ----------
nSize := SIZEOF(stMotor);           // 32
nName := SIZEOF(stMotor.sName);     // 16
```

Har member ka offset (`ST_Motor` ke comments) wahi number hai jo doosri side ko use karna hai. Har interface ki documentation me aisi table likho.

## pack_mode: bilkul padding nahi

Jab data bahar bhejna ho (TCP, serial, ADS se C/C++/Python) aur doosri side packed layout maange, to padding band karo:

```iecst
{attribute 'pack_mode' := '1'}      // C: #pragma pack(1)
TYPE ST_Telegram :
STRUCT
    nHeader : BYTE;
    nId     : UINT;
    fValue  : REAL;
END_STRUCT                          // exactly 7 bytes
END_TYPE
```

| pack_mode | Members kis multiple par shuru | C me |
|---|---|---|
| `'1'` | 1 (koi padding nahi) | `#pragma pack(1)` |
| `'2'` | zyada se zyada 2 | `#pragma pack(2)` |
| `'4'` | zyada se zyada 4 | `#pragma pack(4)` |
| `'8'` | zyada se zyada 8 (normal) | normal |

Attribute ke bina yahi struct 8 bytes ka hai: `nHeader` ke baad ek byte padding.

> **Note:** Is book ka simulator `pack_mode` ko ignore karta hai aur hamesha normal layout leta hai. TwinCAT khud struct ko pack karta hai.

Doosri side ka layout bhi same hona chahiye:

| Language | Packed struct |
|---|---|
| C / C++ | `#pragma pack(push, 1)` ... `#pragma pack(pop)` |
| C# | `[StructLayout(LayoutKind.Sequential, Pack = 1)]` |
| Python (ctypes) | class me `_pack_ = 1` |

Dono side packing na ho, to same member order ke liye TwinCAT ka 8-byte alignment x64 par C ke normal layout jaisa hai. Phir bhi ek baar dono side size check karo.

## Byte order

Intel ya AMD CPU wala Beckhoff IPC numbers **little endian** rakhta hai: low byte pehle, normal PC jaisa. Bahut se network protocols (Modbus TCP, kai sensors) **big endian** bhejte hain. Tab bytes ulatne padte hain. Library `Tc2_Utilities` me iske functions hain, jaise `HOST_TO_BE16`, `HOST_TO_BE32` aur `BE32_TO_HOST`.

```iecst
PROGRAM P_ByteOrder
VAR
    nValue : WORD := 16#1234;
    nSwap  : WORD;
END_VAR
// ---------- Implementation ----------
nSwap := ROL(nValue, 8);            // 16#3412: high aur low byte badal gaye
```

## BIT type

STRUCT ya FB ke andar `BIT` type sirf ek bit leta hai. Lagatar kai `BIT` members ek byte share karte hain:

```iecst
TYPE ST_StatusBits :
STRUCT
    bReady   : BIT;
    bRunning : BIT;
    bError   : BIT;
    bWarning : BIT;
END_STRUCT                          // chaaron ke liye 1 byte
END_TYPE
```

Device se match karne wale status word ke liye ye kaam ka hai. Lekin `BIT` member ka `ADR()` nahi ho sakta, aur access `BOOL` se slow hai.

## Aam galtiyan

1. **Hard-coded size.** `MEMCPY(ADR(aBuf), ADR(stData), 12)` us din toot jata hai jab koi member jodta hai. `SIZEOF(stData)` use karo.
2. **Dono side alag order.** C# program me members doosre order me hain. Har value galat, bina error message ke.
3. **pack_mode sirf ek side.** PLC 7 bytes bhejta hai, PC 8 padhta hai. Phir koi error nahi, sirf galat values.
4. **STRING length bhool gaye.** Bina length ka `STRING` = `STRING(80)`, yaani 81 bytes. Doosri side ko exact length pata honi chahiye.
5. **Packed member ka pointer.** `pack_mode := '1'` wale struct me `REAL` odd address par shuru ho sakta hai. ARM wale controller par aisa access slow ho sakta hai ya PLC ko rok bhi sakta hai. Pointer ki jagah value ko `MEMCPY` se copy karo.
6. **Byte order.** 4660 (16#1234) ki value 13330 (16#3412) ban ke aati hai. Shuru me hi ek jaani-pehchaani value check karo.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/23-memory-alignment/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 22. FB_init, FB_exit aur Online Change](22-fb-init-and-online-change.md) | [Saare chapters](README.md) | [24. Persistent data →](24-persistent-data.md)
