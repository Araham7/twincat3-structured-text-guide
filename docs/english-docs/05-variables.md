# 5. Variables

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/05-variables.md) · Part 1: Foundation

In C you write `int x = 5;`. In ST **the name comes first and the type after it**:

```iecst
VAR
    nCount    : INT := 5;       // int16_t nCount = 5;
    fSpeed    : LREAL := 12.5;  // double fSpeed = 12.5;
    bRunning  : BOOL;           // default FALSE
END_VAR
```

If you give no initial value, a variable starts as **0 / FALSE / an empty string**. You do not get garbage values as in C.

## How to read a declaration

```iecst
VAR
    fMotorSpeed : LREAL := 100.0;   // rpm
END_VAR
```

| Part | Here | Meaning |
|---|---|---|
| Prefix | `f` | Tells you the data type (`f` = floating point) |
| Name | `MotorSpeed` | Tells you what the variable is for |
| `:` | `:` | Separates the name from the type |
| Type | `LREAL` | Data type |
| `:=` value | `100.0` | Initial value (optional) |
| `;` | `;` | Ends the declaration (required) |
| Comment | `// rpm` | Unit or purpose (optional, but useful) |

## Why do names start with `b`, `n`, `f`...?

You will see names like `bRunning`, `nCount` and `fSpeed` everywhere in TwinCAT code. The first letters are a **prefix that shows the data type**. Beckhoff recommends this style in its PLC programming conventions, and this guide follows it too.

**It is a convention, not a rule of the language.** The compiler also accepts `Running` or `speed`. The prefix is there to help people:

```iecst
IF bStart AND (nCount > 10) THEN    // you can see at once: BOOL, integer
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

The full list is in [Chapter 29: Naming and coding style](29-naming-and-coding-style.md).

**How to build a name:**

1. Write the prefix in lowercase: `f`
2. Start each word after it with a capital letter: `MotorSpeed`
3. Put them together: `fMotorSpeed`

**Three notations are common in industry:**

| Notation | BOOL | INT | REAL |
|---|---|---|---|
| Hungarian | `bMotorRunning` | `nCounter` | `rSpeed` |
| Type and width | `xMotorRunning` | `i16Counter` | `f32Speed` |
| Suffix | `MotorRunning_Bool` | `Counter_Int` | `Speed_Real` |

All three are correct. Choose one for the whole project and never mix them. This guide uses Hungarian names as Beckhoff does, with `f` for `REAL` and `LREAL`.

The code editor of the [digital book](https://araham7.github.io/twincat3-structured-text-guide/) helps you: write `Start : BOOL` and it offers these three names. The one you choose is changed everywhere in the program. It also adds a start value, for example `:= FALSE`. TwinCAT itself does neither; there, a variable without a start value begins with 0, `FALSE` or an empty text.

> **Do not mix these up:** `ST_Motor` (capital prefix with an underscore) is a **type**. `stMotor` (lowercase prefix) is a **variable** of that type. The same goes for `FB_Motor` and `fbMotor`, and for `E_State` and `eState`.

You will also see other styles, for example `iCount` or `xStart`, in older projects and on other PLC brands. When you work in an existing project, follow the style it already uses.

## Rules the compiler does enforce

| Rule | Wrong | Correct |
|---|---|---|
| Only letters, digits and `_` | `motor-speed` | `fMotorSpeed` |
| No digit at the start | `2ndMotor` | `bMotor2` |
| No spaces | `motor speed` | `fMotorSpeed` |
| No keywords as names | `INT`, `IF` | `nValue` |

- Upper and lower case do not matter: `nCount` and `NCOUNT` are the same variable.
- Avoid `__` (double underscore) in names, because TwinCAT uses it internally.

## Constants

```iecst
VAR CONSTANT
    cMaxSpeed  : LREAL := 1500.0;
    cNumMotors : INT   := 4;
END_VAR
VAR
    aSpeed : ARRAY[1..cNumMotors] OF LREAL;  // array size from a constant
END_VAR
```

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/05-variables/~quiz). You see at once whether an answer is right, and why.

---

[← 4. Comments](04-comments.md) | [All chapters](README.md) | [6. Data types, one by one →](06-data-types.md)
