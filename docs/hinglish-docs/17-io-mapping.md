# 17. I/O mapping

**🌐 Language:** [English](../english-docs/17-io-mapping.md) | **Hinglish** · Part 3: PLC Programming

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

- `%I*` input hai, `%Q*` output. `*` ka matlab address TwinCAT khud dega.
- **Build** karo, phir PLC instance ke andar variables dikhenge.
- Variable par double click, **Linked to...**, terminal ka channel select karo.
- Phir **Activate Configuration**.

```mermaid
flowchart TD
    A[Physical sensor] --> B[EtherCAT input terminal]
    B --> C[Process image, input]
    C --> D[PLC variable AT %I*]
    D --> E[Tumhara ST code]
    E --> F[PLC variable AT %Q*]
    F --> G[Process image, output]
    G --> H[EtherCAT output terminal]
    H --> I[Relay ya valve]
```

**Tip:** Ek output ko poore project me **ek hi jagah** likho. Do jagah likhoge to jo baad me chalega wahi jeetega, aur bug dhundhna mushkil hoga.

> **Safety:** Emergency stop sirf normal PLC code se kabhi mat banao. Uske liye hardwired safety relay ya TwinSAFE jaisa certified safety system chahiye. ST code sirf uska status padh sakta hai.

## Code me likhe links

TwinCAT link ko code se bhi padh sakta hai. Phir click nahi karna padta, aur project copy karo to links saath rehte hain. Text I/O tree ka path hai, naamon ke beech `^`.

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

**Run** dabao: simulated terminals khulte hain. EL1004 ka input 1 on karo, phir EL2008 ka lamp dekho. Har device ki table me **link nahi hai** par tap karke variable link kar sakte ho; book attribute khud code me likh deti hai.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/17-io-mapping/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 16. Timers, counters, edge detection](16-timers-counters-edge-detection.md) | [Saare chapters](README.md) | [18. State machine: sabse important pattern →](18-state-machine.md)
