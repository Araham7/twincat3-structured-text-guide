# 31. 100 practice exercises with solutions

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/31-practice-exercises.md) · Part 5: Becoming a Professional

**On this page:**

- [Level 1 (Easy): First programs](#level-1-easy-first-programs): 1-12
- [Level 2 (Easy): Operators, bits and CASE](#level-2-easy-operators-bits-and-case): 13-24
- [Level 3 (Easy to medium): Loops and arrays](#level-3-easy-to-medium-loops-and-arrays): 25-38
- [Level 4 (Medium): Strings](#level-4-medium-strings): 39-46
- [Level 5 (Medium): Edges, timers and counters](#level-5-medium-edges-timers-and-counters): 47-60
- [Level 6 (Medium): Functions, function blocks and structures](#level-6-medium-functions-function-blocks-and-structures): 61-70
- [Level 7 (Medium to hard): State machines and real machines](#level-7-medium-to-hard-state-machines-and-real-machines): 71-82
- [Level 8 (Hard): Analog values and control](#level-8-hard-analog-values-and-control): 83-88
- [Level 9 (Hard): Object-oriented programming](#level-9-hard-object-oriented-programming): 89-94
- [Level 10 (Hard): Advanced](#level-10-hard-advanced): 95-100
- [Quiz](#quiz)

---

100 exercises, from the first `IF` to a complete batch mixer. They get harder from level to level.

**How to practise:**

1. Read the task and write the code yourself in TwinCAT, or in the [digital book](https://araham7.github.io/twincat3-structured-text-guide/#en/31-practice-exercises) with the **Write it yourself** button. Give yourself at least 10 minutes.
2. Test it: press Run, change the inputs and watch the outputs.
3. In the book, press **Check**. It tests your code like a test bench and tells you what is wrong. Keep the given variable names. A correct exercise gets a tick.
4. Only then open the solution and compare. Your solution may look different and still be right.

Two or three exercises a day are enough. After about six weeks you have done all of them.

> **How the solutions were checked:** every solution was run cycle by cycle in a small Structured Text simulator, with test inputs and expected results. They were **not** compiled in TwinCAT itself, so please report a mistake if you find one.

## Level 1 (Easy): First programs

Variables, simple maths and `IF`.

### 1. Lamp and switch

The lamp must be ON while the switch is ON. A second lamp shows the opposite.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Lamp
VAR
    bSwitch  : BOOL;
    bLampOn  : BOOL;
    bLampOff : BOOL;
END_VAR
// ---------- Implementation ----------
bLampOn  := bSwitch;
bLampOff := NOT bSwitch;
```

No `IF` is needed: a BOOL can be assigned directly.

</details>

### 2. Swap two values

When `bSwap` is TRUE, exchange the values of `nA` and `nB` once, then set `bSwap` back to FALSE.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Swap
VAR
    nA    : INT := 5;
    nB    : INT := 9;
    nHelp : INT;
    bSwap : BOOL;
END_VAR
// ---------- Implementation ----------
IF bSwap THEN
    nHelp := nA;
    nA    := nB;
    nB    := nHelp;
    bSwap := FALSE;                 // otherwise it would swap in every cycle
END_IF
```

Without the last line the values would swap back and forth in every cycle.

</details>

### 3. Celsius to Fahrenheit

Convert a temperature from Celsius to Fahrenheit. Formula: F = C x 9 / 5 + 32.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Temperature
VAR
    fCelsius    : REAL := 25.0;
    fFahrenheit : REAL;
END_VAR
// ---------- Implementation ----------
fFahrenheit := fCelsius * 9.0 / 5.0 + 32.0;
```

Write `9.0 / 5.0`, not `9 / 5`. If you wrote `fCelsius * (9 / 5)`, the integer division would give 1.

</details>

### 4. Gearbox speed

A motor turns at `fMotorRpm`. The gearbox ratio is 20:1. Calculate the output speed and how many seconds one output turn takes. Handle a stopped motor.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Gearbox
VAR CONSTANT
    cRatio : REAL := 20.0;
END_VAR
VAR
    fMotorRpm    : REAL := 1500.0;
    fOutputRpm   : REAL;
    fSecondsTurn : REAL;
END_VAR
// ---------- Implementation ----------
fOutputRpm := fMotorRpm / cRatio;

IF fOutputRpm > 0.0 THEN
    fSecondsTurn := 60.0 / fOutputRpm;
ELSE
    fSecondsTurn := 0.0;            // motor stopped: never divide by zero
END_IF
```

Division by zero stops the PLC task, so check first.

</details>

### 5. Even or odd

Set `bEven` to TRUE if `nNumber` is even. It must also work for negative numbers.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_EvenOdd
VAR
    nNumber : INT := 7;
    bEven   : BOOL;
END_VAR
// ---------- Implementation ----------
bEven := (nNumber MOD 2) = 0;
```

Do not test `MOD 2 = 1` for odd: `-7 MOD 2` is -1.

</details>

### 6. The larger of two numbers

Find the larger of `nA` and `nB` without using `MAX`. Also report if they are equal.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Larger
VAR
    nA      : INT := 12;
    nB      : INT := 30;
    nLarger : INT;
    bEqual  : BOOL;
END_VAR
// ---------- Implementation ----------
IF nA > nB THEN
    nLarger := nA;
ELSE
    nLarger := nB;
END_IF
bEqual := nA = nB;
```

In real code you would write `nLarger := MAX(nA, nB);`

</details>

### 7. The largest of three

Find the largest of three measured values with `IF` only.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_LargestOfThree
VAR
    fA       : REAL := 1.5;
    fB       : REAL := 4.2;
    fC       : REAL := 3.9;
    fLargest : REAL;
END_VAR
// ---------- Implementation ----------
fLargest := fA;                     // assume the first one
IF fB > fLargest THEN
    fLargest := fB;
END_IF
IF fC > fLargest THEN
    fLargest := fC;
END_IF
```

"Assume the first, then compare" also works for 100 values in a loop.

</details>

### 8. Temperature status

Show 0 below 10 degrees (cold), 1 from 10 to 80 (OK), 2 above 80 up to 100 (warning), 3 above 100 (alarm).

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_TempStatus
VAR
    fTemp   : REAL := 85.0;
    nStatus : USINT;
END_VAR
// ---------- Implementation ----------
IF fTemp > 100.0 THEN
    nStatus := 3;                   // alarm
ELSIF fTemp > 80.0 THEN
    nStatus := 2;                   // warning
ELSIF fTemp >= 10.0 THEN
    nStatus := 1;                   // OK
ELSE
    nStatus := 0;                   // cold
END_IF
```

The order matters. Start with the highest limit, because only the first true branch runs.

</details>

### 9. Two-hand control

A press may only move while **both** buttons are held and the guard door is closed.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_TwoHand
VAR
    bLeftButton  : BOOL;
    bRightButton : BOOL;
    bDoorClosed  : BOOL;
    bPress       : BOOL;
END_VAR
// ---------- Implementation ----------
bPress := bLeftButton AND bRightButton AND bDoorClosed;
```

Careful: this only trains `AND`. A real press needs a certified safety controller (for example TwinSAFE), never plain PLC code.

</details>

### 10. Start and stop with self-holding

Pressing Start switches the motor on and it stays on. Pressing Stop switches it off. The stop button is wired normally closed (TRUE = not pressed). Stop has priority.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_StartStop
VAR
    bStart  : BOOL;
    bStopNC : BOOL := TRUE;         // TRUE = not pressed
    bMotor  : BOOL;
END_VAR
// ---------- Implementation ----------
bMotor := (bStart OR bMotor) AND bStopNC;
```

This is the most used line in PLC programming. A broken wire on the stop button also gives FALSE and stops the motor.

</details>

### 11. Seconds to hours, minutes, seconds

Split 7384 seconds into hours, minutes and seconds.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_SplitTime
VAR
    nTotal   : UDINT := 7384;
    nHours   : UDINT;
    nMinutes : UDINT;
    nSeconds : UDINT;
END_VAR
// ---------- Implementation ----------
nHours   := nTotal / 3600;
nMinutes := (nTotal MOD 3600) / 60;
nSeconds := nTotal MOD 60;
```

Result: 2 h, 3 min, 4 s. `/` gives the full parts, `MOD` gives what is left.

</details>

### 12. Leap year

A year is a leap year if it can be divided by 4, but not by 100, unless it can be divided by 400.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_LeapYear
VAR
    nYear : UINT := 2028;
    bLeap : BOOL;
END_VAR
// ---------- Implementation ----------
bLeap := ((nYear MOD 4 = 0) AND (nYear MOD 100 <> 0)) OR (nYear MOD 400 = 0);
```

The brackets make it readable, even where they are not strictly needed.

</details>

## Level 2 (Easy): Operators, bits and CASE

`LIMIT`, `SEL`, `CASE`, bit access and type conversion.

### 13. Limit a setpoint

The operator can type any speed. Pass on only values from 0 to 3000 and show when the value was limited.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_LimitSetpoint
VAR
    fRequested : LREAL := 3500.0;
    fSetpoint  : LREAL;
    bLimited   : BOOL;
END_VAR
// ---------- Implementation ----------
fSetpoint := LIMIT(0.0, fRequested, 3000.0);
bLimited  := fSetpoint <> fRequested;
```

The order is `LIMIT(minimum, value, maximum)`.

</details>

### 14. Slow or fast

Use one line: 50 mm/s while the door is open, otherwise 400 mm/s.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_SlowFast
VAR
    bDoorOpen : BOOL;
    fSpeed    : LREAL;
END_VAR
// ---------- Implementation ----------
fSpeed := SEL(bDoorOpen, 400.0, 50.0);
```

In `SEL`, the value for **FALSE** comes first. It is the reverse of C's `? :`.

</details>

### 15. Name of the day

Turn a day number (0 = Sunday ... 6 = Saturday) into its name. Any other number gives `'???'`.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_DayName
VAR
    nDay : UINT := 2;
    sDay : STRING(10);
END_VAR
// ---------- Implementation ----------
CASE nDay OF
    0: sDay := 'Sunday';
    1: sDay := 'Monday';
    2: sDay := 'Tuesday';
    3: sDay := 'Wednesday';
    4: sDay := 'Thursday';
    5: sDay := 'Friday';
    6: sDay := 'Saturday';
ELSE
    sDay := '???';
END_CASE
```

There is no `break` in ST: after one branch, `CASE` is finished.

</details>

### 16. Two out of three

Three sensors measure the same thing. The result is TRUE if at least two of them are TRUE. Also show when they disagree.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_TwoOutOfThree
VAR
    bA        : BOOL;
    bB        : BOOL;
    bC        : BOOL;
    bResult   : BOOL;
    bDisagree : BOOL;
END_VAR
// ---------- Implementation ----------
bResult   := (bA AND bB) OR (bB AND bC) OR (bA AND bC);
bDisagree := (bA XOR bB) OR (bB XOR bC);
```

This is called 2oo3 voting. One broken sensor does not stop the machine, but `bDisagree` tells you to repair it.

</details>

### 17. Read and write single bits

A drive sends a status word: bit 0 = ready, bit 3 = fault. In the control word, set bit 0 (enable) only when ready and without a fault, and bit 7 (reset) while the reset button is pressed.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_DriveBits
VAR
    wStatus  : WORD;
    wControl : WORD;
    bReset   : BOOL;
END_VAR
// ---------- Implementation ----------
wControl.0 := wStatus.0 AND NOT wStatus.3;
wControl.7 := bReset;
```

`wStatus.3` is bit number 3, counted from 0. In C you would write `(status >> 3) & 1`.

</details>

### 18. Pack eight signals into one byte

Eight door contacts are in an array. Pack them into one `BYTE` for sending, door 0 in bit 0.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_PackBits
VAR
    aDoor   : ARRAY[0..7] OF BOOL;
    byDoors : BYTE;
    i       : INT;
END_VAR
// ---------- Implementation ----------
byDoors := 0;
FOR i := 0 TO 7 DO
    IF aDoor[i] THEN
        byDoors := byDoors OR SHL(INT_TO_BYTE(1), i);
    END_IF
END_FOR
```

`byDoors.i` does not work: the bit number after the dot must be a constant. So we shift a 1 to the right place.

</details>

### 19. Swap the bytes of a WORD

A Modbus device sends the high byte first. Turn `16#1234` into `16#3412`.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_SwapBytes
VAR
    wIn  : WORD := 16#1234;
    wOut : WORD;
END_VAR
// ---------- Implementation ----------
wOut := ROL(wIn, 8);
```

Rotating a WORD by 8 swaps its two bytes, because nothing is lost. `SHL(wIn, 8) OR SHR(wIn, 8)` does the same.

</details>

### 20. Safe division

Write a function that divides, but returns a default value instead of dividing by zero.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_SafeDiv : LREAL
VAR_INPUT
    fTop     : LREAL;
    fBottom  : LREAL;
    fDefault : LREAL;
END_VAR
// ---------- Implementation ----------
IF ABS(fBottom) > 1.0E-9 THEN
    F_SafeDiv := fTop / fBottom;
ELSE
    F_SafeDiv := fDefault;
END_IF
```

```iecst
PROGRAM P_SafeDivDemo
VAR
    fDistance : LREAL := 100.0;
    fTime     : LREAL;
    fSpeed    : LREAL;
END_VAR
// ---------- Implementation ----------
fSpeed := F_SafeDiv(fTop := fDistance, fBottom := fTime, fDefault := 0.0);
```

Compare with a tiny number instead of `= 0.0`, because REAL values are rarely exactly zero.

</details>

### 21. Round to two decimals

Round 12.34567 to 12.35.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Round
VAR
    fValue   : LREAL := 12.34567;
    fRounded : LREAL;
END_VAR
// ---------- Implementation ----------
fRounded := DINT_TO_LREAL(LREAL_TO_DINT(fValue * 100.0)) / 100.0;
```

`LREAL_TO_DINT` rounds, while `TRUNC` cuts off. This works up to about 21 million; use `LINT` for larger values.

</details>

### 22. Raw analog value to volts

An EL3062 terminal delivers 0 to 32767 for 0 to 10 V. Calculate the voltage.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_RawToVolt
VAR
    nRaw  : INT := 16384;           // in a real project: AT %I*
    fVolt : REAL;
END_VAR
// ---------- Implementation ----------
fVolt := INT_TO_REAL(nRaw) * 10.0 / 32767.0;
```

Convert first, then calculate. `nRaw * 10 / 32767` in integers would lose everything after the decimal point.

Other terminals can scale differently: an EL3072 as delivered gives 30518 at 10 V, so there you divide by 30518.0. See [Chapter 19](19-analog-filter-pid.md).

</details>

### 23. Electricity price by hour

Price per unit: 5.0 from 22 to 5 o'clock, 9.0 from 18 to 21, otherwise 7.0. Use `CASE` with ranges.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Tariff
VAR
    nHour  : UINT := 19;            // 0 to 23
    fPrice : REAL;
END_VAR
// ---------- Implementation ----------
CASE nHour OF
    22, 23, 0..5: fPrice := 5.0;    // night
    18..21:       fPrice := 9.0;    // peak
ELSE
    fPrice := 7.0;                  // normal
END_CASE
```

One branch can have single values and ranges, separated by commas.

</details>

### 24. The percentage trap

450 of 500 parts are good. Someone wrote `nHelp := nGood * 100;` with `nHelp` as INT, then `nPercent := nHelp / nTotal;` and got -41 %. Why, and how do you fix it?

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Percent
VAR
    nGood    : INT := 450;
    nTotal   : INT := 500;
    nHelp    : DINT;                // DINT, not INT
    nPercent : DINT;
END_VAR
// ---------- Implementation ----------
IF nTotal > 0 THEN
    nHelp    := INT_TO_DINT(nGood) * 100;
    nPercent := nHelp / nTotal;
ELSE
    nPercent := 0;
END_IF
```

450 x 100 = 45000, but an INT ends at 32767. Stored in an INT, 45000 becomes -20536. Use a type that is large enough for the **biggest intermediate result**.

</details>

## Level 3 (Easy to medium): Loops and arrays

`FOR`, `WHILE`, searching and sorting. Remember: the whole loop runs inside **one** PLC cycle.

### 25. Sum from 1 to N

Add all numbers from 1 to `nN` with a loop. Check the result with the formula N x (N + 1) / 2.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Sum
VAR
    nN      : DINT := 100;
    i       : DINT;
    nSum    : DINT;
    bCheck  : BOOL;
END_VAR
// ---------- Implementation ----------
nSum := 0;                          // important: variables keep their value
FOR i := 1 TO nN DO
    nSum := nSum + i;
END_FOR
bCheck := nSum = nN * (nN + 1) / 2;
```

Without `nSum := 0`, the sum would keep growing in every cycle.

</details>

### 26. Factorial

Calculate N! (5! = 120). Report an error if N is negative or the result does not fit.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_Factorial : ULINT
VAR_INPUT
    nN : INT;
END_VAR
VAR_OUTPUT
    bError : BOOL;
END_VAR
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
bError := nN < 0 OR nN > 20;        // 21! does not fit into 64 bits
IF bError THEN
    F_Factorial := 0;
    RETURN;
END_IF

F_Factorial := 1;
FOR i := 2 TO nN DO
    F_Factorial := F_Factorial * INT_TO_ULINT(i);
END_FOR
```

For N = 0 or 1 the loop does not run at all, and the result 1 is correct.

</details>

### 27. Multiplication table

Fill an array with the multiplication table of `nNumber`, from x1 to x10.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Table
VAR
    nNumber : INT := 7;
    aTable  : ARRAY[1..10] OF INT;
    i       : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO 10 DO
    aTable[i] := nNumber * i;
END_FOR
```

An array may start at 1. Here that makes the code easier to read.

</details>

### 28. Min, max and average of an array

Find the min, max and average of 10 LREAL values.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_ArrayStatistics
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
fSum := 0.0;
FOR i := 0 TO 9 DO
    fMin := MIN(fMin, aData[i]);
    fMax := MAX(fMax, aData[i]);
    fSum := fSum + aData[i];
END_FOR
fAvg := fSum / 10.0;
```

Start `fMin` with the first element, not with 0. Otherwise the minimum would be 0, which is not in the array.

</details>

### 29. Find a value in an array

Return the position of `nWanted` in an array, or -1 if it is not there. Stop as soon as it is found.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Search
VAR
    aIds    : ARRAY[0..7] OF DINT := [101, 205, 309, 412, 518, 623, 777, 850];
    nWanted : DINT := 518;
    nFound  : INT;
    i       : INT;
END_VAR
// ---------- Implementation ----------
nFound := -1;
FOR i := 0 TO 7 DO
    IF aIds[i] = nWanted THEN
        nFound := i;
        EXIT;
    END_IF
END_FOR
```

Set the "not found" value first. `EXIT` works like `break` in C.

</details>

### 30. Reverse an array

Reverse the order of an array in place, without a second array. Do it once when `bExecute` is TRUE.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_ReverseArray
VAR
    aData    : ARRAY[0..6] OF INT := [1, 2, 3, 4, 5, 6, 7];
    bExecute : BOOL;
    nHelp    : INT;
    i        : INT;
END_VAR
// ---------- Implementation ----------
IF bExecute THEN
    FOR i := 0 TO 2 DO              // only up to the middle
        nHelp        := aData[i];
        aData[i]     := aData[6 - i];
        aData[6 - i] := nHelp;
    END_FOR
    bExecute := FALSE;
END_IF
```

Go only to the middle. If you go through the whole array, everything is swapped twice and nothing changes.

</details>

### 31. Count values above a limit

Count how many of 8 temperatures are above the limit, and remember the position of the first one.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_CountHot
VAR
    aTemp  : ARRAY[1..8] OF REAL := [40.0, 85.5, 60.0, 91.0, 30.0, 80.0, 99.9, 20.0];
    fLimit : REAL := 80.0;
    nHot   : INT;
    nFirst : INT;                   // 0 = none
    i      : INT;
END_VAR
// ---------- Implementation ----------
nHot   := 0;
nFirst := 0;
FOR i := 1 TO 8 DO
    IF aTemp[i] > fLimit THEN
        nHot := nHot + 1;
        IF nFirst = 0 THEN
            nFirst := i;
        END_IF
    END_IF
END_FOR
```

Because the array starts at 1, the value 0 is free to mean "none".

</details>

### 32. Bubble sort

Sort an array from small to large. Stop early if it is already sorted.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_BubbleSort
VAR CONSTANT
    cLast : INT := 7;
END_VAR
VAR
    aData    : ARRAY[0..cLast] OF INT := [42, 7, 19, 3, 88, 25, 7, 1];
    bSwapped : BOOL;
    nHelp    : INT;
    i        : INT;
    nEnd     : INT;
END_VAR
// ---------- Implementation ----------
nEnd := cLast - 1;
REPEAT
    bSwapped := FALSE;
    FOR i := 0 TO nEnd DO
        IF aData[i] > aData[i + 1] THEN
            nHelp        := aData[i];
            aData[i]     := aData[i + 1];
            aData[i + 1] := nHelp;
            bSwapped     := TRUE;
        END_IF
    END_FOR
    nEnd := nEnd - 1;               // the largest value is already at the end
UNTIL NOT bSwapped
END_REPEAT
```

Fine for small arrays. For 1000 values it needs up to about 500,000 comparisons in one cycle, which can exceed the cycle time.

</details>

### 33. Second largest value

Find the largest and the second largest **different** value in one pass through the array.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_SecondLargest
VAR
    aData    : ARRAY[0..5] OF INT := [12, 45, 7, 45, 30, 22];
    nLargest : INT;
    nSecond  : INT;
    i        : INT;
END_VAR
// ---------- Implementation ----------
nLargest := -32768;                 // smallest INT
nSecond  := -32768;
FOR i := 0 TO 5 DO
    IF aData[i] > nLargest THEN
        nSecond  := nLargest;       // the old winner moves down
        nLargest := aData[i];
    ELSIF aData[i] > nSecond AND aData[i] <> nLargest THEN
        nSecond := aData[i];
    END_IF
END_FOR
```

If all values are equal, `nSecond` stays -32768, which means "there is none".

</details>

### 34. Track parts with a shift register

A conveyor has 6 positions. At position 0 a camera decides good or bad. On every step pulse all parts move one position. At position 5 bad parts are blown out.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_ShiftRegister
VAR
    bStep     : BOOL;               // one pulse per conveyor step
    bBadPart  : BOOL;               // camera at position 0
    aBad      : ARRAY[0..5] OF BOOL;
    bBlowOut  : BOOL;
    fbStep    : R_TRIG;
    i         : INT;
END_VAR
// ---------- Implementation ----------
fbStep(CLK := bStep);
IF fbStep.Q THEN
    FOR i := 5 TO 1 BY -1 DO        // from the end, or values are overwritten
        aBad[i] := aBad[i - 1];
    END_FOR
    aBad[0] := bBadPart;
END_IF
bBlowOut := aBad[5];
```

Move from the end to the start. If you begin at the front, the first value is copied into all positions.

</details>

### 35. Count the ones in a DWORD

A DWORD holds 32 alarm bits. Count how many alarms are active.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_CountBits : INT
VAR_INPUT
    dwValue : DWORD;
END_VAR
VAR
    dwRest : DWORD;
END_VAR
// ---------- Implementation ----------
dwRest := dwValue;
WHILE dwRest <> 0 DO
    IF dwRest.0 THEN
        F_CountBits := F_CountBits + 1;
    END_IF
    dwRest := SHR(dwRest, 1);
END_WHILE
```

The loop always ends: after at most 32 shifts only zeros are left. Function results start at 0 in every call.

</details>

### 36. Prime number

Check whether a number is prime.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_IsPrime : BOOL
VAR_INPUT
    nNumber : UDINT;
END_VAR
VAR
    nTest : UDINT;
END_VAR
// ---------- Implementation ----------
IF nNumber < 2 THEN
    F_IsPrime := FALSE;
    RETURN;
END_IF

F_IsPrime := TRUE;
nTest := 2;
WHILE nTest <= nNumber / nTest DO   // up to the square root
    IF nNumber MOD nTest = 0 THEN
        F_IsPrime := FALSE;
        EXIT;
    END_IF
    nTest := nTest + 1;
END_WHILE
```

`nTest <= nNumber / nTest` means the same as `nTest * nTest <= nNumber`, but it cannot overflow.

</details>

### 37. Row totals of a table

A 2D array holds the production of 3 machines (rows) over 7 days (columns). Calculate the total for each machine and find the best machine.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Production
VAR
    aParts : ARRAY[1..3, 1..7] OF DINT := [
        10, 12, 11, 13, 12, 5, 0,
        20, 18, 22, 21, 19, 8, 0,
        15, 15, 14, 16, 15, 9, 3];
    aTotal   : ARRAY[1..3] OF DINT;
    nBest    : INT;
    nMachine : INT;
    nDay     : INT;
END_VAR
// ---------- Implementation ----------
nBest := 1;
FOR nMachine := 1 TO 3 DO
    aTotal[nMachine] := 0;
    FOR nDay := 1 TO 7 DO
        aTotal[nMachine] := aTotal[nMachine] + aParts[nMachine, nDay];
    END_FOR
    IF aTotal[nMachine] > aTotal[nBest] THEN
        nBest := nMachine;
    END_IF
END_FOR
```

Names like `nMachine` and `nDay` are clearer than `i` and `j` in nested loops.

</details>

### 38. Greatest common divisor

Find the largest number that divides both values, using Euclid's method.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_Gcd : UDINT
VAR_INPUT
    nA : UDINT;
    nB : UDINT;
END_VAR
VAR
    nX    : UDINT;
    nY    : UDINT;
    nRest : UDINT;
END_VAR
// ---------- Implementation ----------
nX := nA;
nY := nB;
WHILE nY <> 0 DO
    nRest := nX MOD nY;
    nX    := nY;
    nY    := nRest;
END_WHILE
F_Gcd := nX;
```

Useful for gear ratios: 48:36 has GCD 12, so the ratio is 4:3.

</details>

## Level 4 (Medium): Strings

The standard string functions work with up to 255 characters. Positions start at **1**.

### 39. Build a message

Build the text `Motor 3: 1450 rpm` from a motor number and a speed.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Message
VAR
    nMotor : INT := 3;
    nSpeed : INT := 1450;
    sText  : STRING(80);
END_VAR
// ---------- Implementation ----------
sText := CONCAT('Motor ', INT_TO_STRING(nMotor));
sText := CONCAT(sText, ': ');
sText := CONCAT(sText, INT_TO_STRING(nSpeed));
sText := CONCAT(sText, ' rpm');
```

`CONCAT` takes only two strings, so build the text step by step. For many values, `FB_FormatString` is nicer.

</details>

### 40. Check a product code

A valid code starts with `CM-` and has exactly 8 characters, for example `CM-04711`.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_IsValidCode : BOOL
VAR_INPUT
    sCode : STRING(80);
END_VAR
// ---------- Implementation ----------
F_IsValidCode := LEN(sCode) = 8 AND LEFT(sCode, 3) = 'CM-';
```

Strings are compared with `=`, without `strcmp`. Capital and small letters are different.

</details>

### 41. Split key and value

Split a line such as `speed=1200` into the key `speed` and the value `1200`.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_SplitKeyValue : BOOL
VAR_INPUT
    sLine : STRING(80);
END_VAR
VAR_OUTPUT
    sKey   : STRING(80);
    sValue : STRING(80);
END_VAR
VAR
    nPos : INT;
END_VAR
// ---------- Implementation ----------
nPos := FIND(sLine, '=');
IF nPos > 1 THEN                    // found, and the key is not empty
    sKey   := LEFT(sLine, nPos - 1);
    sValue := RIGHT(sLine, LEN(sLine) - nPos);
    F_SplitKeyValue := TRUE;
END_IF
```

`FIND` returns 0 if the text is not there. The function returns FALSE in that case, and the caller must check it.

</details>

### 42. Reverse a text

Turn `TwinCAT` into `TACniwT`.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_ReverseText : STRING(80)
VAR_INPUT
    sText : STRING(80);
END_VAR
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
F_ReverseText := '';
FOR i := LEN(sText) TO 1 BY -1 DO
    F_ReverseText := CONCAT(F_ReverseText, MID(sText, 1, i));
END_FOR
```

`MID(text, length, position)`: the length comes **before** the position.

</details>

### 43. Count a character

Count how often a character appears in a text.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_CountChar : INT
VAR_INPUT
    sText : STRING(80);
    sChar : STRING(1);
END_VAR
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO LEN(sText) DO
    IF MID(sText, 1, i) = sChar THEN
        F_CountChar := F_CountChar + 1;
    END_IF
END_FOR
```

Counting the `;` characters tells you how many fields a line of data has.

</details>

### 44. Number with leading zeros

Turn 7 into `0007` and 123 into `0123` for a serial number.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_PadZero : STRING(20)
VAR_INPUT
    nNumber : UDINT;
    nLength : INT;                  // for example 4, at most 20
END_VAR
// ---------- Implementation ----------
F_PadZero := UDINT_TO_STRING(nNumber);
WHILE LEN(F_PadZero) < MIN(nLength, 20) DO
    F_PadZero := CONCAT('0', F_PadZero);
END_WHILE
```

Without `MIN(nLength, 20)`, a length above 20 would give an **endless loop**, because the string can never get that long.

</details>

### 45. Read a position telegram

A scanner sends `X12.5;Y7.25`. Read both numbers.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_ReadXY : BOOL
VAR_INPUT
    sTelegram : STRING(80);
END_VAR
VAR_OUTPUT
    fX : LREAL;
    fY : LREAL;
END_VAR
VAR
    nPos   : INT;
    sLeft  : STRING(80);
    sRight : STRING(80);
END_VAR
// ---------- Implementation ----------
nPos := FIND(sTelegram, ';');
IF nPos = 0 THEN
    RETURN;                         // result stays FALSE
END_IF

sLeft  := LEFT(sTelegram, nPos - 1);                    // 'X12.5'
sRight := RIGHT(sTelegram, LEN(sTelegram) - nPos);      // 'Y7.25'

IF LEFT(sLeft, 1) = 'X' AND LEFT(sRight, 1) = 'Y' THEN
    fX := STRING_TO_LREAL(RIGHT(sLeft, LEN(sLeft) - 1));
    fY := STRING_TO_LREAL(RIGHT(sRight, LEN(sRight) - 1));
    F_ReadXY := TRUE;
END_IF
```

Check the letters before you trust the numbers. A damaged telegram must never move an axis.

</details>

### 46. Palindrome

Check whether a text reads the same from both sides, such as `LEVEL`.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_IsPalindrome : BOOL
VAR_INPUT
    sText : STRING(80);
END_VAR
VAR
    nLeft  : INT;
    nRight : INT;
END_VAR
// ---------- Implementation ----------
F_IsPalindrome := TRUE;
nLeft  := 1;
nRight := LEN(sText);
WHILE nLeft < nRight DO
    IF MID(sText, 1, nLeft) <> MID(sText, 1, nRight) THEN
        F_IsPalindrome := FALSE;
        EXIT;
    END_IF
    nLeft  := nLeft + 1;
    nRight := nRight - 1;
END_WHILE
```

Two positions walk towards each other. The same idea works for arrays.

</details>

## Level 5 (Medium): Edges, timers and counters

The task runs every 10 ms in these examples. `R_TRIG`, `TON`, `TOF`, `CTU` and `CTUD` come from `Tc2_Standard`.

### 47. Toggle button

Press a button and the light turns ON; press it again and it turns OFF.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Toggle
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

Without the edge, the light would flicker in every cycle while the button is held.

</details>

### 48. Blinking lamp

While `bEnable` is TRUE, a lamp blinks: 500 ms ON, 500 ms OFF. Use one timer.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Blink
VAR
    fbTimer : TON;
    bEnable : BOOL;
    bLamp   : BOOL;
END_VAR
// ---------- Implementation ----------
fbTimer(IN := bEnable AND NOT fbTimer.Q, PT := T#500MS);
IF NOT bEnable THEN
    bLamp := FALSE;
ELSIF fbTimer.Q THEN
    bLamp := NOT bLamp;
END_IF
```

`NOT fbTimer.Q` makes the timer restart itself: when it is done, `IN` is FALSE for one cycle.

</details>

### 49. Debounce a switch

A mechanical switch bounces. Accept a new state only after it has been stable for 50 ms, in both directions.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_Debounce
VAR_INPUT
    bRaw  : BOOL;
    tTime : TIME := T#50MS;
END_VAR
VAR_OUTPUT
    bClean : BOOL;
END_VAR
VAR
    fbTimer : TON;
END_VAR
// ---------- Implementation ----------
fbTimer(IN := bRaw <> bClean, PT := tTime);
IF fbTimer.Q THEN
    bClean := bRaw;
END_IF
```

The timer runs only while the input differs from the output. Every bounce back resets it.

</details>

### 50. Fan keeps running after the heater

The fan starts together with the heater and keeps running for 30 s after the heater is switched off.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_FanRunOn
VAR
    bHeater  : BOOL;
    bFan     : BOOL;
    fbRunOn  : TOF;
END_VAR
// ---------- Implementation ----------
fbRunOn(IN := bHeater, PT := T#30S);
bFan := fbRunOn.Q;
```

`TOF` switches ON at once and OFF with a delay. `TON` is the other way round.

</details>

### 51. Staircase light

Pressing any of two buttons switches the light on for 3 minutes. Pressing again starts the 3 minutes from the beginning.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_StairLight
VAR
    bButtonUp   : BOOL;
    bButtonDown : BOOL;
    bLight      : BOOL;
    fbLight     : TOF;
END_VAR
// ---------- Implementation ----------
fbLight(IN := bButtonUp OR bButtonDown, PT := T#3M);
bLight := fbLight.Q;
```

`TP` would not work here: a running `TP` ignores a new press.

</details>

### 52. Do something every second

Count up once per second while the machine is running.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_EverySecond
VAR
    bRunning : BOOL;
    fbTick   : TON;
    nSeconds : UDINT;
END_VAR
// ---------- Implementation ----------
fbTick(IN := bRunning AND NOT fbTick.Q, PT := T#1S);
IF fbTick.Q THEN
    nSeconds := nSeconds + 1;
END_IF
```

Restarting the timer costs two extra cycles, so with a 10 ms task it is about 2 % slow. For exact time, use the system clock.

</details>

### 53. Ten parts per box

A sensor counts parts. After 10 parts, signal "box full". The operator changes the box and presses the button, which resets the counter. Also count the full boxes.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_BoxCounter
VAR
    bSensor  : BOOL;
    bNewBox  : BOOL;
    fbParts  : CTU;
    fbFull   : R_TRIG;
    bBoxFull : BOOL;
    nBoxes   : UDINT;
END_VAR
// ---------- Implementation ----------
fbParts(CU := bSensor, RESET := bNewBox, PV := 10);
bBoxFull := fbParts.Q;

fbFull(CLK := bBoxFull);
IF fbFull.Q THEN
    nBoxes := nBoxes + 1;
END_IF
```

`CTU` has the edge detection for `bSensor` built in. For `nBoxes` we need our own edge.

</details>

### 54. Parking garage

A garage has 50 spaces, one entry sensor and one exit sensor. Show the free spaces and switch the sign to "full".

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Parking
VAR CONSTANT
    cSpaces : WORD := 50;
END_VAR
VAR
    bEntry   : BOOL;
    bExit    : BOOL;
    bReset   : BOOL;
    fbCars   : CTUD;
    nFree    : WORD;
    bFull    : BOOL;
END_VAR
// ---------- Implementation ----------
fbCars(CU := bEntry, CD := bExit, RESET := bReset, LOAD := FALSE, PV := cSpaces);
bFull := fbCars.QU;

IF fbCars.CV < cSpaces THEN
    nFree := cSpaces - fbCars.CV;
ELSE
    nFree := 0;
END_IF
```

The check is needed because a WORD cannot be negative. If the counter went to 51, `50 - 51` would become 65535.

</details>

### 55. Short press or long press

One button, two functions: released within 1 s = short press, held for 1 s or more = long press. Give a one-cycle pulse for each.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_PressType
VAR_INPUT
    bButton : BOOL;
END_VAR
VAR_OUTPUT
    bShort : BOOL;
    bLong  : BOOL;
END_VAR
VAR
    fbHold     : TON;
    fbLongEdge : R_TRIG;
    fbRelease  : F_TRIG;
    bWasLong   : BOOL;
END_VAR
// ---------- Implementation ----------
fbHold(IN := bButton, PT := T#1S);
fbLongEdge(CLK := fbHold.Q);
fbRelease(CLK := bButton);

bLong  := fbLongEdge.Q;
bShort := fbRelease.Q AND NOT bWasLong;

IF bLong THEN
    bWasLong := TRUE;
ELSIF NOT bButton THEN
    bWasLong := FALSE;              // ready for the next press
END_IF
```

The short press can only be decided at **release**. `bWasLong` prevents a long press from also counting as a short one.

</details>

### 56. Double click

Give a pulse when a button is pressed twice within 400 ms.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_DoubleClick
VAR_INPUT
    bButton : BOOL;
END_VAR
VAR_OUTPUT
    bDouble : BOOL;
END_VAR
VAR
    fbPress  : R_TRIG;
    fbWindow : TON;
    bWaiting : BOOL;                // first click received
END_VAR
// ---------- Implementation ----------
fbPress(CLK := bButton);
fbWindow(IN := bWaiting, PT := T#400MS);
bDouble := FALSE;

IF fbWindow.Q THEN
    bWaiting := FALSE;              // too late for the second click
END_IF

IF fbPress.Q THEN
    IF bWaiting THEN
        bDouble  := TRUE;
        bWaiting := FALSE;
    ELSE
        bWaiting := TRUE;
    END_IF
END_IF
```

`bDouble := FALSE;` at the top and TRUE in only one place gives a clean pulse of one cycle.

</details>

### 57. Operating hours

Count how many hours a motor has run in total, also across restarts of the PLC. Show a service message after 2000 h.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_OperatingHours
VAR
    bMotor   : BOOL;
    fbMinute : TON;
    bService : BOOL;
    fHours   : LREAL;
END_VAR
VAR PERSISTENT
    nMinutes : UDINT;               // survives a restart
END_VAR
// ---------- Implementation ----------
fbMinute(IN := bMotor AND NOT fbMinute.Q, PT := T#1M);
IF fbMinute.Q THEN
    nMinutes := nMinutes + 1;
END_IF

fHours   := UDINT_TO_LREAL(nMinutes) / 60.0;
bService := nMinutes >= 2000 * 60;
```

Runs shorter than a minute are lost, because the timer resets when the motor stops. For many short runs, count in seconds.

</details>

### 58. Is the encoder alive?

While the motor runs, the encoder pulse must change at least every 2 s. If not, report a fault that stays until reset.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_PulseWatchdog
VAR_INPUT
    bMotor : BOOL;
    bPulse : BOOL;
    bReset : BOOL;
END_VAR
VAR_OUTPUT
    bFault : BOOL;
END_VAR
VAR
    bOldPulse : BOOL;
    fbTimeout : TON;
END_VAR
// ---------- Implementation ----------
fbTimeout(IN := bMotor AND (bPulse = bOldPulse), PT := T#2S);
bOldPulse := bPulse;

IF fbTimeout.Q THEN
    bFault := TRUE;
ELSIF bReset THEN
    bFault := FALSE;
END_IF
```

Every change makes `IN` FALSE for one cycle, and the timer starts again. This finds broken wires and torn belts.

</details>

### 59. Heater power with slow PWM

A heater can only be ON or OFF. Produce 0 to 100 % power by switching it within a 10 s window: 30 % means 3 s ON and 7 s OFF.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_SlowPwm
VAR_INPUT
    fPercent : LREAL;               // 0 to 100
    tWindow  : TIME := T#10S;
END_VAR
VAR_OUTPUT
    bOut : BOOL;
END_VAR
VAR
    fbWindow : TON;
    tOn      : TIME;
END_VAR
// ---------- Implementation ----------
fbWindow(IN := NOT fbWindow.Q, PT := tWindow);
tOn  := LREAL_TO_TIME(TIME_TO_LREAL(tWindow) * LIMIT(0.0, fPercent, 100.0) / 100.0);
bOut := fbWindow.ET < tOn;
```

`ET` is a sawtooth from 0 to 10 s, and we compare it with the ON time. This is how a PID controls a solid state relay.

</details>

### 60. Parts per minute

Show the current production rate from the time between two parts. If no part comes for one minute, show 0.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_PartRate
VAR
    bSensor  : BOOL;
    fbPart   : R_TRIG;
    fbWatch  : TON;                 // used as a stopwatch
    fRate    : LREAL;               // parts per minute
    bRunning : BOOL;                // a first part has been seen
END_VAR
// ---------- Implementation ----------
fbPart(CLK := bSensor);

IF fbPart.Q THEN
    IF bRunning AND fbWatch.ET > T#0S THEN
        fRate := 60000.0 / TIME_TO_LREAL(fbWatch.ET);
    END_IF
    bRunning := TRUE;
END_IF

fbWatch(IN := bRunning AND NOT fbPart.Q, PT := T#1M);
IF fbWatch.Q THEN
    fRate    := 0.0;
    bRunning := FALSE;
END_IF
```

Read `ET` **before** the timer is reset by the new part. `TIME_TO_LREAL` gives milliseconds.

</details>

## Level 6 (Medium): Functions, function blocks and structures

Write code once and use it many times.

### 61. Scale any signal

Write a function that converts a value from one range to another, for example 0 to 32767 into -50 to 150 degrees.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_ScaleRange : LREAL
VAR_INPUT
    fIn     : LREAL;
    fInMin  : LREAL;
    fInMax  : LREAL;
    fOutMin : LREAL;
    fOutMax : LREAL;
END_VAR
// ---------- Implementation ----------
IF fInMax = fInMin THEN
    F_ScaleRange := fOutMin;        // wrong parameters, avoid a division by zero
ELSE
    F_ScaleRange := (fIn - fInMin) / (fInMax - fInMin) * (fOutMax - fOutMin) + fOutMin;
END_IF
```

Step by step: make it 0 to 1, stretch it to the new width, then shift it.

</details>

### 62. Is the value in tolerance?

Return TRUE if a measured value is within a tolerance around the target.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_InTolerance : BOOL
VAR_INPUT
    fValue     : LREAL;
    fTarget    : LREAL;
    fTolerance : LREAL;
END_VAR
// ---------- Implementation ----------
F_InTolerance := ABS(fValue - fTarget) <= fTolerance;
```

Always compare REAL values this way. `fValue = fTarget` is almost never TRUE for measured values.

</details>

### 63. Checksum of a telegram

Calculate the XOR checksum of the first `nLength` bytes of a buffer. Do not copy the buffer.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_XorChecksum : BYTE
VAR_INPUT
    nLength : INT;
END_VAR
VAR_IN_OUT
    aBuffer : ARRAY[0..63] OF BYTE;
END_VAR
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 0 TO MIN(nLength, 64) - 1 DO
    F_XorChecksum := F_XorChecksum XOR aBuffer[i];
END_FOR
```

`VAR_IN_OUT` passes a reference, so 64 bytes are not copied on every call. `MIN` protects the array limits.

</details>

### 64. A function with several results

One function returns TRUE if everything is fine, and also gives minimum, maximum and average of an array.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_Statistics : BOOL
VAR_INPUT
    nCount : INT;                   // how many values are valid
END_VAR
VAR_IN_OUT
    aData : ARRAY[0..99] OF LREAL;
END_VAR
VAR_OUTPUT
    fMin : LREAL;
    fMax : LREAL;
    fAvg : LREAL;
END_VAR
VAR
    i    : INT;
    fSum : LREAL;
END_VAR
// ---------- Implementation ----------
IF nCount < 1 OR nCount > 100 THEN
    RETURN;                         // result is FALSE
END_IF

fMin := aData[0];
fMax := aData[0];
FOR i := 0 TO nCount - 1 DO
    fMin := MIN(fMin, aData[i]);
    fMax := MAX(fMax, aData[i]);
    fSum := fSum + aData[i];
END_FOR
fAvg         := fSum / INT_TO_LREAL(nCount);
F_Statistics := TRUE;
```

```iecst
PROGRAM P_StatisticsDemo
VAR
    aTemp : ARRAY[0..99] OF LREAL := [20.0, 22.0, 27.0];
    bOk   : BOOL;
    fLow  : LREAL;
    fHigh : LREAL;
    fMean : LREAL;
END_VAR
// ---------- Implementation ----------
bOk := F_Statistics(
    nCount := 3,
    aData  := aTemp,
    fMin   => fLow,
    fMax   => fHigh,
    fAvg   => fMean);
```

Inputs use `:=` and outputs use `=>`. In a function, `fSum` starts at 0 on every call; in an FB it would not.

</details>

### 65. Motor with feedback

Build a motor FB. After switching on, the contactor feedback must arrive within 1 s, otherwise report a fault and switch off. The fault stays until reset.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_MotorFeedback
VAR_INPUT
    bOn       : BOOL;
    bFeedback : BOOL;
    bReset    : BOOL;
END_VAR
VAR_OUTPUT
    bContactor : BOOL;
    bRunning   : BOOL;
    bFault     : BOOL;
END_VAR
VAR
    fbTimeout : TON;
END_VAR
// ---------- Implementation ----------
IF bReset AND NOT bOn THEN
    bFault := FALSE;
END_IF

bContactor := bOn AND NOT bFault;

fbTimeout(IN := bContactor <> bFeedback, PT := T#1S);
IF fbTimeout.Q THEN
    bFault     := TRUE;
    bContactor := FALSE;
END_IF

bRunning := bContactor AND bFeedback;
```

`bContactor <> bFeedback` also finds a welded contactor, which stays ON after switching off. Reset only works while the command is off, so the motor cannot start by surprise.

</details>

### 66. Alarm with acknowledge

An alarm lamp blinks while the alarm is new, is steady after acknowledging, and goes out only when it is acknowledged **and** the cause is gone.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_Alarm
VAR_INPUT
    bCause : BOOL;
    bAck   : BOOL;
    bBlink : BOOL;                  // common blink signal
END_VAR
VAR_OUTPUT
    bLamp   : BOOL;
    bActive : BOOL;
END_VAR
VAR
    fbNew  : R_TRIG;
    bAcked : BOOL;
END_VAR
// ---------- Implementation ----------
fbNew(CLK := bCause);
IF fbNew.Q THEN
    bActive := TRUE;
    bAcked  := FALSE;
END_IF

IF bAck AND bActive THEN
    bAcked := TRUE;
END_IF

IF bAcked AND NOT bCause THEN
    bActive := FALSE;
END_IF

bLamp := bActive AND (bAcked OR bBlink);
```

Because of the memory, even a fault of 10 ms is still visible when the operator comes back.

</details>

### 67. Recipes in a structure

Store three recipes with name, temperature and mixing time. Load the selected one, but never while the machine is running.

<details>
<summary>Solution</summary>

```iecst
TYPE ST_Recipe :
STRUCT
    sName : STRING(20);
    fTemp : REAL;
    tMix  : TIME;
END_STRUCT
END_TYPE
```

```iecst
PROGRAM P_Recipes
VAR
    aRecipe : ARRAY[1..3] OF ST_Recipe := [
        (sName := 'White',  fTemp := 60.0, tMix := T#30S),
        (sName := 'Blue',   fTemp := 75.0, tMix := T#45S),
        (sName := 'Yellow', fTemp := 68.0, tMix := T#1M20S)];
    stActive : ST_Recipe;
    nSelect  : INT := 1;
    bLoad    : BOOL;
    bRunning : BOOL;
    bInvalid : BOOL;
END_VAR
// ---------- Implementation ----------
bInvalid := nSelect < 1 OR nSelect > 3;
IF bLoad AND NOT bRunning AND NOT bInvalid THEN
    stActive := aRecipe[nSelect];   // copies the whole structure
END_IF
```

One assignment copies all fields. Because it is a copy, editing the recipe list does not disturb the running batch.

</details>

### 68. Thermostat with hysteresis

Switch the heating ON below 19 degrees and OFF above 21 degrees. Between them, nothing changes.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_Thermostat
VAR_INPUT
    fTemp       : LREAL;
    fSetpoint   : LREAL := 20.0;
    fHysteresis : LREAL := 1.0;
END_VAR
VAR_OUTPUT
    bHeating : BOOL;
END_VAR
// ---------- Implementation ----------
IF fTemp < fSetpoint - fHysteresis THEN
    bHeating := TRUE;
ELSIF fTemp > fSetpoint + fHysteresis THEN
    bHeating := FALSE;
END_IF
```

There is no `ELSE` on purpose. In the middle range the output simply keeps its last value.

</details>

### 69. Five pumps, one loop

Control five equal pumps with an array of function blocks. Count how many are running and report a common fault.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_Pump
VAR_INPUT
    bOn       : BOOL;
    bOverload : BOOL;
END_VAR
VAR_OUTPUT
    bRun   : BOOL;
    bFault : BOOL;
END_VAR
// ---------- Implementation ----------
bFault := bOverload;
bRun   := bOn AND NOT bFault;
```

```iecst
PROGRAM P_FivePumps
VAR CONSTANT
    cPumps : INT := 5;
END_VAR
VAR
    aPump     : ARRAY[1..cPumps] OF FB_Pump;
    aOn       : ARRAY[1..cPumps] OF BOOL;
    aOverload : ARRAY[1..cPumps] OF BOOL;
    nRunning  : INT;
    bAnyFault : BOOL;
    i         : INT;
END_VAR
// ---------- Implementation ----------
nRunning  := 0;
bAnyFault := FALSE;
FOR i := 1 TO cPumps DO
    aPump[i](bOn := aOn[i], bOverload := aOverload[i]);
    IF aPump[i].bRun THEN
        nRunning := nRunning + 1;
    END_IF
    bAnyFault := bAnyFault OR aPump[i].bFault;
END_FOR
```

For 20 pumps you only change `cPumps`. That is the biggest advantage of FBs.

</details>

### 70. Mode selector with an enum

One button switches through the modes Off, Manual, Automatic, Service and back to Off. Not while the machine is moving.

<details>
<summary>Solution</summary>

```iecst
{attribute 'qualified_only'}
{attribute 'strict'}
TYPE E_Mode :
(
    Off       := 0,
    Manual    := 1,
    Automatic := 2,
    Service   := 3
) UINT;
END_TYPE
```

```iecst
PROGRAM P_ModeSelector
VAR
    eMode   : E_Mode := E_Mode.Off;
    bButton : BOOL;
    bMoving : BOOL;
    fbPress : R_TRIG;
END_VAR
// ---------- Implementation ----------
fbPress(CLK := bButton);
IF fbPress.Q AND NOT bMoving THEN
    CASE eMode OF
        E_Mode.Off:       eMode := E_Mode.Manual;
        E_Mode.Manual:    eMode := E_Mode.Automatic;
        E_Mode.Automatic: eMode := E_Mode.Service;
    ELSE
        eMode := E_Mode.Off;
    END_CASE
END_IF
```

`strict` forbids `eMode := eMode + 1`, so you cannot reach a value that does not exist.

</details>

## Level 7 (Medium to hard): State machines and real machines

Draw the states on paper first. The pattern with `bEntry` and one shared timer is explained in [Chapter 18](18-state-machine.md).

### 71. Traffic light with a pedestrian button

Cars have green until a pedestrian presses the button (at least 10 s). Then yellow 3 s, red with walk 8 s, red for clearing 3 s, and back to green.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_PedestrianLight
VAR
    bButton  : BOOL;
    bRequest : BOOL;
    nStep    : UINT;
    nOld     : UINT;
    bEntry   : BOOL;
    fbStep   : TON;
    tStep    : TIME := T#10S;
    bGreen   : BOOL;
    bYellow  : BOOL;
    bRed     : BOOL;
    bWalk    : BOOL;
END_VAR
// ---------- Implementation ----------
bEntry := nStep <> nOld;
nOld   := nStep;
fbStep(IN := NOT bEntry, PT := tStep);

IF bButton THEN
    bRequest := TRUE;               // remember the press
END_IF

CASE nStep OF
    0:  // cars green, at least 10 s
        tStep := T#10S;
        IF fbStep.Q AND bRequest THEN
            nStep := 10;
        END_IF
    10: // yellow
        tStep := T#3S;
        IF fbStep.Q THEN
            nStep := 20;
        END_IF
    20: // red, pedestrians walk
        tStep    := T#8S;
        bRequest := FALSE;
        IF fbStep.Q THEN
            nStep := 30;
        END_IF
    30: // everybody red, clear the road
        tStep := T#3S;
        IF fbStep.Q THEN
            nStep := 0;
        END_IF
ELSE
    nStep := 30;                    // safe state
END_CASE

bGreen  := nStep = 0;
bYellow := nStep = 10;
bRed    := nStep >= 20;
bWalk   := nStep = 20;
```

The request is stored, so a short press is not lost. In an unknown state, all lights go red.

</details>

### 72. Tank level control

The pump turns ON at 20 % and OFF at 80 %. Simulate the tank too.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_TankLevel
VAR
    fLevel : LREAL := 50.0;         // percent
    bPump  : BOOL;
END_VAR
// ---------- Implementation ----------
IF fLevel <= 20.0 THEN
    bPump := TRUE;
ELSIF fLevel >= 80.0 THEN
    bPump := FALSE;
END_IF

// Simulation: the pump fills the tank, the outlet drains it
IF bPump THEN
    fLevel := fLevel + 0.10;
END_IF
fLevel := LIMIT(0.0, fLevel - 0.04, 100.0);
```

Simulating the machine inside the PLC lets you test the logic at your desk, without hardware.

</details>

### 73. Star-delta starter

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

### 74. Garage door with one button

One button: press = open, press = stop, press = close, press = stop. Limit switches end the movement. If the light barrier is interrupted while closing, open again.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_GarageDoor
VAR
    bButton   : BOOL;
    bIsOpen   : BOOL;               // upper limit switch
    bIsClosed : BOOL;               // lower limit switch
    bBeamOk   : BOOL := TRUE;       // FALSE = somebody is in the way
    fbPress   : R_TRIG;
    nStep     : UINT;               // 0 = stopped, 10 = opening, 20 = closing
    bLastUp   : BOOL;               // direction of the last movement
    bUp       : BOOL;
    bDown     : BOOL;
END_VAR
// ---------- Implementation ----------
fbPress(CLK := bButton);

CASE nStep OF
    0:  // stopped
        IF fbPress.Q THEN
            IF bIsClosed OR (NOT bIsOpen AND NOT bLastUp) THEN
                nStep := 10;
            ELSIF bBeamOk THEN
                nStep := 20;
            END_IF
        END_IF
    10: // opening
        bLastUp := TRUE;
        IF bIsOpen OR fbPress.Q THEN
            nStep := 0;
        END_IF
    20: // closing
        bLastUp := FALSE;
        IF NOT bBeamOk THEN
            nStep := 10;            // open again at once
        ELSIF bIsClosed OR fbPress.Q THEN
            nStep := 0;
        END_IF
ELSE
    nStep := 0;
END_CASE

bUp   := nStep = 10;
bDown := nStep = 20;
```

`bLastUp` remembers the direction, so after a stop halfway the door moves the other way.

</details>

### 75. Bottle filling station

The conveyor brings a bottle to the sensor and stops. Wait 500 ms, fill for 3 s, wait 500 ms for the last drops, then move on. Count the bottles.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_BottleFilling
VAR
    bRun      : BOOL;
    bBottle   : BOOL;               // bottle under the nozzle
    bConveyor : BOOL;
    bValve    : BOOL;
    nBottles  : UDINT;
    nStep     : UINT;
    nOld      : UINT;
    bEntry    : BOOL;
    fbStep    : TON;
    tStep     : TIME;
END_VAR
// ---------- Implementation ----------
bEntry := nStep <> nOld;
nOld   := nStep;
fbStep(IN := NOT bEntry, PT := tStep);

CASE nStep OF
    0:  // transport until a bottle arrives
        IF bRun AND bBottle THEN
            nStep := 10;
        END_IF
    10: // settle
        tStep := T#500MS;
        IF fbStep.Q THEN
            nStep := 20;
        END_IF
    20: // fill
        tStep := T#3S;
        IF NOT bBottle THEN
            nStep := 0;             // bottle was taken away: close the valve
        ELSIF fbStep.Q THEN
            nStep := 30;
        END_IF
    30: // last drops
        tStep := T#500MS;
        IF fbStep.Q THEN
            nBottles := nBottles + 1;
            nStep    := 40;
        END_IF
    40: // move the full bottle out
        IF NOT bBottle THEN
            nStep := 0;
        END_IF
ELSE
    nStep := 0;
END_CASE

bConveyor := bRun AND (nStep = 0 OR nStep = 40) AND NOT (nStep = 0 AND bBottle);
bValve    := nStep = 20;
```

Step 40 is needed. Without it, the same bottle would be filled again and again.

</details>

### 76. Pneumatic cylinder with timeout

Write an FB for a cylinder with one valve and two end sensors. If an end position is not reached within 2 s, or if both sensors are ON, report an error number.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_Cylinder
VAR_INPUT
    bExtend     : BOOL;             // TRUE = out, FALSE = in
    bSensorOut  : BOOL;
    bSensorIn   : BOOL;
    bReset      : BOOL;
    tTimeout    : TIME := T#2S;
END_VAR
VAR_OUTPUT
    bValve    : BOOL;
    bIsOut    : BOOL;
    bIsIn     : BOOL;
    nErrorId  : UINT;               // 0 = OK, 1 = not out, 2 = not in, 3 = sensors
END_VAR
VAR
    fbTimeout : TON;
    bInPlace  : BOOL;
END_VAR
// ---------- Implementation ----------
bIsOut := bSensorOut AND NOT bSensorIn;
bIsIn  := bSensorIn AND NOT bSensorOut;
bValve := bExtend;

bInPlace := SEL(bExtend, bIsIn, bIsOut);
fbTimeout(IN := NOT bInPlace, PT := tTimeout);

IF bReset THEN
    nErrorId := 0;
END_IF

IF nErrorId = 0 THEN                // keep the first error
    IF bSensorOut AND bSensorIn THEN
        nErrorId := 3;
    ELSIF fbTimeout.Q THEN
        nErrorId := SEL(bExtend, 2, 1);
    END_IF
END_IF
```

A number is better than one "error" bit: the operator knows at once which sensor to look at.

</details>

### 77. Conveyor cascade

Three conveyors carry sand: 1 feeds 2, 2 feeds 3. Start from the end (3, then 2, then 1) with 2 s between them, and stop from the front (1, 2, 3), so that no sand piles up.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_ConveyorCascade
VAR
    bRun      : BOOL;
    bMotor1   : BOOL;
    bMotor2   : BOOL;
    bMotor3   : BOOL;
    fbOn2     : TON;
    fbOn1     : TON;
    fbOff2    : TOF;
    fbOff3    : TOF;
END_VAR
// ---------- Implementation ----------
fbOn2(IN := bRun, PT := T#2S);
fbOn1(IN := bRun, PT := T#4S);

fbOff2(IN := fbOn2.Q, PT := T#2S);
fbOff3(IN := bRun, PT := T#4S);

bMotor1 := fbOn1.Q;                 // last to start, first to stop
bMotor2 := fbOff2.Q;
bMotor3 := fbOff3.Q;                // first to start, last to stop
```

`TON` delays starting and `TOF` delays stopping. In a real plant, also stop conveyors 1 and 2 at once if 3 has a fault.

</details>

### 78. Vending machine

A drink costs 25 rupees. Coins of 5, 10 and 20 are accepted. Release the drink when enough money is in, and show the change. Cancel returns the money.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_VendingMachine
VAR CONSTANT
    cPrice : UINT := 25;
END_VAR
VAR
    bCoin5    : BOOL;
    bCoin10   : BOOL;
    bCoin20   : BOOL;
    bCancel   : BOOL;
    aEdge     : ARRAY[1..3] OF R_TRIG;
    nCredit   : UINT;
    nChange   : UINT;               // money to give back
    bRelease  : BOOL;               // one-cycle pulse
END_VAR
// ---------- Implementation ----------
bRelease := FALSE;

aEdge[1](CLK := bCoin5);
aEdge[2](CLK := bCoin10);
aEdge[3](CLK := bCoin20);

IF aEdge[1].Q THEN
    nCredit := nCredit + 5;
END_IF
IF aEdge[2].Q THEN
    nCredit := nCredit + 10;
END_IF
IF aEdge[3].Q THEN
    nCredit := nCredit + 20;
END_IF

IF nCredit >= cPrice THEN
    bRelease := TRUE;
    nChange  := nCredit - cPrice;
    nCredit  := 0;
ELSIF bCancel AND nCredit > 0 THEN
    nChange := nCredit;
    nCredit := 0;
END_IF
```

Three separate `IF`s, not `ELSIF`: two coins could arrive in the same cycle.

</details>

### 79. Duty and standby pump

Two pumps share the work. At every start, the other pump takes over so that both wear equally. If the running pump has a fault, the other one starts at once.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_DutyStandby
VAR
    bDemand   : BOOL;
    bFault1   : BOOL;
    bFault2   : BOOL;
    fbDemand  : R_TRIG;
    bUseTwo   : BOOL := TRUE;       // the first start switches to pump 1
    bPump1    : BOOL;
    bPump2    : BOOL;
    bNoPump   : BOOL;
END_VAR
// ---------- Implementation ----------
fbDemand(CLK := bDemand);
IF fbDemand.Q THEN
    bUseTwo := NOT bUseTwo;
END_IF

IF bUseTwo AND bFault2 AND NOT bFault1 THEN
    bUseTwo := FALSE;
ELSIF NOT bUseTwo AND bFault1 AND NOT bFault2 THEN
    bUseTwo := TRUE;
END_IF

bPump1  := bDemand AND NOT bUseTwo AND NOT bFault1;
bPump2  := bDemand AND bUseTwo AND NOT bFault2;
bNoPump := bFault1 AND bFault2;
```

The selection is one variable. That way both pumps can never run together by mistake.

</details>

### 80. Lift with three floors

Call buttons on 3 floors are remembered. The lift goes to a requested floor, opens the door for 3 s and then serves the next call. It first finishes the calls in its direction.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_Lift
VAR
    aButton : ARRAY[1..3] OF BOOL;
    aCall   : ARRAY[1..3] OF BOOL;
    nFloor  : INT := 1;             // from the floor sensors
    bUpward : BOOL := TRUE;
    bAbove  : BOOL;
    bBelow  : BOOL;
    bDoor   : BOOL;
    bUp     : BOOL;
    bDown   : BOOL;
    fbDoor  : TON;
    i       : INT;
END_VAR
// ---------- Implementation ----------
bAbove := FALSE;
bBelow := FALSE;
FOR i := 1 TO 3 DO
    aCall[i] := aCall[i] OR aButton[i];
    IF aCall[i] THEN
        bAbove := bAbove OR (i > nFloor);
        bBelow := bBelow OR (i < nFloor);
    END_IF
END_FOR

// Arrived: open the door and delete the call
IF aCall[nFloor] THEN
    aCall[nFloor] := FALSE;
    bDoor := TRUE;
    fbDoor(IN := FALSE);            // start the 3 s from the beginning
END_IF
fbDoor(IN := bDoor, PT := T#3S);
IF fbDoor.Q THEN
    bDoor := FALSE;
END_IF

// Change direction only when nothing is left in the old one
IF bUpward AND NOT bAbove AND bBelow THEN
    bUpward := FALSE;
ELSIF NOT bUpward AND NOT bBelow AND bAbove THEN
    bUpward := TRUE;
END_IF

bUp   := NOT bDoor AND bUpward AND bAbove;
bDown := NOT bDoor AND NOT bUpward AND bBelow;
```

`NOT bDoor` in both outputs makes sure that the lift never moves with an open door. Real lifts need certified safety parts for this.

</details>

### 81. Washing machine from a table

Put the washing program in a table (outputs and duration for each step) and let a small sequencer run it.

<details>
<summary>Solution</summary>

```iecst
TYPE ST_WashStep :
STRUCT
    sName  : STRING(12);
    bWater : BOOL;
    bHeat  : BOOL;
    bDrum  : BOOL;
    bDrain : BOOL;
    tTime  : TIME;
END_STRUCT
END_TYPE
```

```iecst
PROGRAM P_WashingMachine
VAR
    aStep : ARRAY[1..5] OF ST_WashStep := [
        (sName := 'Fill',  bWater := TRUE,                 tTime := T#20S),
        (sName := 'Wash',  bHeat := TRUE,  bDrum := TRUE,  tTime := T#60S),
        (sName := 'Drain', bDrain := TRUE,                 tTime := T#15S),
        (sName := 'Rinse', bWater := TRUE, bDrum := TRUE,  tTime := T#30S),
        (sName := 'Spin',  bDrum := TRUE,  bDrain := TRUE, tTime := T#40S)];
    bStart  : BOOL;
    fbStart : R_TRIG;
    nStep   : INT;                  // 0 = idle
    stOut   : ST_WashStep;          // the active outputs
    stOff   : ST_WashStep;          // everything FALSE
    fbStep  : TON;
END_VAR
// ---------- Implementation ----------
fbStart(CLK := bStart);
IF nStep = 0 AND fbStart.Q THEN
    nStep := 1;
END_IF

IF nStep > 0 THEN
    fbStep(IN := NOT fbStep.Q, PT := aStep[nStep].tTime);
    IF fbStep.Q THEN
        nStep := nStep + 1;
        IF nStep > 5 THEN
            nStep := 0;             // finished
        END_IF
    END_IF
END_IF

IF nStep > 0 THEN
    stOut := aStep[nStep];
ELSE
    stOut := stOff;
END_IF
```

A new program is only new data, not new code. This is how many real machines store their sequences.

</details>

### 82. Try three times, then give up

A gripper sometimes misses the part. Close, and check the sensor after 1 s. If there is no part, open for 500 ms and try again. After 3 failed attempts, report an error.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_GripRetry
VAR_INPUT
    bExecute : BOOL;
    bPart    : BOOL;                // sensor in the gripper
END_VAR
VAR_OUTPUT
    bClose : BOOL;
    bDone  : BOOL;
    bError : BOOL;
END_VAR
VAR CONSTANT
    cMaxTries : UINT := 3;
END_VAR
VAR
    nStep  : UINT;
    nOld   : UINT;
    nTries : UINT;
    bEntry : BOOL;
    fbStep : TON;
    tStep  : TIME;
END_VAR
// ---------- Implementation ----------
bEntry := nStep <> nOld;
nOld   := nStep;
fbStep(IN := NOT bEntry, PT := tStep);

CASE nStep OF
    0:  // wait for the command
        nTries := 0;
        IF bExecute THEN
            nStep := 10;
        END_IF
    10: // close and check
        tStep := T#1S;
        IF bEntry THEN
            nTries := nTries + 1;
        END_IF
        IF fbStep.Q THEN
            IF bPart THEN
                nStep := 30;
            ELSIF nTries >= cMaxTries THEN
                nStep := 99;
            ELSE
                nStep := 20;
            END_IF
        END_IF
    20: // open and try again
        tStep := T#500MS;
        IF fbStep.Q THEN
            nStep := 10;
        END_IF
    30, 99: // done or error: wait until the command goes away
        IF NOT bExecute THEN
            nStep := 0;
        END_IF
ELSE
    nStep := 0;
END_CASE

bClose := nStep = 10 OR nStep = 30;
bDone  := nStep = 30;
bError := nStep = 99;
```

`bExecute`, `bDone`, `bError`: the same handshake that the PLCopen motion blocks use.

</details>

## Level 8 (Hard): Analog values and control

Filters, ramps and controllers. All of them must be called with a **fixed** cycle time.

### 83. Low-pass filter

Smooth a noisy signal with a time constant. In the first cycle, take the input directly.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_LowPass
VAR_INPUT
    fIn        : LREAL;
    fTimeConst : LREAL := 0.5;      // seconds
    fCycle     : LREAL := 0.01;     // task cycle in seconds
END_VAR
VAR_OUTPUT
    fOut : LREAL;
END_VAR
VAR
    bStarted : BOOL;
END_VAR
// ---------- Implementation ----------
IF NOT bStarted THEN
    fOut     := fIn;
    bStarted := TRUE;
ELSE
    fOut := fOut + (fIn - fOut) * fCycle / (fTimeConst + fCycle);
END_IF
```

After one time constant the output has covered about 63 % of a step, after five about 99 %.

</details>

### 84. Moving average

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

### 85. Ramp for a setpoint

The speed setpoint must not jump. Move towards the target by at most `fRate` units per second, up and down.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_Ramp
VAR_INPUT
    fTarget : LREAL;
    fRate   : LREAL := 100.0;       // units per second
    fCycle  : LREAL := 0.01;        // seconds
END_VAR
VAR_OUTPUT
    fOut     : LREAL;
    bReached : BOOL;
END_VAR
VAR
    fMaxStep : LREAL;
END_VAR
// ---------- Implementation ----------
fMaxStep := fRate * fCycle;
fOut     := fOut + LIMIT(-fMaxStep, fTarget - fOut, fMaxStep);
bReached := ABS(fTarget - fOut) < 0.0001;
```

The whole ramp is one `LIMIT`. Near the target, the remaining step is smaller than the limit, so it lands exactly.

</details>

### 86. 4 to 20 mA with wire break

Convert 4 to 20 mA into 0 to 10 bar. Below 3.6 mA the wire is broken, above 21 mA there is a short circuit. In both cases keep the last good value and report a fault.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_CurrentInput
VAR_INPUT
    fMilliAmp : LREAL;
    fMaxValue : LREAL := 10.0;      // value at 20 mA
END_VAR
VAR_OUTPUT
    fValue        : LREAL;
    bWireBreak    : BOOL;
    bShortCircuit : BOOL;
END_VAR
// ---------- Implementation ----------
bWireBreak    := fMilliAmp < 3.6;
bShortCircuit := fMilliAmp > 21.0;

IF NOT bWireBreak AND NOT bShortCircuit THEN
    fValue := (LIMIT(4.0, fMilliAmp, 20.0) - 4.0) / 16.0 * fMaxValue;
END_IF
```

This is why 4 to 20 mA is popular: 0 mA can never be a real value, so a broken wire is always noticed.

</details>

### 87. PI controller with anti-windup

Write a PI controller with a limited output. The integral part must stop growing while the output is at its limit. Test it with a simulated oven.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_PiController
VAR_INPUT
    fSetpoint : LREAL;
    fActual   : LREAL;
    fKp       : LREAL := 4.0;
    fTi       : LREAL := 20.0;      // integral time in seconds
    fCycle    : LREAL := 0.01;      // seconds
    bEnable   : BOOL;
END_VAR
VAR_OUTPUT
    fOut : LREAL;                   // 0 to 100 %
END_VAR
VAR
    fError    : LREAL;
    fIntegral : LREAL;
    fRaw      : LREAL;
END_VAR
// ---------- Implementation ----------
IF NOT bEnable THEN
    fIntegral := 0.0;
    fOut      := 0.0;
    RETURN;
END_IF

fError := fSetpoint - fActual;
fRaw   := fKp * fError + fIntegral;
fOut   := LIMIT(0.0, fRaw, 100.0);

// Anti-windup: integrate only if it does not push further into the limit
IF (fRaw < 100.0 OR fError < 0.0) AND (fRaw > 0.0 OR fError > 0.0) THEN
    fIntegral := fIntegral + fKp * fError * fCycle / fTi;
END_IF
```

```iecst
PROGRAM P_OvenTest
VAR
    fbPi  : FB_PiController;
    fTemp : LREAL := 20.0;          // simulated oven
END_VAR
// ---------- Implementation ----------
fbPi(bEnable := TRUE, fSetpoint := 80.0, fActual := fTemp);
fTemp := fTemp + (fbPi.fOut * 0.06 - (fTemp - 20.0) * 0.05) * 0.01;
```

Without anti-windup, the integral part keeps growing while the oven heats up, and the temperature overshoots badly.

</details>

### 88. Look up a value in a table

The volume of a tank is known at 5 heights. Calculate the volume between these points with linear interpolation.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_Interpolate : LREAL
VAR_INPUT
    fX : LREAL;
END_VAR
VAR_IN_OUT
    aX : ARRAY[0..4] OF LREAL;      // must increase from point to point
    aY : ARRAY[0..4] OF LREAL;
END_VAR
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
IF fX <= aX[0] THEN
    F_Interpolate := aY[0];
    RETURN;
END_IF

FOR i := 1 TO 4 DO
    IF fX <= aX[i] THEN
        F_Interpolate := aY[i - 1]
            + (fX - aX[i - 1]) / (aX[i] - aX[i - 1]) * (aY[i] - aY[i - 1]);
        RETURN;
    END_IF
END_FOR
F_Interpolate := aY[4];             // above the last point
```

```iecst
PROGRAM P_TankVolume
VAR
    aHeight : ARRAY[0..4] OF LREAL := [0.0, 0.5, 1.0, 1.5, 2.0];        // m
    aVolume : ARRAY[0..4] OF LREAL := [0.0, 120.0, 400.0, 680.0, 800.0]; // litres
    fHeight : LREAL := 0.75;
    fVolume : LREAL;
END_VAR
// ---------- Implementation ----------
fVolume := F_Interpolate(fX := fHeight, aX := aHeight, aY := aVolume);
```

Outside the table the function returns the end value. It never guesses beyond the measured points.

</details>

## Level 9 (Hard): Object-oriented programming

Add methods and properties with a right-click on the FB. For a property, TwinCAT opens separate windows for `Get` and `Set`; here both are shown in one block. Details: [Chapter 21](21-object-oriented-programming.md).

### 89. Counter with methods and a property

Build a counter FB with the methods `Increment` and `Reset`, and a property `Limit` that refuses 0.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_LimitCounter
VAR_OUTPUT
    bLimitReached : BOOL;
END_VAR
VAR
    _nCount : UDINT;
    _nLimit : UDINT := 100;
END_VAR
```

```iecst
METHOD PUBLIC Increment : BOOL
// ---------- Implementation ----------
IF _nCount < _nLimit THEN
    _nCount   := _nCount + 1;
    Increment := TRUE;
END_IF
bLimitReached := _nCount >= _nLimit;
```

```iecst
METHOD PUBLIC Reset
// ---------- Implementation ----------
_nCount       := 0;
bLimitReached := FALSE;
```

```iecst
PROPERTY PUBLIC Limit : UDINT
// ---------- Get ----------
Limit := _nLimit;
// ---------- Set ----------
IF Limit > 0 THEN
    _nLimit := Limit;
END_IF
bLimitReached := _nCount >= _nLimit;
```

```iecst
PROGRAM P_CounterTest
VAR
    fbCounter : FB_LimitCounter;
    fbEdge    : R_TRIG;
    bSensor   : BOOL;
    bFirst    : BOOL := TRUE;
END_VAR
// ---------- Implementation ----------
IF bFirst THEN
    fbCounter.Limit := 3;
    bFirst := FALSE;
END_IF

fbEdge(CLK := bSensor);
IF fbEdge.Q THEN
    fbCounter.Increment();
END_IF
```

The property protects the FB: from outside, nobody can set a senseless limit.

</details>

### 90. One interface, two kinds of valve

A solenoid valve is open at once, a motor valve needs 5 s. Write one interface so that the rest of the program does not need to know which valve is installed.

<details>
<summary>Solution</summary>

```iecst
INTERFACE I_Valve
```

```iecst
METHOD Open
```

```iecst
METHOD Close
```

```iecst
METHOD Cyclic
```

```iecst
PROPERTY IsOpen : BOOL
```

```iecst
FUNCTION_BLOCK FB_SolenoidValve IMPLEMENTS I_Valve
VAR
    _bOutput : BOOL;
END_VAR
```

```iecst
METHOD PUBLIC Open
// ---------- Implementation ----------
_bOutput := TRUE;
```

```iecst
METHOD PUBLIC Close
// ---------- Implementation ----------
_bOutput := FALSE;
```

```iecst
METHOD PUBLIC Cyclic
// ---------- Implementation ----------
;                                   // nothing to do every cycle
```

```iecst
PROPERTY PUBLIC IsOpen : BOOL
// ---------- Get ----------
IsOpen := _bOutput;
```

```iecst
FUNCTION_BLOCK FB_MotorValve IMPLEMENTS I_Valve
VAR
    _bOpenCommand : BOOL;
    _fbTravel     : TON;
END_VAR
```

```iecst
METHOD PUBLIC Open
// ---------- Implementation ----------
_bOpenCommand := TRUE;
```

```iecst
METHOD PUBLIC Close
// ---------- Implementation ----------
_bOpenCommand := FALSE;
```

```iecst
METHOD PUBLIC Cyclic
// ---------- Implementation ----------
_fbTravel(IN := _bOpenCommand, PT := T#5S);
```

```iecst
PROPERTY PUBLIC IsOpen : BOOL
// ---------- Get ----------
IsOpen := _fbTravel.Q;
```

```iecst
PROGRAM P_ValveDemo
VAR
    fbSolenoid : FB_SolenoidValve;
    fbMotor    : FB_MotorValve;
    ipValve    : I_Valve;
    bUseMotor  : BOOL;
    bOpen      : BOOL;
    bReady     : BOOL;
END_VAR
// ---------- Implementation ----------
IF bUseMotor THEN
    ipValve := fbMotor;
ELSE
    ipValve := fbSolenoid;
END_IF

// From here on, the code is the same for both types
IF bOpen THEN
    ipValve.Open();
ELSE
    ipValve.Close();
END_IF
ipValve.Cyclic();
bReady := ipValve.IsOpen;
```

Changing the hardware later means one new FB, while the machine logic stays untouched.

</details>

### 91. Abstract base class for devices

All devices have the same error handling, but each one checks something different. Put the common part into an abstract FB (Build 4024 or later).

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK ABSTRACT FB_DeviceBase
VAR_OUTPUT
    bError : BOOL;
END_VAR
```

```iecst
METHOD PROTECTED ABSTRACT IsHealthy : BOOL
```

```iecst
METHOD PUBLIC Check
VAR_INPUT
    bReset : BOOL;
END_VAR
// ---------- Implementation ----------
IF NOT THIS^.IsHealthy() THEN
    bError := TRUE;
ELSIF bReset THEN
    bError := FALSE;
END_IF
```

```iecst
FUNCTION_BLOCK FB_TempSensor EXTENDS FB_DeviceBase
VAR_INPUT
    fTemp : LREAL;
END_VAR
```

```iecst
METHOD PROTECTED IsHealthy : BOOL
// ---------- Implementation ----------
IsHealthy := fTemp > -50.0 AND fTemp < 200.0;
```

```iecst
FUNCTION_BLOCK FB_PressureSwitch EXTENDS FB_DeviceBase
VAR_INPUT
    bPressureOk : BOOL;
END_VAR
```

```iecst
METHOD PROTECTED IsHealthy : BOOL
// ---------- Implementation ----------
IsHealthy := bPressureOk;
```

```iecst
PROGRAM P_DeviceDemo
VAR
    fbTemp     : FB_TempSensor;
    fbPressure : FB_PressureSwitch;
    fTemp      : LREAL := 25.0;
    bPressure  : BOOL := TRUE;
    bReset     : BOOL;
    bAnyError  : BOOL;
END_VAR
// ---------- Implementation ----------
fbTemp.fTemp           := fTemp;
fbPressure.bPressureOk := bPressure;

fbTemp.Check(bReset := bReset);
fbPressure.Check(bReset := bReset);
bAnyError := fbTemp.bError OR fbPressure.bError;
```

`Check` is written once in the base class, but calls the `IsHealthy` of the child. This is polymorphism, like a `virtual` function in C++.

</details>

### 92. FIFO queue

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

```iecst
PROPERTY PUBLIC Count : INT
// ---------- Get ----------
Count := _nCount;
```

```iecst
PROGRAM P_FifoDemo
VAR
    fbFifo    : FB_Fifo;
    bOk       : BOOL;
    nReceived : DINT;
END_VAR
// ---------- Implementation ----------
bOk := fbFifo.Push(nValue := 42);
bOk := fbFifo.Pop(nValue => nReceived);
```

Always check the return value: a full queue silently loses data otherwise.

</details>

### 93. Start and stop a whole group

Manage different machines in one list. `StartAll` starts them all, and `RunningCount` says how many are running. Empty places in the list must not cause a crash.

<details>
<summary>Solution</summary>

```iecst
INTERFACE I_Machine
```

```iecst
METHOD Start
```

```iecst
METHOD Stop
```

```iecst
PROPERTY IsRunning : BOOL
```

```iecst
FUNCTION_BLOCK FB_SimpleMachine IMPLEMENTS I_Machine
VAR_INPUT
    bLocked : BOOL;                 // a locked machine does not start
END_VAR
VAR
    _bRunning : BOOL;
END_VAR
```

```iecst
METHOD PUBLIC Start
// ---------- Implementation ----------
_bRunning := NOT bLocked;
```

```iecst
METHOD PUBLIC Stop
// ---------- Implementation ----------
_bRunning := FALSE;
```

```iecst
PROPERTY PUBLIC IsRunning : BOOL
// ---------- Get ----------
IsRunning := _bRunning;
```

```iecst
FUNCTION_BLOCK FB_MachineGroup
VAR CONSTANT
    cMax : INT := 10;
END_VAR
VAR
    _aMachine : ARRAY[1..cMax] OF I_Machine;
    _nCount   : INT;
END_VAR
```

```iecst
METHOD PUBLIC Add : BOOL
VAR_INPUT
    ipMachine : I_Machine;
END_VAR
// ---------- Implementation ----------
IF ipMachine <> 0 AND _nCount < cMax THEN
    _nCount            := _nCount + 1;
    _aMachine[_nCount] := ipMachine;
    Add                := TRUE;
END_IF
```

```iecst
METHOD PUBLIC StartAll
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO _nCount DO
    _aMachine[i].Start();
END_FOR
```

```iecst
METHOD PUBLIC StopAll
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO _nCount DO
    _aMachine[i].Stop();
END_FOR
```

```iecst
METHOD PUBLIC RunningCount : INT
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO _nCount DO
    IF _aMachine[i].IsRunning THEN
        RunningCount := RunningCount + 1;
    END_IF
END_FOR
```

```iecst
PROGRAM P_GroupDemo
VAR
    fbSaw    : FB_SimpleMachine;
    fbDrill  : FB_SimpleMachine;
    fbGroup  : FB_MachineGroup;
    bInit    : BOOL := TRUE;
    bStart   : BOOL;
    bStop    : BOOL;
    nRunning : INT;
END_VAR
// ---------- Implementation ----------
IF bInit THEN
    fbGroup.Add(fbSaw);
    fbGroup.Add(fbDrill);
    bInit := FALSE;
END_IF

IF bStop THEN
    fbGroup.StopAll();
ELSIF bStart THEN
    fbGroup.StartAll();
END_IF
nRunning := fbGroup.RunningCount();
```

`Add` refuses an empty interface (`0`), so the loops never call a machine that does not exist.

</details>

### 94. Plug in a logger

A machine FB writes messages, but it should not care where they go. Give it a logger through an interface, and let it work without a logger too.

<details>
<summary>Solution</summary>

```iecst
INTERFACE I_Logger
```

```iecst
METHOD Log
VAR_INPUT
    sText : STRING(80);
END_VAR
```

```iecst
FUNCTION_BLOCK FB_MemoryLogger IMPLEMENTS I_Logger
VAR_OUTPUT
    sLast  : STRING(80);
    nCount : UDINT;
END_VAR
```

```iecst
METHOD PUBLIC Log
VAR_INPUT
    sText : STRING(80);
END_VAR
// ---------- Implementation ----------
sLast  := sText;
nCount := nCount + 1;
```

```iecst
FUNCTION_BLOCK FB_Press
VAR_INPUT
    bOn      : BOOL;
    ipLogger : I_Logger;            // may stay empty
END_VAR
VAR
    _fbOn  : R_TRIG;
    _fbOff : F_TRIG;
END_VAR
// ---------- Implementation ----------
_fbOn(CLK := bOn);
_fbOff(CLK := bOn);

IF _fbOn.Q THEN
    THIS^.Write('Press started');
ELSIF _fbOff.Q THEN
    THIS^.Write('Press stopped');
END_IF
```

```iecst
METHOD PRIVATE Write
VAR_INPUT
    sText : STRING(80);
END_VAR
// ---------- Implementation ----------
IF ipLogger <> 0 THEN
    ipLogger.Log(sText := sText);
END_IF
```

```iecst
PROGRAM P_LoggerDemo
VAR
    fbLogger : FB_MemoryLogger;
    fbPress  : FB_Press;
    bOn      : BOOL;
END_VAR
// ---------- Implementation ----------
fbPress(bOn := bOn, ipLogger := fbLogger);
```

This is called dependency injection. Later you can plug in a file logger or a test logger without touching `FB_Press`.

</details>

## Level 10 (Hard): Advanced

Data structures, protocols, motion and a complete machine.

### 95. Event log with the newest first

Keep the last 5 events for the HMI. The newest is always at position 1, and the oldest falls out.

<details>
<summary>Solution</summary>

```iecst
TYPE ST_Event :
STRUCT
    nNumber : UDINT;
    sText   : STRING(40);
END_STRUCT
END_TYPE
```

```iecst
FUNCTION_BLOCK FB_EventLog
VAR CONSTANT
    cLines : INT := 5;
END_VAR
VAR_OUTPUT
    aLine : ARRAY[1..cLines] OF ST_Event;       // show this on the HMI
END_VAR
VAR
    _nNumber : UDINT;
END_VAR
```

```iecst
METHOD PUBLIC Add
VAR_INPUT
    sText : STRING(40);
END_VAR
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
FOR i := cLines TO 2 BY -1 DO
    aLine[i] := aLine[i - 1];
END_FOR
_nNumber         := _nNumber + 1;
aLine[1].nNumber := _nNumber;
aLine[1].sText   := sText;
```

```iecst
PROGRAM P_EventDemo
VAR
    fbLog   : FB_EventLog;
    fbDoor  : R_TRIG;
    bDoor   : BOOL;
END_VAR
// ---------- Implementation ----------
fbDoor(CLK := bDoor);
IF fbDoor.Q THEN
    fbLog.Add('Door opened');
END_IF
```

Moving 5 lines is cheap. For thousands of entries, use a ring buffer as in the FIFO exercise.

</details>

### 96. Linked list with pointers

Link nodes with pointers and add up all values. Protect yourself against an endless loop if the list is damaged.

<details>
<summary>Solution</summary>

```iecst
TYPE ST_Node :
STRUCT
    nValue : DINT;
    pNext  : POINTER TO ST_Node;    // 0 = end of the list
END_STRUCT
END_TYPE
```

```iecst
PROGRAM P_LinkedList
VAR
    aNode  : ARRAY[1..4] OF ST_Node := [
        (nValue := 10), (nValue := 20), (nValue := 30), (nValue := 40)];
    pFirst : POINTER TO ST_Node;
    pNode  : POINTER TO ST_Node;
    nSum   : DINT;
    nSteps : INT;
END_VAR
// ---------- Implementation ----------
// Set the links again in every cycle: an Online Change can move variables
aNode[1].pNext := ADR(aNode[3]);
aNode[3].pNext := ADR(aNode[2]);
aNode[2].pNext := ADR(aNode[4]);
aNode[4].pNext := 0;
pFirst         := ADR(aNode[1]);

nSum   := 0;
nSteps := 0;
pNode  := pFirst;
WHILE pNode <> 0 AND nSteps < 100 DO
    nSum   := nSum + pNode^.nValue;
    pNode  := pNode^.pNext;
    nSteps := nSteps + 1;
END_WHILE
```

Always check a pointer for 0 before using `^`. A wrong pointer can stop the whole PLC.

</details>

### 97. CRC-16 for Modbus

Calculate the CRC-16 that Modbus RTU uses (start value `16#FFFF`, polynomial `16#A001`).

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_Crc16Modbus : WORD
VAR_INPUT
    nLength : INT;
END_VAR
VAR_IN_OUT
    aData : ARRAY[0..255] OF BYTE;
END_VAR
VAR
    i    : INT;
    nBit : INT;
END_VAR
// ---------- Implementation ----------
F_Crc16Modbus := 16#FFFF;
FOR i := 0 TO MIN(nLength, 256) - 1 DO
    F_Crc16Modbus := F_Crc16Modbus XOR BYTE_TO_WORD(aData[i]);
    FOR nBit := 1 TO 8 DO
        IF (F_Crc16Modbus AND 16#0001) <> 0 THEN
            F_Crc16Modbus := SHR(F_Crc16Modbus, 1) XOR 16#A001;
        ELSE
            F_Crc16Modbus := SHR(F_Crc16Modbus, 1);
        END_IF
    END_FOR
END_FOR
```

Test value: the text `123456789` must give `16#4B37`. Always check a CRC with a known value first.

</details>

### 98. Binary search

Find an article number in a **sorted** table of 1000 entries with at most 10 comparisons.

<details>
<summary>Solution</summary>

```iecst
FUNCTION F_BinarySearch : INT
VAR_INPUT
    nWanted : UDINT;
END_VAR
VAR_IN_OUT
    aTable : ARRAY[0..999] OF UDINT;            // sorted from small to large
END_VAR
VAR
    nLow    : INT;
    nHigh   : INT := 999;
    nMiddle : INT;
END_VAR
// ---------- Implementation ----------
F_BinarySearch := -1;               // not found
WHILE nLow <= nHigh DO
    nMiddle := (nLow + nHigh) / 2;
    IF aTable[nMiddle] = nWanted THEN
        F_BinarySearch := nMiddle;
        RETURN;
    ELSIF aTable[nMiddle] < nWanted THEN
        nLow := nMiddle + 1;
    ELSE
        nHigh := nMiddle - 1;
    END_IF
END_WHILE
```

Each step throws away half of the table: 1000, 500, 250 ... A simple loop needs up to 1000 comparisons.

</details>

### 99. Motion profile

Generate the position for a move with limited speed and acceleration: speed up, constant speed, slow down, stop exactly at the target.

<details>
<summary>Solution</summary>

```iecst
FUNCTION_BLOCK FB_MoveProfile
VAR_INPUT
    fTarget : LREAL;                // mm, change it only when bDone is TRUE
    fMaxVel : LREAL := 100.0;       // mm/s
    fAcc    : LREAL := 200.0;       // mm/s2
    fCycle  : LREAL := 0.01;        // s
END_VAR
VAR_OUTPUT
    fPos  : LREAL;
    fVel  : LREAL;                  // speed without a sign
    bDone : BOOL;
END_VAR
VAR
    fRest      : LREAL;
    fBrakeVel  : LREAL;
    fDirection : LREAL;
END_VAR
// ---------- Implementation ----------
fRest      := ABS(fTarget - fPos);
fDirection := SEL(fTarget < fPos, 1.0, -1.0);

// The highest speed from which we can still stop in time
fBrakeVel := SQRT(2.0 * fAcc * fRest);
fVel      := MIN(fVel + fAcc * fCycle, MIN(fMaxVel, fBrakeVel));

IF fVel * fCycle >= fRest THEN      // the target is within the next step
    fPos  := fTarget;
    fVel  := 0.0;
    bDone := TRUE;
ELSE
    fPos  := fPos + fDirection * fVel * fCycle;
    bDone := FALSE;
END_IF
```

From v² = 2 · a · s. For real axes use `MC_MoveAbsolute`; this exercise shows what happens inside.

</details>

### 100. Complete batch mixer

The big one: fill liquid A, then B, by weight from a recipe; mix; drain; repeat for the ordered number of batches. Every step has a timeout, stop works at any time, and an error needs a reset.

<details>
<summary>Solution</summary>

```iecst
{attribute 'qualified_only'}
{attribute 'strict'}
TYPE E_Batch :
(
    Idle  := 0,
    FillA := 10,
    FillB := 20,
    Mix   := 30,
    Drain := 40,
    Error := 99
) UINT;
END_TYPE
```

```iecst
TYPE ST_BatchRecipe :
STRUCT
    fWeightA : LREAL := 30.0;       // kg
    fWeightB : LREAL := 20.0;       // kg
    tMix     : TIME  := T#10S;
END_STRUCT
END_TYPE
```

```iecst
FUNCTION_BLOCK FB_BatchMixer
VAR_INPUT
    bStart    : BOOL;
    bStopNC   : BOOL;               // FALSE = stop
    bReset    : BOOL;
    nOrdered  : UINT := 1;
    stRecipe  : ST_BatchRecipe;
    fWeight   : LREAL;              // from the scale, kg
END_VAR
VAR_OUTPUT
    bValveA  : BOOL;
    bValveB  : BOOL;
    bMixer   : BOOL;
    bDrain   : BOOL;
    bError   : BOOL;
    sError   : STRING(40);
    nDone    : UINT;                // finished batches
END_VAR
VAR
    eState   : E_Batch := E_Batch.Idle;
    eOld     : E_Batch := E_Batch.Idle;
    bEntry   : BOOL;
    fbStart  : R_TRIG;
    fbStep   : TON;
    tStep    : TIME := T#60S;
    stActive : ST_BatchRecipe;      // copy used by the running order
END_VAR
// ---------- Implementation ----------
fbStart(CLK := bStart);

bEntry := eState <> eOld;
eOld   := eState;
fbStep(IN := NOT bEntry, PT := tStep);

CASE eState OF
    E_Batch.Idle:
        tStep := T#60S;
        IF fbStart.Q AND nOrdered > 0 THEN
            stActive := stRecipe;   // later changes do not disturb the order
            nDone    := 0;
            eState   := E_Batch.FillA;
        END_IF

    E_Batch.FillA:
        tStep := T#60S;             // here the time is a timeout
        IF fWeight >= stActive.fWeightA THEN
            eState := E_Batch.FillB;
        ELSIF fbStep.Q THEN
            sError := 'Timeout: filling A';
            eState := E_Batch.Error;
        END_IF

    E_Batch.FillB:
        tStep := T#60S;
        IF fWeight >= stActive.fWeightA + stActive.fWeightB THEN
            eState := E_Batch.Mix;
        ELSIF fbStep.Q THEN
            sError := 'Timeout: filling B';
            eState := E_Batch.Error;
        END_IF

    E_Batch.Mix:
        tStep := stActive.tMix;     // here the time is the process time
        IF fbStep.Q THEN
            eState := E_Batch.Drain;
        END_IF

    E_Batch.Drain:
        tStep := T#60S;
        IF fWeight <= 0.5 THEN
            nDone := nDone + 1;
            IF nDone < nOrdered THEN
                eState := E_Batch.FillA;
            ELSE
                eState := E_Batch.Idle;
            END_IF
        ELSIF fbStep.Q THEN
            sError := 'Timeout: draining';
            eState := E_Batch.Error;
        END_IF

    E_Batch.Error:
        IF bReset THEN
            sError := '';
            eState := E_Batch.Idle;
        END_IF
ELSE
    eState := E_Batch.Error;
END_CASE

// Stop has priority over everything except an error
IF NOT bStopNC AND eState <> E_Batch.Error AND eState <> E_Batch.Idle THEN
    sError := 'Stopped by operator';
    eState := E_Batch.Error;
END_IF

// Outputs only here, only from the state
bValveA := eState = E_Batch.FillA;
bValveB := eState = E_Batch.FillB;
bMixer  := eState = E_Batch.FillB OR eState = E_Batch.Mix;
bDrain  := eState = E_Batch.Drain;
bError  := eState = E_Batch.Error;
```

```iecst
PROGRAM P_BatchDemo
VAR
    fbMixer  : FB_BatchMixer;
    bStart   : BOOL;
    bStopNC  : BOOL := TRUE;
    bReset   : BOOL;
    fWeight  : LREAL;               // simulated scale
END_VAR
// ---------- Implementation ----------
fbMixer(
    bStart   := bStart,
    bStopNC  := bStopNC,
    bReset   := bReset,
    nOrdered := 2,
    fWeight  := fWeight);

// Simulation: 5 kg/s in, 10 kg/s out
IF fbMixer.bValveA OR fbMixer.bValveB THEN
    fWeight := fWeight + 0.05;
ELSIF fbMixer.bDrain THEN
    fWeight := MAX(fWeight - 0.10, 0.0);
END_IF
```

If you can write this alone, you are ready for real machines. Next step: add a pause button, and a page on the HMI. The full conveyor project is in [Chapter 32](32-final-project.md).

</details>

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/31-practice-exercises/~quiz). You see at once whether an answer is right, and why.

---

[← 30. Top 15 mistakes C programmers make](30-common-mistakes.md) | [All chapters](README.md) | [32. Final project: Conveyor Sorting Station →](32-final-project.md)
