# 5. Variables

**🌐 Language:** [English](../english-docs/05-variables.md) | **Hinglish** · Part 1: Foundation

C me `int x = 5;`, ST me **naam pehle, type baad me**:

```iecst
VAR
    nCount    : INT := 5;       // int16_t nCount = 5;
    fSpeed    : LREAL := 12.5;  // double fSpeed = 12.5;
    bRunning  : BOOL;           // default FALSE
END_VAR
```

Initial value na do to variable **0 / FALSE / empty string** se start hota hai. C ki tarah garbage nahi aata.

## Declaration ko kaise padhein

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

## Naam `b`, `n`, `f`... se kyun shuru hote hain?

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

Poori list [Chapter 29: Naming aur coding style](29-naming-and-coding-style.md) me hai.

**Naam kaise banayein:**

1. Prefix chhote letters me likho: `f`
2. Uske baad har word capital letter se shuru karo: `MotorSpeed`
3. Dono jodo: `fMotorSpeed`

**Industry me teen notation chalte hain:**

| Notation | BOOL | INT | REAL |
|---|---|---|---|
| Hungarian | `bMotorRunning` | `nCounter` | `rSpeed` |
| Type aur width | `xMotorRunning` | `i16Counter` | `f32Speed` |
| Suffix | `MotorRunning_Bool` | `Counter_Int` | `Speed_Real` |

Teeno sahi hain. Poore project ke liye ek chuno, mix mat karo. Ye guide Beckhoff ki tarah Hungarian use karti hai, `REAL` aur `LREAL` ke liye `f` ke saath.

[Digital book](https://araham7.github.io/twincat3-structured-text-guide/) ka code editor madad karta hai: `Start : BOOL` likho, wo yahi teen naam dikhata hai. Jo chunoge, wo program me har jagah badal jata hai. Shuru ki value bhi khud jud jaati hai, jaise `:= FALSE`. TwinCAT khud ye dono nahi karta; wahan bina value wala variable 0, `FALSE` ya khaali text se shuru hota hai.

> **Inme confuse mat hona:** `ST_Motor` (capital prefix + underscore) ek **type** hai. `stMotor` (chhota prefix) us type ka **variable** hai. Same baat `FB_Motor` aur `fbMotor`, aur `E_State` aur `eState` ke liye bhi hai.

Purane projects aur doosre PLC brands me `iCount` ya `xStart` jaise style bhi dikhenge. Kisi existing project me kaam karo to wahan jo style pehle se hai wahi follow karo.

## Wo rules jo compiler sach me check karta hai

| Rule | Galat | Sahi |
|---|---|---|
| Sirf letters, digits aur `_` | `motor-speed` | `fMotorSpeed` |
| Digit se shuru nahi | `2ndMotor` | `bMotor2` |
| Space nahi | `motor speed` | `fMotorSpeed` |
| Keyword ko naam nahi bana sakte | `INT`, `IF` | `nValue` |

- Capital aur small letter se fark nahi padta: `nCount` aur `NCOUNT` ek hi variable hain.
- Naam me `__` (double underscore) mat use karo, TwinCAT ise andar se use karta hai.

## Constants

```iecst
VAR CONSTANT
    cMaxSpeed  : LREAL := 1500.0;
    cNumMotors : INT   := 4;
END_VAR
VAR
    aSpeed : ARRAY[1..cNumMotors] OF LREAL;  // constant se array size
END_VAR
```

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/05-variables/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 4. Comments](04-comments.md) | [Saare chapters](README.md) | [6. Data types: ek-ek karke →](06-data-types.md)
