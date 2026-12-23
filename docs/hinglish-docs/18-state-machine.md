# 18. State machine: sabse important pattern

**🌐 Language:** [English](../english-docs/18-state-machine.md) | **Hinglish** · Part 3: PLC Programming

Real machines ka zyadatar code state machine hota hai. C me jo kaam `delay()` ke saath line-by-line hota, wo yahan `CASE` se hota hai.

## Example: Traffic light

```mermaid
flowchart TD
    I[Init] --> R[Red, 5 s]
    R --> G[Green, 5 s]
    G --> Y[Yellow, 2 s]
    Y --> R
```

```iecst
{attribute 'qualified_only'}
{attribute 'strict'}
TYPE E_Light :
(
    Init   := 0,
    Red    := 10,
    Green  := 20,
    Yellow := 30
) UINT;
END_TYPE
```

```iecst
PROGRAM P_TrafficLight
VAR
    eState    : E_Light := E_Light.Init;
    eStateOld : E_Light := E_Light.Init;
    bEntry    : BOOL;               // state ka pehla cycle
    fbStep    : TON;
    tStep     : TIME;
    bRed      : BOOL;
    bGreen    : BOOL;
    bYellow   : BOOL;
END_VAR
// ---------- Implementation ----------
// 1. State change detect karo aur timer restart karo
bEntry    := eState <> eStateOld;
eStateOld := eState;
fbStep(IN := NOT bEntry, PT := tStep);

// 2. Transitions
CASE eState OF
    E_Light.Init:
        eState := E_Light.Red;

    E_Light.Red:
        tStep := T#5S;
        IF fbStep.Q AND NOT bEntry THEN
            eState := E_Light.Green;
        END_IF

    E_Light.Green:
        tStep := T#5S;
        IF fbStep.Q AND NOT bEntry THEN
            eState := E_Light.Yellow;
        END_IF

    E_Light.Yellow:
        tStep := T#2S;
        IF fbStep.Q AND NOT bEntry THEN
            eState := E_Light.Red;
        END_IF
ELSE
    eState := E_Light.Init;
END_CASE

// 3. Outputs state se nikalo
bRed    := eState = E_Light.Red;
bGreen  := eState = E_Light.Green;
bYellow := eState = E_Light.Yellow;
```

## Ye pattern achha kyun hai

- **Ek hi timer** saare states ke liye. State badalte hi `bEntry` ek cycle TRUE hota hai, `IN` FALSE jata hai aur timer reset ho jata hai.
- **Outputs ek jagah.** `bRed` sirf ek line me likha hai, to galti dhundhna easy.
- **`bEntry`** se state ka "sirf ek baar" wala kaam kar sakte ho: `IF bEntry THEN nCycles := nCycles + 1; END_IF`

## State machine checklist

- [ ] Har state me **timeout** hai? Sensor kharab ho gaya to machine hamesha ke liye atak na jaye.
- [ ] `Error` state hai, aur usse nikalne ka reset hai?
- [ ] `ELSE` branch hai?
- [ ] Enum use kiya hai, ya `CASE 10:` jaise magic numbers hain?

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/18-state-machine/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 17. I/O mapping](17-io-mapping.md) | [Saare chapters](README.md) | [19. Analog scaling, filter aur PID →](19-analog-filter-pid.md)
