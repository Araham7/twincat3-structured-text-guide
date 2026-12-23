# 24. Persistent data

**🌐 Language:** [English](../english-docs/24-persistent-data.md) | **Hinglish** · Part 4: Advanced

Production count, calibration offset jaisi values restart ke baad bhi chahiye:

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL PERSISTENT
    nTotalParts   : UDINT;
    fSensorOffset : LREAL := 0.0;
END_VAR
```

TwinCAT ye values **normal shutdown/stop ke waqt** `.bootdata` file me save karta hai.

> **Trap:** Achanak bijli gayi to save nahi hoga aur purani value wapas aayegi. Do upay hain:
> 1. UPS wale controller par Beckhoff ka UPS function block use karo. Exact block controller model par depend karta hai.
> 2. Value badalne par `FB_WritePersistentData` (library `Tc2_Utilities`) se khud save karo.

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
    PORT  := 851,                   // pehla PLC runtime
    START := fbEdge.Q);
```

Har cycle save mat karo, flash/SSD ki life kam hoti hai.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/24-persistent-data/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 23. Memory alignment](23-memory-alignment.md) | [Saare chapters](README.md) | [25. Multi-tasking →](25-multi-tasking.md)
