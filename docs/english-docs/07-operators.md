# 7. Operators, one by one

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/07-operators.md) · Part 1: Foundation

**On this page:**

- [Assignment operators](#1-assignment-operators)
- [Arithmetic operators](#2-arithmetic-operators)
- [Comparison operators](#3-comparison-operators)
- [Logic operators](#4-logic-operators)
- [Bit operators](#5-bit-operators)
- [Selection operators](#6-selection-operators)
- [Precedence: which one is calculated first?](#7-precedence-which-one-is-calculated-first)
- [Practice](#8-practice)
- [Quiz](#quiz)

---

An **operator** is a symbol or word that does something with values. In `nA + nB`, the operator is `+`, and `nA` and `nB` are the **operands**.

| Group | Operators | Question it answers |
|---|---|---|
| Assignment | `:=` `S=` `R=` | Which value goes into the variable? |
| Arithmetic | `+` `-` `*` `/` `MOD` `EXPT` | What is the result of the calculation? |
| Comparison | `=` `<>` `<` `>` `<=` `>=` | Is it true or not? |
| Logic | `NOT` `AND` `OR` `XOR` `AND_THEN` `OR_ELSE` | How do several conditions combine? |
| Bit | `AND` `OR` `XOR` `NOT` `SHL` `SHR` `ROL` `ROR` | What happens to the individual bits? |
| Selection | `SEL` `MUX` `MIN` `MAX` `LIMIT` | Which of these values do I take? |

Every operator below is explained in the same way:

- **What it does** in one or two lines
- **Syntax**, how to write it
- **Step by step** or a **result table**
- **On a machine**, a real use
- **Careful**, the usual mistake

---

## 1. Assignment operators

They put a value **into** a variable.

### `:=` (assign)

**What it does:** Calculates the **right** side and stores the result in the variable on the **left**.

**Syntax:** `variable := value;` · **In C:** `=`

Think of the variable as a box. `:=` throws out the old content and puts the new value in.

```iecst
nCount := 5;
nCount := nCount + 1;
```

**Step by step,** of `nCount := nCount + 1`

1. Read the old value: 5
2. Add 1: 5 + 1 = 6
3. Store 6 in `nCount`

In maths, "x = x + 1" is nonsense. In a program it means "the **new** x is the **old** x plus 1".

**On a machine:** switch a motor on and give it a speed.

```iecst
bMotorOn := TRUE;
fSpeed   := 750.0;
```

The right side can also be a question. The answer (TRUE or FALSE) goes into the variable:

```iecst
bTooHot := fTemp > 80.0;
```

> **Careful:** `nCount = 5;` does not assign anything. It only compares. Always write `:=`.

### `S=` (set: switch on and hold)

**What it does:** If the right side is TRUE, the variable becomes TRUE and **stays** TRUE. If the right side is FALSE, **nothing happens**.

**Syntax:** `bVariable S= bCondition;` · **In C:** none

It is short for this:

```iecst
IF bCondition THEN
    bVariable := TRUE;
END_IF
```

**The difference between `:=` and `S=`:**

| Time | `bFault` | `bLamp1 := bFault` | `bLamp2 S= bFault` |
|---|---|---|---|
| Before | FALSE | FALSE | FALSE |
| Fault comes | TRUE | TRUE | **TRUE** |
| Fault goes | FALSE | FALSE | **TRUE** (remembered) |

**On a machine:** a fault lasts for one second at night. In the morning the operator must still see the alarm lamp.

```iecst
bAlarmLamp S= bOverheated;
```

> **Careful:** `S=` never switches anything off. Without a matching `R=`, the variable stays TRUE until the PLC restarts.

### `R=` (reset: switch off)

**What it does:** The opposite of `S=`. If the right side is TRUE, the variable becomes FALSE. If it is FALSE, nothing happens.

**Syntax:** `bVariable R= bCondition;`

```iecst
bAlarmLamp S= bOverheated;
bAlarmLamp R= bResetButton;
```

| Step | `bOverheated` | `bResetButton` | `bAlarmLamp` |
|---|---|---|---|
| Start | FALSE | FALSE | FALSE |
| Too hot | TRUE | FALSE | **TRUE** |
| Cooled down | FALSE | FALSE | **TRUE** (held) |
| Reset pressed | FALSE | TRUE | FALSE |
| Still hot **and** reset pressed | TRUE | TRUE | FALSE (`R=` comes last) |

> **Careful:** **The order matters.** The program runs from top to bottom, so the last line wins. For anything that must be able to stop, write `R=` **after** `S=`.

**Summary:**

| Operator | Right side TRUE | Right side FALSE |
|---|---|---|
| `:=` | becomes TRUE | becomes FALSE |
| `S=` | becomes TRUE | stays as it is |
| `R=` | becomes FALSE | stays as it is |

---

## 2. Arithmetic operators

They calculate with numbers. In the short examples, `nA` is 17 and `nB` is 5.

### `+` (add)

**What it does:** Adds two values.

**Syntax:** `result := a + b;`

```iecst
nR := nA + nB;                  // 17 + 5 = 22
nR := nA + nB + 10;             // 32
tR := T#5S + T#500MS;           // T#5S500MS
```

**On a machine:** count the boxes of two conveyors together.

```iecst
nTotalBoxes := nBoxesLine1 + nBoxesLine2;
```

> **Careful:** The result must fit into the variable. `INT` ends at 32767, so 32000 + 1000 stored in an `INT` gives -32536 instead of 33000, without any error. Use `DINT` for larger numbers. Also, `+` does not join text; use `CONCAT` for that.

### `-` (subtract)

**What it does:** Takes the right value away from the left one. In front of a single value it changes the sign.

**Syntax:** `result := a - b;` or `result := -a;`

```iecst
nR := nA - nB;                  // 17 - 5 = 12
nR := nB - nA;                  // 5 - 17 = -12
nR := -nA;                      // -17
```

**On a machine:** how many parts are still missing?

```iecst
nRemaining := nTargetParts - nDoneParts;
```

> **Careful:** Unsigned types (`UINT`, `UDINT`) cannot be negative. 3 - 5 in a `UINT` gives 65534. If the result can be negative, use `INT` or `DINT`.

### `*` (multiply)

**What it does:** Multiplies two values.

**Syntax:** `result := a * b;`

```iecst
nR := nA * nB;                  // 17 * 5 = 85
fR := 2.5 * 4.0;                // 10.0
```

**On a machine:** distance = speed × time.

```iecst
fDistance := fSpeed * fSeconds;         // 50.0 mm/s * 3.0 s = 150.0 mm
```

> **Careful:** Products grow quickly. 300 * 200 = 60000 does not fit into an `INT`. Convert first: `INT_TO_DINT(nA) * INT_TO_DINT(nB)`.

### `/` (divide)

**What it does:** Divides the left value by the right one. The result depends on the **type**:

| Type | Example | Result | Why |
|---|---|---|---|
| Integer | `17 / 5` | `3` | the decimal part is cut off |
| Integer | `19 / 5` | `3` | cut off, **not** rounded |
| `REAL`, `LREAL` | `17.0 / 5.0` | `3.4` | the decimal part stays |

**Syntax:** `result := a / b;`

**On a machine:** percentage of good parts. The order of the calculation matters!

```iecst
// nGood = 45, nTotal = 50
nPercent := nGood / nTotal * 100;       // WRONG: 45 / 50 = 0, and 0 * 100 = 0
nPercent := nGood * 100 / nTotal;       // CORRECT: 4500 / 50 = 90
```

> **Careful:** **Dividing by zero always causes an exception in TwinCAT and stops the task**, for integers and for decimals. Check first:

```iecst
IF nTotal <> 0 THEN
    nPercent := nGood * 100 / nTotal;
ELSE
    nPercent := 0;
END_IF
```

### `MOD` (remainder)

**What it does:** Divides two integers and gives what is **left over**.

**Syntax:** `result := a MOD b;` · **In C:** `%`

**Step by step,** of `17 MOD 5`

1. How many times does 5 fit into 17? 3 times
2. 3 * 5 = 15
3. Left over: 17 - 15 = **2**

Watch how the result counts in a circle. It never reaches 5:

| `n` | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| `n MOD 5` | 0 | 1 | 2 | 3 | 4 | **0** | 1 | 2 |

**On a machine:** three common uses:

```iecst
bEven     := (nParts MOD 2) = 0;                // even or odd
bBoxFull  := (nParts > 0) AND ((nParts MOD 12) = 0);    // every 12th part
nIndex    := (nIndex + 1) MOD 10;               // 0, 1, ... 9, 0, 1, ...
```

Turning 3725 seconds into hours, minutes and seconds:

```iecst
nHours   := nTotalSec / 3600;                   // 1
nMinutes := (nTotalSec MOD 3600) / 60;          // 125 / 60 = 2
nSeconds := nTotalSec MOD 60;                   // 5
```

> **Careful:** `MOD` works only with integers, and `MOD 0` is a division by zero.

### `EXPT` (power)

**What it does:** Multiplies a value by itself several times.

**Syntax:** `result := EXPT(base, exponent);` · **In C:** `pow()`

```iecst
fR := EXPT(2.0, 3.0);           // 2 * 2 * 2 = 8.0
fR := EXPT(10.0, 2.0);          // 100.0
```

**On a machine:** area of a round tank with a diameter of 10.0.

```iecst
fArea := 3.14159 * EXPT(fDiameter / 2.0, 2.0);  // about 78.54
```

> **Careful:** There is no `^` for powers in ST. `^` belongs to pointers. For a simple square, `fX * fX` is enough.

### `ABS` and `SQRT`

Strictly speaking these are functions, but you use them just as often.

**What it does:** `ABS` removes the minus sign (how big, no matter in which direction). `SQRT` gives the square root.

```iecst
nR := ABS(-17);                 // 17
nR := ABS(17);                  // 17
fR := SQRT(16.0);               // 4.0, because 4 * 4 = 16
```

**On a machine:** is the axis close enough to its target? It may be a little too far or a little too short.

```iecst
bInPosition := ABS(fTarget - fActual) < 0.5;
```

> **Careful:** The square root of a negative number does not exist. Check `fX >= 0.0` first.

---

## 3. Comparison operators

They ask a question about two values. **The answer is always a BOOL**: TRUE (yes) or FALSE (no).

All six at a glance, compared with 80:

| `nTemp` | `= 80` | `<> 80` | `< 80` | `> 80` | `<= 80` | `>= 80` |
|---|---|---|---|---|---|---|
| 79 | FALSE | **TRUE** | **TRUE** | FALSE | **TRUE** | FALSE |
| 80 | **TRUE** | FALSE | FALSE | FALSE | **TRUE** | **TRUE** |
| 81 | FALSE | **TRUE** | FALSE | **TRUE** | FALSE | **TRUE** |

Look at the middle row: only the value 80 itself shows the difference between `<` and `<=`.

### `=` (equal to)

**What it does:** TRUE if both values are exactly the same.

**Syntax:** `a = b` · **In C:** `==`

```iecst
IF nRecipe = 3 THEN
    sProduct := 'Bottle';
END_IF

bIsReady := sState = 'READY';           // also works with text
```

> **Careful:** two traps:

1. **Decimals:** `0.1 + 0.2` is not exactly `0.3`. Use `ABS(fA - fB) < 0.001`.
2. **Counters:** `IF nCount = 100` misses the moment if the counter jumps from 99 to 101. `>=` is safer.

### `<>` (not equal to)

**What it does:** The opposite of `=`. TRUE if the values are different.

**Syntax:** `a <> b` · **In C:** `!=`

**On a machine:** has something changed since the last cycle?

```iecst
bChanged   := nRecipe <> nRecipeOld;
nRecipeOld := nRecipe;                  // remember it for the next cycle
```

Another very common use is the check before a division: `IF nTotal <> 0 THEN`.

### `<` (less than)

**What it does:** TRUE if the left value is smaller. **Equal does not count.**

**Syntax:** `a < b`

**On a machine:** switch the pump on when the tank is nearly empty.

```iecst
IF fLevel < 20.0 THEN
    bPump := TRUE;
END_IF
```

### `>` (greater than)

**What it does:** TRUE if the left value is larger. **Equal does not count.**

**Syntax:** `a > b`

**On a machine:** overtemperature.

```iecst
bOverTemp := fTemp > 80.0;              // 80.0 is still OK, 80.1 is not
```

> **Memory aid:** the open side always points to the larger value: `5 < 9` and `9 > 5`.

### `<=` (less than or equal)

**What it does:** TRUE if the left value is smaller **or the same**.

**Syntax:** `a <= b`

**On a machine:** at most 50 kg may be loaded. Exactly 50 is allowed.

```iecst
bLoadOk := fWeight <= 50.0;
```

> **Careful:** Write `<=`, never `=<`.

### `>=` (greater than or equal)

**What it does:** TRUE if the left value is larger **or the same**.

**Syntax:** `a >= b`

**On a machine:** the box is full once 12 parts are in it.

```iecst
IF nParts >= 12 THEN
    bBoxFull := TRUE;
END_IF
```

### Checking a range

"Is the temperature between 10 and 90?" needs **two** comparisons joined with `AND`:

```iecst
bInRange  := (fTemp >= 10.0) AND (fTemp <= 90.0);
bOutside  := (fTemp < 10.0) OR (fTemp > 90.0);
```

> **Careful:** `10 < fTemp < 90` does not work in ST.

---

## 4. Logic operators

They combine BOOL values (yes/no answers) into one answer. The tables below are **truth tables**: every possible input and its result.

### `NOT` (opposite)

**What it does:** Turns the answer around.

**Syntax:** `NOT a` · **In C:** `!`

| A | NOT A |
|---|---|
| FALSE | **TRUE** |
| TRUE | FALSE |

**On a machine:** stop the machine if the door is **not** closed.

```iecst
IF NOT bDoorClosed THEN
    bMotor := FALSE;
END_IF

bLed := NOT bLed;                       // toggle: on becomes off, off becomes on
```

> **Careful:** `NOT` applies only to what comes directly after it. `NOT bA AND bB` means `(NOT bA) AND bB`. If you want to turn everything around, use brackets: `NOT (bA AND bB)`.

### `AND` (all must be TRUE)

**What it does:** TRUE only if **every** condition is TRUE. A single FALSE makes the result FALSE.

**Syntax:** `a AND b` · **In C:** `&&`

| A | B | A AND B |
|---|---|---|
| FALSE | FALSE | FALSE |
| FALSE | TRUE | FALSE |
| TRUE | FALSE | FALSE |
| TRUE | TRUE | **TRUE** |

In electrical terms: switches in **series**. Current flows only if all of them are closed.

```mermaid
flowchart LR
    P[24 V] --> S1[Switch A] --> S2[Switch B] --> L[Lamp]
```

**On a machine:** the press moves only if all three conditions are met.

```iecst
bPress := bStart AND bDoorClosed AND bOilOk;
```

> **Careful:** `AND` in ST always looks at **both** sides, unlike `&&` in C. If the right side is only safe when the left side is TRUE, use `AND_THEN`.

### `OR` (at least one TRUE)

**What it does:** TRUE if **one or more** conditions are TRUE. It is FALSE only when all are FALSE.

**Syntax:** `a OR b` · **In C:** `||`

| A | B | A OR B |
|---|---|---|
| FALSE | FALSE | FALSE |
| FALSE | TRUE | **TRUE** |
| TRUE | FALSE | **TRUE** |
| TRUE | TRUE | **TRUE** |

In electrical terms: switches in **parallel**. One closed switch is enough.

```mermaid
flowchart LR
    P[24 V] --> S1[Switch A] --> L[Lamp]
    P --> S2[Switch B] --> L
```

**On a machine:** one common alarm for several faults.

```iecst
bAlarm := bOverTemp OR bLowOil OR bMotorTrip;
```

> **Careful:** You cannot shorten the comparison. `IF nMode = 1 OR 2` is wrong. Write `IF (nMode = 1) OR (nMode = 2) THEN`.

### `XOR` (exactly one TRUE)

**What it does:** *Exclusive OR.* TRUE if the two values are **different**.

**Syntax:** `a XOR b` · **In C:** `!=` on two bools

| A | B | A XOR B |
|---|---|---|
| FALSE | FALSE | FALSE |
| FALSE | TRUE | **TRUE** |
| TRUE | FALSE | **TRUE** |
| TRUE | TRUE | FALSE |

**`OR` or `XOR`?** Only the last row differs. "Tea or coffee, you may have both" is `OR`. "Tea or coffee, only one" is `XOR`.

**On a machine:** a valve has one sensor for "open" and one for "closed". Exactly one of them must be TRUE. If both are TRUE or both are FALSE, the valve is moving or a sensor is broken.

```iecst
bValvePositionOk := bSensorOpen XOR bSensorClosed;
bStairLamp       := bSwitchDown XOR bSwitchUp;      // staircase light with two switches
```

### `AND_THEN` (AND that stops early)

**What it does:** Same truth table as `AND`. But if the left side is FALSE, the result is already certain, so the right side is **not evaluated**.

**Syntax:** `a AND_THEN b` · **In C:** `&&`

**Step by step,** with `nIndex` = 50 and an array that ends at 9:

| Code | Left side | Right side | Result |
|---|---|---|---|
| `AND` | FALSE | **is read anyway**: element 50 does not exist | reads foreign memory |
| `AND_THEN` | FALSE | skipped | FALSE, safe |

```iecst
IF ((nIndex >= 0) AND (nIndex <= 9)) AND_THEN (aData[nIndex] > 100) THEN
    bFound := TRUE;
END_IF

IF (pData <> 0) AND_THEN (pData^ > 10) THEN     // pointer check
    bOk := TRUE;
END_IF
```

**When to use it:** when the left side is a **safety check** for the right side.

### `OR_ELSE` (OR that stops early)

**What it does:** Same truth table as `OR`. If the left side is TRUE, the right side is not evaluated.

**Syntax:** `a OR_ELSE b` · **In C:** `||`

**On a machine:** no parts yet, **or** too many bad ones: do not start packing. With a normal `OR`, `nTotal` = 0 would cause a division by zero.

```iecst
IF (nTotal = 0) OR_ELSE (nBad * 100 / nTotal > 5) THEN
    bPackingAllowed := FALSE;
END_IF
```

### Combining `NOT` with `AND` and `OR`

| You write | It means | Same as |
|---|---|---|
| `NOT (bA AND bB)` | not both | `NOT bA OR NOT bB` |
| `NOT (bA OR bB)` | neither of them | `NOT bA AND NOT bB` |

When you move `NOT` into the brackets, `AND` becomes `OR` and `OR` becomes `AND`.

### All together: start/stop with self-holding

This is the most famous line in PLC programming:

```iecst
bMotor := (bStart OR bMotor) AND NOT bStop;
```

Take it apart:

1. `bStart OR bMotor`: start is pressed, **or** the motor is already running
2. `NOT bStop`: stop is **not** pressed
3. `AND`: both must be true

| Step | `bStart` | `bStop` | `bMotor` before | `bMotor` after |
|---|---|---|---|---|
| Nothing pressed | FALSE | FALSE | FALSE | FALSE |
| Start pressed | TRUE | FALSE | FALSE | **TRUE** |
| Start released | FALSE | FALSE | TRUE | **TRUE** (holds itself) |
| Stop pressed | FALSE | TRUE | TRUE | FALSE |
| Both pressed | TRUE | TRUE | FALSE | FALSE (stop wins) |

Here `bStop` is TRUE while the button is pressed. Real stop buttons are usually wired the other way round (NC contact), so that a broken wire also stops the motor.

---

## 5. Bit operators

A `BYTE` is a row of 8 switches, numbered from right to left:

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` = `2#1100_1010` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |

On `BYTE`, `WORD`, `DWORD` and `LWORD`, the words `AND`, `OR`, `XOR` and `NOT` work on **every column separately**. 1 means TRUE and 0 means FALSE, and the truth tables are the ones you already know.

The second value is often called a **mask**. It says which bits you mean. In the examples the mask is `2#0000_1111`: the four bits on the right.

### `AND` on bits: keep only some bits

**What it does:** Mask 1 = the bit stays as it is. Mask 0 = the bit becomes 0. · **In C:** `&`

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| mask | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 |
| **AND** | 0 | 0 | 0 | 0 | **1** | **0** | **1** | **0** |

```iecst
byR := byA AND 2#0000_1111;             // 2#0000_1010
```

**On a machine:** two bytes are packed into one `WORD`. Take out the lower one.

```iecst
wLow := wData AND 16#00FF;              // 16#12AB -> 16#00AB
```

**Switching bits off:** use `AND` with a 0 at that position.

```iecst
byLamps := byLamps AND 2#1111_1110;     // lamp 0 off, the others stay
```

### `OR` on bits: switch bits on

**What it does:** Mask 1 = the bit becomes 1. Mask 0 = the bit stays as it is. · **In C:** `|`

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| mask | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 |
| **OR** | 1 | 1 | 0 | 0 | **1** | **1** | **1** | **1** |

```iecst
byR     := byA OR 2#0000_1111;          // 2#1100_1111
byLamps := byLamps OR 2#0000_0100;      // lamp 2 on, the others stay
```

### `XOR` on bits: flip bits

**What it does:** Mask 1 = the bit is flipped. Mask 0 = the bit stays as it is. · **In C:** `^`

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| mask | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 |
| **XOR** | 1 | 1 | 0 | 0 | **0** | **1** | **0** | **1** |

```iecst
byR := byA XOR 2#0000_1111;             // 2#1100_0101
```

**On a machine:** which of the 8 inputs changed since the last cycle? Different bits give a 1.

```iecst
byChanged := byInputs XOR byInputsOld;
byInputsOld := byInputs;
```

### `NOT` on bits: flip all bits

**What it does:** Every 0 becomes 1 and every 1 becomes 0. No mask is needed. · **In C:** `~`

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| **NOT** | 0 | 0 | 1 | 1 | 0 | 1 | 0 | 1 |

```iecst
byR := NOT byA;                         // 2#0011_0101
```

**Which one do I need?**

| I want to... | Operator | Mask has a 1 at |
|---|---|---|
| read some bits | `AND` | the bits I want to read |
| switch bits off | `AND` | all bits that must **stay** |
| switch bits on | `OR` | the bits I want on |
| flip bits | `XOR` | the bits I want to flip |

### `SHL` (shift left)

**What it does:** Moves all bits to the left. Zeros come in on the right. Bits that fall out on the left are **lost**.

**Syntax:** `result := SHL(value, places);` · **In C:** `<<`

```text
0000 0101     5
0000 1010    10     SHL 1
0001 0100    20     SHL 2
0010 1000    40     SHL 3
```

Each place to the left **doubles** the value, as long as no 1 falls out.

```iecst
byR := 2#0000_0101;
byR := SHL(byR, 2);                     // 2#0001_0100 = 20
```

**On a machine:** join two bytes into one `WORD`.

```iecst
// byHigh = 16#12, byLow = 16#AB
wData := SHL(BYTE_TO_WORD(byHigh), 8) OR BYTE_TO_WORD(byLow);   // 16#12AB
```

> **Careful:** The **input type** decides how much room there is. That is why the byte is converted to `WORD` first:

| Call | Input type | Result |
|---|---|---|
| `SHL(byValue, 2)`, `byValue` = `16#45` | `BYTE` | `16#14` (a 1 was lost) |
| `SHL(wValue, 2)`, `wValue` = `16#0045` | `WORD` | `16#0114` |

Do not shift by more places than the type has bits. What happens then depends on the controller.

### `SHR` (shift right)

**What it does:** Moves all bits to the right. Zeros come in on the left. Bits that fall out on the right are lost.

**Syntax:** `result := SHR(value, places);` · **In C:** `>>`

```text
0010 1000    40
0001 0100    20     SHR 1
0000 1010    10     SHR 2
0000 0101     5     SHR 3
```

Each place to the right **halves** the value.

**On a machine:** take the upper byte out of a `WORD`.

```iecst
byHigh := WORD_TO_BYTE(SHR(wData, 8));  // 16#12AB -> 16#12
```

> **Careful:** Shift only `BYTE`, `WORD`, `DWORD` or `LWORD`. With signed types such as `INT`, the sign bit gives confusing results.

### `ROL` (rotate left)

**What it does:** Like `SHL`, but nothing is lost. The bit that falls out on the left comes back in on the **right**, like a wheel.

**Syntax:** `result := ROL(value, places);`

```text
1000 0001
0000 0011     ROL 1
0000 0110     ROL 2
```

**On a machine:** a running light: one of 8 lamps is on and moves every 500 ms.

```iecst
PROGRAM P_RunningLight
VAR
    fbStep  : TON;
    byLamps : BYTE := 2#0000_0001;
END_VAR
// ---------- Implementation ----------
fbStep(IN := NOT fbStep.Q, PT := T#500MS);
IF fbStep.Q THEN
    byLamps := ROL(byLamps, 1);
END_IF
```

### `ROR` (rotate right)

**What it does:** The same in the other direction. The bit that falls out on the right comes back in on the **left**.

**Syntax:** `result := ROR(value, places);`

```text
1000 0001
1100 0000     ROR 1
0110 0000     ROR 2
```

To make the running light go backwards, replace `ROL` with `ROR`.

| | Bit that falls out | Bit that comes in |
|---|---|---|
| `SHL`, `SHR` | lost | 0 |
| `ROL`, `ROR` | comes back | the one that fell out |

### `.0`, `.1`, `.2` ... (a single bit)

**What it does:** Reads or writes **one** bit. Write a dot and the bit number after the variable. Bit 0 is on the far right.

**Syntax:** `variable.number` · **In C:** `(w >> 3) & 1`

```iecst
bFault     := wStatus.3;                // read bit 3
wControl.0 := TRUE;                     // switch bit 0 on
wControl.0 := FALSE;                    // switch bit 0 off
wControl.5 := NOT wControl.5;           // flip bit 5
```

**For one bit, this is the easiest way.** Use masks when you need several bits at once.

> **Careful:** The number must be fixed. `wStatus.nBit` with a normal variable does not work.

---

## 6. Selection operators

They **pick** one value out of several. You could write the same with `IF` or `CASE`, but this is shorter.

### `SEL` (choose 1 of 2)

**What it does:** Looks at a BOOL and picks one of two values.

**Syntax:** `result := SEL(condition, valueIfFALSE, valueIfTRUE);` · **In C:** `c ? x : y`

```iecst
fSpeed := SEL(bFastMode, 10.0, 50.0);
```

| `bFastMode` | `fSpeed` |
|---|---|
| FALSE | 10.0 (the first value) |
| TRUE | 50.0 (the second value) |

The same with `IF`:

```iecst
IF bFastMode THEN
    fSpeed := 50.0;
ELSE
    fSpeed := 10.0;
END_IF
```

> **Careful:** **The FALSE value comes first**, the opposite of `? :` in C. Memory aid: FALSE = 0 = first, TRUE = 1 = second.

### `MUX` (choose 1 of many)

**What it does:** Picks a value by its number. **Counting starts at 0.**

**Syntax:** `result := MUX(number, value0, value1, value2, ...);`

```iecst
nTemp := MUX(nRecipe, 180, 200, 220);
```

| `nRecipe` | `nTemp` |
|---|---|
| 0 | 180 |
| 1 | 200 |
| 2 | 220 |
| 3 or more | 220 (the last value) |

**On a machine:** an oven with three recipes, each with its own temperature.

> **Careful:** A number that is too large gives you the last value **without any error**. Check the number first if that could be dangerous.

### `MIN` (the smaller one)

**What it does:** Compares two values and gives the **smaller** one.

**Syntax:** `result := MIN(a, b);`

```iecst
nR := MIN(17, 5);                       // 5
nR := MIN(MIN(17, 5), 9);               // 5, the smallest of three
```

**On a machine:** the speed must never go **above** 1500, whatever is requested.

```iecst
fSpeed := MIN(fRequested, 1500.0);      // 2000.0 -> 1500.0, 800.0 -> 800.0
```

### `MAX` (the larger one)

**What it does:** Compares two values and gives the **larger** one.

**Syntax:** `result := MAX(a, b);`

```iecst
nR := MAX(17, 5);                       // 17
```

**On a machine:** remember the highest temperature of the day (peak value).

```iecst
fPeakTemp := MAX(fPeakTemp, fTemp);
```

> **Careful:** this sounds the wrong way round, but it is correct: for an **upper** limit you need `MIN`, for a **lower** limit you need `MAX`.

### `LIMIT` (keep within limits)

**What it does:** Keeps a value between a minimum and a maximum. It does the job of `MIN` and `MAX` in one step.

**Syntax:** `result := LIMIT(minimum, value, maximum);`

| Call | Result | Why |
|---|---|---|
| `LIMIT(0, -5, 100)` | 0 | too small, so the minimum |
| `LIMIT(0, 60, 100)` | 60 | within the limits, unchanged |
| `LIMIT(0, 120, 100)` | 100 | too large, so the maximum |

**On a machine:** the operator types 9999 on the HMI. The motor still gets a safe value.

```iecst
fSetSpeed := LIMIT(0.0, fHmiSpeed, 1500.0);
```

> **Careful:** The value goes in the **middle**: minimum, value, maximum.

---

## 7. Precedence: which one is calculated first?

When a line has several operators, TwinCAT follows a fixed order. As in maths, multiplication comes before addition.

| Order | Operator |
|---|---|
| 1 | `( )` |
| 2 | Function call |
| 3 | `EXPT` |
| 4 | `-` (minus sign), `NOT` |
| 5 | `*` `/` `MOD` |
| 6 | `+` `-` |
| 7 | `<` `>` `<=` `>=` |
| 8 | `=` `<>` |
| 9 | `AND` `AND_THEN` |
| 10 | `XOR` `OR` `OR_ELSE` |

Operators on the same level are calculated from left to right.

**Example 1:** `2 + 3 * 4`

1. `3 * 4 = 12`
2. `2 + 12 = 14`, not 20

**Example 2:** `bA OR bB AND bC`

`AND` comes before `OR`, so this means `bA OR (bB AND bC)`.

**Example 3:** `NOT bA AND bB`

`NOT` comes first and applies only to `bA`, so this means `(NOT bA) AND bB`.

> **The simple rule:** when in doubt, use brackets. They cost nothing and everyone can read the line.

## 8. Practice

Work out the answers first, then open the solution. `nA` = 10, `nB` = 3, `bX` = TRUE, `bY` = FALSE.

1. `nA / nB`
2. `nA MOD nB`
3. `nA + nB * 2`
4. `bX AND bY`
5. `bX OR bY`
6. `bX XOR bX`
7. `NOT bX OR bY`
8. `(nA > 5) AND (nB <> 3)`
9. `SEL(bX, 1, 2)`
10. `LIMIT(0, nA, 8)`

<details>
<summary>Solution</summary>

| # | Answer | Why |
|---|---|---|
| 1 | `3` | the decimal part is dropped |
| 2 | `1` | 10 = 3 * 3 + 1 |
| 3 | `16` | multiplication first |
| 4 | `FALSE` | both must be TRUE |
| 5 | `TRUE` | one is enough |
| 6 | `FALSE` | both are the same |
| 7 | `FALSE` | (FALSE) OR FALSE |
| 8 | `FALSE` | TRUE AND FALSE |
| 9 | `2` | condition is TRUE, so the second value |
| 10 | `8` | 10 is above the maximum |

</details>

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/07-operators/~quiz). You see at once whether an answer is right, and why.

---

[← 6. Data types, one by one](06-data-types.md) | [All chapters](README.md) | [8. Type conversion →](08-type-conversion.md)
