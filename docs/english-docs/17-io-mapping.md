# 17. I/O mapping

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/17-io-mapping.md) · Part 3: PLC Programming

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL
    // Inputs
    bStartButton AT %I* : BOOL;
    bStopButton  AT %I* : BOOL;
    nPressureRaw AT %I* : INT;

    // Outputs
    bMotorRelay  AT %Q* : BOOL;
    nValveRaw    AT %Q* : INT;
END_VAR
```

- `%I*` is an input and `%Q*` is an output. The `*` means TwinCAT assigns the address itself.
- **Build** the project; the variables then appear under the PLC instance.
- Double-click a variable, choose **Linked to...** and select the terminal channel.
- Then choose **Activate Configuration**.

```mermaid
flowchart TD
    A[Physical sensor] --> B[EtherCAT input terminal]
    B --> C[Process image, input]
    C --> D[PLC variable AT %I*]
    D --> E[Your ST code]
    E --> F[PLC variable AT %Q*]
    F --> G[Process image, output]
    G --> H[EtherCAT output terminal]
    H --> I[Relay or valve]
```

**Tip:** Write each output in **only one place** in the whole project. If you write it in two places, whichever runs last wins, and the bug is hard to find.

> **Safety:** Never implement an emergency stop in normal PLC code alone. It needs a certified safety system, such as a hardwired safety relay or TwinSAFE. The ST code may only read its status.

## Links written in the code

TwinCAT can also read the link from the code. Then nobody has to click, and a copy of the project keeps its links. The text is the path in the I/O tree, with `^` between the names.

```iecst
PROGRAM P_LinkedLamp
VAR
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Term 1 (EK1200)^Term 2 (EL1004)^Channel 1^Input'}
    bStart AT %I* : BOOL;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Term 1 (EK1200)^Term 2 (EL1004)^Channel 2^Input'}
    bStop AT %I* : BOOL;
    {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Term 1 (EK1200)^Term 3 (EL2008)^Channel 1^Output'}
    bMotor AT %Q* : BOOL;
END_VAR
// ---------- Implementation ----------
bMotor := (bStart OR bMotor) AND NOT bStop;
```

Press **Run**: the simulated terminals open. Switch input 1 of the EL1004 on, then look at the lamp of the EL2008. In the table of each device you can link a variable by tapping **not linked**; the book then writes the attribute into the code for you.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/17-io-mapping/~quiz). You see at once whether an answer is right, and why.

---

[← 16. Timers, counters, edge detection](16-timers-counters-edge-detection.md) | [All chapters](README.md) | [18. State machines: the most important pattern →](18-state-machine.md)
