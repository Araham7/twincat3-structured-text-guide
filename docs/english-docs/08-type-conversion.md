# 8. Type conversion

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/08-type-conversion.md) · Part 1: Foundation

Converting from a smaller to a larger type happens automatically (`INT` to `DINT`). From larger to smaller, convert explicitly, otherwise the compiler gives a warning or an error.

```iecst
nInt  := DINT_TO_INT(nDint);     // full name
nInt  := TO_INT(nDint);          // short version, detects the source type itself
fReal := INT_TO_REAL(nInt);
sText := INT_TO_STRING(nInt);
nInt  := STRING_TO_INT('123');
bFlag := INT_TO_BOOL(nInt);      // 0 -> FALSE, everything else TRUE
nMs   := TIME_TO_UDINT(tDelay);  // milliseconds
```

## Round vs truncate: DIFFERENT from C

| Code | Result |
|---|---|
| C: `(int)2.7` | 2 (truncate) |
| ST: `REAL_TO_INT(2.7)` | **3 (round)** |
| ST: `TRUNC(2.7)` | 2 (truncate, result is DINT) |

Use `TRUNC` if you want C behaviour.

## Overflow

```iecst
nInt := 32767;
nInt := nInt + 1;    // -32768, wraps around with no error
```

## Convert before multiplying

```iecst
nDint := INT_TO_DINT(nA) * INT_TO_DINT(nB);   // safe, does not depend on the target platform
```

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/08-type-conversion/~quiz). You see at once whether an answer is right, and why.

---

[← 7. Operators, one by one](07-operators.md) | [All chapters](README.md) | [9. IF and CASE →](09-if-and-case.md)
