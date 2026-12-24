# 43. EventLogger se alarms aur messages

**🌐 Language:** [English](../english-docs/43-alarms-eventlogger.md) | **Hinglish** · Part 7: Testing, Alarms aur Communication

**Is chapter me:**

- [Shabd](#shabd)
- [Step 1: event class](#step-1-event-class)
- [Severities](#severities)
- [Step 2: message bhejna](#step-2-message-bhejna)
- [Step 3: alarm raise aur clear karna](#step-3-alarm-raise-aur-clear-karna)
- [Alarm ki zindagi](#alarm-ki-zindagi)
- [Source ka naam](#source-ka-naam)
- [Events kahan dikhte hain](#events-kahan-dikhte-hain)
- [Yahan try karo](#yahan-try-karo)
- [Aam galtiyan](#aam-galtiyan)
- [Quiz](#quiz)

---

HMI par lamp `bOverTemp` dikhata hai ki kuch gadbad hai. Asli machine ko isse zyada chahiye: kab hua, kaunsa motor, kitna garam tha, operator ne dekha ya nahi, aur text operator ki bhasha me. TwinCAT 3 me iske liye ek central service hai, **EventLogger**, aur PLC usse library **Tc3_EventLogger** ke through baat karta hai.

## Shabd

| Shabd | Matlab |
|---|---|
| **Event class** | Events ka group, jaise ek machine ke saare events. Project me ek baar define hota hai. |
| **Event** | Class ki ek entry: naam, text aur severity |
| **Message** | Event jo ek baar bheja jata hai: "Cycle started". Iska koi state nahi. Block: `FB_TcMessage`. |
| **Alarm** | State wala event: ye **raised** hota hai, baad me **cleared**, aur **confirm** ho sakta hai. Block: `FB_TcAlarm`. |
| **Source** | Kaun report karta hai, jaise "Pump 3". Normally FB ka path. |
| **Arguments** | Values jo text me `{0}`, `{1}`, ... ki jagah daali jati hain |

## Step 1: event class

1. Solution Explorer me **SYSTEM > Type System** kholo aur tab **Event Classes** chuno.
2. Khaali list me right-click karke nayi event class banao. Ek editor khulta hai.
3. Bina space ka naam do, yahan `MachineEvents`, aur ek display text.
4. Events jodo:

| Naam | Severity | Text (English) |
|---|---|---|
| `CycleStarted` | Info | Cycle started |
| `DoorOpen` | Warning | Safety door {0} is open |
| `MotorOverTemp` | Error | Motor {0}: temperature {1} °C is too high |

5. PLC project me library **Tc3_EventLogger** jodo (**References > Add library...**).

Agle build ke baad har event PLC me `TcEventEntry` type ka ek constant hai: `TC_EVENTS.MachineEvents.MotorOverTemp`. Ye constants tum declare nahi karte; TwinCAT inhe event class se banata hai.

Event class editor me har bhasha ka ek column hai (1033 = English, 1031 = German, aur bhi). PLC sirf event bhejta hai; HMI text operator ki bhasha me dikhata hai.

## Severities

| `TcEventSeverity` | Use |
|---|---|
| `Verbose` | Programmer ke liye details |
| `Info` | Normal events: start hua, khatam hua |
| `Warning` | Kisi cheez par dhyan chahiye, machine abhi chal rahi hai |
| `Error` | Machine ya uska hissa rukta hai |
| `Critical` | Khatra ya nuksaan |

## Step 2: message bhejna

```iecst
PROGRAM P_Messages
VAR
    fbMsg      : FB_TcMessage;
    fbStart    : R_TRIG;
    bCreated   : BOOL;
    bStartBtn  : BOOL;
    hr         : HRESULT;
END_VAR
// ---------- Implementation ----------
IF NOT bCreated THEN                        // ek baar banao, har cycle nahi
    hr := fbMsg.CreateEx(TC_EVENTS.MachineEvents.CycleStarted, 0);
    bCreated := SUCCEEDED(hr);
END_IF

fbStart(CLK := bStartBtn);
IF fbStart.Q AND bCreated THEN
    fbMsg.Send(0);                          // 0 = time stamp: abhi
END_IF
```

`CreateEx` ka doosra parameter source hai. `0` matlab: is instance ka path use karo (yahan `P_Messages.fbMsg`).

## Step 3: alarm raise aur clear karna

Alarm condition ke saath chalta hai: problem shuru ho to raise, problem chali jaye to clear. Confirmation ke saath operator ko use confirm bhi karna padta hai.

```iecst
PROGRAM P_OverTemp
VAR
    fbAlarm    : FB_TcAlarm;
    fbHot      : R_TRIG;
    fbCool     : F_TRIG;
    fbAck      : R_TRIG;
    fTemp      : LREAL;                     // sensor se
    bTooHot    : BOOL;
    bAckBtn    : BOOL;
    bCreated   : BOOL;
    hr         : HRESULT;
END_VAR
// ---------- Implementation ----------
IF NOT bCreated THEN
    hr := fbAlarm.CreateEx(stEventEntry := TC_EVENTS.MachineEvents.MotorOverTemp,
                           bWithConfirmation := TRUE,
                           ipSourceInfo := 0);
    bCreated := SUCCEEDED(hr);
END_IF

// hysteresis: 80 °C ke upar on, 75 °C ke neeche off, taaki alarm flicker na kare
IF fTemp > 80.0 THEN
    bTooHot := TRUE;
ELSIF fTemp < 75.0 THEN
    bTooHot := FALSE;
END_IF

fbHot(CLK := bTooHot);
fbCool(CLK := bTooHot);
fbAck(CLK := bAckBtn);

IF bCreated THEN
    IF fbHot.Q THEN
        fbAlarm.ipArguments.Clear().AddString('M1').AddLReal(fTemp);    // {0} aur {1}
        fbAlarm.Raise(0);
    END_IF
    IF fbCool.Q THEN
        fbAlarm.Clear(0, FALSE);            // FALSE: operator ab bhi confirm kar sakta hai
    END_IF
    IF fbAck.Q AND fbAlarm.eConfirmationState = TcEventConfirmationState.WaitForConfirmation THEN
        fbAlarm.Confirm(0);
    END_IF
END_IF
```

Methods `HRESULT` dete hain. `SUCCEEDED(hr)` aur `FAILED(hr)` use check karte hain.

| Method | Kya karta hai |
|---|---|
| `CreateEx(stEventEntry, bWithConfirmation, ipSourceInfo)` | Block ko ek event se jodta hai. Ek baar. |
| `Raise(nTimeStamp)` | Alarm ab raised hai; `0` = abhi |
| `Clear(nTimeStamp, bResetConfirmation)` | Alarm ab raised nahi. `TRUE` baaki confirmation bhi hata deta hai. |
| `Confirm(nTimeStamp)` | Operator ne dekh liya |
| `ipArguments.Clear().AddString(...).AddLReal(...)` | `Raise` se pehle `{0}`, `{1}`, ... bharta hai |

| Property | Matlab |
|---|---|
| `bRaised` | Alarm raised hai |
| `bActive` | Raised **ya** abhi confirmation ka intezaar |
| `eConfirmationState` | `NotSupported`, `NotRequired`, `WaitForConfirmation`, `Confirmed`, `Reset` |
| `nTimeRaised`, `nTimeCleared`, `nTimeConfirmed` | Time stamps, 1 January 1601 se 100 ns me (Windows FILETIME jaisa) |

## Alarm ki zindagi

| Step | bRaised | Confirmation | bActive |
|---|---|---|---|
| Problem shuru: `Raise` | TRUE | WaitForConfirmation | TRUE |
| Problem gayi: `Clear` | FALSE | WaitForConfirmation | TRUE |
| Operator confirm karta hai: `Confirm` | FALSE | Confirmed | FALSE |

Operator pehle confirm kar sakta hai aur problem baad me jaye, ye bhi chalta hai. Jab dono ho jayen, tabhi alarm khatam. Alarm handling ka classic rule yahi hai: koi cheez gayab nahi hoti jab tak kisi ne use dekh na liya ho.

## Source ka naam

`ipSourceInfo := 0` par source program ka path hota hai. Operator ke liye "Pump 3" behtar hai:

```iecst
PROGRAM P_SourceName
VAR
    fbSource : FB_TcSourceInfo;
    fbAlarm  : FB_TcAlarm;
    bCreated : BOOL;
END_VAR
// ---------- Implementation ----------
IF NOT bCreated THEN
    fbSource.Clear();
    fbSource.sName := 'Pump 3';
    bCreated := SUCCEEDED(fbAlarm.CreateEx(TC_EVENTS.MachineEvents.MotorOverTemp, TRUE, fbSource));
END_IF
```

## Events kahan dikhte hain

| Kahan | Kya dikhta hai |
|---|---|
| TwinCAT XAE, window **Logged Events** | Har message aur alarm time, source, text ke saath; local runtime se bhi |
| TwinCAT HMI (TE2000) | Control **Event Grid**: confirm button ke saath taiyaar alarm table |
| Tumhara apna program | Library ke listener se, jaise alarms ginne ke liye |

## Yahan try karo

Simulator me EventLogger nahi hai. Ye FB sirf uska state logic copy karta hai, taaki alarm ko live dekh sako: chalte hue `fTemp` aur `bConfirm` badlo.

```iecst
FUNCTION_BLOCK FB_AlarmModel
VAR_INPUT
    bCondition : BOOL;
    bConfirm   : BOOL;
END_VAR
VAR_OUTPUT
    bRaised      : BOOL;
    bWaitConfirm : BOOL;
    bActive      : BOOL;
    nCount       : UDINT;               // kitni baar raise hua
END_VAR
VAR
    fbUp   : R_TRIG;
    fbDown : F_TRIG;
    fbAck  : R_TRIG;
END_VAR
// ---------- Implementation ----------
fbUp(CLK := bCondition);
fbDown(CLK := bCondition);
fbAck(CLK := bConfirm);
IF fbUp.Q THEN
    bRaised      := TRUE;
    bWaitConfirm := TRUE;
    nCount       := nCount + 1;
END_IF
IF fbDown.Q THEN
    bRaised := FALSE;
END_IF
IF fbAck.Q THEN
    bWaitConfirm := FALSE;
END_IF
bActive := bRaised OR bWaitConfirm;
```

```iecst
PROGRAM P_TryAlarm
VAR
    fbModel  : FB_AlarmModel;
    fTemp    : LREAL := 70.0;
    bHeat    : BOOL := TRUE;            // motor garam ho raha hai
    bTooHot  : BOOL;
    bConfirm : BOOL;
END_VAR
// ---------- Implementation ----------
IF bHeat THEN
    fTemp := fTemp + 0.1;
ELSE
    fTemp := fTemp - 0.1;
END_IF
IF fTemp > 85.0 THEN
    bHeat := FALSE;                     // fan chalu
ELSIF fTemp < 72.0 THEN
    bHeat := TRUE;
END_IF

IF fTemp > 80.0 THEN
    bTooHot := TRUE;
ELSIF fTemp < 75.0 THEN
    bTooHot := FALSE;
END_IF

fbModel(bCondition := bTooHot, bConfirm := bConfirm);
```

## Aam galtiyan

1. **Har cycle CreateEx.** Block ek baar banao (`bCreated` jaise flag se) aur instance rakho.
2. **Har cycle Raise.** Condition ki rising edge par raise, falling edge par clear. Warna logger bhar jata hai.
3. **Hysteresis nahi.** Theek 80.0 °C par temperature alarm ko second me kai baar raise aur clear karta hai. Hysteresis ya TON delay use karo.
4. **Raise ke baad arguments.** Text `Raise` par banta hai. `ipArguments` pehle bharo.
5. **Clear bhool gaye.** Problem chali gayi, phir bhi alarm hamesha raised rehta hai.
6. **Alarm flood.** Ek air-pressure fault 20 follow-up alarms raise karta hai. Wajah raise karo; jab tak wajah active hai, follow-up alarms block karo.
7. **HRESULT ignore karna.** Agar `CreateEx` fail hua (jaise event class badli aur build nahi hua), to baad ki har call kuch nahi karti. Check karo aur dikhao.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/43-alarms-eventlogger/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 42. TcUnit se unit tests](42-unit-tests-tcunit.md) | [Saare chapters](README.md) | [44. OPC UA: HMI aur SCADA jodna →](44-opc-ua-server.md)
