# 20. Pointers aur references

**🌐 Language:** [English](../english-docs/20-pointers-and-references.md) | **Hinglish** · Part 4: Advanced

**Is chapter me:**

- [Pointer: C jaisa](#pointer-c-jaisa)
- [Pointer arithmetic C se ALAG hai](#pointer-arithmetic-c-se-alag-hai)
- [REFERENCE: pointer ka safe bhai](#reference-pointer-ka-safe-bhai)
- [Memory functions (Tc2_System)](#memory-functions-tc2_system)
- [Dynamic memory](#dynamic-memory)
- [Quiz](#quiz)

---

## Pointer: C jaisa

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
nThird := pData[2];                 // 30, C jaisa index access
```

## Pointer arithmetic C se ALAG hai

C me `p + 1` agle **element** par jata hai. ST me `p + 1` agle **byte** par:

```iecst
pData := pData + SIZEOF(INT);       // agla element
```

## REFERENCE: pointer ka safe bhai

```iecst
PROGRAM P_References
VAR
    stMotor  : ST_Motor;
    refMotor : REFERENCE TO ST_Motor;
END_VAR
// ---------- Implementation ----------
refMotor REF= stMotor;              // C++: ST_Motor &ref = stMotor;

IF __ISVALIDREF(refMotor) THEN
    refMotor.fSetSpeed := 500.0;    // ^ lagane ki zaroorat nahi
END_IF
```

| | POINTER | REFERENCE | VAR_IN_OUT |
|---|---|---|---|
| Access | `p^.x` | `ref.x` | `x` |
| Null ho sakta hai | Haan | Haan | Nahi, call par dena hi padta hai |
| Arithmetic | Haan | Nahi | Nahi |
| Pehli choice | Low-level kaam | FB ke andar link rakhna | **Default yahi use karo** |

> **Online Change trap:** Online Change ke baad variables memory me **move** ho sakte hain aur purana pointer galat jagah point karega. Isliye pointer/reference ko **har cycle use se pehle dobara assign karo**.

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
    __DELETE(pBuffer);              // free, pointer 0 ho jata hai
END_IF
```

PLC me iski zaroorat bahut kam padti hai. Fixed size arrays use karo. `__NEW` ko har cycle call karoge to memory khatam ho jayegi.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/20-pointers-and-references/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 19. Analog scaling, filter aur PID](19-analog-filter-pid.md) | [Saare chapters](README.md) | [21. Object-Oriented Programming →](21-object-oriented-programming.md)
