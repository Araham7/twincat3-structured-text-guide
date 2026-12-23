# 11. Arrays

**🌐 Language:** [English](../english-docs/11-arrays.md) | **Hinglish** · Part 2: Core Language

```iecst
VAR
    aTemp   : ARRAY[0..9] OF REAL;                 // float aTemp[10];
    aMotor  : ARRAY[1..4] OF BOOL;                 // index 1 se start, allowed hai
    aMatrix : ARRAY[0..2, 0..2] OF LREAL;          // double aMatrix[3][3];
    aInit   : ARRAY[0..4] OF INT := [1, 2, 3, 4, 5];
    aSame   : ARRAY[0..9] OF INT := [10(7)];       // das baar 7
END_VAR
```

```iecst
aTemp[0]      := 25.5;
aMatrix[1, 2] := 3.0;          // C: aMatrix[1][2]
aCopy         := aTemp;        // poora array copy, C me memcpy lagta
```

## Bounds checking

`aTemp[15]` likhoge to compiler pakad lega, lekin `aTemp[nIndex]` me `nIndex` 15 ho gaya to **runtime default me check nahi karta** aur doosri memory kharab ho jati hai, bilkul C jaisa. Do upay:

```iecst
// 1. Khud check karo
IF nIndex >= 0 AND nIndex <= 9 THEN
    aTemp[nIndex] := fValue;
END_IF
```

2. PLC project par right click, **Add > POU for implicit checks > CheckBounds**. Ab har array access automatically check hoga. Development me ise zaroor on rakho.

## Variable length array

Ek function jo kisi bhi size ke array par chale:

```iecst
FUNCTION F_Average : LREAL
VAR_IN_OUT
    aData : ARRAY[*] OF LREAL;
END_VAR
VAR
    i    : DINT;
    fSum : LREAL;
END_VAR
// ---------- Implementation ----------
FOR i := LOWER_BOUND(aData, 1) TO UPPER_BOUND(aData, 1) DO
    fSum := fSum + aData[i];
END_FOR

F_Average := fSum / DINT_TO_LREAL(UPPER_BOUND(aData, 1) - LOWER_BOUND(aData, 1) + 1);
```

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/11-arrays/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 10. Loops](10-loops.md) | [Saare chapters](README.md) | [12. STRUCT, ENUM, UNION, ALIAS →](12-struct-enum-union-alias.md)
