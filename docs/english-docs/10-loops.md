# 10. Loops

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/10-loops.md) · Part 2: Core Language

## FOR

```iecst
// C: for (int i = 0; i <= 9; i++)
FOR i := 0 TO 9 DO              // 9 is included!
    aData[i] := i * 2;
END_FOR

FOR i := 10 TO 0 BY -2 DO       // 10, 8, 6, 4, 2, 0
    nSum := nSum + i;
END_FOR
```

> **Infinite loop trap:** The end value must not equal the maximum value of the counter's type. If `b : BYTE`, then `FOR b := 0 TO 255` never ends, because 255 + 1 wraps back to 0. Use a larger type such as `INT`.

## WHILE and REPEAT

```iecst
WHILE nIndex < 100 AND NOT bFound DO
    bFound := aData[nIndex] = nTarget;
    nIndex := nIndex + 1;
END_WHILE

REPEAT
    nTry := nTry + 1;
UNTIL nTry >= 5                 // STOPS when TRUE
END_REPEAT
```

C's `do-while` **continues** while the condition is true. ST's `REPEAT-UNTIL` **stops** when the condition becomes true. It is exactly the opposite.

## EXIT and CONTINUE

```iecst
FOR i := 0 TO 99 DO
    IF aData[i] < 0 THEN
        CONTINUE;               // skip this one
    END_IF
    IF aData[i] = nTarget THEN
        nFoundAt := i;
        EXIT;                   // break in C
    END_IF
END_FOR
```

## The golden rule for loops in a PLC

**The entire loop runs within a single cycle.** So a loop can never wait for an input or a timer:

```iecst
// WRONG: bSensor is not updated during the cycle, so the PLC hangs
WHILE NOT bSensor DO
    ;
END_WHILE

// CORRECT: check once per cycle
IF bSensor THEN
    eState := E_State.Next;
END_IF
```

Loops are only for processing data (arrays, buffers, searches), never for waiting.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/10-loops/~quiz). You see at once whether an answer is right, and why.

---

[← 9. IF and CASE](09-if-and-case.md) | [All chapters](README.md) | [11. Arrays →](11-arrays.md)
