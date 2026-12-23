# 25. Multi-tasking

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/25-multi-tasking.md) · Part 4: Advanced

A project can have several tasks:

| Task | Cycle | Purpose |
|---|---|---|
| Fast | 1 ms | Motion, force control |
| Normal | 10 ms | Machine logic |
| Slow | 100 ms | HMI, logging |

In TwinCAT, a **lower priority number means a higher priority**.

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

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/25-multi-tasking/~quiz). You see at once whether an answer is right, and why.

---

[← 24. Persistent data](24-persistent-data.md) | [All chapters](README.md) | [26. Error handling →](26-error-handling.md)
