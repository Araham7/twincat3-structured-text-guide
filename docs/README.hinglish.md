# Structured Text (ST) for TwinCAT 3: Basics se Advanced

**🌐 Language:** [English](README.md) | **Hinglish**

Ye guide unke liye hai jinhe **C aati hai** aur ab **TwinCAT 3 me Structured Text** seekhna hai. Har topic me pehle C se comparison hai, phir ST ka code, phir wo galti jo C programmers aksar karte hain.

> **Kaise padhein:** Part 1 se 3 order me padho aur har code ko TwinCAT me type karke chalao (copy-paste mat karo). Part 4 aur 5 tab padho jab state machine khud se likhni aa jaye.

---

## Table of Contents

**Part 1: Foundation**
1. [Sabse bada mindset change: Scan Cycle](#1-sabse-bada-mindset-change-scan-cycle)
2. [TwinCAT 3 setup aur pehla program](#2-twincat-3-setup-aur-pehla-program)
3. [C vs ST cheat sheet](#3-c-vs-st-cheat-sheet)
4. [Comments](#4-comments)
5. [Variables](#5-variables)
6. [Data types: ek-ek karke](#6-data-types-ek-ek-karke)
7. [Operators: ek-ek karke](#7-operators-ek-ek-karke)
8. [Type conversion](#8-type-conversion)

**Part 2: Core Language**

9. [IF aur CASE](#9-if-aur-case)
10. [Loops](#10-loops)
11. [Arrays](#11-arrays)
12. [STRUCT, ENUM, UNION, ALIAS](#12-struct-enum-union-alias)
13. [Strings](#13-strings)

**Part 3: PLC Programming**

14. [PROGRAM, FUNCTION, FUNCTION_BLOCK](#14-program-function-function_block)
15. [Variable scopes: VAR ke saare types](#15-variable-scopes-var-ke-saare-types)
16. [Timers, counters, edge detection](#16-timers-counters-edge-detection)
17. [I/O mapping](#17-io-mapping)
18. [State machine: sabse important pattern](#18-state-machine-sabse-important-pattern)
19. [Analog scaling, filter aur PID](#19-analog-scaling-filter-aur-pid)

**Part 4: Advanced**

20. [Pointers aur references](#20-pointers-aur-references)
21. [Object-Oriented Programming](#21-object-oriented-programming)
22. [FB_init, FB_exit aur Online Change](#22-fb_init-fb_exit-aur-online-change)
23. [Memory alignment](#23-memory-alignment)
24. [Persistent data](#24-persistent-data)
25. [Multi-tasking](#25-multi-tasking)
26. [Error handling](#26-error-handling)
27. [Motion control basics](#27-motion-control-basics)

**Part 5: Professional Banna**

28. [Debugging](#28-debugging)
29. [Naming aur coding style](#29-naming-aur-coding-style)
30. [Top 15 galtiyan jo C programmers karte hain](#30-top-15-galtiyan-jo-c-programmers-karte-hain)
31. [Practice exercises with solutions](#31-practice-exercises-with-solutions)
32. [Final project: Conveyor Sorting Station](#32-final-project-conveyor-sorting-station)
33. [8-week learning plan](#33-8-week-learning-plan)
34. [References](#34-references)

---

# Part 1: Foundation

## 1. Sabse bada mindset change: Scan Cycle

C me `main()` ek baar chalta hai aur tum khud `while(1)` likhte ho. PLC me **runtime tumhare program ko baar-baar call karta hai**, fixed time par (jaise har 10 ms).

```mermaid
flowchart TD
    A[Task start, har 10 ms] --> B[Inputs read karo]
    B --> C[MAIN program upar se neeche tak ek baar chalao]
    C --> D[Outputs write karo]
    D --> E[Agle cycle ka wait]
    E --> A
```

C me socho to TwinCAT andar se kuch aisa karta hai:

```c
while (1) {
    read_inputs();
    MAIN();              // sirf ye part tum likhte ho
    write_outputs();
    wait_for_next_tick();
}
```

### Iske 4 seedhe matlab

1. **`while(1)` kabhi mat likho.** Cycle khatam hi nahi hoga aur PLC atak jayega.
2. **`delay()` ya `sleep()` nahi hota.** Time ke liye timer (`TON`) use karte hain, jise har cycle call karke poochte hain "time ho gaya kya?"
3. **PROGRAM ke variables apni value yaad rakhte hain** agle cycle tak. C ke `static` variables jaise.
4. **Input cycle ke beech me nahi badalta.** Cycle ke start me jo value padhi gayi, poore cycle me wahi rehti hai.

### Example: LED blink

Arduino/C style (PLC me **galat**):

```c
while (1) {
    led = !led;
    delay(500);
}
```

ST style (**sahi**):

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

Yahan koi cheez ruk nahi rahi. Har 10 ms me program aata hai, timer check karta hai aur nikal jata hai. Agar ye concept samajh aa gaya, to aadha PLC programming aa gaya.

> **Yaad rakho:** C me tum sochte ho "ye karo, phir ye karo". PLC me sochte ho "**abhi is waqt** kya hona chahiye?"

---

## 2. TwinCAT 3 setup aur pehla program

### Zaroori shabd

| Shabd | Matlab |
|---|---|
| **XAE** | Engineering side, jahan code likhte ho (Visual Studio shell) |
| **XAR** | Runtime, jahan code real-time me chalta hai |
| **POU** | Program Organization Unit: PROGRAM, FUNCTION ya FUNCTION_BLOCK |
| **DUT** | Data Unit Type: STRUCT, ENUM, UNION, ALIAS |
| **GVL** | Global Variable List |
| **Task** | Jo POU ko fixed cycle time par call karta hai |

### Project banane ke steps

1. **File > New > Project > TwinCAT XAE Project**
2. Solution Explorer me **PLC** par right click, **Add New Item > Standard PLC Project**
3. **POUs > MAIN** kholo
4. Code likho, phir **Build**
5. **Activate Configuration** karo aur Run mode me restart karo. Trial license maange to generate kar lo.
6. **PLC > Login**, phir **Start (F5)**

### Editor me do windows hoti hain

```mermaid
flowchart TD
    subgraph POU[Ek POU, jaise MAIN]
        D[Upar: Declaration window<br/>PROGRAM MAIN, VAR, END_VAR]
        I[Neeche: Implementation window<br/>Asli logic]
    end
    D --> I
```

Is guide ke code blocks me dono ek saath likhe hain. **`// ---------- Implementation ----------` line ke upar wala part declaration window me**, neeche wala implementation window me daalo.

### Pehla program

```iecst
PROGRAM MAIN
VAR
    nCounter : UDINT;
END_VAR
// ---------- Implementation ----------
nCounter := nCounter + 1;
```

Login karke dekho: `nCounter` lagatar badhega, kyunki program har cycle me chal raha hai. C me ye line ek hi baar chalti.

---

## 3. C vs ST cheat sheet

| Kaam | C | Structured Text |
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
| Ternary | `c ? x : y` | `SEL(c, y, x)` (order ulta hai!) |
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
| Pointer se member | `p->x` | `p^.x` |
| sizeof | `sizeof(x)` | `SIZEOF(x)` |
| NULL | `NULL` | `0` |
| switch | `switch / case / break` | `CASE / END_CASE` (break nahi) |
| do-while | `do {} while(c);` | `REPEAT ... UNTIL NOT c END_REPEAT` |
| break / continue | `break;` `continue;` | `EXIT;` `CONTINUE;` |
| return | `return x;` | `FunctionName := x; RETURN;` |
| typedef | `typedef int T;` | `TYPE T : INT; END_TYPE` |
| const | `const int N = 5;` | `VAR CONSTANT` me declare |

### Teen baatein turant yaad kar lo

- **ST case-insensitive hai.** `Motor`, `motor` aur `MOTOR` ek hi variable hain.
- **Har statement ke end me `;`** lagta hai.
- **`:=` assign, `=` compare.** `a = 5;` likhoge to assignment nahi hoga.

---

## 4. Comments

Compiler comments ko ignore karta hai. TwinCAT 3 me single-line aur multi-line dono comments hote hain.

| Type | C | Structured Text |
|---|---|---|
| Single line | `// text` | `// text` |
| Multi-line | `/* text */` | `(* text *)` |

```iecst
PROGRAM P_Comments
VAR
    nCount : INT;       // single-line comment
    nMax   : INT := 10; (* ye style ek line me bhi chalta hai *)
END_VAR
// ---------- Implementation ----------
// Single-line comment: line ke end par khatam
nCount := nCount + 1;

(* Multi-line comment:
   jitni chaho utni lines likh sakte ho *)
IF nCount > nMax THEN
    nCount := 0;
END_IF
```

### Keyboard shortcuts

| Kaam | Shortcut |
|---|---|
| Selection ko comment karna | `Ctrl+K`, phir `Ctrl+C` |
| Selection se comment hatana | `Ctrl+K`, phir `Ctrl+U` |

1. Jo line ya lines comment karni hain unhe select karo.
2. `Ctrl` dabaye rakho, pehle `K` dabao, phir `C`.

Ek line ho ya kai, shortcut same hai. Menu me ye command **Edit > Advanced** ke andar milti hai.

### Nested comments

C me `/* */` ke andar doosra `/* */` nahi aa sakta. TwinCAT me `(* *)` ke andar `(* *)` aa sakta hai:

```iecst
(* bahar wala comment
   (* andar wala comment *)
   ye abhi bhi bahar wale comment ka hissa hai *)
nCount := 0;
```

### Kaunsa use karein?

- **Zyadatar `//` use karo**, kai lines ke liye bhi. Closing `*)` galti se delete ho gaya to neeche ka code bhi comment ban sakta hai.
- `(* *)` lambe description ke liye, ya line ke sirf ek hisse ko comment karne ke liye use karo.
- Comment me **kyun** likho, **kya** to code khud bata raha hai.
- Purana code hamesha ke liye comment karke mat chhodo. History Git me rakho.

> **Note:** `///` documentation comments ke liye hota hai, jaise library document karte waqt.

---

## 5. Variables

C me `int x = 5;`, ST me **naam pehle, type baad me**:

```iecst
VAR
    nCount    : INT := 5;       // int16_t nCount = 5;
    fSpeed    : LREAL := 12.5;  // double fSpeed = 12.5;
    bRunning  : BOOL;           // default FALSE
END_VAR
```

Initial value na do to variable **0 / FALSE / empty string** se start hota hai. C ki tarah garbage nahi aata.

### Declaration ko kaise padhein

```iecst
VAR
    fMotorSpeed : LREAL := 100.0;   // rpm
END_VAR
```

| Hissa | Yahan | Matlab |
|---|---|---|
| Prefix | `f` | Data type batata hai (`f` = floating point) |
| Naam | `MotorSpeed` | Variable kis kaam ka hai |
| `:` | `:` | Naam aur type ko alag karta hai |
| Type | `LREAL` | Data type |
| `:=` value | `100.0` | Initial value (optional) |
| `;` | `;` | Declaration khatam (zaroori) |
| Comment | `// rpm` | Unit ya kaam (optional, par useful) |

### Naam `b`, `n`, `f`... se kyun shuru hote hain?

TwinCAT code me har jagah `bRunning`, `nCount`, `fSpeed` jaise naam dikhenge. Shuru ke letters **prefix hain, jo data type batate hain**. Beckhoff apni PLC programming conventions me yahi style recommend karta hai, aur ye guide bhi yahi follow karti hai.

**Ye convention hai, language ka rule nahi.** Compiler `Running` ya `speed` bhi accept kar lega. Prefix padhne wale ki madad ke liye hai:

```iecst
IF bStart AND (nCount > 10) THEN    // dekhte hi pata: BOOL, integer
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

Poori list [Section 29](#29-naming-aur-coding-style) me hai.

**Naam kaise banayein:**

1. Prefix chhote letters me likho: `f`
2. Uske baad har word capital letter se shuru karo: `MotorSpeed`
3. Dono jodo: `fMotorSpeed`

> **Inme confuse mat hona:** `ST_Motor` (capital prefix + underscore) ek **type** hai. `stMotor` (chhota prefix) us type ka **variable** hai. Same baat `FB_Motor` aur `fbMotor`, aur `E_State` aur `eState` ke liye bhi hai.

Purane projects aur doosre PLC brands me `iCount` ya `xStart` jaise style bhi dikhenge. Kisi existing project me kaam karo to wahan jo style pehle se hai wahi follow karo.

### Wo rules jo compiler sach me check karta hai

| Rule | Galat | Sahi |
|---|---|---|
| Sirf letters, digits aur `_` | `motor-speed` | `fMotorSpeed` |
| Digit se shuru nahi | `2ndMotor` | `bMotor2` |
| Space nahi | `motor speed` | `fMotorSpeed` |
| Keyword ko naam nahi bana sakte | `INT`, `IF` | `nValue` |

- Capital aur small letter se fark nahi padta: `nCount` aur `NCOUNT` ek hi variable hain.
- Naam me `__` (double underscore) mat use karo, TwinCAT ise andar se use karta hai.

### Constants

```iecst
VAR CONSTANT
    cMaxSpeed  : LREAL := 1500.0;
    cNumMotors : INT   := 4;
END_VAR
VAR
    aSpeed : ARRAY[1..cNumMotors] OF LREAL;  // constant se array size
END_VAR
```

---

## 6. Data types: ek-ek karke

Data type TwinCAT ko do baatein batata hai: variable me **kis tarah ki value** aayegi, aur uske liye **kitni memory** chahiye. Is chapter me har type alag se samjhaya hai.

### Sabse pehle: bit aur byte kya hote hain?

- **Bit** memory ka sabse chhota tukda hai. Wo ya to `0` hota hai ya `1`.
- **8 bits = 1 byte.**
- Jitne zyada bits, utna bada number aa sakta hai. `n` bits me `2^n` alag values aati hain: 8 bits me 256, 16 bits me 65536.

Har bit ka apna wajan (weight) hota hai. 8 bits me number 13 aisa dikhta hai:

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| Weight | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
| Value | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 1 |

`8 + 4 + 1 = 13`, isliye binary me 13 = `2#0000_1101`.

### Signed aur unsigned

- **Signed** types me negative aur positive dono aate hain: `SINT`, `INT`, `DINT`, `LINT`.
- **Unsigned** types 0 se shuru hote hain, negative nahi ho sakte: `USINT`, `UINT`, `UDINT`, `ULINT`. `U` ka matlab *unsigned*.

Dono memory same lete hain. Unsigned me aadhi values negative numbers par kharch nahi hoti, isliye uska maximum lagbhag double hota hai.

**Naam kaise padhein:** `S` = short (8 bit), koi letter nahi = 16 bit, `D` = double (32 bit), `L` = long (64 bit). Aage `U` = unsigned.

### BOOL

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

### SINT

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

### USINT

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

### INT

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

### UINT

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

### DINT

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

### UDINT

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

### LINT / ULINT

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

### REAL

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

### LREAL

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

### BYTE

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

### WORD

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

### DWORD / LWORD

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

### Time aur date types: poori picture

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

### TIME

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

### LTIME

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

### DATE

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

### TIME_OF_DAY (TOD)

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

### DATE_AND_TIME (DT)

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

### LDATE, LTOD, LDT

Ye `DATE`, `TOD` aur `DT` ke 64-bit version hain. Ye nanoseconds me ginte hain aur inke liye **TwinCAT 3.1 Build 4026** ya naya chahiye. Shuruaat me inki zaroorat nahi padegi.

| 32 bit | 64 bit | Example |
|---|---|---|
| `DATE` | `LDATE` | `LDATE#2026-12-22` |
| `TOD` | `LTOD` | `LTOD#08:30:00.123456789` |
| `DT` | `LDT` | `LDT#2026-12-22-09:30:00.5` |

### Time ke saath calculation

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

### Asli ghadi ka time padhna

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

### Practice: time types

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

### STRING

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

### WSTRING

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

### `UINT` ya `WORD`? `USINT` ya `BYTE`?

Size same hai. Fark is baat ka hai ki tum karna kya chahte ho:

| Sawaal | Use karo |
|---|---|
| Isse **calculation** karni hai? (jodna, compare karna) | `USINT`, `UINT`, `UDINT` |
| Iske **ek-ek bit** dekhne hain? | `BYTE`, `WORD`, `DWORD` |

### Kaunsa type choose karun?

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

### Literals

```iecst
VAR
    wHex   : WORD  := 16#A0FF;
    wBin   : WORD  := 2#1010_0000_1111_0000;  // underscore readability ke liye
    nBig   : DINT  := 1_000_000;
    fSci   : LREAL := 1.5E-3;
    nTyped : INT   := INT#100;                // type force karna
END_VAR
```

---

## 7. Operators: ek-ek karke

**Operator** wo symbol ya word hai jo values ke saath kuch karta hai. `nA + nB` me operator `+` hai, aur `nA`, `nB` **operands** hain.

| Group | Operators | Kis sawaal ka jawab |
|---|---|---|
| Assignment | `:=` `S=` `R=` | Variable me kaunsi value jayegi? |
| Arithmetic | `+` `-` `*` `/` `MOD` `EXPT` | Calculation ka result kya hai? |
| Comparison | `=` `<>` `<` `>` `<=` `>=` | Ye baat sach hai ya nahi? |
| Logic | `NOT` `AND` `OR` `XOR` `AND_THEN` `OR_ELSE` | Kai conditions ko kaise jodein? |
| Bit | `AND` `OR` `XOR` `NOT` `SHL` `SHR` `ROL` `ROR` | Ek-ek bit ka kya hoga? |
| Selection | `SEL` `MUX` `MIN` `MAX` `LIMIT` | Inme se kaunsi value lun? |

Neeche har operator ek hi tareeke se samjhaya hai:

- **Kya karta hai** ek-do line me
- **Syntax**, kaise likhte hain
- **Step by step** ya **result table**
- **Machine par**, asli use
- **Dhyan do**, aam galti

---

### 1. Assignment operators

Ye variable ke **andar** value daalte hain.

#### `:=` (value daalna)

**Kya karta hai:** **Right** side calculate karta hai aur result **left** wale variable me rakh deta hai.

**Syntax:** `variable := value;` · **C me:** `=`

Variable ko ek dabba samjho. `:=` purani cheez nikal kar nayi value daal deta hai.

```iecst
nCount := 5;
nCount := nCount + 1;
```

**Step by step,** `nCount := nCount + 1` ka

1. Purani value padho: 5
2. 1 jodo: 5 + 1 = 6
3. 6 ko `nCount` me rakho

Maths me "x = x + 1" galat hai. Program me iska matlab hai "**naya** x = **purana** x + 1".

**Machine par:** motor ON karna aur speed dena.

```iecst
bMotorOn := TRUE;
fSpeed   := 750.0;
```

Right side me sawaal bhi ho sakta hai. Jawab (TRUE ya FALSE) variable me jata hai:

```iecst
bTooHot := fTemp > 80.0;
```

> **Dhyan do:** `nCount = 5;` kuch assign nahi karta, sirf compare karta hai. Hamesha `:=` likho.

#### `S=` (set: ON karke pakde rakhna)

**Kya karta hai:** Right side TRUE ho to variable TRUE ho jata hai aur TRUE hi **rehta** hai. Right side FALSE ho to **kuch nahi hota**.

**Syntax:** `bVariable S= bCondition;` · **C me:** aisa kuch nahi

Ye iska short form hai:

```iecst
IF bCondition THEN
    bVariable := TRUE;
END_IF
```

**`:=` aur `S=` me fark:**

| Time | `bFault` | `bLamp1 := bFault` | `bLamp2 S= bFault` |
|---|---|---|---|
| Pehle | FALSE | FALSE | FALSE |
| Fault aaya | TRUE | TRUE | **TRUE** |
| Fault gaya | FALSE | FALSE | **TRUE** (yaad raha) |

**Machine par:** raat me ek second ke liye fault aaya. Subah operator ko alarm lamp jalta hua dikhna chahiye.

```iecst
bAlarmLamp S= bOverheated;
```

> **Dhyan do:** `S=` kabhi OFF nahi karta. Saath me `R=` nahi likha to variable PLC restart hone tak TRUE hi rahega.

#### `R=` (reset: OFF karna)

**Kya karta hai:** `S=` ka ulta. Right side TRUE ho to variable FALSE ho jata hai. FALSE ho to kuch nahi hota.

**Syntax:** `bVariable R= bCondition;`

```iecst
bAlarmLamp S= bOverheated;
bAlarmLamp R= bResetButton;
```

| Step | `bOverheated` | `bResetButton` | `bAlarmLamp` |
|---|---|---|---|
| Shuru me | FALSE | FALSE | FALSE |
| Garam hua | TRUE | FALSE | **TRUE** |
| Thanda hua | FALSE | FALSE | **TRUE** (pakda hua) |
| Reset dabaya | FALSE | TRUE | FALSE |
| Abhi bhi garam **aur** reset dabaya | TRUE | TRUE | FALSE (`R=` baad me hai) |

> **Dhyan do:** **Order important hai.** Program upar se neeche chalta hai, isliye aakhri line jeetti hai. Jis cheez ka rukna zaroori hai, usme `R=` ko `S=` ke **baad** likho.

**Saar:**

| Operator | Right side TRUE | Right side FALSE |
|---|---|---|
| `:=` | TRUE ho jata hai | FALSE ho jata hai |
| `S=` | TRUE ho jata hai | jaisa tha waisa |
| `R=` | FALSE ho jata hai | jaisa tha waisa |

---

### 2. Arithmetic operators

Ye numbers ke saath calculation karte hain. Chhote examples me `nA` = 17 aur `nB` = 5 hai.

#### `+` (jodna)

**Kya karta hai:** Do values ko jodta hai.

**Syntax:** `result := a + b;`

```iecst
nR := nA + nB;                  // 17 + 5 = 22
nR := nA + nB + 10;             // 32
tR := T#5S + T#500MS;           // T#5S500MS
```

**Machine par:** do conveyor ke boxes ki kul ginti.

```iecst
nTotalBoxes := nBoxesLine1 + nBoxesLine2;
```

> **Dhyan do:** Result variable me fit hona chahiye. `INT` 32767 par khatam hota hai, isliye 32000 + 1000 ko `INT` me rakhoge to 33000 ki jagah -32536 aayega, bina kisi error ke. Bade numbers ke liye `DINT` lo. Aur `+` se text nahi judta, uske liye `CONCAT` hai.

#### `-` (ghatana)

**Kya karta hai:** Left value me se right value ghatata hai. Akeli value ke aage ho to sign ulta kar deta hai.

**Syntax:** `result := a - b;` ya `result := -a;`

```iecst
nR := nA - nB;                  // 17 - 5 = 12
nR := nB - nA;                  // 5 - 17 = -12
nR := -nA;                      // -17
```

**Machine par:** kitne parts abhi baaki hain?

```iecst
nRemaining := nTargetParts - nDoneParts;
```

> **Dhyan do:** Unsigned types (`UINT`, `UDINT`) negative nahi ho sakte. `UINT` me 3 - 5 karoge to 65534 aayega. Result negative ho sakta ho to `INT` ya `DINT` lo.

#### `*` (guna)

**Kya karta hai:** Do values ko guna karta hai.

**Syntax:** `result := a * b;`

```iecst
nR := nA * nB;                  // 17 * 5 = 85
fR := 2.5 * 4.0;                // 10.0
```

**Machine par:** doori = speed × time.

```iecst
fDistance := fSpeed * fSeconds;         // 50.0 mm/s * 3.0 s = 150.0 mm
```

> **Dhyan do:** Guna se number jaldi bada hota hai. 300 * 200 = 60000 `INT` me nahi aata. Pehle convert karo: `INT_TO_DINT(nA) * INT_TO_DINT(nB)`.

#### `/` (bhaag)

**Kya karta hai:** Left value ko right value se bhaag deta hai. Result **type** par depend karta hai:

| Type | Example | Result | Kyun |
|---|---|---|---|
| Integer | `17 / 5` | `3` | decimal wala hissa kat gaya |
| Integer | `19 / 5` | `3` | kata gaya, round **nahi** hua |
| `REAL`, `LREAL` | `17.0 / 5.0` | `3.4` | decimal bacha raha |

**Syntax:** `result := a / b;`

**Machine par:** achhe parts ka percentage. Yahan calculation ka order important hai!

```iecst
// nGood = 45, nTotal = 50
nPercent := nGood / nTotal * 100;       // GALAT: 45 / 50 = 0, aur 0 * 100 = 0
nPercent := nGood * 100 / nTotal;       // SAHI: 4500 / 50 = 90
```

> **Dhyan do:** **Zero se divide karne par TwinCAT me hamesha exception aata hai aur task ruk jata hai**, integer ho ya decimal. Pehle check karo:

```iecst
IF nTotal <> 0 THEN
    nPercent := nGood * 100 / nTotal;
ELSE
    nPercent := 0;
END_IF
```

#### `MOD` (bacha hua)

**Kya karta hai:** Do integers ko divide karta hai aur jo **bacha** wo deta hai.

**Syntax:** `result := a MOD b;` · **C me:** `%`

**Step by step,** `17 MOD 5` ka

1. 17 me 5 kitni baar aata hai? 3 baar
2. 3 * 5 = 15
3. Bacha: 17 - 15 = **2**

Dekho result gol-gol ghoomta hai. 5 tak kabhi nahi pahunchta:

| `n` | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| `n MOD 5` | 0 | 1 | 2 | 3 | 4 | **0** | 1 | 2 |

**Machine par:** teen aam use:

```iecst
bEven     := (nParts MOD 2) = 0;                // even ya odd
bBoxFull  := (nParts > 0) AND ((nParts MOD 12) = 0);    // har 12va part
nIndex    := (nIndex + 1) MOD 10;               // 0, 1, ... 9, 0, 1, ...
```

3725 second ko ghante, minute, second me badalna:

```iecst
nHours   := nTotalSec / 3600;                   // 1
nMinutes := (nTotalSec MOD 3600) / 60;          // 125 / 60 = 2
nSeconds := nTotalSec MOD 60;                   // 5
```

> **Dhyan do:** `MOD` sirf integers ke saath chalta hai, aur `MOD 0` bhi zero se divide hi hai.

#### `EXPT` (power)

**Kya karta hai:** Value ko khud se kai baar guna karta hai.

**Syntax:** `result := EXPT(base, exponent);` · **C me:** `pow()`

```iecst
fR := EXPT(2.0, 3.0);           // 2 * 2 * 2 = 8.0
fR := EXPT(10.0, 2.0);          // 100.0
```

**Machine par:** 10.0 diameter wale gol tank ka area.

```iecst
fArea := 3.14159 * EXPT(fDiameter / 2.0, 2.0);  // lagbhag 78.54
```

> **Dhyan do:** ST me power ke liye `^` nahi hota, wo pointer ka hai. Sirf square chahiye to `fX * fX` kaafi hai.

#### `ABS` aur `SQRT`

Asal me ye functions hain, par utne hi use hote hain.

**Kya karta hai:** `ABS` minus sign hata deta hai (kitna bada, direction chahe jo ho). `SQRT` square root deta hai.

```iecst
nR := ABS(-17);                 // 17
nR := ABS(17);                  // 17
fR := SQRT(16.0);               // 4.0, kyunki 4 * 4 = 16
```

**Machine par:** axis target ke kaafi paas hai? Wo thoda aage bhi ho sakta hai, thoda peeche bhi.

```iecst
bInPosition := ABS(fTarget - fActual) < 0.5;
```

> **Dhyan do:** Negative number ka square root nahi hota. Pehle `fX >= 0.0` check karo.

---

### 3. Comparison operators

Ye do values ke baare me sawaal poochte hain. **Jawab hamesha BOOL hota hai**: TRUE (haan) ya FALSE (nahi).

Chhe ke chhe ek nazar me, 80 se compare karke:

| `nTemp` | `= 80` | `<> 80` | `< 80` | `> 80` | `<= 80` | `>= 80` |
|---|---|---|---|---|---|---|
| 79 | FALSE | **TRUE** | **TRUE** | FALSE | **TRUE** | FALSE |
| 80 | **TRUE** | FALSE | FALSE | FALSE | **TRUE** | **TRUE** |
| 81 | FALSE | **TRUE** | FALSE | **TRUE** | FALSE | **TRUE** |

Beech wali row dekho: `<` aur `<=` ka fark sirf theek 80 par dikhta hai.

#### `=` (barabar hai?)

**Kya karta hai:** Dono values bilkul same hon to TRUE.

**Syntax:** `a = b` · **C me:** `==`

```iecst
IF nRecipe = 3 THEN
    sProduct := 'Bottle';
END_IF

bIsReady := sState = 'READY';           // text ke saath bhi chalta hai
```

> **Dhyan do:** do trap:

1. **Decimal numbers:** `0.1 + 0.2` exactly `0.3` nahi hota. `ABS(fA - fB) < 0.001` use karo.
2. **Counter:** `IF nCount = 100` me counter 99 se seedha 101 ho gaya to moment chhoot jayega. `>=` safe hai.

#### `<>` (barabar nahi hai?)

**Kya karta hai:** `=` ka ulta. Values alag hon to TRUE.

**Syntax:** `a <> b` · **C me:** `!=`

**Machine par:** pichle cycle se kuch badla kya?

```iecst
bChanged   := nRecipe <> nRecipeOld;
nRecipeOld := nRecipe;                  // agle cycle ke liye yaad rakho
```

Ek aur bahut common use, divide se pehle check: `IF nTotal <> 0 THEN`.

#### `<` (chhota hai?)

**Kya karta hai:** Left value chhoti ho to TRUE. **Barabar hone par FALSE.**

**Syntax:** `a < b`

**Machine par:** tank khali hone lage to pump ON.

```iecst
IF fLevel < 20.0 THEN
    bPump := TRUE;
END_IF
```

#### `>` (bada hai?)

**Kya karta hai:** Left value badi ho to TRUE. **Barabar hone par FALSE.**

**Syntax:** `a > b`

**Machine par:** zyada garam hona.

```iecst
bOverTemp := fTemp > 80.0;              // 80.0 abhi theek hai, 80.1 nahi
```

> **Yaad rakhne ka tareeka:** khula muh hamesha badi value ki taraf hota hai: `5 < 9` aur `9 > 5`.

#### `<=` (chhota ya barabar?)

**Kya karta hai:** Left value chhoti **ya barabar** ho to TRUE.

**Syntax:** `a <= b`

**Machine par:** zyada se zyada 50 kg rakh sakte hain. Theek 50 bhi allowed hai.

```iecst
bLoadOk := fWeight <= 50.0;
```

> **Dhyan do:** `<=` likho, `=<` kabhi nahi.

#### `>=` (bada ya barabar?)

**Kya karta hai:** Left value badi **ya barabar** ho to TRUE.

**Syntax:** `a >= b`

**Machine par:** 12 parts aa gaye to box full.

```iecst
IF nParts >= 12 THEN
    bBoxFull := TRUE;
END_IF
```

#### Range check karna

"Temperature 10 aur 90 ke beech hai?" ke liye **do** comparison chahiye, `AND` se jude hue:

```iecst
bInRange  := (fTemp >= 10.0) AND (fTemp <= 90.0);
bOutside  := (fTemp < 10.0) OR (fTemp > 90.0);
```

> **Dhyan do:** `10 < fTemp < 90` ST me nahi chalta.

---

### 4. Logic operators

Ye BOOL values (haan/nahi wale jawab) ko jod kar ek jawab banate hain. Neeche ki tables **truth table** hain: har possible input aur uska result.

#### `NOT` (ulta)

**Kya karta hai:** Jawab ko ulta kar deta hai.

**Syntax:** `NOT a` · **C me:** `!`

| A | NOT A |
|---|---|
| FALSE | **TRUE** |
| TRUE | FALSE |

**Machine par:** door band **nahi** hai to machine roko.

```iecst
IF NOT bDoorClosed THEN
    bMotor := FALSE;
END_IF

bLed := NOT bLed;                       // toggle: ON ka OFF, OFF ka ON
```

> **Dhyan do:** `NOT` sirf apne theek baad wali cheez par lagta hai. `NOT bA AND bB` ka matlab `(NOT bA) AND bB` hai. Sab ulta karna ho to bracket lagao: `NOT (bA AND bB)`.

#### `AND` (sab TRUE hone chahiye)

**Kya karta hai:** Tabhi TRUE jab **har** condition TRUE ho. Ek bhi FALSE hui to result FALSE.

**Syntax:** `a AND b` · **C me:** `&&`

| A | B | A AND B |
|---|---|---|
| FALSE | FALSE | FALSE |
| FALSE | TRUE | FALSE |
| TRUE | FALSE | FALSE |
| TRUE | TRUE | **TRUE** |

Electrical me: switch **series** me. Current tabhi jayega jab sab band (closed) hon.

```mermaid
flowchart LR
    P[24 V] --> S1[Switch A] --> S2[Switch B] --> L[Lamp]
```

**Machine par:** press tabhi chale jab teeno baatein sahi hon.

```iecst
bPress := bStart AND bDoorClosed AND bOilOk;
```

> **Dhyan do:** ST ka `AND` hamesha **dono** side dekhta hai, C ke `&&` jaisa nahi. Right side tabhi safe ho jab left TRUE ho, to `AND_THEN` lo.

#### `OR` (kam se kam ek TRUE)

**Kya karta hai:** **Ek ya zyada** condition TRUE ho to TRUE. FALSE tabhi jab sab FALSE hon.

**Syntax:** `a OR b` · **C me:** `||`

| A | B | A OR B |
|---|---|---|
| FALSE | FALSE | FALSE |
| FALSE | TRUE | **TRUE** |
| TRUE | FALSE | **TRUE** |
| TRUE | TRUE | **TRUE** |

Electrical me: switch **parallel** me. Ek bhi band (closed) ho to kaafi hai.

```mermaid
flowchart LR
    P[24 V] --> S1[Switch A] --> L[Lamp]
    P --> S2[Switch B] --> L
```

**Machine par:** kai faults ka ek common alarm.

```iecst
bAlarm := bOverTemp OR bLowOil OR bMotorTrip;
```

> **Dhyan do:** Comparison ko short nahi kar sakte. `IF nMode = 1 OR 2` galat hai. `IF (nMode = 1) OR (nMode = 2) THEN` likho.

#### `XOR` (sirf ek TRUE)

**Kya karta hai:** *Exclusive OR.* Dono values **alag** hon to TRUE.

**Syntax:** `a XOR b` · **C me:** do bool par `!=`

| A | B | A XOR B |
|---|---|---|
| FALSE | FALSE | FALSE |
| FALSE | TRUE | **TRUE** |
| TRUE | FALSE | **TRUE** |
| TRUE | TRUE | FALSE |

**`OR` ya `XOR`?** Fark sirf aakhri row ka hai. "Chai ya coffee, dono bhi le sakte ho" `OR` hai. "Chai ya coffee, sirf ek" `XOR` hai.

**Machine par:** valve me ek sensor "open" ka hai, ek "closed" ka. Dono me se sirf ek TRUE hona chahiye. Dono TRUE ya dono FALSE hain to valve chal raha hai ya sensor kharab hai.

```iecst
bValvePositionOk := bSensorOpen XOR bSensorClosed;
bStairLamp       := bSwitchDown XOR bSwitchUp;      // seedhi ki light, do switch se
```

#### `AND_THEN` (AND jo pehle ruk sakta hai)

**Kya karta hai:** Truth table `AND` wali hi hai. Par left side FALSE ho to result pehle se pakka hai, isliye right side **dekha hi nahi jata**.

**Syntax:** `a AND_THEN b` · **C me:** `&&`

**Step by step,** jab `nIndex` = 50 hai aur array 9 par khatam hota hai:

| Code | Left side | Right side | Result |
|---|---|---|---|
| `AND` | FALSE | **phir bhi padha jata hai**: element 50 hai hi nahi | kisi aur ki memory padh li |
| `AND_THEN` | FALSE | chhod diya | FALSE, safe |

```iecst
IF ((nIndex >= 0) AND (nIndex <= 9)) AND_THEN (aData[nIndex] > 100) THEN
    bFound := TRUE;
END_IF

IF (pData <> 0) AND_THEN (pData^ > 10) THEN     // pointer check
    bOk := TRUE;
END_IF
```

**Kab use karein:** jab left side, right side ke liye **safety check** ho.

#### `OR_ELSE` (OR jo pehle ruk sakta hai)

**Kya karta hai:** Truth table `OR` wali hi hai. Left side TRUE ho to right side nahi dekha jata.

**Syntax:** `a OR_ELSE b` · **C me:** `||`

**Machine par:** abhi koi part nahi, **ya** kharab zyada hain: packing mat shuru karo. Normal `OR` me `nTotal` = 0 hone par zero se divide ho jata.

```iecst
IF (nTotal = 0) OR_ELSE (nBad * 100 / nTotal > 5) THEN
    bPackingAllowed := FALSE;
END_IF
```

#### `NOT` ko `AND` aur `OR` ke saath

| Likha | Matlab | Iske barabar |
|---|---|---|
| `NOT (bA AND bB)` | dono ek saath nahi | `NOT bA OR NOT bB` |
| `NOT (bA OR bB)` | dono me se koi nahi | `NOT bA AND NOT bB` |

`NOT` ko bracket ke andar le jao to `AND` ka `OR` ho jata hai aur `OR` ka `AND`.

#### Sab ek saath: start/stop with self-holding

Ye PLC programming ki sabse mashhoor line hai:

```iecst
bMotor := (bStart OR bMotor) AND NOT bStop;
```

Ise tod kar dekho:

1. `bStart OR bMotor`: start dabaya hai, **ya** motor pehle se chal rahi hai
2. `NOT bStop`: stop dabaya **nahi** hai
3. `AND`: dono baatein sach honi chahiye

| Step | `bStart` | `bStop` | `bMotor` pehle | `bMotor` baad me |
|---|---|---|---|---|
| Kuch nahi dabaya | FALSE | FALSE | FALSE | FALSE |
| Start dabaya | TRUE | FALSE | FALSE | **TRUE** |
| Start chhoda | FALSE | FALSE | TRUE | **TRUE** (khud ko pakde hue) |
| Stop dabaya | FALSE | TRUE | TRUE | FALSE |
| Dono dabaye | TRUE | TRUE | FALSE | FALSE (stop jeeta) |

Yahan `bStop` button dabane par TRUE hota hai. Real stop button aam taur par ulta wired hota hai (NC contact), taaki wire tootne par bhi motor ruk jaye.

---

### 5. Bit operators

`BYTE` ko 8 switches ki line samjho, ginti right se left:

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` = `2#1100_1010` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |

`BYTE`, `WORD`, `DWORD` aur `LWORD` par `AND`, `OR`, `XOR`, `NOT` **har column par alag-alag** kaam karte hain. 1 matlab TRUE, 0 matlab FALSE, aur truth tables wahi hain jo tum padh chuke ho.

Doosri value ko aksar **mask** kehte hain. Wo batati hai ki kaunse bits chahiye. Examples me mask `2#0000_1111` hai: right ke chaar bits.

#### `AND` bits par: sirf kuch bits rakhna

**Kya karta hai:** Mask 1 = bit waisa hi rehta hai. Mask 0 = bit 0 ho jata hai. · **C me:** `&`

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| mask | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 |
| **AND** | 0 | 0 | 0 | 0 | **1** | **0** | **1** | **0** |

```iecst
byR := byA AND 2#0000_1111;             // 2#0000_1010
```

**Machine par:** ek `WORD` me do bytes hain. Neeche wala nikalo.

```iecst
wLow := wData AND 16#00FF;              // 16#12AB -> 16#00AB
```

**Bit OFF karna:** us jagah 0 rakh kar `AND` karo.

```iecst
byLamps := byLamps AND 2#1111_1110;     // lamp 0 OFF, baaki waise hi
```

#### `OR` bits par: bits ON karna

**Kya karta hai:** Mask 1 = bit 1 ho jata hai. Mask 0 = bit waisa hi rehta hai. · **C me:** `|`

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| mask | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 |
| **OR** | 1 | 1 | 0 | 0 | **1** | **1** | **1** | **1** |

```iecst
byR     := byA OR 2#0000_1111;          // 2#1100_1111
byLamps := byLamps OR 2#0000_0100;      // lamp 2 ON, baaki waise hi
```

#### `XOR` bits par: bits palatna

**Kya karta hai:** Mask 1 = bit ulta ho jata hai. Mask 0 = bit waisa hi rehta hai. · **C me:** `^`

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| mask | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 |
| **XOR** | 1 | 1 | 0 | 0 | **0** | **1** | **0** | **1** |

```iecst
byR := byA XOR 2#0000_1111;             // 2#1100_0101
```

**Machine par:** 8 inputs me se kaunsa pichle cycle se badla? Jo bit alag hai wahan 1 aata hai.

```iecst
byChanged := byInputs XOR byInputsOld;
byInputsOld := byInputs;
```

#### `NOT` bits par: saare bits palatna

**Kya karta hai:** Har 0 ka 1 aur har 1 ka 0. Mask nahi chahiye. · **C me:** `~`

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| **NOT** | 0 | 0 | 1 | 1 | 0 | 1 | 0 | 1 |

```iecst
byR := NOT byA;                         // 2#0011_0101
```

**Mujhe kaunsa chahiye?**

| Mujhe karna hai... | Operator | Mask me 1 kahan |
|---|---|---|
| kuch bits padhna | `AND` | jo bits padhne hain |
| bits OFF karna | `AND` | jo bits **bachane** hain |
| bits ON karna | `OR` | jo bits ON karne hain |
| bits palatna | `XOR` | jo bits palatne hain |

#### `SHL` (left khiskana)

**Kya karta hai:** Saare bits left khiskata hai. Right se 0 aate hain. Left se jo bahar gira wo **kho jata** hai.

**Syntax:** `result := SHL(value, places);` · **C me:** `<<`

```text
0000 0101     5
0000 1010    10     SHL 1
0001 0100    20     SHL 2
0010 1000    40     SHL 3
```

Left ka har kadam value ko **double** karta hai, jab tak koi 1 bahar na gire.

```iecst
byR := 2#0000_0101;
byR := SHL(byR, 2);                     // 2#0001_0100 = 20
```

**Machine par:** do bytes jod kar ek `WORD` banana.

```iecst
// byHigh = 16#12, byLow = 16#AB
wData := SHL(BYTE_TO_WORD(byHigh), 8) OR BYTE_TO_WORD(byLow);   // 16#12AB
```

> **Dhyan do:** Jagah kitni hai, ye **input ka type** tay karta hai. Isiliye byte ko pehle `WORD` banaya:

| Call | Input type | Result |
|---|---|---|
| `SHL(byValue, 2)`, `byValue` = `16#45` | `BYTE` | `16#14` (ek 1 kho gaya) |
| `SHL(wValue, 2)`, `wValue` = `16#0045` | `WORD` | `16#0114` |

Type me jitne bits hain usse zyada shift mat karo. Tab kya hoga, ye controller par depend karta hai.

#### `SHR` (right khiskana)

**Kya karta hai:** Saare bits right khiskata hai. Left se 0 aate hain. Right se jo gira wo kho jata hai.

**Syntax:** `result := SHR(value, places);` · **C me:** `>>`

```text
0010 1000    40
0001 0100    20     SHR 1
0000 1010    10     SHR 2
0000 0101     5     SHR 3
```

Right ka har kadam value ko **aadha** karta hai.

**Machine par:** `WORD` me se upar wala byte nikalna.

```iecst
byHigh := WORD_TO_BYTE(SHR(wData, 8));  // 16#12AB -> 16#12
```

> **Dhyan do:** Shift sirf `BYTE`, `WORD`, `DWORD` ya `LWORD` par karo. `INT` jaise signed types me sign bit ki wajah se ajeeb result aate hain.

#### `ROL` (left ghumana)

**Kya karta hai:** `SHL` jaisa, par kuch khota nahi. Left se nikla bit **right** se wapas aa jata hai, pahiye ki tarah.

**Syntax:** `result := ROL(value, places);`

```text
1000 0001
0000 0011     ROL 1
0000 0110     ROL 2
```

**Machine par:** running light: 8 me se ek lamp ON hai aur har 500 ms me aage badhta hai.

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

#### `ROR` (right ghumana)

**Kya karta hai:** Wahi cheez doosri direction me. Right se nikla bit **left** se wapas aata hai.

**Syntax:** `result := ROR(value, places);`

```text
1000 0001
1100 0000     ROR 1
0110 0000     ROR 2
```

Running light ko ulta chalana ho to `ROL` ki jagah `ROR` likho.

| | Bahar gira bit | Andar aane wala bit |
|---|---|---|
| `SHL`, `SHR` | kho gaya | 0 |
| `ROL`, `ROR` | wapas aata hai | jo bahar gira tha |

#### `.0`, `.1`, `.2` ... (sirf ek bit)

**Kya karta hai:** **Ek** bit padhta ya likhta hai. Variable ke baad dot aur bit number likho. Bit 0 sabse right me hai.

**Syntax:** `variable.number` · **C me:** `(w >> 3) & 1`

```iecst
bFault     := wStatus.3;                // bit 3 padho
wControl.0 := TRUE;                     // bit 0 ON karo
wControl.0 := FALSE;                    // bit 0 OFF karo
wControl.5 := NOT wControl.5;           // bit 5 palto
```

**Ek bit ke liye yahi sabse aasaan hai.** Kai bits ek saath chahiye to mask use karo.

> **Dhyan do:** Number fixed hona chahiye. Normal variable ke saath `wStatus.nBit` nahi chalta.

---

### 6. Selection operators

Ye kai values me se ek **chunte** hain. Yahi kaam `IF` ya `CASE` se bhi hota hai, par ye chhota hai.

#### `SEL` (do me se ek)

**Kya karta hai:** Ek BOOL dekhta hai aur do me se ek value chunta hai.

**Syntax:** `result := SEL(condition, valueIfFALSE, valueIfTRUE);` · **C me:** `c ? x : y`

```iecst
fSpeed := SEL(bFastMode, 10.0, 50.0);
```

| `bFastMode` | `fSpeed` |
|---|---|
| FALSE | 10.0 (pehli value) |
| TRUE | 50.0 (doosri value) |

Yahi `IF` se:

```iecst
IF bFastMode THEN
    fSpeed := 50.0;
ELSE
    fSpeed := 10.0;
END_IF
```

> **Dhyan do:** **FALSE wali value pehle** aati hai, C ke `? :` se ulta. Yaad rakho: FALSE = 0 = pehli, TRUE = 1 = doosri.

#### `MUX` (kai me se ek)

**Kya karta hai:** Number ke hisaab se value chunta hai. **Ginti 0 se shuru.**

**Syntax:** `result := MUX(number, value0, value1, value2, ...);`

```iecst
nTemp := MUX(nRecipe, 180, 200, 220);
```

| `nRecipe` | `nTemp` |
|---|---|
| 0 | 180 |
| 1 | 200 |
| 2 | 220 |
| 3 ya zyada | 220 (aakhri value) |

**Machine par:** teen recipe wala oven, har recipe ka apna temperature.

> **Dhyan do:** Number zyada bada ho to **bina error ke** aakhri value mil jati hai. Isse khatra ho sakta ho to pehle number check karo.

#### `MIN` (jo chhota ho)

**Kya karta hai:** Do values compare karke **chhoti** wali deta hai.

**Syntax:** `result := MIN(a, b);`

```iecst
nR := MIN(17, 5);                       // 5
nR := MIN(MIN(17, 5), 9);               // 5, teen me se sabse chhota
```

**Machine par:** speed 1500 se **upar** kabhi na jaye, chahe kuch bhi maanga jaye.

```iecst
fSpeed := MIN(fRequested, 1500.0);      // 2000.0 -> 1500.0, 800.0 -> 800.0
```

#### `MAX` (jo bada ho)

**Kya karta hai:** Do values compare karke **badi** wali deta hai.

**Syntax:** `result := MAX(a, b);`

```iecst
nR := MAX(17, 5);                       // 17
```

**Machine par:** din ka sabse zyada temperature yaad rakhna (peak value).

```iecst
fPeakTemp := MAX(fPeakTemp, fTemp);
```

> **Dhyan do:** sunne me ulta lagta hai, par sahi hai: **upar** ki limit ke liye `MIN` chahiye, **neeche** ki limit ke liye `MAX`.

#### `LIMIT` (limit ke andar rakhna)

**Kya karta hai:** Value ko minimum aur maximum ke beech rakhta hai. `MIN` aur `MAX` dono ka kaam ek saath.

**Syntax:** `result := LIMIT(minimum, value, maximum);`

| Call | Result | Kyun |
|---|---|---|
| `LIMIT(0, -5, 100)` | 0 | zyada chhoti, isliye minimum |
| `LIMIT(0, 60, 100)` | 60 | limit ke andar, waisi hi |
| `LIMIT(0, 120, 100)` | 100 | zyada badi, isliye maximum |

**Machine par:** operator ne HMI par 9999 likh diya. Motor ko phir bhi safe value milti hai.

```iecst
fSetSpeed := LIMIT(0.0, fHmiSpeed, 1500.0);
```

> **Dhyan do:** Value **beech** me aati hai: minimum, value, maximum.

---

### 7. Precedence: pehle kaun calculate hota hai?

Ek line me kai operators hon to TwinCAT ek fixed order follow karta hai. Maths ki tarah guna pehle, jodna baad me.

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

Same level wale operators left se right calculate hote hain.

**Example 1:** `2 + 3 * 4`

1. `3 * 4 = 12`
2. `2 + 12 = 14`, 20 nahi

**Example 2:** `bA OR bB AND bC`

`AND` pehle hota hai, `OR` baad me. Isliye matlab hai `bA OR (bB AND bC)`.

**Example 3:** `NOT bA AND bB`

`NOT` sabse pehle, aur sirf `bA` par lagta hai. Isliye matlab hai `(NOT bA) AND bB`.

> **Simple rule:** doubt ho to bracket laga do. Isme kuch jata nahi, aur line sabko samajh aati hai.

### 8. Practice

Pehle khud jawab nikalo, phir solution kholo. `nA` = 10, `nB` = 3, `bX` = TRUE, `bY` = FALSE.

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

| # | Jawab | Kyun |
|---|---|---|
| 1 | `3` | decimal hissa hat gaya |
| 2 | `1` | 10 = 3 * 3 + 1 |
| 3 | `16` | guna pehle |
| 4 | `FALSE` | dono TRUE hone chahiye |
| 5 | `TRUE` | ek hi kaafi hai |
| 6 | `FALSE` | dono same hain |
| 7 | `FALSE` | (FALSE) OR FALSE |
| 8 | `FALSE` | TRUE AND FALSE |
| 9 | `2` | condition TRUE hai, isliye doosri value |
| 10 | `8` | 10 maximum se upar hai |

</details>

---

## 8. Type conversion

Chhote se bade type me automatic hota hai (`INT` se `DINT`). Bade se chhote me explicitly likho, warna compiler warning ya error dega.

```iecst
nInt  := DINT_TO_INT(nDint);     // full naam wala
nInt  := TO_INT(nDint);          // chhota version, source type khud pata karta hai
fReal := INT_TO_REAL(nInt);
sText := INT_TO_STRING(nInt);
nInt  := STRING_TO_INT('123');
bFlag := INT_TO_BOOL(nInt);      // 0 -> FALSE, baaki sab TRUE
nMs   := TIME_TO_UDINT(tDelay);  // milliseconds
```

### Round vs truncate: C se ALAG hai

| Code | Result |
|---|---|
| C: `(int)2.7` | 2 (truncate) |
| ST: `REAL_TO_INT(2.7)` | **3 (round)** |
| ST: `TRUNC(2.7)` | 2 (truncate, result DINT) |

C jaisa behaviour chahiye to `TRUNC` use karo.

### Overflow

```iecst
nInt := 32767;
nInt := nInt + 1;    // -32768, wrap around, koi error nahi aata
```

### Multiplication se pehle convert karo

```iecst
nDint := INT_TO_DINT(nA) * INT_TO_DINT(nB);   // safe, target platform par depend nahi
```

---

# Part 2: Core Language

## 9. IF aur CASE

### IF

```iecst
IF fTemp > 80.0 THEN
    bAlarm := TRUE;
ELSIF fTemp > 60.0 THEN       // dhyan: ELSIF, "ELSE IF" nahi
    bWarning := TRUE;
ELSE
    bAlarm   := FALSE;
    bWarning := FALSE;
END_IF
```

Condition **BOOL hi honi chahiye**. C ka `if (count)` nahi chalega, `IF nCount <> 0 THEN` likho.

### IF ko short karna

```iecst
// Lamba
IF fTemp > 80.0 THEN
    bAlarm := TRUE;
ELSE
    bAlarm := FALSE;
END_IF

// Same cheez ek line me
bAlarm := fTemp > 80.0;
```

### CASE

```iecst
CASE nMode OF
    0:
        sText := 'Stop';

    1, 2:                       // multiple values
        sText := 'Manual';

    10..20:                     // range, C me ye nahi hota
        sText := 'Auto';

ELSE                            // C ka default
    sText := 'Unknown';
END_CASE
```

- `break` ki zaroorat nahi, **fall-through hota hi nahi**.
- `ELSE` hamesha likho, taaki unexpected value pakdi jaye.

---

## 10. Loops

### FOR

```iecst
// C: for (int i = 0; i <= 9; i++)
FOR i := 0 TO 9 DO              // 9 bhi include hai!
    aData[i] := i * 2;
END_FOR

FOR i := 10 TO 0 BY -2 DO       // 10, 8, 6, 4, 2, 0
    nSum := nSum + i;
END_FOR
```

> **Infinite loop trap:** End value counter type ki maximum value ke barabar nahi honi chahiye. Agar `b : BYTE` hai to `FOR b := 0 TO 255` kabhi khatam nahi hoga, kyunki 255 + 1 wapas 0 ban jata hai. Bada type lo, jaise `INT`.

### WHILE aur REPEAT

```iecst
WHILE nIndex < 100 AND NOT bFound DO
    bFound := aData[nIndex] = nTarget;
    nIndex := nIndex + 1;
END_WHILE

REPEAT
    nTry := nTry + 1;
UNTIL nTry >= 5                 // TRUE hone par RUKTA hai
END_REPEAT
```

C ka `do-while` condition true rehne tak **chalta** hai, ST ka `REPEAT-UNTIL` condition true hone par **rukta** hai. Bilkul ulta.

### EXIT aur CONTINUE

```iecst
FOR i := 0 TO 99 DO
    IF aData[i] < 0 THEN
        CONTINUE;               // is wale ko skip
    END_IF
    IF aData[i] = nTarget THEN
        nFoundAt := i;
        EXIT;                   // C ka break
    END_IF
END_FOR
```

### PLC me loop ka golden rule

**Loop poora ek hi cycle ke andar chalta hai.** Isliye loop kabhi kisi input ya timer ka wait nahi kar sakta:

```iecst
// GALAT: bSensor cycle ke beech me update hi nahi hota, PLC hang
WHILE NOT bSensor DO
    ;
END_WHILE

// SAHI: har cycle check karo
IF bSensor THEN
    eState := E_State.Next;
END_IF
```

Loop sirf data process karne ke liye hai (array, buffer, search), wait karne ke liye nahi.

---

## 11. Arrays

```iecst
VAR
    aTemp   : ARRAY[0..9] OF REAL;                 // float aTemp[10];
    aMotor  : ARRAY[1..4] OF BOOL;                 // index 1 se start, allowed hai
    aMatrix : ARRAY[0..2, 0..2] OF LREAL;          // double aMatrix[3][3];
    aInit   : ARRAY[0..4] OF INT := [1, 2, 3, 4, 5];
    aSame   : ARRAY[0..9] OF INT := [10(7)];       // das baar 7
END_VAR
```

```iecst
aTemp[0]      := 25.5;
aMatrix[1, 2] := 3.0;          // C: aMatrix[1][2]
aCopy         := aTemp;        // poora array copy, C me memcpy lagta
```

### Bounds checking

`aTemp[15]` likhoge to compiler pakad lega, lekin `aTemp[nIndex]` me `nIndex` 15 ho gaya to **runtime default me check nahi karta** aur doosri memory kharab ho jati hai, bilkul C jaisa. Do upay:

```iecst
// 1. Khud check karo
IF nIndex >= 0 AND nIndex <= 9 THEN
    aTemp[nIndex] := fValue;
END_IF
```

2. PLC project par right click, **Add > POU for implicit checks > CheckBounds**. Ab har array access automatically check hoga. Development me ise zaroor on rakho.

### Variable length array

Ek function jo kisi bhi size ke array par chale:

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

Ye sab **DUT** hain: DUTs folder par right click, **Add > DUT**.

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
aMotors[3]           := stMotor1;       // poora struct copy
```

Struct ko extend bhi kar sakte ho:

```iecst
TYPE ST_ServoMotor EXTENDS ST_Motor :
STRUCT
    fActPosition : LREAL;               // ST_Motor ke saare members bhi milenge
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

- `qualified_only`: hamesha `E_MotorState.Idle` likhna padega, naam clash nahi hoga.
- `strict`: enum me koi bhi random number nahi daal sakte.
- `UINT`: base type.
- Values me gap (0, 10, 20) rakho, beech me naye states add karna easy hoga.

### UNION

C jaisa hi: same memory, alag nazar se. Communication data todne me kaam aata hai.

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
byFirst      := uData.aBytes[0];        // float ka pehla byte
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
    wsText   : WSTRING := "Unicode";    // WSTRING me double quotes
END_VAR
```

C ki tarah end me null byte hota hai, isliye `SIZEOF(STRING(20))` = 21.

```iecst
sResult := CONCAT('Hello ', 'World');       // sirf 2 arguments
sResult := CONCAT(CONCAT('A', 'B'), 'C');   // 3 jodne ho to nested
nLen    := LEN(sResult);
nPos    := FIND(sResult, 'B');              // 1 se start, 0 = nahi mila
sPart   := LEFT(sResult, 2);
sPart   := RIGHT(sResult, 2);
sPart   := MID(sResult, 3, 2);              // 3 characters, position 2 se
bSame   := sName = 'Durgapur';              // strcmp ki zaroorat nahi
```

Ye standard string functions **255 characters tak** ke liye hain.

### Escape characters

| ST | C |
|---|---|
| `$N` | `\n` |
| `$R` | `\r` |
| `$T` | `\t` |
| `$'` | `\'` |
| `$$` | `$` character |

### printf jaisa formatting

`Tc2_Utilities` library add karo (References > Add library):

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
    P --> F[FUNCTION<br/>memory nahi, return value deta hai]
    P --> FB1[FB instance 1<br/>apni memory]
    P --> FB2[FB instance 2<br/>apni alag memory]
```

| | FUNCTION | FUNCTION_BLOCK | PROGRAM |
|---|---|---|---|
| Kitni copies | Instance nahi | Jitne chaho | Ek hi |
| Variables yaad rehte hain? | **Nahi** | **Haan** | **Haan** |
| Return value | Haan | Nahi (outputs hote hain) | Nahi |
| C me kaisa | Normal function | Struct + function | `main` with static variables |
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
    F_Scale := fOutMin;             // divide by zero se bachao
    RETURN;
END_IF

F_Scale := (fIn - fInMin) * (fOutMax - fOutMin) / (fInMax - fInMin) + fOutMin;
```

Return value **function ke naam me assign** hoti hai. `RETURN` sirf bahar nikalta hai, value nahi leta.

```iecst
fPressure := F_Scale(
    fIn     := 16384.0,
    fInMin  := 0.0,
    fInMax  := 32767.0,
    fOutMin := 0.0,
    fOutMax := 10.0);
```

Naam ke saath parameters dena (`fIn := ...`) best practice hai, order galat hone ka dar khatam.

### FUNCTION_BLOCK

C me tum aisa karte the:

```c
typedef struct { bool run; uint32_t hours; } Motor;
void Motor_Update(Motor *m, bool start, bool stop) { ... }
```

FB me data aur code ek saath hota hai:

```iecst
FUNCTION_BLOCK FB_Motor
VAR_INPUT
    bStart    : BOOL;
    bStopNC   : BOOL;               // NC button: TRUE = daba nahi hai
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

// Stop hamesha last me, taaki stop ki priority sabse upar ho
IF NOT bStopNC OR bError THEN
    bRun := FALSE;
END_IF
```

Use karna:

```iecst
PROGRAM P_Motors
VAR
    fbPump     : FB_Motor;          // instance 1
    fbFan      : FB_Motor;          // instance 2, alag memory
    bPumpStart : BOOL;
    bPumpStop  : BOOL := TRUE;
    bPumpOut   : BOOL;
END_VAR
// ---------- Implementation ----------
fbPump(bStart := bPumpStart, bStopNC := bPumpStop, bRun => bPumpOut);
fbFan(bStart := fbPump.bRun, bStopNC := TRUE);
```

- `:=` input dene ke liye, `=>` output lene ke liye.
- Output ko baad me `fbPump.bRun` se bhi padh sakte ho.
- **FB ko har cycle call karna zaroori hai.** `IF` ke andar daaloge to condition false hote hi andar ke timers aur edges update hona band.

---

## 15. Variable scopes: VAR ke saare types

| Keyword | Kahan | Matlab |
|---|---|---|
| `VAR` | Sab jagah | Local. PROGRAM/FB me yaad rehta hai, FUNCTION/METHOD me har call par reset |
| `VAR_INPUT` | Function, FB, method | Andar aane wali value (copy) |
| `VAR_OUTPUT` | Function, FB, method | Bahar jane wali value |
| `VAR_IN_OUT` | Function, FB, method | Reference se pass, C ke pointer parameter jaisa |
| `VAR_TEMP` | PROGRAM, FB | Har cycle fresh start |
| `VAR_STAT` | FB, function, method | C ka `static`, saare instances me shared |
| `VAR_INST` | Method | Method ka variable jo FB instance me yaad rehta hai |
| `VAR_GLOBAL` | GVL | Global |
| `VAR CONSTANT` | Sab jagah | Read-only |
| `VAR PERSISTENT` | PROGRAM, FB, GVL | Restart ke baad bhi value bachti hai |

### VAR_IN_OUT kab?

Jab bada array/struct pass karna ho (copy se bachna) ya function ko original value change karni ho:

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

`VAR_IN_OUT` me variable dena zaroori hai, constant ya expression nahi chalega.

### GVL

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL
    bEmergencyOk : BOOL;
    nTotalParts  : UDINT;
END_VAR
```

Use: `GVL.bEmergencyOk`. Globals kam rakho, FB ke inputs/outputs se data pass karna better hai.

---

## 16. Timers, counters, edge detection

Ye sab `Tc2_Standard` library me hain, jo standard PLC project me pehle se hoti hai.

### Timers

| FB | Kaam |
|---|---|
| `TON` | On-delay: IN TRUE rehne ke PT time baad Q TRUE |
| `TOF` | Off-delay: IN FALSE hone ke PT time baad Q FALSE |
| `TP` | Pulse: IN ke rising edge par PT time tak Q TRUE |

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
fbOnDelay(IN := bButton, PT := T#3S);       // 3 s dabaye rakho
bHeater  := fbOnDelay.Q;
tElapsed := fbOnDelay.ET;                   // kitna time ho gaya

fbOffDelay(IN := bHeater, PT := T#30S);     // heater band hone ke 30 s baad fan band
bFan := fbOffDelay.Q;

fbPulse(IN := bButton, PT := T#200MS);      // 200 ms beep
bBuzzer := fbPulse.Q;
```

`TON` me `IN` FALSE hote hi timer reset ho jata hai.

### Edge detection

Button 200 ms daba raha aur cycle 10 ms hai, to code 20 baar chalega. Ek hi baar chalana ho to edge chahiye:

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
IF fbRise.Q THEN                    // FALSE -> TRUE, sirf ek cycle ke liye
    nCount := nCount + 1;
END_IF

fbFall(CLK := bInput);
IF fbFall.Q THEN                    // TRUE -> FALSE
    nDone := nDone + 1;
END_IF
```

Andar se `R_TRIG` bas itna hai: `Q := CLK AND NOT bOld; bOld := CLK;`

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
bBoxFull := fbCount.Q;              // CV >= PV hone par TRUE
nParts   := fbCount.CV;
```

`CTU` ke andar edge detection pehle se hai. `CTD` neeche ginta hai aur `CTUD` dono taraf.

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

- `%I*` input hai, `%Q*` output. `*` ka matlab address TwinCAT khud dega.
- **Build** karo, phir PLC instance ke andar variables dikhenge.
- Variable par double click, **Linked to...**, terminal ka channel select karo.
- Phir **Activate Configuration**.

```mermaid
flowchart TD
    A[Physical sensor] --> B[EtherCAT input terminal]
    B --> C[Process image, input]
    C --> D[PLC variable AT %I*]
    D --> E[Tumhara ST code]
    E --> F[PLC variable AT %Q*]
    F --> G[Process image, output]
    G --> H[EtherCAT output terminal]
    H --> I[Relay ya valve]
```

**Tip:** Ek output ko poore project me **ek hi jagah** likho. Do jagah likhoge to jo baad me chalega wahi jeetega, aur bug dhundhna mushkil hoga.

> **Safety:** Emergency stop sirf normal PLC code se kabhi mat banao. Uske liye hardwired safety relay ya TwinSAFE jaisa certified safety system chahiye. ST code sirf uska status padh sakta hai.

---

## 18. State machine: sabse important pattern

Real machines ka zyadatar code state machine hota hai. C me jo kaam `delay()` ke saath line-by-line hota, wo yahan `CASE` se hota hai.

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

### Ye pattern achha kyun hai

- **Ek hi timer** saare states ke liye. State badalte hi `bEntry` ek cycle TRUE hota hai, `IN` FALSE jata hai aur timer reset ho jata hai.
- **Outputs ek jagah.** `bRed` sirf ek line me likha hai, to galti dhundhna easy.
- **`bEntry`** se state ka "sirf ek baar" wala kaam kar sakte ho: `IF bEntry THEN nCycles := nCycles + 1; END_IF`

### State machine checklist

- [ ] Har state me **timeout** hai? Sensor kharab ho gaya to machine hamesha ke liye atak na jaye.
- [ ] `Error` state hai, aur usse nikalne ka reset hai?
- [ ] `ELSE` branch hai?
- [ ] Enum use kiya hai, ya `CASE 10:` jaise magic numbers hain?

---

## 19. Analog scaling, filter aur PID

### Raw value se engineering value

Beckhoff ke 16-bit standard analog terminals me aam taur par `0..32767` ka matlab poora range hota hai (jaise 0 se 10 V). Apne terminal ki documentation me confirm zaroor karo.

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
    fOut  := fIn;                   // startup par jump na aaye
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

// Integral ko output limits me clamp karo (anti-windup)
fIntegral := LIMIT(fOutMin, fIntegral + fKi * fError * fCycleTime, fOutMax);

// Derivative actual value par, taaki setpoint badalne par kick na aaye
fDeriv     := -(fActual - fActualOld) / fCycleTime;
fActualOld := fActual;

fOut := LIMIT(fOutMin, fKp * fError + fIntegral + fKd * fDeriv, fOutMax);
```

Ye seekhne ke liye hai. Production me Beckhoff ki `Tc2_ControllerToolbox` library ke tested blocks dekho.

### Cycle time code se lena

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

`CycleTime` 100 ns units me hota hai, isliye `1.0E-7` se multiply kiya.

---

# Part 4: Advanced

## 20. Pointers aur references

### Pointer: C jaisa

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
nThird := pData[2];                 // 30, C jaisa index access
```

### Pointer arithmetic C se ALAG hai

C me `p + 1` agle **element** par jata hai. ST me `p + 1` agle **byte** par:

```iecst
pData := pData + SIZEOF(INT);       // agla element
```

### REFERENCE: pointer ka safe bhai

```iecst
PROGRAM P_References
VAR
    stMotor  : ST_Motor;
    refMotor : REFERENCE TO ST_Motor;
END_VAR
// ---------- Implementation ----------
refMotor REF= stMotor;              // C++: ST_Motor &ref = stMotor;

IF __ISVALIDREF(refMotor) THEN
    refMotor.fSetSpeed := 500.0;    // ^ lagane ki zaroorat nahi
END_IF
```

| | POINTER | REFERENCE | VAR_IN_OUT |
|---|---|---|---|
| Access | `p^.x` | `ref.x` | `x` |
| Null ho sakta hai | Haan | Haan | Nahi, call par dena hi padta hai |
| Arithmetic | Haan | Nahi | Nahi |
| Pehli choice | Low-level kaam | FB ke andar link rakhna | **Default yahi use karo** |

> **Online Change trap:** Online Change ke baad variables memory me **move** ho sakte hain aur purana pointer galat jagah point karega. Isliye pointer/reference ko **har cycle use se pehle dobara assign karo**.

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
    __DELETE(pBuffer);              // free, pointer 0 ho jata hai
END_IF
```

PLC me iski zaroorat bahut kam padti hai. Fixed size arrays use karo. `__NEW` ko har cycle call karoge to memory khatam ho jayegi.

---

## 21. Object-Oriented Programming

FUNCTION_BLOCK hi TwinCAT ki **class** hai. C++ dekha ho to mapping ye hai:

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

### Class aur object: C++ ke saath side-by-side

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

ST me class ka har hissa project tree me **alag object** hota hai:

```mermaid
flowchart TD
    A[FB_Counter<br/>class aur uske variables] --> B[METHOD Increment]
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

Property `Value : UDINT` ke `Get` me:

```iecst
Value := _nValue;
```

Use:

```iecst
PROGRAM P_CounterDemo
VAR
    fbParts : FB_Counter;           // object 1
    fbScrap : FB_Counter;           // object 2, alag data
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

**C++ se ek bada fark:** ST ke FB ki apni **body** bhi hoti hai, jo `fbParts();` likhne par chalti hai. Method call karne se body **nahi** chalti, aur body call karne se methods nahi chalte.

### Method

FB par right click, **Add > Method**.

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

> Method ke `VAR` har call par reset hote hain. Isliye method ke andar `TON` declare karoge to timer kabhi chalega nahi. Timer ko FB ke `VAR` me rakho.

### Property

FB par right click, **Add > Property**. `Get` aur `Set` do alag parts bante hain. Naam `OpenCount`, type `UDINT`, aur `Get` ke andar:

```iecst
OpenCount := _nOpenCount;
```

`Set` part delete kar do to property read-only ho jati hai. Use: `nTotal := fbValve.OpenCount;`

**`Set` ka asli fayda validation hai.** Property `Speed : LREAL` ke `Set` me:

```iecst
_fSetSpeed := LIMIT(0.0, Speed, 1500.0);    // galat value andar aa hi nahi sakti
```

`Get` me:

```iecst
Speed := _fSetSpeed;
```

Bahar se variable jaisa dikhta hai, par andar code chalta hai:

```iecst
fbFan.Speed := 9999.0;              // Set chala, 1500.0 store hua
fActual     := fbFan.Speed;         // Get chala, 1500.0 mila
```

### Access modifiers

| Modifier | Kaun call kar sakta hai | C++ me |
|---|---|---|
| `PUBLIC` | Sab (kuch na likho to yahi) | `public` |
| `PRIVATE` | Sirf wahi FB | `private` |
| `PROTECTED` | Wahi FB aur uske children | `protected` |
| `INTERNAL` | Sirf same library/namespace | Seedha equivalent nahi |
| `FINAL` | Access nahi, override karna band karta hai | `final` |

Ye **methods aur properties** par lagte hain, ek-ek variable par nahi. Variables ke liye rule section se tay hota hai:

- `VAR_INPUT` / `VAR_OUTPUT`: bahar ki duniya ke liye
- `VAR`: andar ka data. Child FB ise use kar sakta hai, isliye ye C++ ke `protected` jaisa hai

```iecst
METHOD PRIVATE CheckLimits : BOOL
VAR_INPUT
    fValue : LREAL;
END_VAR
// ---------- Implementation ----------
CheckLimits := (fValue >= 0.0) AND (fValue <= 1500.0);
```

**Encapsulation ka rule:** data ko `VAR` me chhupao, bahar sirf method aur property do. Tab `_bError` jaisi cheez koi bahar se galti se nahi badal sakta.

### THIS^

`THIS` apne hi instance ka pointer hai. Do jagah kaam aata hai.

**1. Naam clash:** method ke parameter aur FB ke variable ka naam same ho:

```iecst
METHOD PUBLIC SetLimit
VAR_INPUT
    fLimit : LREAL;                 // FB me bhi fLimit naam ka variable hai
END_VAR
// ---------- Implementation ----------
THIS^.fLimit := fLimit;             // C++: this->fLimit = fLimit;
```

**2. Khud ko kisi aur ko dena:**

```iecst
fbGroup.Add(ipItem := THIS^);       // C++: group.Add(*this);
```

Baaki jagah `THIS^` likhna optional hai: `Stop();` aur `THIS^.Stop();` same hain.

### Interface: asli power yahan hai

```mermaid
flowchart TD
    I[INTERFACE I_Actuator<br/>Start, Stop, IsRunning]
    I --> A[FB_DolMotor<br/>direct online motor]
    I --> B[FB_VfdMotor<br/>VFD drive motor]
    I --> C[FB_SimMotor<br/>testing ke liye simulation]
    M[MAIN sirf interface ko jaanta hai] --> I
```

Interface ek **vaada (contract)** hai: "jo bhi FB mujhe implement karega, uske paas ye methods honge". Interface me code nahi hota, sirf naam aur parameters.

C++ me:

```cpp
class IActuator {
public:
    virtual bool Start() = 0;
    virtual bool Stop()  = 0;
};
```

ST me: **Add > Interface**, naam `I_Actuator`, phir uske andar ye add karo:

| Type | Naam | Return type |
|---|---|---|
| Method | `Start` | `BOOL` |
| Method | `Stop` | `BOOL` |
| Method | `Reset` | `BOOL` |
| Method | `Cyclic` | koi nahi |
| Property (sirf Get) | `IsRunning` | `BOOL` |
| Property (sirf Get) | `HasError` | `BOOL` |

`FB_DolMotor` aur `FB_VfdMotor` ka poora code neeche mini project me hai. Pehle dekho ki interface se fayda kya milta hai:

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
        IF aActuators[i] <> 0 THEN      // null check zaroori
            aActuators[i].Stop();       // sahi FB ka Stop chalega
        END_IF
    END_FOR
END_IF
```

Fayda: VFD hata kar servo lagao to sirf ek naya FB likhna padega, baaki code ko pata bhi nahi chalega.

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

Child me `Reset` override karna:

```iecst
METHOD PUBLIC Reset : BOOL
// ---------- Implementation ----------
_fFlow := 0.0;
Reset  := SUPER^.Reset();           // parent wala bhi chalao
```

Child ki body me parent ki body automatically nahi chalti. Chahiye to `SUPER^();` likho.

### Abstract vs Interface

| | `INTERFACE` | `ABSTRACT` FB |
|---|---|---|
| Andar code | Nahi | Ho sakta hai |
| Andar variables | Nahi | Haan |
| Instance bana sakte ho | Nahi | Nahi |
| Ek FB kitne le sakta hai | Kai (`IMPLEMENTS I_A, I_B`) | Sirf ek (`EXTENDS`) |
| Kab | "Ye kya kar sakta hai" batana ho | Children me common code share karna ho |

Abstract method me sirf declaration hota hai, code child likhta hai. `ABSTRACT` keyword ke liye TwinCAT 3.1 Build 4024 ya naya chahiye.

---

### OOP mini project: Multi-Motor System

Ab upar ka sab ek saath. Ek machine me **pump** (direct relay motor) aur **fan** (VFD, speed control) hai. Dono ko ek hi group se start, stop aur reset karna hai, bina ye jaane ki kaun kis type ka hai.

```mermaid
flowchart TD
    I[I_Actuator<br/>interface]
    I --> B[FB_ActuatorBase<br/>abstract, common code]
    B --> D[FB_DolMotor<br/>relay output]
    B --> V[FB_VfdMotor<br/>speed + ramp]
    G[FB_ActuatorGroup<br/>array of I_Actuator] --> I
    M[P_MultiMotor] --> G
```

| Concept | Yahan kahan hai |
|---|---|
| Interface | `I_Actuator` |
| Abstraction | `FB_ActuatorBase` ka abstract `Cyclic` |
| Inheritance | `FB_DolMotor`, `FB_VfdMotor` |
| Encapsulation | `_bError` sirf `SetError` aur `Reset` se badalta hai |
| Polymorphism | Group ka loop |
| Composition | Group ke andar actuators |

#### Step 1: Interface

`I_Actuator` wahi hai jo upar table me banaya.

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
    Start := FALSE;                 // error me start mana hai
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
_bCmdRun  := FALSE;                 // error aate hi run command hatao
```

```iecst
METHOD PUBLIC ABSTRACT Cyclic
```

Property `IsRunning : BOOL` ka `Get`:

```iecst
IsRunning := _bCmdRun;
```

Property `HasError : BOOL` ka `Get`:

```iecst
HasError := _bError;
```

#### Step 3: DOL motor

`Start`, `Stop`, `Reset` dobara nahi likhne pade, parent se mil gaye:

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
    nSpeedRaw : INT;                // drive ko jaane wali value
END_VAR
VAR
    _fSetSpeed : LREAL;
    _fRamp     : LREAL;
END_VAR
VAR CONSTANT
    cMaxSpeed : LREAL := 1500.0;
END_VAR
```

Property `Speed : LREAL`, `Set` me:

```iecst
_fSetSpeed := LIMIT(0.0, Speed, cMaxSpeed);
```

`Get` me:

```iecst
Speed := _fSetSpeed;
```

```iecst
METHOD PUBLIC Cyclic
VAR
    fTarget : LREAL;                // har call par fresh, isliye yahan theek hai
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
    _fRamp := 0.0;                  // fault me ramp nahi, seedha band
END_IF

bEnable   := _bCmdRun OR (_fRamp > 0.0);
nSpeedRaw := LREAL_TO_INT(_fRamp / cMaxSpeed * 32767.0);  // scaling apne drive ke manual se
```

Dono motors ka `Cyclic` bilkul alag hai, par bahar se call ek jaisa. **Yahi polymorphism hai.**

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

Property `AnyError : BOOL` ka `Get` (is `Get` ke `VAR` me `i : INT;` declare karo):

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
// Ek hi baar register karo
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
    fbGroup.StopAll();              // stop aakhir me, priority sabse upar
END_IF

fbGroup.Cyclic();                   // har cycle zaroori
```

`P_MultiMotor` ko `MAIN` se call karo: `P_MultiMotor();`

#### Kaise test karein

| Step | Kya karo | Kya dikhna chahiye |
|---|---|---|
| 1 | `bStart` TRUE phir FALSE | `fbPump.bRelay` TRUE, `fbFan.nSpeedRaw` dheere-dheere badhe |
| 2 | `bStop` TRUE phir FALSE | Relay OFF, fan ramp down |
| 3 | Dobara start, phir `bPumpTrip` TRUE | Pump turant band, `bAlarm` TRUE, fan ramp down |
| 4 | `bPumpTrip` TRUE rakh kar `bReset` | Alarm wapas aa jaye, fault abhi hai |
| 5 | `bPumpTrip` FALSE, phir `bReset` TRUE | `bAlarm` FALSE |
| 6 | `bStart` | Dono phir chalu |

#### Khud karo

1. `FB_SimMotor` banao jo sirf `_bCmdRun` follow kare aur koi output na de. Group me add karo. **Dekho ki `FB_ActuatorGroup` me ek line bhi nahi badalni padi.**
2. `FB_VfdMotor` me `Stop` override karo jo `SUPER^.Stop()` call kare aur stops ginta rahe.
3. `I_SpeedControl` naam ka doosra interface banao jisme `Speed` property ho, aur ise sirf `FB_VfdMotor` par lagao.

### OOP ki common galtiyan

| Galti | Kya hota hai |
|---|---|
| `Cyclic()` har cycle call nahi kiya | Outputs update nahi hote |
| Interface variable khali hai aur method call kiya | PLC crash. Pehle `<> 0` check karo |
| `Add` ko har cycle call kiya | List turant bhar jati hai |
| Method ke `VAR` me timer ya counter rakha | Har call par reset |
| Child me parent ka method override kiya, `SUPER^` bhool gaye | Parent ka kaam chhoot gaya |
| Method call kiya aur socha body bhi chalegi | Body alag se call karni padti hai |

### OOP kab use karein?

- **Haan:** Same type ke bahut devices, reusable library, simulation vs real hardware.
- **Nahi:** Chhoti machine jahan 3 motors hain. Simple FB kaafi hai.
- 2 level se zyada inheritance mat banao. Interface aur composition (FB ke andar FB) zyada saaf rehta hai.

---

## 22. FB_init, FB_exit aur Online Change

### Constructor

FB par right click, **Add > Method**, dropdown se `FB_init` choose karo. Pehle do parameters fixed hain, uske baad apne add kar sakte ho:

```iecst
METHOD FB_init : BOOL
VAR_INPUT
    bInitRetains : BOOL;
    bInCopyCode  : BOOL;            // TRUE = Online Change ki wajah se call hua
    nAxisId      : UINT;            // tumhara apna parameter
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

### Teeno special methods

| Method | Kab chalta hai |
|---|---|
| `FB_init` | Instance bante waqt |
| `FB_reinit` | Online Change me instance copy hone ke baad |
| `FB_exit` | Instance hatne se pehle (`__DELETE` yahan karo) |

Inhe khud se call mat karo, TwinCAT automatically karta hai.

### Download vs Online Change

| | Download | Online Change |
|---|---|---|
| PLC rukta hai? | Haan | Nahi |
| Variables | Initial value par reset | Value bani rehti hai |
| Pointers | Fresh | **Invalid ho sakte hain** |
| Kab | Bada change, naya project | Chalti machine par chhota change |

> Chalti machine par Online Change se pehle socho ki naya logic turant lagu hoga. Agar motion chal raha hai to pehle machine ko safe state me lao.

---

## 23. Memory alignment

TwinCAT 3 me **8-byte alignment** hai, matlab C jaisi padding hoti hai:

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

**Rule:** bade types pehle, chhote baad me.

Jab data bahar bhejna ho (TCP, serial, ADS se C/C++/Python), to dono side ka layout same hona chahiye:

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

Production count, calibration offset jaisi values restart ke baad bhi chahiye:

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL PERSISTENT
    nTotalParts   : UDINT;
    fSensorOffset : LREAL := 0.0;
END_VAR
```

TwinCAT ye values **normal shutdown/stop ke waqt** `.bootdata` file me save karta hai.

> **Trap:** Achanak bijli gayi to save nahi hoga aur purani value wapas aayegi. Do upay hain:
> 1. UPS wale controller par Beckhoff ka UPS function block use karo. Exact block controller model par depend karta hai.
> 2. Value badalne par `FB_WritePersistentData` (library `Tc2_Utilities`) se khud save karo.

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
    PORT  := 851,                   // pehla PLC runtime
    START := fbEdge.Q);
```

Har cycle save mat karo, flash/SSD ki life kam hoti hai.

---

## 25. Multi-tasking

Ek project me kai tasks ho sakte hain:

| Task | Cycle | Kaam |
|---|---|---|
| Fast | 1 ms | Motion, force control |
| Normal | 10 ms | Machine logic |
| Slow | 100 ms | HMI, logging |

TwinCAT me **chhota priority number = zyada priority**.

### Race condition

Agar do tasks same data chhute hain aur kam se kam ek likhta hai, to protection chahiye, jaise RTOS me mutex:

```iecst
{attribute 'qualified_only'}
VAR_GLOBAL
    fbLock   : FB_IecCriticalSection;    // library Tc2_System
    stShared : ST_Motor;
END_VAR
```

```iecst
IF GVL_Shared.fbLock.Enter() THEN
    stLocal := GVL_Shared.stShared;      // jaldi se copy karo
    GVL_Shared.fbLock.Leave();
END_IF
// lamba processing lock ke bahar stLocal par karo
```

- Lock ke andar kam se kam code rakho.
- `Enter()` ke baad `Leave()` hamesha aaye, beech me `RETURN` mat karo.
- Do locks ek saath mat lo, deadlock ho sakta hai.
- Ek hi FB instance ko do tasks se call mat karo.

---

## 26. Error handling

### PLC ko crash karne wali cheezein

| Galti | Bachav |
|---|---|
| Zero se divide | Divide se pehle check |
| Null pointer | `IF p <> 0 AND_THEN ...` |
| Array out of bounds | `CheckBounds` + limit check |
| Infinite loop | FOR use karo, WHILE me max count |

Crash matlab PLC program ruk jana. Chalti machine par ye serious hai.

### Standard error pattern

Beckhoff ke FBs `bBusy`, `bError`, `nErrId` jaisa pattern follow karte hain. Apne FBs me bhi yahi rakho:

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
    ;                               // hamesha chalega
__ENDTRY
```

Version dhyan se: 32-bit runtime ke liye **Build 4024** se, 64-bit runtime ke liye **Build 4026** se available hai. Ise check likhne ka replacement mat banao, last safety net samjho.

---

## 27. Motion control basics

Library `Tc2_MC2` add karo. Ye PLCopen standard par bani hai.

> **Pehle simulation axis par chalao.** MOTION me NC Task banao, Axis add karo aur use kisi drive se link mat karo. Real motor par jane se pehle limits, E-stop aur safe area pakka karo.

```mermaid
flowchart TD
    A[ST code, Tc2_MC2 blocks] --> B[AXIS_REF]
    B --> C[NC axis<br/>trajectory calculate karta hai]
    C --> D[EtherCAT]
    D --> E[Servo drive]
    E --> F[Motor + encoder]
    F --> C
```

```iecst
PROGRAM P_Motion
VAR
    Axis      : AXIS_REF;           // NC axis se link karo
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
Axis.ReadStatus();                  // har cycle, sabse pehle

fbPower(
    Axis            := Axis,
    Enable          := bEnable,
    Enable_Positive := bEnable,
    Enable_Negative := bEnable,
    Override        := 100.0);

fbReset(Axis := Axis, Execute := bReset);

CASE nStep OF
    0:  // start ka wait
        IF bCycle AND fbPower.Status THEN
            fTarget := 100.0;
            nStep   := 10;
        END_IF

    10: // Execute TRUE karo: rising edge par move start hota hai
        fbMove.Execute := TRUE;
        nStep := 20;

    20: // complete hone ka wait
        IF fbMove.Done THEN
            fbMove.Execute := FALSE;
            fTarget := SEL(fTarget > 50.0, 100.0, 0.0);   // 100 aur 0 ke beech
            nStep   := 30;
        ELSIF fbMove.Error OR fbMove.CommandAborted THEN
            fbMove.Execute := FALSE;
            nStep := 99;
        END_IF

    30: // ek cycle Execute FALSE raha, ab agla move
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

// FB call CASE ke BAHAR, har cycle
fbMove(Axis := Axis, Position := fTarget, Velocity := 50.0);
```

### Execute wale FBs ka rule

1. `Execute` ka **rising edge** command start karta hai.
2. `Done`, `Error` ya `CommandAborted` aane tak FB ko call karte raho.
3. Phir `Execute := FALSE` ke saath **kam se kam ek baar** call karo, tabhi agla command chalega.

"Mera axis dobara move nahi kar raha" ho to sabse pehle step 3 check karo.

---

# Part 5: Professional Banna

## 28. Debugging

| Tool | Kab use karein |
|---|---|
| **Online view** (Login) | Live values dekhna |
| **Watch window** | Chune hue variables ek jagah |
| **Write values (Ctrl+F7)** | Value ek baar likhna |
| **Force values (F7)** | Value pakad kar rakhna. **Real machine par bahut savdhani** |
| **Breakpoint (F9)** | Line par rokna. **Chalti machine par kabhi nahi**, poora PLC program ruk jata hai |
| **Scope View** | Signals ka graph, fast signals ke liye best |
| **ADSLOGSTR** | printf jaisa message |
| **Cross reference** | Variable kahan-kahan use hua |

```iecst
IF fbErrorEdge.Q THEN               // edge zaroori, warna har cycle message aayega
    ADSLOGSTR(
        msgCtrlMask := ADSLOG_MSGTYPE_ERROR,
        msgFmtStr   := 'Motor fault: %s',
        strArg      := sErrorText);
END_IF
```

Automated unit testing ke liye open-source framework **TcUnit** dekho.

---

## 29. Naming aur coding style

Is guide me yahi convention use hua hai:

| Prefix | Matlab | Example |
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
| `_` | FB ka private variable | `_bOpen` |
| `FB_` `F_` `ST_` `E_` `I_` `U_` | Types | `FB_Motor`, `F_Scale` |

Is guide me raw bits wale `BYTE` aur `WORD` variables ke liye `by` aur `w` (`wStatus`) use kiya hai, taaki wo numbers se alag dikhein. Beckhoff ki apni convention me inke liye bhi `n` hai.

### Achhi aadatein

- Ek FB, ek kaam.
- Magic numbers nahi, constants ya enums.
- Comment me **kyun** likho, **kya** to code bata raha hai.
- Project ko **Git** me rakho. TwinCAT files (`.TcPOU`, `.TcDUT`, `.TcGVL`) XML text hain.
- MAIN me logic nahi, sirf FB calls:

```mermaid
flowchart TD
    M[MAIN] --> A[Inputs read aur scale]
    A --> B[Safety status aur interlocks]
    B --> C[State machine]
    C --> D[Devices: motors, valves, axes]
    D --> E[Outputs write]
```

---

## 30. Top 15 galtiyan jo C programmers karte hain

| # | Galti | Sahi |
|---|---|---|
| 1 | `while(1)` ya wait loop | State machine |
| 2 | `a = 5;` se assign | `a := 5;` |
| 3 | `INT` ko 32-bit samajhna | `DINT` |
| 4 | `AND` ko `&&` samajhna | `AND_THEN` |
| 5 | FB ko `IF` ke andar call karna | Har cycle call, input se control |
| 6 | Button par edge detection nahi | `R_TRIG` |
| 7 | `REAL_TO_INT` se truncate expect karna | `TRUNC` |
| 8 | `SEL` me TRUE value pehle dena | `SEL(cond, falseVal, trueVal)` |
| 9 | `p + 1` se agla element | `p + SIZEOF(type)` ya `p[1]` |
| 10 | Method ke andar `TON` declare karna | FB ke `VAR` me |
| 11 | Ek output do jagah likhna | Ek hi jagah |
| 12 | `REPEAT UNTIL` ko do-while samajhna | Condition ulti hai |
| 13 | `FOR i := 0 TO 10` ko 10 baar samajhna | 11 baar chalta hai |
| 14 | `Execute` ko FALSE na karna | Done ke baad reset |
| 15 | Pointer ko startup par ek hi baar assign karna | Har cycle assign |

---

## 31. Practice exercises with solutions

Pehle khud try karo, phir solution kholo.

### Exercise 1 (Easy): Toggle button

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

### Exercise 2 (Easy): Array ka min, max, average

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

### Exercise 3 (Medium): Tank level control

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

### Exercise 4 (Medium): Moving average FB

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

### Exercise 5 (Medium): Star-delta starter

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

### Exercise 6 (Hard): FIFO queue FB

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

## 32. Final project: Conveyor Sorting Station

Ab tak ka sab ek project me. Bina hardware ke chal jayega, inputs ko online view se write karke test karo.

### Kaam

Conveyor par parts aate hain. Sensor height napta hai. Lamba part pusher se reject hota hai, chhota aage jata hai. Dono ki ginti hoti hai.

```mermaid
flowchart TD
    I[Idle] -->|Start| R[Running]
    R -->|Part sensor ON| M[Measuring, 300 ms]
    M -->|Height theek| G[Good count + 1]
    M -->|Height zyada| P[Pushing]
    G -->|Part sensor OFF| R
    P -->|Pusher bahar pahuncha| B[Retracting]
    B -->|Pusher wapas aaya| R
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
    bStopNC      : BOOL;            // TRUE = theek
    bReset       : BOOL;
    bPartSensor  : BOOL;
    bPusherOut   : BOOL;            // pusher bahar wala sensor
    bPusherHome  : BOOL;            // pusher andar wala sensor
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
        tStep := T#300MS;           // part ke stable hone ka time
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
            eState := E_Station.Error;      // part atak gaya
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

// Stop har state se kaam kare, lekin Error ko na chhupaye
IF NOT bStopNC AND eState <> E_Station.Error THEN
    eState := E_Station.Idle;
END_IF

// Outputs ek hi jagah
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
// Pusher 500 ms me bahar, 500 ms me andar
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

### Kaise test karein

| Step | Kya karo | Kya dikhna chahiye |
|---|---|---|
| 1 | `bStart` TRUE phir FALSE | State `Running`, conveyor ON |
| 2 | `bPartSensor` TRUE, height 40 | 300 ms baad `nGood` = 1 |
| 3 | 3 s ke andar `bPartSensor` FALSE | Wapas `Running` |
| 4 | `fHeight` 60, `bPartSensor` TRUE | Pusher chale, `nReject` = 1 |
| 5 | Pusher wapas aane se pehle `bPartSensor` FALSE | `Running` |
| 6 | Height 40 ka part, sensor TRUE hi chhod do | 3 s baad `Error` |
| 7 | `bReset` TRUE | `Idle` |

### Ab ise upgrade karo

1. PLC Visualization me HMI banao: start/stop buttons, counts, state text.
2. `nGood` aur `nReject` ko persistent banao.
3. Pusher ko alag `FB_Cylinder` se chalao (Section 26 wala).
4. `I_Pusher` interface banao, ek real aur ek simulation implementation ke saath.
5. Conveyor ko `Tc2_MC2` ke simulation axis se chalao.

---

## 33. 8-week learning plan

| Week | Sections | Is week ka target |
|---|---|---|
| 1 | 1 to 8 | Blink program, data types ke saath khelna |
| 2 | 9 to 13 | Exercise 1 aur 2 |
| 3 | 14 to 16 | Apna `FB_Motor` bina dekhe likhna |
| 4 | 17, 18 | Traffic light, Exercise 5 |
| 5 | 19 | Exercise 3 aur 4, PID ko simulated tank par |
| 6 | 20, 21 | Exercise 6, OOP mini project (Multi-Motor System) |
| 7 | 22 to 27 | Simulation axis ko 0 se 100 ke beech chalana |
| 8 | 28 to 32 | Final project + HMI |

Roz 1 ghanta code likhna, hafte me ek din 7 ghante padhne se better hai.

### Khud ko check karo

- [ ] Scan cycle kisi ko 1 minute me samjha sakta hun
- [ ] FUNCTION aur FUNCTION_BLOCK ka fark pata hai
- [ ] Bina `delay` ke time-based sequence likh sakta hun
- [ ] `R_TRIG` kab lagana hai pata hai
- [ ] Timeout aur error ke saath state machine likh sakta hun
- [ ] `AND` aur `AND_THEN` ka fark pata hai
- [ ] `Execute` / `Done` handshake samajh aata hai
- [ ] Interface use karke device badal sakta hun

---

## 34. References

Beckhoff Infosys (official documentation):

- [Structured Text aur Extended Structured Text](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2526757515.html)
- [ST expressions aur operator precedence](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2528237963.html)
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
- [Alignment](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/45035999813133451.html) aur [pack_mode](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2529746059.html)
- [Multi-task data access](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/36028801603421963.html)
- [__TRY / __CATCH](https://infosys.beckhoff.com/content/1033/tc3_plc_intro/2529187211.html)
- [WritePersistentData](https://infosys.beckhoff.com/content/1033/tcplclib_tc2_utilities/35068555.html)
- [NC motion via PLC](https://infosys.beckhoff.com/content/1033/tf50x0_tc3_nc_ptp/10541540363.html)

---

## License

Copyright (c) 2026 Araham Abeddin

- **Guide (text aur diagrams):** [CC BY 4.0](../LICENSE). Credit dekar ise share aur modify kar sakte ho.
- **Code examples:** [MIT](../LICENSE-CODE). Inhe apne projects me use kar sakte ho, commercial me bhi.

---

> **Note:** Ye unofficial guide hai, Beckhoff Automation se iska koi sambandh nahi hai. Examples ka syntax check hua hai, lekin TwinCAT me abhi poori tarah test nahi hue hain. Real machine par koi bhi code chalane se pehle simulation me test karo.
