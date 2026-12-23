# 34. Saare keywords ek jagah

**🌐 Language:** [English](../english-docs/34-keywords.md) | **Hinglish** · Part 5: Professional Banna

**Is chapter me:**

- [Keywords ke rules](#keywords-ke-rules)
- [A se Z list](#a-se-z-list)
- [Program ke building blocks](#program-ke-building-blocks)
- [Variable declaration](#variable-declaration)
- [Data types](#data-types)
- [Fixed values](#fixed-values)
- [Decisions aur loops](#decisions-aur-loops)
- [Logic aur bit operators](#logic-aur-bit-operators)
- [Selection operators](#selection-operators)
- [Maths](#maths)
- [Memory aur address](#memory-aur-address)
- [Object-Oriented Programming](#object-oriented-programming)
- [Error handling aur information](#error-handling-aur-information)
- [Graphical languages ke words](#graphical-languages-ke-words)
- [Instruction List (IL) ke keywords](#instruction-list-il-ke-keywords)
- [Baaki reserved words](#baaki-reserved-words)
- [Conversion words](#conversion-words)
- [Keyword nahi, par ye naam mat rakhna](#keyword-nahi-par-ye-naam-mat-rakhna)
- [Asli program me keywords](#asli-program-me-keywords)
- [Quiz](#quiz)

---

**Keyword** wo word hai jiska TwinCAT me pehle se ek fixed matlab hai, jaise `IF` ya `BOOL`. Is chapter me sab ek jagah hain: **180 words**, har ek ka matlab, chhota example, aur jahan guide me aur bataya hai us chapter ka link. Aakhri column me `-` ka matlab hai ki wo word sirf yahin bataya gaya hai.

Isme Beckhoff ki official keyword list ka har word hai, aur language ke baaki words bhi jo TwinCAT code me milenge (jaise OOP wale words aur `__` se shuru hone wale operators).

> **Koi ek word dhundhna hai?** Computer par **Ctrl+F** dabao, phone par browser menu me **Find in page**.

---

## Keywords ke rules

1. **Keyword ko variable ka naam nahi bana sakte.** TwinCAT uske neeche laal lehardar line dikhata hai.
2. **Keywords capital letters me likho:** `IF`, `if` nahi. Ye Beckhoff ka rule hai, aur code padhna aasaan hota hai.
3. **Apne naam `__` se shuru mat karo** (do underscore). TwinCAT ise apne words ke liye use karta hai.

> **Dhyan do:** kuch keywords bahut chhote hain aur galti se use ho jate hain: `S`, `R`, `ST`, `LD`, `LE`, `AT`, `BY`, `DO`, `OF`, `TO`, `DT`. "Radius" ke liye `R` naam ka variable nahi chalega. `fRadius` likho.

| Galat | Kyun | Sahi |
|---|---|---|
| `R : REAL;` | `R` keyword hai | `fRadius : REAL;` |
| `Time : TIME;` | capital ya small letter se fark nahi padta | `tDelay : TIME;` |
| `Max : INT;` | `MAX` operator hai | `nMax : INT;` |

[Naming prefix](05-variables.md) (`b`, `n`, `f`...) use karoge to ye problem lagbhag kabhi nahi aayegi.

## A se Z list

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

## Program ke building blocks

Inse program, function aur types bante hain. TwinCAT me ye zyadatar right click > **Add** se bante hain, aur pehli line TwinCAT khud likh deta hai.

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `PROGRAM` | Ek program. Sirf ek hi hota hai aur values yaad rakhta hai. | `PROGRAM MAIN` | [Chapter 14](14-program-function-function-block.md) |
| `FUNCTION` | Kuch calculate karke value lautata hai. Kuch yaad nahi rakhta. | `FUNCTION F_Scale : LREAL` | [Chapter 14](14-program-function-function-block.md) |
| `FUNCTION_BLOCK` | Apni memory wala block. Iske kai instance bana sakte ho. | `FUNCTION_BLOCK FB_Motor` | [Chapter 14](14-program-function-function-block.md) |
| `TYPE`, `END_TYPE` | Apna data type banata hai. | `TYPE T_Pos : LREAL; END_TYPE` | [Chapter 12](12-struct-enum-union-alias.md) |
| `STRUCT`, `END_STRUCT` | Kai variables ek type me bandhe hue. | `STRUCT ... END_STRUCT` | [Chapter 12](12-struct-enum-union-alias.md) |
| `UNION`, `END_UNION` | Kai variables jo same memory share karte hain. | `UNION ... END_UNION` | [Chapter 12](12-struct-enum-union-alias.md) |
| `RETURN` | Current POU se turant bahar nikalta hai. | `IF bError THEN RETURN; END_IF` | [Chapter 14](14-program-function-function-block.md) |

## Variable declaration

Ye batate hain ki variable **kahan** rehta hai aur value **kab tak** yaad rakhta hai.

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `VAR` | Local variables ki list ki shuruaat. | `VAR nCount : INT; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `END_VAR` | Har variable list ka end. | `END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_INPUT` | Bahar se andar aane wali values. | `VAR_INPUT bStart : BOOL; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_OUTPUT` | Bahar jane wali values. | `VAR_OUTPUT bDone : BOOL; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_IN_OUT` | Caller ke variable par seedha kaam karta hai, copy nahi banti. | `VAR_IN_OUT aData : ARRAY[0..9] OF INT; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_GLOBAL` | Global variables, aam taur par GVL me. | `VAR_GLOBAL nTotal : UDINT; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_TEMP` | Har cycle me naye sire se shuru. | `VAR_TEMP nHelp : INT; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_STAT` | Saare instances me shared, C ke `static` jaisa. | `VAR_STAT nInstances : INT; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_INST` | Method ka variable jo FB instance me value yaad rakhta hai. | `VAR_INST fbTimer : TON; END_VAR` | [Chapter 15](15-variable-scopes.md) |
| `VAR_EXTERNAL` | Global variable ko POU me dikhata hai. TwinCAT me zaroorat nahi, global waise hi dikhte hain. | `VAR_EXTERNAL nTotal : UDINT; END_VAR` | - |
| `VAR_CONFIG` | `%I*` ya `%Q*` wale variables ko fixed address deta hai. Aam taur par TwinCAT khud kar deta hai. | `VAR_CONFIG ... END_VAR` | - |
| `CONSTANT` | Value kabhi nahi badal sakti. | `VAR CONSTANT cMax : INT := 10; END_VAR` | [Chapter 5](05-variables.md) |
| `PERSISTENT` | Normal restart ke baad bhi value bachti hai. | `VAR PERSISTENT nParts : UDINT; END_VAR` | [Chapter 24](24-persistent-data.md) |
| `RETAIN` | Value special non-volatile memory (NOVRAM) me rehti hai. Iske liye sahi hardware chahiye. | `VAR RETAIN nParts : UDINT; END_VAR` | - |
| `AT` | Variable ko address se jodta hai, jaise input ya output. | `bStart AT %I* : BOOL;` | [Chapter 17](17-io-mapping.md) |

## Data types

Ye batate hain ki variable me **kis tarah ki value** hai. [Chapter 6](06-data-types.md) me har ek detail me hai.

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `BOOL` | `TRUE` ya `FALSE` | `bRun : BOOL;` | [Chapter 6](06-data-types.md) |
| `BIT` | Sirf ek bit, sirf `STRUCT` ya FB ke andar | `bFlag : BIT;` | - |
| `BYTE` | 8 bits | `byLamps : BYTE;` | [Chapter 6](06-data-types.md) |
| `WORD` | 16 bits | `wStatus : WORD;` | [Chapter 6](06-data-types.md) |
| `DWORD` | 32 bits | `dwFlags : DWORD;` | [Chapter 6](06-data-types.md) |
| `LWORD` | 64 bits | `lwFlags : LWORD;` | [Chapter 6](06-data-types.md) |
| `SINT` | Poora number, 8 bit, -128 se 127 | `nTemp : SINT;` | [Chapter 6](06-data-types.md) |
| `USINT` | Poora number, 8 bit, 0 se 255 | `nPercent : USINT;` | [Chapter 6](06-data-types.md) |
| `INT` | Poora number, 16 bit, -32768 se 32767 | `nRaw : INT;` | [Chapter 6](06-data-types.md) |
| `UINT` | Poora number, 16 bit, 0 se 65535 | `nPort : UINT;` | [Chapter 6](06-data-types.md) |
| `DINT` | Poora number, 32 bit, negative bhi | `nPos : DINT;` | [Chapter 6](06-data-types.md) |
| `UDINT` | Poora number, 32 bit, negative nahi | `nTotal : UDINT;` | [Chapter 6](06-data-types.md) |
| `LINT` | Poora number, 64 bit, negative bhi | `nBig : LINT;` | [Chapter 6](06-data-types.md) |
| `ULINT` | Poora number, 64 bit, negative nahi | `nStamp : ULINT;` | [Chapter 6](06-data-types.md) |
| `REAL` | Decimal number, lagbhag 7 digits | `fTemp : REAL;` | [Chapter 6](06-data-types.md) |
| `LREAL` | Decimal number, lagbhag 15 digits | `fPos : LREAL;` | [Chapter 6](06-data-types.md) |
| `STRING` | Text, single quotes me | `sName : STRING(20);` | [Chapter 13](13-strings.md) |
| `WSTRING` | Unicode text, double quotes me | `wsText : WSTRING;` | [Chapter 13](13-strings.md) |
| `TIME` | Kitni der, 1 ms ke step me | `tDelay : TIME := T#5S;` | [Chapter 6](06-data-types.md) |
| `LTIME` | Kitni der, 1 ns ke step me | `tPulse : LTIME;` | [Chapter 6](06-data-types.md) |
| `DATE` | Tareekh | `dDay : DATE;` | [Chapter 6](06-data-types.md) |
| `TOD`, `TIME_OF_DAY` | Ghadi ka time | `tdStart : TOD;` | [Chapter 6](06-data-types.md) |
| `DT`, `DATE_AND_TIME` | Tareekh aur ghadi ka time | `dtError : DT;` | [Chapter 6](06-data-types.md) |
| `LDATE`, `LTOD`, `LDT` | 64-bit version, Build 4026 se | `dtNow : LDT;` | [Chapter 6](06-data-types.md) |
| `ARRAY` | Same type ki kai values ek line me | `aData : ARRAY[0..9] OF INT;` | [Chapter 11](11-arrays.md) |
| `OF` | `ARRAY` (aur `CASE`) ke saath aata hai | `ARRAY[0..9] OF INT` | [Chapter 11](11-arrays.md) |
| `POINTER` | Variable ka address rakhta hai | `pData : POINTER TO INT;` | [Chapter 20](20-pointers-and-references.md) |
| `REFERENCE` | Variable ka doosra naam | `refData : REFERENCE TO INT;` | [Chapter 20](20-pointers-and-references.md) |
| `TO` | `POINTER`, `REFERENCE` aur `FOR` ke saath aata hai | `POINTER TO INT` | [Chapter 20](20-pointers-and-references.md) |
| `ANY` | Koi bhi type lene wala input (sirf function ya method ke `VAR_INPUT` me) | `anyValue : ANY;` | - |
| `PVOID` | Bina fixed type ka pointer, C ke `void*` jaisa | `pAny : PVOID;` | - |
| `__XINT`, `__UXINT`, `__XWORD` | Controller ke hisaab se 32 ya 64 bit | `nSize : __UXINT;` | - |

## Fixed values

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `TRUE` | Haan, ON, 1 | `bRun := TRUE;` | [Chapter 6](06-data-types.md) |
| `FALSE` | Nahi, OFF, 0 | `bRun := FALSE;` | [Chapter 6](06-data-types.md) |

## Decisions aur loops

Ye tay karte hain ki **kaunsi lines chalengi** aur **kitni baar**.

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `IF` | Condition shuru karta hai. | `IF bStart THEN` | [Chapter 9](09-if-and-case.md) |
| `THEN` | Condition sahi ho to kya karna hai. | `IF bStart THEN` | [Chapter 9](09-if-and-case.md) |
| `ELSIF` | Pehli galat ho to agli condition. | `ELSIF nMode = 2 THEN` | [Chapter 9](09-if-and-case.md) |
| `ELSE` | Baaki sab ke liye. | `ELSE` | [Chapter 9](09-if-and-case.md) |
| `END_IF` | `IF` khatam. | `END_IF` | [Chapter 9](09-if-and-case.md) |
| `CASE` | Value ke hisaab se kai branch me se ek chunta hai. | `CASE nState OF` | [Chapter 9](09-if-and-case.md) |
| `END_CASE` | `CASE` khatam. | `END_CASE` | [Chapter 9](09-if-and-case.md) |
| `FOR` | Counter wala loop. | `FOR i := 0 TO 9 DO` | [Chapter 10](10-loops.md) |
| `BY` | `FOR` loop ka step. | `FOR i := 0 TO 10 BY 2 DO` | [Chapter 10](10-loops.md) |
| `DO` | `FOR` aur `WHILE` ki body shuru. | `WHILE nI < 10 DO` | [Chapter 10](10-loops.md) |
| `END_FOR` | `FOR` loop khatam. | `END_FOR` | [Chapter 10](10-loops.md) |
| `WHILE` | **Jab tak** condition true hai, tab tak repeat. | `WHILE nI < 10 DO` | [Chapter 10](10-loops.md) |
| `END_WHILE` | `WHILE` loop khatam. | `END_WHILE` | [Chapter 10](10-loops.md) |
| `REPEAT` | Loop jo kam se kam ek baar chalta hai. | `REPEAT` | [Chapter 10](10-loops.md) |
| `UNTIL` | Condition true hote hi `REPEAT` loop rok deta hai. | `UNTIL nI >= 10` | [Chapter 10](10-loops.md) |
| `END_REPEAT` | `REPEAT` loop khatam. | `END_REPEAT` | [Chapter 10](10-loops.md) |
| `EXIT` | Loop se bahar, C ke `break` jaisa. | `EXIT;` | [Chapter 10](10-loops.md) |
| `CONTINUE` | Loop ke agle round par jata hai. | `CONTINUE;` | [Chapter 10](10-loops.md) |

## Logic aur bit operators

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `AND` | Sab true hon to true. Bits par bhi chalta hai. | `bA AND bB` | [Chapter 7](07-operators.md) |
| `OR` | Kam se kam ek true ho to true. Bits par bhi. | `bA OR bB` | [Chapter 7](07-operators.md) |
| `XOR` | Dono alag hon to true. Bits par bhi. | `bA XOR bB` | [Chapter 7](07-operators.md) |
| `NOT` | Value ulti kar deta hai. Bits par bhi. | `NOT bA` | [Chapter 7](07-operators.md) |
| `AND_THEN` | `AND` jo left false hone par right side nahi dekhta. | `(p <> 0) AND_THEN (p^ > 1)` | [Chapter 7](07-operators.md) |
| `OR_ELSE` | `OR` jo left true hone par right side nahi dekhta. | `(n = 0) OR_ELSE (100 / n > 5)` | [Chapter 7](07-operators.md) |
| `SHL` | Bits left khiskata hai. | `SHL(byA, 1)` | [Chapter 7](07-operators.md) |
| `SHR` | Bits right khiskata hai. | `SHR(byA, 1)` | [Chapter 7](07-operators.md) |
| `ROL` | Bits left ghumata hai, kuch khota nahi. | `ROL(byA, 1)` | [Chapter 7](07-operators.md) |
| `ROR` | Bits right ghumata hai, kuch khota nahi. | `ROR(byA, 1)` | [Chapter 7](07-operators.md) |

## Selection operators

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `SEL` | 2 me se 1 value. FALSE wali pehle aati hai. | `SEL(bFast, 10, 50)` | [Chapter 7](07-operators.md) |
| `MUX` | Number se kai me se 1 value. | `MUX(nIdx, 10, 20, 30)` | [Chapter 7](07-operators.md) |
| `MIN` | Chhoti value. | `MIN(5, 9)` | [Chapter 7](07-operators.md) |
| `MAX` | Badi value. | `MAX(5, 9)` | [Chapter 7](07-operators.md) |
| `LIMIT` | Value ko minimum aur maximum ke beech rakhta hai. | `LIMIT(0, nX, 100)` | [Chapter 7](07-operators.md) |

## Maths

Angle hamesha **radians** me hota hai, C jaisa.

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `MOD` | Divide ke baad bacha hua. | `17 MOD 5` | [Chapter 7](07-operators.md) |
| `EXPT` | Power: 2.0 ki power 3.0 = 8.0. | `EXPT(2.0, 3.0)` | [Chapter 7](07-operators.md) |
| `ABS` | Minus sign hatata hai. | `ABS(-5)` | [Chapter 7](07-operators.md) |
| `SQRT` | Square root. | `SQRT(16.0)` | [Chapter 7](07-operators.md) |
| `SIN` | Sine. | `SIN(fAngle)` | - |
| `COS` | Cosine. | `COS(fAngle)` | - |
| `TAN` | Tangent. | `TAN(fAngle)` | - |
| `ASIN` | Ulta sine: ratio se wapas angle. | `ASIN(0.5)` | - |
| `ACOS` | Ulta cosine. | `ACOS(0.5)` | - |
| `ATAN` | Ulta tangent. | `ATAN(1.0)` | - |
| `LN` | Natural log (base e). | `LN(fX)` | - |
| `LOG` | Base 10 wala log. | `LOG(100.0)` | - |
| `EXP` | e ki power x. | `EXP(1.0)` | - |
| `TRUNC` | Decimal hissa kaat deta hai, result `DINT`. | `TRUNC(2.7)` | [Chapter 8](08-type-conversion.md) |
| `TRUNC_INT` | Decimal hissa kaat deta hai, result `INT`. | `TRUNC_INT(2.7)` | - |

## Memory aur address

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `ADR` | Variable ka address, C ke `&x` jaisa. | `pData := ADR(nValue);` | [Chapter 20](20-pointers-and-references.md) |
| `BITADR` | Fixed address wale variable ka bit offset. Kam hi chahiye. | `BITADR(bInput)` | - |
| `SIZEOF` | Bytes me size. | `SIZEOF(aData)` | [Chapter 20](20-pointers-and-references.md) |
| `XSIZEOF` | `SIZEOF` jaisa | ` result type controller ke hisaab se (32 ya 64 bit).;XSIZEOF(aData)` | - |
| `INDEXOF` | Purana operator. TwinCAT 3 me iski jagah `ADR` hai. | - | - |
| `__NEW` | Chalte program me memory banata hai, `malloc` jaisa. | `pBuf := __NEW(INT, 100);` | [Chapter 20](20-pointers-and-references.md) |
| `__DELETE` | `__NEW` wali memory chhodta hai aur pointer 0 karta hai. | `__DELETE(pBuf);` | [Chapter 20](20-pointers-and-references.md) |
| `__ISVALIDREF` | Check karta hai ki reference valid hai ya nahi. | `__ISVALIDREF(refMotor)` | [Chapter 20](20-pointers-and-references.md) |

## Object-Oriented Programming

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `METHOD` | FB ka apna function. | `METHOD PUBLIC Start : BOOL` | [Chapter 21](21-object-oriented-programming.md) |
| `PROPERTY` | Variable jaisa dikhta hai, par `Get` aur `Set` code chalata hai. | `PROPERTY Speed : LREAL` | [Chapter 21](21-object-oriented-programming.md) |
| `INTERFACE` | Vaada: FB me kaunse methods hone chahiye. | `INTERFACE I_Actuator` | [Chapter 21](21-object-oriented-programming.md) |
| `IMPLEMENTS` | FB interface ka vaada poora karta hai. | `FUNCTION_BLOCK FB_A IMPLEMENTS I_A` | [Chapter 21](21-object-oriented-programming.md) |
| `EXTENDS` | Doosre FB, struct ya interface se inherit karta hai. | `FUNCTION_BLOCK FB_B EXTENDS FB_A` | [Chapter 21](21-object-oriented-programming.md) |
| `THIS` | Apne hi instance ka pointer. | `THIS^.Stop();` | [Chapter 21](21-object-oriented-programming.md) |
| `SUPER` | Parent FB ka pointer. | `SUPER^.Reset();` | [Chapter 21](21-object-oriented-programming.md) |
| `PUBLIC` | Sab call kar sakte hain. | `METHOD PUBLIC Start` | [Chapter 21](21-object-oriented-programming.md) |
| `PRIVATE` | Sirf wahi FB call kar sakta hai. | `METHOD PRIVATE Check` | [Chapter 21](21-object-oriented-programming.md) |
| `PROTECTED` | FB aur uske children call kar sakte hain. | `METHOD PROTECTED SetError` | [Chapter 21](21-object-oriented-programming.md) |
| `INTERNAL` | Sirf same library ke andar. | `METHOD INTERNAL Help` | [Chapter 21](21-object-oriented-programming.md) |
| `FINAL` | Override ya extend nahi ho sakta. | `METHOD FINAL Stop` | [Chapter 21](21-object-oriented-programming.md) |
| `ABSTRACT` | Apna code nahi | ` child ko likhna padta hai.;METHOD ABSTRACT Cyclic` | [Chapter 21](21-object-oriented-programming.md) |
| `__QUERYINTERFACE` | Runtime par poochta hai ki object me doosra interface bhi hai kya. | `__QUERYINTERFACE(ipA, ipB)` | - |
| `__QUERYPOINTER` | Interface ke peeche wale FB ka pointer deta hai. | `__QUERYPOINTER(ipA, pFb)` | - |

## Error handling aur information

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `__TRY` | Us code ki shuruaat jo fail ho sakta hai. | `__TRY` | [Chapter 26](26-error-handling.md) |
| `__CATCH` | Exception aaye to chalta hai. | `__CATCH(exc)` | [Chapter 26](26-error-handling.md) |
| `__FINALLY` | Har haal me chalta hai. | `__FINALLY` | [Chapter 26](26-error-handling.md) |
| `__ENDTRY` | Block khatam. | `__ENDTRY` | [Chapter 26](26-error-handling.md) |
| `__VARINFO` | Variable ki jaankari, jaise naam aur type. | `__VARINFO(nCount)` | - |
| `__POUNAME` | Current POU ka naam text me (Build 4026 se). | `sName := __POUNAME();` | - |
| `__POSITION` | Code me position (line number) (Build 4026 se). | `sPos := __POSITION();` | - |

## Graphical languages ke words

Ye FBD, LD aur IL ke liye hain. **ST me symbol use karte hain.** Phir bhi ye reserved hain, isliye naam nahi bana sakte.

| Keyword | Matlab | Example | Detail me |
|---|---|---|---|
| `ADD` | Jodna | ` ST me `+`;nA + nB` | [Chapter 7](07-operators.md) |
| `SUB` | Ghatana | ` ST me `-`;nA - nB` | [Chapter 7](07-operators.md) |
| `MUL` | Guna | ` ST me `*`;nA * nB` | [Chapter 7](07-operators.md) |
| `DIV` | Bhaag | ` ST me `/`;nA / nB` | [Chapter 7](07-operators.md) |
| `MOVE` | Value copy | ` ST me `:=`;nA := nB;` | [Chapter 7](07-operators.md) |
| `EQ` | Barabar | ` ST me `=`;nA = nB` | [Chapter 7](07-operators.md) |
| `NE` | Barabar nahi | ` ST me `<>`;nA <> nB` | [Chapter 7](07-operators.md) |
| `LT` | Chhota | ` ST me `<`;nA < nB` | [Chapter 7](07-operators.md) |
| `LE` | Chhota ya barabar | ` ST me `<=`;nA <= nB` | [Chapter 7](07-operators.md) |
| `GT` | Bada | ` ST me `>`;nA > nB` | [Chapter 7](07-operators.md) |
| `GE` | Bada ya barabar | ` ST me `>=`;nA >= nB` | [Chapter 7](07-operators.md) |

## Instruction List (IL) ke keywords

IL ek purani PLC language hai, assembler jaisi. **ST me ye words use nahi hote**, par reserved har jagah hain.

| Keyword | IL me matlab |
|---|---|
| `LD` | Value load karo |
| `LDN` | Ulti value load karo |
| `ST` | Result store karo |
| `STN` | Ulta result store karo |
| `S` | TRUE set karo |
| `R` | FALSE reset karo |
| `ANDN` | Ulti value ke saath AND |
| `ORN` | Ulti value ke saath OR |
| `XORN` | Ulti value ke saath XOR |
| `CAL` | FB call karo |
| `CALC` | Result TRUE ho to call |
| `CALCN` | Result FALSE ho to call |
| `JMP` | Label par jump |
| `JMPC` | TRUE ho to jump |
| `JMPCN` | FALSE ho to jump |
| `RET` | Wapas jao |
| `RETC` | TRUE ho to wapas |
| `RETCN` | FALSE ho to wapas |

## Baaki reserved words

| Keyword | Note |
|---|---|
| `ACTION`, `END_ACTION` | Export format me action ke liye |
| `END_PROGRAM`, `END_FUNCTION`, `END_FUNCTION_BLOCK` | Export format me. TwinCAT editor me ye **nahi** likhte |
| `PARAMS`, `READ_ONLY`, `READ_WRITE` | TwinCAT ne reserve kiye hain. Normal ST code me zaroorat nahi |

## Conversion words

Ye itne zyada hain ki ek-ek likhna mushkil hai, par sab do pattern par bante hain. Detail [Chapter 8](08-type-conversion.md) me hai.

| Pattern | Examples |
|---|---|
| `KAHANSE_TO_KISME` | `INT_TO_REAL`, `DINT_TO_INT`, `REAL_TO_STRING`, `BYTE_TO_WORD`, `TIME_TO_UDINT` |
| `TO_KISME` | `TO_INT`, `TO_LREAL`, `TO_STRING` |

## Keyword nahi, par ye naam mat rakhna

Ye libraries se aate hain. TwinCAT inhe reserve nahi karta, par inhe apna naam banaoge to code padhne wala confuse ho jayega.

| Library | Naam | Detail me |
|---|---|---|
| `Tc2_Standard` | `TON`, `TOF`, `TP`, `R_TRIG`, `F_TRIG`, `CTU`, `CTD`, `CTUD`, `SR`, `RS` | [Chapter 16](16-timers-counters-edge-detection.md) |
| `Tc2_Standard` | `LEN`, `LEFT`, `RIGHT`, `MID`, `CONCAT`, `FIND`, `INSERT`, `DELETE`, `REPLACE` | [Chapter 13](13-strings.md) |
| `Tc2_System` | `MEMCPY`, `MEMSET`, `ADSLOGSTR` | [Chapter 20](20-pointers-and-references.md) |
| `Tc2_MC2` | `MC_Power`, `MC_MoveAbsolute`, `AXIS_REF` | [Chapter 27](27-motion-control.md) |

## Asli program me keywords

Yahan `PROGRAM`, `VAR`, `CONSTANT`, `ARRAY`, `FOR`, `IF`, `CONTINUE` aur types ke naam, sab keywords hain. `TON` aur uske inputs `IN` aur `PT` keyword nahi hain, wo library se aate hain:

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

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/34-keywords/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 33. 8-week learning plan](33-learning-plan.md) | [Saare chapters](README.md) | [35. References →](35-references.md)
