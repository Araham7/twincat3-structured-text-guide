# 31. Practice exercises with solutions

**🌐 Language:** [English](../english-docs/31-practice-exercises.md) | **Hinglish** · Part 5: Professional Banna

**Is chapter me:**

- [Exercise 1 (Easy): Toggle button](#exercise-1-easy-toggle-button)
- [Exercise 2 (Easy): Array ka min, max, average](#exercise-2-easy-array-ka-min-max-average)
- [Exercise 3 (Medium): Tank level control](#exercise-3-medium-tank-level-control)
- [Exercise 4 (Medium): Moving average FB](#exercise-4-medium-moving-average-fb)
- [Exercise 5 (Medium): Star-delta starter](#exercise-5-medium-star-delta-starter)
- [Exercise 6 (Hard): FIFO queue FB](#exercise-6-hard-fifo-queue-fb)

---

Pehle khud try karo, phir solution kholo.

## Exercise 1 (Easy): Toggle button

Ek button dabao to light ON, dobara dabao to OFF.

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

## Exercise 2 (Easy): Array ka min, max, average

10 LREAL values ka min, max aur average nikalo.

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
fSum := 0.0;                        // zaroori! warna har cycle badhta rahega

FOR i := 0 TO 9 DO
    fMin := MIN(fMin, aData[i]);
    fMax := MAX(fMax, aData[i]);
    fSum := fSum + aData[i];
END_FOR

fAvg := fSum / 10.0;                // 5.5
```

`fSum := 0.0` bhoolna sabse common galti hai, kyunki PROGRAM ke variables yaad rehte hain.

</details>

## Exercise 3 (Medium): Tank level control

Level 20% se neeche jaye to pump ON, 80% se upar jaye to OFF. Beech me jo tha wahi rahe (hysteresis). Tank ko simulate bhi karo.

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

// Simulation: pump bharta hai, outlet khali karta hai
IF bPump THEN
    fLevel := fLevel + 0.10;
END_IF
fLevel := LIMIT(0.0, fLevel - 0.04, 100.0);
```

</details>

## Exercise 4 (Medium): Moving average FB

Aakhri 10 samples ka average deta rahe, aur har cycle poora loop na chalaye.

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
fSum            := fSum - aBuffer[nIndex] + fIn;    // purana hatao, naya jodo
aBuffer[nIndex] := fIn;
nIndex          := (nIndex + 1) MOD cSize;
nFilled         := MIN(nFilled + 1, cSize);
fOut            := fSum / INT_TO_LREAL(nFilled);
```

Ye ring buffer hai. Bahut lamba chalne par floating point error jama ho sakta hai, isliye production me kabhi-kabhi `fSum` dobara calculate karo.

</details>

## Exercise 5 (Medium): Star-delta starter

Start par main + star contactor ON. 5 s baad star OFF, 100 ms ka gap, phir delta ON. Star aur delta kabhi ek saath ON nahi hone chahiye.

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
    nStep := 0;                     // stop ki sabse zyada priority
END_IF

bMain  := nStep >= 10;
bStar  := nStep = 10;
bDelta := nStep = 30;
```

Real panel me star aur delta contactor ke beech **hardware interlock** bhi zaroori hai, sirf software par bharosa mat karo.

</details>

## Exercise 6 (Hard): FIFO queue FB

`Push`, `Pop` methods aur `Count` property ke saath DINT ka queue banao.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_Fifo
VAR CONSTANT
    cSize : INT := 16;
END_VAR
VAR
    _aData  : ARRAY[0..cSize - 1] OF DINT;
    _nHead  : INT;                  // yahan se Pop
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

Property `Count : INT` ke `Get` me:

```iecst
Count := _nCount;
```

Use:

```iecst
bOk := fbFifo.Push(nValue := 42);
bOk := fbFifo.Pop(nValue => nReceived);
```

</details>

---

[← 30. Top 15 galtiyan jo C programmers karte hain](30-common-mistakes.md) | [Saare chapters](README.md) | [32. Final project: Conveyor Sorting Station →](32-final-project.md)
