# 6. Data types: ek-ek karke

**🌐 Language:** [English](../english-docs/06-data-types.md) | **Hinglish** · Part 1: Foundation

**Is chapter me:**

- [Sabse pehle: bit aur byte kya hote hain?](#sabse-pehle-bit-aur-byte-kya-hote-hain)
- [Signed aur unsigned](#signed-aur-unsigned)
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
- [Time aur date types: poori picture](#time-aur-date-types-poori-picture)
- [TIME](#time)
- [LTIME](#ltime)
- [DATE](#date)
- [TIME_OF_DAY (TOD)](#time_of_day-tod)
- [DATE_AND_TIME (DT)](#date_and_time-dt)
- [LDATE, LTOD, LDT](#ldate-ltod-ldt)
- [Time ke saath calculation](#time-ke-saath-calculation)
- [Asli ghadi ka time padhna](#asli-ghadi-ka-time-padhna)
- [Practice: time types](#practice-time-types)
- [STRING](#string)
- [WSTRING](#wstring)
- [`UINT` ya `WORD`? `USINT` ya `BYTE`?](#uint-ya-word-usint-ya-byte)
- [Kaunsa type choose karun?](#kaunsa-type-choose-karun)
- [Literals](#literals)
- [Quiz](#quiz)

---

Data type TwinCAT ko do baatein batata hai: variable me **kis tarah ki value** aayegi, aur uske liye **kitni memory** chahiye. Is chapter me har type alag se samjhaya hai.

## Sabse pehle: bit aur byte kya hote hain?

- **Bit** memory ka sabse chhota tukda hai. Wo ya to `0` hota hai ya `1`.
- **8 bits = 1 byte.**
- Jitne zyada bits, utna bada number aa sakta hai. `n` bits me `2^n` alag values aati hain: 8 bits me 256, 16 bits me 65536.

Har bit ka apna wajan (weight) hota hai. 8 bits me number 13 aisa dikhta hai:

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| Weight | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
| Value | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 1 |

`8 + 4 + 1 = 13`, isliye binary me 13 = `2#0000_1101`.

## Signed aur unsigned

- **Signed** types me negative aur positive dono aate hain: `SINT`, `INT`, `DINT`, `LINT`.
- **Unsigned** types 0 se shuru hote hain, negative nahi ho sakte: `USINT`, `UINT`, `UDINT`, `ULINT`. `U` ka matlab *unsigned*.

Dono memory same lete hain. Unsigned me aadhi values negative numbers par kharch nahi hoti, isliye uska maximum lagbhag double hota hai.

**Naam kaise padhein:** `S` = short (8 bit), koi letter nahi = 16 bit, `D` = double (32 bit), `L` = long (64 bit). Aage `U` = unsigned.

## BOOL

| Size | Range | C me |
|---|---|---|
| 8 bit | TRUE / FALSE | `bool` |

**Ye kya hai?** Sirf do values: `TRUE` (on, haan, 1) ya `FALSE` (off, nahi, 0). Ghar ke light switch jaisa.

```iecst
PROGRAM P_TypeBool
VAR
    bButton : BOOL;
    bLamp   : BOOL := FALSE;
END_VAR
// ---------- Implementation ----------
bLamp := bButton;
```

**Kab use karein:** Button, sensor, relay, lamp, aur har haan/nahi wala sawaal.

> **Dhyan do:** BOOL ko sirf ek bit chahiye, phir bhi memory me poora 1 byte leta hai.

## SINT

| Size | Range | C me |
|---|---|---|
| 8 bit | -128 to 127 | `int8_t` |

**Ye kya hai?** Bahut chhota poora number, negative bhi ho sakta hai. *Short integer.*

```iecst
VAR
    nOutdoorTemp : SINT := -15;
END_VAR
```

**Kab use karein:** Chhoti signed values, zyadatar tab jab koi device exactly 8 bit data bhejta hai.

## USINT

| Size | Range | C me |
|---|---|---|
| 8 bit | 0 to 255 | `uint8_t` |

**Ye kya hai?** Bahut chhota poora number jo kabhi negative nahi hota.

```iecst
VAR
    nPercent : USINT := 75;
END_VAR
```

**Kab use karein:** Percentage, station number, chhote counter.

> **Dhyan do:** 255 + 1 karoge to wapas 0 ho jayega.

## INT

| Size | Range | C me |
|---|---|---|
| 16 bit | -32768 to 32767 | `int16_t` |

**Ye kya hai?** PLC ka normal chhota poora number.

```iecst
VAR
    nAnalogRaw : INT;
    nOffset    : INT := -250;
END_VAR
```

**Kab use karein:** Analog terminal ki raw value, loop counter, chhoti quantity.

> **Dhyan do:** PC par C ka `int` aam taur par 32-bit hota hai. Yahan `INT` sirf 16-bit hai, isliye 40000 isme nahi aayega.

## UINT

| Size | Range | C me |
|---|---|---|
| 16 bit | 0 to 65535 | `uint16_t` |

**Ye kya hai?** Size `INT` jitna hi, par kabhi negative nahi.

```iecst
VAR
    nPortNumber : UINT := 48898;
END_VAR
```

**Kab use karein:** Port number, ID, fieldbus device ke register.

## DINT

| Size | Range | C me |
|---|---|---|
| 32 bit | -2147483648 to 2147483647 | `int32_t` |

**Ye kya hai?** Bada poora number, negative bhi. *Double integer.* C ke `int` ke sabse kareeb yahi hai.

```iecst
VAR
    nEncoderPos : DINT := -1250000;
END_VAR
```

**Kab use karein:** Encoder position, calculations, aur jab samajh na aaye ki kaunsa integer lein.

## UDINT

| Size | Range | C me |
|---|---|---|
| 32 bit | 0 to 4294967295 | `uint32_t` |

**Ye kya hai?** Bada poora number jo kabhi negative nahi hota.

```iecst
VAR
    nTotalParts : UDINT;
    nErrorId    : UDINT := 16#745;
END_VAR
```

**Kab use karein:** Production counter aur error code.

> **Dhyan do:** 0 - 1 karne par -1 nahi aata, 4294967295 aa jata hai.

## LINT / ULINT

| Size | Range | C me |
|---|---|---|
| 64 bit | LINT: -2^63 to 2^63 - 1<br/>ULINT: 0 to 2^64 - 1 | `int64_t` / `uint64_t` |

**Ye kya hai?** Bahut hi bade poore number.

```iecst
VAR
    nTimestampNs : ULINT;
    nEnergyTotal : LINT;
END_VAR
```

**Kab use karein:** Nanosecond timestamp, bahut bade total.

## REAL

| Size | Range | C me |
|---|---|---|
| 32 bit | ±3.4E38 | `float` |

**Ye kya hai?** Decimal point wala number. Lagbhag 7 digits tak sahi hota hai.

```iecst
VAR
    fTemperature : REAL := 25.5;
END_VAR
```

**Kab use karein:** Temperature, pressure aur baaki sensor values.

> **Dhyan do:** `25` ki jagah `25.0` likho, taaki dekhte hi pata chale ki decimal number hai.

## LREAL

| Size | Range | C me |
|---|---|---|
| 64 bit | ±1.8E308 | `double` |

**Ye kya hai?** `REAL` jaisa hi, par lagbhag 15 digits tak sahi.

```iecst
VAR
    fPosition : LREAL := 1234.56789;
END_VAR
```

**Kab use karein:** Motion control, axis position, exact calculation.

> **Dhyan do:** Decimal numbers ko kabhi `=` se compare mat karo. Rounding ki wajah se `0.1 + 0.2` exactly `0.3` nahi hota. Iski jagah `ABS(fA - fB) < 0.001` likho.

## BYTE

| Size | Range | C me |
|---|---|---|
| 8 bit | 16#00 to 16#FF | `uint8_t` |

**Ye kya hai?** 8 bits ka group. Yahan number nahi, **ek-ek bit** important hai. Socho 8 switches wala ek panel.

```iecst
VAR
    byLamps : BYTE := 2#0000_0101;
END_VAR
```

**Kab use karein:** Ek saath 8 lamp ya valve, serial communication ka raw data.

> **Dhyan do:** `2#0000_0101` ka matlab bit 0 aur bit 2 ON hain, baaki OFF. Ginti right side se, 0 se shuru hoti hai.

## WORD

| Size | Range | C me |
|---|---|---|
| 16 bit | 16#0000 to 16#FFFF | `uint16_t` |

**Ye kya hai?** 16 bits ka group.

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

**Kab use karein:** Drive ka status word aur control word. Har bit ka apna matlab hota hai, jo drive ke manual me milta hai.

## DWORD / LWORD

| Size | Range | C me |
|---|---|---|
| 32 bit / 64 bit | 16#0 to 16#FFFF_FFFF<br/>16#0 to 16#FFFF_FFFF_FFFF_FFFF | `uint32_t` / `uint64_t` |

**Ye kya hai?** 32 aur 64 bits ke group. *Double word* aur *long word.*

```iecst
VAR
    dwAlarmBits : DWORD := 16#0000_0001;
END_VAR
```

**Kab use karein:** Jab ek hi variable me bahut saare flags chahiye.

## Time aur date types: poori picture

TwinCAT me kai time types hain aur shuru me sab mix ho jate hain. Isliye pehle ek sawaal poocho:

- **Kitni der?** (duration, jaise stopwatch): `TIME`, `LTIME`
- **Kab?** (calendar ya deewar ki ghadi): `DATE`, `TOD`, `DT`

```mermaid
flowchart TD
    Q[Kya store karna hai?] --> A[Kitni der?]
    Q --> B[Kab?]
    A --> A1[TIME<br/>1 ms ke step]
    A --> A2[LTIME<br/>1 ns ke step]
    B --> B1[DATE<br/>sirf tareekh]
    B --> B2[TOD<br/>sirf ghadi ka time]
    B --> B3[DT<br/>tareekh + ghadi]
```

| Type | Kya rakhta hai | Prefix | Example | Sabse chhota step | Size |
|---|---|---|---|---|---|
| `TIME` | Kitni der | `T#` | `T#5S` | 1 ms | 32 bit |
| `LTIME` | Bahut precise duration | `LTIME#` | `LTIME#250US` | 1 ns | 64 bit |
| `DATE` | Tareekh | `D#` | `D#2026-12-22` | 1 din | 32 bit |
| `TOD` | Kitne baje | `TOD#` | `TOD#08:30:00` | 1 ms | 32 bit |
| `DT` | Tareekh + kitne baje | `DT#` | `DT#2026-12-22-09:30:00` | 1 s | 32 bit |

> **Dhyan do:** `TIME` = kitni der. `TOD` = kitne baje. `TIME_OF_DAY` ko short me `TOD` aur `DATE_AND_TIME` ko `DT` likhte hain.

## TIME

| Size | Range | C me |
|---|---|---|
| 32 bit | T#0ms to T#49d17h2m47s295ms | - |

**Ye kya hai?** **Kitni der**, jaise "5 second". Sabse chhota step 1 ms hai. Ye ghadi ka time nahi hai.

**Short me:**

```iecst
VAR
    tDelay : TIME := T#5S;
    tShort : TIME := T#250MS;
    tMixed : TIME := T#1H30M;
END_VAR
```

**Kaise likhein:** `T#` (ya `TIME#`), phir number aur unit.

| Unit | Matlab | Example |
|---|---|---|
| `d` | din | `T#2D` |
| `h` | ghante | `T#5H` |
| `m` | minute | `T#10M` |
| `s` | seconds | `T#5S` |
| `ms` | milliseconds | `T#250MS` |

> **Dhyan do:** `M` matlab minute aur `MS` matlab millisecond. `T#5M` 5 minute hai, 5 millisecond nahi.

**Sahi examples:**

```iecst
VAR
    tZero     : TIME := T#0MS;                  // sabse chhoti value
    tFive     : TIME := T#5S;                   // 5 second
    tOneHalf  : TIME := T#1S500MS;              // 1.5 second
    tMovie    : TIME := T#1H30M;                // 1 ghanta 30 minute
    tAllUnits : TIME := T#2D4H15M30S100MS;      // saari units ek saath
    tLongForm : TIME := TIME#5S;                // lamba prefix
    tSmall    : TIME := t#5s;                   // small letters bhi chalte hain
    tHundred  : TIME := T#100S;                 // 1 minute 40 second
    tNinety   : TIME := T#90M;                  // 1 ghanta 30 minute
    tMaximum  : TIME := T#49D17H2M47S295MS;     // sabse badi value
END_VAR
```

**Galat examples:**

| Galat | Kyun | Sahi |
|---|---|---|
| `T#5M68S` | Chhoti unit apni limit se upar hai (second 59 tak hi) | `T#6M8S` |
| `T#30M1H` | Order ulta hai | `T#1H30M` |
| `T#-5S` | Duration negative nahi hoti | `T#5S` |
| `5S` | `T#` bhool gaye | `T#5S` |

**Do rules yaad rakho:**

1. Order hamesha `d` → `h` → `m` → `s` → `ms` hota hai. Beech ki unit chhod sakte ho.
2. Sirf **sabse pehli (badi) unit** apni limit se upar ja sakti hai. Isiliye `T#100S` sahi hai, par `T#5M68S` galat.

**Kab use karein:** Timers (`TON`, `TOF`, `TP`), delay aur timeout. Sabse zyada yahi type use hoga.

**Example: 5 second baad motor chalu**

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
bMotor     := fbDelay.Q;                // bStart 5 s TRUE rahe, tab ON
tRemaining := tDelay - fbDelay.ET;      // kitna time bacha, HMI ke liye
```

> **Dhyan do:** Timer tabhi check hota hai jab program chalta hai. Task 10 ms ka hai to `T#15MS` agle cycle me, yaani lagbhag 20 ms par pata chalega.

## LTIME

| Size | Range | C me |
|---|---|---|
| 64 bit | 0 to lagbhag 584 saal | - |

**Ye kya hai?** Ye bhi duration hai, par 1 ns ke step me, yaani bahut zyada precise.

**Short me:**

```iecst
VAR
    tPrecise : LTIME := LTIME#1MS500US;
END_VAR
```

Isme do extra units milti hain:

| Unit | Matlab | Kitna chhota? |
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
    tMaximum  : LTIME := LTIME#213503D23H34M33S709MS551US615NS;     // lagbhag 584 saal
END_VAR
```

Order aur limit ke rules `TIME` jaise hi hain.

**Kab use karein:** Exact time measurement aur bahut fast process. Iske timers `LTON`, `LTOF` aur `LTP` hain. Normal delay ke liye `TIME` hi kaafi hai.

## DATE

| Size | Range | C me |
|---|---|---|
| 32 bit | D#1970-01-01 to D#2106-02-07 | - |

**Ye kya hai?** Sirf calendar ki tareekh, ghadi ka time nahi.

**Short me:**

```iecst
VAR
    dInstalled : DATE := D#2026-12-22;
END_VAR
```

**Kaise likhein:** `D#SAAL-MAHINA-DIN` ya `DATE#...`

```iecst
VAR
    dEarliest  : DATE := D#1970-01-01;          // sabse purani tareekh
    dInstalled : DATE := D#2026-12-22;
    dLongForm  : DATE := DATE#2026-12-22;       // lamba prefix
    dLatest    : DATE := D#2106-02-07;          // aakhri tareekh
END_VAR
```

> **Dhyan do:** `D#22-12-2026` galat hai. Saal pehle aata hai.

**Kab use karein:** Installation ki date, agli maintenance ki date.

## TIME_OF_DAY (TOD)

| Size | Range | C me |
|---|---|---|
| 32 bit | TOD#00:00:00 to TOD#23:59:59.999 | - |

**Ye kya hai?** Ghadi me kitne baje hain, bina tareekh ke.

**Short me:**

```iecst
VAR
    tdShiftFrom : TOD := TOD#08:30:00;
END_VAR
```

**Kaise likhein:** `TOD#GHANTA:MINUTE:SECOND`, 24 ghante wali ghadi me

```iecst
VAR
    tdMidnight : TOD := TOD#00:00:00;           // raat 12 baje
    tdMorning  : TOD := TOD#08:30:00;           // subah 8:30
    tdEvening  : TOD := TOD#20:30:00;           // raat 8:30
    tdExact    : TOD := TOD#15:36:30.123;       // milliseconds ke saath
    tdLast     : TOD := TOD#23:59:59.999;       // din ka aakhri pal
    tdLongForm : TIME_OF_DAY := TIME_OF_DAY#08:30:00;
END_VAR
```

| Galat | Kyun | Sahi |
|---|---|---|
| `TOD#24:00:00` | Ghante 0 se 23 tak hi hote hain | `TOD#00:00:00` |
| `TOD#08:30PM` | AM/PM nahi hota | `TOD#20:30:00` |

**Kab use karein:** Shift ka time, kisi fixed time par light jalana.

> **Inme confuse mat hona:** `T#8H30M` = saadhe aath ghante **tak**. `TOD#08:30:00` = saadhe aath **baje**.

## DATE_AND_TIME (DT)

| Size | Range | C me |
|---|---|---|
| 32 bit | DT#1970-01-01-00:00:00 to DT#2106-02-07-06:28:15 | - |

**Ye kya hai?** Tareekh aur ghadi ka time ek saath, jaise timestamp.

**Short me:**

```iecst
VAR
    dtLastError : DT := DT#2026-12-22-09:30:00;
END_VAR
```

**Kaise likhein:** `DT#SAAL-MAHINA-DIN-GHANTA:MINUTE:SECOND`

```iecst
VAR
    dtEarliest  : DT := DT#1970-01-01-00:00:00;     // sabse purani value
    dtLastError : DT := DT#2026-12-22-09:30:00;
    dtLongForm  : DATE_AND_TIME := DATE_AND_TIME#2026-12-22-21:45:10;
    dtLatest    : DT := DT#2106-02-07-06:28:15;     // aakhri value
END_VAR
```

> **Dhyan do:** Tareekh aur time ke beech `-` aata hai, space nahi. `DT` poore seconds me ginta hai, milliseconds store nahi karta.

**Kab use karein:** Logging: error kab aaya, part kab bana.

## LDATE, LTOD, LDT

Ye `DATE`, `TOD` aur `DT` ke 64-bit version hain. Ye nanoseconds me ginte hain aur inke liye **TwinCAT 3.1 Build 4026** ya naya chahiye. Shuruaat me inki zaroorat nahi padegi.

| 32 bit | 64 bit | Example |
|---|---|---|
| `DATE` | `LDATE` | `LDATE#2026-12-22` |
| `TOD` | `LTOD` | `LTOD#08:30:00.123456789` |
| `DT` | `LDT` | `LDT#2026-12-22-09:30:00.5` |

## Time ke saath calculation

| Calculation | Result | Matlab |
|---|---|---|
| `TIME + TIME` | `TIME` | 5 s + 2 s = 7 s |
| `TIME - TIME` | `TIME` | Kitna bacha |
| `TOD - TOD` | `TIME` | Do time ke beech kitni der |
| `DT - DT` | `TIME` | Do timestamp ke beech kitni der |
| `DT + TIME` | `DT` | Kuch der baad ka moment |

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

nMs      := TIME_TO_UDINT(T#1S500MS);           // 1500, hamesha milliseconds me
tFromHmi := UDINT_TO_TIME(nSeconds * 1000);     // T#8S

dDay     := DT_TO_DATE(dtStart);                // D#2026-12-22
tdClock  := DT_TO_TOD(dtStart);                 // TOD#09:30:00
```

> **Dhyan do:** `T#2S - T#5S` ka jawab -3 s nahi hota. `TIME` negative nahi hota, isliye wrap hokar lagbhag 49 din ban jata hai. Pehle compare karo: `IF tA >= tB THEN`. Isi wajah se 49 din se zyada ka `DT - DT` bhi `TIME` me nahi aata.

## Asli ghadi ka time padhna

`DT#2026-12-22-09:30:00` sirf ek **fixed value** hai. Ye chalti hui ghadi nahi hai. PC ka abhi ka time chahiye to `Tc2_Utilities` library ka `FB_LocalSystemTime` use karo:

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
fbClock(bEnable := TRUE, dwCycle := 5);         // har cycle call karo, har 5 s me sync hota hai

IF fbClock.bValid THEN                          // pehla sync hone me thoda time lagta hai
    dtNow  := SYSTEMTIME_TO_DT(fbClock.systemTime);
    dToday := DT_TO_DATE(dtNow);
    tdNow  := DT_TO_TOD(dtNow);

    bDayShift   := (tdNow >= TOD#08:30:00) AND (tdNow < TOD#17:00:00);
    bNightShift := (tdNow >= TOD#22:00:00) OR (tdNow < TOD#06:00:00);
END_IF
```

**Night shift me `OR` kyun?** Kyunki ye aadhi raat paar karti hai. Koi bhi time ek saath 22:00 ke baad **aur** 06:00 se pehle nahi ho sakta, isliye `AND` lagate to kabhi TRUE nahi hota.

> **Dhyan do:** Machine ke delay asli ghadi se mat napo, kyunki Windows time theek karta hai to ghadi jump kar sakti hai. Uske liye `TON` use karo.

## Practice: time types

1. 90 second ko `TIME` me do tareeke se likho.
2. `T#2M75S` sahi hai?
3. "Lunch 13:00 baje shuru hota hai" ke liye kaunsa type?
4. "Lunch 45 minute chalta hai" ke liye kaunsa type?
5. 15 August 2027 ko `DATE` me likho.
6. Kya aayega: `TIME_TO_UDINT(T#2S)`?

<details>
<summary>Solution</summary>

| # | Jawab | Kyun |
|---|---|---|
| 1 | `T#90S`, `T#1M30S` | Pehli unit limit se upar ja sakti hai |
| 2 | Nahi, `T#3M15S` likho | Chhoti unit me 75 nahi chalta |
| 3 | `TOD#13:00:00` | **Kab?** |
| 4 | `T#45M` | **Kitni der?** |
| 5 | `D#2027-08-15` | Saal, mahina, din |
| 6 | `2000` | `TIME` milliseconds me ginta hai |

</details>

## STRING

| Size | Range | C me |
|---|---|---|
| length + 1 byte | default 80 characters | `char[]` |

**Ye kya hai?** Text, jo **single quotes** me likhte hain.

```iecst
VAR
    sMachine : STRING     := 'Conveyor 1';
    sShort   : STRING(20) := 'Ready';
END_VAR
```

**Kab use karein:** Message, naam, HMI par dikhne wala text.

> **Dhyan do:** Declare ki hui length se lamba text kat jata hai.

## WSTRING

| Size | Range | C me |
|---|---|---|
| 2 bytes har character | default 80 characters | `wchar_t[]` |

**Ye kya hai?** Unicode text, jo **double quotes** me likhte hain. Hindi ya Chinese jaisi script ke liye.

```iecst
VAR
    wsText : WSTRING := "Unicode text";
END_VAR
```

**Kab use karein:** Kai languages wala HMI text.

## `UINT` ya `WORD`? `USINT` ya `BYTE`?

Size same hai. Fark is baat ka hai ki tum karna kya chahte ho:

| Sawaal | Use karo |
|---|---|
| Isse **calculation** karni hai? (jodna, compare karna) | `USINT`, `UINT`, `UDINT` |
| Iske **ek-ek bit** dekhne hain? | `BYTE`, `WORD`, `DWORD` |

## Kaunsa type choose karun?

```mermaid
flowchart TD
    Q[Kya store karna hai?] --> A[Haan ya nahi] --> A1[BOOL]
    Q --> B[Poora number] --> B1[DINT<br/>UDINT agar negative nahi]
    Q --> C[Decimal number] --> C1[REAL sensor ke liye<br/>LREAL motion ke liye]
    Q --> D[Ek-ek bit] --> D1[BYTE, WORD, DWORD]
    Q --> E[Text] --> E1[STRING]
    Q --> F[Kitni der] --> F1[TIME]
```

`ARRAY`, `STRUCT`, `ENUM` aur pointer inhi basic types se bante hain. Unke alag chapters aage hain.

## Literals

```iecst
VAR
    wHex   : WORD  := 16#A0FF;
    wBin   : WORD  := 2#1010_0000_1111_0000;  // underscore readability ke liye
    nBig   : DINT  := 1_000_000;
    fSci   : LREAL := 1.5E-3;
    nTyped : INT   := INT#100;                // type force karna
END_VAR
```

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/06-data-types/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 5. Variables](05-variables.md) | [Saare chapters](README.md) | [7. Operators: ek-ek karke →](07-operators.md)
