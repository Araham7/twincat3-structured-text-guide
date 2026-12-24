# Structured Text (ST) for TwinCAT 3: From Basics to Advanced

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/README.md)

This guide is for people who **already know C** and now want to learn **Structured Text in TwinCAT 3**. Each topic starts with a comparison to C, then shows the ST code, then points out the mistakes C programmers often make.

> **How to read this:** Go through Parts 1 to 3 in order, and type every example into TwinCAT and run it (do not copy-paste). Read Parts 4 and 5 once you can write a state machine on your own.

Every chapter ends with a quiz of 30 questions in the [digital book](https://araham7.github.io/twincat3-structured-text-guide/#en).

[Start with Chapter 1 →](01-scan-cycle.md)

---

## Part 1: Foundation

1. [The biggest mindset change: the scan cycle](01-scan-cycle.md)
2. [TwinCAT 3 setup and your first program](02-setup-and-first-program.md)
3. [C vs ST cheat sheet](03-c-vs-st-cheat-sheet.md)
4. [Comments](04-comments.md)
5. [Variables](05-variables.md)
6. [Data types, one by one](06-data-types.md)
7. [Operators, one by one](07-operators.md)
8. [Type conversion](08-type-conversion.md)

## Part 2: Core Language

9. [IF and CASE](09-if-and-case.md)
10. [Loops](10-loops.md)
11. [Arrays](11-arrays.md)
12. [STRUCT, ENUM, UNION, ALIAS](12-struct-enum-union-alias.md)
13. [Strings](13-strings.md)

## Part 3: PLC Programming

14. [PROGRAM, FUNCTION, FUNCTION_BLOCK](14-program-function-function-block.md)
15. [Variable scopes: all the VAR types](15-variable-scopes.md)
16. [Timers, counters, edge detection](16-timers-counters-edge-detection.md)
17. [I/O mapping](17-io-mapping.md)
18. [State machines: the most important pattern](18-state-machine.md)
19. [Analog scaling, filtering and PID](19-analog-filter-pid.md)

## Part 4: Advanced

20. [Pointers and references](20-pointers-and-references.md)
21. [Object-Oriented Programming](21-object-oriented-programming.md)
22. [FB_init, FB_exit and Online Change](22-fb-init-and-online-change.md)
23. [Memory alignment](23-memory-alignment.md)
24. [Persistent data](24-persistent-data.md)
25. [Multi-tasking](25-multi-tasking.md)
26. [Error handling](26-error-handling.md)
27. [Motion control basics](27-motion-control.md)

## Part 5: Becoming a Professional

28. [Debugging](28-debugging.md)
29. [Naming and coding style](29-naming-and-coding-style.md)
30. [Top 15 mistakes C programmers make](30-common-mistakes.md)
31. [100 practice exercises with solutions](31-practice-exercises.md)
32. [Final project: Conveyor Sorting Station](32-final-project.md)
33. [8-week learning plan](33-learning-plan.md)
34. [All keywords in one place](34-keywords.md)
35. [References](35-references.md)
36. [Simulated machines: run them with your code](36-simulated-machines.md)
37. [PLC visualization (HMI)](37-plc-visualization.md)
38. [30 ready HMI projects](38-hmi-projects.md)

## Part 6: Real Devices

39. [Absolute encoder: Baumer EAL580-SC (EtherCAT)](39-encoder-baumer-eal580.md)
40. [Force/torque sensor: SCHUNK FTS 070-1200-28](40-force-torque-schunk-fts.md)
41. [Servo drive: Leadshine EL7-EC400S and a 750 W motor](41-servo-leadshine-el7.md)

## Part 7: Testing, Alarms and Communication

42. [Unit tests with TcUnit](42-unit-tests-tcunit.md)
43. [Alarms and messages with the EventLogger](43-alarms-eventlogger.md)
44. [OPC UA: connecting HMI and SCADA](44-opc-ua-server.md)

---

## License

Copyright (c) 2026 Araham Abeddin

- **Guide (text and diagrams):** [CC BY 4.0](../../LICENSE). You may share and adapt it, as long as you give credit.
- **Code examples:** [MIT](../../LICENSE-CODE). You may use them in your own projects, including commercial ones.

---

> **Note:** This is an unofficial guide, not affiliated with Beckhoff Automation. The examples have been syntax-checked but not yet fully tested in TwinCAT. Test on a simulation before using any code on a real machine.

[Back to the main page](../../README.md)
