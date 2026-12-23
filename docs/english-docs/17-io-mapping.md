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

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/17-io-mapping/~quiz). You see at once whether an answer is right, and why.

---

[← 16. Timers, counters, edge detection](16-timers-counters-edge-detection.md) | [All chapters](README.md) | [18. State machines: the most important pattern →](18-state-machine.md)
