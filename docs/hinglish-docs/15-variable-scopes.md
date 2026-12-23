# 15. Variable scopes: VAR ke saare types

**🌐 Language:** [English](../english-docs/15-variable-scopes.md) | **Hinglish** · Part 3: PLC Programming

| Keyword | Kahan | Matlab |
|---|---|---|
| `VAR` | Sab jagah | Local. PROGRAM/FB me yaad rehta hai, FUNCTION/METHOD me har call par reset |
| `VAR_INPUT` | Function, FB, method | Andar aane wali value (copy) |
| `VAR_OUTPUT` | Function, FB, method | Bahar jane wali value |
| `VAR_IN_OUT` | Function, FB, method | Reference se pass, C ke pointer parameter jaisa |
| `VAR_TEMP` | PROGRAM, FB | Har cycle fresh start |
| `VAR_STAT` | FB, function, method | C ka `static`, saare instances me shared |
| `VAR_INST` | Method | Method ka variable jo FB instance me yaad rehta hai |
| `VAR_GLOBAL` | GVL | Global |
| `VAR CONSTANT` | Sab jagah | Read-only |
| `VAR PERSISTENT` | PROGRAM, FB, GVL | Restart ke baad bhi value bachti hai |

## VAR_IN_OUT kab?

Jab bada array/struct pass karna ho (copy se bachna) ya function ko original value change karni ho:

```iecst
FUNCTION F_Swap : BOOL
VAR_IN_OUT
    nA : INT;                       // C: int *a
    nB : INT;                       // C: int *b
END_VAR
VAR
    nTemp : INT;
END_VAR
// ---------- Implementation ----------
nTemp  := nA;
nA     := nB;
nB     := nTemp;
F_Swap := TRUE;
```

`VAR_IN_OUT` me variable dena zaroori hai, constant ya expression nahi chalega.

## GVL

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL
    bEmergencyOk : BOOL;
    nTotalParts  : UDINT;
END_VAR
```

Use: `GVL.bEmergencyOk`. Globals kam rakho, FB ke inputs/outputs se data pass karna better hai.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/15-variable-scopes/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 14. PROGRAM, FUNCTION, FUNCTION_BLOCK](14-program-function-function-block.md) | [Saare chapters](README.md) | [16. Timers, counters, edge detection →](16-timers-counters-edge-detection.md)
