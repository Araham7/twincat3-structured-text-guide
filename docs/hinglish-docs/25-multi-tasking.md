# 25. Multi-tasking

**🌐 Language:** [English](../english-docs/25-multi-tasking.md) | **Hinglish** · Part 4: Advanced

**Is chapter me:**

- [Task banana](#task-banana)
- [Tasks CPU kaise baant-te hain](#tasks-cpu-kaise-baant-te-hain)
- [Race condition](#race-condition)
- [Sabse aasan tareeka: ek writer](#sabse-aasan-tareeka-ek-writer)
- [Cycle ke start par ek baar copy](#cycle-ke-start-par-ek-baar-copy)
- [Bina lock ke struct: sequence counter](#bina-lock-ke-struct-sequence-counter)
- [Mera task kaafi tez hai?](#mera-task-kaafi-tez-hai)
- [Aam galtiyan](#aam-galtiyan)
- [Quiz](#quiz)

---

Ek project me kai tasks ho sakte hain:

| Task | Cycle | Kaam |
|---|---|---|
| Fast | 1 ms | Motion, force control |
| Normal | 10 ms | Machine logic |
| Slow | 100 ms | HMI, logging |

TwinCAT me **chhota priority number = zyada priority**.

Ek task se shuru karo. Doosra tabhi jodo jab wajah ho: kuch code ko tez chalna hai, ya slow code (files, communication) machine logic ko rokna nahi chahiye.

## Task banana

1. Solution Explorer me **SYSTEM > Tasks** par right-click karo aur **Add New Item** chuno.
2. **Cycle ticks** (normal 1 ms base time par 10 ticks = 10 ms) aur **priority** set karo.
3. PLC project par right-click karo, **Add > Referenced Task** chuno aur naya task lo. Phir jo PROGRAM ye task chalaye, use naye task reference me jodo.

Har PROGRAM ko sirf ek task se call karo. Function block usi task me chalta hai jis program ne use call kiya.

## Tasks CPU kaise baant-te hain

| Situation | Kya hota hai |
|---|---|
| Slow task chal raha hai aur fast task ka time aa gaya (same core) | Fast wala slow ko **rok** deta hai, poora chalta hai, phir slow aage chalta hai |
| Do tasks **alag cores** par | Bilkul ek hi time chalte hain. Wahan priority kuch protect nahi karti. |
| Task ko apne cycle se zyada time lagta hai | Cycle time **exceed** hota hai; agla cycle late shuru hota hai ya skip hota hai |

Har task ka apna process image hai: cycle ke start par inputs padhe jate hain, end par outputs likhe jate hain. I/O variable ko usi task se link karo jo use sach me use karta hai.

> **Dhyan do:** Multi-core controller par alag cores ke tasks sach me parallel chalte hain. Jo code ek core par isliye "chalta tha" ki high-priority task kabhi rukta nahi tha, wo task ko doosre core par le jaate hi toot sakta hai.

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

`Enter()` intezaar nahi karta: jab doosra task andar ho to `FALSE` deta hai. Tab purani copy use karo aur agle cycle phir try karo.

## Sabse aasan tareeka: ek writer

Zyada tar problems ek rule se khatam: **har shared variable ko sirf ek task likhta hai.** Baaki tasks sirf padhte hain.

| Data | Kaun likhta hai | Kaun padhta hai |
|---|---|---|
| `GVL_FastToSlow` (actual position, force) | Fast task | Slow task, HMI |
| `GVL_SlowToFast` (HMI ke setpoints) | Slow task | Fast task |

Tab bhi kai values ka struct aadha purana aadha naya padha ja sakta hai. Ek `BOOL`, `INT`, `DINT`, `REAL` ya `LREAL` (64-bit system par) hamesha ek tukde me padha jata hai; struct ya array nahi.

## Cycle ke start par ek baar copy

Shared values apne program ke start par ek baar padho, aur sirf copy ke saath kaam karo. Tab tumhara poora code poore cycle me ek hi value dekhta hai:

```iecst
// GVL_SlowToFast: sirf slow task likhta hai
{attribute 'qualified_only'}
VAR_GLOBAL
    fSetpoint : LREAL := 50.0;
END_VAR
```

```iecst
// GVL_FastToSlow: sirf fast task likhta hai
{attribute 'qualified_only'}
VAR_GLOBAL
    fActual : LREAL;
END_VAR
```

```iecst
PROGRAM P_FastControl
VAR
    fSetpoint : LREAL;                   // is cycle ki copy
    fActual   : LREAL;
    fOutput   : LREAL;
END_VAR
// ---------- Implementation ----------
fSetpoint := GVL_SlowToFast.fSetpoint;   // ek read, start me
fOutput   := (fSetpoint - fActual) * 2.0;
GVL_FastToSlow.fActual := fActual;       // ek write, end me
```

## Bina lock ke struct: sequence counter

Jab fast task ko kabhi intezaar nahi karna, to writer data par counter se nishan laga sakta hai. Odd number = "abhi likh raha hai":

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL
    nSeq   : UDINT;                      // even = data poora hai
    stData : ST_Motor;
END_VAR
```

```iecst
// writer (sirf ek task!)
GVL_Seq.nSeq := GVL_Seq.nSeq + 1;        // odd: likhna shuru
GVL_Seq.stData := stNew;
GVL_Seq.nSeq := GVL_Seq.nSeq + 1;        // even: poora
```

```iecst
// reader
nBefore := GVL_Seq.nSeq;
stCopy  := GVL_Seq.stData;
IF nBefore = GVL_Seq.nSeq AND (nBefore MOD 2) = 0 THEN
    stLocal := stCopy;                   // copy poori aur consistent hai
END_IF                                   // warna purana stLocal rakho aur agle cycle try karo
```

Ye sirf ek writer ke saath chalta hai. Do writers ho to lock chahiye.

## Mera task kaafi tez hai?

TwinCAT har task ko naapta hai. Values program me padh sakte ho:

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
    bOverrun := TRUE;                    // TRUE rehta hai jab tak koi dekh na le
END_IF
```

TwinCAT XAE me task ka online view (**SYSTEM > Tasks > tumhara task > Online**) yahi values aur ek **Exceed Counter** dikhata hai. Execution time cycle time se kaafi neeche rakho, zyada se zyada uska lagbhag 50 se 70 %.

## Aam galtiyan

1. **Ek FB instance do tasks me.** Uska andar ka state mix ho jata hai; TON ya R_TRIG random behave karte hain.
2. **Do tasks ek variable likhte hain.** Ek doosre ko overwrite karta hai. Har variable ka owner task tay karo.
3. **Fast task me lambe loops.** 10,000 elements ka FOR loop slow task me jata hai.
4. **Fast task me files aur communication.** ADS calls, file access aur TCP kai cycles lete hain. Inhe low priority wale slow task me rakho.
5. **Bina lock ke do tasks me ginti.** Do tasks me `n := n + 1` counts kho deta hai, kyunki dono same purani value padhte hain.
6. **Ye maan lena ki priority bachati hai.** Alag cores par nahi bachati.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/25-multi-tasking/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 24. Persistent data](24-persistent-data.md) | [Saare chapters](README.md) | [26. Error handling →](26-error-handling.md)
