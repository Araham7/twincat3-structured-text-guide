# 9. IF and CASE

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/09-if-and-case.md) · Part 2: Core Language

## IF

```iecst
IF fTemp > 80.0 THEN
    bAlarm := TRUE;
ELSIF fTemp > 60.0 THEN       // note: ELSIF, not "ELSE IF"
    bWarning := TRUE;
ELSE
    bAlarm   := FALSE;
    bWarning := FALSE;
END_IF
```

The condition **must be a BOOL**. C's `if (count)` does not work; write `IF nCount <> 0 THEN`.

## Shortening an IF

```iecst
// Long version
IF fTemp > 80.0 THEN
    bAlarm := TRUE;
ELSE
    bAlarm := FALSE;
END_IF

// The same thing in one line
bAlarm := fTemp > 80.0;
```

## CASE

```iecst
CASE nMode OF
    0:
        sText := 'Stop';

    1, 2:                       // multiple values
        sText := 'Manual';

    10..20:                     // a range, not available in standard C
        sText := 'Auto';

ELSE                            // default in C
    sText := 'Unknown';
END_CASE
```

- No `break` is needed, because **there is no fall-through at all**.
- Always write an `ELSE` so that unexpected values are caught.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/09-if-and-case/~quiz). You see at once whether an answer is right, and why.

---

[← 8. Type conversion](08-type-conversion.md) | [All chapters](README.md) | [10. Loops →](10-loops.md)
