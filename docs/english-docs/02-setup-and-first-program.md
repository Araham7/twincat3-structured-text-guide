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

## Config mode, Run mode, Login and Start

The controller (XAR) has two modes. A PLC program runs only in **Run mode**.

| Button | What it does |
|---|---|
| **Activate Configuration** | Writes the project configuration to the controller, then asks for a restart in Run mode |
| **Restart in Run Mode** | Starts the real-time system. Programs can run now |
| **Restart in Config Mode** | Stops everything. Now you can scan and change the hardware |
| **Login** | Connects the editor with the PLC and loads the program if needed |
| **Start (F5)** | Starts the program |
| **Stop (Shift+F5)** | Stops the program, the variables keep their values |
| **Logout** | Closes the connection. The program keeps running |

```mermaid
flowchart TD
    A["Config mode"] -->|"Activate Configuration"| B["Run mode, logged out"]
    B -->|"Login"| C["Logged in, stopped"]
    C -->|"Start"| D["Logged in, running"]
    D -->|"Stop"| C
    D -->|"Logout"| E["Logged out, still running"]
    E -->|"Login"| D
```

If you change the code and log in again, TwinCAT asks:

- **Online change**: loads only the change. The program keeps running and the variables keep their values.
- **Download**: loads everything again. The program stops and the variables start with their initial values.
- **Login without changes**: the old program stays on the controller. You only look at its values, your changes are not loaded.

> **Careful on a real machine:** after a restart in Config mode the program stops, and an online change works on the running machine. First make sure that nobody can be hurt.

The code runner of the digital book has the same buttons at the top. A line below a button shows the next step. The big **Run** button does all steps at once.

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

The icons in the book are its own and look different from the ones in TwinCAT. **Names, folders, order and the endings (PRG), (FB) and (FUN) are the same**, so go by those. The colors of the icons follow the theme of the book:

| Icon in the book | Object |
|---|---|
| PRG on a sheet | Program (PRG) |
| FB on a sheet | Function block (FB) |
| FUN on a sheet | Function (FUN) |
| ITF on a sheet | Interface |
| M in a circle | Method |
| P in a circle | Property, with Get and Set |
| ST on a sheet | Structure (STRUCT) |
| ENUM on a sheet | Enum |
| GVL on a sheet | Global variable list (GVL) |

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
