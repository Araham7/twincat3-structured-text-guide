# 15. Variable scopes: all the VAR types

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/15-variable-scopes.md) · Part 3: PLC Programming

| Keyword | Where | Meaning |
|---|---|---|
| `VAR` | Everywhere | Local. Keeps its value in a PROGRAM/FB, resets on every call in a FUNCTION/METHOD |
| `VAR_INPUT` | Function, FB, method | Value passed in (copy) |
| `VAR_OUTPUT` | Function, FB, method | Value passed out |
| `VAR_IN_OUT` | Function, FB, method | Passed by reference, like a pointer parameter in C |
| `VAR_TEMP` | PROGRAM, FB | Starts fresh every cycle |
| `VAR_STAT` | FB, function, method | Like `static` in C, shared by all instances |
| `VAR_INST` | Method | A method variable that keeps its value in the FB instance |
| `VAR_GLOBAL` | GVL | Global |
| `VAR CONSTANT` | Everywhere | Read-only |
| `VAR PERSISTENT` | PROGRAM, FB, GVL | Value survives a restart |

## When to use VAR_IN_OUT

Use it to pass a large array or struct (avoiding a copy), or when the function must change the original value:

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

You must pass a variable to `VAR_IN_OUT`; constants and expressions are not allowed.

## GVL

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL
    bEmergencyOk : BOOL;
    nTotalParts  : UDINT;
END_VAR
```

Usage: `GVL.bEmergencyOk`. Keep globals to a minimum; passing data through FB inputs and outputs is better.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/15-variable-scopes/~quiz). You see at once whether an answer is right, and why.

---

[← 14. PROGRAM, FUNCTION, FUNCTION_BLOCK](14-program-function-function-block.md) | [All chapters](README.md) | [16. Timers, counters, edge detection →](16-timers-counters-edge-detection.md)
