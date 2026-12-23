# 9. IF aur CASE

**🌐 Language:** [English](../english-docs/09-if-and-case.md) | **Hinglish** · Part 2: Core Language

## IF

```iecst
IF fTemp > 80.0 THEN
    bAlarm := TRUE;
ELSIF fTemp > 60.0 THEN       // dhyan: ELSIF, "ELSE IF" nahi
    bWarning := TRUE;
ELSE
    bAlarm   := FALSE;
    bWarning := FALSE;
END_IF
```

Condition **BOOL hi honi chahiye**. C ka `if (count)` nahi chalega, `IF nCount <> 0 THEN` likho.

## IF ko short karna

```iecst
// Lamba
IF fTemp > 80.0 THEN
    bAlarm := TRUE;
ELSE
    bAlarm := FALSE;
END_IF

// Same cheez ek line me
bAlarm := fTemp > 80.0;
```

## CASE

```iecst
CASE nMode OF
    0:
        sText := 'Stop';

    1, 2:                       // multiple values
        sText := 'Manual';

    10..20:                     // range, C me ye nahi hota
        sText := 'Auto';

ELSE                            // C ka default
    sText := 'Unknown';
END_CASE
```

- `break` ki zaroorat nahi, **fall-through hota hi nahi**.
- `ELSE` hamesha likho, taaki unexpected value pakdi jaye.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/09-if-and-case/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 8. Type conversion](08-type-conversion.md) | [Saare chapters](README.md) | [10. Loops →](10-loops.md)
