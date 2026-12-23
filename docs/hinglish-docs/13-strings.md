# 13. Strings

**🌐 Language:** [English](../english-docs/13-strings.md) | **Hinglish** · Part 2: Core Language

```iecst
VAR
    sDefault : STRING;                  // 80 characters
    sLong    : STRING(255);
    sName    : STRING(20) := 'Durgapur';
    wsText   : WSTRING := "Unicode";    // WSTRING me double quotes
END_VAR
```

C ki tarah end me null byte hota hai, isliye `SIZEOF(STRING(20))` = 21.

```iecst
sResult := CONCAT('Hello ', 'World');       // sirf 2 arguments
sResult := CONCAT(CONCAT('A', 'B'), 'C');   // 3 jodne ho to nested
nLen    := LEN(sResult);
nPos    := FIND(sResult, 'B');              // 1 se start, 0 = nahi mila
sPart   := LEFT(sResult, 2);
sPart   := RIGHT(sResult, 2);
sPart   := MID(sResult, 3, 2);              // 3 characters, position 2 se
bSame   := sName = 'Durgapur';              // strcmp ki zaroorat nahi
```

Ye standard string functions **255 characters tak** ke liye hain.

## Escape characters

| ST | C |
|---|---|
| `$N` | `\n` |
| `$R` | `\r` |
| `$T` | `\t` |
| `$'` | `\'` |
| `$$` | `$` character |

## printf jaisa formatting

`Tc2_Utilities` library add karo (References > Add library):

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

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/13-strings/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 12. STRUCT, ENUM, UNION, ALIAS](12-struct-enum-union-alias.md) | [Saare chapters](README.md) | [14. PROGRAM, FUNCTION, FUNCTION_BLOCK →](14-program-function-function-block.md)
