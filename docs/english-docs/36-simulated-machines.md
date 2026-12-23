# 36. Simulated machines: run them with your code

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/36-simulated-machines.md) · Part 5: Becoming a Professional

**On this page:**

- [Motor, forward and reverse](#motor-forward-and-reverse)
- [Water tank](#water-tank)
- [Traffic light](#traffic-light)
- [Conveyor that sorts out metal](#conveyor-that-sorts-out-metal)
- [Quiz](#quiz)

---

Four small machines that your own program controls. In the [digital book](https://araham7.github.io/twincat3-structured-text-guide/#en/36-simulated-machines), press **Open the machine**, write your code and press Run. Then use the buttons of the machine.

**How it works:**

- The machine writes its sensors and buttons into your input variables before every cycle, and reads your outputs after it. That is what the I/O terminals do in a real plant.
- Keep the given variable names. Add your own variables as you like.
- Every machine has a goal. Mistakes are counted and explained: an overflowing tank, a short circuit, a car that drives while somebody crosses the road.

> **Careful:** these machines are simple models for learning. A real machine also needs safety technology that works without the PLC program.

## Motor, forward and reverse

![Motor, forward and reverse](../book/machines/motor.svg)

Forward starts the motor in one direction, Reverse in the other. Stop always works. `bForward` and `bReverse` must **never** be ON together: in a real cabinet that is a short circuit. The motor may only change direction after it has stopped, and it must switch off when it gets too hot.

| Variable | Type | Meaning |
|---|---|---|
| `bForwardBtn`, `bReverseBtn` | BOOL, in | buttons |
| `bStopNC` | BOOL, in | stop button, FALSE = pressed |
| `bTempOk` | BOOL, in | FALSE = too hot |
| `fSpeed` | LREAL, in | speed in rpm, always positive |
| `bForward`, `bReverse` | BOOL, out | the two contactors |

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

One number holds the direction, so the two contactors cannot be ON together. `fSpeed < 10.0` waits until the motor stands still. After overheating the motor stays off until somebody presses a button again.

</details>

## Water tank

![Water tank](../book/machines/tank.svg)

Switch the pump ON at 20 % and OFF at 80 %. In between, nothing changes. The level comes as a raw analog value, as from a real terminal. `bAlarm` must be ON below 10 % and above 90 %. Test it with "Use a lot": more water flows out than the pump can deliver.

| Variable | Type | Meaning |
|---|---|---|
| `nLevelRaw` | INT, in | 0 to 32767 = 0 to 100 % |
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

Two different levels are called **hysteresis**. With one level only, the pump would switch ON and OFF all the time and break.

</details>

## Traffic light

![Traffic light](../book/machines/light.svg)

Cars have green. When a person presses the button: yellow for 3 s, then red, and `bWalk` for 6 s. After that keep red for another 5 s, because the last person may still be on the road. Then green again, for at least 5 s.

| Variable | Type | Meaning |
|---|---|---|
| `bButton` | BOOL, in | pedestrian button |
| `bGreen`, `bYellow`, `bRed` | BOOL, out | lights for the cars |
| `bWalk` | BOOL, out | green man |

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

A state machine: `nStep` says what happens now, and the outputs at the end depend only on it. Shorten the last red time and watch what happens to somebody who starts late.

</details>

## Conveyor that sorts out metal

![Conveyor that sorts out metal](../book/machines/conveyor.svg)

Start and stop the belt with the buttons. When a metal box is in front of the pusher (`bPart` and `bMetal`), push it down and bring the pusher back. All other boxes go on to the right. The pusher must be back before the next box comes.

| Variable | Type | Meaning |
|---|---|---|
| `bStart`, `bStopNC` | BOOL, in | buttons, stop: FALSE = pressed |
| `bPart` | BOOL, in | a box is in front of the pusher |
| `bMetal` | BOOL, in | this box is metal |
| `bPusherOut`, `bPusherIn` | BOOL, in | end positions of the pusher |
| `bConveyor` | BOOL, out | belt motor |
| `bPusher` | BOOL, out | TRUE = out, FALSE = in |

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

The two end sensors tell the program when a movement is finished. That is safer than a fixed time: a slow cylinder is not a problem.

</details>

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/36-simulated-machines/~quiz). You see at once whether an answer is right, and why.

---

[← 35. References](35-references.md) | [All chapters](README.md) | [37. PLC visualization (HMI) →](37-plc-visualization.md)
