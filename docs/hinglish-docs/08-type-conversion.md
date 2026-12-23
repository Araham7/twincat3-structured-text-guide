# 8. Type conversion

**🌐 Language:** [English](../english-docs/08-type-conversion.md) | **Hinglish** · Part 1: Foundation

Chhote se bade type me automatic hota hai (`INT` se `DINT`). Bade se chhote me explicitly likho, warna compiler warning ya error dega.

```iecst
nInt  := DINT_TO_INT(nDint);     // full naam wala
nInt  := TO_INT(nDint);          // chhota version, source type khud pata karta hai
fReal := INT_TO_REAL(nInt);
sText := INT_TO_STRING(nInt);
nInt  := STRING_TO_INT('123');
bFlag := INT_TO_BOOL(nInt);      // 0 -> FALSE, baaki sab TRUE
nMs   := TIME_TO_UDINT(tDelay);  // milliseconds
```

## Round vs truncate: C se ALAG hai

| Code | Result |
|---|---|
| C: `(int)2.7` | 2 (truncate) |
| ST: `REAL_TO_INT(2.7)` | **3 (round)** |
| ST: `TRUNC(2.7)` | 2 (truncate, result DINT) |

C jaisa behaviour chahiye to `TRUNC` use karo.

## Overflow

```iecst
nInt := 32767;
nInt := nInt + 1;    // -32768, wrap around, koi error nahi aata
```

## Multiplication se pehle convert karo

```iecst
nDint := INT_TO_DINT(nA) * INT_TO_DINT(nB);   // safe, target platform par depend nahi
```

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/08-type-conversion/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 7. Operators: ek-ek karke](07-operators.md) | [Saare chapters](README.md) | [9. IF aur CASE →](09-if-and-case.md)
