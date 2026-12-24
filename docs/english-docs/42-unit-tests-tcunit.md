# 42. Unit tests with TcUnit

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/42-unit-tests-tcunit.md) · Part 7: Testing, Alarms and Communication

**On this page:**

- [Install and reference the library](#install-and-reference-the-library)
- [The code under test](#the-code-under-test)
- [A test suite](#a-test-suite)
- [Running the tests](#running-the-tests)
- [Tests over several cycles](#tests-over-several-cycles)
- [The assert methods](#the-assert-methods)
- [Order, files and automatic runs](#order-files-and-automatic-runs)
- [Try it here](#try-it-here)
- [Write code that can be tested](#write-code-that-can-be-tested)
- [Common mistakes](#common-mistakes)
- [Quiz](#quiz)

---

In C you may know test frameworks such as Unity or GoogleTest: small functions that call your code with known inputs and compare the result with the expected one. For TwinCAT 3 the same exists: **TcUnit**, a free open-source library (MIT License). The tests are written in Structured Text, in the same project, and run on your engineering PC with the local runtime. No machine is needed.

| Without tests | With tests |
|---|---|
| You find a bug at the customer, on the real machine | You find it on your desk, in seconds |
| Every change can break something old, and nobody notices | The old tests show it at once |
| Nobody dares to clean up old code | Clean up, run the tests, done |

## Install and reference the library

1. Download `TcUnit.library` from the releases page of TcUnit on GitHub ([tcunit.org](https://tcunit.org)).
2. In TwinCAT XAE, open **PLC > Library Repository...**, click **Install...** and choose the file.
3. In your PLC project, right-click **References**, choose **Add library...**, open the group **TcUnit** and select **TcUnit**.

## The code under test

Two small POUs. The first is a function without memory, the second an FB that needs several cycles:

```iecst
FUNCTION F_ScaleAnalog : LREAL
VAR_INPUT
    nRaw : INT;                     // 0..32767 from an analog input terminal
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
    nCycles : UINT := 3;            // the input must be stable for this many cycles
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

`FB_Debounce` counts cycles instead of using a timer. That makes it easy to test: the result does not depend on how fast the PC is.

## A test suite

A **test suite** is an FB that `EXTENDS TcUnit.FB_TestSuite`. Every test is one method. Its body calls all tests:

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
AssertEquals_LREAL(Expected := 4.0, Actual := fResult, Delta := 0.001, Message := 'raw 0 must give fMin');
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
AssertEquals_LREAL(Expected := 20.0, Actual := fResult, Delta := 0.001, Message := 'raw 32767 must give fMax');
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
AssertEquals_LREAL(Expected := 50.0, Actual := fResult, Delta := 0.01, Message := 'half scale must give the middle');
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
AssertEquals_LREAL(Expected := 0.0, Actual := fResult, Delta := 0.001, Message := 'a broken wire must not give a negative value');
TEST_FINISHED();
```

Three calls make every test:

| Call | Meaning |
|---|---|
| `TEST('Name')` | Everything after this belongs to the test called *Name* |
| `Assert...(...)` | Compares the expected value with the actual one |
| `TEST_FINISHED()` | The test is over. Without it, TcUnit waits for ever. |

A `REAL` or `LREAL` result is never compared exactly: `AssertEquals_LREAL` takes a `Delta`, the largest difference that still counts as equal.

## Running the tests

One PROGRAM holds an instance of every test suite and calls `TcUnit.RUN()`:

```iecst
PROGRAM PRG_TEST
VAR
    fbScaleAnalog_Test : FB_ScaleAnalog_Test;
    fbDebounce_Test    : FB_Debounce_Test;
END_VAR
// ---------- Implementation ----------
TcUnit.RUN();
```

Give `PRG_TEST` a task of its own (or call it from the normal task in a test configuration), activate the configuration on the local runtime and start the PLC. TcUnit runs every test suite and writes the result into the **Error List** of TwinCAT XAE: how many tests ran, how many failed, and the message of every assert that failed.

> **Careful:** `PRG_TEST` must never run on the real machine. Keep the tests in a separate test project or a separate task that is not part of the machine configuration.

## Tests over several cycles

Many FBs need several cycles: debouncing, timers, state machines. A test can run over as many cycles as it needs. It ends when it calls `TEST_FINISHED()`.

```iecst
FUNCTION_BLOCK FB_Debounce_Test EXTENDS TcUnit.FB_TestSuite
VAR
    fbDebounce : FB_Debounce;       // here, not in the method: it must live over several cycles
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
    AssertFalse(Condition := fbDebounce.bOut, Message := 'output came too early');
ELSE
    AssertTrue(Condition := fbDebounce.bOut, Message := 'output missing after 3 cycles');
    TEST_FINISHED();
END_IF
```

The variables of a method are created fresh at every call, like local variables in C. An FB instance that must keep its state between cycles therefore belongs in the `VAR` of the test suite.

## The assert methods

| Method | Use |
|---|---|
| `AssertEquals_INT`, `_DINT`, `_UDINT`, `_WORD`, ... | Whole numbers, one method for each type |
| `AssertEquals_REAL`, `AssertEquals_LREAL` | Floating point, with `Delta` |
| `AssertEquals_STRING`, `AssertEquals_TIME`, `AssertEquals_BOOL` | Text, time, BOOL |
| `AssertEquals(Expected, Actual, Message)` | Any type (`ANY`); both values must have the same type |
| `AssertTrue`, `AssertFalse` | A condition |
| `AssertArrayEquals_INT`, `_LREAL`, ... | Whole arrays |

`Message` is optional. Use it anyway: a good message says what was expected, so that nobody has to open the test to understand the error.

## Order, files and automatic runs

| Need | Solution |
|---|---|
| The tests of one suite must run one after the other | `TEST_ORDERED('Name')` instead of `TEST('Name')`; it returns `TRUE` when this test is due |
| The suites must run one after the other | `TcUnit.RUN_IN_SEQUENCE()` instead of `TcUnit.RUN()` |
| Results as a file | Set `xUnitEnablePublish` to `TRUE` in the parameter list of the library (**References > TcUnit > Parameters**). The file goes to `xUnitFilePath`, normally the boot folder. |
| Tests on every commit (Jenkins, Azure DevOps, GitHub Actions) | The separate tool **TcUnit-Runner** opens the project, runs the tests and reads the xUnit file |

## Try it here

The simulator in this book does not have the TcUnit library. This program does the same work by hand: it calls `F_ScaleAnalog` and counts passed and failed checks. Run it, then change the formula in `F_ScaleAnalog` and watch `nFailed`.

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

## Write code that can be tested

| Hard to test | Easy to test |
|---|---|
| The FB reads `AT %I*` variables directly | Inputs come in as `VAR_INPUT`; the I/O is linked in the calling program |
| The FB reads and writes global variables | Everything goes in and out through its interface |
| Time comes from a TON inside | Time or cycle count comes in as an input, or the timer is short |
| One huge PROGRAM does everything | Small FBs, each with one job |

This is the same idea as in C: keep hardware access at the edge, logic in the middle. Then the logic can be tested without hardware.

## Common mistakes

1. **TEST_FINISHED() forgotten.** The test never ends and TcUnit never prints a result.
2. **The same name twice.** Two tests called `TEST('Start')` in one suite confuse the report. Use unique, describing names.
3. **The FB under test declared in the method.** It starts fresh in every cycle, so a test over several cycles never sees its state. Declare it in the suite.
4. **Exact compare of REAL.** `AssertEquals(Expected := 0.3, Actual := 0.1 + 0.2)` fails. Use `AssertEquals_LREAL` with a `Delta`.
5. **Tests on the machine.** `PRG_TEST` in the machine configuration costs cycle time and can switch outputs. Keep it out.
6. **Testing only the good case.** Most bugs hide in the edges: 0, the maximum, a negative value, a broken wire.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/42-unit-tests-tcunit/~quiz). You see at once whether an answer is right, and why.

---

[← 41. Servo drive: Leadshine EL7-EC400S and a 750 W motor](41-servo-leadshine-el7.md) | [All chapters](README.md) | [43. Alarms and messages with the EventLogger →](43-alarms-eventlogger.md)
