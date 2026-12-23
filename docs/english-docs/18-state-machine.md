# 18. State machines: the most important pattern

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/18-state-machine.md) · Part 3: PLC Programming

Most of the code in real machines is state machines. What you would do line by line with `delay()` in C is done here with `CASE`.

## Example: Traffic light

```mermaid
flowchart TD
    I[Init] --> R[Red, 5 s]
    R --> G[Green, 5 s]
    G --> Y[Yellow, 2 s]
    Y --> R
```

```iecst
{attribute 'qualified_only'}
{attribute 'strict'}
TYPE E_Light :
(
    Init   := 0,
    Red    := 10,
    Green  := 20,
    Yellow := 30
) UINT;
END_TYPE
```

```iecst
PROGRAM P_TrafficLight
VAR
    eState    : E_Light := E_Light.Init;
    eStateOld : E_Light := E_Light.Init;
    bEntry    : BOOL;               // first cycle of the state
    fbStep    : TON;
    tStep     : TIME;
    bRed      : BOOL;
    bGreen    : BOOL;
    bYellow   : BOOL;
END_VAR
// ---------- Implementation ----------
// 1. Detect a state change and restart the timer
bEntry    := eState <> eStateOld;
eStateOld := eState;
fbStep(IN := NOT bEntry, PT := tStep);

// 2. Transitions
CASE eState OF
    E_Light.Init:
        eState := E_Light.Red;

    E_Light.Red:
        tStep := T#5S;
        IF fbStep.Q AND NOT bEntry THEN
            eState := E_Light.Green;
        END_IF

    E_Light.Green:
        tStep := T#5S;
        IF fbStep.Q AND NOT bEntry THEN
            eState := E_Light.Yellow;
        END_IF

    E_Light.Yellow:
        tStep := T#2S;
        IF fbStep.Q AND NOT bEntry THEN
            eState := E_Light.Red;
        END_IF
ELSE
    eState := E_Light.Init;
END_CASE

// 3. Derive the outputs from the state
bRed    := eState = E_Light.Red;
bGreen  := eState = E_Light.Green;
bYellow := eState = E_Light.Yellow;
```

## Why this pattern works well

- **A single timer** serves all states. When the state changes, `bEntry` is TRUE for one cycle, `IN` goes FALSE and the timer resets.
- **Outputs in one place.** `bRed` is written on only one line, so mistakes are easy to find.
- **`bEntry`** lets you do things once per state: `IF bEntry THEN nCycles := nCycles + 1; END_IF`

## State machine checklist

- [ ] Does every state have a **timeout**, so that the machine does not get stuck forever if a sensor fails?
- [ ] Is there an `Error` state, and a reset to get out of it?
- [ ] Is there an `ELSE` branch?
- [ ] Did you use an enum rather than magic numbers like `CASE 10:`?

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/18-state-machine/~quiz). You see at once whether an answer is right, and why.

---

[← 17. I/O mapping](17-io-mapping.md) | [All chapters](README.md) | [19. Analog scaling, filtering and PID →](19-analog-filter-pid.md)
