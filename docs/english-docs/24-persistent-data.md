# 24. Persistent data

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/24-persistent-data.md) · Part 4: Advanced

**On this page:**

- [Declaring persistent variables](#declaring-persistent-variables)
- [How TwinCAT saves them](#how-twincat-saves-them)
- [PERSISTENT or RETAIN?](#persistent-or-retain)
- [Saving on command](#saving-on-command)
- [Was something loaded? Check at the start](#was-something-loaded-check-at-the-start)
- [Check the values](#check-the-values)
- [What should be persistent?](#what-should-be-persistent)
- [Common mistakes](#common-mistakes)
- [Quiz](#quiz)

---

Values such as a production count, operating hours or a calibration offset must survive a restart. A normal variable cannot do that: after every start of TwinCAT it gets its start value again.

## Declaring persistent variables

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL PERSISTENT
    nTotalParts   : UDINT;
    fSensorOffset : LREAL := 0.0;
END_VAR
```

`PERSISTENT` also works in a PROGRAM or FB with `VAR PERSISTENT`. Even so, keep all persistent values in **one GVL of their own** (here `GVL_Persistent`): everybody sees at once what is saved, and the values do not depend on where an FB instance sits.

## How TwinCAT saves them

TwinCAT saves these values to a `.bootdata` file **during a normal shutdown or stop**. There is one file for each PLC runtime, in the `Boot\Plc` folder of the controller (for the first runtime, port 851, `Port_851.bootdata`). Before a new file is written, the old one is renamed to `.bootdata-old` as a backup.

At the next start TwinCAT reads the file and puts the values back. Values are found again by their **name and type**.

| Event | What happens with persistent values |
|---|---|
| Normal stop or shutdown of TwinCAT | Saved to `.bootdata` |
| Start of TwinCAT | Read from `.bootdata`, if missing from `.bootdata-old` |
| Online Change | Keep their values |
| Download | Keep their values, if name and type are the same |
| Reset Cold | Keep their values; normal variables get start values |
| Reset Origin | **Everything** gets start values, also persistent values |
| Sudden power failure | Nothing is saved: the values of the last save come back |

> **Trap:** If the power fails suddenly, nothing is saved and you get the old values back. There are two solutions:
> 1. On a controller with a UPS, use Beckhoff's UPS function block (for example from the library `Tc2_SUPS` on CX controllers with a built-in 1-second UPS). The exact block depends on the controller model.
> 2. Save the data yourself when a value changes, using `FB_WritePersistentData` (library `Tc2_Utilities`).

## PERSISTENT or RETAIN?

| | `PERSISTENT` | `RETAIN` |
|---|---|---|
| Stored in | `.bootdata` file on the disk | NOVRAM (battery-free memory on the controller) |
| Needs | Nothing special | Hardware with NOVRAM and a retain handler in the project |
| Saved | On shutdown or with `FB_WritePersistentData` | Immediately, at every change |
| Typical use | Almost every project | Values that change very often and must never be lost |

In most TwinCAT 3 projects, `PERSISTENT` is the normal choice.

## Saving on command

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

A better version saves on its own: some time after a value has changed, and never more often than every few minutes. It also shows errors:

```iecst
PROGRAM P_AutoSave
VAR
    fbWrite     : FB_WritePersistentData;
    fbWait      : TON;
    nLastParts  : UDINT;
    fLastOffset : LREAL;
    bChanged    : BOOL;
    bStart      : BOOL;
    bSaveError  : BOOL;
    nSaveErrId  : UDINT;
END_VAR
// ---------- Implementation ----------
// remember that something has changed
IF GVL_Persistent.nTotalParts <> nLastParts OR GVL_Persistent.fSensorOffset <> fLastOffset THEN
    nLastParts  := GVL_Persistent.nTotalParts;
    fLastOffset := GVL_Persistent.fSensorOffset;
    bChanged    := TRUE;
END_IF

// at most one save every 5 minutes
fbWait(IN := bChanged AND NOT fbWrite.BUSY, PT := T#5M);
bStart := fbWait.Q;
IF bStart THEN
    bChanged := FALSE;
END_IF

fbWrite(NETID := '', PORT := 851, START := bStart);
IF fbWrite.ERR THEN
    bSaveError := TRUE;
    nSaveErrId := fbWrite.ERRID;
END_IF
```

For a value the operator changes on purpose, such as a new calibration, save at once when the operator confirms it.

## Was something loaded? Check at the start

TwinCAT tells the program whether the file could be read, in the system variable `_AppInfo`:

| Variable | TRUE means |
|---|---|
| `TwinCAT_SystemInfoVarList._AppInfo.BootDataLoaded` | The persistent values were loaded without error |
| `TwinCAT_SystemInfoVarList._AppInfo.OldBootData` | The normal file was missing, the backup `.bootdata-old` was used |

`_AppInfo.PersistentStatus` also tells whether all (`PS_All`), only some (`PS_Partial`) or none (`PS_None`) of the persistent values were restored.

```iecst
PROGRAM P_CheckBootData
VAR
    bFirst      : BOOL := TRUE;
    bDataWarn   : BOOL;
END_VAR
// ---------- Implementation ----------
IF bFirst THEN
    bFirst := FALSE;
    // the backup was used: the last minutes before the power failure are missing
    bDataWarn := NOT TwinCAT_SystemInfoVarList._AppInfo.BootDataLoaded
                 OR TwinCAT_SystemInfoVarList._AppInfo.OldBootData;
END_IF
```

Show `bDataWarn` on the HMI, so that the operator knows the count may be a little too low.

## Check the values

A file can be damaged, or the meaning of a value can change between two software versions. Check persistent values at the start, as if they came from outside:

```iecst
PROGRAM P_Plausible
VAR
    fOffset  : LREAL := 12.5;       // stands for GVL_Persistent.fSensorOffset
    nRecipe  : INT := 37;           // stands for a persistent recipe number
    bFixed   : BOOL;
END_VAR
// ---------- Implementation ----------
IF fOffset < -5.0 OR fOffset > 5.0 THEN
    fOffset := 0.0;                 // a safe value
    bFixed  := TRUE;                // tell the operator
END_IF
IF nRecipe < 1 OR nRecipe > 20 THEN
    nRecipe := 1;
    bFixed  := TRUE;
END_IF
```

Run it: both values are out of range and are set to safe values.

## What should be persistent?

| Yes | No |
|---|---|
| Total parts, operating hours | Start and stop commands |
| Calibration and offsets | States of a state machine |
| Last selected recipe number | Timers and edges |
| Counters for maintenance | Values the PLC can measure again |

A persistent start command would start the machine by itself after power on. A persistent state can put a state machine into the middle of a step that no longer fits the real machine.

## Common mistakes

1. **Renaming a persistent variable.** The value is found by name. After the rename, it starts at its start value. When you must rename, copy the old value over once in a new software version.
2. **Changing the type.** `UINT` to `UDINT` may be converted, but a changed STRUCT can lose values. Test it with a copy of the real `.bootdata`.
3. **PERSISTENT inside an FB that is used many times.** Every instance saves its own value under its own path. When the instance moves into an array or another program, the value is lost.
4. **Reset Origin by mistake.** It deletes all persistent values too. Write the important values down before you use it.
5. **Big data.** Large arrays in `PERSISTENT` make every start and every save slower. Recipes and logs belong in files or a database.
6. **No test.** Test it before delivery: save, switch off hard, switch on, compare.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/24-persistent-data/~quiz). You see at once whether an answer is right, and why.

---

[← 23. Memory alignment](23-memory-alignment.md) | [All chapters](README.md) | [25. Multi-tasking →](25-multi-tasking.md)
