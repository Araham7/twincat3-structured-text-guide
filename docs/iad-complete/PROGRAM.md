# IAD ka program

Poori machine ka TwinCAT 3 code. Yahi code bina badle `run.html` par 3D machine ko chalata hai.

- [`plc/IAD-IO.st`](plc/IAD-IO.st): types, inputs, outputs, `P_ReadInputs`.
- [`plc/IAD-Program.st`](plc/IAD-Program.st): machine ka kaam, `MAIN` se chalta hai.
- [`plc/TwinCAT`](plc/TwinCAT): wahi code, har object ki apni file. `plc/make-twincat.py` se banti hain.

> **Dhyan do:** ye sirf is guide ke simulator mein test hua hai, asli TwinCAT ya asli machine par abhi nahi. Emergency stop, enabling switch aur STO ka kaam safety relay aur TwinSAFE karte hain, PLC nahi. Asli machine chalane se pehle safety expert se jaanch karwao.

## Kaise chalta hai

```mermaid
flowchart LR
  IN[P_ReadInputs] --> SA[P_Safety] --> MA[P_Machine] --> AX[P_Axes] --> GR[P_Gripper] --> HM[P_Hmi]
  AX -->|MC_Power, external setpoint| NC[NC] --> SEW[4 SEW axes]
```

```mermaid
stateDiagram-v2
  [*] --> Start
  Start --> NoSafety: sab devices OP, encoder se jagah pata
  NoSafety --> Ready: safety relay on (S2)
  Ready --> PowerOn: dono switch pakde, sensor zero
  PowerOn --> Running: chaaron motor on
  Running --> Stopping: switch chhoda
  Stopping --> Ready: khada, motors off
  Running --> Fault: alarm
  Fault --> NoSafety: wajah hatao, Reset
```

| Mode | Kya karta hai |
|---|---|
| Assist | Handle jidhar dhakelo, tool udhar jata hai. Force sensor ka bal, ek nakli mass aur damping se chaal banta hai. |
| Manual | Ek ek joint, jaws, zero aur pick/place sikhana |
| Auto | Pick se uthata, place par rakhta hai. Ek Start = ek cycle |
| Home | Pehle upar, phir home |

- Har mode mein dono enabling switch pakadne padte hain.
- Switch chhodne ke baad handle 1 second poora chhodo: force sensor zero hota hai. Auto aur Home khud se dobara shuru nahi hote, Start dabao.
- Load hawa mein ho to jaws nahi khulte. Hawa ya bijli jaane par jaws band rehte hain.

## TwinCAT mein daalna

1. Naya TwinCAT 3 project, PLC project **Standard**. Library **Tc2_MC2** jodo.
2. `plc/TwinCAT` ki sab files: PLC par right click, **Add > Existing Item**. Purana khaali `MAIN` pehle hatao.
3. PLC task **2 ms**, NC-Task 1 SAF **2 ms**. Task mein sirf `MAIN`. Task badlo to `GVL_Const.cDt` bhi badlo.
4. I/O tree mein box ke naam bilkul ye rakho, phir Build karo. `TcLinkTo` aur `TcNcAxis` links khud bana denge:

| Naam | Device |
|---|---|
| `Limits (EL1859)`, `Gripper (EL1859)`, `Rope (EL3072)` | terminals |
| `Encoder J1 (EAL580)` se `Encoder J4 (EAL580)` | Baumer |
| `Force Sensor (IFB-EC)` | SCHUNK |
| `Drive J1 (MDA90A)` se `Drive J4 (MDA90A)` | SEW |
| `Axis J1` se `Axis J4` | NC axes |

5. Haath se link karo: `stSafety` aur `stSafetyCmd` (TwinSAFE project), `aDriveInfo` (drive ke PDO mein 603Fh aur 6077h jodkar). PDO aur Startup ki settings: [IO-LIST.md](IO-LIST.md).
6. NC axes: J1, J2, J3 degree mein, axis 4 mm mein (drum ka ek chakkar = 647.168 mm). J1 se J3 plus = upar se dekho to ghadi ki ulti disha, axis 4 plus = upar. Lag monitoring on rakho.
7. TwinSAFE project: EL1918 input 1 **AND** input 2, aur koi error nahi -> EL2904 output 1 aur 2. Group ke Run aur Err Ack ko `stSafetyCmd` se jodo. Details: [IO-LIST.md](IO-LIST.md), hissa 4.
8. HMI ke button `GVL_Hmi.stCmd` par, dikhane wali cheezein `GVL_Hmi.stStatus` par.

## Pehli baar chaalu karna

Arm ke raaste se sab ko door rakho. Zero sikhaye bina sirf Manual chalta hai, bahut dheere, aur soft limit nahi hoti.

