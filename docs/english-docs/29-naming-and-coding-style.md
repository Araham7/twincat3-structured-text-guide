# 29. Naming and coding style

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/29-naming-and-coding-style.md) · Part 5: Becoming a Professional

This guide uses the following convention:

| Prefix | Meaning | Example |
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
| `_` | Private variable of an FB | `_bOpen` |
| `FB_` `F_` `ST_` `E_` `I_` `U_` | Types | `FB_Motor`, `F_Scale` |

In this guide, `BYTE` and `WORD` variables that hold raw bits use `by` and `w` (`wStatus`), so that they stand out from numbers. Beckhoff's own convention uses `n` for these too.

## Good habits

- One FB, one job.
- No magic numbers; use constants or enums.
- Comments should explain **why**; the code already says **what**.
- Keep the project in **Git**. TwinCAT files (`.TcPOU`, `.TcDUT`, `.TcGVL`) are XML text.
- No logic in MAIN, only FB calls:

```mermaid
flowchart TD
    M[MAIN] --> A[Read and scale inputs]
    A --> B[Safety status and interlocks]
    B --> C[State machine]
    C --> D[Devices: motors, valves, axes]
    D --> E[Write outputs]
```

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/29-naming-and-coding-style/~quiz). You see at once whether an answer is right, and why.

---

[← 28. Debugging](28-debugging.md) | [All chapters](README.md) | [30. Top 15 mistakes C programmers make →](30-common-mistakes.md)
