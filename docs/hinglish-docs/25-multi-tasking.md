# 25. Multi-tasking

**🌐 Language:** [English](../english-docs/25-multi-tasking.md) | **Hinglish** · Part 4: Advanced

Ek project me kai tasks ho sakte hain:

| Task | Cycle | Kaam |
|---|---|---|
| Fast | 1 ms | Motion, force control |
| Normal | 10 ms | Machine logic |
| Slow | 100 ms | HMI, logging |

TwinCAT me **chhota priority number = zyada priority**.

## Race condition

Agar do tasks same data chhute hain aur kam se kam ek likhta hai, to protection chahiye, jaise RTOS me mutex:

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL
    fbLock   : FB_IecCriticalSection;    // library Tc2_System
    stShared : ST_Motor;
END_VAR
```

```iecst
IF GVL_Shared.fbLock.Enter() THEN
    stLocal := GVL_Shared.stShared;      // jaldi se copy karo
    GVL_Shared.fbLock.Leave();
END_IF
// lamba processing lock ke bahar stLocal par karo
```

- Lock ke andar kam se kam code rakho.
- `Enter()` ke baad `Leave()` hamesha aaye, beech me `RETURN` mat karo.
- Do locks ek saath mat lo, deadlock ho sakta hai.
- Ek hi FB instance ko do tasks se call mat karo.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/25-multi-tasking/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 24. Persistent data](24-persistent-data.md) | [Saare chapters](README.md) | [26. Error handling →](26-error-handling.md)
