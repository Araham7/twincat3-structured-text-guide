# 13. Strings

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/13-strings.md) · Part 2: Core Language

```iecst
VAR
    sDefault : STRING;                  // 80 characters
    sLong    : STRING(255);
    sName    : STRING(20) := 'Durgapur';
    wsText   : WSTRING := "Unicode";    // WSTRING uses double quotes
END_VAR
```

As in C, there is a null byte at the end, so `SIZEOF(STRING(20))` = 21.

```iecst
sResult := CONCAT('Hello ', 'World');       // only 2 arguments
sResult := CONCAT(CONCAT('A', 'B'), 'C');   // nest the calls to join 3
nLen    := LEN(sResult);
nPos    := FIND(sResult, 'B');              // starts at 1, 0 = not found
sPart   := LEFT(sResult, 2);
sPart   := RIGHT(sResult, 2);
sPart   := MID(sResult, 3, 2);              // 3 characters, starting at position 2
bSame   := sName = 'Durgapur';              // no strcmp needed
```

These standard string functions work with strings of **up to 255 characters**.

## Escape characters

| ST | C |
|---|---|
| `$N` | `\n` |
| `$R` | `\r` |
| `$T` | `\t` |
| `$'` | `\'` |
| `$$` | `$` character |

## printf-style formatting

Add the `Tc2_Utilities` library (References > Add library):

```iecst
PROGRAM P_Format
VAR
    fbFormat : FB_FormatString;
    fTemp    : REAL := 25.456;
    nId      : INT := 3;
    sOut     : T_MaxString;
END_VAR
// ---------- Implementation ----------
fbFormat(
    sFormat := 'Sensor %d: %.2f C',
    arg1    := F_INT(nId),
    arg2    := F_REAL(fTemp),
    sOut    => sOut);
// sOut = 'Sensor 3: 25.46 C'
```

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/13-strings/~quiz). You see at once whether an answer is right, and why.

---

[← 12. STRUCT, ENUM, UNION, ALIAS](12-struct-enum-union-alias.md) | [All chapters](README.md) | [14. PROGRAM, FUNCTION, FUNCTION_BLOCK →](14-program-function-function-block.md)
