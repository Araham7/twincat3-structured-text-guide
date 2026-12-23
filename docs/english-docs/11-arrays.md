# 11. Arrays

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/11-arrays.md) · Part 2: Core Language

```iecst
VAR
    aTemp   : ARRAY[0..9] OF REAL;                 // float aTemp[10];
    aMotor  : ARRAY[1..4] OF BOOL;                 // starting at index 1 is allowed
    aMatrix : ARRAY[0..2, 0..2] OF LREAL;          // double aMatrix[3][3];
    aInit   : ARRAY[0..4] OF INT := [1, 2, 3, 4, 5];
    aSame   : ARRAY[0..9] OF INT := [10(7)];       // ten times 7
END_VAR
```

```iecst
aTemp[0]      := 25.5;
aMatrix[1, 2] := 3.0;          // C: aMatrix[1][2]
aCopy         := aTemp;        // copies the whole array, in C you would need memcpy
```

## Bounds checking

The compiler catches `aTemp[15]`. But if `nIndex` becomes 15 in `aTemp[nIndex]`, **the runtime does not check it by default** and other memory gets corrupted, just like in C. There are two solutions:

```iecst
// 1. Check it yourself
IF nIndex >= 0 AND nIndex <= 9 THEN
    aTemp[nIndex] := fValue;
END_IF
```

2. Right-click the PLC project and choose **Add > POU for implicit checks > CheckBounds**. Every array access is then checked automatically. Always keep it on during development.

## Variable length array

A function that works with an array of any size:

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

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/11-arrays/~quiz). You see at once whether an answer is right, and why.

---

[← 10. Loops](10-loops.md) | [All chapters](README.md) | [12. STRUCT, ENUM, UNION, ALIAS →](12-struct-enum-union-alias.md)
