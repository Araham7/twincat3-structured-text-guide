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

For automated unit testing, look at the open-source framework **TcUnit**.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/28-debugging/~quiz). You see at once whether an answer is right, and why.

---

[← 27. Motion control basics](27-motion-control.md) | [All chapters](README.md) | [29. Naming and coding style →](29-naming-and-coding-style.md)
