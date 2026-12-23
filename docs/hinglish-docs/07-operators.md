# 7. Operators: ek-ek karke

**🌐 Language:** [English](../english-docs/07-operators.md) | **Hinglish** · Part 1: Foundation

**Is chapter me:**

- [Assignment operators](#1-assignment-operators)
- [Arithmetic operators](#2-arithmetic-operators)
- [Comparison operators](#3-comparison-operators)
- [Logic operators](#4-logic-operators)
- [Bit operators](#5-bit-operators)
- [Selection operators](#6-selection-operators)
- [Precedence: pehle kaun calculate hota hai?](#7-precedence-pehle-kaun-calculate-hota-hai)
- [Practice](#8-practice)
- [Quiz](#quiz)

---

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

## 1. Assignment operators

Ye variable ke **andar** value daalte hain.

### `:=` (value daalna)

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

### `S=` (set: ON karke pakde rakhna)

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

### `R=` (reset: OFF karna)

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

## 2. Arithmetic operators

Ye numbers ke saath calculation karte hain. Chhote examples me `nA` = 17 aur `nB` = 5 hai.

### `+` (jodna)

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

### `-` (ghatana)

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

### `*` (guna)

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

### `/` (bhaag)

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

### `MOD` (bacha hua)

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

### `EXPT` (power)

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

### `ABS` aur `SQRT`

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

## 3. Comparison operators

Ye do values ke baare me sawaal poochte hain. **Jawab hamesha BOOL hota hai**: TRUE (haan) ya FALSE (nahi).

Chhe ke chhe ek nazar me, 80 se compare karke:

| `nTemp` | `= 80` | `<> 80` | `< 80` | `> 80` | `<= 80` | `>= 80` |
|---|---|---|---|---|---|---|
| 79 | FALSE | **TRUE** | **TRUE** | FALSE | **TRUE** | FALSE |
| 80 | **TRUE** | FALSE | FALSE | FALSE | **TRUE** | **TRUE** |
| 81 | FALSE | **TRUE** | FALSE | **TRUE** | FALSE | **TRUE** |

Beech wali row dekho: `<` aur `<=` ka fark sirf theek 80 par dikhta hai.

### `=` (barabar hai?)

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

### `<>` (barabar nahi hai?)

**Kya karta hai:** `=` ka ulta. Values alag hon to TRUE.

**Syntax:** `a <> b` · **C me:** `!=`

**Machine par:** pichle cycle se kuch badla kya?

```iecst
bChanged   := nRecipe <> nRecipeOld;
nRecipeOld := nRecipe;                  // agle cycle ke liye yaad rakho
```

Ek aur bahut common use, divide se pehle check: `IF nTotal <> 0 THEN`.

### `<` (chhota hai?)

**Kya karta hai:** Left value chhoti ho to TRUE. **Barabar hone par FALSE.**

**Syntax:** `a < b`

**Machine par:** tank khali hone lage to pump ON.

```iecst
IF fLevel < 20.0 THEN
    bPump := TRUE;
END_IF
```

### `>` (bada hai?)

**Kya karta hai:** Left value badi ho to TRUE. **Barabar hone par FALSE.**

**Syntax:** `a > b`

**Machine par:** zyada garam hona.

```iecst
bOverTemp := fTemp > 80.0;              // 80.0 abhi theek hai, 80.1 nahi
```

> **Yaad rakhne ka tareeka:** khula muh hamesha badi value ki taraf hota hai: `5 < 9` aur `9 > 5`.

### `<=` (chhota ya barabar?)

**Kya karta hai:** Left value chhoti **ya barabar** ho to TRUE.

**Syntax:** `a <= b`

**Machine par:** zyada se zyada 50 kg rakh sakte hain. Theek 50 bhi allowed hai.

```iecst
bLoadOk := fWeight <= 50.0;
```

> **Dhyan do:** `<=` likho, `=<` kabhi nahi.

### `>=` (bada ya barabar?)

**Kya karta hai:** Left value badi **ya barabar** ho to TRUE.

**Syntax:** `a >= b`

**Machine par:** 12 parts aa gaye to box full.

```iecst
IF nParts >= 12 THEN
    bBoxFull := TRUE;
END_IF
```

### Range check karna

"Temperature 10 aur 90 ke beech hai?" ke liye **do** comparison chahiye, `AND` se jude hue:

```iecst
bInRange  := (fTemp >= 10.0) AND (fTemp <= 90.0);
bOutside  := (fTemp < 10.0) OR (fTemp > 90.0);
```

> **Dhyan do:** `10 < fTemp < 90` ST me nahi chalta.

---

## 4. Logic operators

Ye BOOL values (haan/nahi wale jawab) ko jod kar ek jawab banate hain. Neeche ki tables **truth table** hain: har possible input aur uska result.

### `NOT` (ulta)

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

### `AND` (sab TRUE hone chahiye)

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

### `OR` (kam se kam ek TRUE)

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

### `XOR` (sirf ek TRUE)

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

### `AND_THEN` (AND jo pehle ruk sakta hai)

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

### `OR_ELSE` (OR jo pehle ruk sakta hai)

**Kya karta hai:** Truth table `OR` wali hi hai. Left side TRUE ho to right side nahi dekha jata.

**Syntax:** `a OR_ELSE b` · **C me:** `||`

**Machine par:** abhi koi part nahi, **ya** kharab zyada hain: packing mat shuru karo. Normal `OR` me `nTotal` = 0 hone par zero se divide ho jata.

```iecst
IF (nTotal = 0) OR_ELSE (nBad * 100 / nTotal > 5) THEN
    bPackingAllowed := FALSE;
END_IF
```

### `NOT` ko `AND` aur `OR` ke saath

| Likha | Matlab | Iske barabar |
|---|---|---|
| `NOT (bA AND bB)` | dono ek saath nahi | `NOT bA OR NOT bB` |
| `NOT (bA OR bB)` | dono me se koi nahi | `NOT bA AND NOT bB` |

`NOT` ko bracket ke andar le jao to `AND` ka `OR` ho jata hai aur `OR` ka `AND`.

### Sab ek saath: start/stop with self-holding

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

## 5. Bit operators

`BYTE` ko 8 switches ki line samjho, ginti right se left:

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| `byA` = `2#1100_1010` | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |

`BYTE`, `WORD`, `DWORD` aur `LWORD` par `AND`, `OR`, `XOR`, `NOT` **har column par alag-alag** kaam karte hain. 1 matlab TRUE, 0 matlab FALSE, aur truth tables wahi hain jo tum padh chuke ho.

Doosri value ko aksar **mask** kehte hain. Wo batati hai ki kaunse bits chahiye. Examples me mask `2#0000_1111` hai: right ke chaar bits.

### `AND` bits par: sirf kuch bits rakhna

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

### `OR` bits par: bits ON karna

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

### `XOR` bits par: bits palatna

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

### `NOT` bits par: saare bits palatna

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

### `SHL` (left khiskana)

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

### `SHR` (right khiskana)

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

### `ROL` (left ghumana)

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

### `ROR` (right ghumana)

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

### `.0`, `.1`, `.2` ... (sirf ek bit)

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

## 6. Selection operators

Ye kai values me se ek **chunte** hain. Yahi kaam `IF` ya `CASE` se bhi hota hai, par ye chhota hai.

### `SEL` (do me se ek)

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

### `MUX` (kai me se ek)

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

### `MIN` (jo chhota ho)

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

### `MAX` (jo bada ho)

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

### `LIMIT` (limit ke andar rakhna)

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

## 7. Precedence: pehle kaun calculate hota hai?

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

## 8. Practice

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

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/07-operators/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 6. Data types: ek-ek karke](06-data-types.md) | [Saare chapters](README.md) | [8. Type conversion →](08-type-conversion.md)
