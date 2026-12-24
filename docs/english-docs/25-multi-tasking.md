# 25. Multi-tasking

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/25-multi-tasking.md) · Part 4: Advanced

**On this page:**

- [Setting up a task](#setting-up-a-task)
- [How tasks share the CPU](#how-tasks-share-the-cpu)
- [Race condition](#race-condition)
- [The simplest way: one writer](#the-simplest-way-one-writer)
- [Copy once at the start of the cycle](#copy-once-at-the-start-of-the-cycle)
- [A struct without a lock: the sequence counter](#a-struct-without-a-lock-the-sequence-counter)
- [Is my task fast enough?](#is-my-task-fast-enough)
- [Common mistakes](#common-mistakes)
- [Quiz](#quiz)

---

A project can have several tasks:

| Task | Cycle | Purpose |
|---|---|---|
| Fast | 1 ms | Motion, force control |
| Normal | 10 ms | Machine logic |
| Slow | 100 ms | HMI, logging |

In TwinCAT, a **lower priority number means a higher priority**.

Start with one task. Add a second one only when there is a reason: some code must run faster, or slow code (files, communication) must not hold up the machine logic.

## Setting up a task

1. In the Solution Explorer, right-click **SYSTEM > Tasks** and choose **Add New Item**.
2. Set the **cycle ticks** (with the normal base time of 1 ms, 10 ticks = 10 ms) and the **priority**.
3. Right-click the PLC project, choose **Add > Referenced Task** and pick the new task. Then add the PROGRAM that this task should call to the new task reference.

Call each PROGRAM from only one task. A function block runs in the task of the program that calls it.

## How tasks share the CPU

| Situation | What happens |
|---|---|
| A fast task becomes due while a slow one runs (same core) | The fast one **interrupts** the slow one, runs to the end, then the slow one goes on |
| Two tasks on **different cores** | They run at the very same time. Priority does not protect anything there. |
| A task needs longer than its cycle | The cycle time is **exceeded**; the next cycle starts late or is skipped |

Every task has its own process image: its inputs are read at the start of its cycle, its outputs are written at its end. Link an I/O variable to the task that really uses it.

> **Careful:** On a multi-core controller, tasks on different cores run truly in parallel. Code that "worked" on one core because a high-priority task never got interrupted can break when you move a task to another core.

## Race condition

If two tasks access the same data and at least one of them writes to it, you need protection, like a mutex in an RTOS:

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL
    fbLock   : FB_IecCriticalSection;    // library Tc2_System
    stShared : ST_Motor;
END_VAR
```

```iecst
IF GVL_Shared.fbLock.Enter() THEN
    stLocal := GVL_Shared.stShared;      // copy quickly
    GVL_Shared.fbLock.Leave();
END_IF
// do the long processing on stLocal, outside the lock
```

- Keep as little code as possible inside the lock.
- Every `Enter()` must be followed by a `Leave()`; never `RETURN` in between.
- Do not hold two locks at once; that can cause a deadlock.
- Do not call the same FB instance from two tasks.

`Enter()` does not wait: it returns `FALSE` when the other task is inside. Then simply use the old copy and try again in the next cycle.

## The simplest way: one writer

Most trouble disappears with one rule: **every shared variable is written by exactly one task.** The other tasks only read it.

| Data | Written by | Read by |
|---|---|---|
| `GVL_FastToSlow` (actual position, force) | Fast task | Slow task, HMI |
| `GVL_SlowToFast` (setpoints from the HMI) | Slow task | Fast task |

Even then, a struct of several values can be read half old and half new. A single `BOOL`, `INT`, `DINT`, `REAL` or `LREAL` (on a 64-bit system) is always read in one piece; a struct or an array is not.

## Copy once at the start of the cycle

Read shared values once at the start of your program, and work only with the copy. Then all your code sees the same value during the whole cycle:

```iecst
// GVL_SlowToFast: written only by the slow task
{attribute 'qualified_only'}
VAR_GLOBAL
    fSetpoint : LREAL := 50.0;
END_VAR
```

```iecst
// GVL_FastToSlow: written only by the fast task
{attribute 'qualified_only'}
VAR_GLOBAL
    fActual : LREAL;
END_VAR
```

```iecst
PROGRAM P_FastControl
VAR
    fSetpoint : LREAL;                   // the copy for this cycle
    fActual   : LREAL;
    fOutput   : LREAL;
END_VAR
// ---------- Implementation ----------
fSetpoint := GVL_SlowToFast.fSetpoint;   // one read, at the start
fOutput   := (fSetpoint - fActual) * 2.0;
GVL_FastToSlow.fActual := fActual;       // one write, at the end
```

## A struct without a lock: the sequence counter

When the fast task must never wait, the writer can mark the data with a counter. An odd number means "writing now":

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL
    nSeq   : UDINT;                      // even = data is complete
    stData : ST_Motor;
END_VAR
```

```iecst
// writer (only one task!)
GVL_Seq.nSeq := GVL_Seq.nSeq + 1;        // odd: writing begins
GVL_Seq.stData := stNew;
GVL_Seq.nSeq := GVL_Seq.nSeq + 1;        // even: complete
```

```iecst
// reader
nBefore := GVL_Seq.nSeq;
stCopy  := GVL_Seq.stData;
IF nBefore = GVL_Seq.nSeq AND (nBefore MOD 2) = 0 THEN
    stLocal := stCopy;                   // the copy is complete and consistent
END_IF                                   // otherwise keep the old stLocal and try next cycle
```

This works with exactly one writer. With two writers you need a lock.

## Is my task fast enough?

TwinCAT measures every task. You can read the values in the program:

```iecst
PROGRAM P_TaskMonitor
VAR
    nTask     : DINT;
    fCycleMs  : LREAL;
    fExecMs   : LREAL;
    bOverrun  : BOOL;
END_VAR
// ---------- Implementation ----------
nTask    := GETCURTASKINDEXEX();
fCycleMs := UDINT_TO_LREAL(TwinCAT_SystemInfoVarList._TaskInfo[nTask].CycleTime) / 10000.0;     // 100 ns units
fExecMs  := UDINT_TO_LREAL(TwinCAT_SystemInfoVarList._TaskInfo[nTask].LastExecTime) / 10000.0;
IF TwinCAT_SystemInfoVarList._TaskInfo[nTask].CycleTimeExceeded THEN
    bOverrun := TRUE;                    // stays TRUE until somebody looks at it
END_IF
```

In TwinCAT XAE, the online view of the task (**SYSTEM > Tasks > your task > Online**) shows the same values and an **Exceed Counter**. Keep the execution time well below the cycle time, at most about 50 to 70 % of it.

## Common mistakes

1. **One FB instance in two tasks.** Its internal state gets mixed up; a TON or R_TRIG then behaves randomly.
2. **Two tasks write the same variable.** One overwrites the other. Find out which task owns each variable.
3. **Long loops in the fast task.** A FOR loop over 10,000 elements belongs in the slow task.
4. **Files and communication in the fast task.** ADS calls, file access and TCP take several cycles. Put them in a slow task with a low priority.
5. **Counting in two tasks without a lock.** `n := n + 1` in two tasks loses counts, because both read the same old value.
6. **Assuming that priority protects.** On different cores it does not.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/25-multi-tasking/~quiz). You see at once whether an answer is right, and why.

---

[← 24. Persistent data](24-persistent-data.md) | [All chapters](README.md) | [26. Error handling →](26-error-handling.md)
