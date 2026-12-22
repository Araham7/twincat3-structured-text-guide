# Structured Text (ST) for TwinCAT 3: From Basics to Advanced

**🌐 Language:** **English** | [Hinglish](README.hinglish.md)

This guide is for people who **already know C** and now want to learn **Structured Text in TwinCAT 3**. Each topic starts with a comparison to C, then shows the ST code, then points out the mistakes C programmers often make.

> **How to read this:** Go through Parts 1 to 3 in order, and type every example into TwinCAT and run it (do not copy-paste). Read Parts 4 and 5 once you can write a state machine on your own.

---

## Table of Contents

**Part 1: Foundation**
1. [The biggest mindset change: the scan cycle](#1-the-biggest-mindset-change-the-scan-cycle)
2. [TwinCAT 3 setup and your first program](#2-twincat-3-setup-and-your-first-program)
3. [C vs ST cheat sheet](#3-c-vs-st-cheat-sheet)
4. [Comments](#4-comments)
5. [Variables](#5-variables)
6. [Data types, one by one](#6-data-types-one-by-one)
7. [Operators, one by one](#7-operators-one-by-one)
8. [Type conversion](#8-type-conversion)

**Part 2: Core Language**

9. [IF and CASE](#9-if-and-case)
10. [Loops](#10-loops)
11. [Arrays](#11-arrays)
12. [STRUCT, ENUM, UNION, ALIAS](#12-struct-enum-union-alias)
13. [Strings](#13-strings)

**Part 3: PLC Programming**

14. [PROGRAM, FUNCTION, FUNCTION_BLOCK](#14-program-function-function_block)
15. [Variable scopes: all the VAR types](#15-variable-scopes-all-the-var-types)
16. [Timers, counters, edge detection](#16-timers-counters-edge-detection)
17. [I/O mapping](#17-io-mapping)
18. [State machines: the most important pattern](#18-state-machines-the-most-important-pattern)
19. [Analog scaling, filtering and PID](#19-analog-scaling-filtering-and-pid)

**Part 4: Advanced**

20. [Pointers and references](#20-pointers-and-references)
21. [Object-Oriented Programming](#21-object-oriented-programming)
22. [FB_init, FB_exit and Online Change](#22-fb_init-fb_exit-and-online-change)
23. [Memory alignment](#23-memory-alignment)
24. [Persistent data](#24-persistent-data)
25. [Multi-tasking](#25-multi-tasking)
26. [Error handling](#26-error-handling)
27. [Motion control basics](#27-motion-control-basics)

**Part 5: Becoming a Professional**

28. [Debugging](#28-debugging)
29. [Naming and coding style](#29-naming-and-coding-style)
30. [Top 15 mistakes C programmers make](#30-top-15-mistakes-c-programmers-make)
31. [Practice exercises with solutions](#31-practice-exercises-with-solutions)
32. [Final project: Conveyor Sorting Station](#32-final-project-conveyor-sorting-station)
33. [8-week learning plan](#33-8-week-learning-plan)
34. [References](#34-references)

---

# Part 1: Foundation

## 1. The biggest mindset change: the scan cycle

In C, `main()` runs once and you write `while(1)` yourself. In a PLC, **the runtime calls your program again and again** at a fixed interval (for example, every 10 ms).

```mermaid
flowchart TD
    A[Task starts, every 10 ms] --> B[Read inputs]
    B --> C[Run MAIN once, from top to bottom]
    C --> D[Write outputs]
    D --> E[Wait for the next cycle]
    E --> A
```

In C terms, TwinCAT does something like this internally:

```c
while (1) {
    read_inputs();
    MAIN();              // this is the only part you write
    write_outputs();
    wait_for_next_tick();
}
```

### Four direct consequences

1. **Never write `while(1)`.** The cycle would never finish and the PLC would hang.
2. **There is no `delay()` or `sleep()`.** For timing you use a timer (`TON`), which you call every cycle to ask "is the time up yet?"
3. **Variables in a PROGRAM keep their value** until the next cycle, like `static` variables in C.
4. **Inputs do not change in the middle of a cycle.** The value read at the start of the cycle stays the same for the whole cycle.

### Example: LED blink

Arduino/C style (**wrong** in a PLC):

```c
while (1) {
    led = !led;
    delay(500);
}
```

ST style (**correct**):

```iecst
PROGRAM MAIN
VAR
    fbTimer : TON;
    bLed    : BOOL;
END_VAR
// ---------- Implementation ----------
fbTimer(IN := NOT fbTimer.Q, PT := T#500MS);

IF fbTimer.Q THEN
    bLed := NOT bLed;
END_IF
```

Nothing blocks here. Every 10 ms the program comes in, checks the timer and leaves. Once this concept clicks, you are halfway to understanding PLC programming.

> **Remember:** In C you think "do this, then do that". In a PLC you think "what should be happening **right now**?"

---

## 2. TwinCAT 3 setup and your first program

### Essential terms

| Term | Meaning |
|---|---|
| **XAE** | The engineering side, where you write code (Visual Studio shell) |
| **XAR** | The runtime, where the code runs in real time |
| **POU** | Program Organization Unit: PROGRAM, FUNCTION or FUNCTION_BLOCK |
| **DUT** | Data Unit Type: STRUCT, ENUM, UNION, ALIAS |
| **GVL** | Global Variable List |
| **Task** | Calls a POU at a fixed cycle time |

### Steps to create a project

1. **File > New > Project > TwinCAT XAE Project**
2. In Solution Explorer, right-click **PLC** and choose **Add New Item > Standard PLC Project**
3. Open **POUs > MAIN**
4. Write your code, then **Build**
5. Choose **Activate Configuration** and restart in Run mode. If it asks for a trial license, generate one.
6. **PLC > Login**, then **Start (F5)**

### The editor has two windows

```mermaid
flowchart TD
    subgraph POU[One POU, for example MAIN]
        D[Top: declaration window<br/>PROGRAM MAIN, VAR, END_VAR]
        I[Bottom: implementation window<br/>The actual logic]
    end
    D --> I
```

The code blocks in this guide show both parts together. **Everything above the `// ---------- Implementation ----------` line goes in the declaration window**, and everything below it goes in the implementation window.

### Your first program

```iecst
PROGRAM MAIN
VAR
    nCounter : UDINT;
END_VAR
// ---------- Implementation ----------
nCounter := nCounter + 1;
```

Log in and watch: `nCounter` keeps increasing, because the program runs in every cycle. In C this line would run only once.

---

## 3. C vs ST cheat sheet

| Task | C | Structured Text |
|---|---|---|
| Assignment | `a = 5;` | `a := 5;` |
| Equal check | `a == b` | `a = b` |
| Not equal | `a != b` | `a <> b` |
| Logical AND / OR / NOT | `&&` `\|\|` `!` | `AND` `OR` `NOT` |
| Short-circuit AND / OR | `&&` `\|\|` | `AND_THEN` `OR_ELSE` |
| Bitwise AND / OR / XOR | `&` `\|` `^` | `AND` `OR` `XOR` |
| Bitwise NOT | `~a` | `NOT a` |
| Shift | `a << 2`, `a >> 2` | `SHL(a, 2)`, `SHR(a, 2)` |
| Modulo | `a % b` | `a MOD b` |
| Increment | `a++;` | `a := a + 1;` |
| Compound | `a += 5;` | `a := a + 5;` |
| Ternary | `c ? x : y` | `SEL(c, y, x)` (the order is reversed!) |
| Power | `pow(a, b)` | `EXPT(a, b)` |
| Block | `{ }` | `IF ... END_IF` etc. |
| Single line comment | `// text` | `// text` |
| Block comment | `/* text */` | `(* text *)` |
| Hex | `0xFF` | `16#FF` |
| Binary | `0b1010` | `2#1010` |
| String | `"hello"` | `'hello'` |
| Array | `int a[10];` | `a : ARRAY[0..9] OF INT;` |
| Struct access | `s.x` | `s.x` |
| Pointer declare | `int *p;` | `p : POINTER TO INT;` |
| Address | `&x` | `ADR(x)` |
| Dereference | `*p` | `p^` |
| Member via pointer | `p->x` | `p^.x` |
| sizeof | `sizeof(x)` | `SIZEOF(x)` |
| NULL | `NULL` | `0` |
| switch | `switch / case / break` | `CASE / END_CASE` (no break) |
| do-while | `do {} while(c);` | `REPEAT ... UNTIL NOT c END_REPEAT` |
| break / continue | `break;` `continue;` | `EXIT;` `CONTINUE;` |
| return | `return x;` | `FunctionName := x; RETURN;` |
| typedef | `typedef int T;` | `TYPE T : INT; END_TYPE` |
| const | `const int N = 5;` | Declare in `VAR CONSTANT` |

### Three things to memorize right away

- **ST is case-insensitive.** `Motor`, `motor` and `MOTOR` are the same variable.
- **Every statement ends with `;`**.
- **`:=` assigns, `=` compares.** Writing `a = 5;` does not assign anything.

---

## 4. Comments

Comments are ignored by the compiler. TwinCAT 3 supports both single-line and multi-line comments.

| Type | C | Structured Text |
|---|---|---|
| Single line | `// text` | `// text` |
| Multi-line | `/* text */` | `(* text *)` |

```iecst
PROGRAM P_Comments
VAR
    nCount : INT;       // single-line comment
    nMax   : INT := 10; (* this style also works on one line *)
END_VAR
// ---------- Implementation ----------
// Single-line comment: ends at the end of the line
nCount := nCount + 1;

(* Multi-line comment:
   it can span as many lines as you like *)
IF nCount > nMax THEN
    nCount := 0;
END_IF
```

### Keyboard shortcuts

| Action | Shortcut |
|---|---|
| Comment out the selection | `Ctrl+K`, then `Ctrl+C` |
| Uncomment the selection | `Ctrl+K`, then `Ctrl+U` |

1. Select the line or lines you want to comment out.
2. Hold `Ctrl`, press `K`, then press `C`.

The same shortcut works for one line or many. You can also find the command in the menu under **Edit > Advanced**.

### Nested comments

In C, a `/* */` comment cannot contain another one. In TwinCAT, `(* *)` comments can be nested:

```iecst
(* outer comment
   (* inner comment *)
   still part of the outer comment *)
nCount := 0;
```

### Which one should you use?

- **Prefer `//`**, even for several lines. If the closing `*)` is deleted by mistake, the code after it can become part of the comment.
- Use `(* *)` for a long description, or to comment out part of a line.
- Explain **why** the code does something. The code already says **what** it does.
- Do not leave old code commented out forever. Keep the history in Git instead.

> **Note:** `///` is used for documentation comments, for example when you document a library.

---

## 5. Variables

In C you write `int x = 5;`. In ST **the name comes first and the type after it**:

```iecst
VAR
    nCount    : INT := 5;       // int16_t nCount = 5;
    fSpeed    : LREAL := 12.5;  // double fSpeed = 12.5;
    bRunning  : BOOL;           // default FALSE
END_VAR
```

If you give no initial value, a variable starts as **0 / FALSE / an empty string**. You do not get garbage values as in C.

### How to read a declaration

```iecst
VAR
    fMotorSpeed : LREAL := 100.0;   // rpm
END_VAR
```

| Part | Here | Meaning |
|---|---|---|
| Prefix | `f` | Tells you the data type (`f` = floating point) |
| Name | `MotorSpeed` | Tells you what the variable is for |
| `:` | `:` | Separates the name from the type |
| Type | `LREAL` | Data type |
| `:=` value | `100.0` | Initial value (optional) |
| `;` | `;` | Ends the declaration (required) |
| Comment | `// rpm` | Unit or purpose (optional, but useful) |

### Why do names start with `b`, `n`, `f`...?

You will see names like `bRunning`, `nCount` and `fSpeed` everywhere in TwinCAT code. The first letters are a **prefix that shows the data type**. Beckhoff recommends this style in its PLC programming conventions, and this guide follows it too.

**It is a convention, not a rule of the language.** The compiler also accepts `Running` or `speed`. The prefix is there to help people:

```iecst
IF bStart AND (nCount > 10) THEN    // you can see at once: BOOL, integer
    fSpeed := 50.0;                 // floating point
END_IF
```

| Prefix | Type | Example |
|---|---|---|
| `b` | BOOL | `bRunning : BOOL;` |
| `n` | Integers | `nCount : DINT;` |
| `f` | REAL, LREAL | `fSpeed : LREAL;` |
| `s` | STRING | `sName : STRING;` |
| `t` | TIME, LTIME | `tDelay : TIME;` |
| `a` | ARRAY | `aTemp : ARRAY[0..9] OF REAL;` |
| `st` | STRUCT instance | `stMotor : ST_Motor;` |
| `e` | ENUM instance | `eState : E_State;` |
| `fb` | FUNCTION_BLOCK instance | `fbTimer : TON;` |
| `c` | Constant | `cMaxSpeed : LREAL := 1500.0;` |

The full list is in [Section 29](#29-naming-and-coding-style).

**How to build a name:**

1. Write the prefix in lowercase: `f`
2. Start each word after it with a capital letter: `MotorSpeed`
3. Put them together: `fMotorSpeed`

> **Do not mix these up:** `ST_Motor` (capital prefix with an underscore) is a **type**. `stMotor` (lowercase prefix) is a **variable** of that type. The same goes for `FB_Motor` and `fbMotor`, and for `E_State` and `eState`.

You will also see other styles, for example `iCount` or `xStart`, in older projects and on other PLC brands. When you work in an existing project, follow the style it already uses.

### Rules the compiler does enforce

| Rule | Wrong | Correct |
|---|---|---|
| Only letters, digits and `_` | `motor-speed` | `fMotorSpeed` |
| No digit at the start | `2ndMotor` | `bMotor2` |
| No spaces | `motor speed` | `fMotorSpeed` |
| No keywords as names | `INT`, `IF` | `nValue` |

- Upper and lower case do not matter: `nCount` and `NCOUNT` are the same variable.
- Avoid `__` (double underscore) in names, because TwinCAT uses it internally.

### Constants

```iecst
VAR CONSTANT
    cMaxSpeed  : LREAL := 1500.0;
    cNumMotors : INT   := 4;
END_VAR
VAR
    aSpeed : ARRAY[1..cNumMotors] OF LREAL;  // array size from a constant
END_VAR
```

---

## 6. Data types, one by one

A data type tells TwinCAT two things: **what kind of value** a variable holds, and **how much memory** it needs. This chapter explains every type on its own.

### First: what are bits and bytes?

- A **bit** is the smallest piece of memory. It is either `0` or `1`.
- **8 bits = 1 byte.**
- With more bits you can store bigger numbers. With `n` bits you can store `2^n` different values: 8 bits give 256 values, 16 bits give 65536.

Each bit has a weight. Here is the number 13 in 8 bits:

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| Weight | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
| Value | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 1 |

`8 + 4 + 1 = 13`, so in binary 13 is `2#0000_1101`.

### Signed and unsigned

- **Signed** types can be negative or positive: `SINT`, `INT`, `DINT`, `LINT`.
- **Unsigned** types start at 0 and cannot be negative: `USINT`, `UINT`, `UDINT`, `ULINT`. The `U` stands for *unsigned*.

Both use the same memory. An unsigned type does not spend half its values on negative numbers, so its maximum is about twice as high.

**How to read the names:** `S` = short (8 bit), no letter = 16 bit, `D` = double (32 bit), `L` = long (64 bit). `U` in front = unsigned.

### BOOL

| Size | Range | In C |
|---|---|---|
| 8 bit | TRUE / FALSE | `bool` |

**What is it?** Only two values: `TRUE` (on, yes, 1) or `FALSE` (off, no, 0). Think of a light switch.

```iecst
PROGRAM P_TypeBool
VAR
    bButton : BOOL;
    bLamp   : BOOL := FALSE;
END_VAR
// ---------- Implementation ----------
bLamp := bButton;
```

**When to use it:** Buttons, sensors, relays, lamps, and any yes/no question.

> **Careful:** A BOOL needs only one bit of information, but it occupies a full byte in memory.

### SINT

| Size | Range | In C |
|---|---|---|
| 8 bit | -128 to 127 | `int8_t` |

**What is it?** A very small whole number that can be negative. *Short integer.*

```iecst
VAR
    nOutdoorTemp : SINT := -15;
END_VAR
```

**When to use it:** Small values with a sign, mostly when a device sends exactly 8 bits.

### USINT

| Size | Range | In C |
|---|---|---|
| 8 bit | 0 to 255 | `uint8_t` |

**What is it?** A very small whole number that is never negative.

```iecst
VAR
    nPercent : USINT := 75;
END_VAR
```

**When to use it:** Percentages, station numbers, small counters.

> **Careful:** 255 + 1 wraps around to 0.

### INT

| Size | Range | In C |
|---|---|---|
| 16 bit | -32768 to 32767 | `int16_t` |

**What is it?** The normal small whole number in a PLC.

```iecst
VAR
    nAnalogRaw : INT;
    nOffset    : INT := -250;
END_VAR
```

**When to use it:** Raw values from analog terminals, loop counters, small quantities.

> **Careful:** In C on a PC, `int` is normally 32-bit. Here `INT` is only 16-bit, so 40000 does not fit.

### UINT

| Size | Range | In C |
|---|---|---|
| 16 bit | 0 to 65535 | `uint16_t` |

**What is it?** Same size as `INT`, but never negative.

```iecst
VAR
    nPortNumber : UINT := 48898;
END_VAR
```

**When to use it:** Port numbers, IDs, register values from fieldbus devices.

### DINT

| Size | Range | In C |
|---|---|---|
| 32 bit | -2147483648 to 2147483647 | `int32_t` |

**What is it?** A large whole number with a sign. *Double integer.* This is the closest match to `int` in C.

```iecst
VAR
    nEncoderPos : DINT := -1250000;
END_VAR
```

**When to use it:** Encoder positions, calculations, and whenever you are not sure which integer to pick.

### UDINT

| Size | Range | In C |
|---|---|---|
| 32 bit | 0 to 4294967295 | `uint32_t` |

**What is it?** A large whole number that is never negative.

```iecst
VAR
    nTotalParts : UDINT;
    nErrorId    : UDINT := 16#745;
END_VAR
```

**When to use it:** Production counters and error codes.

> **Careful:** 0 - 1 does not give -1. It wraps to 4294967295.

### LINT / ULINT

| Size | Range | In C |
|---|---|---|
| 64 bit | LINT: -2^63 to 2^63 - 1<br/>ULINT: 0 to 2^64 - 1 | `int64_t` / `uint64_t` |

**What is it?** Extremely large whole numbers.

```iecst
VAR
    nTimestampNs : ULINT;
    nEnergyTotal : LINT;
END_VAR
```

**When to use it:** Timestamps in nanoseconds, very large totals.

### REAL

| Size | Range | In C |
|---|---|---|
| 32 bit | ±3.4E38 | `float` |

**What is it?** A number with a decimal point. It is accurate to about 7 digits.

```iecst
VAR
    fTemperature : REAL := 25.5;
END_VAR
```

**When to use it:** Temperatures, pressures and other sensor values.

> **Careful:** Write `25.0`, not just `25`, so that everyone can see it is a decimal number.

### LREAL

| Size | Range | In C |
|---|---|---|
| 64 bit | ±1.8E308 | `double` |

**What is it?** Like `REAL`, but accurate to about 15 digits.

```iecst
VAR
    fPosition : LREAL := 1234.56789;
END_VAR
```

**When to use it:** Motion control, axis positions, exact calculations.

> **Careful:** Never compare decimals with `=`. Because of rounding, `0.1 + 0.2` is not exactly `0.3`. Use `ABS(fA - fB) < 0.001` instead.

### BYTE

| Size | Range | In C |
|---|---|---|
| 8 bit | 16#00 to 16#FF | `uint8_t` |

**What is it?** A group of 8 bits. Here you care about the **individual bits**, not about a number. Think of a panel with 8 switches.

```iecst
VAR
    byLamps : BYTE := 2#0000_0101;
END_VAR
```

**When to use it:** 8 lamps or valves at once, raw data from serial communication.

> **Careful:** `2#0000_0101` means that bit 0 and bit 2 are on and the rest are off. Count from the right, starting at 0.

### WORD

| Size | Range | In C |
|---|---|---|
| 16 bit | 16#0000 to 16#FFFF | `uint16_t` |

**What is it?** A group of 16 bits.

```iecst
PROGRAM P_TypeWord
VAR
    wStatus : WORD;
    bReady  : BOOL;
    bFault  : BOOL;
END_VAR
// ---------- Implementation ----------
bReady := wStatus.0;
bFault := wStatus.3;
```

**When to use it:** Status word and control word of a drive. Each bit has its own meaning, which you find in the drive manual.

### DWORD / LWORD

| Size | Range | In C |
|---|---|---|
| 32 bit / 64 bit | 16#0 to 16#FFFF_FFFF<br/>16#0 to 16#FFFF_FFFF_FFFF_FFFF | `uint32_t` / `uint64_t` |

**What is it?** Groups of 32 and 64 bits. *Double word* and *long word.*

```iecst
VAR
    dwAlarmBits : DWORD := 16#0000_0001;
END_VAR
```

**When to use it:** When you need many flags in one variable.

### Time and date types: the big picture

TwinCAT has several time types. Beginners mix them up, so ask one question first:

- **How long?** (a duration, like a stopwatch): `TIME`, `LTIME`
- **When?** (a calendar or a clock on the wall): `DATE`, `TOD`, `DT`

```mermaid
flowchart TD
    Q[What do I want to store?] --> A[How long?]
    Q --> B[When?]
    A --> A1[TIME<br/>steps of 1 ms]
    A --> A2[LTIME<br/>steps of 1 ns]
    B --> B1[DATE<br/>only the date]
    B --> B2[TOD<br/>only the clock time]
    B --> B3[DT<br/>date and clock time]
```

| Type | Stores | Prefix | Example | Smallest step | Size |
|---|---|---|---|---|---|
| `TIME` | Duration | `T#` | `T#5S` | 1 ms | 32 bit |
| `LTIME` | Very precise duration | `LTIME#` | `LTIME#250US` | 1 ns | 64 bit |
| `DATE` | Date | `D#` | `D#2026-12-22` | 1 day | 32 bit |
| `TOD` | Time of day | `TOD#` | `TOD#08:30:00` | 1 ms | 32 bit |
| `DT` | Date and time of day | `DT#` | `DT#2026-12-22-09:30:00` | 1 s | 32 bit |

> **Careful:** `TIME` = how long. `TOD` = what time it is. `TOD` is short for `TIME_OF_DAY`, and `DT` is short for `DATE_AND_TIME`.

### TIME

| Size | Range | In C |
|---|---|---|
| 32 bit | T#0ms to T#49d17h2m47s295ms | - |

**What is it?** A **duration**, for example "5 seconds". The smallest step is 1 ms. It is not the time on the clock.

**In short:**

```iecst
VAR
    tDelay : TIME := T#5S;
    tShort : TIME := T#250MS;
    tMixed : TIME := T#1H30M;
END_VAR
```

**How to write it:** `T#` (or `TIME#`), then a number and a unit.

| Unit | Meaning | Example |
|---|---|---|
| `d` | days | `T#2D` |
| `h` | hours | `T#5H` |
| `m` | minutes | `T#10M` |
| `s` | seconds | `T#5S` |
| `ms` | milliseconds | `T#250MS` |

> **Careful:** `M` means minutes and `MS` means milliseconds. `T#5M` is 5 minutes, not 5 milliseconds.

**Correct examples:**

```iecst
VAR
    tZero     : TIME := T#0MS;                  // the smallest value
    tFive     : TIME := T#5S;                   // 5 seconds
    tOneHalf  : TIME := T#1S500MS;              // 1.5 seconds
    tMovie    : TIME := T#1H30M;                // 1 hour 30 minutes
    tAllUnits : TIME := T#2D4H15M30S100MS;      // all units together
    tLongForm : TIME := TIME#5S;                // the long prefix
    tSmall    : TIME := t#5s;                   // lowercase also works
    tHundred  : TIME := T#100S;                 // 1 minute 40 seconds
    tNinety   : TIME := T#90M;                  // 1 hour 30 minutes
    tMaximum  : TIME := T#49D17H2M47S295MS;     // the largest value
END_VAR
```

**Wrong examples:**

| Wrong | Why | Correct |
|---|---|---|
| `T#5M68S` | A smaller unit is over its limit (seconds only go to 59) | `T#6M8S` |
| `T#30M1H` | Wrong order | `T#1H30M` |
| `T#-5S` | A duration cannot be negative | `T#5S` |
| `5S` | `T#` is missing | `T#5S` |

**Two rules to remember:**

1. The order is always `d` → `h` → `m` → `s` → `ms`. You may leave units out.
2. Only the **first (largest) unit you write** may go over its limit. That is why `T#100S` is fine but `T#5M68S` is not.

**When to use it:** Timers (`TON`, `TOF`, `TP`), delays and timeouts. This is the time type you will use most.

**Example: start a motor after 5 seconds**

```iecst
PROGRAM P_TimeDelay
VAR
    bStart     : BOOL;
    bMotor     : BOOL;
    fbDelay    : TON;
    tDelay     : TIME := T#5S;
    tRemaining : TIME;
END_VAR
// ---------- Implementation ----------
fbDelay(IN := bStart, PT := tDelay);
bMotor     := fbDelay.Q;                // ON once bStart has been TRUE for 5 s
tRemaining := tDelay - fbDelay.ET;      // time left, useful for an HMI
```

> **Careful:** A timer is only checked when your program runs. With a 10 ms task, `T#15MS` is noticed only at the next cycle, after about 20 ms.

### LTIME

| Size | Range | In C |
|---|---|---|
| 64 bit | 0 to about 584 years | - |

**What is it?** Also a duration, but far more precise.

**In short:**

```iecst
VAR
    tPrecise : LTIME := LTIME#1MS500US;
END_VAR
```

It has two extra units:

| Unit | Meaning | How small is it? |
|---|---|---|
| `us` | microsecond | 1 ms = 1000 us |
| `ns` | nanosecond | 1 us = 1000 ns |

```iecst
VAR
    tPulse    : LTIME := LTIME#500NS;
    tShort    : LTIME := LTIME#250US;
    tPrecise  : LTIME := LTIME#1MS500US;            // 1.5 ms
    tMixed    : LTIME := LTIME#1S2MS3US4NS;
    tAllUnits : LTIME := LTIME#1D2H3M4S5MS6US7NS;
    tMaximum  : LTIME := LTIME#213503D23H34M33S709MS551US615NS;     // about 584 years
END_VAR
```

The order and limit rules are the same as for `TIME`.

**When to use it:** Exact time measurement and very fast processes. The matching timers are `LTON`, `LTOF` and `LTP`. For normal delays, `TIME` is enough.

### DATE

| Size | Range | In C |
|---|---|---|
| 32 bit | D#1970-01-01 to D#2106-02-07 | - |

**What is it?** Only a calendar date, without a clock time.

**In short:**

```iecst
VAR
    dInstalled : DATE := D#2026-12-22;
END_VAR
```

**How to write it:** `D#YEAR-MONTH-DAY` or `DATE#...`

```iecst
VAR
    dEarliest  : DATE := D#1970-01-01;          // the earliest date
    dInstalled : DATE := D#2026-12-22;
    dLongForm  : DATE := DATE#2026-12-22;       // the long prefix
    dLatest    : DATE := D#2106-02-07;          // the last possible date
END_VAR
```

> **Careful:** `D#22-12-2026` is wrong. The year comes first.

**When to use it:** Installation date, next maintenance date.

### TIME_OF_DAY (TOD)

| Size | Range | In C |
|---|---|---|
| 32 bit | TOD#00:00:00 to TOD#23:59:59.999 | - |

**What is it?** The time on the clock, without a date.

**In short:**

```iecst
VAR
    tdShiftFrom : TOD := TOD#08:30:00;
END_VAR
```

**How to write it:** `TOD#HOUR:MINUTE:SECOND`, on a 24-hour clock

```iecst
VAR
    tdMidnight : TOD := TOD#00:00:00;           // 12 at night
    tdMorning  : TOD := TOD#08:30:00;           // 8:30 in the morning
    tdEvening  : TOD := TOD#20:30:00;           // 8:30 in the evening
    tdExact    : TOD := TOD#15:36:30.123;       // with milliseconds
    tdLast     : TOD := TOD#23:59:59.999;       // the last moment of the day
    tdLongForm : TIME_OF_DAY := TIME_OF_DAY#08:30:00;
END_VAR
```

| Wrong | Why | Correct |
|---|---|---|
| `TOD#24:00:00` | Hours only go from 0 to 23 | `TOD#00:00:00` |
| `TOD#08:30PM` | There is no AM/PM | `TOD#20:30:00` |

**When to use it:** Shift times, switching a light on at a fixed time.

> **Do not confuse them:** `T#8H30M` = **for** 8 and a half hours. `TOD#08:30:00` = **at** half past eight.

### DATE_AND_TIME (DT)

| Size | Range | In C |
|---|---|---|
| 32 bit | DT#1970-01-01-00:00:00 to DT#2106-02-07-06:28:15 | - |

**What is it?** Date and clock time together, like a timestamp.

**In short:**

```iecst
VAR
    dtLastError : DT := DT#2026-12-22-09:30:00;
END_VAR
```

**How to write it:** `DT#YEAR-MONTH-DAY-HOUR:MINUTE:SECOND`

```iecst
VAR
    dtEarliest  : DT := DT#1970-01-01-00:00:00;     // the earliest value
    dtLastError : DT := DT#2026-12-22-09:30:00;
    dtLongForm  : DATE_AND_TIME := DATE_AND_TIME#2026-12-22-21:45:10;
    dtLatest    : DT := DT#2106-02-07-06:28:15;     // the last possible value
END_VAR
```

> **Careful:** Between the date and the time there is a `-`, not a space. `DT` counts in whole seconds, so it does not store milliseconds.

**When to use it:** Logging: when did the error happen, when was the part made.

### LDATE, LTOD, LDT

These are the 64-bit versions of `DATE`, `TOD` and `DT`. They count in nanoseconds and need **TwinCAT 3.1 Build 4026** or newer. You will not need them in the beginning.

| 32 bit | 64 bit | Example |
|---|---|---|
| `DATE` | `LDATE` | `LDATE#2026-12-22` |
| `TOD` | `LTOD` | `LTOD#08:30:00.123456789` |
| `DT` | `LDT` | `LDT#2026-12-22-09:30:00.5` |

### Calculating with time

| Calculation | Result | Meaning |
|---|---|---|
| `TIME + TIME` | `TIME` | 5 s + 2 s = 7 s |
| `TIME - TIME` | `TIME` | How much is left |
| `TOD - TOD` | `TIME` | How long between two clock times |
| `DT - DT` | `TIME` | How long between two timestamps |
| `DT + TIME` | `DT` | A moment later than the first one |

```iecst
PROGRAM P_TimeMath
VAR
    tTotal   : TIME;
    tShift   : TIME;
    dtStart  : DT := DT#2026-12-22-09:30:00;
    dtFinish : DT;
    nMs      : UDINT;
    tFromHmi : TIME;
    nSeconds : UDINT := 8;
    dDay     : DATE;
    tdClock  : TOD;
END_VAR
// ---------- Implementation ----------
tTotal   := T#5S + T#1S500MS;                   // T#6S500MS
tShift   := TOD#17:00:00 - TOD#08:30:00;        // T#8H30M
dtFinish := dtStart + T#2H;                     // DT#2026-12-22-11:30:00

nMs      := TIME_TO_UDINT(T#1S500MS);           // 1500, always in milliseconds
tFromHmi := UDINT_TO_TIME(nSeconds * 1000);     // T#8S

dDay     := DT_TO_DATE(dtStart);                // D#2026-12-22
tdClock  := DT_TO_TOD(dtStart);                 // TOD#09:30:00
```

> **Careful:** `T#2S - T#5S` does not give -3 s. `TIME` has no negative values, so it wraps around to about 49 days. Compare first: `IF tA >= tB THEN`. For the same reason, a `DT - DT` difference of more than 49 days does not fit into `TIME`.

### Reading the real clock

`DT#2026-12-22-09:30:00` is only a **fixed value**. It does not tick. To get the current time of the PC, use `FB_LocalSystemTime` from the `Tc2_Utilities` library:

```iecst
PROGRAM P_RealClock
VAR
    fbClock     : FB_LocalSystemTime;
    dtNow       : DT;
    dToday      : DATE;
    tdNow       : TOD;
    bDayShift   : BOOL;
    bNightShift : BOOL;
END_VAR
// ---------- Implementation ----------
fbClock(bEnable := TRUE, dwCycle := 5);         // call it every cycle, it syncs every 5 s

IF fbClock.bValid THEN                          // the first sync takes a moment
    dtNow  := SYSTEMTIME_TO_DT(fbClock.systemTime);
    dToday := DT_TO_DATE(dtNow);
    tdNow  := DT_TO_TOD(dtNow);

    bDayShift   := (tdNow >= TOD#08:30:00) AND (tdNow < TOD#17:00:00);
    bNightShift := (tdNow >= TOD#22:00:00) OR (tdNow < TOD#06:00:00);
END_IF
```

**Why `OR` for the night shift?** It goes past midnight. No clock time is after 22:00 **and** before 06:00 at once, so with `AND` it would never be TRUE.

> **Careful:** Do not measure machine delays with the real clock, because it can jump when Windows corrects its time. Use a `TON` for that.

### Practice: time types

1. Write 90 seconds as `TIME` in two ways.
2. Is `T#2M75S` correct?
3. Which type for "the lunch break starts at 13:00"?
4. Which type for "the lunch break lasts 45 minutes"?
5. Write 15 August 2027 as `DATE`.
6. What is `TIME_TO_UDINT(T#2S)`?

<details>
<summary>Solution</summary>

| # | Answer | Why |
|---|---|---|
| 1 | `T#90S`, `T#1M30S` | The first unit may go over its limit |
| 2 | No, write `T#3M15S` | 75 is too much for a smaller unit |
| 3 | `TOD#13:00:00` | **When?** |
| 4 | `T#45M` | **How long?** |
| 5 | `D#2027-08-15` | Year, month, day |
| 6 | `2000` | `TIME` counts in milliseconds |

</details>

### STRING

| Size | Range | In C |
|---|---|---|
| length + 1 byte | 80 characters by default | `char[]` |

**What is it?** Text, written in **single quotes**.

```iecst
VAR
    sMachine : STRING     := 'Conveyor 1';
    sShort   : STRING(20) := 'Ready';
END_VAR
```

**When to use it:** Messages, names, text for the HMI.

> **Careful:** Text that is longer than the declared length is cut off.

### WSTRING

| Size | Range | In C |
|---|---|---|
| 2 bytes per character | 80 characters by default | `wchar_t[]` |

**What is it?** Text in Unicode, written in **double quotes**. Use it for scripts such as Hindi or Chinese.

```iecst
VAR
    wsText : WSTRING := "Unicode text";
END_VAR
```

**When to use it:** HMI text in several languages.

### `UINT` or `WORD`? `USINT` or `BYTE`?

The size is the same. The difference is what you want to do with it:

| Question | Use |
|---|---|
| Do I want to **calculate** with it? (add, compare) | `USINT`, `UINT`, `UDINT` |
| Do I want to look at **individual bits**? | `BYTE`, `WORD`, `DWORD` |

### Which type should I choose?

```mermaid
flowchart TD
    Q[What do I want to store?] --> A[Yes or no] --> A1[BOOL]
    Q --> B[Whole number] --> B1[DINT<br/>UDINT if never negative]
    Q --> C[Decimal number] --> C1[REAL for sensors<br/>LREAL for motion]
    Q --> D[Individual bits] --> D1[BYTE, WORD, DWORD]
    Q --> E[Text] --> E1[STRING]
    Q --> F[A duration] --> F1[TIME]
```

`ARRAY`, `STRUCT`, `ENUM` and pointers are built from these basic types. They have their own chapters later in this guide.

### Literals

```iecst
VAR
    wHex   : WORD  := 16#A0FF;
    wBin   : WORD  := 2#1010_0000_1111_0000;  // underscores for readability
    nBig   : DINT  := 1_000_000;
    fSci   : LREAL := 1.5E-3;
    nTyped : INT   := INT#100;                // force the type
END_VAR
```

---

## 7. Operators, one by one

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

### 1. Assignment operators

They put a value **into** a variable.

#### `:=` (assign)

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

#### `S=` (set: switch on and hold)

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

#### `R=` (reset: switch off)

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

### 2. Arithmetic operators

They calculate with numbers. In the short examples, `nA` is 17 and `nB` is 5.

#### `+` (add)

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

#### `-` (subtract)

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

#### `*` (multiply)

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

#### `/` (divide)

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

#### `MOD` (remainder)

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

#### `EXPT` (power)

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

#### `ABS` and `SQRT`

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

### 3. Comparison operators

They ask a question about two values. **The answer is always a BOOL**: TRUE (yes) or FALSE (no).

All six at a glance, compared with 80:

| `nTemp` | `= 80` | `<> 80` | `< 80` | `> 80` | `<= 80` | `>= 80` |
|---|---|---|---|---|---|---|
| 79 | FALSE | **TRUE** | **TRUE** | FALSE | **TRUE** | FALSE |
| 80 | **TRUE** | FALSE | FALSE | FALSE | **TRUE** | **TRUE** |
| 81 | FALSE | **TRUE** | FALSE | **TRUE** | FALSE | **TRUE** |

Look at the middle row: only the value 80 itself shows the difference between `<` and `<=`.

#### `=` (equal to)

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

#### `<>` (not equal to)

**What it does:** The opposite of `=`. TRUE if the values are different.

**Syntax:** `a <> b` · **In C:** `!=`

**On a machine:** has something changed since the last cycle?

```iecst
bChanged   := nRecipe <> nRecipeOld;
nRecipeOld := nRecipe;                  // remember it for the next cycle
```

Another very common use is the check before a division: `IF nTotal <> 0 THEN`.

#### `<` (less than)

**What it does:** TRUE if the left value is smaller. **Equal does not count.**

**Syntax:** `a < b`

**On a machine:** switch the pump on when the tank is nearly empty.

```iecst
IF fLevel < 20.0 THEN
    bPump := TRUE;
END_IF
```

#### `>` (greater than)

**What it does:** TRUE if the left value is larger. **Equal does not count.**

**Syntax:** `a > b`

**On a machine:** overtemperature.

```iecst
bOverTemp := fTemp > 80.0;              // 80.0 is still OK, 80.1 is not
```

> **Memory aid:** the open side always points to the larger value: `5 < 9` and `9 > 5`.

#### `<=` (less than or equal)

**What it does:** TRUE if the left value is smaller **or the same**.

**Syntax:** `a <= b`

**On a machine:** at most 50 kg may be loaded. Exactly 50 is allowed.

```iecst
bLoadOk := fWeight <= 50.0;
```

> **Careful:** Write `<=`, never `=<`.

#### `>=` (greater than or equal)

**What it does:** TRUE if the left value is larger **or the same**.

**Syntax:** `a >= b`

**On a machine:** the box is full once 12 parts are in it.

```iecst
IF nParts >= 12 THEN
    bBoxFull := TRUE;
END_IF
```

#### Checking a range

"Is the temperature between 10 and 90?" needs **two** comparisons joined with `AND`:

```iecst
bInRange  := (fTemp >= 10.0) AND (fTemp <= 90.0);
bOutside  := (fTemp < 10.0) OR (fTemp > 90.0);
```

> **Careful:** `10 < fTemp < 90` does not work in ST.

---

### 4. Logic operators

They combine BOOL values (yes/no answers) into one answer. The tables below are **truth tables**: every possible input and its result.

#### `NOT` (opposite)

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

#### `AND` (all must be TRUE)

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

#### `OR` (at least one TRUE)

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

#### `XOR` (exactly one TRUE)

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

#### `AND_THEN` (AND that stops early)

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

#### `OR_ELSE` (OR that stops early)

**What it does:** Same truth table as `OR`. If the left side is TRUE, the right side is not evaluated.

**Syntax:** `a OR_ELSE b` · **In C:** `||`

**On a machine:** no parts yet, **or** too many bad ones: do not start packing. With a normal `OR`, `nTotal` = 0 would cause a division by zero.

```iecst
IF (nTotal = 0) OR_ELSE (nBad * 100 / nTotal > 5) THEN
    bPackingAllowed := FALSE;
END_IF
```

#### Combining `NOT` with `AND` and `OR`

| You write | It means | Same as |
|---|---|---|
| `NOT (bA AND bB)` | not both | `NOT bA OR NOT bB` |
| `NOT (bA OR bB)` | neither of them | `NOT bA AND NOT bB` |

When you move `NOT` into the brackets, `AND` becomes `OR` and `OR` becomes `AND`.

#### All together: start/stop with self-holding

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

### 5. Bit operators

A `BYTE` is a row of 8 switches, numbered from right to left:

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` = `2#1100_1010` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |

On `BYTE`, `WORD`, `DWORD` and `LWORD`, the words `AND`, `OR`, `XOR` and `NOT` work on **every column separately**. 1 means TRUE and 0 means FALSE, and the truth tables are the ones you already know.

The second value is often called a **mask**. It says which bits you mean. In the examples the mask is `2#0000_1111`: the four bits on the right.

#### `AND` on bits: keep only some bits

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

#### `OR` on bits: switch bits on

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

#### `XOR` on bits: flip bits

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

#### `NOT` on bits: flip all bits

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

#### `SHL` (shift left)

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

#### `SHR` (shift right)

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

#### `ROL` (rotate left)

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

#### `ROR` (rotate right)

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

#### `.0`, `.1`, `.2` ... (a single bit)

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

### 6. Selection operators

They **pick** one value out of several. You could write the same with `IF` or `CASE`, but this is shorter.

#### `SEL` (choose 1 of 2)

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

#### `MUX` (choose 1 of many)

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

#### `MIN` (the smaller one)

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

#### `MAX` (the larger one)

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

#### `LIMIT` (keep within limits)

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

### 7. Precedence: which one is calculated first?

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

### 8. Practice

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

---

## 8. Type conversion

Converting from a smaller to a larger type happens automatically (`INT` to `DINT`). From larger to smaller, convert explicitly, otherwise the compiler gives a warning or an error.

```iecst
nInt  := DINT_TO_INT(nDint);     // full name
nInt  := TO_INT(nDint);          // short version, detects the source type itself
fReal := INT_TO_REAL(nInt);
sText := INT_TO_STRING(nInt);
nInt  := STRING_TO_INT('123');
bFlag := INT_TO_BOOL(nInt);      // 0 -> FALSE, everything else TRUE
nMs   := TIME_TO_UDINT(tDelay);  // milliseconds
```

### Round vs truncate: DIFFERENT from C

| Code | Result |
|---|---|
| C: `(int)2.7` | 2 (truncate) |
| ST: `REAL_TO_INT(2.7)` | **3 (round)** |
| ST: `TRUNC(2.7)` | 2 (truncate, result is DINT) |

Use `TRUNC` if you want C behaviour.

### Overflow

```iecst
nInt := 32767;
nInt := nInt + 1;    // -32768, wraps around with no error
```

### Convert before multiplying

```iecst
nDint := INT_TO_DINT(nA) * INT_TO_DINT(nB);   // safe, does not depend on the target platform
```

---

# Part 2: Core Language

## 9. IF and CASE

### IF

```iecst
IF fTemp > 80.0 THEN
    bAlarm := TRUE;
ELSIF fTemp > 60.0 THEN       // note: ELSIF, not "ELSE IF"
    bWarning := TRUE;
ELSE
    bAlarm   := FALSE;
    bWarning := FALSE;
END_IF
```

The condition **must be a BOOL**. C's `if (count)` does not work; write `IF nCount <> 0 THEN`.

### Shortening an IF

```iecst
// Long version
IF fTemp > 80.0 THEN
    bAlarm := TRUE;
ELSE
    bAlarm := FALSE;
END_IF

// The same thing in one line
bAlarm := fTemp > 80.0;
```

### CASE

```iecst
CASE nMode OF
    0:
        sText := 'Stop';

    1, 2:                       // multiple values
        sText := 'Manual';

    10..20:                     // a range, not available in standard C
        sText := 'Auto';

ELSE                            // default in C
    sText := 'Unknown';
END_CASE
```

- No `break` is needed, because **there is no fall-through at all**.
- Always write an `ELSE` so that unexpected values are caught.

---

## 10. Loops

### FOR

```iecst
// C: for (int i = 0; i <= 9; i++)
FOR i := 0 TO 9 DO              // 9 is included!
    aData[i] := i * 2;
END_FOR

FOR i := 10 TO 0 BY -2 DO       // 10, 8, 6, 4, 2, 0
    nSum := nSum + i;
END_FOR
```

> **Infinite loop trap:** The end value must not equal the maximum value of the counter's type. If `b : BYTE`, then `FOR b := 0 TO 255` never ends, because 255 + 1 wraps back to 0. Use a larger type such as `INT`.

### WHILE and REPEAT

```iecst
WHILE nIndex < 100 AND NOT bFound DO
    bFound := aData[nIndex] = nTarget;
    nIndex := nIndex + 1;
END_WHILE

REPEAT
    nTry := nTry + 1;
UNTIL nTry >= 5                 // STOPS when TRUE
END_REPEAT
```

C's `do-while` **continues** while the condition is true. ST's `REPEAT-UNTIL` **stops** when the condition becomes true. It is exactly the opposite.

### EXIT and CONTINUE

```iecst
FOR i := 0 TO 99 DO
    IF aData[i] < 0 THEN
        CONTINUE;               // skip this one
    END_IF
    IF aData[i] = nTarget THEN
        nFoundAt := i;
        EXIT;                   // break in C
    END_IF
END_FOR
```

### The golden rule for loops in a PLC

**The entire loop runs within a single cycle.** So a loop can never wait for an input or a timer:

```iecst
// WRONG: bSensor is not updated during the cycle, so the PLC hangs
WHILE NOT bSensor DO
    ;
END_WHILE

// CORRECT: check once per cycle
IF bSensor THEN
    eState := E_State.Next;
END_IF
```

Loops are only for processing data (arrays, buffers, searches), never for waiting.

---

## 11. Arrays

```iecst
VAR
    aTemp   : ARRAY[0..9] OF REAL;                 // float aTemp[10];
    aMotor  : ARRAY[1..4] OF BOOL;                 // starting at index 1 is allowed
    aMatrix : ARRAY[0..2, 0..2] OF LREAL;          // double aMatrix[3][3];
    aInit   : ARRAY[0..4] OF INT := [1, 2, 3, 4, 5];
    aSame   : ARRAY[0..9] OF INT := [10(7)];       // ten times 7
END_VAR
```

```iecst
aTemp[0]      := 25.5;
aMatrix[1, 2] := 3.0;          // C: aMatrix[1][2]
aCopy         := aTemp;        // copies the whole array, in C you would need memcpy
```

### Bounds checking

The compiler catches `aTemp[15]`. But if `nIndex` becomes 15 in `aTemp[nIndex]`, **the runtime does not check it by default** and other memory gets corrupted, just like in C. There are two solutions:

```iecst
// 1. Check it yourself
IF nIndex >= 0 AND nIndex <= 9 THEN
    aTemp[nIndex] := fValue;
END_IF
```

2. Right-click the PLC project and choose **Add > POU for implicit checks > CheckBounds**. Every array access is then checked automatically. Always keep it on during development.

### Variable length array

A function that works with an array of any size:

```iecst
FUNCTION F_Average : LREAL
VAR_IN_OUT
    aData : ARRAY[*] OF LREAL;
END_VAR
VAR
    i    : DINT;
    fSum : LREAL;
END_VAR
// ---------- Implementation ----------
FOR i := LOWER_BOUND(aData, 1) TO UPPER_BOUND(aData, 1) DO
    fSum := fSum + aData[i];
END_FOR

F_Average := fSum / DINT_TO_LREAL(UPPER_BOUND(aData, 1) - LOWER_BOUND(aData, 1) + 1);
```

---

## 12. STRUCT, ENUM, UNION, ALIAS

These are all **DUTs**: right-click the DUTs folder and choose **Add > DUT**.

### STRUCT

```iecst
TYPE ST_Motor :
STRUCT
    sName       : STRING(20) := 'Motor';
    bEnable     : BOOL;
    fSetSpeed   : LREAL;
    fActSpeed   : LREAL;
    nErrorCode  : UDINT;
END_STRUCT
END_TYPE
```

```iecst
PROGRAM P_StructDemo
VAR
    stMotor1 : ST_Motor := (sName := 'Pump', fSetSpeed := 1200.0);
    aMotors  : ARRAY[1..4] OF ST_Motor;
END_VAR
// ---------- Implementation ----------
stMotor1.bEnable     := TRUE;
aMotors[2].fSetSpeed := 800.0;
aMotors[3]           := stMotor1;       // copies the whole struct
```

You can also extend a struct:

```iecst
TYPE ST_ServoMotor EXTENDS ST_Motor :
STRUCT
    fActPosition : LREAL;               // also gets all members of ST_Motor
END_STRUCT
END_TYPE
```

### ENUM

```iecst
{attribute 'qualified_only'}
{attribute 'strict'}
TYPE E_MotorState :
(
    Idle     := 0,
    Starting := 10,
    Running  := 20,
    Stopping := 30,
    Error    := 99
) UINT;
END_TYPE
```

- `qualified_only`: you must always write `E_MotorState.Idle`, which avoids name clashes.
- `strict`: you cannot assign arbitrary numbers to the enum.
- `UINT`: the base type.
- Leave gaps between the values (0, 10, 20) so that you can add new states in between later.

### UNION

Same as in C: the same memory, viewed in different ways. Useful for splitting up communication data.

```iecst
TYPE U_RealBytes :
UNION
    fValue : REAL;
    aBytes : ARRAY[0..3] OF BYTE;
END_UNION
END_TYPE
```

```iecst
uData.fValue := 12.5;
byFirst      := uData.aBytes[0];        // first byte of the float
```

### ALIAS

```iecst
TYPE T_Position : LREAL; END_TYPE       // typedef double T_Position;
```

---

## 13. Strings

```iecst
VAR
    sDefault : STRING;                  // 80 characters
    sLong    : STRING(255);
    sName    : STRING(20) := 'Durgapur';
    wsText   : WSTRING := "Unicode";    // WSTRING uses double quotes
END_VAR
```

As in C, there is a null byte at the end, so `SIZEOF(STRING(20))` = 21.

```iecst
sResult := CONCAT('Hello ', 'World');       // only 2 arguments
sResult := CONCAT(CONCAT('A', 'B'), 'C');   // nest the calls to join 3
nLen    := LEN(sResult);
nPos    := FIND(sResult, 'B');              // starts at 1, 0 = not found
sPart   := LEFT(sResult, 2);
sPart   := RIGHT(sResult, 2);
sPart   := MID(sResult, 3, 2);              // 3 characters, starting at position 2
bSame   := sName = 'Durgapur';              // no strcmp needed
```

These standard string functions work with strings of **up to 255 characters**.

### Escape characters

| ST | C |
|---|---|
| `$N` | `\n` |
| `$R` | `\r` |
| `$T` | `\t` |
| `$'` | `\'` |
| `$$` | `$` character |

### printf-style formatting

Add the `Tc2_Utilities` library (References > Add library):

```iecst
PROGRAM P_Format
VAR
    fbFormat : FB_FormatString;
    fTemp    : REAL := 25.456;
    nId      : INT := 3;
    sOut     : T_MaxString;
END_VAR
// ---------- Implementation ----------
fbFormat(
    sFormat := 'Sensor %d: %.2f C',
    arg1    := F_INT(nId),
    arg2    := F_REAL(fTemp),
    sOut    => sOut);
// sOut = 'Sensor 3: 25.46 C'
```

---

# Part 3: PLC Programming

## 14. PROGRAM, FUNCTION, FUNCTION_BLOCK

```mermaid
flowchart TD
    T[Task, 10 ms] --> P[PROGRAM MAIN]
    P --> F[FUNCTION<br/>no memory, returns a value]
    P --> FB1[FB instance 1<br/>its own memory]
    P --> FB2[FB instance 2<br/>its own separate memory]
```

| | FUNCTION | FUNCTION_BLOCK | PROGRAM |
|---|---|---|---|
| How many copies | No instances | As many as you want | Only one |
| Do variables keep their values? | **No** | **Yes** | **Yes** |
| Return value | Yes | No (it has outputs) | No |
| C equivalent | Normal function | Struct + function | `main` with static variables |
| Example | Scaling, math | Motor, timer, valve | MAIN |

### FUNCTION

```iecst
FUNCTION F_Scale : LREAL
VAR_INPUT
    fIn     : LREAL;
    fInMin  : LREAL;
    fInMax  : LREAL;
    fOutMin : LREAL;
    fOutMax : LREAL;
END_VAR
// ---------- Implementation ----------
IF fInMax = fInMin THEN
    F_Scale := fOutMin;             // avoid division by zero
    RETURN;
END_IF

F_Scale := (fIn - fInMin) * (fOutMax - fOutMin) / (fInMax - fInMin) + fOutMin;
```

The return value is **assigned to the function's name**. `RETURN` only exits; it does not take a value.

```iecst
fPressure := F_Scale(
    fIn     := 16384.0,
    fInMin  := 0.0,
    fInMax  := 32767.0,
    fOutMin := 0.0,
    fOutMax := 10.0);
```

Passing parameters by name (`fIn := ...`) is best practice, because you cannot get the order wrong.

### FUNCTION_BLOCK

In C you would write something like this:

```c
typedef struct { bool run; uint32_t hours; } Motor;
void Motor_Update(Motor *m, bool start, bool stop) { ... }
```

In an FB, the data and the code live together:

```iecst
FUNCTION_BLOCK FB_Motor
VAR_INPUT
    bStart    : BOOL;
    bStopNC   : BOOL;               // NC button: TRUE = not pressed
    bOverload : BOOL;
    bReset    : BOOL;
END_VAR
VAR_OUTPUT
    bRun        : BOOL;
    bError      : BOOL;
    nStartCount : UDINT;
END_VAR
VAR
    fbStartEdge : R_TRIG;
    fbResetEdge : R_TRIG;
END_VAR
// ---------- Implementation ----------
fbStartEdge(CLK := bStart);
fbResetEdge(CLK := bReset);

// Fault latch
IF bOverload THEN
    bError := TRUE;
ELSIF fbResetEdge.Q THEN
    bError := FALSE;
END_IF

// Start
IF fbStartEdge.Q AND bStopNC AND NOT bError AND NOT bRun THEN
    bRun        := TRUE;
    nStartCount := nStartCount + 1;
END_IF

// Stop always comes last, so that it has the highest priority
IF NOT bStopNC OR bError THEN
    bRun := FALSE;
END_IF
```

Using it:

```iecst
PROGRAM P_Motors
VAR
    fbPump     : FB_Motor;          // instance 1
    fbFan      : FB_Motor;          // instance 2, separate memory
    bPumpStart : BOOL;
    bPumpStop  : BOOL := TRUE;
    bPumpOut   : BOOL;
END_VAR
// ---------- Implementation ----------
fbPump(bStart := bPumpStart, bStopNC := bPumpStop, bRun => bPumpOut);
fbFan(bStart := fbPump.bRun, bStopNC := TRUE);
```

- `:=` passes an input, `=>` reads an output.
- You can also read an output later with `fbPump.bRun`.
- **The FB must be called every cycle.** If you put the call inside an `IF`, its internal timers and edge detection stop updating as soon as the condition is false.

---

## 15. Variable scopes: all the VAR types

| Keyword | Where | Meaning |
|---|---|---|
| `VAR` | Everywhere | Local. Keeps its value in a PROGRAM/FB, resets on every call in a FUNCTION/METHOD |
| `VAR_INPUT` | Function, FB, method | Value passed in (copy) |
| `VAR_OUTPUT` | Function, FB, method | Value passed out |
| `VAR_IN_OUT` | Function, FB, method | Passed by reference, like a pointer parameter in C |
| `VAR_TEMP` | PROGRAM, FB | Starts fresh every cycle |
| `VAR_STAT` | FB, function, method | Like `static` in C, shared by all instances |
| `VAR_INST` | Method | A method variable that keeps its value in the FB instance |
| `VAR_GLOBAL` | GVL | Global |
| `VAR CONSTANT` | Everywhere | Read-only |
| `VAR PERSISTENT` | PROGRAM, FB, GVL | Value survives a restart |

### When to use VAR_IN_OUT

Use it to pass a large array or struct (avoiding a copy), or when the function must change the original value:

```iecst
FUNCTION F_Swap : BOOL
VAR_IN_OUT
    nA : INT;                       // C: int *a
    nB : INT;                       // C: int *b
END_VAR
VAR
    nTemp : INT;
END_VAR
// ---------- Implementation ----------
nTemp  := nA;
nA     := nB;
nB     := nTemp;
F_Swap := TRUE;
```

You must pass a variable to `VAR_IN_OUT`; constants and expressions are not allowed.

### GVL

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL
    bEmergencyOk : BOOL;
    nTotalParts  : UDINT;
END_VAR
```

Usage: `GVL.bEmergencyOk`. Keep globals to a minimum; passing data through FB inputs and outputs is better.

---

## 16. Timers, counters, edge detection

These are all in the `Tc2_Standard` library, which a standard PLC project already includes.

### Timers

| FB | What it does |
|---|---|
| `TON` | On-delay: Q becomes TRUE after IN has been TRUE for PT |
| `TOF` | Off-delay: Q becomes FALSE after IN has been FALSE for PT |
| `TP` | Pulse: Q is TRUE for PT after a rising edge on IN |

```iecst
PROGRAM P_Timers
VAR
    fbOnDelay  : TON;
    fbOffDelay : TOF;
    fbPulse    : TP;
    bButton    : BOOL;
    bHeater    : BOOL;
    bFan       : BOOL;
    bBuzzer    : BOOL;
    tElapsed   : TIME;
END_VAR
// ---------- Implementation ----------
fbOnDelay(IN := bButton, PT := T#3S);       // hold it for 3 s
bHeater  := fbOnDelay.Q;
tElapsed := fbOnDelay.ET;                   // time elapsed so far

fbOffDelay(IN := bHeater, PT := T#30S);     // fan turns off 30 s after the heater
bFan := fbOffDelay.Q;

fbPulse(IN := bButton, PT := T#200MS);      // 200 ms beep
bBuzzer := fbPulse.Q;
```

A `TON` resets as soon as `IN` becomes FALSE.

### Edge detection

If a button is held for 200 ms and the cycle is 10 ms, the code runs 20 times. To run it only once, you need an edge:

```iecst
PROGRAM P_Edges
VAR
    fbRise : R_TRIG;
    fbFall : F_TRIG;
    bInput : BOOL;
    nCount : UDINT;
    nDone  : UDINT;
END_VAR
// ---------- Implementation ----------
fbRise(CLK := bInput);
IF fbRise.Q THEN                    // FALSE -> TRUE, for one cycle only
    nCount := nCount + 1;
END_IF

fbFall(CLK := bInput);
IF fbFall.Q THEN                    // TRUE -> FALSE
    nDone := nDone + 1;
END_IF
```

Internally, `R_TRIG` is just this: `Q := CLK AND NOT bOld; bOld := CLK;`

### Counters

```iecst
PROGRAM P_Counters
VAR
    fbCount   : CTU;
    bSensor   : BOOL;
    bReset    : BOOL;
    bBoxFull  : BOOL;
    nParts    : WORD;
END_VAR
// ---------- Implementation ----------
fbCount(CU := bSensor, RESET := bReset, PV := 12);
bBoxFull := fbCount.Q;              // TRUE when CV >= PV
nParts   := fbCount.CV;
```

`CTU` already has edge detection built in. `CTD` counts down and `CTUD` counts both ways.

---

## 17. I/O mapping

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL
    // Inputs
    bStartButton AT %I* : BOOL;
    bStopButton  AT %I* : BOOL;
    nPressureRaw AT %I* : INT;

    // Outputs
    bMotorRelay  AT %Q* : BOOL;
    nValveRaw    AT %Q* : INT;
END_VAR
```

- `%I*` is an input and `%Q*` is an output. The `*` means TwinCAT assigns the address itself.
- **Build** the project; the variables then appear under the PLC instance.
- Double-click a variable, choose **Linked to...** and select the terminal channel.
- Then choose **Activate Configuration**.

```mermaid
flowchart TD
    A[Physical sensor] --> B[EtherCAT input terminal]
    B --> C[Process image, input]
    C --> D[PLC variable AT %I*]
    D --> E[Your ST code]
    E --> F[PLC variable AT %Q*]
    F --> G[Process image, output]
    G --> H[EtherCAT output terminal]
    H --> I[Relay or valve]
```

**Tip:** Write each output in **only one place** in the whole project. If you write it in two places, whichever runs last wins, and the bug is hard to find.

> **Safety:** Never implement an emergency stop in normal PLC code alone. It needs a certified safety system, such as a hardwired safety relay or TwinSAFE. The ST code may only read its status.

---

## 18. State machines: the most important pattern

Most of the code in real machines is state machines. What you would do line by line with `delay()` in C is done here with `CASE`.

### Example: Traffic light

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
    bEntry    : BOOL;               // first cycle of the state
    fbStep    : TON;
    tStep     : TIME;
    bRed      : BOOL;
    bGreen    : BOOL;
    bYellow   : BOOL;
END_VAR
// ---------- Implementation ----------
// 1. Detect a state change and restart the timer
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

// 3. Derive the outputs from the state
bRed    := eState = E_Light.Red;
bGreen  := eState = E_Light.Green;
bYellow := eState = E_Light.Yellow;
```

### Why this pattern works well

- **A single timer** serves all states. When the state changes, `bEntry` is TRUE for one cycle, `IN` goes FALSE and the timer resets.
- **Outputs in one place.** `bRed` is written on only one line, so mistakes are easy to find.
- **`bEntry`** lets you do things once per state: `IF bEntry THEN nCycles := nCycles + 1; END_IF`

### State machine checklist

- [ ] Does every state have a **timeout**, so that the machine does not get stuck forever if a sensor fails?
- [ ] Is there an `Error` state, and a reset to get out of it?
- [ ] Is there an `ELSE` branch?
- [ ] Did you use an enum rather than magic numbers like `CASE 10:`?

---

## 19. Analog scaling, filtering and PID

### From raw value to engineering value

On Beckhoff's standard 16-bit analog terminals, `0..32767` usually covers the full range (for example, 0 to 10 V). Always confirm this in the documentation for your terminal.

```iecst
fPressure := F_Scale(
    fIn     := INT_TO_LREAL(GVL_IO.nPressureRaw),
    fInMin  := 0.0,  fInMax  := 32767.0,
    fOutMin := 0.0,  fOutMax := 10.0);      // bar
```

### Low-pass filter (first order)

```iecst
FUNCTION_BLOCK FB_LowPass
VAR_INPUT
    fIn        : LREAL;
    fTau       : LREAL := 0.1;      // time constant, seconds
    fCycleTime : LREAL := 0.01;     // task cycle, seconds
END_VAR
VAR_OUTPUT
    fOut : LREAL;
END_VAR
VAR
    bInit : BOOL;
END_VAR
// ---------- Implementation ----------
IF NOT bInit THEN
    fOut  := fIn;                   // avoid a jump at startup
    bInit := TRUE;
ELSIF fTau + fCycleTime > 0.0 THEN
    fOut := fOut + (fCycleTime / (fTau + fCycleTime)) * (fIn - fOut);
END_IF
```

### PID with anti-windup

```iecst
FUNCTION_BLOCK FB_SimplePid
VAR_INPUT
    bEnable    : BOOL;
    fSetpoint  : LREAL;
    fActual    : LREAL;
    fKp        : LREAL := 1.0;
    fKi        : LREAL := 0.0;      // 1/s
    fKd        : LREAL := 0.0;      // s
    fOutMin    : LREAL := 0.0;
    fOutMax    : LREAL := 100.0;
    fCycleTime : LREAL := 0.01;     // s
END_VAR
VAR_OUTPUT
    fOut : LREAL;
END_VAR
VAR
    fError     : LREAL;
    fIntegral  : LREAL;
    fDeriv     : LREAL;
    fActualOld : LREAL;
END_VAR
// ---------- Implementation ----------
IF NOT bEnable OR fCycleTime <= 0.0 THEN
    fOut       := LIMIT(fOutMin, 0.0, fOutMax);
    fIntegral  := 0.0;
    fActualOld := fActual;
    RETURN;
END_IF

fError := fSetpoint - fActual;

// Clamp the integral to the output limits (anti-windup)
fIntegral := LIMIT(fOutMin, fIntegral + fKi * fError * fCycleTime, fOutMax);

// Derivative on the actual value, so a setpoint change causes no kick
fDeriv     := -(fActual - fActualOld) / fCycleTime;
fActualOld := fActual;

fOut := LIMIT(fOutMin, fKp * fError + fIntegral + fKd * fDeriv, fOutMax);
```

This one is for learning. For production, look at the tested blocks in Beckhoff's `Tc2_ControllerToolbox` library.

### Reading the cycle time in code

```iecst
PROGRAM P_CycleTime
VAR
    nTask      : DINT;
    fCycleTime : LREAL;             // seconds
    bFirst     : BOOL;
END_VAR
// ---------- Implementation ----------
nTask      := GETCURTASKINDEXEX();
fCycleTime := UDINT_TO_LREAL(TwinCAT_SystemInfoVarList._TaskInfo[nTask].CycleTime) * 1.0E-7;
bFirst     := TwinCAT_SystemInfoVarList._TaskInfo[nTask].FirstCycle;
```

`CycleTime` is in units of 100 ns, which is why it is multiplied by `1.0E-7`.

---

# Part 4: Advanced

## 20. Pointers and references

### Pointers: like C

```iecst
PROGRAM P_Pointers
VAR
    nValue : INT := 10;
    pValue : POINTER TO INT;
    aData  : ARRAY[0..4] OF INT := [10, 20, 30, 40, 50];
    pData  : POINTER TO INT;
    nThird : INT;
END_VAR
// ---------- Implementation ----------
pValue := ADR(nValue);              // p = &value;
IF pValue <> 0 THEN
    pValue^ := 99;                  // *p = 99;
END_IF

pData  := ADR(aData[0]);
nThird := pData[2];                 // 30, indexed access as in C
```

### Pointer arithmetic is DIFFERENT from C

In C, `p + 1` moves to the next **element**. In ST, `p + 1` moves to the next **byte**:

```iecst
pData := pData + SIZEOF(INT);       // next element
```

### REFERENCE: the safer alternative to a pointer

```iecst
PROGRAM P_References
VAR
    stMotor  : ST_Motor;
    refMotor : REFERENCE TO ST_Motor;
END_VAR
// ---------- Implementation ----------
refMotor REF= stMotor;              // C++: ST_Motor &ref = stMotor;

IF __ISVALIDREF(refMotor) THEN
    refMotor.fSetSpeed := 500.0;    // no ^ needed
END_IF
```

| | POINTER | REFERENCE | VAR_IN_OUT |
|---|---|---|---|
| Access | `p^.x` | `ref.x` | `x` |
| Can be null | Yes | Yes | No, you must pass it in the call |
| Arithmetic | Yes | No | No |
| First choice for | Low-level work | Keeping a link inside an FB | **Use this by default** |

> **Online Change trap:** After an Online Change, variables can **move** in memory and an old pointer will point to the wrong place. So **reassign pointers and references every cycle before you use them**.

### Memory functions (Tc2_System)

```iecst
MEMCPY(destAddr := ADR(aDest), srcAddr := ADR(aSrc), n := SIZEOF(aDest));
MEMSET(destAddr := ADR(aDest), fillByte := 0, n := SIZEOF(aDest));
```

### Dynamic memory

```iecst
pBuffer := __NEW(INT, 100);         // malloc
IF pBuffer <> 0 THEN
    pBuffer[0] := 5;
    __DELETE(pBuffer);              // free, sets the pointer to 0
END_IF
```

You rarely need this in a PLC. Use fixed-size arrays. If you call `__NEW` every cycle, you will run out of memory.

---

## 21. Object-Oriented Programming

FUNCTION_BLOCK is TwinCAT's **class**. If you have seen C++, this is the mapping:

| C++ | TwinCAT ST |
|---|---|
| `class` | `FUNCTION_BLOCK` |
| Object | FB instance |
| Member function | `METHOD` |
| Getter / setter | `PROPERTY` |
| Constructor | `FB_init` |
| Destructor | `FB_exit` |
| `this->` | `THIS^` |
| Inheritance `: public Base` | `EXTENDS FB_Base` |
| Base class call | `SUPER^` |
| Pure virtual class | `INTERFACE` |
| Interface implement | `IMPLEMENTS I_Name` |
| Abstract | `ABSTRACT` |

### Class and object: side by side with C++

C++:

```cpp
class Counter {
private:
    unsigned int value = 0;
public:
    void Increment(unsigned int step) { value += step; }
    unsigned int GetValue() const     { return value; }
};

Counter parts;              // object
parts.Increment(1);
```

In ST, each part of a class is a **separate object** in the project tree:

```mermaid
flowchart TD
    A[FB_Counter<br/>the class and its variables] --> B[METHOD Increment]
    A --> C[PROPERTY Value]
    C --> D[Get]
```

```iecst
FUNCTION_BLOCK FB_Counter
VAR
    _nValue : UDINT;                // private data
END_VAR
```

```iecst
METHOD PUBLIC Increment
VAR_INPUT
    nStep : UDINT;
END_VAR
// ---------- Implementation ----------
_nValue := _nValue + nStep;
```

In the `Get` of the property `Value : UDINT`:

```iecst
Value := _nValue;
```

Usage:

```iecst
PROGRAM P_CounterDemo
VAR
    fbParts : FB_Counter;           // object 1
    fbScrap : FB_Counter;           // object 2, separate data
    fbEdge  : R_TRIG;
    bSensor : BOOL;
    nTotal  : UDINT;
END_VAR
// ---------- Implementation ----------
fbEdge(CLK := bSensor);
IF fbEdge.Q THEN
    fbParts.Increment(nStep := 1);
END_IF
nTotal := fbParts.Value;
```

**One big difference from C++:** an FB in ST also has its own **body**, which runs when you write `fbParts();`. Calling a method does **not** run the body, and calling the body does not run the methods.

### Method

Right-click the FB and choose **Add > Method**.

```iecst
FUNCTION_BLOCK FB_Valve
VAR
    _bOpen      : BOOL;
    _nOpenCount : UDINT;
END_VAR
```

```iecst
METHOD PUBLIC Open : BOOL
VAR_INPUT
    bInterlockOk : BOOL;
END_VAR
// ---------- Implementation ----------
IF NOT bInterlockOk THEN
    Open := FALSE;
    RETURN;
END_IF

IF NOT _bOpen THEN
    _nOpenCount := _nOpenCount + 1;
END_IF
_bOpen := TRUE;
Open   := TRUE;
```

```iecst
bSuccess := fbValve.Open(bInterlockOk := TRUE);
```

> A method's `VAR` variables reset on every call. So if you declare a `TON` inside a method, the timer will never run. Keep timers in the FB's `VAR`.

### Property

Right-click the FB and choose **Add > Property**. This creates two separate parts, `Get` and `Set`. For a property named `OpenCount` of type `UDINT`, write this in `Get`:

```iecst
OpenCount := _nOpenCount;
```

Delete the `Set` part and the property becomes read-only. Usage: `nTotal := fbValve.OpenCount;`

**The real benefit of `Set` is validation.** In the `Set` of the property `Speed : LREAL`:

```iecst
_fSetSpeed := LIMIT(0.0, Speed, 1500.0);    // an invalid value can never get in
```

In `Get`:

```iecst
Speed := _fSetSpeed;
```

From outside it looks like a variable, but code runs behind it:

```iecst
fbFan.Speed := 9999.0;              // Set ran, 1500.0 was stored
fActual     := fbFan.Speed;         // Get ran, returned 1500.0
```

### Access modifiers

| Modifier | Who can call it | In C++ |
|---|---|---|
| `PUBLIC` | Everyone (the default if you write nothing) | `public` |
| `PRIVATE` | Only the FB itself | `private` |
| `PROTECTED` | The FB itself and its children | `protected` |
| `INTERNAL` | Only the same library/namespace | No direct equivalent |
| `FINAL` | Not about access: it prevents overriding | `final` |

These apply to **methods and properties**, not to individual variables. For variables, the section they are declared in decides:

- `VAR_INPUT` / `VAR_OUTPUT`: for the outside world
- `VAR`: internal data. A child FB can use it, so it behaves like `protected` in C++

```iecst
METHOD PRIVATE CheckLimits : BOOL
VAR_INPUT
    fValue : LREAL;
END_VAR
// ---------- Implementation ----------
CheckLimits := (fValue >= 0.0) AND (fValue <= 1500.0);
```

**The encapsulation rule:** hide data in `VAR` and expose only methods and properties. Then nobody can accidentally change something like `_bError` from outside.

### THIS^

`THIS` is a pointer to the FB's own instance. It is useful in two situations.

**1. Name clash:** a method parameter has the same name as an FB variable:

```iecst
METHOD PUBLIC SetLimit
VAR_INPUT
    fLimit : LREAL;                 // the FB also has a variable named fLimit
END_VAR
// ---------- Implementation ----------
THIS^.fLimit := fLimit;             // C++: this->fLimit = fLimit;
```

**2. Passing itself to something else:**

```iecst
fbGroup.Add(ipItem := THIS^);       // C++: group.Add(*this);
```

Everywhere else, `THIS^` is optional: `Stop();` and `THIS^.Stop();` are the same.

### Interfaces: where the real power is

```mermaid
flowchart TD
    I[INTERFACE I_Actuator<br/>Start, Stop, IsRunning]
    I --> A[FB_DolMotor<br/>direct online motor]
    I --> B[FB_VfdMotor<br/>VFD-driven motor]
    I --> C[FB_SimMotor<br/>simulation for testing]
    M[MAIN only knows the interface] --> I
```

An interface is a **contract**: "any FB that implements me will have these methods". An interface contains no code, only names and parameters.

In C++:

```cpp
class IActuator {
public:
    virtual bool Start() = 0;
    virtual bool Stop()  = 0;
};
```

In ST: choose **Add > Interface**, name it `I_Actuator`, then add these to it:

| Type | Name | Return type |
|---|---|---|
| Method | `Start` | `BOOL` |
| Method | `Stop` | `BOOL` |
| Method | `Reset` | `BOOL` |
| Method | `Cyclic` | none |
| Property (Get only) | `IsRunning` | `BOOL` |
| Property (Get only) | `HasError` | `BOOL` |

The full code for `FB_DolMotor` and `FB_VfdMotor` is in the mini project below. First, see what an interface gives you:

```iecst
PROGRAM P_Interfaces
VAR
    fbDol      : FB_DolMotor;
    fbVfd      : FB_VfdMotor;
    aActuators : ARRAY[1..2] OF I_Actuator;
    i          : INT;
    bStopAll   : BOOL;
END_VAR
// ---------- Implementation ----------
aActuators[1] := fbDol;
aActuators[2] := fbVfd;

IF bStopAll THEN
    FOR i := 1 TO 2 DO
        IF aActuators[i] <> 0 THEN      // the null check is required
            aActuators[i].Stop();       // runs the Stop of the right FB
        END_IF
    END_FOR
END_IF
```

The benefit: if you replace the VFD with a servo, you only write one new FB, and the rest of the code does not even notice.

### Inheritance

```iecst
FUNCTION_BLOCK ABSTRACT FB_DeviceBase
VAR
    _bError   : BOOL;
    _nErrorId : UDINT;
END_VAR
```

```iecst
METHOD PUBLIC Reset : BOOL
// ---------- Implementation ----------
_bError   := FALSE;
_nErrorId := 0;
Reset     := TRUE;
```

```iecst
FUNCTION_BLOCK FB_Pump EXTENDS FB_DeviceBase
VAR
    _fFlow : LREAL;
END_VAR
```

Overriding `Reset` in the child:

```iecst
METHOD PUBLIC Reset : BOOL
// ---------- Implementation ----------
_fFlow := 0.0;
Reset  := SUPER^.Reset();           // also run the parent's version
```

The parent's body does not run automatically inside the child's body. If you need it, write `SUPER^();`.

### Abstract vs Interface

| | `INTERFACE` | `ABSTRACT` FB |
|---|---|---|
| Contains code | No | It can |
| Contains variables | No | Yes |
| Can be instantiated | No | No |
| How many one FB can take | Several (`IMPLEMENTS I_A, I_B`) | Only one (`EXTENDS`) |
| When | To describe "what this can do" | To share common code among children |

An abstract method has only a declaration; the child writes the code. The `ABSTRACT` keyword needs TwinCAT 3.1 Build 4024 or newer.

---

### OOP mini project: Multi-Motor System

Now everything above comes together. A machine has a **pump** (a direct relay motor) and a **fan** (VFD, speed control). Both must be started, stopped and reset through a single group, without the group knowing which type each one is.

```mermaid
flowchart TD
    I[I_Actuator<br/>interface]
    I --> B[FB_ActuatorBase<br/>abstract, common code]
    B --> D[FB_DolMotor<br/>relay output]
    B --> V[FB_VfdMotor<br/>speed + ramp]
    G[FB_ActuatorGroup<br/>array of I_Actuator] --> I
    M[P_MultiMotor] --> G
```

| Concept | Where it is used |
|---|---|
| Interface | `I_Actuator` |
| Abstraction | The abstract `Cyclic` in `FB_ActuatorBase` |
| Inheritance | `FB_DolMotor`, `FB_VfdMotor` |
| Encapsulation | `_bError` changes only through `SetError` and `Reset` |
| Polymorphism | The loop in the group |
| Composition | The actuators inside the group |

#### Step 1: Interface

`I_Actuator` is the one defined in the table above.

#### Step 2: Abstract base FB

```iecst
FUNCTION_BLOCK ABSTRACT FB_ActuatorBase IMPLEMENTS I_Actuator
VAR
    _bCmdRun  : BOOL;
    _bError   : BOOL;
    _nErrorId : UDINT;
END_VAR
```

```iecst
METHOD PUBLIC Start : BOOL
// ---------- Implementation ----------
IF _bError THEN
    Start := FALSE;                 // starting is not allowed in the error state
    RETURN;
END_IF
_bCmdRun := TRUE;
Start    := TRUE;
```

```iecst
METHOD PUBLIC Stop : BOOL
// ---------- Implementation ----------
_bCmdRun := FALSE;
Stop     := TRUE;
```

```iecst
METHOD PUBLIC Reset : BOOL
// ---------- Implementation ----------
_bError   := FALSE;
_nErrorId := 0;
Reset     := TRUE;
```

```iecst
METHOD PROTECTED SetError
VAR_INPUT
    nErrorId : UDINT;
END_VAR
// ---------- Implementation ----------
_bError   := TRUE;
_nErrorId := nErrorId;
_bCmdRun  := FALSE;                 // drop the run command as soon as an error occurs
```

```iecst
METHOD PUBLIC ABSTRACT Cyclic
```

`Get` of the property `IsRunning : BOOL`:

```iecst
IsRunning := _bCmdRun;
```

`Get` of the property `HasError : BOOL`:

```iecst
HasError := _bError;
```

#### Step 3: DOL motor

There is no need to write `Start`, `Stop` and `Reset` again; they come from the parent:

```iecst
FUNCTION_BLOCK FB_DolMotor EXTENDS FB_ActuatorBase
VAR_INPUT
    bOverload : BOOL;
END_VAR
VAR_OUTPUT
    bRelay : BOOL;
END_VAR
```

```iecst
METHOD PUBLIC Cyclic
// ---------- Implementation ----------
IF bOverload THEN
    SetError(nErrorId := 16#1001);
END_IF
bRelay := _bCmdRun;
```

#### Step 4: VFD motor

```iecst
FUNCTION_BLOCK FB_VfdMotor EXTENDS FB_ActuatorBase
VAR_INPUT
    bDriveFault   : BOOL;
    fStepPerCycle : LREAL := 5.0;   // ramp, rpm per cycle
END_VAR
VAR_OUTPUT
    bEnable   : BOOL;
    nSpeedRaw : INT;                // value sent to the drive
END_VAR
VAR
    _fSetSpeed : LREAL;
    _fRamp     : LREAL;
END_VAR
VAR CONSTANT
    cMaxSpeed : LREAL := 1500.0;
END_VAR
```

Property `Speed : LREAL`, in `Set`:

```iecst
_fSetSpeed := LIMIT(0.0, Speed, cMaxSpeed);
```

In `Get`:

```iecst
Speed := _fSetSpeed;
```

```iecst
METHOD PUBLIC Cyclic
VAR
    fTarget : LREAL;                // fresh on every call, which is fine here
END_VAR
// ---------- Implementation ----------
IF bDriveFault THEN
    SetError(nErrorId := 16#2001);
END_IF

fTarget := SEL(_bCmdRun, 0.0, _fSetSpeed);

// Ramp up / ramp down
IF _fRamp < fTarget THEN
    _fRamp := MIN(_fRamp + fStepPerCycle, fTarget);
ELSE
    _fRamp := MAX(_fRamp - fStepPerCycle, fTarget);
END_IF

IF _bError THEN
    _fRamp := 0.0;                  // no ramp on a fault, stop immediately
END_IF

bEnable   := _bCmdRun OR (_fRamp > 0.0);
nSpeedRaw := LREAL_TO_INT(_fRamp / cMaxSpeed * 32767.0);  // take the scaling from your drive's manual
```

The two motors have completely different `Cyclic` methods, yet the call from outside is identical. **That is polymorphism.**

#### Step 5: Group

```iecst
FUNCTION_BLOCK FB_ActuatorGroup
VAR CONSTANT
    cMaxItems : INT := 10;
END_VAR
VAR
    _aItems : ARRAY[1..cMaxItems] OF I_Actuator;
    _nCount : INT;
END_VAR
```

```iecst
METHOD PUBLIC Add : BOOL
VAR_INPUT
    ipItem : I_Actuator;
END_VAR
// ---------- Implementation ----------
IF ipItem = 0 OR _nCount >= cMaxItems THEN
    Add := FALSE;
    RETURN;
END_IF
_nCount          := _nCount + 1;
_aItems[_nCount] := ipItem;
Add              := TRUE;
```

```iecst
METHOD PUBLIC StartAll
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO _nCount DO
    _aItems[i].Start();
END_FOR
```

```iecst
METHOD PUBLIC StopAll
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO _nCount DO
    _aItems[i].Stop();
END_FOR
```

```iecst
METHOD PUBLIC ResetAll
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO _nCount DO
    _aItems[i].Reset();
END_FOR
```

```iecst
METHOD PUBLIC Cyclic
VAR
    i : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO _nCount DO
    _aItems[i].Cyclic();
END_FOR
```

`Get` of the property `AnyError : BOOL` (declare `i : INT;` in the `VAR` of this `Get`):

```iecst
AnyError := FALSE;
FOR i := 1 TO _nCount DO
    IF _aItems[i].HasError THEN
        AnyError := TRUE;
    END_IF
END_FOR
```

#### Step 6: Program

```iecst
PROGRAM P_MultiMotor
VAR
    fbPump      : FB_DolMotor;
    fbFan       : FB_VfdMotor;
    fbGroup     : FB_ActuatorGroup;
    bInitDone   : BOOL;

    bStart      : BOOL;
    bStop       : BOOL;
    bReset      : BOOL;
    bPumpTrip   : BOOL;
    bAlarm      : BOOL;

    fbStartEdge : R_TRIG;
    fbResetEdge : R_TRIG;
END_VAR
// ---------- Implementation ----------
// Register only once
IF NOT bInitDone THEN
    fbGroup.Add(ipItem := fbPump);
    fbGroup.Add(ipItem := fbFan);
    fbFan.Speed := 1200.0;
    bInitDone   := TRUE;
END_IF

fbPump.bOverload := bPumpTrip;

fbStartEdge(CLK := bStart);
fbResetEdge(CLK := bReset);

IF fbResetEdge.Q THEN
    fbGroup.ResetAll();
END_IF
IF fbStartEdge.Q THEN
    fbGroup.StartAll();
END_IF

bAlarm := fbGroup.AnyError;
IF bStop OR bAlarm THEN
    fbGroup.StopAll();              // stop comes last, so it has the highest priority
END_IF

fbGroup.Cyclic();                   // required every cycle
```

Call `P_MultiMotor` from `MAIN`: `P_MultiMotor();`

#### How to test it

| Step | What to do | What you should see |
|---|---|---|
| 1 | Set `bStart` TRUE, then FALSE | `fbPump.bRelay` TRUE, `fbFan.nSpeedRaw` rises gradually |
| 2 | Set `bStop` TRUE, then FALSE | Relay OFF, fan ramps down |
| 3 | Start again, then set `bPumpTrip` TRUE | Pump stops immediately, `bAlarm` TRUE, fan ramps down |
| 4 | Keep `bPumpTrip` TRUE and pulse `bReset` | The alarm comes back, because the fault is still present |
| 5 | Set `bPumpTrip` FALSE, then pulse `bReset` | `bAlarm` FALSE |
| 6 | Pulse `bStart` | Both run again |

#### Try it yourself

1. Create an `FB_SimMotor` that only follows `_bCmdRun` and has no outputs. Add it to the group. **Notice that you did not have to change a single line in `FB_ActuatorGroup`.**
2. Override `Stop` in `FB_VfdMotor` so that it calls `SUPER^.Stop()` and also counts the stops.
3. Create a second interface named `I_SpeedControl` with a `Speed` property, and implement it only in `FB_VfdMotor`.

### Common OOP mistakes

| Mistake | What happens |
|---|---|
| Not calling `Cyclic()` every cycle | Outputs do not update |
| Calling a method on an empty interface variable | The PLC crashes. Check `<> 0` first |
| Calling `Add` every cycle | The list fills up immediately |
| Keeping a timer or counter in a method's `VAR` | It resets on every call |
| Overriding a parent method and forgetting `SUPER^` | The parent's work is skipped |
| Calling a method and expecting the body to run too | The body must be called separately |

### When should you use OOP?

- **Yes:** many devices of the same type, reusable libraries, simulation vs real hardware.
- **No:** a small machine with 3 motors. Simple FBs are enough.
- Avoid more than 2 levels of inheritance. Interfaces and composition (FBs inside FBs) stay cleaner.

---

## 22. FB_init, FB_exit and Online Change

### Constructor

Right-click the FB, choose **Add > Method** and pick `FB_init` from the dropdown. The first two parameters are fixed; you can add your own after them:

```iecst
METHOD FB_init : BOOL
VAR_INPUT
    bInitRetains : BOOL;
    bInCopyCode  : BOOL;            // TRUE = called because of an Online Change
    nAxisId      : UINT;            // your own parameter
END_VAR
// ---------- Implementation ----------
_nAxisId := nAxisId;
```

```iecst
VAR
    fbAxisX : FB_Axis(nAxisId := 1);
    fbAxisY : FB_Axis(nAxisId := 2);
END_VAR
```

### The three special methods

| Method | When it runs |
|---|---|
| `FB_init` | When the instance is created |
| `FB_reinit` | After the instance has been copied during an Online Change |
| `FB_exit` | Before the instance is removed (do your `__DELETE` here) |

Do not call these yourself; TwinCAT does it automatically.

### Download vs Online Change

| | Download | Online Change |
|---|---|---|
| Does the PLC stop? | Yes | No |
| Variables | Reset to initial values | Keep their values |
| Pointers | Fresh | **May become invalid** |
| When | Big changes, new project | Small changes on a running machine |

> Before an Online Change on a running machine, remember that the new logic takes effect immediately. If motion is active, bring the machine to a safe state first.

---

## 23. Memory alignment

TwinCAT 3 uses **8-byte alignment**, which means there is padding, as in C:

```iecst
TYPE ST_Bad :
STRUCT
    nSmall1 : SINT;                 // 1 byte + 7 padding
    fValue  : LREAL;                // 8 bytes
    nSmall2 : SINT;                 // 1 byte + 7 padding
END_STRUCT                          // total 24 bytes
END_TYPE
```

```iecst
TYPE ST_Good :
STRUCT
    fValue  : LREAL;                // 8 bytes
    nSmall1 : SINT;                 // 1 byte
    nSmall2 : SINT;                 // 1 byte + 6 padding
END_STRUCT                          // total 16 bytes
END_TYPE
```

**Rule:** put larger types first and smaller ones after them.

When data goes outside the PLC (TCP, serial, or ADS to C/C++/Python), the layout must be the same on both sides:

```iecst
{attribute 'pack_mode' := '1'}      // C: #pragma pack(1)
TYPE ST_Telegram :
STRUCT
    nHeader : BYTE;
    nId     : UINT;
    fValue  : REAL;
END_STRUCT                          // exactly 7 bytes
END_TYPE
```

---

## 24. Persistent data

Values such as a production count or a calibration offset must survive a restart:

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL PERSISTENT
    nTotalParts   : UDINT;
    fSensorOffset : LREAL := 0.0;
END_VAR
```

TwinCAT saves these values to a `.bootdata` file **during a normal shutdown or stop**.

> **Trap:** If the power fails suddenly, nothing is saved and you get the old values back. There are two solutions:
> 1. On a controller with a UPS, use Beckhoff's UPS function block. The exact block depends on the controller model.
> 2. Save the data yourself when a value changes, using `FB_WritePersistentData` (library `Tc2_Utilities`).

```iecst
PROGRAM P_SavePersistent
VAR
    fbWrite : FB_WritePersistentData;
    fbEdge  : R_TRIG;
    bSave   : BOOL;
END_VAR
// ---------- Implementation ----------
fbEdge(CLK := bSave);
fbWrite(
    NETID := '',                    // '' = local system
    PORT  := 851,                   // first PLC runtime
    START := fbEdge.Q);
```

Do not save every cycle; it shortens the life of the flash/SSD.

---

## 25. Multi-tasking

A project can have several tasks:

| Task | Cycle | Purpose |
|---|---|---|
| Fast | 1 ms | Motion, force control |
| Normal | 10 ms | Machine logic |
| Slow | 100 ms | HMI, logging |

In TwinCAT, a **lower priority number means a higher priority**.

### Race condition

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

---

## 26. Error handling

### Things that crash a PLC

| Mistake | Protection |
|---|---|
| Division by zero | Check before dividing |
| Null pointer | `IF p <> 0 AND_THEN ...` |
| Array out of bounds | `CheckBounds` + limit check |
| Infinite loop | Use FOR; add a maximum count to WHILE |

A crash means the PLC program stops. On a running machine, that is serious.

### Standard error pattern

Beckhoff's FBs follow a pattern like `bBusy`, `bError`, `nErrId`. Use the same pattern in your own FBs:

```iecst
FUNCTION_BLOCK FB_Cylinder
VAR_INPUT
    bExtend     : BOOL;
    bSensorOut  : BOOL;
    bReset      : BOOL;
    tTimeout    : TIME := T#3S;
END_VAR
VAR_OUTPUT
    bValve : BOOL;
    bDone  : BOOL;
    bBusy  : BOOL;
    bError : BOOL;
    nErrId : UDINT;
END_VAR
VAR
    fbTimeout : TON;
END_VAR
VAR CONSTANT
    cErrTimeout : UDINT := 16#8001;
END_VAR
// ---------- Implementation ----------
bValve := bExtend AND NOT bError;
bDone  := bValve AND bSensorOut;
bBusy  := bValve AND NOT bSensorOut;

fbTimeout(IN := bBusy, PT := tTimeout);
IF fbTimeout.Q THEN
    bError := TRUE;
    nErrId := cErrTimeout;
END_IF

IF bReset AND NOT bExtend THEN
    bError := FALSE;
    nErrId := 0;
END_IF
```

### Try-catch

```iecst
PROGRAM P_TryCatch
VAR
    exc     : __SYSTEM.ExceptionCode;
    nA      : INT := 10;
    nB      : INT := 0;
    nResult : INT;
    nErrors : UDINT;
END_VAR
// ---------- Implementation ----------
__TRY
    nResult := nA / nB;
__CATCH(exc)
    nErrors := nErrors + 1;
    nResult := 0;
__FINALLY
    ;                               // always runs
__ENDTRY
```

Check your version: this is available from **Build 4024** on 32-bit runtimes and from **Build 4026** on 64-bit runtimes. Do not use it instead of writing checks; treat it as the last safety net.

---

## 27. Motion control basics

Add the `Tc2_MC2` library. It is based on the PLCopen standard.

> **Run it on a simulation axis first.** Under MOTION, create an NC task, add an axis and do not link it to a drive. Before moving a real motor, make sure the limits, the E-stop and the safe area are in place.

```mermaid
flowchart TD
    A[ST code, Tc2_MC2 blocks] --> B[AXIS_REF]
    B --> C[NC axis<br/>calculates the trajectory]
    C --> D[EtherCAT]
    D --> E[Servo drive]
    E --> F[Motor + encoder]
    F --> C
```

```iecst
PROGRAM P_Motion
VAR
    Axis      : AXIS_REF;           // link this to the NC axis
    fbPower   : MC_Power;
    fbMove    : MC_MoveAbsolute;
    fbReset   : MC_Reset;
    bEnable   : BOOL;
    bReset    : BOOL;
    bCycle    : BOOL;
    nStep     : UINT;
    fTarget   : LREAL;
END_VAR
// ---------- Implementation ----------
Axis.ReadStatus();                  // every cycle, before anything else

fbPower(
    Axis            := Axis,
    Enable          := bEnable,
    Enable_Positive := bEnable,
    Enable_Negative := bEnable,
    Override        := 100.0);

fbReset(Axis := Axis, Execute := bReset);

CASE nStep OF
    0:  // wait for start
        IF bCycle AND fbPower.Status THEN
            fTarget := 100.0;
            nStep   := 10;
        END_IF

    10: // set Execute TRUE: the rising edge starts the move
        fbMove.Execute := TRUE;
        nStep := 20;

    20: // wait until it is complete
        IF fbMove.Done THEN
            fbMove.Execute := FALSE;
            fTarget := SEL(fTarget > 50.0, 100.0, 0.0);   // alternate between 100 and 0
            nStep   := 30;
        ELSIF fbMove.Error OR fbMove.CommandAborted THEN
            fbMove.Execute := FALSE;
            nStep := 99;
        END_IF

    30: // Execute was FALSE for one cycle, now the next move
        IF bCycle THEN
            nStep := 10;
        ELSE
            nStep := 0;
        END_IF

    99: // error
        IF bReset THEN
            nStep := 0;
        END_IF
ELSE
    nStep := 0;
END_CASE

// The FB call is OUTSIDE the CASE, every cycle
fbMove(Axis := Axis, Position := fTarget, Velocity := 50.0);
```

### The rule for FBs with Execute

1. The **rising edge** of `Execute` starts the command.
2. Keep calling the FB until `Done`, `Error` or `CommandAborted` appears.
3. Then call it **at least once** with `Execute := FALSE`; only then will the next command work.

If your axis will not move a second time, check step 3 first.

---

# Part 5: Becoming a Professional

## 28. Debugging

| Tool | When to use it |
|---|---|
| **Online view** (Login) | See live values |
| **Watch window** | Selected variables in one place |
| **Write values (Ctrl+F7)** | Write a value once |
| **Force values (F7)** | Hold a value. **Be very careful on a real machine** |
| **Breakpoint (F9)** | Stop at a line. **Never on a running machine**, because the whole PLC program stops |
| **Scope View** | Plots signals, best for fast signals |
| **ADSLOGSTR** | printf-style messages |
| **Cross reference** | Shows where a variable is used |

```iecst
IF fbErrorEdge.Q THEN               // the edge is needed, otherwise you get a message every cycle
    ADSLOGSTR(
        msgCtrlMask := ADSLOG_MSGTYPE_ERROR,
        msgFmtStr   := 'Motor fault: %s',
        strArg      := sErrorText);
END_IF
```

For automated unit testing, look at the open-source framework **TcUnit**.

---

## 29. Naming and coding style

This guide uses the following convention:

| Prefix | Meaning | Example |
|---|---|---|
| `b` | BOOL | `bRunning` |
| `n` | Integer | `nCount` |
| `f` | REAL / LREAL | `fSpeed` |
| `s` | STRING | `sName` |
| `ws` | WSTRING | `wsText` |
| `t` | TIME | `tDelay` |
| `a` | Array | `aData` |
| `p` | Pointer | `pBuffer` |
| `ref` | Reference | `refMotor` |
| `fb` | FB instance | `fbPump` |
| `st` | Struct instance | `stConfig` |
| `e` | Enum instance | `eState` |
| `u` | Union instance | `uData` |
| `ip` | Interface variable | `ipItem` |
| `c` | Constant | `cMaxSpeed` |
| `_` | Private variable of an FB | `_bOpen` |
| `FB_` `F_` `ST_` `E_` `I_` `U_` | Types | `FB_Motor`, `F_Scale` |

In this guide, `BYTE` and `WORD` variables that hold raw bits use `by` and `w` (`wStatus`), so that they stand out from numbers. Beckhoff's own convention uses `n` for these too.

### Good habits

- One FB, one job.
- No magic numbers; use constants or enums.
- Comments should explain **why**; the code already says **what**.
- Keep the project in **Git**. TwinCAT files (`.TcPOU`, `.TcDUT`, `.TcGVL`) are XML text.
- No logic in MAIN, only FB calls:

```mermaid
flowchart TD
    M[MAIN] --> A[Read and scale inputs]
    A --> B[Safety status and interlocks]
    B --> C[State machine]
    C --> D[Devices: motors, valves, axes]
    D --> E[Write outputs]
```

---

## 30. Top 15 mistakes C programmers make

| # | Mistake | Correct |
|---|---|---|
| 1 | `while(1)` or a wait loop | State machine |
| 2 | Assigning with `a = 5;` | `a := 5;` |
| 3 | Assuming `INT` is 32-bit | `DINT` |
| 4 | Assuming `AND` works like `&&` | `AND_THEN` |
| 5 | Calling an FB inside an `IF` | Call it every cycle, control it through its inputs |
| 6 | No edge detection on a button | `R_TRIG` |
| 7 | Expecting `REAL_TO_INT` to truncate | `TRUNC` |
| 8 | Putting the TRUE value first in `SEL` | `SEL(cond, falseVal, trueVal)` |
| 9 | Using `p + 1` for the next element | `p + SIZEOF(type)` or `p[1]` |
| 10 | Declaring a `TON` inside a method | Put it in the FB's `VAR` |
| 11 | Writing one output in two places | Only one place |
| 12 | Treating `REPEAT UNTIL` like do-while | The condition is reversed |
| 13 | Thinking `FOR i := 0 TO 10` runs 10 times | It runs 11 times |
| 14 | Not setting `Execute` back to FALSE | Reset it after Done |
| 15 | Assigning a pointer only once at startup | Assign it every cycle |

---

## 31. Practice exercises with solutions

Try each one yourself first, then open the solution.

### Exercise 1 (Easy): Toggle button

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

### Exercise 2 (Easy): Min, max and average of an array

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

### Exercise 3 (Medium): Tank level control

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

### Exercise 4 (Medium): Moving average FB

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

### Exercise 5 (Medium): Star-delta starter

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

### Exercise 6 (Hard): FIFO queue FB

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

## 32. Final project: Conveyor Sorting Station

Everything so far in one project. It works without hardware; test it by writing the inputs from the online view.

### The task

Parts arrive on a conveyor. A sensor measures their height. Parts that are too tall are rejected by a pusher, the others move on. Both are counted.

```mermaid
flowchart TD
    I[Idle] -->|Start| R[Running]
    R -->|Part sensor ON| M[Measuring, 300 ms]
    M -->|Height OK| G[Good count + 1]
    M -->|Too tall| P[Pushing]
    G -->|Part sensor OFF| R
    P -->|Pusher extended| B[Retracting]
    B -->|Pusher back home| R
    P -->|Timeout| E[Error]
    B -->|Timeout| E
    G -->|Timeout| E
    E -->|Reset| I
```

### Step 1: Enum

```iecst
{attribute 'qualified_only'}
{attribute 'strict'}
TYPE E_Station :
(
    Idle       := 0,
    Running    := 10,
    Measuring  := 20,
    Good       := 30,
    Pushing    := 40,
    Retracting := 50,
    Error      := 99
) UINT;
END_TYPE
```

### Step 2: Station FB

```iecst
FUNCTION_BLOCK FB_SortingStation
VAR_INPUT
    bStart       : BOOL;
    bStopNC      : BOOL;            // TRUE = OK
    bReset       : BOOL;
    bPartSensor  : BOOL;
    bPusherOut   : BOOL;            // pusher extended sensor
    bPusherHome  : BOOL;            // pusher home sensor
    fHeight      : LREAL;           // mm
    fMaxHeight   : LREAL := 50.0;   // mm
    tTimeout     : TIME := T#3S;
END_VAR
VAR_OUTPUT
    bConveyor : BOOL;
    bPusher   : BOOL;
    bError    : BOOL;
    eState    : E_Station;
    nGood     : UDINT;
    nReject   : UDINT;
END_VAR
VAR
    eStateOld   : E_Station;
    bEntry      : BOOL;
    fbStep      : TON;
    tStep       : TIME;
    bStepDone   : BOOL;
    fbStartEdge : R_TRIG;
    fbResetEdge : R_TRIG;
END_VAR
// ---------- Implementation ----------
fbStartEdge(CLK := bStart);
fbResetEdge(CLK := bReset);

// Step timer
bEntry    := eState <> eStateOld;
eStateOld := eState;
fbStep(IN := NOT bEntry, PT := tStep);
bStepDone := fbStep.Q AND NOT bEntry;

CASE eState OF
    E_Station.Idle:
        IF fbStartEdge.Q AND bStopNC THEN
            eState := E_Station.Running;
        END_IF

    E_Station.Running:
        IF bPartSensor THEN
            eState := E_Station.Measuring;
        END_IF

    E_Station.Measuring:
        tStep := T#300MS;           // time for the part to settle
        IF bStepDone THEN
            IF fHeight > fMaxHeight THEN
                eState := E_Station.Pushing;
            ELSE
                eState := E_Station.Good;
            END_IF
        END_IF

    E_Station.Good:
        tStep := tTimeout;
        IF bEntry THEN
            nGood := nGood + 1;
        END_IF
        IF NOT bPartSensor THEN
            eState := E_Station.Running;
        ELSIF bStepDone THEN
            eState := E_Station.Error;      // the part is stuck
        END_IF

    E_Station.Pushing:
        tStep := tTimeout;
        IF bEntry THEN
            nReject := nReject + 1;
        END_IF
        IF bPusherOut THEN
            eState := E_Station.Retracting;
        ELSIF bStepDone THEN
            eState := E_Station.Error;
        END_IF

    E_Station.Retracting:
        tStep := tTimeout;
        IF bPusherHome THEN
            eState := E_Station.Running;
        ELSIF bStepDone THEN
            eState := E_Station.Error;
        END_IF

    E_Station.Error:
        IF fbResetEdge.Q THEN
            eState := E_Station.Idle;
        END_IF
ELSE
    eState := E_Station.Error;
END_CASE

// Stop works from every state, but must not hide an Error
IF NOT bStopNC AND eState <> E_Station.Error THEN
    eState := E_Station.Idle;
END_IF

// Outputs in one place
bConveyor := (eState = E_Station.Running) OR (eState = E_Station.Good);
bPusher   := eState = E_Station.Pushing;
bError    := eState = E_Station.Error;
```

### Step 3: MAIN

```iecst
PROGRAM MAIN
VAR
    fbStation   : FB_SortingStation;
    bStart      : BOOL;
    bStopNC     : BOOL := TRUE;
    bReset      : BOOL;
    bPartSensor : BOOL;
    fHeight     : LREAL := 40.0;

    // Pusher simulation
    fbSimOut    : TON;
    fbSimHome   : TON;
END_VAR
// ---------- Implementation ----------
// The pusher takes 500 ms to extend and 500 ms to retract
fbSimOut(IN := fbStation.bPusher, PT := T#500MS);
fbSimHome(IN := NOT fbStation.bPusher, PT := T#500MS);

fbStation(
    bStart      := bStart,
    bStopNC     := bStopNC,
    bReset      := bReset,
    bPartSensor := bPartSensor,
    bPusherOut  := fbSimOut.Q,
    bPusherHome := fbSimHome.Q,
    fHeight     := fHeight);
```

### How to test it

| Step | What to do | What you should see |
|---|---|---|
| 1 | Set `bStart` TRUE, then FALSE | State `Running`, conveyor ON |
| 2 | `bPartSensor` TRUE, height 40 | `nGood` = 1 after 300 ms |
| 3 | `bPartSensor` FALSE within 3 s | Back to `Running` |
| 4 | `fHeight` 60, `bPartSensor` TRUE | Pusher moves, `nReject` = 1 |
| 5 | `bPartSensor` FALSE before the pusher is back | `Running` |
| 6 | A part with height 40, leave the sensor TRUE | `Error` after 3 s |
| 7 | `bReset` TRUE | `Idle` |

### Now upgrade it

1. Build an HMI in PLC Visualization: start/stop buttons, counts, state text.
2. Make `nGood` and `nReject` persistent.
3. Drive the pusher with a separate `FB_Cylinder` (from Section 26).
4. Create an `I_Pusher` interface with one real and one simulated implementation.
5. Run the conveyor on a simulation axis with `Tc2_MC2`.

---

## 33. 8-week learning plan

| Week | Sections | Goal for the week |
|---|---|---|
| 1 | 1 to 8 | Blink program, experiment with data types |
| 2 | 9 to 13 | Exercises 1 and 2 |
| 3 | 14 to 16 | Write your own `FB_Motor` without looking |
| 4 | 17, 18 | Traffic light, Exercise 5 |
| 5 | 19 | Exercises 3 and 4, PID on a simulated tank |
| 6 | 20, 21 | Exercise 6, OOP mini project (Multi-Motor System) |
| 7 | 22 to 27 | Move a simulation axis between 0 and 100 |
| 8 | 28 to 32 | Final project + HMI |

Writing code for 1 hour a day is better than reading for 7 hours once a week.

### Check yourself

- [ ] I can explain the scan cycle to someone in 1 minute
- [ ] I know the difference between a FUNCTION and a FUNCTION_BLOCK
- [ ] I can write a time-based sequence without `delay`
- [ ] I know when to use `R_TRIG`
- [ ] I can write a state machine with timeouts and error handling
- [ ] I know the difference between `AND` and `AND_THEN`
- [ ] I understand the `Execute` / `Done` handshake
- [ ] I can swap a device by using an interface

---

## 34. References

Beckhoff Infosys (official documentation):

- [Structured Text and Extended Structured Text](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2526757515.html)
- [ST expressions and operator precedence](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2528237963.html)
- [ST comments](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2528329355.html)
- [Keyboard shortcuts](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/8116040203.html)
- [Naming conventions](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/12073947403.html)
- [Identifier rules](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2529913227.html)
- [TIME and LTIME constants](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2529294987.html)
- [Date and time data types](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2529415819.html)
- [FB_LocalSystemTime](https://infosys.beckhoff.com/content/1033/tcplclib_tc2_utilities/35008651.html)
- [Division and division by zero](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2528875403.html)
- [SHL](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2528934539.html), [SEL](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2528956043.html), [MUX](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2528977547.html)
- [AND_THEN operator](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2528923787.html)
- [FOR loop](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2528280971.html)
- [FB_init, FB_reinit, FB_exit](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/5044757003.html)
- [Alignment](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/45035999813133451.html) and [pack_mode](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2529746059.html)
- [Multi-task data access](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/36028801603421963.html)
- [__TRY / __CATCH](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2529187211.html)
- [WritePersistentData](https://infosys.beckhoff.com/content/1033/tcplclib_tc2_utilities/35068555.html)
- [NC motion via PLC](https://infosys.beckhoff.com/content/1033/tf50x0_tc3_nc_ptp/10541540363.html)

---

## License

Copyright (c) 2026 Araham Abeddin

- **Guide (text and diagrams):** [CC BY 4.0](../LICENSE). You may share and adapt it, as long as you give credit.
- **Code examples:** [MIT](../LICENSE-CODE). You may use them in your own projects, including commercial ones.

---

> **Note:** This is an unofficial guide, not affiliated with Beckhoff Automation. The examples have been syntax-checked but not yet fully tested in TwinCAT. Test on a simulation before using any code on a real machine.
