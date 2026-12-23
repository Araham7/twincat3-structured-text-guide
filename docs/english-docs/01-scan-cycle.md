# 1. The biggest mindset change: the scan cycle

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/01-scan-cycle.md) · Part 1: Foundation

In C, `main()` runs once and you write `while(1)` yourself. In a PLC, **the runtime calls your program again and again** at a fixed interval (for example, every 10 ms).

```mermaid
flowchart TD
    A[Task starts, every 10 ms] --> B[Read inputs]
    B --> C[Run MAIN once, from top to bottom]
    C --> D[Write outputs]
    D --> E[Wait for the next cycle]
    E --> A
```

In C terms, TwinCAT does something like this internally:

```c
while (1) {
    read_inputs();
    MAIN();              // this is the only part you write
    write_outputs();
    wait_for_next_tick();
}
```

## Four direct consequences

1. **Never write `while(1)`.** The cycle would never finish and the PLC would hang.
2. **There is no `delay()` or `sleep()`.** For timing you use a timer (`TON`), which you call every cycle to ask "is the time up yet?"
3. **Variables in a PROGRAM keep their value** until the next cycle, like `static` variables in C.
4. **Inputs do not change in the middle of a cycle.** The value read at the start of the cycle stays the same for the whole cycle.

## Example: LED blink

Arduino/C style (**wrong** in a PLC):

```c
while (1) {
    led = !led;
    delay(500);
}
```

ST style (**correct**):

```iecst
PROGRAM MAIN
VAR
    fbTimer : TON;
    bLed    : BOOL;
END_VAR
// ---------- Implementation ----------
fbTimer(IN := NOT fbTimer.Q, PT := T#500MS);

IF fbTimer.Q THEN
    bLed := NOT bLed;
END_IF
```

Nothing blocks here. Every 10 ms the program comes in, checks the timer and leaves. Once this concept clicks, you are halfway to understanding PLC programming.

> **Remember:** In C you think "do this, then do that". In a PLC you think "what should be happening **right now**?"

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/01-scan-cycle/~quiz). You see at once whether an answer is right, and why.

---

[All chapters](README.md) | [2. TwinCAT 3 setup and your first program →](02-setup-and-first-program.md)
