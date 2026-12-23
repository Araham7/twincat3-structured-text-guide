# 6. Data types, one by one

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/06-data-types.md) · Part 1: Foundation

**On this page:**

- [First: what are bits and bytes?](#first-what-are-bits-and-bytes)
- [Signed and unsigned](#signed-and-unsigned)
- [BOOL](#bool)
- [SINT](#sint)
- [USINT](#usint)
- [INT](#int)
- [UINT](#uint)
- [DINT](#dint)
- [UDINT](#udint)
- [LINT / ULINT](#lint--ulint)
- [REAL](#real)
- [LREAL](#lreal)
- [BYTE](#byte)
- [WORD](#word)
- [DWORD / LWORD](#dword--lword)
- [Time and date types: the big picture](#time-and-date-types-the-big-picture)
- [TIME](#time)
- [LTIME](#ltime)
- [DATE](#date)
- [TIME_OF_DAY (TOD)](#time_of_day-tod)
- [DATE_AND_TIME (DT)](#date_and_time-dt)
- [LDATE, LTOD, LDT](#ldate-ltod-ldt)
- [Calculating with time](#calculating-with-time)
- [Reading the real clock](#reading-the-real-clock)
- [Practice: time types](#practice-time-types)
- [STRING](#string)
- [WSTRING](#wstring)
- [`UINT` or `WORD`? `USINT` or `BYTE`?](#uint-or-word-usint-or-byte)
- [Which type should I choose?](#which-type-should-i-choose)
- [Literals](#literals)
- [Quiz](#quiz)

---

A data type tells TwinCAT two things: **what kind of value** a variable holds, and **how much memory** it needs. This chapter explains every type on its own.

## First: what are bits and bytes?

- A **bit** is the smallest piece of memory. It is either `0` or `1`.
- **8 bits = 1 byte.**
- With more bits you can store bigger numbers. With `n` bits you can store `2^n` different values: 8 bits give 256 values, 16 bits give 65536.

Each bit has a weight. Here is the number 13 in 8 bits:

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| Weight | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
| Value | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 1 |

`8 + 4 + 1 = 13`, so in binary 13 is `2#0000_1101`.

## Signed and unsigned

- **Signed** types can be negative or positive: `SINT`, `INT`, `DINT`, `LINT`.
- **Unsigned** types start at 0 and cannot be negative: `USINT`, `UINT`, `UDINT`, `ULINT`. The `U` stands for *unsigned*.

Both use the same memory. An unsigned type does not spend half its values on negative numbers, so its maximum is about twice as high.

**How to read the names:** `S` = short (8 bit), no letter = 16 bit, `D` = double (32 bit), `L` = long (64 bit). `U` in front = unsigned.

## BOOL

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

## SINT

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

## USINT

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

## INT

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

## UINT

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

## DINT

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

## UDINT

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

## LINT / ULINT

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

## REAL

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

## LREAL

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

## BYTE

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

## WORD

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

## DWORD / LWORD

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

## Time and date types: the big picture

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

## TIME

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

## LTIME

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

## DATE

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

## TIME_OF_DAY (TOD)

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

## DATE_AND_TIME (DT)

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

## LDATE, LTOD, LDT

These are the 64-bit versions of `DATE`, `TOD` and `DT`. They count in nanoseconds and need **TwinCAT 3.1 Build 4026** or newer. You will not need them in the beginning.

| 32 bit | 64 bit | Example |
|---|---|---|
| `DATE` | `LDATE` | `LDATE#2026-12-22` |
| `TOD` | `LTOD` | `LTOD#08:30:00.123456789` |
| `DT` | `LDT` | `LDT#2026-12-22-09:30:00.5` |

## Calculating with time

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

## Reading the real clock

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

## Practice: time types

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

## STRING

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

## WSTRING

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

## `UINT` or `WORD`? `USINT` or `BYTE`?

The size is the same. The difference is what you want to do with it:

| Question | Use |
|---|---|
| Do I want to **calculate** with it? (add, compare) | `USINT`, `UINT`, `UDINT` |
| Do I want to look at **individual bits**? | `BYTE`, `WORD`, `DWORD` |

## Which type should I choose?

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

## Literals

```iecst
VAR
    wHex   : WORD  := 16#A0FF;
    wBin   : WORD  := 2#1010_0000_1111_0000;  // underscores for readability
    nBig   : DINT  := 1_000_000;
    fSci   : LREAL := 1.5E-3;
    nTyped : INT   := INT#100;                // force the type
END_VAR
```

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/06-data-types/~quiz). You see at once whether an answer is right, and why.

---

[← 5. Variables](05-variables.md) | [All chapters](README.md) | [7. Operators, one by one →](07-operators.md)
