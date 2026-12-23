# 12. STRUCT, ENUM, UNION, ALIAS

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/12-struct-enum-union-alias.md) · Part 2: Core Language

These are all **DUTs**: right-click the DUTs folder and choose **Add > DUT**.

## STRUCT

```iecst
TYPE ST_Motor :
STRUCT
    sName       : STRING(20) := 'Motor';
    bEnable     : BOOL;
    fSetSpeed   : LREAL;
    fActSpeed   : LREAL;
    nErrorCode  : UDINT;
END_STRUCT
END_TYPE
```

```iecst
PROGRAM P_StructDemo
VAR
    stMotor1 : ST_Motor := (sName := 'Pump', fSetSpeed := 1200.0);
    aMotors  : ARRAY[1..4] OF ST_Motor;
END_VAR
// ---------- Implementation ----------
stMotor1.bEnable     := TRUE;
aMotors[2].fSetSpeed := 800.0;
aMotors[3]           := stMotor1;       // copies the whole struct
```

You can also extend a struct:

```iecst
TYPE ST_ServoMotor EXTENDS ST_Motor :
STRUCT
    fActPosition : LREAL;               // also gets all members of ST_Motor
END_STRUCT
END_TYPE
```

## ENUM

```iecst
{attribute 'qualified_only'}
{attribute 'strict'}
TYPE E_MotorState :
(
    Idle     := 0,
    Starting := 10,
    Running  := 20,
    Stopping := 30,
    Error    := 99
) UINT;
END_TYPE
```

- `qualified_only`: you must always write `E_MotorState.Idle`, which avoids name clashes.
- `strict`: you cannot assign arbitrary numbers to the enum.
- `UINT`: the base type.
- Leave gaps between the values (0, 10, 20) so that you can add new states in between later.

## UNION

Same as in C: the same memory, viewed in different ways. Useful for splitting up communication data.

```iecst
TYPE U_RealBytes :
UNION
    fValue : REAL;
    aBytes : ARRAY[0..3] OF BYTE;
END_UNION
END_TYPE
```

```iecst
uData.fValue := 12.5;
byFirst      := uData.aBytes[0];        // first byte of the float
```

## ALIAS

```iecst
TYPE T_Position : LREAL; END_TYPE       // typedef double T_Position;
```

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/12-struct-enum-union-alias/~quiz). You see at once whether an answer is right, and why.

---

[← 11. Arrays](11-arrays.md) | [All chapters](README.md) | [13. Strings →](13-strings.md)
