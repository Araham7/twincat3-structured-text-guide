# 12. STRUCT, ENUM, UNION, ALIAS

**🌐 Language:** [English](../english-docs/12-struct-enum-union-alias.md) | **Hinglish** · Part 2: Core Language

Ye sab **DUT** hain: DUTs folder par right click, **Add > DUT**.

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
aMotors[3]           := stMotor1;       // poora struct copy
```

Struct ko extend bhi kar sakte ho:

```iecst
TYPE ST_ServoMotor EXTENDS ST_Motor :
STRUCT
    fActPosition : LREAL;               // ST_Motor ke saare members bhi milenge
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

- `qualified_only`: hamesha `E_MotorState.Idle` likhna padega, naam clash nahi hoga.
- `strict`: enum me koi bhi random number nahi daal sakte.
- `UINT`: base type.
- Values me gap (0, 10, 20) rakho, beech me naye states add karna easy hoga.

## UNION

C jaisa hi: same memory, alag nazar se. Communication data todne me kaam aata hai.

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
byFirst      := uData.aBytes[0];        // float ka pehla byte
```

## ALIAS

```iecst
TYPE T_Position : LREAL; END_TYPE       // typedef double T_Position;
```

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/12-struct-enum-union-alias/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 11. Arrays](11-arrays.md) | [Saare chapters](README.md) | [13. Strings →](13-strings.md)
