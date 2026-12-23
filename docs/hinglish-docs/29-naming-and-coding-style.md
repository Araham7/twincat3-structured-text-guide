# 29. Naming aur coding style

**🌐 Language:** [English](../english-docs/29-naming-and-coding-style.md) | **Hinglish** · Part 5: Professional Banna

Is guide me yahi convention use hua hai:

| Prefix | Matlab | Example |
|---|---|---|
| `b` | BOOL | `bRunning` |
| `n` | Integer | `nCount` |
| `f` | REAL / LREAL | `fSpeed` |
| `s` | STRING | `sName` |
| `ws` | WSTRING | `wsText` |
| `t` | TIME | `tDelay` |
| `a` | Array | `aData` |
| `p` | Pointer | `pBuffer` |
| `ref` | Reference | `refMotor` |
| `fb` | FB instance | `fbPump` |
| `st` | Struct instance | `stConfig` |
| `e` | Enum instance | `eState` |
| `u` | Union instance | `uData` |
| `ip` | Interface variable | `ipItem` |
| `c` | Constant | `cMaxSpeed` |
| `_` | FB ka private variable | `_bOpen` |
| `FB_` `F_` `ST_` `E_` `I_` `U_` | Types | `FB_Motor`, `F_Scale` |

Is guide me raw bits wale `BYTE` aur `WORD` variables ke liye `by` aur `w` (`wStatus`) use kiya hai, taaki wo numbers se alag dikhein. Beckhoff ki apni convention me inke liye bhi `n` hai.

## Achhi aadatein

- Ek FB, ek kaam.
- Magic numbers nahi, constants ya enums.
- Comment me **kyun** likho, **kya** to code bata raha hai.
- Project ko **Git** me rakho. TwinCAT files (`.TcPOU`, `.TcDUT`, `.TcGVL`) XML text hain.
- MAIN me logic nahi, sirf FB calls:

```mermaid
flowchart TD
    M[MAIN] --> A[Inputs read aur scale]
    A --> B[Safety status aur interlocks]
    B --> C[State machine]
    C --> D[Devices: motors, valves, axes]
    D --> E[Outputs write]
```

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/29-naming-and-coding-style/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 28. Debugging](28-debugging.md) | [Saare chapters](README.md) | [30. Top 15 galtiyan jo C programmers karte hain →](30-common-mistakes.md)
