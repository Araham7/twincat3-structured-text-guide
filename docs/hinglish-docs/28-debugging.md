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

Automated unit testing ke liye open-source framework **TcUnit** dekho: [chapter 42](42-unit-tests-tcunit.md) me poora tareeka hai.

## Yahin practice karo

Breakpoint bina PLC ke bhi try kar sakte ho: [digital book](https://araham7.github.io/twincat3-structured-text-guide/#hi/28-debugging) ke code runner me bhi ye hai.

- **Line number par tap karo** (ya F9 dabao), breakpoint lag jayega. Phir **Run** dabao. Program us line ke chalne se **pehle** rukta hai.
- **Ek line** (F10) ek statement chalata hai. **Andar** (F11) function block, function ya method ke andar jaata hai. **Bahar** (Shift+F11) use poora karke bahar aata hai.
- Jab program ruka ho, code me usi call ki values dikhti hain. **Values** me ye bhi dikhta hai ki kisne kisko call kiya.
- **Run** agle breakpoint tak jaata hai, **Ek cycle** cycle poora karta hai.

**TwinCAT me** button ek ZIP file me poora PLC project deta hai: tumhara code, 10 ms ke cycle wala task aur, agar HMI page hai, to wo bhi ([chapter 37](37-plc-visualization.md#page-ko-twincat-me-le-jao)).

## Scope: tez signals dekho

Watch window me value itni tez badalti hai ki padh nahi sakte. Scope har cycle ka ek point banata hai. TwinCAT me iske liye **TwinCAT Measurement** project aur YT chart hota hai; variables **Target Browser** se jodte hain.

Is book me: koi program chalao, values kholo aur **Scope** par tap karo, ya tree me Scope chuno. Aath variables tak ek ke neeche ek aate hain, har ek apne scale ke saath.

- **Kheecho** to pichhla time dikhta hai, **Follow** se wapas abhi par.
- Wheel ya do ungli se zoom. Tap karo to ek line us pal ki saari values dikhati hai.
- **CSV me save** se points Excel ke liye milte hain.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/28-debugging/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 27. Motion control basics](27-motion-control.md) | [Saare chapters](README.md) | [29. Naming aur coding style →](29-naming-and-coding-style.md)
