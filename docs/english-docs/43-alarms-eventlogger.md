# 43. Alarms and messages with the EventLogger

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/43-alarms-eventlogger.md) · Part 7: Testing, Alarms and Communication

**On this page:**

- [The words](#the-words)
- [Step 1: an event class](#step-1-an-event-class)
- [The severities](#the-severities)
- [Step 2: send a message](#step-2-send-a-message)
- [Step 3: raise and clear an alarm](#step-3-raise-and-clear-an-alarm)
- [The life of an alarm](#the-life-of-an-alarm)
- [A source name](#a-source-name)
- [Where the events appear](#where-the-events-appear)
- [Try it here](#try-it-here)
- [Common mistakes](#common-mistakes)
- [Quiz](#quiz)

---

A lamp `bOverTemp` on the HMI shows that something is wrong. A real machine needs more: when did it happen, which motor, how hot was it, has the operator seen it, and the text in the operator's language. TwinCAT 3 has a central service for this, the **EventLogger**, and the PLC talks to it with the library **Tc3_EventLogger**.

## The words

| Word | Meaning |
|---|---|
| **Event class** | A group of events, for example all events of one machine. Defined once in the project. |
| **Event** | One entry of the class: a name, a text and a severity |
| **Message** | An event that is sent once: "Cycle started". It has no state. Block: `FB_TcMessage`. |
| **Alarm** | An event with a state: it is **raised**, later **cleared**, and can be **confirmed**. Block: `FB_TcAlarm`. |
| **Source** | Who reports it, for example "Pump 3". Normally the path of the FB. |
| **Arguments** | Values that are put into the text where it says `{0}`, `{1}`, ... |

## Step 1: an event class

1. In the Solution Explorer, open **SYSTEM > Type System** and choose the tab **Event Classes**.
2. Right-click in the empty list and create a new event class. An editor opens.
3. Give it a name without spaces, here `MachineEvents`, and a display text.
4. Add the events:

| Name | Severity | Text (English) |
|---|---|---|
| `CycleStarted` | Info | Cycle started |
| `DoorOpen` | Warning | Safety door {0} is open |
| `MotorOverTemp` | Error | Motor {0}: temperature {1} °C is too high |

5. Add the library **Tc3_EventLogger** to the PLC project (**References > Add library...**).

After the next build, every event is a constant of type `TcEventEntry` in the PLC: `TC_EVENTS.MachineEvents.MotorOverTemp`. You do not declare these constants; TwinCAT makes them from the event class.

The event class editor has a column for every language (1033 = English, 1031 = German, and more). The PLC sends only the event; the HMI shows the text in the language of the operator.

## The severities

| `TcEventSeverity` | Use |
|---|---|
| `Verbose` | Details for the programmer |
| `Info` | Normal events: started, finished |
| `Warning` | Something needs attention, the machine still runs |
| `Error` | The machine or a part of it stops |
| `Critical` | Danger or damage |

## Step 2: send a message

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
IF NOT bCreated THEN                        // create once, not in every cycle
    hr := fbMsg.CreateEx(TC_EVENTS.MachineEvents.CycleStarted, 0);
    bCreated := SUCCEEDED(hr);
END_IF

fbStart(CLK := bStartBtn);
IF fbStart.Q AND bCreated THEN
    fbMsg.Send(0);                          // 0 = time stamp: now
END_IF
```

The second parameter of `CreateEx` is the source. `0` means: use the path of this instance (here `P_Messages.fbMsg`).

## Step 3: raise and clear an alarm

An alarm follows the condition: raise it when the problem starts, clear it when the problem is gone. With confirmation, the operator must also confirm it.

```iecst
PROGRAM P_OverTemp
VAR
    fbAlarm    : FB_TcAlarm;
    fbHot      : R_TRIG;
    fbCool     : F_TRIG;
    fbAck      : R_TRIG;
    fTemp      : LREAL;                     // from the sensor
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

// hysteresis: on above 80 °C, off below 75 °C, so that the alarm does not flicker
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
        fbAlarm.ipArguments.Clear().AddString('M1').AddLReal(fTemp);    // {0} and {1}
        fbAlarm.Raise(0);
    END_IF
    IF fbCool.Q THEN
        fbAlarm.Clear(0, FALSE);            // FALSE: the operator can still confirm it
    END_IF
    IF fbAck.Q AND fbAlarm.eConfirmationState = TcEventConfirmationState.WaitForConfirmation THEN
        fbAlarm.Confirm(0);
    END_IF
END_IF
```

The methods return an `HRESULT`. `SUCCEEDED(hr)` and `FAILED(hr)` check it.

| Method | What it does |
|---|---|
| `CreateEx(stEventEntry, bWithConfirmation, ipSourceInfo)` | Connects the block with one event. Once. |
| `Raise(nTimeStamp)` | The alarm is now raised; `0` = now |
| `Clear(nTimeStamp, bResetConfirmation)` | The alarm is no longer raised. `TRUE` also removes a missing confirmation. |
| `Confirm(nTimeStamp)` | The operator has seen it |
| `ipArguments.Clear().AddString(...).AddLReal(...)` | Fills `{0}`, `{1}`, ... before `Raise` |

| Property | Meaning |
|---|---|
| `bRaised` | The alarm is raised |
| `bActive` | Raised **or** still waiting for confirmation |
| `eConfirmationState` | `NotSupported`, `NotRequired`, `WaitForConfirmation`, `Confirmed`, `Reset` |
| `nTimeRaised`, `nTimeCleared`, `nTimeConfirmed` | Time stamps in 100 ns since 1 January 1601 (like Windows FILETIME) |

## The life of an alarm

| Step | bRaised | Confirmation | bActive |
|---|---|---|---|
| Problem starts: `Raise` | TRUE | WaitForConfirmation | TRUE |
| Problem gone: `Clear` | FALSE | WaitForConfirmation | TRUE |
| Operator confirms: `Confirm` | FALSE | Confirmed | FALSE |

The operator can also confirm first and the problem goes later. Only when both have happened is the alarm over. That is the classic rule of alarm handling: nothing disappears before somebody has seen it.

## A source name

With `ipSourceInfo := 0` the source is the path in the program. For the operator, "Pump 3" is better:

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

## Where the events appear

| Where | What you see |
|---|---|
| TwinCAT XAE, window **Logged Events** | Every message and alarm with time, source, text; also from the local runtime |
| TwinCAT HMI (TE2000) | The control **Event Grid**: a ready alarm table with confirm button |
| Your own program | With a listener from the library, for example to count alarms |

## Try it here

The simulator does not have the EventLogger. This FB copies only its state logic, so that you can watch an alarm live: change `fTemp` and `bConfirm` while it runs.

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
    nCount       : UDINT;               // how often it was raised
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
    bHeat    : BOOL := TRUE;            // the motor gets hotter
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
    bHeat := FALSE;                     // the fan starts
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

## Common mistakes

1. **CreateEx in every cycle.** Create the block once (with a flag such as `bCreated`) and keep the instance.
2. **Raise in every cycle.** Raise on the rising edge of the condition, clear on the falling edge. Otherwise the logger is flooded.
3. **No hysteresis.** A temperature at exactly 80.0 °C raises and clears the alarm many times a second. Use a hysteresis or a TON delay.
4. **Arguments after Raise.** The text is made at `Raise`. Fill `ipArguments` before.
5. **Forgetting Clear.** The alarm stays raised for ever, even though the problem is gone.
6. **An alarm flood.** One air-pressure fault raises 20 follow-up alarms. Raise the cause; block the follow-up alarms while the cause is active.
7. **Ignoring the HRESULT.** If `CreateEx` failed (for example because the event class was changed and not built), every later call does nothing. Check it and show it.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/43-alarms-eventlogger/~quiz). You see at once whether an answer is right, and why.

---

[← 42. Unit tests with TcUnit](42-unit-tests-tcunit.md) | [All chapters](README.md) | [44. OPC UA: connecting HMI and SCADA →](44-opc-ua-server.md)
