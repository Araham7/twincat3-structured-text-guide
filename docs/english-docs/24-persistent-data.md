# 24. Persistent data

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/24-persistent-data.md) · Part 4: Advanced

Values such as a production count or a calibration offset must survive a restart:

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL PERSISTENT
    nTotalParts   : UDINT;
    fSensorOffset : LREAL := 0.0;
END_VAR
```

TwinCAT saves these values to a `.bootdata` file **during a normal shutdown or stop**.

> **Trap:** If the power fails suddenly, nothing is saved and you get the old values back. There are two solutions:
> 1. On a controller with a UPS, use Beckhoff's UPS function block. The exact block depends on the controller model.
> 2. Save the data yourself when a value changes, using `FB_WritePersistentData` (library `Tc2_Utilities`).

```iecst
PROGRAM P_SavePersistent
VAR
    fbWrite : FB_WritePersistentData;
    fbEdge  : R_TRIG;
    bSave   : BOOL;
END_VAR
// ---------- Implementation ----------
fbEdge(CLK := bSave);
fbWrite(
    NETID := '',                    // '' = local system
    PORT  := 851,                   // first PLC runtime
    START := fbEdge.Q);
```

Do not save every cycle; it shortens the life of the flash/SSD.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/24-persistent-data/~quiz). You see at once whether an answer is right, and why.

---

[← 23. Memory alignment](23-memory-alignment.md) | [All chapters](README.md) | [25. Multi-tasking →](25-multi-tasking.md)
