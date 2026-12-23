# 21. Object-Oriented Programming

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/21-object-oriented-programming.md) · Part 4: Advanced

**On this page:**

- [Class and object: side by side with C++](#class-and-object-side-by-side-with-c)
- [Method](#method)
- [Property](#property)
- [Access modifiers](#access-modifiers)
- [THIS^](#this)
- [Interfaces: where the real power is](#interfaces-where-the-real-power-is)
- [Inheritance](#inheritance)
- [Abstract vs Interface](#abstract-vs-interface)
- [OOP mini project: Multi-Motor System](#oop-mini-project-multi-motor-system)
- [Common OOP mistakes](#common-oop-mistakes)
- [When should you use OOP?](#when-should-you-use-oop)
- [Quiz](#quiz)

---

FUNCTION_BLOCK is TwinCAT's **class**. If you have seen C++, this is the mapping:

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

## Class and object: side by side with C++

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

In ST, each part of a class is a **separate object** in the project tree:

```mermaid
flowchart TD
    A[FB_Counter<br/>the class and its variables] --> B[METHOD Increment]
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

In the `Get` of the property `Value : UDINT`:

```iecst
Value := _nValue;
```

Usage:

```iecst
PROGRAM P_CounterDemo
VAR
    fbParts : FB_Counter;           // object 1
    fbScrap : FB_Counter;           // object 2, separate data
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

**One big difference from C++:** an FB in ST also has its own **body**, which runs when you write `fbParts();`. Calling a method does **not** run the body, and calling the body does not run the methods.

## Method

Right-click the FB and choose **Add > Method**.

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

> A method's `VAR` variables reset on every call. So if you declare a `TON` inside a method, the timer will never run. Keep timers in the FB's `VAR`.

## Property

Right-click the FB and choose **Add > Property**. This creates two separate parts, `Get` and `Set`. For a property named `OpenCount` of type `UDINT`, write this in `Get`:

```iecst
OpenCount := _nOpenCount;
```

Delete the `Set` part and the property becomes read-only. Usage: `nTotal := fbValve.OpenCount;`

**The real benefit of `Set` is validation.** In the `Set` of the property `Speed : LREAL`:

```iecst
_fSetSpeed := LIMIT(0.0, Speed, 1500.0);    // an invalid value can never get in
```

In `Get`:

```iecst
Speed := _fSetSpeed;
```

From outside it looks like a variable, but code runs behind it:

```iecst
fbFan.Speed := 9999.0;              // Set ran, 1500.0 was stored
fActual     := fbFan.Speed;         // Get ran, returned 1500.0
```

## Access modifiers

| Modifier | Who can call it | In C++ |
|---|---|---|
| `PUBLIC` | Everyone (the default if you write nothing) | `public` |
| `PRIVATE` | Only the FB itself | `private` |
| `PROTECTED` | The FB itself and its children | `protected` |
| `INTERNAL` | Only the same library/namespace | No direct equivalent |
| `FINAL` | Not about access: it prevents overriding | `final` |

These apply to **methods and properties**, not to individual variables. For variables, the section they are declared in decides:

- `VAR_INPUT` / `VAR_OUTPUT`: for the outside world
- `VAR`: internal data. A child FB can use it, so it behaves like `protected` in C++

```iecst
METHOD PRIVATE CheckLimits : BOOL
VAR_INPUT
    fValue : LREAL;
END_VAR
// ---------- Implementation ----------
CheckLimits := (fValue >= 0.0) AND (fValue <= 1500.0);
```

**The encapsulation rule:** hide data in `VAR` and expose only methods and properties. Then nobody can accidentally change something like `_bError` from outside.

## THIS^

`THIS` is a pointer to the FB's own instance. It is useful in two situations.

**1. Name clash:** a method parameter has the same name as an FB variable:

```iecst
METHOD PUBLIC SetLimit
VAR_INPUT
    fLimit : LREAL;                 // the FB also has a variable named fLimit
END_VAR
// ---------- Implementation ----------
THIS^.fLimit := fLimit;             // C++: this->fLimit = fLimit;
```

**2. Passing itself to something else:**

```iecst
fbGroup.Add(ipItem := THIS^);       // C++: group.Add(*this);
```

Everywhere else, `THIS^` is optional: `Stop();` and `THIS^.Stop();` are the same.

## Interfaces: where the real power is

```mermaid
flowchart TD
    I[INTERFACE I_Actuator<br/>Start, Stop, IsRunning]
    I --> A[FB_DolMotor<br/>direct online motor]
    I --> B[FB_VfdMotor<br/>VFD-driven motor]
    I --> C[FB_SimMotor<br/>simulation for testing]
    M[MAIN only knows the interface] --> I
```

An interface is a **contract**: "any FB that implements me will have these methods". An interface contains no code, only names and parameters.

In C++:

```cpp
class IActuator {
public:
    virtual bool Start() = 0;
    virtual bool Stop()  = 0;
};
```

In ST: choose **Add > Interface**, name it `I_Actuator`, then add these to it:

| Type | Name | Return type |
|---|---|---|
| Method | `Start` | `BOOL` |
| Method | `Stop` | `BOOL` |
| Method | `Reset` | `BOOL` |
| Method | `Cyclic` | none |
| Property (Get only) | `IsRunning` | `BOOL` |
| Property (Get only) | `HasError` | `BOOL` |

The full code for `FB_DolMotor` and `FB_VfdMotor` is in the mini project below. First, see what an interface gives you:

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
        IF aActuators[i] <> 0 THEN      // the null check is required
            aActuators[i].Stop();       // runs the Stop of the right FB
        END_IF
    END_FOR
END_IF
```

The benefit: if you replace the VFD with a servo, you only write one new FB, and the rest of the code does not even notice.

## Inheritance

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

Overriding `Reset` in the child:

```iecst
METHOD PUBLIC Reset : BOOL
// ---------- Implementation ----------
_fFlow := 0.0;
Reset  := SUPER^.Reset();           // also run the parent's version
```

The parent's body does not run automatically inside the child's body. If you need it, write `SUPER^();`.

## Abstract vs Interface

| | `INTERFACE` | `ABSTRACT` FB |
|---|---|---|
| Contains code | No | It can |
| Contains variables | No | Yes |
| Can be instantiated | No | No |
| How many one FB can take | Several (`IMPLEMENTS I_A, I_B`) | Only one (`EXTENDS`) |
| When | To describe "what this can do" | To share common code among children |

An abstract method has only a declaration; the child writes the code. The `ABSTRACT` keyword needs TwinCAT 3.1 Build 4024 or newer.

---

## OOP mini project: Multi-Motor System

Now everything above comes together. A machine has a **pump** (a direct relay motor) and a **fan** (VFD, speed control). Both must be started, stopped and reset through a single group, without the group knowing which type each one is.

```mermaid
flowchart TD
    I[I_Actuator<br/>interface]
    I --> B[FB_ActuatorBase<br/>abstract, common code]
    B --> D[FB_DolMotor<br/>relay output]
    B --> V[FB_VfdMotor<br/>speed + ramp]
    G[FB_ActuatorGroup<br/>array of I_Actuator] --> I
    M[P_MultiMotor] --> G
```

| Concept | Where it is used |
|---|---|
| Interface | `I_Actuator` |
| Abstraction | The abstract `Cyclic` in `FB_ActuatorBase` |
| Inheritance | `FB_DolMotor`, `FB_VfdMotor` |
| Encapsulation | `_bError` changes only through `SetError` and `Reset` |
| Polymorphism | The loop in the group |
| Composition | The actuators inside the group |

### Step 1: Interface

`I_Actuator` is the one defined in the table above.

### Step 2: Abstract base FB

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
    Start := FALSE;                 // starting is not allowed in the error state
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
_bCmdRun  := FALSE;                 // drop the run command as soon as an error occurs
```

```iecst
METHOD PUBLIC ABSTRACT Cyclic
```

`Get` of the property `IsRunning : BOOL`:

```iecst
IsRunning := _bCmdRun;
```

`Get` of the property `HasError : BOOL`:

```iecst
HasError := _bError;
```

### Step 3: DOL motor

There is no need to write `Start`, `Stop` and `Reset` again; they come from the parent:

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

### Step 4: VFD motor

```iecst
FUNCTION_BLOCK FB_VfdMotor EXTENDS FB_ActuatorBase
VAR_INPUT
    bDriveFault   : BOOL;
    fStepPerCycle : LREAL := 5.0;   // ramp, rpm per cycle
END_VAR
VAR_OUTPUT
    bEnable   : BOOL;
    nSpeedRaw : INT;                // value sent to the drive
END_VAR
VAR
    _fSetSpeed : LREAL;
    _fRamp     : LREAL;
END_VAR
VAR CONSTANT
    cMaxSpeed : LREAL := 1500.0;
END_VAR
```

Property `Speed : LREAL`, in `Set`:

```iecst
_fSetSpeed := LIMIT(0.0, Speed, cMaxSpeed);
```

In `Get`:

```iecst
Speed := _fSetSpeed;
```

```iecst
METHOD PUBLIC Cyclic
VAR
    fTarget : LREAL;                // fresh on every call, which is fine here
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
    _fRamp := 0.0;                  // no ramp on a fault, stop immediately
END_IF

bEnable   := _bCmdRun OR (_fRamp > 0.0);
nSpeedRaw := LREAL_TO_INT(_fRamp / cMaxSpeed * 32767.0);  // take the scaling from your drive's manual
```

The two motors have completely different `Cyclic` methods, yet the call from outside is identical. **That is polymorphism.**

### Step 5: Group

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

`Get` of the property `AnyError : BOOL` (declare `i : INT;` in the `VAR` of this `Get`):

```iecst
AnyError := FALSE;
FOR i := 1 TO _nCount DO
    IF _aItems[i].HasError THEN
        AnyError := TRUE;
    END_IF
END_FOR
```

### Step 6: Program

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
// Register only once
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
    fbGroup.StopAll();              // stop comes last, so it has the highest priority
END_IF

fbGroup.Cyclic();                   // required every cycle
```

Call `P_MultiMotor` from `MAIN`: `P_MultiMotor();`

### How to test it

| Step | What to do | What you should see |
|---|---|---|
| 1 | Set `bStart` TRUE, then FALSE | `fbPump.bRelay` TRUE, `fbFan.nSpeedRaw` rises gradually |
| 2 | Set `bStop` TRUE, then FALSE | Relay OFF, fan ramps down |
| 3 | Start again, then set `bPumpTrip` TRUE | Pump stops immediately, `bAlarm` TRUE, fan ramps down |
| 4 | Keep `bPumpTrip` TRUE and pulse `bReset` | The alarm comes back, because the fault is still present |
| 5 | Set `bPumpTrip` FALSE, then pulse `bReset` | `bAlarm` FALSE |
| 6 | Pulse `bStart` | Both run again |

### Try it yourself

1. Create an `FB_SimMotor` that only follows `_bCmdRun` and has no outputs. Add it to the group. **Notice that you did not have to change a single line in `FB_ActuatorGroup`.**
2. Override `Stop` in `FB_VfdMotor` so that it calls `SUPER^.Stop()` and also counts the stops.
3. Create a second interface named `I_SpeedControl` with a `Speed` property, and implement it only in `FB_VfdMotor`.

## Common OOP mistakes

| Mistake | What happens |
|---|---|
| Not calling `Cyclic()` every cycle | Outputs do not update |
| Calling a method on an empty interface variable | The PLC crashes. Check `<> 0` first |
| Calling `Add` every cycle | The list fills up immediately |
| Keeping a timer or counter in a method's `VAR` | It resets on every call |
| Overriding a parent method and forgetting `SUPER^` | The parent's work is skipped |
| Calling a method and expecting the body to run too | The body must be called separately |

## When should you use OOP?

- **Yes:** many devices of the same type, reusable libraries, simulation vs real hardware.
- **No:** a small machine with 3 motors. Simple FBs are enough.
- Avoid more than 2 levels of inheritance. Interfaces and composition (FBs inside FBs) stay cleaner.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/21-object-oriented-programming/~quiz). You see at once whether an answer is right, and why.

---

[← 20. Pointers and references](20-pointers-and-references.md) | [All chapters](README.md) | [22. FB_init, FB_exit and Online Change →](22-fb-init-and-online-change.md)
