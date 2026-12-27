# 31. 100 practice exercises, solutions ke saath

**🌐 Language:** [English](../english-docs/31-practice-exercises.md) | **Hinglish** · Part 5: Professional Banna

**Is chapter me:**

- [Level 1 (Easy): Pehle programs](#level-1-easy-pehle-programs): 1-12
- [Level 2 (Easy): Operators, bits aur CASE](#level-2-easy-operators-bits-aur-case): 13-24
- [Level 3 (Easy se medium): Loops aur arrays](#level-3-easy-se-medium-loops-aur-arrays): 25-38
- [Level 4 (Medium): Strings](#level-4-medium-strings): 39-46
- [Level 5 (Medium): Edges, timers aur counters](#level-5-medium-edges-timers-aur-counters): 47-60
- [Level 6 (Medium): Functions, function blocks aur structures](#level-6-medium-functions-function-blocks-aur-structures): 61-70
- [Level 7 (Medium se hard): State machines aur asli machines](#level-7-medium-se-hard-state-machines-aur-asli-machines): 71-82
- [Level 8 (Hard): Analog values aur control](#level-8-hard-analog-values-aur-control): 83-88
- [Level 9 (Hard): Object-oriented programming](#level-9-hard-object-oriented-programming): 89-94
- [Level 10 (Hard): Advanced](#level-10-hard-advanced): 95-100
- [Quiz](#quiz)

---

100 exercises, pehle `IF` se lekar poore batch mixer tak. Har level pichhle se mushkil hai.

**Practice kaise karein:**

1. Sawaal padho aur code khud likho, TwinCAT me ya [digital book](https://araham7.github.io/twincat3-structured-text-guide/#hi/31-practice-exercises) me **Khud likho** button se. Kam se kam 10 minute koshish karo.
2. Test karo: Run dabao, inputs badlo aur outputs dekho.
3. Book me **Check karo** dabao. Wo tumhare code ko test bench ki tarah jaanchta hai aur batata hai kya galat hai. Diye gaye variable naam mat badlo. Sahi exercise par tick lag jata hai.
4. Uske baad hi solution kholo aur compare karo. Tumhara solution alag dikh kar bhi sahi ho sakta hai.

Roz do-teen exercises kaafi hain. Lagbhag chhe hafte me saare ho jayenge.

> **Solutions kaise check hue:** har solution ek chhote Structured Text simulator me cycle by cycle chalaya gaya hai, test inputs aur expected results ke saath. TwinCAT me compile **nahi** kiya gaya, isliye galti mile to zaroor batao.

## Level 1 (Easy): Pehle programs

Variables, simple maths aur `IF`.

### 1. Lamp aur switch

Switch ON ho to lamp ON rahe. Doosra lamp uska ulta dikhaye.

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

`IF` ki zaroorat nahi: BOOL seedha assign ho jata hai.

</details>

### 2. Do values ki adla-badli

`bSwap` TRUE ho to `nA` aur `nB` ki values ek baar aapas me badlo, phir `bSwap` ko wapas FALSE karo.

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

Aakhri line na ho to values har cycle me badalti rahengi.

</details>

### 3. Celsius se Fahrenheit

Temperature ko Celsius se Fahrenheit me badlo. Formula: F = C x 9 / 5 + 32.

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

`9.0 / 5.0` likho, `9 / 5` nahi. `fCelsius * (9 / 5)` likhoge to integer division se 1 aayega.

</details>

### 4. Gearbox ki speed

Motor `fMotorRpm` par ghoomta hai. Gearbox ratio 20:1 hai. Output speed nikalo, aur ye bhi ki output ka ek chakkar kitne second me hota hai. Motor ruka ho to bhi sahi chale.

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

Zero se divide karne par PLC task ruk jata hai, isliye pehle check karo.

</details>

### 5. Even ya odd

`nNumber` even ho to `bEven` TRUE karo. Negative numbers par bhi chalna chahiye.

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

Odd ke liye `MOD 2 = 1` mat check karo: `-7 MOD 2` ka result -1 hai.

</details>

### 6. Do me se bada number

`nA` aur `nB` me se bada nikalo, `MAX` use kiye bina. Barabar hon to wo bhi batao.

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

Asli code me `nLarger := MAX(nA, nB);` likhoge.

</details>

### 7. Teen me se sabse bada

Teen measured values me se sabse badi nikalo, sirf `IF` se.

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

"Pehle ko bada maan lo, phir compare karo" wala tareeka loop me 100 values par bhi chalta hai.

</details>

### 8. Temperature ka status

10 degree se kam par 0 (thanda), 10 se 80 par 1 (OK), 80 se zyada aur 100 tak 2 (warning), 100 se zyada par 3 (alarm) dikhao.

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

Order zaroori hai. Sabse badi limit se shuru karo, kyunki sirf pehli sahi branch chalti hai.

</details>

### 9. Do haath wala start

Press tabhi chale jab **dono** buttons dabe hon aur guard door band ho.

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

Dhyan do: ye sirf `AND` ki practice hai. Asli press ke liye certified safety controller (jaise TwinSAFE) chahiye, normal PLC code kabhi nahi.

</details>

### 10. Start aur stop, self-holding ke saath

Start dabane par motor ON ho aur ON hi rahe. Stop dabane par OFF ho. Stop button normally closed hai (TRUE = nahi daba). Stop ki priority zyada hai.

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

Ye PLC programming ki sabse zyada use hone wali line hai. Stop button ki wire toot jaye to bhi FALSE aata hai aur motor ruk jata hai.

</details>

### 11. Seconds se ghante, minute, second

7384 seconds ko ghante, minute aur second me todo.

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

Result: 2 h, 3 min, 4 s. `/` poore hisse deta hai, `MOD` bacha hua.

</details>

### 12. Leap year

Saal leap year hai agar 4 se divide ho, par 100 se nahi. Lekin 400 se divide ho to leap year hai.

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

Brackets se padhna aasaan hota hai, chahe har jagah zaroori na hon.

</details>

## Level 2 (Easy): Operators, bits aur CASE

`LIMIT`, `SEL`, `CASE`, bit access aur type conversion.

### 13. Setpoint ko limit karo

Operator koi bhi speed likh sakta hai. Aage sirf 0 se 3000 tak ki value do, aur value limit hui to dikhao.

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

Order hai `LIMIT(minimum, value, maximum)`.

</details>

### 14. Slow ya fast

Ek hi line me: door khula ho to 50 mm/s, warna 400 mm/s.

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

`SEL` me **FALSE** wali value pehle aati hai. C ke `? :` se ulta.

</details>

### 15. Din ka naam

Day number (0 = Sunday ... 6 = Saturday) ko naam me badlo. Koi aur number ho to `'???'`.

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

ST me `break` nahi hota: ek branch chali, `CASE` khatam.

</details>

### 16. Teen me se do

Teen sensors ek hi cheez naapte hain. Kam se kam do TRUE hon to result TRUE. Teeno same na hon to wo bhi dikhao.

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

Ise 2oo3 voting kehte hain. Ek sensor kharab ho to machine nahi rukti, par `bDisagree` batata hai ki use theek karo.

</details>

### 17. Ek-ek bit padhna aur likhna

Drive ek status word bhejta hai: bit 0 = ready, bit 3 = fault. Control word me bit 0 (enable) tabhi set karo jab ready ho aur fault na ho. Reset button daba ho to bit 7 (reset) set karo.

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

`wStatus.3` matlab bit number 3, ginti 0 se. C me `(status >> 3) & 1` likhte.

</details>

### 18. Aath signals ek byte me

Aath door contacts ek array me hain. Bhejne ke liye unhe ek `BYTE` me daalo, door 0 bit 0 me.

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

`byDoors.i` nahi chalta: dot ke baad bit number constant hona chahiye. Isliye 1 ko shift karke sahi jagah le jate hain.

</details>

### 19. WORD ke bytes ulto

Modbus device high byte pehle bhejta hai. `16#1234` ko `16#3412` banao.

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

WORD ko 8 rotate karne par dono bytes badal jate hain, kuch khota nahi. `SHL(wIn, 8) OR SHR(wIn, 8)` bhi yahi karta hai.

</details>

### 20. Safe division

Ek function likho jo divide kare, par zero se divide karne ki jagah default value lautaye.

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

`= 0.0` ki jagah bahut chhote number se compare karo, kyunki REAL values kam hi exactly zero hoti hain.

</details>

### 21. Do decimal tak round karo

12.34567 ko round karke 12.35 banao.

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

`LREAL_TO_DINT` round karta hai, `TRUNC` kaat deta hai. Ye lagbhag 2.1 crore tak chalta hai; usse badi value ke liye `LINT` lo.

</details>

### 22. Raw analog value se volts

EL3062 terminal 0 se 10 V ke liye 0 se 32767 deta hai. Voltage nikalo.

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

Pehle convert karo, phir calculate. Integer me `nRaw * 10 / 32767` karne par decimal wala hissa chala jata hai.

Doosre terminal ki scaling alag ho sakti hai: EL3072 company se jaisa aata hai, 10 V par 30518 deta hai, isliye wahan 30518.0 se bhaag do. [Chapter 19](19-analog-filter-pid.md) dekho.

</details>

### 23. Ghante ke hisaab se bijli ka rate

Per unit rate: 22 se 5 baje tak 5.0, 18 se 21 tak 9.0, baaki time 7.0. `CASE` me range use karo.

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

Ek branch me single values aur ranges dono ho sakte hain, comma se alag.

</details>

### 24. Percentage ka jaal

500 me se 450 parts achhe hain. Kisi ne `nHelp := nGood * 100;` likha jahan `nHelp` INT hai, phir `nPercent := nHelp / nTotal;`, aur -41 % aaya. Kyun, aur theek kaise karein?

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

450 x 100 = 45000, par INT 32767 par khatam. INT me save karne par 45000 ban jata hai -20536. Type itna bada lo ki **beech ka sabse bada result** bhi aa jaye.

</details>

## Level 3 (Easy se medium): Loops aur arrays

`FOR`, `WHILE`, search aur sort. Yaad rakho: poora loop **ek hi** PLC cycle me chalta hai.

### 25. 1 se N tak ka sum

1 se `nN` tak ke saare numbers loop se jodo. Result ko formula N x (N + 1) / 2 se check karo.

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

`nSum := 0` na ho to sum har cycle me badhta jayega.

</details>

### 26. Factorial

N! nikalo (5! = 120). N negative ho ya result fit na ho to error do.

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

N = 0 ya 1 par loop chalta hi nahi, aur result 1 sahi hai.

</details>

### 27. Pahada

Ek array me `nNumber` ka pahada bharo, x1 se x10 tak.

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

Array 1 se bhi shuru ho sakta hai. Yahan isse code padhna aasaan hai.

</details>

### 28. Array ka min, max, average

10 LREAL values ka min, max aur average nikalo.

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

`fMin` ko pehle element se shuru karo, 0 se nahi. Warna minimum 0 aayega, jo array me hai hi nahi.

</details>

### 29. Array me value dhundho

Array me `nWanted` ki position batao, na mile to -1. Milte hi ruk jao.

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

"Nahi mila" wali value pehle set karo. `EXIT` C ke `break` jaisa hai.

</details>

### 30. Array ulta karo

Doosra array banaye bina array ka order ulta karo. `bExecute` TRUE ho to ek baar karo.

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

Sirf beech tak jao. Poore array par jaoge to sab do baar swap hoga aur kuch nahi badlega.

</details>

### 31. Limit se upar ki values gino

8 temperatures me se kitne limit se upar hain gino, aur pehle wale ki position yaad rakho.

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

Array 1 se shuru hai, isliye 0 ka matlab "koi nahi" rakh sakte hain.

</details>

### 32. Bubble sort

Array ko chhote se bade order me lagao. Pehle se sorted ho to jaldi ruk jao.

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

Chhote arrays ke liye theek hai. 1000 values par ek cycle me lagbhag 5 lakh comparisons tak lag sakte hain, jo cycle time se zyada ho sakta hai.

</details>

### 33. Doosri sabse badi value

Array me ek hi baar ghoom kar sabse badi aur doosri sabse badi **alag** value nikalo.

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

Saari values same hon to `nSecond` -32768 hi rehta hai, matlab "koi nahi hai".

</details>

### 34. Shift register se part track karo

Conveyor par 6 positions hain. Position 0 par camera batata hai ki part achha hai ya kharab. Har step pulse par saare parts ek position aage badhte hain. Position 5 par kharab part ko hawa se hataya jata hai.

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

End se shuru ki taraf move karo. Aage se shuru karoge to pehli value har position me copy ho jayegi.

</details>

### 35. DWORD me kitne 1 hain

Ek DWORD me 32 alarm bits hain. Gino kitne alarm active hain.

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

Loop hamesha khatam hota hai: zyada se zyada 32 shift ke baad sirf zero bachte hain. Function ka result har call me 0 se shuru hota hai.

</details>

### 36. Prime number

Check karo ki number prime hai ya nahi.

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

`nTest <= nNumber / nTest` ka matlab wahi hai jo `nTest * nTest <= nNumber` ka, par isme overflow nahi hota.

</details>

### 37. Table ki har row ka total

2D array me 3 machines (rows) ka 7 din (columns) ka production hai. Har machine ka total nikalo aur sabse achhi machine batao.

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

Loop ke andar loop ho to `i` aur `j` se zyada saaf naam `nMachine` aur `nDay` hain.

</details>

### 38. Greatest common divisor (GCD)

Euclid ke tareeke se wo sabse bada number nikalo jo dono values ko divide kare.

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

Gear ratio me kaam aata hai: 48:36 ka GCD 12 hai, isliye ratio 4:3.

</details>

## Level 4 (Medium): Strings

Standard string functions 255 characters tak chalte hain. Position **1** se shuru hoti hai.

### 39. Message banao

Motor number aur speed se text `Motor 3: 1450 rpm` banao.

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

`CONCAT` sirf do strings leta hai, isliye text step by step banao. Zyada values hon to `FB_FormatString` behtar hai.

</details>

### 40. Product code check karo

Sahi code `CM-` se shuru hota hai aur exactly 8 characters ka hota hai, jaise `CM-04711`.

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

Strings `=` se compare hoti hain, `strcmp` nahi chahiye. Capital aur small letters alag maane jate hain.

</details>

### 41. Key aur value alag karo

`speed=1200` jaisi line ko key `speed` aur value `1200` me todo.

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

`FIND` ko text na mile to 0 aata hai. Tab function FALSE lautata hai, aur caller ko ye check karna chahiye.

</details>

### 42. Text ulta karo

`TwinCAT` ko `TACniwT` banao.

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

`MID(text, length, position)`: length **pehle** aati hai, position baad me.

</details>

### 43. Character gino

Gino ki text me ek character kitni baar aata hai.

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

`;` ginne se pata chalta hai ki data ki line me kitne fields hain.

</details>

### 44. Aage zero wala number

Serial number ke liye 7 ko `0007` aur 123 ko `0123` banao.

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

`MIN(nLength, 20)` na ho to 20 se badi length par **endless loop** ban jayega, kyunki string utni lambi ho hi nahi sakti.

</details>

### 45. Position wala telegram padho

Scanner `X12.5;Y7.25` bhejta hai. Dono numbers nikalo.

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

Numbers par bharosa karne se pehle letters check karo. Kharab telegram se axis kabhi nahi hilna chahiye.

</details>

### 46. Palindrome

Check karo ki text dono taraf se same padha jata hai ya nahi, jaise `LEVEL`.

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

Do positions ek doosre ki taraf chalti hain. Yahi idea arrays par bhi chalta hai.

</details>

## Level 5 (Medium): Edges, timers aur counters

In examples me task har 10 ms me chalta hai. `R_TRIG`, `TON`, `TOF`, `CTU` aur `CTUD` `Tc2_Standard` se aate hain.

### 47. Toggle button

Ek button dabao to light ON, dobara dabao to OFF.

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

Edge na ho to button dabe rehne par light har cycle me ON/OFF hoti rahegi.

</details>

### 48. Blink karne wala lamp

`bEnable` TRUE ho to lamp blink kare: 500 ms ON, 500 ms OFF. Ek hi timer use karo.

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

`NOT fbTimer.Q` se timer khud restart hota hai: poora hote hi `IN` ek cycle ke liye FALSE ho jata hai.

</details>

### 49. Switch ka debounce

Mechanical switch bounce karta hai. Naya state tabhi maano jab wo 50 ms tak stable rahe, dono taraf.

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

Timer sirf tab chalta hai jab input aur output alag hon. Har bounce use reset kar deta hai.

</details>

### 50. Heater ke baad bhi fan chalta rahe

Fan heater ke saath chalu ho, aur heater band hone ke 30 s baad tak chalta rahe.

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

`TOF` turant ON hota hai aur der se OFF. `TON` iska ulta hai.

</details>

### 51. Seedhi ki light

Do me se koi bhi button dabao to light 3 minute ke liye ON. Dobara dabao to 3 minute phir se shuru.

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

`TP` yahan nahi chalega: chalta hua `TP` naye press ko ignore karta hai.

</details>

### 52. Har second kuch karo

Machine chal rahi ho to har second counter ek badhao.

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

Timer ko restart karne me do extra cycle lagte hain, isliye 10 ms task par ye lagbhag 2 % slow hai. Exact time ke liye system clock use karo.

</details>

### 53. Ek box me das parts

Sensor parts ginta hai. 10 parts ke baad "box full" dikhao. Operator box badal kar button dabata hai, jisse counter reset hota hai. Bhare hue boxes bhi gino.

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

`CTU` me `bSensor` ka edge detection pehle se hai. `nBoxes` ke liye apna edge chahiye.

</details>

### 54. Parking garage

Garage me 50 jagah hain, ek entry sensor aur ek exit sensor. Khaali jagah dikhao aur bhar jaye to "full" sign ON karo.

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

Check isliye zaroori hai kyunki WORD negative nahi ho sakta. Counter 51 ho gaya to `50 - 51` ban jata 65535.

</details>

### 55. Chhota press ya lamba press

Ek button, do kaam: 1 s ke andar chhoda = short press, 1 s ya zyada dabaya = long press. Dono ke liye ek cycle ka pulse do.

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

Short press ka faisla **chhodne** par hi ho sakta hai. `bWasLong` se long press ke baad short press nahi ginta.

</details>

### 56. Double click

Button 400 ms ke andar do baar daba to ek pulse do.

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

Upar `bDouble := FALSE;` aur sirf ek jagah TRUE, isse saaf ek cycle ka pulse milta hai.

</details>

### 57. Operating hours

Motor kul kitne ghante chala, gino, PLC restart hone par bhi yaad rahe. 2000 h ke baad service message dikhao.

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

Ek minute se chhota run nahi ginta, kyunki motor rukte hi timer reset hota hai. Bahut saare chhote runs hon to seconds me gino.

</details>

### 58. Encoder zinda hai?

Motor chal raha ho to encoder pulse kam se kam har 2 s me badalna chahiye. Na badle to fault do, jo reset tak rahe.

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

Har badlav par `IN` ek cycle ke liye FALSE hota hai aur timer phir se shuru. Isse tooti wire aur toota belt pakda jata hai.

</details>

### 59. Slow PWM se heater power

Heater sirf ON ya OFF ho sakta hai. 10 s ki window me switch karke 0 se 100 % power do: 30 % matlab 3 s ON aur 7 s OFF.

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

`ET` 0 se 10 s tak sawtooth ki tarah chalta hai, aur use ON time se compare karte hain. PID solid state relay ko aise hi chalata hai.

</details>

### 60. Parts per minute

Do parts ke beech ke time se current production rate dikhao. Ek minute tak part na aaye to 0 dikhao.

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

`ET` ko naye part se reset hone se **pehle** padho. `TIME_TO_LREAL` milliseconds deta hai.

</details>

## Level 6 (Medium): Functions, function blocks aur structures

Code ek baar likho, kai baar use karo.

### 61. Koi bhi signal scale karo

Ek function likho jo value ko ek range se doosri range me badle, jaise 0 se 32767 ko -50 se 150 degree me.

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

Step by step: pehle 0 se 1 banao, phir nayi width me phailao, phir shift karo.

</details>

### 62. Value tolerance me hai?

Measured value target ke aas-paas tolerance me ho to TRUE lautao.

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

REAL values hamesha aise hi compare karo. Measured values me `fValue = fTarget` lagbhag kabhi TRUE nahi hota.

</details>

### 63. Telegram ka checksum

Buffer ke pehle `nLength` bytes ka XOR checksum nikalo. Buffer ki copy mat banao.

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

`VAR_IN_OUT` reference deta hai, isliye har call me 64 bytes copy nahi hote. `MIN` array ki limit bachata hai.

</details>

### 64. Ek function, kai results

Ek function sab theek ho to TRUE lautaye, aur saath me array ka minimum, maximum aur average bhi de.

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

Input `:=` se aur output `=>` se. Function me `fSum` har call me 0 se shuru hota hai; FB me nahi hota.

</details>

### 65. Feedback wala motor

Motor ka FB banao. ON karne ke baad contactor feedback 1 s me aana chahiye, warna fault do aur motor band karo. Fault reset tak rahe.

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

`bContactor <> bFeedback` se chipka hua contactor bhi pakda jata hai, jo OFF karne ke baad bhi ON rehta hai. Reset tabhi chalta hai jab command OFF ho, taaki motor achanak na chale.

</details>

### 66. Acknowledge wala alarm

Alarm naya ho to lamp blink kare, acknowledge ke baad steady ho, aur tabhi bujhe jab acknowledge ho **aur** wajah bhi khatam ho.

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

Memory ki wajah se 10 ms ka fault bhi operator ke wapas aane tak dikhta rehta hai.

</details>

### 67. Structure me recipes

Teen recipes rakho, naam, temperature aur mixing time ke saath. Chuni hui recipe load karo, par machine chalte waqt kabhi nahi.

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

Ek assignment se saare fields copy ho jate hain. Copy hone ki wajah se recipe list badalne par chalta hua batch disturb nahi hota.

</details>

### 68. Hysteresis wala thermostat

19 degree se neeche heating ON, 21 se upar OFF. Beech me kuch na badle.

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

`ELSE` jaan-boojh kar nahi hai. Beech ki range me output apni purani value rakhta hai.

</details>

### 69. Paanch pumps, ek loop

Function block ke array se paanch same pumps chalao. Kitne chal rahe hain gino aur ek common fault do.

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

20 pumps ke liye sirf `cPumps` badlo. FB ka sabse bada fayda yahi hai.

</details>

### 70. Enum se mode selector

Ek button se modes badlo: Off, Manual, Automatic, Service aur wapas Off. Machine hil rahi ho tab nahi.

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

`strict` ki wajah se `eMode := eMode + 1` allowed nahi hai, isliye aisi value aa hi nahi sakti jo exist nahi karti.

</details>

## Level 7 (Medium se hard): State machines aur asli machines

Pehle states kaagaz par banao. `bEntry` aur ek common timer wala pattern [Chapter 18](18-state-machine.md) me hai.

### 71. Pedestrian button wali traffic light

Pedestrian button dabne tak cars ko green (kam se kam 10 s). Phir yellow 3 s, red ke saath walk 8 s, road khaali hone ke liye red 3 s, aur wapas green.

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

Request yaad rakhi jati hai, isliye chhota press bhi nahi khota. Unknown state me sab ke liye red.

</details>

### 72. Tank level control

Pump 20 % par ON aur 80 % par OFF ho. Tank ko bhi simulate karo.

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

PLC ke andar hi machine simulate karne se logic desk par test ho jata hai, bina hardware ke.

</details>

### 73. Star-delta starter

Start par main aur star contactor ON. 5 s baad star OFF, 100 ms ka gap, phir delta ON. Star aur delta kabhi saath me ON nahi hone chahiye.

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

Asli panel me star aur delta contactor ke beech **hardware interlock** bhi zaroori hai. Sirf software par bharosa mat karo.

</details>

### 74. Ek button wala garage door

Ek button: press = kholo, press = ruko, press = band karo, press = ruko. Limit switches par movement ruk jaye. Band hote waqt light barrier kate to wapas kholo.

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

`bLastUp` direction yaad rakhta hai, isliye beech me rukne ke baad door ulti taraf chalta hai.

</details>

### 75. Bottle filling station

Conveyor bottle ko sensor tak lata hai aur rukta hai. 500 ms ruko, 3 s bharo, aakhri boondon ke liye 500 ms ruko, phir aage badhao. Bottles gino.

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

Step 40 zaroori hai. Na ho to wahi bottle baar-baar bharti rahegi.

</details>

### 76. Timeout wala pneumatic cylinder

Ek valve aur do end sensors wale cylinder ka FB likho. End position 2 s me na aaye, ya dono sensors ON hon, to error number do.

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

Sirf ek "error" bit se number behtar hai: operator ko turant pata chalta hai kaunsa sensor dekhna hai.

</details>

### 77. Conveyor cascade

Teen conveyors ret le jate hain: 1 deta hai 2 ko, 2 deta hai 3 ko. End se start karo (3, phir 2, phir 1), beech me 2 s. Aage se band karo (1, 2, 3), taaki ret jama na ho.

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

`TON` start ko der karta hai, `TOF` stop ko. Asli plant me 3 me fault aaye to 1 aur 2 ko turant roko.

</details>

### 78. Vending machine

Drink 25 rupaye ka hai. 5, 10 aur 20 ke coins chalte hain. Paise poore hon to drink do aur wapas dene wale paise dikhao. Cancel par paise wapas.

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

Teen alag `IF`, `ELSIF` nahi: ek hi cycle me do coins aa sakte hain.

</details>

### 79. Duty aur standby pump

Do pumps kaam baantte hain. Har start par doosra pump chale, taaki dono barabar ghisen. Chalte pump me fault aaye to doosra turant chale.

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

Selection ek hi variable me hai. Isliye dono pumps galti se kabhi saath nahi chalenge.

</details>

### 80. Teen floor ki lift

3 floors ke call buttons yaad rakhe jate hain. Lift bulaye gaye floor par jati hai, door 3 s kholti hai, phir agli call. Pehle apni direction ki calls poori karti hai.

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

Dono outputs me `NOT bDoor` se lift khule door ke saath kabhi nahi chalti. Asli lift me iske liye certified safety parts zaroori hain.

</details>

### 81. Table se washing machine

Washing program ko table me rakho (har step ke outputs aur time) aur ek chhota sequencer use chalaye.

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

Naya program matlab sirf naya data, naya code nahi. Bahut si asli machines apne sequence aise hi rakhti hain.

</details>

### 82. Teen baar try karo, phir error

Gripper kabhi-kabhi part nahi pakad pata. Band karo aur 1 s baad sensor check karo. Part na ho to 500 ms kholo aur phir try karo. 3 baar fail ho to error do.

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

`bExecute`, `bDone`, `bError`: PLCopen motion blocks bhi yahi handshake use karte hain.

</details>

## Level 8 (Hard): Analog values aur control

Filters, ramps aur controllers. Inhe hamesha **fixed** cycle time se call karna zaroori hai.

### 83. Low-pass filter

Shor wale signal ko time constant ke saath smooth karo. Pehle cycle me input seedha lo.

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

Ek time constant ke baad output step ka lagbhag 63 % poora karta hai, paanch ke baad lagbhag 99 %.

</details>

### 84. Moving average

Pichhle 10 samples ka average lagataar do, har cycle me sab par loop chalaye bina.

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

Ye ring buffer hai. Bahut lambe time tak chalne par floating point error jama ho sakta hai, isliye production me `fSum` ko kabhi-kabhi phir se calculate karo.

</details>

### 85. Setpoint ka ramp

Speed setpoint achanak nahi badalna chahiye. Target ki taraf zyada se zyada `fRate` unit per second se badho, upar aur neeche dono.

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

Poora ramp ek `LIMIT` hai. Target ke paas bacha hua step limit se chhota hota hai, isliye exactly wahin rukta hai.

</details>

### 86. 4 se 20 mA, wire break ke saath

4 se 20 mA ko 0 se 10 bar me badlo. 3.6 mA se kam matlab wire tooti, 21 mA se zyada matlab short circuit. Dono me aakhri sahi value rakho aur fault do.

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

Isi liye 4 se 20 mA popular hai: 0 mA kabhi asli value nahi ho sakti, to tooti wire hamesha pakdi jati hai.

</details>

### 87. Anti-windup wala PI controller

Limited output wala PI controller likho. Output limit par ho to integral part badhna ruk jaye. Simulated oven ke saath test karo.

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

Anti-windup na ho to oven garam hote waqt integral badhta rehta hai, aur temperature limit se kaafi upar chala jata hai.

</details>

### 88. Table se value nikalo

Tank ka volume 5 heights par pata hai. Beech ki height ka volume linear interpolation se nikalo.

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

Table ke bahar function aakhri value deta hai. Naape hue points ke aage andaza nahi lagata.

</details>

## Level 9 (Hard): Object-oriented programming

Methods aur properties FB par right click karke jodo. Property ke liye TwinCAT `Get` aur `Set` ki alag windows kholta hai; yahan dono ek block me hain. Detail: [Chapter 21](21-object-oriented-programming.md).

### 89. Methods aur property wala counter

Counter ka FB banao, methods `Increment` aur `Reset` ke saath, aur property `Limit` jo 0 na maane.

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

Property FB ko bachati hai: bahar se koi bekaar limit set nahi kar sakta.

</details>

### 90. Ek interface, do tarah ke valve

Solenoid valve turant khulta hai, motor valve ko 5 s lagte hain. Ek interface likho taaki baaki program ko pata na hona pade ki kaunsa valve laga hai.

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

Baad me hardware badla to sirf ek naya FB, machine logic ko chhedna nahi padta.

</details>

### 91. Devices ke liye abstract base class

Saare devices me error handling same hai, par har ek alag cheez check karta hai. Common hissa ek abstract FB me rakho (Build 4024 ya naya).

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

`Check` base class me ek baar likha hai, par child wala `IsHealthy` call karta hai. Yahi polymorphism hai, C++ ke `virtual` function jaisa.

</details>

### 92. FIFO queue

DINT values ki queue banao, `Push` aur `Pop` methods aur `Count` property ke saath.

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

Return value hamesha check karo, warna queue bharne par data chup-chaap kho jata hai.

</details>

### 93. Poore group ko start aur stop karo

Alag-alag machines ko ek list me rakho. `StartAll` sabko start kare, aur `RunningCount` bataye kitni chal rahi hain. List ki khaali jagah se crash nahi hona chahiye.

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

`Add` khaali interface (`0`) nahi leta, isliye loops kabhi aisi machine ko call nahi karte jo hai hi nahi.

</details>

### 94. Logger jodo

Machine ka FB messages likhta hai, par use fark nahi padna chahiye ki wo kahan jate hain. Use interface se logger do, aur logger ke bina bhi chalna chahiye.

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

Ise dependency injection kehte hain. Baad me file logger ya test logger laga sakte ho, `FB_Press` ko chhede bina.

</details>

## Level 10 (Hard): Advanced

Data structures, protocols, motion aur ek poori machine.

### 95. Event log, naya sabse upar

HMI ke liye aakhri 5 events rakho. Sabse naya hamesha position 1 par, sabse purana nikal jaye.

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

5 lines khiskana aasaan hai. Hazaaron entries hon to FIFO wale exercise jaisa ring buffer lo.

</details>

### 96. Pointers se linked list

Nodes ko pointers se jodo aur saari values ka sum karo. List kharab ho to endless loop se bacho.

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

`^` use karne se pehle pointer ko hamesha 0 se check karo. Galat pointer poora PLC rok sakta hai.

</details>

### 97. Modbus ka CRC-16

Modbus RTU wala CRC-16 nikalo (start value `16#FFFF`, polynomial `16#A001`).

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

Test value: text `123456789` ka result `16#4B37` aana chahiye. CRC ko pehle hamesha ek jaani hui value se check karo.

</details>

### 98. Binary search

1000 entries ki **sorted** table me article number zyada se zyada 10 comparisons me dhundho.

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

Har step me aadhi table hat jati hai: 1000, 500, 250 ... Simple loop me 1000 comparisons tak lag sakte hain.

</details>

### 99. Motion profile

Limited speed aur acceleration wali move ki position banao: speed badhao, constant speed, speed kam karo, exactly target par ruko.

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

v² = 2 · a · s se. Asli axis ke liye `MC_MoveAbsolute` use karo; ye exercise dikhata hai ki andar kya hota hai.

</details>

### 100. Poora batch mixer

Sabse bada wala: recipe ke weight se liquid A bharo, phir B; mix karo; khaali karo; jitne batch order hue utni baar. Har step ka timeout ho, stop kabhi bhi chale, aur error ke baad reset chahiye.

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

Ye akele likh liya to tum asli machines ke liye ready ho. Agla step: pause button aur HMI par ek page jodo. Conveyor ka poora project [Chapter 32](32-final-project.md) me hai.

</details>

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/31-practice-exercises/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 30. Top 15 galtiyan jo C programmers karte hain](30-common-mistakes.md) | [Saare chapters](README.md) | [32. Final project: Conveyor Sorting Station →](32-final-project.md)
