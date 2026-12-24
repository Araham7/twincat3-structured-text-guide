# 42. TcUnit se unit tests

**🌐 Language:** [English](../english-docs/42-unit-tests-tcunit.md) | **Hinglish** · Part 7: Testing, Alarms aur Communication

**Is chapter me:**

- [Library install aur reference karna](#library-install-aur-reference-karna)
- [Jis code ko test karna hai](#jis-code-ko-test-karna-hai)
- [Test suite](#test-suite)
- [Tests chalana](#tests-chalana)
- [Kai cycles wale tests](#kai-cycles-wale-tests)
- [Assert methods](#assert-methods)
- [Order, files aur automatic runs](#order-files-aur-automatic-runs)
- [Yahan try karo](#yahan-try-karo)
- [Aisa code likho jo test ho sake](#aisa-code-likho-jo-test-ho-sake)
- [Aam galtiyan](#aam-galtiyan)
- [Quiz](#quiz)

---

C me shayad tum Unity ya GoogleTest jaise test frameworks jaante ho: chhote functions jo tumhare code ko jaani-pehchaani inputs ke saath call karte hain aur result ko expected result se milate hain. TwinCAT 3 ke liye bhi yahi hai: **TcUnit**, ek free open-source library (MIT License). Tests Structured Text me, usi project me likhe jate hain, aur engineering PC par local runtime me chalte hain. Machine ki zaroorat nahi.

| Bina tests | Tests ke saath |
|---|---|
| Bug customer ke yahan, asli machine par milta hai | Bug apni desk par, seconds me milta hai |
| Har change kuch purana tod sakta hai, aur kisi ko pata nahi chalta | Purane tests turant dikhate hain |
| Purana code saaf karne ki kisi ki himmat nahi | Saaf karo, tests chalao, ho gaya |

## Library install aur reference karna

1. TcUnit ke GitHub releases page se `TcUnit.library` download karo ([tcunit.org](https://tcunit.org)).
2. TwinCAT XAE me **PLC > Library Repository...** kholo, **Install...** dabao aur file chuno.
3. Apne PLC project me **References** par right-click karo, **Add library...** chuno, group **TcUnit** kholo aur **TcUnit** select karo.

## Jis code ko test karna hai

Do chhote POUs. Pehla bina memory ka function hai, doosra FB jise kai cycles chahiye:

```iecst
FUNCTION F_ScaleAnalog : LREAL
VAR_INPUT
    nRaw : INT;                     // analog input terminal se 0..32767
    fMin : LREAL;
    fMax : LREAL;
END_VAR
// ---------- Implementation ----------
F_ScaleAnalog := fMin + (fMax - fMin) * INT_TO_LREAL(LIMIT(0, nRaw, 32767)) / 32767.0;
```

```iecst
FUNCTION_BLOCK FB_Debounce
VAR_INPUT
    bIn     : BOOL;
    nCycles : UINT := 3;            // input itne cycles stable rehna chahiye
END_VAR
VAR_OUTPUT
    bOut : BOOL;
END_VAR
VAR
    nCount : UINT;
END_VAR
// ---------- Implementation ----------
IF bIn <> bOut THEN
    nCount := nCount + 1;
    IF nCount >= nCycles THEN
        bOut   := bIn;
        nCount := 0;
    END_IF
ELSE
    nCount := 0;
END_IF
```

`FB_Debounce` timer ki jagah cycles ginta hai. Isse test karna aasan hai: result is par depend nahi karta ki PC kitna tez hai.

## Test suite

**Test suite** ek FB hai jo `EXTENDS TcUnit.FB_TestSuite` karta hai. Har test ek method hai. Uski body saare tests call karti hai:

```iecst
FUNCTION_BLOCK FB_ScaleAnalog_Test EXTENDS TcUnit.FB_TestSuite
// ---------- Implementation ----------
ZeroGivesMin();
FullScaleGivesMax();
HalfScaleGivesMiddle();
NegativeIsClamped();
```

```iecst
METHOD ZeroGivesMin
VAR
    fResult : LREAL;
END_VAR
// ---------- Implementation ----------
TEST('ZeroGivesMin');
fResult := F_ScaleAnalog(nRaw := 0, fMin := 4.0, fMax := 20.0);
AssertEquals_LREAL(Expected := 4.0, Actual := fResult, Delta := 0.001, Message := 'raw 0 se fMin aana chahiye');
TEST_FINISHED();
```

```iecst
METHOD FullScaleGivesMax
VAR
    fResult : LREAL;
END_VAR
// ---------- Implementation ----------
TEST('FullScaleGivesMax');
fResult := F_ScaleAnalog(nRaw := 32767, fMin := 4.0, fMax := 20.0);
AssertEquals_LREAL(Expected := 20.0, Actual := fResult, Delta := 0.001, Message := 'raw 32767 se fMax aana chahiye');
TEST_FINISHED();
```

```iecst
METHOD HalfScaleGivesMiddle
VAR
    fResult : LREAL;
END_VAR
// ---------- Implementation ----------
TEST('HalfScaleGivesMiddle');
fResult := F_ScaleAnalog(nRaw := 16384, fMin := 0.0, fMax := 100.0);
AssertEquals_LREAL(Expected := 50.0, Actual := fResult, Delta := 0.01, Message := 'half scale se beech ki value aani chahiye');
TEST_FINISHED();
```

```iecst
METHOD NegativeIsClamped
VAR
    fResult : LREAL;
END_VAR
// ---------- Implementation ----------
TEST('NegativeIsClamped');
fResult := F_ScaleAnalog(nRaw := -500, fMin := 0.0, fMax := 100.0);
AssertEquals_LREAL(Expected := 0.0, Actual := fResult, Delta := 0.001, Message := 'tooti wire se negative value nahi aani chahiye');
TEST_FINISHED();
```

Har test teen calls se banta hai:

| Call | Matlab |
|---|---|
| `TEST('Name')` | Iske baad sab kuch *Name* naam ke test ka hai |
| `Assert...(...)` | Expected value ko actual se milata hai |
| `TEST_FINISHED()` | Test khatam. Iske bina TcUnit hamesha intezaar karta rahega. |

`REAL` ya `LREAL` result kabhi exact compare nahi hota: `AssertEquals_LREAL` ek `Delta` leta hai, sabse bada fark jo phir bhi barabar mana jaye.

## Tests chalana

Ek PROGRAM me har test suite ka instance hota hai aur wo `TcUnit.RUN()` call karta hai:

```iecst
PROGRAM PRG_TEST
VAR
    fbScaleAnalog_Test : FB_ScaleAnalog_Test;
    fbDebounce_Test    : FB_Debounce_Test;
END_VAR
// ---------- Implementation ----------
TcUnit.RUN();
```

`PRG_TEST` ko apna task do (ya test configuration me normal task se call karo), configuration ko local runtime par activate karo aur PLC start karo. TcUnit har test suite chalata hai aur result TwinCAT XAE ki **Error List** me likhta hai: kitne tests chale, kitne fail hue, aur har fail hue assert ka message.

> **Dhyan do:** `PRG_TEST` asli machine par kabhi nahi chalna chahiye. Tests ko alag test project me ya alag task me rakho jo machine configuration ka hissa nahi hai.

## Kai cycles wale tests

Bahut se FBs ko kai cycles chahiye: debouncing, timers, state machines. Test jitne cycles chahe chal sakta hai. Wo tab khatam hota hai jab `TEST_FINISHED()` call karta hai.

```iecst
FUNCTION_BLOCK FB_Debounce_Test EXTENDS TcUnit.FB_TestSuite
VAR
    fbDebounce : FB_Debounce;       // yahan, method me nahi: ise kai cycles zinda rehna hai
    nCycle     : UINT;
END_VAR
// ---------- Implementation ----------
OutputFollowsAfterThreeCycles();
```

```iecst
METHOD OutputFollowsAfterThreeCycles
// ---------- Implementation ----------
TEST('OutputFollowsAfterThreeCycles');
fbDebounce(bIn := TRUE, nCycles := 3);
nCycle := nCycle + 1;
IF nCycle < 3 THEN
    AssertFalse(Condition := fbDebounce.bOut, Message := 'output bahut jaldi aa gaya');
ELSE
    AssertTrue(Condition := fbDebounce.bOut, Message := '3 cycles ke baad output nahi aaya');
    TEST_FINISHED();
END_IF
```

Method ke variables har call par naye bante hain, jaise C ke local variables. Isliye jo FB instance cycles ke beech apna state rakhe, wo test suite ke `VAR` me jata hai.

## Assert methods

| Method | Use |
|---|---|
| `AssertEquals_INT`, `_DINT`, `_UDINT`, `_WORD`, ... | Poore numbers, har type ka ek method |
| `AssertEquals_REAL`, `AssertEquals_LREAL` | Floating point, `Delta` ke saath |
| `AssertEquals_STRING`, `AssertEquals_TIME`, `AssertEquals_BOOL` | Text, time, BOOL |
| `AssertEquals(Expected, Actual, Message)` | Koi bhi type (`ANY`); dono values ka type same hona chahiye |
| `AssertTrue`, `AssertFalse` | Ek condition |
| `AssertArrayEquals_INT`, `_LREAL`, ... | Poore arrays |

`Message` optional hai. Phir bhi likho: achha message batata hai ki kya expected tha, taaki error samajhne ke liye kisi ko test kholna na pade.

## Order, files aur automatic runs

| Zaroorat | Solution |
|---|---|
| Ek suite ke tests ek ke baad ek chalein | `TEST('Name')` ki jagah `TEST_ORDERED('Name')`; ye `TRUE` deta hai jab is test ki baari ho |
| Suites ek ke baad ek chalein | `TcUnit.RUN()` ki jagah `TcUnit.RUN_IN_SEQUENCE()` |
| Results file me | Library ki parameter list me (**References > TcUnit > Parameters**) `xUnitEnablePublish` ko `TRUE` karo. File `xUnitFilePath` par jati hai, normally boot folder me. |
| Har commit par tests (Jenkins, Azure DevOps, GitHub Actions) | Alag tool **TcUnit-Runner** project kholta hai, tests chalata hai aur xUnit file padhta hai |

## Yahan try karo

Is book ke simulator me TcUnit library nahi hai. Ye program wahi kaam haath se karta hai: `F_ScaleAnalog` call karta hai aur pass aur fail checks ginta hai. Chalao, phir `F_ScaleAnalog` ka formula badlo aur `nFailed` dekho.

```iecst
PROGRAM P_MiniTest
VAR
    nPassed : INT;
    nFailed : INT;
    fResult : LREAL;
    bDone   : BOOL;
END_VAR
// ---------- Implementation ----------
IF NOT bDone THEN
    bDone := TRUE;

    fResult := F_ScaleAnalog(nRaw := 0, fMin := 4.0, fMax := 20.0);
    IF ABS(fResult - 4.0) < 0.001 THEN nPassed := nPassed + 1; ELSE nFailed := nFailed + 1; END_IF

    fResult := F_ScaleAnalog(nRaw := 32767, fMin := 4.0, fMax := 20.0);
    IF ABS(fResult - 20.0) < 0.001 THEN nPassed := nPassed + 1; ELSE nFailed := nFailed + 1; END_IF

    fResult := F_ScaleAnalog(nRaw := 16384, fMin := 0.0, fMax := 100.0);
    IF ABS(fResult - 50.0) < 0.01 THEN nPassed := nPassed + 1; ELSE nFailed := nFailed + 1; END_IF

    fResult := F_ScaleAnalog(nRaw := -500, fMin := 0.0, fMax := 100.0);
    IF ABS(fResult - 0.0) < 0.001 THEN nPassed := nPassed + 1; ELSE nFailed := nFailed + 1; END_IF
END_IF
```

## Aisa code likho jo test ho sake

| Test karna mushkil | Test karna aasan |
|---|---|
| FB seedhe `AT %I*` variables padhta hai | Inputs `VAR_INPUT` se aate hain; I/O calling program me link hota hai |
| FB global variables padhta aur likhta hai | Sab kuch uske interface se andar-bahar jata hai |
| Time andar ke TON se aata hai | Time ya cycle count input se aata hai, ya timer chhota hai |
| Ek bada PROGRAM sab kuch karta hai | Chhote FBs, har ek ka ek kaam |

Ye C wala hi idea hai: hardware access kinare par, logic beech me. Tab logic bina hardware ke test ho sakta hai.

## Aam galtiyan

1. **TEST_FINISHED() bhool gaye.** Test kabhi khatam nahi hota aur TcUnit kabhi result nahi dikhata.
2. **Same naam do baar.** Ek suite me `TEST('Start')` naam ke do tests report ko confuse karte hain. Unique, samjhane wale naam do.
3. **Test hone wala FB method me declare kiya.** Wo har cycle naya shuru hota hai, to kai cycles wala test uska state kabhi nahi dekhta. Use suite me declare karo.
4. **REAL ka exact compare.** `AssertEquals(Expected := 0.3, Actual := 0.1 + 0.2)` fail hota hai. `Delta` ke saath `AssertEquals_LREAL` use karo.
5. **Machine par tests.** Machine configuration me `PRG_TEST` cycle time khata hai aur outputs switch kar sakta hai. Use bahar rakho.
6. **Sirf achha case test karna.** Zyada bugs kinaron par chhupe hote hain: 0, maximum, negative value, tooti wire.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/42-unit-tests-tcunit/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 41. Servo drive: Leadshine EL7-EC400S aur 750 W motor](41-servo-leadshine-el7.md) | [Saare chapters](README.md) | [43. EventLogger se alarms aur messages →](43-alarms-eventlogger.md)
