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

## The project tree on the left (Solution Explorer)

```text
Solution 'Book' (1 project)
└─ Book
   ├─ SYSTEM
   ├─ MOTION
   ├─ PLC
   │  └─ Book_MAIN
   │     └─ Book_MAIN Project
   │        ├─ External Types
   │        ├─ References
   │        ├─ DUTs
   │        ├─ GVLs
   │        ├─ POUs
   │        │  └─ MAIN (PRG)
   │        ├─ VISUs
   │        └─ PlcTask (PlcTask)
   │           └─ MAIN
   ├─ SAFETY
   ├─ C++
   └─ I/O
```

| Folder | What is in it |
|---|---|
| **References** | Libraries, for example Tc2_Standard with `TON` and `CTU` |
| **DUTs** | Your own types: STRUCT and ENUM |
| **GVLs** | Lists with global variables |
| **POUs** | Programs (PRG), function blocks (FB) with their methods and properties, functions (FUN), interfaces |
| **VISUs** | HMI pages |
| **PlcTask** | The task, and below it the programs it calls |

The code runner of the [digital book](https://araham7.github.io/twincat3-structured-text-guide/#en/02-setup-and-first-program) has the same tree. Tap an object to open it. A right click, a long press or the **⋯** button lets you add, rename (F2) or delete objects. Renaming also changes every place that uses the name. On a phone or tablet the tree button beside the tabs opens it.

The icons in the book are its own and look different from the ones in TwinCAT. **Names, folders, order and the endings (PRG), (FB) and (FUN) are the same**, so go by those:

| Icon in the book | Object |
|---|---|
| PRG on a sheet (blue) | Program (PRG) |
| FB on a sheet (purple) | Function block (FB) |
| FUN on a sheet (orange) | Function (FUN) |
| ITF on a sheet (green) | Interface |
| M (purple circle) | Method |
| P (grey circle) | Property, with Get and Set |
| ST on a sheet (teal) | Structure (STRUCT) |
| ENUM on a sheet (brown) | Enum |
| GVL on a sheet (pink) | Global variable list (GVL) |

For screenshots of the real TwinCAT, see the page from Beckhoff: [Your first TwinCAT 3 PLC project](https://infosys.beckhoff.com/content/1033/tc3_system/2525041803.html).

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
