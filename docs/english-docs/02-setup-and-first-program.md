# 2. TwinCAT 3 setup and your first program

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/02-setup-and-first-program.md) · Part 1: Foundation

## Essential terms

| Term | Meaning |
|---|---|
| **XAE** | The engineering side, where you write code (Visual Studio shell) |
| **XAR** | The runtime, where the code runs in real time |
| **POU** | Program Organization Unit: PROGRAM, FUNCTION or FUNCTION_BLOCK |
| **DUT** | Data Unit Type: STRUCT, ENUM, UNION, ALIAS |
| **GVL** | Global Variable List |
| **Task** | Calls a POU at a fixed cycle time |

## Steps to create a project

1. **File > New > Project > TwinCAT XAE Project**
2. In Solution Explorer, right-click **PLC** and choose **Add New Item > Standard PLC Project**
3. Open **POUs > MAIN**
4. Write your code, then **Build**
5. Choose **Activate Configuration** and restart in Run mode. If it asks for a trial license, generate one.
6. **PLC > Login**, then **Start (F5)**

## The editor has two windows

```mermaid
flowchart TD
    subgraph POU[One POU, for example MAIN]
        D[Top: declaration window<br/>PROGRAM MAIN, VAR, END_VAR]
        I[Bottom: implementation window<br/>The actual logic]
    end
    D --> I
```

The code blocks in this guide show both parts together. **Everything above the `// ---------- Implementation ----------` line goes in the declaration window**, and everything below it goes in the implementation window.

## Your first program

```iecst
PROGRAM MAIN
VAR
    nCounter : UDINT;
END_VAR
// ---------- Implementation ----------
nCounter := nCounter + 1;
```

Log in and watch: `nCounter` keeps increasing, because the program runs in every cycle. In C this line would run only once.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/02-setup-and-first-program/~quiz). You see at once whether an answer is right, and why.

---

[← 1. The biggest mindset change: the scan cycle](01-scan-cycle.md) | [All chapters](README.md) | [3. C vs ST cheat sheet →](03-c-vs-st-cheat-sheet.md)
