# 42. SEW MOVIDRIVE modular: 1 se 4 axis wale robot ke drives

**🌐 Language:** [English](../english-docs/42-sew-movidrive-modular.md) | **Hinglish** · Part 6: Asli Devices

**Is chapter me:**

- [System ko 3D me dekho](#system-ko-3d-me-dekho)
- [Bijli ka raasta](#bijli-ka-raasta)
- [Kaunsa drive kis motor ko chalata hai](#kaunsa-drive-kis-motor-ko-chalata-hai)
- [Cover ke peeche](#cover-ke-peeche)
- [Cabinet ke rules](#cabinet-ke-rules)
- [Order se pehle: E ya S](#order-se-pehle-e-ya-s)
- [ESI file install karo](#esi-file-install-karo)
- [TwinCAT me, step by step](#twincat-me-step-by-step)
- [Degree se increments](#degree-se-increments)
- [Practice: scan se motor ghoomne tak](#practice-scan-se-motor-ghoomne-tak)
- [Ek, do, teen motor](#ek-do-teen-motor)
- [Chaaron joints ko chalao](#chaaron-joints-ko-chalao)
- [Jab na chale](#jab-na-chale)
- [Quiz](#quiz)

---

Chaar joint wale robot me chaar motors hote hain, aur har motor ko apna drive chahiye. **Modular** system me har drive alag se mains par nahi lagta: ek power supply sabko chalati hai. Is chapter me SEW-EURODRIVE ka aisa hi system hai, ek-ek part ke saath, aur ye bhi ki uske axis TwinCAT me kaise aate hain.

![SEW drive system, chaar axis, apna drawing](../book/devices/sew.webp)

## System ko 3D me dekho

Ghumao, zoom karo, 1 se 4 axis chuno, cover hatao aur motors chalao.

[3D model kholo](https://araham7.github.io/twincat3-structured-text-guide/#hi/42-sew-movidrive-modular "3D")

> **Note:** SEW parts ka size un CAD files par naapa gaya hai jo SEW-EURODRIVE download ke liye deta hai. Cables ke raste apne hisab se banaye gaye hain. Controller, safety relay aur emergency stop button aam aakar ke hain. Model dikhata hai ki parts aapas me kaise jude hain; ye **wiring plan nahi hai**.

## Bijli ka raasta

Current in parts se isi order me guzarta hai:

1. **Fuse F1** line ko bachata hai.
2. **Line contactor K1** mains ko on aur off karta hai.
3. **Line choke ND0300-503** mains se aane wale current ko smooth karta hai. Ye optional hai.
4. **Line filter NF0420-513** electrical noise ko mains me jaane se rokta hai. Filter aur power supply ke beech aur kuch nahi lagna chahiye.
5. **Power supply MDP90A-0100** AC voltage se DC voltage banata hai: yahi **DC link** hai.
6. **Axis modules MDA90A** DC link lekar apne motor ke liye current banate hain.
7. **Braking resistor BW047-010-T** motor ke brake lagne par energy ko garmi me badalta hai.

Ek alag **24 V supply** saare modules ke electronics ko chalati hai. Isliye mains off ho tab bhi drives EtherCAT par baat kar sakte hain.

> **Dhyan do:** Braking resistor ki satah 250 °C tak ja sakti hai. Achhi jagah cabinet ki chhat hai, cables aur plastic se door.

## Kaunsa drive kis motor ko chalata hai

3D model wala robot ye hai:

| Joint | Drive | Rated current | Gear motor | Gear ratio |
|---|---|---|---|---|
| 1 | MDA90A-0080 | 8 A | P5CG42 / CM3C71S | 100:1 |
| 2 | MDA90A-0040 | 4 A | P5CG32 / CM3C63S | 100:1 |
| 3 | MDA90A-0020 | 2 A | P5CG22 / CM3C63S | 28:1 |
| 4 | MDA90A-0020 | 2 A | P5CG22 / CM3C63S | 28:1 |

- Drive ke aakhri chaar digit uska current hain: 0080 matlab 8 A.
- Joint 1 poori arm uthata hai, isliye sabse bada motor aur sabse bada drive wahin hai.
- 100:1 ka matlab: joint ek baar ghoomta hai, tab tak motor 100 baar ghoom chuka hota hai. Joint dheere chalta hai par taakatwar hota hai.

## Cover ke peeche

![Drives bina cover ke, apna drawing](../book/devices/sew-open.webp)

Modules aapas me metal ki patti (bars) se jude hote hain. Power ke liye unke beech koi cable nahi lagti.

| Terminal | Kis kaam ka |
|---|---|
| X5 | electronics ke liye 24 V aur GND, patti se agle module tak |
| PE | protective conductor (earth), patti se agle module tak |
| X4 | DC link, +UZ aur -UZ, patti se agle module tak |
| X30 IN, X30 OUT | EtherCAT, module ke upar |
| X2 | motor, neeche |
| X10 | motor ka brake aur temperature, neeche |
| X16 | motor ki data line (MOVILINK DDI), neeche |
| X15 | encoder, bina data line wale motors ke liye |
| X20, X21 | digital inputs aur outputs |
| X31 | SEW ke software ke liye service interface |
| X6 | Safe Torque Off (STO), module ke upar |

EtherCAT ek module ke **X30 OUT** se uske daayein wale module ke **X30 IN** me jaata hai. Cable me ek plug laal aur ek kaala hota hai, par IN me kaun sa lagta hai, is par SEW ke apne documents aapas me nahi milte: rang mat dekho, socket par likha **X30 IN** aur **X30 OUT** dekho. 3D model me OUT laal hai aur IN kaala.

> **Khatra:** Mains off hone ke baad bhi DC link me charge rehta hai, aur isse jaan ja sakti hai. Cover tab tak mat kholo jab tak device par likha waiting time poora na ho aur electrician naap kar na bata de ki voltage nahi hai. 3D model me jab chaaho andar dekh lo.

## Cabinet ke rules

- Power supply sabse baayein. Uske daayein axis modules, **sabse zyada current wala pehle**.
- Modules ek-doosre se sate hue, **beech me gap nahi**.
- Upar aur neeche kam se kam **100 mm khali jagah**, taaki hawa nikal sake.
- Seedhe khade, bina paint wali galvanized metal plate par. Paint earth ka connection rok deta hai.
- Motor cable ka shield drive ke neeche wali shield plate se jodo.

## Order se pehle: E ya S

Type code batata hai ki drive ko kaun control kar sakta hai. Aakhri hisse ka letter dekho, jaise `MDA90A-0080-503-X-S00`:

| Letter | Drive ko kaun control karta hai |
|---|---|
| **E** | CiA 402 wala koi bhi EtherCAT master, jaise **TwinCAT** |
| **S** | SEW ka MOVI-C CONTROLLER |

Is chapter ke liye **E** chahiye. Order se pehle SEW se likhit me confirm karwao: bahar se dono ek jaise dikhte hain.

## ESI file install karo

E variant ki files:

- `SEW_MOVI-C_MOVIDRIVE_CiA402.xml`
- `SEW_SharedModulesDescription_CiA402_Vxxxx.xml` (xxxx version hai)

MDA90A ke saare sizes ke liye ek hi file hai. Ye [SEW-EURODRIVE ki website](https://www.seweurodrive.com) par milti hai. Dono files usi folder me copy karo jo [chapter 41](41-servo-leadshine-el7.md#esi-file-install-karo) me likha hai, phir device descriptions reload karo.

Manuals:

- [MOVIDRIVE modular aur system, CiA 402 ke saath (PDF)](https://media.sew-eurodrive.com/sew_in/media/sew-eurodrive/sew-ind-pdf/manuals-electronics/25931873-movidrive-modular-system-with-cia402-device-profile.pdf)
- [MOVIDRIVE modular, operating instructions (PDF)](https://download.sew-eurodrive.com/download/pdf/33349126.pdf)

## TwinCAT me, step by step

1. **Pehle SEW ka software MOVISUITE:** motor, gear unit aur brake daalo, aur har axis ko manual mode me chala kar dekho. TwinCAT iske baad.
2. TwinCAT ko Config mode me karo, **I/O > Devices** par right-click karke **Scan** chuno.
3. Drives **MOVI-C MOVIDRIVE CiA402** naam se dikhenge. TwinCAT NC axis se link karne ko pooche to haan bolo.
4. Har axis ki scaling set karo, agla section dekho.
5. Cycle time milao. TwinCAT ka NC task aam taur par **2 ms** par chalta hai; drive ka interpolation time `0x60C2.1` bhi wahi hona chahiye.
6. Har joint ko akela, dheere, aur robot ke aas-paas khali jagah ke saath test karo.

Drive CiA 402 follow karta hai, isliye state machine, control word aur status word [chapter 41](41-servo-leadshine-el7.md#state-machine) wale hi hain. Isme ye modes hain:

| Number | Mode |
|---|---|
| 1 | PP, ek position tak jao |
| 3 | PV, ek speed par ghumo |
| 6 | HM, zero point dhoondo |
| 8 | CSP, har cycle me nayi position |
| 9 | CSV, har cycle me nayi speed |
| 10 | CST, har cycle me naya torque |

Chapter 41 wala PT mode isme nahi hai. Robot ke liye CSP use hota hai: raasta NC nikalta hai aur saare joints saath me us par chalte hain.

## Degree se increments

Drive **increments** me ginta hai: **motor** ke ek chakkar me 65 536. Gear unit ka use kuch pata nahi; wo hisab tumhara kaam hai.

```text
increments = degrees / 360 * gear ratio * 65536
```

Ye do number tum khud type karte ho, har axis me: **MOTION > NC-Task 1 SAF > Axes > Axis 1 > Enc > Parameter**. Axis ka unit **Degree** ho. Numerator = 360 / gear ratio, denominator = 65536:

| Joint | Scaling factor numerator | Scaling factor denominator |
|---|---|---|
| 1 aur 2, 100:1 | 360 / 100 = 3.6 | 65536 |
| 3 aur 4, 28:1 | 360 / 28 = 12.857142857 | 65536 |

Ye program chaaron joints ka hisab karta hai. `aTarget` ya `fMotorRpm` badlo aur result dekho:

```iecst
TYPE ST_Joint :
STRUCT
    fRatio     : LREAL;     // joint ke ek chakkar me motor ke chakkar
    fTarget    : LREAL;     // degree
    nTarget    : DINT;      // increments, drive ke liye
    fSpeed     : LREAL;     // fMotorRpm par degree per second
    fTime      : LREAL;     // target tak seconds, bina ramp ke
END_STRUCT
END_TYPE
```

```iecst
FUNCTION F_DegToInc : DINT
VAR_INPUT
    fDeg   : LREAL;
    fRatio : LREAL;
END_VAR
VAR CONSTANT
    cIncPerTurn : LREAL := 65536.0;
END_VAR
// ---------- Implementation ----------
F_DegToInc := LREAL_TO_DINT(fDeg / 360.0 * fRatio * cIncPerTurn);
```

```iecst
PROGRAM P_FourJoints
VAR
    aRatio    : ARRAY[1..4] OF LREAL := [100.0, 100.0, 28.0, 28.0];
    aTarget   : ARRAY[1..4] OF LREAL := [90.0, -45.0, 30.0, 180.0];
    aJoint    : ARRAY[1..4] OF ST_Joint;
    fMotorRpm : LREAL := 1500.0;
    fLongest  : LREAL;      // sabse dheema joint tay karta hai
    i         : INT;
END_VAR
// ---------- Implementation ----------
fLongest := 0.0;
FOR i := 1 TO 4 DO
    aJoint[i].fRatio  := aRatio[i];
    aJoint[i].fTarget := aTarget[i];
    aJoint[i].nTarget := F_DegToInc(fDeg := aTarget[i], fRatio := aRatio[i]);
    aJoint[i].fSpeed  := fMotorRpm / 60.0 * 360.0 / aRatio[i];
    IF aJoint[i].fSpeed > 0.0 THEN
        aJoint[i].fTime := ABS(aTarget[i]) / aJoint[i].fSpeed;
    END_IF
    fLongest := MAX(fLongest, aJoint[i].fTime);
END_FOR
```

Joint 1 ko 90 degree ke liye 1 638 400 increments chahiye. 1500 rpm par wo 90 degree per second ghoomta hai, joint 3 aur 4 lagbhag 321 degree per second.

> **Dhyan do:** `DINT` 2 147 483 647 par khatam hota hai. 100:1 ke saath ye joint ke lagbhag 327 chakkar hain. Robot ka joint wahan kabhi nahi pahunchta, par hamesha ek hi taraf ghoomne wali turntable pahunch jaati hai.

## Practice: scan se motor ghoomne tak

Ab khud karo, bina hardware ke. Practice me TwinCAT 3 jaisa ek khali project khulta hai, aur tum use motor ghoomne tak le jaate ho: Config mode, **Scan**, NC axis, scaling, link, Activate Configuration, Login, Start.

[Practice kholo](https://araham7.github.io/twincat3-structured-text-guide/#hi/42-sew-movidrive-modular "Scan")

| Step | TwinCAT me kahan |
|---|---|
| Drives dhoondo | I/O > Devices > Scan, ya haath se Add New Item |
| Har drive ka NC axis | sawal "Append linked axis to", ya MOTION > Add New Item |
| Unit | Axis > Settings > Unit |
| Scaling | Axis > Enc > Parameter > Scaling Factor Numerator aur Denominator |
| Axis aur drive | Axis > Settings > Link To I/O |
| Axis aur program | Axis > Settings > Link To PLC |

Ek motor se shuru karo aur chaar tak jao. Galti karna theek hai: do link ulte lagao, ya gear ratio bhool jao, aur 3D me dekho motors kahan jaate hain. **ESI file nahi hai** chuno to scan drives ko nahi pehchanta, aur wo bhi tum khud theek karte ho.

Activate Configuration ke baad ek button aata hai: **Apna ST program isi setting par chalao**. Phir program simulator me theek tumhare links, tumhari scaling aur tumhari limits ke saath chalta hai. PLC 90 degree bole aur asli motor 25 par khada ho, to dono dikhte hain.

| Setting | Kahan | Galat ho to kya hota hai |
|---|---|---|
| Maximum Velocity | Axis > Parameter | bahut zyada: motor peeche reh jaata hai; bahut kam: `MC_MoveAbsolute` error `16#4221` deta hai |
| Position Lag Monitoring | Axis > Parameter | band ho to bhaagte axis ko kuch nahi rokta |
| Invert Encoder Counting Direction | Axis > Enc > Parameter | motor se mel na khaye to pehle movement par error `16#4550` |
| Invert Motor Polarity | Axis > Drive > Parameter | wahi |

**Online** tab se axis ko haath se chalate hain. Pehle program se pehle yahi karo: scaling aur direction aise hi check hote hain.

### Saare devices ek hi cable par

Robot me encoder, force/torque sensor, EL7 drive aur SEW drives ek hi EtherCAT cable par hote hain. Yahan sabko ek hi project me lagao:

[Saare devices wali practice kholo](https://araham7.github.io/twincat3-structured-text-guide/#hi/42-sew-movidrive-modular "Scan all")

> **Dhyan do:** Scan aur motors yahan simulate hote hain, aur kuch windows TwinCAT se chhoti hain. Settings ke shuru ke numbers sirf example hain; asli machine par ye motor, gearbox aur mechanics ke data se aate hain.

## Ek, do, teen motor

Ab drives chalte hain. Har joint ek NC axis hai jo degree me ginta hai, jaisa upar scaling me set kiya. Ek motor se shuru karo aur ek-ek karke badhao. **Run** dabane par 3D view utne hi motors ke saath khulta hai jitne axis program me hain.

### Ek motor

Sabse chhota program: on karo, target tak jao, wapas aao.

```iecst
PROGRAM P_OneMotor
VAR
    Axis1     : AXIS_REF;           // ise NC axis se link karo
    fbPower1  : MC_Power;
    fbMove1   : MC_MoveAbsolute;
    bEnable   : BOOL := TRUE;
    fTarget1  : LREAL := 90.0;      // degree
    fVelocity : LREAL := 45.0;      // degree per second
    bBack     : BOOL;               // TRUE: wapas zero par
END_VAR
// ---------- Implementation ----------
Axis1.ReadStatus();                 // har cycle me, sabse pehle
fbPower1(Axis := Axis1, Enable := bEnable, Enable_Positive := bEnable,
         Enable_Negative := bEnable, Override := 100.0);

fbMove1(Axis := Axis1, Execute := fbPower1.Status AND NOT fbMove1.Done,
        Position := SEL(bBack, fTarget1, 0.0), Velocity := fVelocity);

IF fbMove1.Done THEN
    bBack := NOT bBack;             // pahunch gaya, ab ulti taraf
END_IF
```

Chalte-chalte `fTarget1` aur `fVelocity` badal kar dekho. Joint 45 degree per second ghoomta hai aur uska motor 750 rpm, kyunki ratio 100:1 hai.

### Do motor

Har axis ka **apna** `MC_Power` aur **apna** `MC_MoveAbsolute` hota hai. Ek block do axis ke liye kabhi mat use karo. Yahan dono saath shuru hote hain, aur program dono ke pahunchne tak rukta hai.

```iecst
PROGRAM P_TwoMotors
VAR
    Axis1    : AXIS_REF;
    Axis2    : AXIS_REF;
    fbPower1 : MC_Power;
    fbPower2 : MC_Power;
    fbMove1  : MC_MoveAbsolute;
    fbMove2  : MC_MoveAbsolute;
    bEnable  : BOOL := TRUE;
    fTarget1 : LREAL := 90.0;       // degree
    fTarget2 : LREAL := -45.0;
    bReady   : BOOL;
    bBoth    : BOOL;                // dono pahunch gaye
    bBack    : BOOL;
END_VAR
// ---------- Implementation ----------
Axis1.ReadStatus();
Axis2.ReadStatus();
fbPower1(Axis := Axis1, Enable := bEnable, Enable_Positive := bEnable,
         Enable_Negative := bEnable, Override := 100.0);
fbPower2(Axis := Axis2, Enable := bEnable, Enable_Positive := bEnable,
         Enable_Negative := bEnable, Override := 100.0);
bReady := fbPower1.Status AND fbPower2.Status;

// dono saath shuru hote hain, chhota raasta pehle khatam hota hai
fbMove1(Axis := Axis1, Execute := bReady AND NOT bBoth,
        Position := SEL(bBack, fTarget1, 0.0), Velocity := 45.0);
fbMove2(Axis := Axis2, Execute := bReady AND NOT bBoth,
        Position := SEL(bBack, fTarget2, 0.0), Velocity := 45.0);

bBoth := fbMove1.Done AND fbMove2.Done;
IF bBoth THEN                       // ab jaakar agla movement
    bBack := NOT bBack;
END_IF
```

Motor 2 ka raasta aadha hai, isliye wo pahunch kar motor 1 ka intezaar karta hai.

### Teen motor

Teen axis me lines copy karna theek nahi lagta. `ARRAY` aur `FOR` loop wahi kaam kam code me karte hain. Yahan motors **ek ke baad ek** chalte hain: naye robot ko aise hi test karte hain.

```iecst
PROGRAM P_ThreeMotors
VAR CONSTANT
    cAxes   : INT := 3;
END_VAR
VAR
    aAxis   : ARRAY[1..cAxes] OF AXIS_REF;
    aPower  : ARRAY[1..cAxes] OF MC_Power;
    aMove   : ARRAY[1..cAxes] OF MC_MoveAbsolute;
    aTarget : ARRAY[1..cAxes] OF LREAL := [90.0, -45.0, 60.0];    // degree
    bEnable : BOOL := TRUE;
    bAllOn  : BOOL;
    nActive : INT := 1;             // abhi kis motor ki baari hai
    bBack   : BOOL;
    i       : INT;
END_VAR
// ---------- Implementation ----------
bAllOn := TRUE;
FOR i := 1 TO cAxes DO
    aAxis[i].ReadStatus();
    aPower[i](Axis := aAxis[i], Enable := bEnable, Enable_Positive := bEnable,
              Enable_Negative := bEnable, Override := 100.0);
    bAllOn := bAllOn AND aPower[i].Status;
END_FOR

FOR i := 1 TO cAxes DO
    aMove[i](Axis := aAxis[i], Execute := bAllOn AND nActive = i,
             Position := SEL(bBack, aTarget[i], 0.0), Velocity := 45.0);
END_FOR

IF aMove[nActive].Done THEN
    nActive := nActive + 1;         // agla motor
    IF nActive > cAxes THEN
        nActive := 1;
        bBack   := NOT bBack;
    END_IF
END_IF
```

Axis ki ginti badalni ho to sirf `cAxes` aur `aTarget` ki list badlo, aur kuch nahi.

| | Ek ke baad ek | Saath me |
|---|---|---|
| Example | `P_ThreeMotors` | `P_TwoMotors` |
| Kab achha hai | pehla test, tang jagah | kam cycle time |
| Kiska intezaar | chal rahe motor ka `Done` | saare motors ka `Done` |

## Chaaron joints ko chalao

Chaar joints, aur ab sab saath shuru hon **aur** saath pahunchein, jabki har joint ka raasta alag hai. Iske liye program har ek ki speed khud nikalta hai. Chalte-chalte `aTarget` ya `fTime` badal kar dekho.

```iecst
PROGRAM P_RobotMove
VAR
    aAxis     : ARRAY[1..4] OF AXIS_REF;            // inhe NC axes se link karo
    aPower    : ARRAY[1..4] OF MC_Power;
    aMove     : ARRAY[1..4] OF MC_MoveAbsolute;
    aTarget   : ARRAY[1..4] OF LREAL := [90.0, -45.0, 60.0, 180.0];    // degree
    aGoal     : ARRAY[1..4] OF LREAL;
    aVelocity : ARRAY[1..4] OF LREAL;               // degree per second
    fTime     : LREAL := 4.0;                       // poore movement ke seconds
    bEnable   : BOOL := TRUE;
    bAllOn    : BOOL;
    bAllDone  : BOOL;
    bBack     : BOOL;                               // TRUE: wapas zero par
    nStep     : INT;
    tonWait   : TON;
    i         : INT;
END_VAR
VAR CONSTANT
    cRamp     : LREAL := 0.5;                       // speed badhane aur ghatane ke seconds
END_VAR
// ---------- Implementation ----------
bAllOn := TRUE;
FOR i := 1 TO 4 DO
    aAxis[i].ReadStatus();
    aPower[i](Axis := aAxis[i], Enable := bEnable, Enable_Positive := bEnable,
              Enable_Negative := bEnable, Override := 100.0);
    bAllOn := bAllOn AND aPower[i].Status;
END_FOR

tonWait(IN := nStep = 30, PT := T#1S);

IF NOT bAllOn THEN
    nStep := 0;                     // koi drive band hai: shuru se
END_IF

CASE nStep OF
    0:  // jab tak saare drives ready na hon
        IF bAllOn THEN
            nStep := 10;
        END_IF

    10: // har joint ko barabar time: lamba raasta to zyada speed
        FOR i := 1 TO 4 DO
            aGoal[i]     := SEL(bBack, aTarget[i], 0.0);
            aVelocity[i] := MAX(ABS(aGoal[i] - aAxis[i].NcToPlc.ActPos) / MAX(fTime - cRamp, 0.1), 0.01);
        END_FOR
        nStep := 20;

    20: // saare joints ek saath pahunchte hain
        IF bAllDone THEN
            nStep := 30;
        END_IF

    30: // ek second ruko, phir ulti taraf
        IF tonWait.Q THEN
            bBack := NOT bBack;
            nStep := 10;
        END_IF
END_CASE

bAllDone := nStep = 20;
FOR i := 1 TO 4 DO
    aMove[i](Axis := aAxis[i], Execute := nStep = 20, Position := aGoal[i], Velocity := aVelocity[i],
             Acceleration := aVelocity[i] / cRamp, Deceleration := aVelocity[i] / cRamp);
    bAllDone := bAllDone AND aMove[i].Done;
END_FOR
```

3D view ke neeche ki table dekho: joint 4 ka raasta joint 1 se dugna hai, isliye wo dugni speed se ghoomta hai. Par uska **motor** dheere ghoomta hai, kyunki uska ratio sirf 28:1 hai.

| Ye karke dekho | Kya hota hai |
|---|---|
| `aTarget[1] := 45.0` | joint 1 aadha hi ghoomta hai, phir bhi chaaron saath pahunchte hain |
| `fTime := 2.0` | sab tez ho jaata hai, "Motor (rpm)" column dekho |
| `fTime := 0.9` | view warning deta hai: joint 1 ko 3000 rpm se zyada chahiye |
| `bEnable := FALSE` | drives band, movement ruk jaata hai |

> **Dhyan do:** Simulator ko na weight pata hai, na joints ki limits. Asli robot par pehli movements dheere karo, ek-ek joint, aur emergency stop haath ke paas rakho.

## Jab na chale

| Kya dikhta hai | Yahan dekho |
|---|---|
| Scan me unknown box aata hai | ESI file nahi hai, ya drive S variant ka hai |
| Scan me sirf shuru ke drives milte hain | X30 OUT aur X30 IN ulte lage hain, ya plug dheela hai |
| Drives jawab dete hain, par DC link nahi hai | mains off hai: F1, K1 dekho; 24 V supply akeli chal rahi hai |
| Joint 100 guna zyada ya kam ghoomta hai | scaling me gear ratio nahi hai, ya do baar aa gaya hai |
| Har movement me lag error | NC ka cycle time aur `0x60C2.1` alag hain |
| Drive "Switch on disabled" me atka hai | X6 par STO release nahi hai |

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/42-sew-movidrive-modular/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 41. Servo drive: Leadshine EL7-EC400S aur 750 W motor](41-servo-leadshine-el7.md) | [Saare chapters](README.md)
