# 28. Debugging

**🌐 Language:** [English](../english-docs/28-debugging.md) | **Hinglish** · Part 5: Professional Banna

| Tool | Kab use karein |
|---|---|
| **Online view** (Login) | Live values dekhna |
| **Watch window** | Chune hue variables ek jagah |
| **Write values (Ctrl+F7)** | Value ek baar likhna |
| **Force values (F7)** | Value pakad kar rakhna. **Real machine par bahut savdhani** |
| **Breakpoint (F9)** | Line par rokna. **Chalti machine par kabhi nahi**, poora PLC program ruk jata hai |
| **Scope View** | Signals ka graph, fast signals ke liye best |
| **ADSLOGSTR** | printf jaisa message |
| **Cross reference** | Variable kahan-kahan use hua |

```iecst
IF fbErrorEdge.Q THEN               // edge zaroori, warna har cycle message aayega
    ADSLOGSTR(
        msgCtrlMask := ADSLOG_MSGTYPE_ERROR,
        msgFmtStr   := 'Motor fault: %s',
        strArg      := sErrorText);
END_IF
```

Automated unit testing ke liye open-source framework **TcUnit** dekho.

---

[← 27. Motion control basics](27-motion-control.md) | [Saare chapters](README.md) | [29. Naming aur coding style →](29-naming-and-coding-style.md)
