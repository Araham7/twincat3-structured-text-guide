# 34. All keywords in one place

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/34-keywords.md) · Part 5: Becoming a Professional

**On this page:**

- [Rules for keywords](#rules-for-keywords)
- [A to Z list](#a-to-z-list)
- [Program building blocks](#program-building-blocks)
- [Variable declaration](#variable-declaration)
- [Data types](#data-types)
- [Fixed values](#fixed-values)
- [Decisions and loops](#decisions-and-loops)
- [Logic and bit operators](#logic-and-bit-operators)
- [Selection operators](#selection-operators)
- [Maths](#maths)
- [Memory and addresses](#memory-and-addresses)
- [Object-oriented programming](#object-oriented-programming)
- [Error handling and information](#error-handling-and-information)
- [Words for graphical languages](#words-for-graphical-languages)
- [Instruction List (IL) keywords](#instruction-list-il-keywords)
- [Other reserved words](#other-reserved-words)
- [Conversion words](#conversion-words)
- [Not keywords, but do not reuse them](#not-keywords-but-do-not-reuse-them)
- [Keywords in a real program](#keywords-in-a-real-program)
- [Quiz](#quiz)

---

A **keyword** is a word that already has a fixed meaning in TwinCAT, such as `IF` or `BOOL`. This chapter collects all of them in one place: **180 words**, each with its meaning, a short example and, where the guide covers it further, a link to that chapter. A `-` in the last column means the word is described only here.

It contains every word from Beckhoff's official keyword list, plus the other words of the language that you will meet in TwinCAT code (for example the OOP words and the operators that start with `__`).

> **Looking for one word?** Use **Ctrl+F** on a computer, or **Find in page** in the browser menu on a phone.

---

## Rules for keywords

1. **A keyword cannot be a variable name.** TwinCAT marks it with a red wavy line.
2. **Write keywords in capital letters:** `IF`, not `if`. This is Beckhoff's rule, and it makes code easier to read.
3. **Do not start your own names with `__`** (two underscores). TwinCAT uses them for its own words.

> **Careful:** some keywords are very short and easy to use by accident: `S`, `R`, `ST`, `LD`, `LE`, `AT`, `BY`, `DO`, `OF`, `TO`, `DT`. A variable named `R` for "radius" does not work. Write `fRadius`.

| Wrong | Why | Correct |
|---|---|---|
| `R : REAL;` | `R` is a keyword | `fRadius : REAL;` |
| `Time : TIME;` | capital or small letters make no difference | `tDelay : TIME;` |
| `Max : INT;` | `MAX` is an operator | `nMax : INT;` |

With the [naming prefixes](05-variables.md) (`b`, `n`, `f`...) this problem almost never happens.

## A to Z list

| | Keywords |
|---|---|
| **A** | `ABS`, `ABSTRACT`, `ACOS`, `ACTION`, `ADD`, `ADR`, `AND`, `ANDN`, `AND_THEN`, `ANY`, `ARRAY`, `ASIN`, `AT`, `ATAN` |
| **B** | `BIT`, `BITADR`, `BOOL`, `BY`, `BYTE` |
| **C** | `CAL`, `CALC`, `CALCN`, `CASE`, `CONSTANT`, `CONTINUE`, `COS` |
| **D** | `DATE`, `DATE_AND_TIME`, `DINT`, `DIV`, `DO`, `DT`, `DWORD` |
| **E** | `ELSE`, `ELSIF`, `END_ACTION`, `END_CASE`, `END_FOR`, `END_FUNCTION`, `END_FUNCTION_BLOCK`, `END_IF`, `END_PROGRAM`, `END_REPEAT`, `END_STRUCT`, `END_TYPE`, `END_UNION`, `END_VAR`, `END_WHILE`, `EQ`, `EXIT`, `EXP`, `EXPT`, `EXTENDS` |
| **F** | `FALSE`, `FINAL`, `FOR`, `FUNCTION`, `FUNCTION_BLOCK` |
| **G** | `GE`, `GT` |
| **I** | `IF`, `IMPLEMENTS`, `INDEXOF`, `INT`, `INTERFACE`, `INTERNAL` |
| **J** | `JMP`, `JMPC`, `JMPCN` |
| **L** | `LD`, `LDATE`, `LDN`, `LDT`, `LE`, `LIMIT`, `LINT`, `LN`, `LOG`, `LREAL`, `LT`, `LTIME`, `LTOD`, `LWORD` |
| **M** | `MAX`, `METHOD`, `MIN`, `MOD`, `MOVE`, `MUL`, `MUX` |
| **N** | `NE`, `NOT` |
| **O** | `OF`, `OR`, `ORN`, `OR_ELSE` |
| **P** | `PARAMS`, `PERSISTENT`, `POINTER`, `PRIVATE`, `PROGRAM`, `PROPERTY`, `PROTECTED`, `PUBLIC`, `PVOID` |
| **R** | `R`, `READ_ONLY`, `READ_WRITE`, `REAL`, `REFERENCE`, `REPEAT`, `RET`, `RETAIN`, `RETC`, `RETCN`, `RETURN`, `ROL`, `ROR` |
| **S** | `S`, `SEL`, `SHL`, `SHR`, `SIN`, `SINT`, `SIZEOF`, `SQRT`, `ST`, `STN`, `STRING`, `STRUCT`, `SUB`, `SUPER` |
| **T** | `TAN`, `THEN`, `THIS`, `TIME`, `TIME_OF_DAY`, `TO`, `TOD`, `TRUE`, `TRUNC`, `TRUNC_INT`, `TYPE` |
| **U** | `UDINT`, `UINT`, `ULINT`, `UNION`, `UNTIL`, `USINT` |
| **V** | `VAR`, `VAR_CONFIG`, `VAR_EXTERNAL`, `VAR_GLOBAL`, `VAR_INPUT`, `VAR_INST`, `VAR_IN_OUT`, `VAR_OUTPUT`, `VAR_STAT`, `VAR_TEMP` |
| **W** | `WHILE`, `WORD`, `WSTRING` |
| **X** | `XOR`, `XORN`, `XSIZEOF` |
| **`__`** | `__CATCH`, `__DELETE`, `__ENDTRY`, `__FINALLY`, `__ISVALIDREF`, `__NEW`, `__POSITION`, `__POUNAME`, `__QUERYINTERFACE`, `__QUERYPOINTER`, `__TRY`, `__UXINT`, `__VARINFO`, `__XINT`, `__XWORD` |

## Program building blocks

They create programs, functions and types. In TwinCAT you create most of these with a right-click and **Add**, and TwinCAT writes the first line for you.

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `PROGRAM` | A program. Exists only once and remembers its values. | `PROGRAM MAIN` | [Chapter 14](14-program-function-function-block.md) |
| `FUNCTION` | Calculates something and returns a value. Remembers nothing. | `FUNCTION F_Scale : LREAL` | [Chapter 14](14-program-function-function-block.md) |
| `FUNCTION_BLOCK` | A building block with its own memory. You can create many instances of it. | `FUNCTION_BLOCK FB_Motor` | [Chapter 14](14-program-function-function-block.md) |
| `TYPE`, `END_TYPE` | Defines your own data type. | `TYPE T_Pos : LREAL; END_TYPE` | [Chapter 12](12-struct-enum-union-alias.md) |
| `STRUCT`, `END_STRUCT` | Several variables bundled into one type. | `STRUCT ... END_STRUCT` | [Chapter 12](12-struct-enum-union-alias.md) |
| `UNION`, `END_UNION` | Several variables that share the same memory. | `UNION ... END_UNION` | [Chapter 12](12-struct-enum-union-alias.md) |
| `RETURN` | Leaves the current POU immediately. | `IF bError THEN RETURN; END_IF` | [Chapter 14](14-program-function-function-block.md) |

## Variable declaration

They say **where** a variable lives and **how long** it keeps its value.

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `VAR` | Start of a list of local variables. | `VAR nCount : INT; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `END_VAR` | End of every variable list. | `END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_INPUT` | Values that come in from outside. | `VAR_INPUT bStart : BOOL; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_OUTPUT` | Values that go out. | `VAR_OUTPUT bDone : BOOL; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_IN_OUT` | Works directly on the caller's variable, without a copy. | `VAR_IN_OUT aData : ARRAY[0..9] OF INT; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_GLOBAL` | Global variables, usually in a GVL. | `VAR_GLOBAL nTotal : UDINT; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_TEMP` | Starts fresh in every cycle. | `VAR_TEMP nHelp : INT; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_STAT` | Shared by all instances, like `static` in C. | `VAR_STAT nInstances : INT; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_INST` | A method variable that keeps its value in the FB instance. | `VAR_INST fbTimer : TON; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_EXTERNAL` | Makes a global variable visible in a POU. Not needed in TwinCAT, because globals are visible anyway. | `VAR_EXTERNAL nTotal : UDINT; END_VAR` | - |
| `VAR_CONFIG` | Gives fixed addresses to variables declared with `%I*` or `%Q*`. TwinCAT normally does this for you. | `VAR_CONFIG ... END_VAR` | - |
| `CONSTANT` | The value can never change. | `VAR CONSTANT cMax : INT := 10; END_VAR` | [Chapter 5](05-variables.md) |
| `PERSISTENT` | The value survives a normal restart. | `VAR PERSISTENT nParts : UDINT; END_VAR` | [Chapter 24](24-persistent-data.md) |
| `RETAIN` | The value is kept in special non-volatile memory (NOVRAM). This needs suitable hardware. | `VAR RETAIN nParts : UDINT; END_VAR` | - |
| `AT` | Connects a variable to an address, for example an input or output. | `bStart AT %I* : BOOL;` | [Chapter 17](17-io-mapping.md) |

## Data types

They say **what kind of value** a variable holds. Each one is explained in detail in [Chapter 6](06-data-types.md).

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `BOOL` | `TRUE` or `FALSE` | `bRun : BOOL;` | [Chapter 6](06-data-types.md) |
| `BIT` | A single bit, allowed only inside a `STRUCT` or FB | `bFlag : BIT;` | - |
| `BYTE` | 8 bits | `byLamps : BYTE;` | [Chapter 6](06-data-types.md) |
| `WORD` | 16 bits | `wStatus : WORD;` | [Chapter 6](06-data-types.md) |
| `DWORD` | 32 bits | `dwFlags : DWORD;` | [Chapter 6](06-data-types.md) |
| `LWORD` | 64 bits | `lwFlags : LWORD;` | [Chapter 6](06-data-types.md) |
| `SINT` | Whole number, 8 bit, -128 to 127 | `nTemp : SINT;` | [Chapter 6](06-data-types.md) |
| `USINT` | Whole number, 8 bit, 0 to 255 | `nPercent : USINT;` | [Chapter 6](06-data-types.md) |
| `INT` | Whole number, 16 bit, -32768 to 32767 | `nRaw : INT;` | [Chapter 6](06-data-types.md) |
| `UINT` | Whole number, 16 bit, 0 to 65535 | `nPort : UINT;` | [Chapter 6](06-data-types.md) |
| `DINT` | Whole number, 32 bit, with a sign | `nPos : DINT;` | [Chapter 6](06-data-types.md) |
| `UDINT` | Whole number, 32 bit, never negative | `nTotal : UDINT;` | [Chapter 6](06-data-types.md) |
| `LINT` | Whole number, 64 bit, with a sign | `nBig : LINT;` | [Chapter 6](06-data-types.md) |
| `ULINT` | Whole number, 64 bit, never negative | `nStamp : ULINT;` | [Chapter 6](06-data-types.md) |
| `REAL` | Decimal number, about 7 digits | `fTemp : REAL;` | [Chapter 6](06-data-types.md) |
| `LREAL` | Decimal number, about 15 digits | `fPos : LREAL;` | [Chapter 6](06-data-types.md) |
| `STRING` | Text in single quotes | `sName : STRING(20);` | [Chapter 13](13-strings.md) |
| `WSTRING` | Unicode text in double quotes | `wsText : WSTRING;` | [Chapter 13](13-strings.md) |
| `TIME` | Duration in steps of 1 ms | `tDelay : TIME := T#5S;` | [Chapter 6](06-data-types.md) |
| `LTIME` | Duration in steps of 1 ns | `tPulse : LTIME;` | [Chapter 6](06-data-types.md) |
| `DATE` | Calendar date | `dDay : DATE;` | [Chapter 6](06-data-types.md) |
| `TOD`, `TIME_OF_DAY` | Time on the clock | `tdStart : TOD;` | [Chapter 6](06-data-types.md) |
| `DT`, `DATE_AND_TIME` | Date and clock time | `dtError : DT;` | [Chapter 6](06-data-types.md) |
| `LDATE`, `LTOD`, `LDT` | 64-bit versions, from Build 4026 | `dtNow : LDT;` | [Chapter 6](06-data-types.md) |
| `ARRAY` | Many values of the same type in a row | `aData : ARRAY[0..9] OF INT;` | [Chapter 11](11-arrays.md) |
| `OF` | Belongs to `ARRAY` (and to `CASE`) | `ARRAY[0..9] OF INT` | [Chapter 11](11-arrays.md) |
| `POINTER` | Holds the address of a variable | `pData : POINTER TO INT;` | [Chapter 20](20-pointers-and-references.md) |
| `REFERENCE` | A second name for a variable | `refData : REFERENCE TO INT;` | [Chapter 20](20-pointers-and-references.md) |
| `TO` | Belongs to `POINTER`, `REFERENCE` and `FOR` | `POINTER TO INT` | [Chapter 20](20-pointers-and-references.md) |
| `ANY` | Input that accepts any type (only as `VAR_INPUT` of a function or method) | `anyValue : ANY;` | - |
| `PVOID` | Pointer without a fixed type, like `void*` in C | `pAny : PVOID;` | - |
| `__XINT`, `__UXINT`, `__XWORD` | 32 or 64 bit, depending on the controller | `nSize : __UXINT;` | - |

## Fixed values

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `TRUE` | Yes, on, 1 | `bRun := TRUE;` | [Chapter 6](06-data-types.md) |
| `FALSE` | No, off, 0 | `bRun := FALSE;` | [Chapter 6](06-data-types.md) |

## Decisions and loops

They control **which lines run** and **how often**.

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `IF` | Starts a condition. | `IF bStart THEN` | [Chapter 9](09-if-and-case.md) |
| `THEN` | What happens if the condition is true. | `IF bStart THEN` | [Chapter 9](09-if-and-case.md) |
| `ELSIF` | Another condition if the first one was false. | `ELSIF nMode = 2 THEN` | [Chapter 9](09-if-and-case.md) |
| `ELSE` | Everything else. | `ELSE` | [Chapter 9](09-if-and-case.md) |
| `END_IF` | Ends the `IF`. | `END_IF` | [Chapter 9](09-if-and-case.md) |
| `CASE` | Chooses one of several branches by value. | `CASE nState OF` | [Chapter 9](09-if-and-case.md) |
| `END_CASE` | Ends the `CASE`. | `END_CASE` | [Chapter 9](09-if-and-case.md) |
| `FOR` | Loop with a counter. | `FOR i := 0 TO 9 DO` | [Chapter 10](10-loops.md) |
| `BY` | Step size of the `FOR` loop. | `FOR i := 0 TO 10 BY 2 DO` | [Chapter 10](10-loops.md) |
| `DO` | Starts the body of `FOR` and `WHILE`. | `WHILE nI < 10 DO` | [Chapter 10](10-loops.md) |
| `END_FOR` | Ends the `FOR` loop. | `END_FOR` | [Chapter 10](10-loops.md) |
| `WHILE` | Repeats **while** the condition is true. | `WHILE nI < 10 DO` | [Chapter 10](10-loops.md) |
| `END_WHILE` | Ends the `WHILE` loop. | `END_WHILE` | [Chapter 10](10-loops.md) |
| `REPEAT` | Loop that runs at least once. | `REPEAT` | [Chapter 10](10-loops.md) |
| `UNTIL` | Stops the `REPEAT` loop when the condition becomes true. | `UNTIL nI >= 10` | [Chapter 10](10-loops.md) |
| `END_REPEAT` | Ends the `REPEAT` loop. | `END_REPEAT` | [Chapter 10](10-loops.md) |
| `EXIT` | Leaves the loop, like `break` in C. | `EXIT;` | [Chapter 10](10-loops.md) |
| `CONTINUE` | Skips to the next round of the loop. | `CONTINUE;` | [Chapter 10](10-loops.md) |

## Logic and bit operators

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `AND` | True if all are true. Also works on bits. | `bA AND bB` | [Chapter 7](07-operators.md) |
| `OR` | True if at least one is true. Also works on bits. | `bA OR bB` | [Chapter 7](07-operators.md) |
| `XOR` | True if both are different. Also works on bits. | `bA XOR bB` | [Chapter 7](07-operators.md) |
| `NOT` | Turns the value around. Also works on bits. | `NOT bA` | [Chapter 7](07-operators.md) |
| `AND_THEN` | `AND` that skips the right side if the left one is false. | `(p <> 0) AND_THEN (p^ > 1)` | [Chapter 7](07-operators.md) |
| `OR_ELSE` | `OR` that skips the right side if the left one is true. | `(n = 0) OR_ELSE (100 / n > 5)` | [Chapter 7](07-operators.md) |
| `SHL` | Shifts bits to the left. | `SHL(byA, 1)` | [Chapter 7](07-operators.md) |
| `SHR` | Shifts bits to the right. | `SHR(byA, 1)` | [Chapter 7](07-operators.md) |
| `ROL` | Rotates bits to the left; nothing is lost. | `ROL(byA, 1)` | [Chapter 7](07-operators.md) |
| `ROR` | Rotates bits to the right; nothing is lost. | `ROR(byA, 1)` | [Chapter 7](07-operators.md) |

## Selection operators

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `SEL` | Picks 1 of 2 values. The FALSE value comes first. | `SEL(bFast, 10, 50)` | [Chapter 7](07-operators.md) |
| `MUX` | Picks 1 of many values by number. | `MUX(nIdx, 10, 20, 30)` | [Chapter 7](07-operators.md) |
| `MIN` | The smaller value. | `MIN(5, 9)` | [Chapter 7](07-operators.md) |
| `MAX` | The larger value. | `MAX(5, 9)` | [Chapter 7](07-operators.md) |
| `LIMIT` | Keeps a value between a minimum and a maximum. | `LIMIT(0, nX, 100)` | [Chapter 7](07-operators.md) |

## Maths

Angles are always in **radians**, as in C.

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `MOD` | Remainder of a division. | `17 MOD 5` | [Chapter 7](07-operators.md) |
| `EXPT` | Power: 2.0 to the power of 3.0 is 8.0. | `EXPT(2.0, 3.0)` | [Chapter 7](07-operators.md) |
| `ABS` | Removes the minus sign. | `ABS(-5)` | [Chapter 7](07-operators.md) |
| `SQRT` | Square root. | `SQRT(16.0)` | [Chapter 7](07-operators.md) |
| `SIN` | Sine. | `SIN(fAngle)` | - |
| `COS` | Cosine. | `COS(fAngle)` | - |
| `TAN` | Tangent. | `TAN(fAngle)` | - |
| `ASIN` | Inverse sine: from the ratio back to the angle. | `ASIN(0.5)` | - |
| `ACOS` | Inverse cosine. | `ACOS(0.5)` | - |
| `ATAN` | Inverse tangent. | `ATAN(1.0)` | - |
| `LN` | Natural logarithm (base e). | `LN(fX)` | - |
| `LOG` | Logarithm with base 10. | `LOG(100.0)` | - |
| `EXP` | e to the power of x. | `EXP(1.0)` | - |
| `TRUNC` | Cuts off the decimal part, result `DINT`. | `TRUNC(2.7)` | [Chapter 8](08-type-conversion.md) |
| `TRUNC_INT` | Cuts off the decimal part, result `INT`. | `TRUNC_INT(2.7)` | - |

## Memory and addresses

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `ADR` | Address of a variable, like `&x` in C. | `pData := ADR(nValue);` | [Chapter 20](20-pointers-and-references.md) |
| `BITADR` | Bit offset of a variable that has a fixed address. Rarely needed. | `BITADR(bInput)` | - |
| `SIZEOF` | Size in bytes. | `SIZEOF(aData)` | [Chapter 20](20-pointers-and-references.md) |
| `XSIZEOF` | Like `SIZEOF`; the result type fits the controller (32 or 64 bit). | ` result type controller ke hisaab se (32 ya 64 bit).;XSIZEOF(aData)` | - |
| `INDEXOF` | An old operator. TwinCAT 3 uses `ADR` instead. | - | - |
| `__NEW` | Creates memory while the program runs, like `malloc`. | `pBuf := __NEW(INT, 100);` | [Chapter 20](20-pointers-and-references.md) |
| `__DELETE` | Frees memory from `__NEW` and sets the pointer to 0. | `__DELETE(pBuf);` | [Chapter 20](20-pointers-and-references.md) |
| `__ISVALIDREF` | Checks whether a reference is valid. | `__ISVALIDREF(refMotor)` | [Chapter 20](20-pointers-and-references.md) |

## Object-oriented programming

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `METHOD` | A function that belongs to an FB. | `METHOD PUBLIC Start : BOOL` | [Chapter 21](21-object-oriented-programming.md) |
| `PROPERTY` | Looks like a variable, but runs `Get` and `Set` code. | `PROPERTY Speed : LREAL` | [Chapter 21](21-object-oriented-programming.md) |
| `INTERFACE` | A contract: which methods an FB must have. | `INTERFACE I_Actuator` | [Chapter 21](21-object-oriented-programming.md) |
| `IMPLEMENTS` | The FB fulfils an interface. | `FUNCTION_BLOCK FB_A IMPLEMENTS I_A` | [Chapter 21](21-object-oriented-programming.md) |
| `EXTENDS` | Inherits from another FB, struct or interface. | `FUNCTION_BLOCK FB_B EXTENDS FB_A` | [Chapter 21](21-object-oriented-programming.md) |
| `THIS` | Pointer to the FB's own instance. | `THIS^.Stop();` | [Chapter 21](21-object-oriented-programming.md) |
| `SUPER` | Pointer to the parent FB. | `SUPER^.Reset();` | [Chapter 21](21-object-oriented-programming.md) |
| `PUBLIC` | Everyone may call it. | `METHOD PUBLIC Start` | [Chapter 21](21-object-oriented-programming.md) |
| `PRIVATE` | Only the FB itself may call it. | `METHOD PRIVATE Check` | [Chapter 21](21-object-oriented-programming.md) |
| `PROTECTED` | The FB and its children may call it. | `METHOD PROTECTED SetError` | [Chapter 21](21-object-oriented-programming.md) |
| `INTERNAL` | Only usable inside the same library. | `METHOD INTERNAL Help` | [Chapter 21](21-object-oriented-programming.md) |
| `FINAL` | Cannot be overridden or extended. | `METHOD FINAL Stop` | [Chapter 21](21-object-oriented-programming.md) |
| `ABSTRACT` | Has no code of its own; a child must write it. | ` child ko likhna padta hai.;METHOD ABSTRACT Cyclic` | [Chapter 21](21-object-oriented-programming.md) |
| `__QUERYINTERFACE` | Asks at runtime whether an object also has another interface. | `__QUERYINTERFACE(ipA, ipB)` | - |
| `__QUERYPOINTER` | Gets a pointer to the FB behind an interface. | `__QUERYPOINTER(ipA, pFb)` | - |

## Error handling and information

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `__TRY` | Start of code that might fail. | `__TRY` | [Chapter 26](26-error-handling.md) |
| `__CATCH` | Runs if an exception occurred. | `__CATCH(exc)` | [Chapter 26](26-error-handling.md) |
| `__FINALLY` | Runs in any case. | `__FINALLY` | [Chapter 26](26-error-handling.md) |
| `__ENDTRY` | Ends the block. | `__ENDTRY` | [Chapter 26](26-error-handling.md) |
| `__VARINFO` | Information about a variable, such as its name and type. | `__VARINFO(nCount)` | - |
| `__POUNAME` | Name of the current POU as text (from Build 4026). | `sName := __POUNAME();` | - |
| `__POSITION` | Position (line number) in the code (from Build 4026). | `sPos := __POSITION();` | - |

## Words for graphical languages

These belong to FBD, LD and IL. **In ST you use the symbol.** They are still reserved, so you cannot use them as names.

| Keyword | Meaning | Example | More |
|---|---|---|---|
| `ADD` | Add; in ST `+` | ` ST me `+`;nA + nB` | [Chapter 7](07-operators.md) |
| `SUB` | Subtract; in ST `-` | ` ST me `-`;nA - nB` | [Chapter 7](07-operators.md) |
| `MUL` | Multiply; in ST `*` | ` ST me `*`;nA * nB` | [Chapter 7](07-operators.md) |
| `DIV` | Divide; in ST `/` | ` ST me `/`;nA / nB` | [Chapter 7](07-operators.md) |
| `MOVE` | Copy a value; in ST `:=` | ` ST me `:=`;nA := nB;` | [Chapter 7](07-operators.md) |
| `EQ` | Equal; in ST `=` | ` ST me `=`;nA = nB` | [Chapter 7](07-operators.md) |
| `NE` | Not equal; in ST `<>` | ` ST me `<>`;nA <> nB` | [Chapter 7](07-operators.md) |
| `LT` | Less than; in ST `<` | ` ST me `<`;nA < nB` | [Chapter 7](07-operators.md) |
| `LE` | Less than or equal; in ST `<=` | ` ST me `<=`;nA <= nB` | [Chapter 7](07-operators.md) |
| `GT` | Greater than; in ST `>` | ` ST me `>`;nA > nB` | [Chapter 7](07-operators.md) |
| `GE` | Greater than or equal; in ST `>=` | ` ST me `>=`;nA >= nB` | [Chapter 7](07-operators.md) |

## Instruction List (IL) keywords

IL is an older PLC language that looks like assembler. **You do not use these words in ST**, but they are reserved everywhere.

| Keyword | Meaning in IL |
|---|---|
| `LD` | Load a value |
| `LDN` | Load the negated value |
| `ST` | Store the result |
| `STN` | Store the negated result |
| `S` | Set to TRUE |
| `R` | Reset to FALSE |
| `ANDN` | AND with the negated value |
| `ORN` | OR with the negated value |
| `XORN` | XOR with the negated value |
| `CAL` | Call an FB |
| `CALC` | Call if the result is TRUE |
| `CALCN` | Call if the result is FALSE |
| `JMP` | Jump to a label |
| `JMPC` | Jump if TRUE |
| `JMPCN` | Jump if FALSE |
| `RET` | Return |
| `RETC` | Return if TRUE |
| `RETCN` | Return if FALSE |

## Other reserved words

| Keyword | Note |
|---|---|
| `ACTION`, `END_ACTION` | Used in the export format for actions |
| `END_PROGRAM`, `END_FUNCTION`, `END_FUNCTION_BLOCK` | Used in the export format. In the TwinCAT editor you do **not** write them |
| `PARAMS`, `READ_ONLY`, `READ_WRITE` | Reserved by TwinCAT. You do not need them in normal ST code |

## Conversion words

There are too many of these to list one by one, but they all follow two patterns. Details are in [Chapter 8](08-type-conversion.md).

| Pattern | Examples |
|---|---|
| `FROM_TO_TARGET` | `INT_TO_REAL`, `DINT_TO_INT`, `REAL_TO_STRING`, `BYTE_TO_WORD`, `TIME_TO_UDINT` |
| `TO_TARGET` | `TO_INT`, `TO_LREAL`, `TO_STRING` |

## Not keywords, but do not reuse them

These come from libraries. TwinCAT does not reserve them, but if you use one as your own name, everyone who reads the code gets confused.

| Library | Names | More |
|---|---|---|
| `Tc2_Standard` | `TON`, `TOF`, `TP`, `R_TRIG`, `F_TRIG`, `CTU`, `CTD`, `CTUD`, `SR`, `RS` | [Chapter 16](16-timers-counters-edge-detection.md) |
| `Tc2_Standard` | `LEN`, `LEFT`, `RIGHT`, `MID`, `CONCAT`, `FIND`, `INSERT`, `DELETE`, `REPLACE` | [Chapter 13](13-strings.md) |
| `Tc2_System` | `MEMCPY`, `MEMSET`, `ADSLOGSTR` | [Chapter 20](20-pointers-and-references.md) |
| `Tc2_MC2` | `MC_Power`, `MC_MoveAbsolute`, `AXIS_REF` | [Chapter 27](27-motion-control.md) |

## Keywords in a real program

`PROGRAM`, `VAR`, `CONSTANT`, `ARRAY`, `FOR`, `IF`, `CONTINUE` and the type names are all keywords here. `TON` and its inputs `IN` and `PT` are not; they come from a library:

```iecst
PROGRAM P_KeywordDemo
VAR CONSTANT
    cMaxParts : INT := 10;
END_VAR
VAR
    fbTimer : TON;
    aParts  : ARRAY[0..9] OF INT;
    i       : INT;
    nSum    : DINT;
    bStart  : BOOL;
    bFull   : BOOL;
END_VAR
// ---------- Implementation ----------
fbTimer(IN := bStart AND NOT bFull, PT := T#2S);

nSum := 0;
FOR i := 0 TO 9 BY 1 DO
    IF aParts[i] < 0 THEN
        CONTINUE;
    END_IF
    nSum := nSum + aParts[i];
END_FOR

bFull := nSum >= cMaxParts;
```

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/34-keywords/~quiz). You see at once whether an answer is right, and why.

---

[← 33. 8-week learning plan](33-learning-plan.md) | [All chapters](README.md) | [35. References →](35-references.md)
