# 36. Nakli machines: apne code se chalao

**🌐 Language:** [English](../english-docs/36-simulated-machines.md) | **Hinglish** · Part 5: Professional Banna

**Is chapter me:**

- [Motor, forward aur reverse](#motor-forward-aur-reverse)
- [Paani ka tank](#paani-ka-tank)
- [Traffic light](#traffic-light)
- [Conveyor jo metal alag kare](#conveyor-jo-metal-alag-kare)
- [Quiz](#quiz)

---

Chaar chhoti machines jo tumhara apna program chalata hai. [Digital book](https://araham7.github.io/twincat3-structured-text-guide/#hi/36-simulated-machines) me **Machine kholo** dabao, code likho aur Run dabao. Phir machine ke buttons use karo.

**Ye kaise chalta hai:**

- Machine har cycle se pehle apne sensors aur buttons tumhare input variables me likhti hai, aur cycle ke baad tumhare outputs padhti hai. Asli plant me yahi kaam I/O terminals karte hain.
- Diye gaye variable naam mat badlo. Apne variables jitne chaho jodo.
- Har machine ka ek lakshya hai. Galtiyan gini aur samjhayi jaati hain: tank ka behna, short circuit, ya kisi ke road par hote hue gaadi ka chalna.

> **Dhyan do:** ye machines seekhne ke liye simple models hain. Asli machine me alag safety system bhi chahiye jo PLC program ke bina kaam kare.

## Motor, forward aur reverse

![Motor, forward aur reverse](../book/machines/motor.svg)

Forward dabane par motor ek taraf ghoome, Reverse par doosri taraf. Stop hamesha kaam kare. `bForward` aur `bReverse` **kabhi** ek saath ON nahi hone chahiye: asli panel me ye short circuit hai. Direction tabhi badle jab motor ruk chuki ho, aur motor bahut garam ho to band ho jaye.

| Variable | Type | Matlab |
|---|---|---|
| `bForwardBtn`, `bReverseBtn` | BOOL, in | buttons |
| `bStopNC` | BOOL, in | stop button, FALSE = daba hua |
| `bTempOk` | BOOL, in | FALSE = bahut garam |
| `fSpeed` | LREAL, in | speed rpm me, hamesha positive |
| `bForward`, `bReverse` | BOOL, out | dono contactors |

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Motor
VAR
    // Inputs from the machine
    bForwardBtn : BOOL;             // button
    bReverseBtn : BOOL;             // button
    bStopNC     : BOOL := TRUE;     // FALSE = stop is pressed
    bTempOk     : BOOL := TRUE;     // FALSE = motor too hot
    fSpeed      : LREAL;            // rpm, always positive
    // Outputs to the machine
    bForward    : BOOL;             // contactor
    bReverse    : BOOL;             // contactor
    // Own variables
    nDirection  : INT;              // 0 = stop, 1 = forward, 2 = reverse
END_VAR
// ---------- Implementation ----------
IF NOT bStopNC OR NOT bTempOk THEN
    nDirection := 0;
ELSIF nDirection = 0 AND fSpeed < 10.0 THEN     // start only from standstill
    IF bForwardBtn THEN
        nDirection := 1;
    ELSIF bReverseBtn THEN
        nDirection := 2;
    END_IF
END_IF

// One number decides, so both can never be ON together
bForward := nDirection = 1;
bReverse := nDirection = 2;
```

Ek hi number direction rakhta hai, isliye dono contactors saath me ON ho hi nahi sakte. `fSpeed < 10.0` motor ke rukne ka intezaar karta hai. Garam hone ke baad motor tab tak band rehti hai jab tak koi button dobara na dabaye.

</details>

## Paani ka tank

![Paani ka tank](../book/machines/tank.svg)

Pump 20 % par ON aur 80 % par OFF karo. Beech me kuch na badle. Level asli terminal ki tarah raw analog value me aata hai. `bAlarm` 10 % se neeche aur 90 % se upar ON ho. "Bahut zyada use" se test karo: pump jitna deta hai usse zyada paani nikalta hai.

| Variable | Type | Matlab |
|---|---|---|
| `nLevelRaw` | INT, in | 0 se 32767 = 0 se 100 % |
| `bPump` | BOOL, out | pump |
| `bAlarm` | BOOL, out | alarm lamp |

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Tank
VAR
    // Input from the machine
    nLevelRaw : INT;                // 0 to 32767 = 0 to 100 %
    // Outputs to the machine
    bPump     : BOOL;
    bAlarm    : BOOL;
    // Own variables
    fLevel    : REAL;               // percent
END_VAR
// ---------- Implementation ----------
fLevel := INT_TO_REAL(nLevelRaw) * 100.0 / 32767.0;

IF fLevel <= 20.0 THEN
    bPump := TRUE;
ELSIF fLevel >= 80.0 THEN
    bPump := FALSE;
END_IF                              // in between: keep the last state

bAlarm := fLevel < 10.0 OR fLevel > 90.0;
```

Do alag level rakhne ko **hysteresis** kehte hain. Ek hi level hota to pump baar-baar ON-OFF hota aur kharab ho jata.

</details>

## Traffic light

![Traffic light](../book/machines/light.svg)

Gaadiyon ko green mile. Koi button dabaye to: 3 s yellow, phir red, aur 6 s ke liye `bWalk`. Uske baad 5 s aur red rakho, kyunki aakhri aadmi abhi road par ho sakta hai. Phir wapas green, kam se kam 5 s.

| Variable | Type | Matlab |
|---|---|---|
| `bButton` | BOOL, in | pedestrian button |
| `bGreen`, `bYellow`, `bRed` | BOOL, out | gaadiyon ki lights |
| `bWalk` | BOOL, out | hara aadmi |

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_TrafficLight
VAR
    // Input from the machine
    bButton  : BOOL;                // a person wants to cross
    // Outputs to the machine
    bGreen   : BOOL;
    bYellow  : BOOL;
    bRed     : BOOL;
    bWalk    : BOOL;
    // Own variables
    bRequest : BOOL;                // remembers the button
    nStep    : INT;
    fbStep   : TON;
END_VAR
// ---------- Implementation ----------
IF bButton THEN
    bRequest := TRUE;
END_IF

CASE nStep OF
    0:  // green for the cars, at least 5 s
        fbStep(IN := TRUE, PT := T#5S);
        IF fbStep.Q AND bRequest THEN
            nStep := 10;
        END_IF
    10: // yellow
        fbStep(IN := TRUE, PT := T#3S);
        IF fbStep.Q THEN
            nStep := 20;
        END_IF
    20: // red, people may walk
        bRequest := FALSE;
        fbStep(IN := TRUE, PT := T#6S);
        IF fbStep.Q THEN
            nStep := 30;
        END_IF
    30: // red for everybody, so that the last person can finish
        fbStep(IN := TRUE, PT := T#5S);
        IF fbStep.Q THEN
            nStep := 0;
        END_IF
END_CASE

IF fbStep.Q AND NOT (nStep = 0 AND bGreen) THEN
    fbStep(IN := FALSE);            // new step: start the time again
END_IF

bGreen  := nStep = 0;
bYellow := nStep = 10;
bRed    := nStep = 20 OR nStep = 30;
bWalk   := nStep = 20;
```

Ye state machine hai: `nStep` batata hai abhi kya ho raha hai, aur end ke outputs sirf usi se bante hain. Aakhri red ka time kam karke dekho ki der se chalne wale ke saath kya hota hai.

</details>

## Conveyor jo metal alag kare

![Conveyor jo metal alag kare](../book/machines/conveyor.svg)

Buttons se belt start aur stop karo. Metal ka dabba pusher ke saamne aaye (`bPart` aur `bMetal`) to use neeche dhakelo aur pusher wapas lao. Baaki dabbe right me jaayen. Agla dabba aane se pehle pusher wapas aa jana chahiye.

| Variable | Type | Matlab |
|---|---|---|
| `bStart`, `bStopNC` | BOOL, in | buttons, stop: FALSE = daba hua |
| `bPart` | BOOL, in | dabba pusher ke saamne hai |
| `bMetal` | BOOL, in | ye dabba metal ka hai |
| `bPusherOut`, `bPusherIn` | BOOL, in | pusher ki dono end positions |
| `bConveyor` | BOOL, out | belt ki motor |
| `bPusher` | BOOL, out | TRUE = bahar, FALSE = andar |

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Conveyor
VAR
    // Inputs from the machine
    bStart     : BOOL;              // button
    bStopNC    : BOOL := TRUE;      // FALSE = stop is pressed
    bPart      : BOOL;              // a box is in front of the pusher
    bMetal     : BOOL;              // this box is made of metal
    bPusherOut : BOOL;              // end position out
    bPusherIn  : BOOL;              // end position in
    // Outputs to the machine
    bConveyor  : BOOL;
    bPusher    : BOOL;              // TRUE = out, FALSE = in
    // Own variables
    bRunning   : BOOL;
    nStep      : INT;
END_VAR
// ---------- Implementation ----------
bRunning := (bStart OR bRunning) AND bStopNC;

CASE nStep OF
    0:  // transport
        IF bRunning AND bPart AND bMetal THEN
            nStep := 10;
        END_IF
    10: // push the metal box off
        IF bPusherOut THEN
            nStep := 20;
        END_IF
    20: // wait until the pusher is back
        IF bPusherIn THEN
            nStep := 0;
        END_IF
END_CASE

bPusher   := nStep = 10;
bConveyor := bRunning AND nStep = 0;
```

Dono end sensors batate hain ki movement poora hua. Ye fixed time se zyada surakshit hai: cylinder dheema ho tab bhi dikkat nahi.

</details>

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/36-simulated-machines/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 35. References](35-references.md) | [Saare chapters](README.md) | [37. PLC Visualization (HMI) →](37-plc-visualization.md)
