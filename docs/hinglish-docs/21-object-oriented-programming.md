# 21. Object-Oriented Programming

**🌐 Language:** [English](../english-docs/21-object-oriented-programming.md) | **Hinglish** · Part 4: Advanced

**Is chapter me:**

- [Class aur object: C++ ke saath side-by-side](#class-aur-object-c-ke-saath-side-by-side)
- [Method](#method)
- [Property](#property)
- [Access modifiers](#access-modifiers)
- [THIS^](#this)
- [Interface: asli power yahan hai](#interface-asli-power-yahan-hai)
- [Inheritance](#inheritance)
- [Abstract vs Interface](#abstract-vs-interface)
- [OOP mini project: Multi-Motor System](#oop-mini-project-multi-motor-system)
- [OOP ki common galtiyan](#oop-ki-common-galtiyan)
- [OOP kab use karein?](#oop-kab-use-karein)
- [Quiz](#quiz)

---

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

## Class aur object: C++ ke saath side-by-side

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

## Method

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

## Property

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

## Access modifiers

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

## THIS^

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

## Interface: asli power yahan hai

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

Child me `Reset` override karna:

```iecst
METHOD PUBLIC Reset : BOOL
// ---------- Implementation ----------
_fFlow := 0.0;
Reset  := SUPER^.Reset();           // parent wala bhi chalao
```

Child ki body me parent ki body automatically nahi chalti. Chahiye to `SUPER^();` likho.

## Abstract vs Interface

| | `INTERFACE` | `ABSTRACT` FB |
|---|---|---|
| Andar code | Nahi | Ho sakta hai |
| Andar variables | Nahi | Haan |
| Instance bana sakte ho | Nahi | Nahi |
| Ek FB kitne le sakta hai | Kai (`IMPLEMENTS I_A, I_B`) | Sirf ek (`EXTENDS`) |
| Kab | "Ye kya kar sakta hai" batana ho | Children me common code share karna ho |

Abstract method me sirf declaration hota hai, code child likhta hai. `ABSTRACT` keyword ke liye TwinCAT 3.1 Build 4024 ya naya chahiye.

---

## OOP mini project: Multi-Motor System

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

### Step 1: Interface

`I_Actuator` wahi hai jo upar table me banaya.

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

### Step 3: DOL motor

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

### Step 4: VFD motor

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

Property `AnyError : BOOL` ka `Get` (is `Get` ke `VAR` me `i : INT;` declare karo):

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

### Kaise test karein

| Step | Kya karo | Kya dikhna chahiye |
|---|---|---|
| 1 | `bStart` TRUE phir FALSE | `fbPump.bRelay` TRUE, `fbFan.nSpeedRaw` dheere-dheere badhe |
| 2 | `bStop` TRUE phir FALSE | Relay OFF, fan ramp down |
| 3 | Dobara start, phir `bPumpTrip` TRUE | Pump turant band, `bAlarm` TRUE, fan ramp down |
| 4 | `bPumpTrip` TRUE rakh kar `bReset` | Alarm wapas aa jaye, fault abhi hai |
| 5 | `bPumpTrip` FALSE, phir `bReset` TRUE | `bAlarm` FALSE |
| 6 | `bStart` | Dono phir chalu |

### Khud karo

1. `FB_SimMotor` banao jo sirf `_bCmdRun` follow kare aur koi output na de. Group me add karo. **Dekho ki `FB_ActuatorGroup` me ek line bhi nahi badalni padi.**
2. `FB_VfdMotor` me `Stop` override karo jo `SUPER^.Stop()` call kare aur stops ginta rahe.
3. `I_SpeedControl` naam ka doosra interface banao jisme `Speed` property ho, aur ise sirf `FB_VfdMotor` par lagao.

## OOP ki common galtiyan

| Galti | Kya hota hai |
|---|---|
| `Cyclic()` har cycle call nahi kiya | Outputs update nahi hote |
| Interface variable khali hai aur method call kiya | PLC crash. Pehle `<> 0` check karo |
| `Add` ko har cycle call kiya | List turant bhar jati hai |
| Method ke `VAR` me timer ya counter rakha | Har call par reset |
| Child me parent ka method override kiya, `SUPER^` bhool gaye | Parent ka kaam chhoot gaya |
| Method call kiya aur socha body bhi chalegi | Body alag se call karni padti hai |

## OOP kab use karein?

- **Haan:** Same type ke bahut devices, reusable library, simulation vs real hardware.
- **Nahi:** Chhoti machine jahan 3 motors hain. Simple FB kaafi hai.
- 2 level se zyada inheritance mat banao. Interface aur composition (FB ke andar FB) zyada saaf rehta hai.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/21-object-oriented-programming/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 20. Pointers aur references](20-pointers-and-references.md) | [Saare chapters](README.md) | [22. FB_init, FB_exit aur Online Change →](22-fb-init-and-online-change.md)
