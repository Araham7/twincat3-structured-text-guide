# 38. 30 ready HMI projects

**🌐 Language:** [English](../english-docs/38-hmi-projects.md) | **Hinglish** · Part 5: Professional Banna

**Is chapter me:**

- [Easy: pehle pages](#easy-pehle-pages): 1-7
- [Medium: timers aur processes](#medium-timers-aur-processes): 8-16
- [Medium se hard: operation aur data](#medium-se-hard-operation-aur-data): 17-23
- [Hard: control aur poori machine](#hard-control-aur-poori-machine): 24-30
- [Quiz](#quiz)

---

30 taiyaar HMI pages, ek lamp se lekar poori packaging machine tak. Har ek ka apna program hai aur turant chalta hai.

**Kaise use karein:**

1. [Digital book](https://araham7.github.io/twincat3-structured-text-guide/#hi/38-hmi-projects) me **Page kholo** dabao. Page chalne lagega: button dabao, slider hilao.
2. **Roko** dabao aur kisi element par click karo. **Properties** me dikhega ki wo kis variable se juda hai.
3. Kuch badlo: rang, limit, ek naya lamp. **Asli code** dabane se shuru wala page wapas aata hai.
4. Phir **Khud banao** dabao: program diya hua hai, page khaali hai.
5. **TwinCAT me** button program aur page ko bane-banaye PLC project ke roop me download karta hai. Import ka tareeka [chapter 37](37-plc-visualization.md#page-ko-twincat-me-le-jao) me hai.

> **Dhyan do:** machines program ke andar hi nakli chalti hain, taaki kuch hilta hua dikhe. Asli plant me ye values inputs aur drives se aati hain, aur safety ke liye alag safety system chahiye.

> **Kaise check kiya:** har page ko is book ke simulator me script se chala kar results milaye gaye. TwinCAT me compile **nahi** kiya gaya.

## Easy: pehle pages

### 1. Lamp aur rocker switch

![Lamp aur rocker switch](../book/hmi/01.svg)

Switch par click karo, lamp jalega. Doosra lamp hamesha ulta dikhata hai. **Seekhoge:** element ko BOOL se jodna.

<details>
<summary>Program</summary>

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

</details>

### 2. Start aur Stop button, fan ke saath

![Start aur Stop button, fan ke saath](../book/hmi/02.svg)

Start dabao: fan ghoomega aur ghoomta rahega. Stop normally closed hai: dabane par FALSE deta hai. **Seekhoge:** self-holding, `Keys: FALSE when pressed` aur `Interior rotation`.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Fan
VAR
    bStart  : BOOL;
    bStopNC : BOOL := TRUE;    // normally closed
    bFan    : BOOL;
    nAngle  : INT;             // rotation in degrees
END_VAR
// ---------- Implementation ----------
bFan := (bStart OR bFan) AND bStopNC;

IF bFan THEN
    nAngle := (nAngle + 5) MOD 360;
END_IF
```

</details>

### 3. Seedhi ki light

![Seedhi ki light](../book/hmi/03.svg)

Ek switch neeche, ek upar. Dono me se koi bhi light badal deta hai. **Seekhoge:** `XOR` aur lines se drawing.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Stairs
VAR
    bSwitchDown : BOOL;
    bSwitchUp   : BOOL;
    bLight      : BOOL;
END_VAR
// ---------- Implementation ----------
bLight := bSwitchDown XOR bSwitchUp;
```

</details>

### 4. Light dimmer

![Light dimmer](../book/hmi/04.svg)

Switch ON karo aur slider khiskao. Utne zyada lamp jalenge, aur bar power dikhayega. **Seekhoge:** slider, bar display aur lamps ka array.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Dimmer
VAR
    bOn     : BOOL;
    nBright : INT := 60;                // 0 to 100 %
    fPower  : LREAL;                    // W
    aLamp   : ARRAY[1..5] OF BOOL;
    i       : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO 5 DO
    aLamp[i] := bOn AND nBright > (i - 1) * 20;
END_FOR
fPower := SEL(bOn, 0.0, INT_TO_LREAL(nBright) * 0.6);
```

</details>

### 5. Running light

![Running light](../book/hmi/05.svg)

Aath lamp, teen pattern aur speed ka slider. **Seekhoge:** ek page par array ke kai elements, aur aise button jo active mode dikhate hain.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Running
VAR
    aMode  : ARRAY[1..3] OF BOOL;       // buttons
    nMode  : INT := 1;
    aIsOn  : ARRAY[1..3] OF BOOL;       // color of the buttons
    nSpeed : INT := 6;                  // 1 to 10
    aLamp  : ARRAY[1..8] OF BOOL;
    nWait  : INT;
    nPos   : INT := 1;
    nDir   : INT := 1;
    i      : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO 3 DO
    IF aMode[i] THEN nMode := i; END_IF
    aIsOn[i] := nMode = i;
END_FOR

nWait := nWait + 1;
IF nWait >= 44 - 4 * nSpeed THEN
    nWait := 0;
    nPos := nPos + nDir;
    IF nMode = 2 THEN                   // to and fro
        IF nPos >= 8 THEN nDir := -1; ELSIF nPos <= 1 THEN nDir := 1; END_IF
        nPos := LIMIT(1, nPos, 8);
    ELSE
        nDir := 1;
        IF nPos > 8 THEN nPos := 1; END_IF
    END_IF
END_IF

FOR i := 1 TO 8 DO
    aLamp[i] := (i = nPos) OR (nMode = 3 AND i <= nPos);
END_FOR
```

</details>

### 6. Quiz buzzer

![Quiz buzzer](../book/hmi/06.svg)

Teen players. Jo pehle dabaye, sirf uska lamp jalega. **Right** se point milta hai, **Next** se naya round. **Seekhoge:** baaki buttons ko lock karna.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Quiz
VAR
    aBuzzer : ARRAY[1..3] OF BOOL;
    aLamp   : ARRAY[1..3] OF BOOL;
    aPoints : ARRAY[1..3] OF INT;
    bRight  : BOOL;
    bNext   : BOOL;
    nFirst  : INT;                      // 0 = nobody yet
    bWait   : BOOL;
    i       : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO 3 DO
    IF aBuzzer[i] AND nFirst = 0 THEN
        nFirst := i;
    END_IF
END_FOR

IF bRight AND nFirst > 0 THEN
    aPoints[nFirst] := aPoints[nFirst] + 1;
    nFirst := 0;
ELSIF bNext THEN
    nFirst := 0;
END_IF

FOR i := 1 TO 3 DO
    aLamp[i] := nFirst = i;
END_FOR
bWait := nFirst = 0;
```

</details>

### 7. Stopwatch

![Stopwatch](../book/hmi/07.svg)

Start, stop, lap aur reset. **Seekhoge:** aage zero ke liye `%02d`, aur `R_TRIG` se ek press ko ek hi baar ginna.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Stopwatch
VAR
    bStartStop : BOOL;
    bLap       : BOOL;
    bReset     : BOOL;
    bRunning   : BOOL;
    nMinutes   : INT;
    nSeconds   : INT;
    nHundreds  : INT;
    aLap       : ARRAY[1..3] OF LREAL;  // s
    nTicks     : DINT;                  // 1 tick = 10 ms
    fbStart    : R_TRIG;
    fbLap      : R_TRIG;
END_VAR
// ---------- Implementation ----------
fbStart(CLK := bStartStop);
fbLap(CLK := bLap);

IF fbStart.Q THEN bRunning := NOT bRunning; END_IF
IF bRunning THEN nTicks := nTicks + 1; END_IF

IF fbLap.Q AND bRunning THEN
    aLap[3] := aLap[2];
    aLap[2] := aLap[1];
    aLap[1] := DINT_TO_LREAL(nTicks) / 100.0;
END_IF

IF bReset AND NOT bRunning THEN
    nTicks := 0;
    aLap[1] := 0.0; aLap[2] := 0.0; aLap[3] := 0.0;
END_IF

nMinutes  := DINT_TO_INT(nTicks / 6000);
nSeconds  := DINT_TO_INT((nTicks / 100) MOD 60);
nHundreds := DINT_TO_INT(nTicks MOD 100);
```

</details>

## Medium: timers aur processes

### 8. Traffic light, pedestrians ke saath

![Traffic light, pedestrians ke saath](../book/hmi/08.svg)

Gaadiyon ko green rehta hai jab tak koi button na dabaye. **Seekhoge:** `CASE` aur `TON` se step sequence, aur page par countdown.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Traffic
VAR
    bButton    : BOOL;
    bRequest   : BOOL;
    bCarRed    : BOOL;
    bCarYellow : BOOL;
    bCarGreen  : BOOL;
    bWalkRed   : BOOL;
    bWalkGreen : BOOL;
    nLeft      : INT;                   // seconds left in this step
    nStep      : INT;
    tStep      : TIME;
    fbTimer    : TON;
END_VAR
// ---------- Implementation ----------
IF bButton AND nStep <> 3 THEN bRequest := TRUE; END_IF

CASE nStep OF
    0: tStep := T#3S;                   // cars green
    1: tStep := T#2S;                   // yellow
    2: tStep := T#1S;                   // all red
    3: tStep := T#5S; bRequest := FALSE; // people walk
    4: tStep := T#2S;                   // all red, then red + yellow
END_CASE

fbTimer(IN := TRUE, PT := tStep);
nLeft := TIME_TO_INT((tStep - fbTimer.ET) / 1000);
IF fbTimer.Q AND (nStep <> 0 OR bRequest) THEN
    nStep := (nStep + 1) MOD 5;
    fbTimer(IN := FALSE);
END_IF

bCarGreen  := nStep = 0;
bCarYellow := nStep = 1 OR nStep = 4;
bCarRed    := nStep >= 2;
bWalkGreen := nStep = 3;
bWalkRed   := NOT bWalkGreen;
```

</details>

### 9. Motor forward aur reverse

![Motor forward aur reverse](../book/hmi/09.svg)

Doosri direction tabhi chalegi jab Stop ke baad motor ruk jaye. **Seekhoge:** interlocking, aur negative values wala meter.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Reverse
VAR
    bForward : BOOL;                    // buttons
    bReverse : BOOL;
    bStopNC  : BOOL := TRUE;
    bRunF    : BOOL;                    // contactors
    bRunR    : BOOL;
    bBlocked : BOOL;                    // wait until the motor stands still
    fSpeed   : LREAL;                   // rpm
    nAngle   : INT;
    fTarget  : LREAL;
END_VAR
// ---------- Implementation ----------
bRunF := (bForward OR bRunF) AND bStopNC AND NOT bRunR AND fSpeed > -10.0;
bRunR := (bReverse OR bRunR) AND bStopNC AND NOT bRunF AND fSpeed < 10.0;
bBlocked := NOT bRunF AND NOT bRunR AND ABS(fSpeed) >= 10.0;

fTarget := 0.0;
IF bRunF THEN fTarget := 1500.0; ELSIF bRunR THEN fTarget := -1500.0; END_IF
fSpeed := fSpeed + LIMIT(-6.0, fTarget - fSpeed, 6.0);
nAngle := (nAngle + 360 + LREAL_TO_INT(fSpeed / 150.0)) MOD 360;
```

</details>

### 10. Star-delta starter

![Star-delta starter](../book/hmi/10.svg)

Motor star me start hoti hai, 4 s baad delta me jaati hai, aur dono contactor kabhi saath ON nahi hote. **Seekhoge:** do outputs ke beech safe pause, aur current dikhana.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_StarDelta
VAR
    bStart    : BOOL;
    bStopNC   : BOOL := TRUE;
    bMain     : BOOL;                   // K1
    bDelta    : BOOL;                   // K2
    bStar     : BOOL;                   // K3
    fSpeed    : LREAL;                  // %
    fCurrent  : LREAL;                  // A
    fbStar    : TON;
    fbPause   : TON;
END_VAR
// ---------- Implementation ----------
bMain := (bStart OR bMain) AND bStopNC;

fbStar(IN := bMain, PT := T#4S);
fbPause(IN := fbStar.Q, PT := T#100MS);
bStar  := bMain AND NOT fbStar.Q AND NOT bDelta;
bDelta := fbPause.Q AND NOT bStar;

// Simulated motor
IF bDelta THEN
    fSpeed := fSpeed + (100.0 - fSpeed) * 0.01;
ELSIF bStar THEN
    fSpeed := fSpeed + (85.0 - fSpeed) * 0.007;
ELSE
    fSpeed := fSpeed * 0.995;
END_IF
fCurrent := 0.0;
IF bStar THEN
    fCurrent := 8.0 + (100.0 - fSpeed) * 0.25;
ELSIF bDelta THEN
    fCurrent := 15.0 + (100.0 - fSpeed) * 2.0;
END_IF
```

</details>

### 11. Tank, pump aur valve

![Tank, pump aur valve](../book/hmi/11.svg)

Automatic me pump 20 % se 80 % tak bharta hai. Valve kholo aur dekho. **Seekhoge:** two-point control, manual aur automatic mode, `Color change` wale pipe.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Tank
VAR
    bAuto   : BOOL := TRUE;
    bManual : BOOL;                     // pump on in manual mode
    bValve  : BOOL;
    bPump   : BOOL;
    fLevel  : LREAL := 35.0;            // %
    bLow    : BOOL;
    bHigh   : BOOL;
END_VAR
// ---------- Implementation ----------
IF bAuto THEN
    IF fLevel < 20.0 THEN
        bPump := TRUE;
    ELSIF fLevel > 80.0 THEN
        bPump := FALSE;
    END_IF
ELSE
    bPump := bManual AND fLevel < 95.0; // protection stays active
END_IF

// Simulated tank
fLevel := fLevel + SEL(bPump, 0.0, 0.12) - SEL(bValve, 0.0, 0.07);
fLevel := LIMIT(0.0, fLevel, 100.0);

bLow  := fLevel < 20.0;
bHigh := fLevel > 80.0;
```

</details>

### 12. Do pump, baari baari se

![Do pump, baari baari se](../book/hmi/12.svg)

Har start par pump badalta hai. Paani zyada ho to dono chalte hain, aur ek me fault ho to doosra sambhal leta hai. **Seekhoge:** lead aur standby pump.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_TwoPumps
VAR
    fInflow : LREAL := 45.0;            // %
    bFault1 : BOOL;
    bFault2 : BOOL;
    bPump1  : BOOL;
    bPump2  : BOOL;
    fLevel  : LREAL := 50.0;            // %
    fHours1 : LREAL;                    // running time, s
    fHours2 : LREAL;
    nLead   : INT := 2;
    bNeed   : BOOL;
    bBoth   : BOOL;
    bAlarm  : BOOL;
END_VAR
// ---------- Implementation ----------
IF fLevel >= 60.0 AND NOT bNeed THEN
    bNeed := TRUE;
    nLead := SEL(nLead = 1, 1, 2);      // the other pump leads now
ELSIF fLevel <= 20.0 THEN
    bNeed := FALSE;
END_IF
bBoth := bNeed AND (bBoth OR fLevel >= 85.0);

bPump1 := bNeed AND NOT bFault1 AND (nLead = 1 OR bBoth OR bFault2);
bPump2 := bNeed AND NOT bFault2 AND (nLead = 2 OR bBoth OR bFault1);
bAlarm := fLevel > 90.0 OR (bFault1 AND bFault2);

// Simulated sump
fLevel := fLevel + fInflow * 0.002 - SEL(bPump1, 0.0, 0.14) - SEL(bPump2, 0.0, 0.14);
fLevel := LIMIT(0.0, fLevel, 100.0);
IF bPump1 THEN fHours1 := fHours1 + 0.01; END_IF
IF bPump2 THEN fHours2 := fHours2 + 0.01; END_IF
```

</details>

### 13. Room heating aur trend

![Room heating aur trend](../book/hmi/13.svg)

Temperature set karo aur khidki kholo. Trend dikhata hai ki heater kaise ON/OFF hota hai. **Seekhoge:** hysteresis aur Trend element.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Heating
VAR
    fSet     : LREAL := 21.0;           // degrees C
    bWindow  : BOOL;
    bHeater  : BOOL;
    fTemp    : LREAL := 17.0;
    fOutside : LREAL := 5.0;
END_VAR
// ---------- Implementation ----------
IF fTemp < fSet - 0.5 THEN
    bHeater := TRUE;
ELSIF fTemp > fSet + 0.5 THEN
    bHeater := FALSE;
END_IF

// Simulated room
fTemp := fTemp + SEL(bHeater, 0.0, 0.05)
       - (fTemp - fOutside) * SEL(bWindow, 0.001, 0.0022);
```

</details>

### 14. Parking garage

![Parking garage](../book/hmi/14.svg)

Gaadiyan andar aur bahar jaati hain, barrier khulta hai, aur garage bhar jaye to band rehta hai. **Seekhoge:** edges se ginti, aur **Center** ke around ghoomne wala barrier.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Parking
VAR
    bIn     : BOOL;                     // car at the entrance
    bOut    : BOOL;                     // car at the exit
    nCars   : INT := 7;
    nFree   : INT;
    bFull   : BOOL;
    aPlace  : ARRAY[1..10] OF BOOL;     // TRUE = taken
    nAngle  : INT;                      // barrier, 0 to -80 degrees
    fbIn    : R_TRIG;
    fbOut   : R_TRIG;
    fbOpen  : TOF;
    i       : INT;
END_VAR
// ---------- Implementation ----------
fbIn(CLK := bIn AND NOT bFull);
fbOut(CLK := bOut);
IF fbIn.Q THEN nCars := nCars + 1; END_IF
IF fbOut.Q AND nCars > 0 THEN nCars := nCars - 1; END_IF

fbOpen(IN := fbIn.Q OR fbOut.Q, PT := T#2S);
nAngle := nAngle + LIMIT(-2, SEL(fbOpen.Q, 0, -80) - nAngle, 2);

nFree := 10 - nCars;
bFull := nCars >= 10;
FOR i := 1 TO 10 DO
    aPlace[i] := i <= nCars;
END_FOR
```

</details>

### 15. Sliding gate

![Sliding gate](../book/hmi/15.svg)

Gate kholo. 4 s baad khud band hota hai, par light barrier me kuch ho to kabhi nahi. **Seekhoge:** `Movement: X` aur safe automatic closing.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Gate
VAR
    bOpen    : BOOL;                    // buttons
    bClose   : BOOL;
    bBarrier : BOOL;                    // TRUE = something is in the way
    fPos     : LREAL;                   // 0 = closed, 100 = open
    nX       : INT;                     // movement in pixels
    bMoving  : BOOL;
    sState   : STRING := 'Closed';
    nDir     : INT;
    fbWait   : TON;
END_VAR
// ---------- Implementation ----------
fbWait(IN := fPos >= 100.0 AND NOT bBarrier, PT := T#4S);

IF bOpen OR (nDir < 0 AND bBarrier) THEN
    nDir := 1;
ELSIF (bClose OR fbWait.Q) AND NOT bBarrier THEN
    nDir := -1;
END_IF

fPos := LIMIT(0.0, fPos + INT_TO_LREAL(nDir) * 0.4, 100.0);
IF fPos <= 0.0 THEN
    nDir := MAX(nDir, 0); sState := 'Closed';
ELSIF fPos >= 100.0 THEN
    nDir := MIN(nDir, 0); sState := 'Open';
ELSIF nDir > 0 THEN
    sState := 'Opening';
ELSE
    sState := 'Closing';
END_IF
bMoving := nDir <> 0;
nX := LREAL_TO_INT(fPos * -2.6);
```

</details>

### 16. Conveyor aur counter

![Conveyor aur counter](../book/hmi/16.svg)

Sensor ke saamne se guzarne wala har part gina jata hai. 5 part ke baad belt naye box ka intezaar karti hai. **Seekhoge:** hilta hua element aur batch counter.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Conveyor
VAR
    bRun      : BOOL;                   // switch
    fSpeed    : LREAL := 60.0;          // %
    bBelt     : BOOL;
    bSensor   : BOOL;
    nInBox    : INT;
    nBoxes    : INT;
    bChange   : BOOL;                   // the box is being changed
    nX        : INT;                    // position of the part
    fPos      : LREAL;
    fbCount   : R_TRIG;
    fbChange  : TON;
END_VAR
// ---------- Implementation ----------
bBelt := bRun AND NOT bChange;
IF bBelt THEN
    fPos := fPos + fSpeed * 0.06;
    IF fPos > 460.0 THEN fPos := 0.0; END_IF
END_IF
nX := LREAL_TO_INT(fPos);

bSensor := fPos > 340.0 AND fPos < 390.0;
fbCount(CLK := bSensor);
IF fbCount.Q THEN nInBox := nInBox + 1; END_IF

IF nInBox >= 5 AND fPos < 100.0 THEN bChange := TRUE; END_IF
fbChange(IN := bChange, PT := T#2S);
IF fbChange.Q THEN
    bChange := FALSE;
    nInBox := 0;
    nBoxes := nBoxes + 1;
END_IF
```

</details>

## Medium se hard: operation aur data

### 17. Alarm panel

![Alarm panel](../book/hmi/17.svg)

Fault ON karo: lamp blink karega aur horn bajega. **Acknowledge** ke baad lamp tab tak jalta hai jab tak fault hai. Pehla fault yaad rehta hai. **Seekhoge:** asli alarm system kaise chalta hai.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Alarm
VAR
    aFault : ARRAY[1..4] OF BOOL;       // from the machine
    aOld   : ARRAY[1..4] OF BOOL;
    aNew   : ARRAY[1..4] OF BOOL;       // not acknowledged yet
    aLamp  : ARRAY[1..4] OF BOOL;
    aText  : ARRAY[0..4] OF STRING := ['No fault', 'Overload', 'Door open', 'Air pressure', 'Temperature'];
    bAck   : BOOL;
    bHorn  : BOOL;
    nFirst : INT;
    sFirst : STRING;
    nBlink : INT;
    bAny   : BOOL;
    i      : INT;
END_VAR
// ---------- Implementation ----------
nBlink := (nBlink + 1) MOD 50;
bAny := FALSE;

FOR i := 1 TO 4 DO
    IF aFault[i] AND NOT aOld[i] THEN
        aNew[i] := TRUE;
        bHorn := TRUE;
        IF nFirst = 0 THEN nFirst := i; END_IF
    END_IF
    aOld[i] := aFault[i];
    IF bAck THEN aNew[i] := FALSE; END_IF

    aLamp[i] := (aNew[i] AND nBlink < 25) OR (aFault[i] AND NOT aNew[i]);
    bAny := bAny OR aFault[i] OR aNew[i];
END_FOR

IF bAck THEN bHorn := FALSE; END_IF
IF NOT bAny THEN nFirst := 0; END_IF
sFirst := aText[nFirst];
```

</details>

### 18. PIN wala door lock

![PIN wala door lock](../book/hmi/18.svg)

Code **2468** hai. Teen baar galat ho to keypad 10 s lock. **Seekhoge:** ek array par das button, `Input disabled`, aur type kiya hua chhupana.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Lock
VAR
    aKey     : ARRAY[0..9] OF BOOL;
    aOld     : ARRAY[0..9] OF BOOL;
    bClear   : BOOL;
    sShow    : STRING;                  // one star for each digit
    bOpen    : BOOL;
    bLocked  : BOOL;
    nTries   : INT := 3;
    nInput   : INT;
    nDigits  : INT;
    fbOpen   : TOF;
    fbLocked : TON;
    i        : INT;
END_VAR
VAR CONSTANT
    cPin     : INT := 2468;
END_VAR
// ---------- Implementation ----------
FOR i := 0 TO 9 DO
    IF aKey[i] AND NOT aOld[i] AND NOT bLocked AND nDigits < 4 THEN
        nInput := nInput * 10 + i;
        nDigits := nDigits + 1;
    END_IF
    aOld[i] := aKey[i];
END_FOR

fbOpen(IN := FALSE, PT := T#5S);
IF nDigits = 4 THEN
    IF nInput = cPin THEN
        fbOpen(IN := TRUE);
        nTries := 3;
    ELSE
        nTries := nTries - 1;
    END_IF
END_IF
IF nDigits = 4 OR bClear THEN
    nInput := 0;
    nDigits := 0;
END_IF
bOpen := fbOpen.Q;

fbLocked(IN := nTries <= 0, PT := T#10S);
IF fbLocked.Q THEN nTries := 3; END_IF
bLocked := nTries <= 0;
sShow := LEFT('****', nDigits);
```

</details>

### 19. Chaar floor ki lift

![Chaar floor ki lift](../book/hmi/19.svg)

Kai floor se lift bulao. Wo sabse paas wale call par jaati hai, darwaza kholti hai, phir aage badhti hai. **Seekhoge:** `Movement: Y`, aur requests ko array me rakhna.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Lift
VAR
    aButton : ARRAY[0..3] OF BOOL;
    aCall   : ARRAY[0..3] OF BOOL;      // stored requests
    bDoor   : BOOL;                     // TRUE = open
    bMoving : BOOL;
    nFloor  : INT;
    nY      : INT;                      // movement in pixels, up = negative
    fPos    : LREAL;                    // 0.0 to 3.0 floors
    nTarget : INT := -1;
    nStep   : INT;
    fbDoor  : TON;
    i       : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 0 TO 3 DO
    IF aButton[i] THEN aCall[i] := TRUE; END_IF
END_FOR

CASE nStep OF
    0:  // look for the nearest call
        nTarget := -1;
        FOR i := 0 TO 3 DO
            IF aCall[i] AND (nTarget < 0 OR ABS(i - nFloor) < ABS(nTarget - nFloor)) THEN
                nTarget := i;
            END_IF
        END_FOR
        IF nTarget >= 0 THEN nStep := 1; END_IF

    1:  // drive
        fPos := fPos + LIMIT(-0.01, INT_TO_LREAL(nTarget) - fPos, 0.01);
        IF ABS(fPos - INT_TO_LREAL(nTarget)) < 0.001 THEN nStep := 2; END_IF

    2:  // door open
        aCall[nTarget] := FALSE;
        IF fbDoor.Q THEN nStep := 0; END_IF
END_CASE

fbDoor(IN := nStep = 2, PT := T#2S);
bDoor   := nStep = 2;
bMoving := nStep = 1;
nFloor  := LREAL_TO_INT(fPos);
nY      := LREAL_TO_INT(fPos * -82.0);
```

</details>

### 20. Washing machine

![Washing machine](../book/hmi/20.svg)

Temperature chuno, door band karo, Start dabao. Andar paani ho to door lock rehta hai. **Seekhoge:** steps wala program, aur direction badalne wala drum.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Washer
VAR
    bStart   : BOOL;
    bDoor    : BOOL;                    // TRUE = closed
    bLocked  : BOOL;
    fSet     : LREAL := 40.0;           // degrees C
    fWater   : LREAL;                   // %
    fTemp    : LREAL := 18.0;
    nAngle   : INT;
    nStep    : INT;
    sStep    : STRING := 'Ready';
    fDone    : LREAL;                   // progress in %
    nTime    : INT;                     // cycles in this step
END_VAR
// ---------- Implementation ----------
nTime := nTime + 1;
CASE nStep OF
    0:  IF bStart AND bDoor THEN nStep := 1; fDone := 0.0; END_IF
    1:  sStep := 'Fill with water';
        fWater := fWater + 0.3;
        IF fWater >= 60.0 THEN nStep := 2; nTime := 0; END_IF
    2:  sStep := 'Heat and wash';
        fTemp := fTemp + SEL(fTemp < fSet, 0.0, 0.08);
        nAngle := nAngle + SEL((nTime MOD 300) < 150, -3, 3);
        IF fTemp >= fSet AND nTime > 600 THEN nStep := 3; END_IF
    3:  sStep := 'Pump out';
        fWater := MAX(fWater - 0.4, 0.0);
        IF fWater <= 0.0 THEN nStep := 4; nTime := 0; END_IF
    4:  sStep := 'Spin';
        nAngle := nAngle + MIN(nTime / 20, 23);
        fTemp := fTemp + (18.0 - fTemp) * 0.005;
        IF nTime > 500 THEN nStep := 0; sStep := 'Finished'; END_IF
END_CASE
nAngle := (nAngle + 360) MOD 360;
bLocked := nStep > 0;

IF bLocked THEN fDone := MIN(fDone + 0.04, INT_TO_LREAL(nStep) * 25.0); END_IF
IF nStep = 0 AND sStep = 'Finished' THEN fDone := 100.0; END_IF
```

</details>

### 21. Recipe wala mixer

![Recipe wala mixer](../book/hmi/21.svg)

Recipe chuno aur Start dabao. Mixer dono liquid naap kar daalta hai, milata hai aur khaali karta hai. **Seekhoge:** recipe ko array of structures me rakhna.

<details>
<summary>Program</summary>

```iecst
TYPE ST_Recipe :
STRUCT
    sName  : STRING;
    fWater : LREAL;                     // kg
    fSyrup : LREAL;                     // kg
    nStir  : INT;                       // s
END_STRUCT
END_TYPE

PROGRAM P_Mixer
VAR
    aSelect  : ARRAY[1..3] OF BOOL;     // buttons
    aActive  : ARRAY[1..3] OF BOOL;
    bStart   : BOOL;
    aRecipe  : ARRAY[1..3] OF ST_Recipe := [
        (sName := 'Lemonade', fWater := 60.0, fSyrup := 15.0, nStir := 3),
        (sName := 'Cola',     fWater := 50.0, fSyrup := 30.0, nStir := 5),
        (sName := 'Ice tea',  fWater := 70.0, fSyrup := 8.0,  nStir := 2)];
    stNow    : ST_Recipe;
    nRecipe  : INT := 1;
    nStep    : INT;
    fWeight  : LREAL;                   // kg
    bWater   : BOOL;
    bSyrup   : BOOL;
    bStir    : BOOL;
    bEmpty   : BOOL;
    bBusy    : BOOL;
    nBatches : INT;
    nAngle   : INT;
    fbStir   : TON;
    i        : INT;
END_VAR
// ---------- Implementation ----------
FOR i := 1 TO 3 DO
    IF aSelect[i] AND nStep = 0 THEN nRecipe := i; END_IF
    aActive[i] := nRecipe = i;
END_FOR

CASE nStep OF
    0:  stNow := aRecipe[nRecipe];
        IF bStart THEN nStep := 1; END_IF
    1:  IF fWeight >= stNow.fWater THEN nStep := 2; END_IF
    2:  IF fWeight >= stNow.fWater + stNow.fSyrup THEN nStep := 3; END_IF
    3:  IF fbStir.Q THEN nStep := 4; END_IF
    4:  IF fWeight <= 0.0 THEN
            nStep := 0;
            nBatches := nBatches + 1;
        END_IF
END_CASE

fbStir(IN := nStep = 3, PT := INT_TO_TIME(stNow.nStir * 1000));
bWater := nStep = 1;
bSyrup := nStep = 2;
bStir  := nStep = 3;
bEmpty := nStep = 4;
bBusy  := nStep > 0;

// Simulated vessel
IF bWater THEN fWeight := fWeight + 0.25; END_IF
IF bSyrup THEN fWeight := fWeight + 0.10; END_IF
IF bEmpty THEN fWeight := MAX(fWeight - 0.35, 0.0); END_IF
IF bStir THEN nAngle := (nAngle + 8) MOD 360; END_IF
```

</details>

### 22. Greenhouse

![Greenhouse](../book/hmi/22.svg)

Dhoop ka slider hilao. Temperature ke saath chhat ki khidki khulti hai, mitti sookhe to paani milta hai, andhere me lamp jalte hain. **Seekhoge:** ek page par kai chhote control.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Greenhouse
VAR
    fSun     : LREAL := 60.0;           // %
    fMaxTemp : LREAL := 24.0;           // degrees C
    fTemp    : LREAL := 20.0;
    fSoil    : LREAL := 45.0;           // moisture in %
    fWindow  : LREAL;                   // 0 to 100 % open
    nAngle   : INT;                     // window in degrees
    bWater   : BOOL;
    bLamps   : BOOL;
    bTooHot  : BOOL;
END_VAR
// ---------- Implementation ----------
// Window: 25 % for each degree above the limit
fWindow := fWindow + (LIMIT(0.0, (fTemp - fMaxTemp) * 25.0, 100.0) - fWindow) * 0.02;
nAngle  := LREAL_TO_INT(fWindow * -0.4);

IF fSoil < 30.0 THEN bWater := TRUE; ELSIF fSoil > 60.0 THEN bWater := FALSE; END_IF
IF fSun < 20.0 THEN bLamps := TRUE; ELSIF fSun > 30.0 THEN bLamps := FALSE; END_IF
bTooHot := fTemp > fMaxTemp + 5.0;

// Simulated greenhouse
fTemp := fTemp + (14.0 + fSun * 0.22 - fWindow * 0.08 - fTemp) * 0.005;
fSoil := LIMIT(0.0, fSoil + SEL(bWater, 0.0, 0.08) - 0.008 - fSun * 0.0002, 100.0);
```

</details>

### 23. Energy monitor

![Energy monitor](../book/hmi/23.svg)

Loads ON karo. Limit ke upar page warning deta hai, aur 3 s baad program charger band kar deta hai. **Seekhoge:** teen phase ki values, aur load shedding.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Energy
VAR
    bHeater  : BOOL := TRUE;            // switches
    bMotor   : BOOL;
    bCharger : BOOL;
    fLimit   : LREAL := 9.0;            // kW
    fL1      : LREAL;                   // A
    fL2      : LREAL;
    fL3      : LREAL;
    fPower   : LREAL;                   // kW
    fEnergy  : LREAL;                   // kWh, 1 s = 1 min
    fCost    : LREAL;                   // Rs
    bOver    : BOOL;
    bShed    : BOOL;                    // the charger was switched off
    fbOver   : TON;
END_VAR
VAR CONSTANT
    cPrice   : LREAL := 8.0;            // Rs per kWh
END_VAR
// ---------- Implementation ----------
fL1 := fL1 + (1.0 + SEL(bHeater, 0.0, 12.0) + SEL(bMotor, 0.0, 6.0) - fL1) * 0.05;
fL2 := fL2 + (2.0 + SEL(bMotor, 0.0, 6.0) - fL2) * 0.05;
fL3 := fL3 + (0.5 + SEL(bMotor, 0.0, 6.0) + SEL(bCharger, 0.0, 14.0) - fL3) * 0.05;

fPower  := (fL1 + fL2 + fL3) * 230.0 / 1000.0;
fEnergy := fEnergy + fPower * 0.01 / 60.0;
fCost   := fEnergy * cPrice;

bOver := fPower > fLimit;
fbOver(IN := bOver, PT := T#3S);
IF fbOver.Q AND bCharger THEN
    bCharger := FALSE;
    bShed := TRUE;
ELSIF bCharger THEN
    bShed := FALSE;
END_IF
```

</details>

## Hard: control aur poori machine

### 24. PI controller aur trend

![PI controller aur trend](../book/hmi/24.svg)

Setpoint, Kp aur Ti badlo, phir load ON karo. Kp = 8 aur Ti = 0.3 rakh kar dekho, value jhoolegi. **Seekhoge:** screen par controller tune karna.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Control
VAR
    fSet    : LREAL := 50.0;            // %
    fKp     : LREAL := 2.0;
    fTi     : LREAL := 2.0;             // s
    bLoad   : BOOL;                     // disturbance
    fActual : LREAL;                    // %
    fOut    : LREAL;                    // %
    fError  : LREAL;
    fI      : LREAL;
    fValve  : LREAL;
END_VAR
// ---------- Implementation ----------
fError := fSet - fActual;
fI     := fI + fKp * fError * 0.01 / MAX(fTi, 0.1);
fI     := LIMIT(0.0, fI, 100.0);        // no windup
fOut   := LIMIT(0.0, fKp * fError + fI, 100.0);

// Simulated process: a slow valve and a slow pipe
fValve  := fValve + (fOut - fValve) * 0.03;
fActual := fActual + (fValve * 1.3 - SEL(bLoad, 0.0, 25.0) - fActual) * 0.01;
fActual := MAX(fActual, 0.0);
```

</details>

### 25. Bottle filling

![Bottle filling](../book/hmi/25.svg)

Bottle nozzle ke neeche aati hai, bharti hai aur aage jaati hai. Amount chalte hue badlo. **Seekhoge:** position aur filling amount wala machine cycle.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Filling
VAR
    bRun    : BOOL;                     // switch
    fAmount : LREAL := 500.0;           // ml
    fFill   : LREAL;                    // ml in this bottle
    bValve  : BOOL;
    bBelt   : BOOL;
    bFull   : BOOL;
    nBottles : INT;
    nX      : INT;                      // position of the bottle
    fPos    : LREAL;
    nStep   : INT;
    fbDrip  : TON;
END_VAR
// ---------- Implementation ----------
bBelt  := FALSE;
bValve := FALSE;

CASE nStep OF
    0:  // new bottle to the nozzle
        bBelt := bRun;
        IF fPos >= 200.0 THEN nStep := 1; END_IF
    1:  // fill
        bValve := bRun;
        IF bValve THEN fFill := fFill + 2.5; END_IF
        IF fFill >= fAmount THEN bFull := TRUE; nStep := 2; END_IF
    2:  // let it drip
        IF fbDrip.Q THEN nStep := 3; END_IF
    3:  // away
        bBelt := bRun;
        IF fPos >= 430.0 THEN
            nBottles := nBottles + 1;
            fPos := 0.0; fFill := 0.0; bFull := FALSE;
            nStep := 0;
        END_IF
END_CASE

fbDrip(IN := nStep = 2, PT := T#500MS);
IF bBelt THEN fPos := fPos + 2.0; END_IF
nX := LREAL_TO_INT(fPos);
```

</details>

### 26. Servo axis

![Servo axis](../book/hmi/26.svg)

Enable karo, Home dabao, phir jog karo ya position par bhejo. Homing ke bina positioning nahi hoti. **Seekhoge:** asli axis ka page. Yahan motion nakli hai; TwinCAT me `MC_` blocks use hote hain.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Axis
VAR
    bEnable  : BOOL;                    // switch
    bHome    : BOOL;                    // buttons
    bJogP    : BOOL;
    bJogN    : BOOL;
    bMove    : BOOL;
    fTarget  : LREAL := 80.0;           // mm, 0 to 100
    fSpeed   : LREAL := 40.0;           // mm/s
    fPos     : LREAL := 30.0;           // mm
    fVel     : LREAL;                   // mm/s
    bHomed   : BOOL;
    bBusy    : BOOL;
    nX       : INT;                     // carriage in pixels
    sState   : STRING;
    nStep    : INT;                     // 0 idle, 1 homing, 2 moving
    fWish    : LREAL;
    fDist    : LREAL;
END_VAR
VAR CONSTANT
    cAcc     : LREAL := 100.0;          // mm/s2
END_VAR
// ---------- Implementation ----------
IF NOT bEnable THEN
    nStep := 0;
ELSIF nStep = 0 THEN
    IF bHome THEN
        nStep := 1; bHomed := FALSE;
    ELSIF bMove AND bHomed THEN
        nStep := 2;
    END_IF
END_IF

fWish := 0.0;
CASE nStep OF
    0:  IF bEnable AND bJogP AND fPos < 95.0 THEN fWish := 20.0; END_IF
        IF bEnable AND bJogN AND fPos > 5.0 THEN fWish := -20.0; END_IF
    1:  fDist := 0.0 - fPos;
    2:  fDist := fTarget - fPos;
END_CASE
IF nStep > 0 THEN   // brake in time: v = SQRT(2 * a * s)
    fWish := MIN(SQRT(2.0 * cAcc * 0.8 * ABS(fDist)), SEL(nStep = 1, fSpeed, 25.0));
    IF fDist < 0.0 THEN fWish := -fWish; END_IF
    IF ABS(fDist) < 0.05 THEN
        fPos := fPos + fDist; fVel := 0.0; fWish := 0.0;
        bHomed := TRUE;
        nStep := 0;
    END_IF
END_IF

fVel := fVel + LIMIT(-cAcc * 0.01, fWish - fVel, cAcc * 0.01);
fPos := LIMIT(0.0, fPos + fVel * 0.01, 100.0);
nX   := LREAL_TO_INT(fPos * 4.6);
bBusy := nStep > 0 OR ABS(fVel) > 0.1;

IF NOT bEnable THEN sState := 'Switched off';
ELSIF nStep = 1 THEN sState := 'Homing';
ELSIF nStep = 2 THEN sState := 'Moving';
ELSIF bBusy THEN sState := 'Jogging';
ELSIF NOT bHomed THEN sState := 'Ready, not homed';
ELSE sState := 'Ready';
END_IF
```

</details>

### 27. Drilling station

![Drilling station](../book/hmi/27.svg)

Start dabao: clamp, drill neeche, ruko, upar, clamp kholo. **Seekhoge:** page par hilta cylinder aur ghoomta spindle, aur cycle time.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Drill
VAR
    bStart   : BOOL;
    fDepth   : LREAL := 60.0;           // mm, 20 to 80
    bClamp   : BOOL;
    bSpindle : BOOL;
    bReady   : BOOL;
    nY       : INT;                     // spindle
    nClamp   : INT;                     // clamp
    nAngle   : INT;
    nParts   : INT;
    fCycle   : LREAL;                   // time of the last cycle, s
    fZ       : LREAL;
    fTime    : LREAL;
    nStep    : INT;
    fbWait   : TON;
END_VAR
// ---------- Implementation ----------
fTime := fTime + 0.01;
CASE nStep OF
    0:  IF bStart THEN nStep := 1; fTime := 0.0; END_IF
    1:  bClamp := TRUE;
        IF nClamp >= 30 THEN nStep := 2; END_IF
    2:  bSpindle := TRUE;               // fast to the part, then slowly
        fZ := fZ + SEL(fZ > 18.0, 0.6, 0.25);
        IF fZ >= fDepth THEN nStep := 3; END_IF
    3:  IF fbWait.Q THEN nStep := 4; END_IF
    4:  fZ := MAX(fZ - 0.8, 0.0);
        IF fZ <= 0.0 THEN bSpindle := FALSE; bClamp := FALSE; nStep := 5; END_IF
    5:  IF nClamp <= 0 THEN
            nParts := nParts + 1;
            fCycle := fTime;
            nStep := 0;
        END_IF
END_CASE

fbWait(IN := nStep = 3, PT := T#300MS);
nClamp := LIMIT(0, nClamp + SEL(bClamp, -1, 1), 30);
nY     := LREAL_TO_INT(fZ);
IF bSpindle THEN nAngle := (nAngle + 25) MOD 360; END_IF
bReady := nStep = 0;
```

</details>

### 28. Pick and place

![Pick and place](../book/hmi/28.svg)

Gripper part ko left se uthakar right me rakhta hai, phir ulta. **Seekhoge:** do direction ka movement, aur gripper ke saath chalne wala part.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Gripper
VAR
    bRun    : BOOL;                     // switch
    bStepOn : BOOL;                     // button: one step in manual mode
    bGrip   : BOOL;
    nX      : INT;                      // gripper
    nY      : INT;
    nPartX  : INT;                      // part
    nPartY  : INT;
    nMoves  : INT;
    nStep   : INT;
    sStep   : STRING;
    bLeft   : BOOL := TRUE;             // where the part is
    nTo     : INT;
    fbStep  : R_TRIG;
    fbWait  : TON;
END_VAR
// ---------- Implementation ----------
fbStep(CLK := bStepOn);
fbWait(IN := NOT fbWait.Q, PT := T#300MS);  // short pause for the gripper

CASE nStep OF
    0:  sStep := 'Wait';
        IF bRun OR fbStep.Q THEN nStep := 1; END_IF
    1:  sStep := 'To the part';
        nTo := SEL(bLeft, 340, 0);
        nX := nX + LIMIT(-3, nTo - nX, 3);
        IF nX = nTo THEN nStep := 2; END_IF
    2:  sStep := 'Down';
        nY := nY + 1;
        IF nY >= 100 THEN nStep := 3; END_IF
    3:  sStep := 'Close the gripper';
        bGrip := TRUE;
        IF fbWait.Q THEN nStep := 4; END_IF
    4:  sStep := 'Up';
        nY := nY - 1;
        IF nY <= 0 THEN nStep := 5; END_IF
    5:  sStep := 'To the other side';
        nTo := SEL(bLeft, 0, 340);
        nX := nX + LIMIT(-3, nTo - nX, 3);
        IF nX = nTo THEN nStep := 6; END_IF
    6:  sStep := 'Down';
        nY := nY + 1;
        IF nY >= 100 THEN nStep := 7; END_IF
    7:  sStep := 'Open the gripper';
        bGrip := FALSE;
        IF fbWait.Q THEN nStep := 8; END_IF
    8:  sStep := 'Up';
        nY := nY - 1;
        IF nY <= 0 THEN
            bLeft := NOT bLeft;
            nMoves := nMoves + 1;
            nStep := 0;
        END_IF
END_CASE

IF bGrip THEN                           // the part hangs on the gripper
    nPartX := nX;
    nPartY := nY - 100;
END_IF
```

</details>

### 29. Production dashboard (OEE)

![Production dashboard (OEE)](../book/hmi/29.svg)

Machine roko, dheemi karo ya scrap badhao: OEE girta hai. **OEE = availability x performance x quality.** **Seekhoge:** simple counters se key figures nikalna.

<details>
<summary>Program</summary>

```iecst
PROGRAM P_Oee
VAR
    bStopped : BOOL;                    // switch: machine stands still
    fSpeed   : LREAL := 90.0;           // % of the rated speed
    nScrap   : INT := 5;                // % bad parts
    nGood    : INT;
    nBad     : INT;
    fAvail   : LREAL := 100.0;          // %
    fPerf    : LREAL := 100.0;
    fQual    : LREAL := 100.0;
    fOee     : LREAL := 100.0;
    bReset   : BOOL;
    fRun     : LREAL;                   // s
    fStop    : LREAL;                   // s
    fPart    : LREAL;
    nRandom  : UDINT := 7;
END_VAR
VAR CONSTANT
    cIdeal   : LREAL := 0.25;           // s for one part at 100 %
END_VAR
// ---------- Implementation ----------
IF bStopped THEN
    fStop := fStop + 0.01;
ELSE
    fRun  := fRun + 0.01;
    fPart := fPart + 0.01 / cIdeal * fSpeed / 100.0;
END_IF

IF fPart >= 1.0 THEN                    // one part is finished
    fPart := fPart - 1.0;
    nRandom := (nRandom * 1103 + 12345) MOD 65536;
    IF UDINT_TO_INT(nRandom / 16 MOD 100) < nScrap THEN
        nBad := nBad + 1;
    ELSE
        nGood := nGood + 1;
    END_IF
END_IF

IF fRun > 0.5 AND nGood + nBad > 0 THEN
    fAvail := fRun / (fRun + fStop) * 100.0;
    fPerf  := MIN(INT_TO_LREAL(nGood + nBad) * cIdeal / fRun * 100.0, 100.0);
    fQual  := INT_TO_LREAL(nGood) / INT_TO_LREAL(nGood + nBad) * 100.0;
    fOee   := fAvail * fPerf * fQual / 10000.0;
END_IF
IF bReset THEN
    nGood := 0; nBad := 0; fRun := 0.0; fStop := 0.0; fPart := 0.0;
END_IF
```

</details>

### 30. Poori packaging machine

![Poori packaging machine](../book/hmi/30.svg)

Start, stop, automatic aur jog, emergency stop, door, alarm text, stack light aur counter. Chalte hue door kholo, band karo, Reset dabao, phir Start. **Seekhoge:** sab kuch ek saath, asli operator panel ki tarah.

<details>
<summary>Program</summary>

```iecst
TYPE E_State : (Stopped, Starting, Running, Finished, Fault); END_TYPE

PROGRAM P_Machine
VAR
    // From the panel
    bAuto    : BOOL := TRUE;
    bStart   : BOOL;
    bStopNC  : BOOL := TRUE;
    bReset   : BOOL;
    bJog     : BOOL;
    bEStopOk : BOOL := TRUE;            // FALSE = emergency stop pressed
    bDoorOk  : BOOL := TRUE;            // FALSE = door open
    nTarget  : INT := 20;
    fSpeed   : LREAL := 70.0;           // %
    // To the panel
    bRed     : BOOL;
    bYellow  : BOOL;
    bGreen   : BOOL;
    bBelt    : BOOL;
    bPress   : BOOL;
    nCount   : INT;
    fPercent : LREAL;
    nX       : INT;                     // box
    nY       : INT;                     // press
    sState   : STRING;
    sAlarm   : STRING;
    // Own variables
    eState   : E_State;
    fPos     : LREAL;
    bDone    : BOOL;                    // this box is closed
    fbStart  : TON;
END_VAR
// ---------- Implementation ----------
IF NOT bEStopOk THEN
    eState := E_State.Fault; sAlarm := 'Emergency stop pressed';
ELSIF NOT bDoorOk AND (bBelt OR bPress) THEN
    eState := E_State.Fault; sAlarm := 'Door opened while running';
END_IF

fbStart(IN := eState = E_State.Starting, PT := T#1S500MS);
CASE eState OF
    E_State.Stopped:
        sState := 'Stopped'; sAlarm := '';
        IF NOT bDoorOk THEN
            sAlarm := 'Close the door';
        ELSIF bAuto AND bStart THEN
            eState := E_State.Starting;
        END_IF
    E_State.Starting:
        sState := 'Warning: starts now';
        IF fbStart.Q THEN eState := E_State.Running; END_IF
        IF NOT bDoorOk THEN eState := E_State.Stopped; END_IF
    E_State.Running:
        sState := 'Automatic';
        IF nCount >= nTarget THEN eState := E_State.Finished; END_IF
        IF NOT bAuto THEN eState := E_State.Stopped; END_IF
    E_State.Finished:
        sState := 'Order finished';
        IF bReset THEN nCount := 0; eState := E_State.Stopped; END_IF
    E_State.Fault:
        sState := 'Fault';
        IF bReset AND bEStopOk AND bDoorOk THEN eState := E_State.Stopped; END_IF
END_CASE
IF NOT bStopNC AND eState <= E_State.Running THEN eState := E_State.Stopped; END_IF

// Belt and press
bPress := eState = E_State.Running AND fPos >= 200.0 AND NOT bDone;
bBelt  := (eState = E_State.Running AND NOT bPress AND nY <= 0)
       OR (eState = E_State.Stopped AND NOT bAuto AND bJog AND bDoorOk);
IF bPress THEN
    nY := nY + 2;
    IF nY >= 50 THEN bDone := TRUE; END_IF
ELSIF nY > 0 AND eState <> E_State.Fault THEN
    nY := nY - 2;
END_IF
IF bBelt THEN fPos := fPos + fSpeed * 0.05; END_IF
IF fPos >= 400.0 THEN
    fPos := 0.0;
    IF bDone THEN nCount := nCount + 1; END_IF
    bDone := FALSE;
END_IF
nX := LREAL_TO_INT(fPos);

bRed    := eState = E_State.Fault;
bYellow := eState = E_State.Starting OR eState = E_State.Finished;
bGreen  := eState = E_State.Running;
fPercent := INT_TO_LREAL(nCount) * 100.0 / INT_TO_LREAL(MAX(nTarget, 1));
```

</details>

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/38-hmi-projects/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 37. PLC Visualization (HMI)](37-plc-visualization.md) | [Saare chapters](README.md) | [39. Absolute encoder: Baumer EAL580-SC (EtherCAT) →](39-encoder-baumer-eal580.md)
