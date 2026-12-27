# Structured Text (ST) for TwinCAT 3: From Basics to Advanced

A free, step-by-step guide for people who **already know C** and want to learn **Structured Text in TwinCAT 3**: 42 chapters with examples, diagrams, 100 exercises with solutions, a quiz with 30 questions after every chapter and a final project.

## 📖 Read it as a digital book

**[Open the book](https://araham7.github.io/twincat3-structured-text-guide/)**, with real page turning, find, bookmarks, 18 themes and 10 backgrounds. **Code examples and all 100 exercises can be run and changed right in the page**, with a simulated servo axis, simulated EtherCAT devices in 3D and a Scope. The code editor is split like TwinCAT (declaration on top, implementation below), has the project tree of the Solution Explorer on the left, and offers completion, automatic brackets and `END_IF`, live error checking and one-tap corrections. While a program runs, the values are shown inside the code, as in the TwinCAT online view. Every exercise can be **checked automatically**, and the book remembers which ones are done. You can set **breakpoints and run the code line by line**, and download your code and your HMI page as a complete TwinCAT 3 project (PLC HMI, TF1800, TF1810 and TE2000). Four simulated machines (motor, water tank, traffic light, conveyor) can be [run with your own code](https://araham7.github.io/twincat3-structured-text-guide/#en/36-simulated-machines). A [visualization editor](https://araham7.github.io/twincat3-structured-text-guide/#en/37-plc-visualization) like the one in TwinCAT lets you draw your own HMI page and connect it with your variables. There are [30 ready HMI projects](https://araham7.github.io/twincat3-structured-text-guide/#en/38-hmi-projects) to open and change.

Every chapter ends with a **quiz of 30 questions** (1260 in all): the book says at once whether an answer is right and why, and lets you repeat only the wrong ones. When your code has an error, it explains **why the error appeared and how to fix it**. **Install as an app** puts the book on your home screen, and it then works without internet.

![Simulated conveyor](docs/book/machines/conveyor.svg)
 It has its own layout for computers, tablets and phones, in English and Hinglish.

[![Cover of the digital book](docs/book/cover.png)](https://araham7.github.io/twincat3-structured-text-guide/)

The chapters are also there as plain web pages: [English](https://araham7.github.io/twincat3-structured-text-guide/en/), [Hinglish](https://araham7.github.io/twincat3-structured-text-guide/hi/).

## ▶ Structured Text simulator in C

The Run buttons use [`simulator/st.c`](simulator/README.md), a small Structured Text checker and simulator written in plain C for this guide. It also works on the command line. For learning only, not for real machines.

The editor in the book is built with [CodeMirror](https://codemirror.net) (MIT License).

## 🔌 ESI Studio

[ESI Studio](https://araham7.github.io/twincat3-structured-text-guide/esi-studio/) reads the EtherCAT device files (ESI) of any manufacturer, compares PDO mappings and writes Structured Text for TwinCAT 3: variables with links, STRUCTs and a function block. The parser is plain C and runs in the browser, in English and Hinglish ([source](docs/esi-studio/c/README.md)). In the code editor of the book, choose **+ > Device from ESI file** and it puts the code straight into your project. For a device that it knows it also writes the functions: the SCHUNK FTS force/torque sensor gets tare, reset tare, filter, tool setting, restart, error handling and a block for the settings in the box; the Baumer EAx580 encoder gets angle, turns, length, speed, zero point, direction, counting past the end of the range, alarms and a block for preset, scaling and speed settings, for each of its seven sets of process data; the Leadshine EL7-ECS servo drive gets enable, stop, quick stop, fault reset with the text of the fault, positioning, speed, jog, torque, homing, touch probe, the cyclic modes CSP, CSV and CST, and a block for its settings; the SEW MOVIDRIVE modular with CiA402 profile (device variant -E..) gets the same orders for one or both axes of a double module, the direction on an endless (modulo) axis, both touch probes with rising or falling edge, once or at every edge, the stop modes and the brake test of SEW, opening the brake without current, and blocks for the settings and for inputs, voltage and current. the Beckhoff terminals get their functions too: digital terminals such as EL1859 filter their inputs, find the edges and take your own names for the channels, also for NC contacts; the analog input EL3072 gets volts or mA, your unit, teaching with two known weights, a filter and wire break; the encoder terminal EL5102 gets position, speed, homing on the C pulse and latch; the couplers EK1100 and EK1110 tell whether they are on the bus. In the book this code runs on the simulated devices. You say how many of a device you have (1 to 64): every one gets its own instance of the same block and its own links. For every SEW axis you can also choose the motor, and the simulation shows the drives side by side in 3D, with one turning motor on its own cable for each axis (two motors on a double module); tap a motor or a drive to see its state, bring a fault or pull its STO. Safety data (FSoE) is left out of the code, because it belongs to the safety controller (TwinSAFE) and not to the PLC. The code has not been tried in a real TwinCAT yet. Get the ESI files from the manufacturers; none are included. ESI Studio is not an official Beckhoff tool.

## 🌐 Choose your language

| Language | Start here | All chapters |
|---|---|---|
| **English** | [Chapter 1](docs/english-docs/01-scan-cycle.md) | [English docs](docs/english-docs/README.md) |
| **Hinglish** (Hindi in Roman letters) | [Chapter 1](docs/hinglish-docs/01-scan-cycle.md) | [Hinglish docs](docs/hinglish-docs/README.md) |

## Chapters

### Part 1: Foundation

| # | English | Hinglish |
|---|---|---|
| 1 | [The biggest mindset change: the scan cycle](docs/english-docs/01-scan-cycle.md) | [Sabse bada mindset change: Scan Cycle](docs/hinglish-docs/01-scan-cycle.md) |
| 2 | [TwinCAT 3 setup and your first program](docs/english-docs/02-setup-and-first-program.md) | [TwinCAT 3 setup aur pehla program](docs/hinglish-docs/02-setup-and-first-program.md) |
| 3 | [C vs ST cheat sheet](docs/english-docs/03-c-vs-st-cheat-sheet.md) | [C vs ST cheat sheet](docs/hinglish-docs/03-c-vs-st-cheat-sheet.md) |
| 4 | [Comments](docs/english-docs/04-comments.md) | [Comments](docs/hinglish-docs/04-comments.md) |
| 5 | [Variables](docs/english-docs/05-variables.md) | [Variables](docs/hinglish-docs/05-variables.md) |
| 6 | [Data types, one by one](docs/english-docs/06-data-types.md) | [Data types: ek-ek karke](docs/hinglish-docs/06-data-types.md) |
| 7 | [Operators, one by one](docs/english-docs/07-operators.md) | [Operators: ek-ek karke](docs/hinglish-docs/07-operators.md) |
| 8 | [Type conversion](docs/english-docs/08-type-conversion.md) | [Type conversion](docs/hinglish-docs/08-type-conversion.md) |

### Part 2: Core Language

| # | English | Hinglish |
|---|---|---|
| 9 | [IF and CASE](docs/english-docs/09-if-and-case.md) | [IF aur CASE](docs/hinglish-docs/09-if-and-case.md) |
| 10 | [Loops](docs/english-docs/10-loops.md) | [Loops](docs/hinglish-docs/10-loops.md) |
| 11 | [Arrays](docs/english-docs/11-arrays.md) | [Arrays](docs/hinglish-docs/11-arrays.md) |
| 12 | [STRUCT, ENUM, UNION, ALIAS](docs/english-docs/12-struct-enum-union-alias.md) | [STRUCT, ENUM, UNION, ALIAS](docs/hinglish-docs/12-struct-enum-union-alias.md) |
| 13 | [Strings](docs/english-docs/13-strings.md) | [Strings](docs/hinglish-docs/13-strings.md) |

### Part 3: PLC Programming

| # | English | Hinglish |
|---|---|---|
| 14 | [PROGRAM, FUNCTION, FUNCTION_BLOCK](docs/english-docs/14-program-function-function-block.md) | [PROGRAM, FUNCTION, FUNCTION_BLOCK](docs/hinglish-docs/14-program-function-function-block.md) |
| 15 | [Variable scopes: all the VAR types](docs/english-docs/15-variable-scopes.md) | [Variable scopes: VAR ke saare types](docs/hinglish-docs/15-variable-scopes.md) |
| 16 | [Timers, counters, edge detection](docs/english-docs/16-timers-counters-edge-detection.md) | [Timers, counters, edge detection](docs/hinglish-docs/16-timers-counters-edge-detection.md) |
| 17 | [I/O mapping](docs/english-docs/17-io-mapping.md) | [I/O mapping](docs/hinglish-docs/17-io-mapping.md) |
| 18 | [State machines: the most important pattern](docs/english-docs/18-state-machine.md) | [State machine: sabse important pattern](docs/hinglish-docs/18-state-machine.md) |
| 19 | [Analog scaling, filtering and PID](docs/english-docs/19-analog-filter-pid.md) | [Analog scaling, filter aur PID](docs/hinglish-docs/19-analog-filter-pid.md) |

### Part 4: Advanced

| # | English | Hinglish |
|---|---|---|
| 20 | [Pointers and references](docs/english-docs/20-pointers-and-references.md) | [Pointers aur references](docs/hinglish-docs/20-pointers-and-references.md) |
| 21 | [Object-Oriented Programming](docs/english-docs/21-object-oriented-programming.md) | [Object-Oriented Programming](docs/hinglish-docs/21-object-oriented-programming.md) |
| 22 | [FB_init, FB_exit and Online Change](docs/english-docs/22-fb-init-and-online-change.md) | [FB_init, FB_exit aur Online Change](docs/hinglish-docs/22-fb-init-and-online-change.md) |
| 23 | [Memory alignment](docs/english-docs/23-memory-alignment.md) | [Memory alignment](docs/hinglish-docs/23-memory-alignment.md) |
| 24 | [Persistent data](docs/english-docs/24-persistent-data.md) | [Persistent data](docs/hinglish-docs/24-persistent-data.md) |
| 25 | [Multi-tasking](docs/english-docs/25-multi-tasking.md) | [Multi-tasking](docs/hinglish-docs/25-multi-tasking.md) |
| 26 | [Error handling](docs/english-docs/26-error-handling.md) | [Error handling](docs/hinglish-docs/26-error-handling.md) |
| 27 | [Motion control basics](docs/english-docs/27-motion-control.md) | [Motion control basics](docs/hinglish-docs/27-motion-control.md) |

### Part 5: Becoming a Professional

| # | English | Hinglish |
|---|---|---|
| 28 | [Debugging](docs/english-docs/28-debugging.md) | [Debugging](docs/hinglish-docs/28-debugging.md) |
| 29 | [Naming and coding style](docs/english-docs/29-naming-and-coding-style.md) | [Naming aur coding style](docs/hinglish-docs/29-naming-and-coding-style.md) |
| 30 | [Top 15 mistakes C programmers make](docs/english-docs/30-common-mistakes.md) | [Top 15 galtiyan jo C programmers karte hain](docs/hinglish-docs/30-common-mistakes.md) |
| 31 | [100 practice exercises with solutions](docs/english-docs/31-practice-exercises.md) | [100 practice exercises, solutions ke saath](docs/hinglish-docs/31-practice-exercises.md) |
| 32 | [Final project: Conveyor Sorting Station](docs/english-docs/32-final-project.md) | [Final project: Conveyor Sorting Station](docs/hinglish-docs/32-final-project.md) |
| 33 | [8-week learning plan](docs/english-docs/33-learning-plan.md) | [8-week learning plan](docs/hinglish-docs/33-learning-plan.md) |
| 34 | [All keywords in one place](docs/english-docs/34-keywords.md) | [Saare keywords ek jagah](docs/hinglish-docs/34-keywords.md) |
| 35 | [References](docs/english-docs/35-references.md) | [References](docs/hinglish-docs/35-references.md) |
| 36 | [Simulated machines: run them with your code](docs/english-docs/36-simulated-machines.md) | [Nakli machines: apne code se chalao](docs/hinglish-docs/36-simulated-machines.md) |
| 37 | [PLC visualization (HMI)](docs/english-docs/37-plc-visualization.md) | [PLC Visualization (HMI)](docs/hinglish-docs/37-plc-visualization.md) |
| 38 | [30 ready HMI projects](docs/english-docs/38-hmi-projects.md) | [30 ready HMI projects](docs/hinglish-docs/38-hmi-projects.md) |

### Part 6: Real Devices

| # | English | Hinglish |
|---|---|---|
| 39 | [Absolute encoder: Baumer EAL580-SC (EtherCAT)](docs/english-docs/39-encoder-baumer-eal580.md) | [Absolute encoder: Baumer EAL580-SC (EtherCAT)](docs/hinglish-docs/39-encoder-baumer-eal580.md) |
| 40 | [Force/torque sensor: SCHUNK FTS 070 with interface box FTS IFB-EC](docs/english-docs/40-force-torque-schunk-fts.md) | [Force/torque sensor: SCHUNK FTS 070, interface box FTS IFB-EC ke saath](docs/hinglish-docs/40-force-torque-schunk-fts.md) |
| 41 | [Servo drive: Leadshine EL7-EC400S and a 750 W motor](docs/english-docs/41-servo-leadshine-el7.md) | [Servo drive: Leadshine EL7-EC400S aur 750 W motor](docs/hinglish-docs/41-servo-leadshine-el7.md) |
| 42 | [SEW MOVIDRIVE modular: drives for a robot with 1 to 4 axes](docs/english-docs/42-sew-movidrive-modular.md) | [SEW MOVIDRIVE modular: 1 se 4 axis wale robot ke drives](docs/hinglish-docs/42-sew-movidrive-modular.md) |

## 🤖 IAD prototype in 3D

[docs/iad-complete](docs/iad-complete/README.md): a complete Intelligent Assist Device (IAD) with SEW drives, Beckhoff terminals, SCHUNK gripper and force sensor. Every wire has a code and can be clicked, the floor can be changed. The [complete PLC program](docs/iad-complete/PROGRAM.md) runs it in 3D: [run the IAD](https://araham7.github.io/twincat3-structured-text-guide/iad-complete/run.html). For learning, not a drawing to build from.

## License

Copyright (c) 2026 Araham Abeddin

- **Guide (text and diagrams):** [CC BY 4.0](LICENSE). You may share and adapt it, as long as you give credit.
- **Code examples:** [MIT](LICENSE-CODE). You may use them in your own projects, including commercial ones.

---

> **Note:** This is an unofficial guide, not affiliated with Beckhoff Automation. The examples have been syntax-checked but not yet fully tested in TwinCAT. Test on a simulation before using any code on a real machine.
