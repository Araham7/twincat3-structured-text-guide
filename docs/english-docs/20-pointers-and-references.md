# 20. Pointers and references

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/20-pointers-and-references.md) · Part 4: Advanced

**On this page:**

- [Pointers: like C](#pointers-like-c)
- [Pointer arithmetic is DIFFERENT from C](#pointer-arithmetic-is-different-from-c)
- [REFERENCE: the safer alternative to a pointer](#reference-the-safer-alternative-to-a-pointer)
- [Memory functions (Tc2_System)](#memory-functions-tc2_system)
- [Dynamic memory](#dynamic-memory)
- [Quiz](#quiz)

---

## Pointers: like C

```iecst
PROGRAM P_Pointers
VAR
    nValue : INT := 10;
    pValue : POINTER TO INT;
    aData  : ARRAY[0..4] OF INT := [10, 20, 30, 40, 50];
    pData  : POINTER TO INT;
    nThird : INT;
END_VAR
// ---------- Implementation ----------
pValue := ADR(nValue);              // p = &value;
IF pValue <> 0 THEN
    pValue^ := 99;                  // *p = 99;
END_IF

pData  := ADR(aData[0]);
nThird := pData[2];                 // 30, indexed access as in C
```

## Pointer arithmetic is DIFFERENT from C

In C, `p + 1` moves to the next **element**. In ST, `p + 1` moves to the next **byte**:

```iecst
pData := pData + SIZEOF(INT);       // next element
```

## REFERENCE: the safer alternative to a pointer

```iecst
PROGRAM P_References
VAR
    stMotor  : ST_Motor;
    refMotor : REFERENCE TO ST_Motor;
END_VAR
// ---------- Implementation ----------
refMotor REF= stMotor;              // C++: ST_Motor &ref = stMotor;

IF __ISVALIDREF(refMotor) THEN
    refMotor.fSetSpeed := 500.0;    // no ^ needed
END_IF
```

| | POINTER | REFERENCE | VAR_IN_OUT |
|---|---|---|---|
| Access | `p^.x` | `ref.x` | `x` |
| Can be null | Yes | Yes | No, you must pass it in the call |
| Arithmetic | Yes | No | No |
| First choice for | Low-level work | Keeping a link inside an FB | **Use this by default** |

> **Online Change trap:** After an Online Change, variables can **move** in memory and an old pointer will point to the wrong place. So **reassign pointers and references every cycle before you use them**.

## Memory functions (Tc2_System)

```iecst
MEMCPY(destAddr := ADR(aDest), srcAddr := ADR(aSrc), n := SIZEOF(aDest));
MEMSET(destAddr := ADR(aDest), fillByte := 0, n := SIZEOF(aDest));
```

## Dynamic memory

```iecst
pBuffer := __NEW(INT, 100);         // malloc
IF pBuffer <> 0 THEN
    pBuffer[0] := 5;
    __DELETE(pBuffer);              // free, sets the pointer to 0
END_IF
```

You rarely need this in a PLC. Use fixed-size arrays. If you call `__NEW` every cycle, you will run out of memory.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/20-pointers-and-references/~quiz). You see at once whether an answer is right, and why.

---

[← 19. Analog scaling, filtering and PID](19-analog-filter-pid.md) | [All chapters](README.md) | [21. Object-Oriented Programming →](21-object-oriented-programming.md)
