# 23. Memory alignment

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/23-memory-alignment.md) · Part 4: Advanced

**On this page:**

- [The rule](#the-rule)
- [Measure it with SIZEOF](#measure-it-with-sizeof)
- [Where the padding is: a struct with mixed types](#where-the-padding-is-a-struct-with-mixed-types)
- [pack_mode: no padding at all](#pack_mode-no-padding-at-all)
- [Byte order](#byte-order)
- [The BIT type](#the-bit-type)
- [Common mistakes](#common-mistakes)
- [Quiz](#quiz)

---

As long as data stays inside the PLC, you hardly notice the memory layout. It becomes important the moment data leaves the PLC: a telegram over TCP or serial, a struct read by C#, C++ or Python over ADS, `MEMCPY` into a byte buffer. Then a single wrong byte shifts every value behind it.

## The rule

TwinCAT 3 uses **8-byte alignment**, which means there is padding, as in C on a 64-bit PC: every member starts at an address that can be divided by its own size (at most 8).

| Type | Size | Starts at a multiple of |
|---|---|---|
| `BOOL`, `BYTE`, `SINT`, `USINT` | 1 | 1 |
| `INT`, `UINT`, `WORD` | 2 | 2 |
| `DINT`, `UDINT`, `DWORD`, `REAL`, `TIME` | 4 | 4 |
| `LREAL`, `LINT`, `ULINT`, `LWORD`, `LTIME` | 8 | 8 |
| `STRING(n)` | n + 1 | 1 |
| `WSTRING(n)` | 2 · (n + 1) | 2 |
| `POINTER`, `REFERENCE`, interface | 8 on a 64-bit system, 4 on a 32-bit one | the same |
| `STRUCT` | sum + padding | its largest member |

The total size of a STRUCT is also rounded up to a multiple of its largest member. That way every element of an array of it is aligned again.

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

**Rule:** put larger types first and smaller ones after them.

## Measure it with SIZEOF

Never count bytes by hand and write the number into the code. Let the compiler tell you:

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
nArray  := SIZEOF(aGood);           // 160: 10 x 16, no gaps between the elements
nString := SIZEOF(sName);           // 21: 20 characters + the closing 0
```

Run it and compare the values with the comments. In TwinCAT, the same numbers are shown in the online view.

## Where the padding is: a struct with mixed types

```iecst
TYPE ST_Motor :
STRUCT
    bEnable   : BOOL;               // offset 0
    nMode     : INT;                // offset 2  (1 byte of padding before it)
    fSpeed    : REAL;               // offset 4
    fPosition : LREAL;              // offset 8
    sName     : STRING(15);         // offset 16, 16 bytes
END_STRUCT                          // 32 bytes, rounded up to a multiple of 8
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

The offset of every member (the comments in `ST_Motor`) is the number the other side must use. Write such a table into the documentation of every interface.

## pack_mode: no padding at all

When data goes outside the PLC (TCP, serial, or ADS to C/C++/Python) and the other side expects a packed layout, switch the padding off:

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

| pack_mode | Members start at a multiple of | C equivalent |
|---|---|---|
| `'1'` | 1 (no padding) | `#pragma pack(1)` |
| `'2'` | at most 2 | `#pragma pack(2)` |
| `'4'` | at most 4 | `#pragma pack(4)` |
| `'8'` | at most 8 (the normal case) | normal |

Without the attribute the same struct has 8 bytes: one byte of padding after `nHeader`.

> **Note:** The simulator in this book ignores `pack_mode` and always uses the normal layout. TwinCAT itself does pack the struct.

The other side must use the same layout:

| Language | Packed struct |
|---|---|
| C / C++ | `#pragma pack(push, 1)` ... `#pragma pack(pop)` |
| C# | `[StructLayout(LayoutKind.Sequential, Pack = 1)]` |
| Python (ctypes) | `_pack_ = 1` in the class |

Without packing on both sides, TwinCAT's 8-byte alignment matches the normal layout of C on x64 for the same member order. Still, check the size on both sides once.

## Byte order

A Beckhoff IPC with an Intel or AMD CPU stores numbers **little endian**: the low byte first, like a normal PC. Many network protocols (Modbus TCP, many sensors) send **big endian**. Then the bytes must be swapped. The library `Tc2_Utilities` has functions for this, such as `HOST_TO_BE16`, `HOST_TO_BE32` and `BE32_TO_HOST`.

```iecst
PROGRAM P_ByteOrder
VAR
    nValue : WORD := 16#1234;
    nSwap  : WORD;
END_VAR
// ---------- Implementation ----------
nSwap := ROL(nValue, 8);            // 16#3412: high and low byte swapped
```

## The BIT type

Inside a STRUCT or FB, the type `BIT` takes only one bit. Several `BIT` members in a row share one byte:

```iecst
TYPE ST_StatusBits :
STRUCT
    bReady   : BIT;
    bRunning : BIT;
    bError   : BIT;
    bWarning : BIT;
END_STRUCT                          // 1 byte for all four
END_TYPE
```

This is handy for a status word that must match a device. But `ADR()` of a `BIT` member is not possible, and access is slower than to a `BOOL`.

## Common mistakes

1. **Hard-coded sizes.** `MEMCPY(ADR(aBuf), ADR(stData), 12)` breaks the day somebody adds a member. Use `SIZEOF(stData)`.
2. **Different order on both sides.** The C# program has the members in another order. Every value is wrong, without an error message.
3. **pack_mode on one side only.** The PLC sends 7 bytes, the PC reads 8. Again no error, only wrong values.
4. **STRING length forgotten.** `STRING` without a length is `STRING(80)`, that is 81 bytes. The other side must know the exact length.
5. **Pointer to a packed member.** In a struct with `pack_mode := '1'`, a `REAL` can start at an odd address. On an ARM-based controller such an access can be slow or even stop the PLC. Copy the value with `MEMCPY` instead of using a pointer to it.
6. **Byte order.** A value of 4660 (16#1234) arrives as 13330 (16#3412). Check one known value right at the beginning.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/23-memory-alignment/~quiz). You see at once whether an answer is right, and why.

---

[← 22. FB_init, FB_exit and Online Change](22-fb-init-and-online-change.md) | [All chapters](README.md) | [24. Persistent data →](24-persistent-data.md)
