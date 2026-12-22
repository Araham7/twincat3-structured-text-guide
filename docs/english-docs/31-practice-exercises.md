# 31. Practice exercises with solutions

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/31-practice-exercises.md) · Part 5: Becoming a Professional

**On this page:**

- [Exercise 1 (Easy): Toggle button](#exercise-1-easy-toggle-button)
- [Exercise 2 (Easy): Min, max and average of an array](#exercise-2-easy-min-max-and-average-of-an-array)
- [Exercise 3 (Medium): Tank level control](#exercise-3-medium-tank-level-control)
- [Exercise 4 (Medium): Moving average FB](#exercise-4-medium-moving-average-fb)
- [Exercise 5 (Medium): Star-delta starter](#exercise-5-medium-star-delta-starter)
- [Exercise 6 (Hard): FIFO queue FB](#exercise-6-hard-fifo-queue-fb)

---

Try each one yourself first, then open the solution.

## Exercise 1 (Easy): Toggle button

Press a button and the light turns ON; press it again and it turns OFF.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Ex1
VAR
    fbEdge  : R_TRIG;
    bButton : BOOL;
    bLight  : BOOL;
END_VAR
// ---------- Implementation ----------
fbEdge(CLK := bButton);
IF fbEdge.Q THEN
    bLight := NOT bLight;
END_IF
```

</details>

## Exercise 2 (Easy): Min, max and average of an array

Find the min, max and average of 10 LREAL values.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Ex2
VAR
    aData : ARRAY[0..9] OF LREAL := [5.0, 2.0, 9.0, 1.0, 7.0, 3.0, 8.0, 4.0, 6.0, 10.0];
    i     : INT;
    fMin  : LREAL;
    fMax  : LREAL;
    fSum  : LREAL;
    fAvg  : LREAL;
END_VAR
// ---------- Implementation ----------
fMin := aData[0];
fMax := aData[0];
fSum := 0.0;                        // required! otherwise it keeps growing every cycle

FOR i := 0 TO 9 DO
    fMin := MIN(fMin, aData[i]);
    fMax := MAX(fMax, aData[i]);
    fSum := fSum + aData[i];
END_FOR

fAvg := fSum / 10.0;                // 5.5
```

Forgetting `fSum := 0.0` is the most common mistake here, because variables in a PROGRAM keep their values.

</details>

## Exercise 3 (Medium): Tank level control

Turn the pump ON when the level drops below 20% and OFF when it rises above 80%. In between, keep the previous state (hysteresis). Simulate the tank as well.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Ex3
VAR
    fLevel : LREAL := 50.0;
    bPump  : BOOL;
END_VAR
// ---------- Implementation ----------
// Control
IF fLevel < 20.0 THEN
    bPump := TRUE;
ELSIF fLevel > 80.0 THEN
    bPump := FALSE;
END_IF

// Simulation: the pump fills the tank, the outlet drains it
IF bPump THEN
    fLevel := fLevel + 0.10;
END_IF
fLevel := LIMIT(0.0, fLevel - 0.04, 100.0);
```

</details>

## Exercise 4 (Medium): Moving average FB

Continuously output the average of the last 10 samples, without looping over all of them every cycle.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_MovingAverage
VAR_INPUT
    fIn : LREAL;
END_VAR
VAR_OUTPUT
    fOut : LREAL;
END_VAR
VAR CONSTANT
    cSize : INT := 10;
END_VAR
VAR
    aBuffer : ARRAY[0..cSize - 1] OF LREAL;
    nIndex  : INT;
    nFilled : INT;
    fSum    : LREAL;
END_VAR
// ---------- Implementation ----------
fSum            := fSum - aBuffer[nIndex] + fIn;    // remove the oldest, add the newest
aBuffer[nIndex] := fIn;
nIndex          := (nIndex + 1) MOD cSize;
nFilled         := MIN(nFilled + 1, cSize);
fOut            := fSum / INT_TO_LREAL(nFilled);
```

This is a ring buffer. Over a very long run, floating point error can build up, so in production you should recalculate `fSum` from time to time.

</details>

## Exercise 5 (Medium): Star-delta starter

On start, turn the main and star contactors ON. After 5 s turn star OFF, wait for a 100 ms gap, then turn delta ON. Star and delta must never be ON at the same time.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_StarDelta
VAR_INPUT
    bStart  : BOOL;
    bStopNC : BOOL;
    tStar   : TIME := T#5S;
    tGap    : TIME := T#100MS;
END_VAR
VAR_OUTPUT
    bMain  : BOOL;
    bStar  : BOOL;
    bDelta : BOOL;
END_VAR
VAR
    fbStart : R_TRIG;
    fbTimer : TON;
    nStep   : UINT;
    nOld    : UINT;
    bEntry  : BOOL;
    tStep   : TIME;
END_VAR
// ---------- Implementation ----------
fbStart(CLK := bStart);

bEntry := nStep <> nOld;
nOld   := nStep;
fbTimer(IN := NOT bEntry, PT := tStep);

CASE nStep OF
    0:  // Off
        IF fbStart.Q THEN
            nStep := 10;
        END_IF
    10: // Star
        tStep := tStar;
        IF fbTimer.Q AND NOT bEntry THEN
            nStep := 20;
        END_IF
    20: // Gap
        tStep := tGap;
        IF fbTimer.Q AND NOT bEntry THEN
            nStep := 30;
        END_IF
    30: // Delta
        ;
ELSE
    nStep := 0;
END_CASE

IF NOT bStopNC THEN
    nStep := 0;                     // stop has the highest priority
END_IF

bMain  := nStep >= 10;
bStar  := nStep = 10;
bDelta := nStep = 30;
```

In a real panel, a **hardware interlock** between the star and delta contactors is also required. Do not rely on software alone.

</details>

## Exercise 6 (Hard): FIFO queue FB

Build a queue of DINT values with `Push` and `Pop` methods and a `Count` property.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_Fifo
VAR CONSTANT
    cSize : INT := 16;
END_VAR
VAR
    _aData  : ARRAY[0..cSize - 1] OF DINT;
    _nHead  : INT;                  // Pop takes from here
    _nCount : INT;
END_VAR
```

```iecst
METHOD PUBLIC Push : BOOL
VAR_INPUT
    nValue : DINT;
END_VAR
// ---------- Implementation ----------
IF _nCount >= cSize THEN
    Push := FALSE;                  // full
    RETURN;
END_IF
_aData[(_nHead + _nCount) MOD cSize] := nValue;
_nCount := _nCount + 1;
Push    := TRUE;
```

```iecst
METHOD PUBLIC Pop : BOOL
VAR_OUTPUT
    nValue : DINT;
END_VAR
// ---------- Implementation ----------
IF _nCount = 0 THEN
    Pop := FALSE;                   // empty
    RETURN;
END_IF
nValue  := _aData[_nHead];
_nHead  := (_nHead + 1) MOD cSize;
_nCount := _nCount - 1;
Pop     := TRUE;
```

In the `Get` of the property `Count : INT`:

```iecst
Count := _nCount;
```

Usage:

```iecst
bOk := fbFifo.Push(nValue := 42);
bOk := fbFifo.Pop(nValue => nReceived);
```

</details>

---

[← 30. Top 15 mistakes C programmers make](30-common-mistakes.md) | [All chapters](README.md) | [32. Final project: Conveyor Sorting Station →](32-final-project.md)
