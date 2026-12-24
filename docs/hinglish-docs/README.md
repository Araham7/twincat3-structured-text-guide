# Structured Text (ST) for TwinCAT 3: Basics se Advanced

**🌐 Language:** [English](../english-docs/README.md) | **Hinglish**

Ye guide unke liye hai jinhe **C aati hai** aur ab **TwinCAT 3 me Structured Text** seekhna hai. Har topic me pehle C se comparison hai, phir ST ka code, phir wo galti jo C programmers aksar karte hain.

> **Kaise padhein:** Part 1 se 3 order me padho aur har code ko TwinCAT me type karke chalao (copy-paste mat karo). Part 4 aur 5 tab padho jab state machine khud se likhni aa jaye.

Har chapter ke end me 30 sawaalon ka quiz hai, [digital book](https://araham7.github.io/twincat3-structured-text-guide/#hi) me.

[Chapter 1 se shuru karo →](01-scan-cycle.md)

---

## Part 1: Foundation

1. [Sabse bada mindset change: Scan Cycle](01-scan-cycle.md)
2. [TwinCAT 3 setup aur pehla program](02-setup-and-first-program.md)
3. [C vs ST cheat sheet](03-c-vs-st-cheat-sheet.md)
4. [Comments](04-comments.md)
5. [Variables](05-variables.md)
6. [Data types: ek-ek karke](06-data-types.md)
7. [Operators: ek-ek karke](07-operators.md)
8. [Type conversion](08-type-conversion.md)

## Part 2: Core Language

9. [IF aur CASE](09-if-and-case.md)
10. [Loops](10-loops.md)
11. [Arrays](11-arrays.md)
12. [STRUCT, ENUM, UNION, ALIAS](12-struct-enum-union-alias.md)
13. [Strings](13-strings.md)

## Part 3: PLC Programming

14. [PROGRAM, FUNCTION, FUNCTION_BLOCK](14-program-function-function-block.md)
15. [Variable scopes: VAR ke saare types](15-variable-scopes.md)
16. [Timers, counters, edge detection](16-timers-counters-edge-detection.md)
17. [I/O mapping](17-io-mapping.md)
18. [State machine: sabse important pattern](18-state-machine.md)
19. [Analog scaling, filter aur PID](19-analog-filter-pid.md)

## Part 4: Advanced

20. [Pointers aur references](20-pointers-and-references.md)
21. [Object-Oriented Programming](21-object-oriented-programming.md)
22. [FB_init, FB_exit aur Online Change](22-fb-init-and-online-change.md)
23. [Memory alignment](23-memory-alignment.md)
24. [Persistent data](24-persistent-data.md)
25. [Multi-tasking](25-multi-tasking.md)
26. [Error handling](26-error-handling.md)
27. [Motion control basics](27-motion-control.md)

## Part 5: Professional Banna

28. [Debugging](28-debugging.md)
29. [Naming aur coding style](29-naming-and-coding-style.md)
30. [Top 15 galtiyan jo C programmers karte hain](30-common-mistakes.md)
31. [100 practice exercises, solutions ke saath](31-practice-exercises.md)
32. [Final project: Conveyor Sorting Station](32-final-project.md)
33. [8-week learning plan](33-learning-plan.md)
34. [Saare keywords ek jagah](34-keywords.md)
35. [References](35-references.md)
36. [Nakli machines: apne code se chalao](36-simulated-machines.md)
37. [PLC Visualization (HMI)](37-plc-visualization.md)
38. [30 ready HMI projects](38-hmi-projects.md)

## Part 6: Asli Devices

39. [Absolute encoder: Baumer EAL580-SC (EtherCAT)](39-encoder-baumer-eal580.md)
40. [Force/torque sensor: SCHUNK FTS 070-1200-28](40-force-torque-schunk-fts.md)
41. [Servo drive: Leadshine EL7-EC400S aur 750 W motor](41-servo-leadshine-el7.md)

## Part 7: Testing, Alarms aur Communication

42. [TcUnit se unit tests](42-unit-tests-tcunit.md)
43. [EventLogger se alarms aur messages](43-alarms-eventlogger.md)
44. [OPC UA: HMI aur SCADA jodna](44-opc-ua-server.md)

---

## License

Copyright (c) 2026 Araham Abeddin

- **Guide (text aur diagrams):** [CC BY 4.0](../../LICENSE). Credit dekar ise share aur modify kar sakte ho.
- **Code examples:** [MIT](../../LICENSE-CODE). Inhe apne projects me use kar sakte ho, commercial me bhi.

---

> **Note:** Ye unofficial guide hai, Beckhoff Automation se iska koi sambandh nahi hai. Examples ka syntax check hua hai, lekin TwinCAT me abhi poori tarah test nahi hue hain. Real machine par koi bhi code chalane se pehle simulation me test karo.

[Main page par wapas](../../README.md)