1. Ek ek joint ko thoda chalao: disha sahi hai? Encoder ulta gine to `GVL_Config.aEncDir[i] := -1.0`.
2. Har limit switch haath se dabao, `GVL_Machine.bLimit...Hit` dekho. Zero sikhane ke baad asli test: neeche "Limit switches".
3. Zero sikhao: joint ko naapi hui jagah par le jao, `aZeroAt[i]` mein asli angle (ya zameen se unchai, mm) likho, `aSetZero[i]` dabao. Chaaron ke liye.
4. Rope: khaali tool par `bRopeZero`, phir 10 kg ka naapa hua wazan latkao aur `bRopeLoad`.
5. Pick aur place par jao, `bTeachPick` aur `bTeachPlace` dabao.
6. Pehle `fSpeed` 10 % par chalao.

Zero, rope ki calibration aur points `PERSISTENT` hain. Bijli jaane par bachane ke liye UPS ki setting karo, warna sirf sahi shutdown par save hote hain.

## Settings

Sab `GVL_Config` mein, har line ke saath comment hai. **Ye shuruaati values hain, machine par tune karni hongi.**

| Setting | Value |
|---|---|
| Soft limits J1, J2, J3 | ±167°, ±117°, ±160° |
| Unchai | 512 se 1900 mm. Machine 2282 tak ja sakti hai, par 1900 se upar handle tak haath nahi pahunchta |
| Raftaar J1, J2, J3, Z | 30, 40, 60 degree/s, 250 mm/s |
| Tool ki raftaar | 225 mm/s set. Jhatke ke saath simulator mein sabse zyada 254 naapi |
| Haath ka bal | 6 N (upar neeche 8 N) se kam ho to kuch nahi hota |
| Mass, damping | 35 kg, 140 Ns/m |
| Wazan | 10 kg tak, 11 kg se upar uthana band |

## Limit switches

Lever 22.5° ghoomne par contact badalta hai. NC contact: khula `TRUE`, daba hua `FALSE`.

| Switch | Soft limit | Contact badalta hai |
|---|---|---|
| J1 + aur − | ±167° | ±170° |
| J2 + aur − | ±117° | ±120° |
| J3, ek hi switch | ±160° | +164° aur −167° |
| Z upar | 1900 mm | 2297 mm |
| Z neeche | 512 mm | 497 mm |

- J3 par ek hi switch dono taraf ka kaam karta hai. Is jagah par uska cam ±180° se pehle hi roller ko chhoo leta hai, isliye J3 ki seema ±160° hai.
- Roz ke kaam mein soft limit pehle rokti hai, switch nahi dabta.
- **Test:** Manual mein `stCmd.bLimitTest := TRUE`, phir jog. Soft limit ke baad axis 10 % raftaar se switch tak jata hai. Switch dabte hi us taraf rukta hai, ulti taraf ja sakta hai. Doosre mode mein ye test apne aap band.
- Page par: tab "Limit switch". Lever, roller aur signal dabte hue dikhte hain. Z upar ke liye operator platform par khada hota hai, asli machine par bhi wahan haath nahi pahunchta.

## Alarms

| No. | Matlab | Motors |
|---|---|---|
| 1 | EtherCAT device nahi mila | band |
| 2 | Motor, drive ya NC mein error | band |
| 3 | Encoder aur motor alag bol rahe: belt, coupling ya rope | band |
| 4 | Baumer encoder ka alarm | band |
| 5 | Force sensor ka data galat ya zyada zor | band |
| 6 | Rope sensor ka taar toota | band |
| 7 | 10 kg se zyada | chalte hain, sirf neeche |
| 8 | Jaws time par nahi pahunche | chalte rehte hain, Auto ka step aage nahi badhta |
| 9 | Jaws ke dono sensor ek saath | band |
| 10 | Hawa kam | chalte rehte hain, jaws nahi khulte |
| 11 | Pakda hua saaman gira | band |
| 12 | Encoder ka zero nahi sikhaya | sirf Manual |
| 13 | TwinSAFE group mein error | band |
| 14 | Motors on nahi hui | band |
| 15 | Limit switch galat jagah par daba | band |

## Kya test hua

- Simulator mein, machine ke model ke saath: har mode, har joint ki seema, arm seedha hone par, 12 alag random operator, 10 kg aur 14 kg ka box, cycle ke beech mein switch chhodna, emergency stop, har device ka gayab hona, encoder, belt, taar, hawa, drive aur TwinSAFE ki kharabi.
- Saaton limit switch (J3 dono taraf se): soft limit switch se pehle rokti hai, test mein switch dabta hai, axis rukta hai aur wapas aa sakta hai.
- Tool ki raftaar 254 mm/s se upar nahi gayi. Poori raftaar par switch chhodne ke baad tool lagbhag 12 mm chala.
- Model mein nahi hai: jhoolna, arm ka lachakna, friction, motor ka asli control loop. Isliye mass, damping aur acceleration machine par dheere dheere tune karo.
