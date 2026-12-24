# 28. Debugging

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/28-debugging.md) · Part 5: Becoming a Professional

| Tool | When to use it |
|---|---|
| **Online view** (Login) | See live values |
| **Watch window** | Selected variables in one place |
| **Write values (Ctrl+F7)** | Write a value once |
| **Force values (F7)** | Hold a value. **Be very careful on a real machine** |
| **Breakpoint (F9)** | Stop at a line. **Never on a running machine**, because the whole PLC program stops |
| **Scope View** | Plots signals, best for fast signals |
| **ADSLOGSTR** | printf-style messages |
| **Cross reference** | Shows where a variable is used |

```iecst
IF fbErrorEdge.Q THEN               // the edge is needed, otherwise you get a message every cycle
    ADSLOGSTR(
        msgCtrlMask := ADSLOG_MSGTYPE_ERROR,
        msgFmtStr   := 'Motor fault: %s',
        strArg      := sErrorText);
END_IF
```

For automated unit testing, look at the open-source framework **TcUnit**: [chapter 42](42-unit-tests-tcunit.md) shows how.

## Practise it here

You can try breakpoints without a PLC: the code runner of the [digital book](https://araham7.github.io/twincat3-structured-text-guide/#en/28-debugging) has them too.

- **Tap a line number** (or press F9) to set a breakpoint, then press **Run**. The program stops **before** this line runs.
- **One line** (F10) runs one statement. **Into** (F11) goes inside a function block, function or method. **Out** (Shift+F11) finishes it.
- While the program stands still, the code shows the values of exactly this call. **Values** also lists which block called which.
- **Run** goes on to the next breakpoint, **One cycle** finishes the cycle.

The button **To TwinCAT** gives you a ZIP file with a complete PLC project: your code, the task with a 10 ms cycle and, if there is one, the HMI page ([chapter 37](37-plc-visualization.md#take-the-page-into-twincat)).

## Scope: see fast signals

In a watch window a value changes too fast to read. A scope draws one point for every cycle. In TwinCAT this is the **TwinCAT Measurement** project with a YT chart; you add variables with the **Target Browser**.

In this book: run any program, open the values and tap **Scope**, or choose Scope in the tree. Up to eight variables lie under each other, each with its own scale.

- **Drag** to go back in time, **Follow** returns to the present.
- Wheel or two fingers zoom. A tap sets a line that shows all values at this moment.
- **Save as CSV** gives the points for Excel.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/28-debugging/~quiz). You see at once whether an answer is right, and why.

---

[← 27. Motion control basics](27-motion-control.md) | [All chapters](README.md) | [29. Naming and coding style →](29-naming-and-coding-style.md)
