# st: Structured Text checker and simulator in C

Three files (`st.c`, `motion.h` and `devices.h`), no libraries. It checks Structured Text code and runs it cycle by cycle, like a PLC.
For learning and testing logic only, **not** for controlling real machines.

## Build

    gcc -O2 -o st st.c -lm

On Windows, use MinGW, or WSL with the same command.

## Use

    ./st blink.st                                    check the code
    ./st blink.st -n 200                             run 200 cycles, show all variables
    ./st blink.st -n 200 -s '10: bEnable := TRUE;' -w bLamp
                                                     switch bEnable on in cycle 10, watch bLamp
    ./st blink.st -n 5000000 -b                      measure the speed
    ./st blink.st -n 5 -g 12                         stop at line 12, then show every step from there

`-d 5` sets the cycle time to 5 ms (normal: 10). `-w` and `-s` can be used several times.

## What it supports

- PROGRAM (also calling each other), FUNCTION, FUNCTION_BLOCK, methods, properties, interfaces, EXTENDS, ABSTRACT, global variables
- structures, enums, UNION, arrays, `ARRAY[*]`, POINTER, REFERENCE TO, `SIZEOF`, `MEMCPY`, `MEMSET`, `MEMMOVE`, `MEMCMP`
- all whole-number types, REAL, LREAL, STRING, WSTRING, TIME, LTIME, DATE, DT, TOD, conversions, string and maths functions
- `__TRY` `__CATCH` `__FINALLY`, `__NEW` and `__DELETE`, `__ISVALIDREF`, `__QUERYINTERFACE`, `F_RaiseException`
- TON, TOF, TP, R_TRIG, F_TRIG, CTU, CTD, CTUD, SR, RS, FB_FormatString, FB_LocalSystemTime
- a simulated NC axis: AXIS_REF, MC_Power, MC_Reset, MC_Home, MC_MoveAbsolute, MC_MoveRelative, MC_MoveAdditive, MC_MoveModulo, MC_MoveVelocity, MC_Halt, MC_Stop, MC_Jog, MC_SetPosition, MC_ReadActualPosition, MC_ReadActualVelocity, MC_ReadStatus, external set points (MC_ExtSetPointGenEnable, MC_ExtSetPointGenDisable)
- a simulated EtherCAT line, linked with `{attribute 'TcLinkTo' := '...'}`: EL1004, EL2008, a CiA 402 servo drive (PP, PV, PT, HM, CSP, CSV, CST; its STO plug can be pulled; touch probe 1 with the Z signal or a sensor at 2 turns; the most important parameters over CoE), 32 SEW MOVIDRIVE double modules with CiA 402 profile, 64 axes (PP, PV, HM, CSP, CSV, CST, position hold, brake test, modulo range, STO, both touch probes), an absolute encoder, a force/torque sensor, and a coupler EK1100 with two EL1859, EL3072 (range, 0 to 24 mA), EL5102 (two encoders, C pulse, latch) and EK1110, with WcState and InfoData State and a cable that can be pulled; FB_EcCoESdoRead, FB_EcCoESdoWrite

Structures have the same size and layout as in TwinCAT 3 (8 byte alignment). Every pointer is checked before it is used.

Not supported: FB_init, coupled axes (MC_GearIn, cam tables), persistent data, and other libraries. The axis has no jerk limit; Jerk is accepted but not used.

Paste methods and properties below their function block, as in the guide.

## In the browser

`./build-web.sh` compiles the same file to WebAssembly (`docs/book/st.wasm`) for the Run buttons in the digital book.

```mermaid
flowchart LR
    A[Structured Text] --> B[Tokens]
    B --> C[Declarations and memory layout]
    C --> D[Type check and node tree]
    D --> E[Run cycle by cycle]
    E --> F[Live values]
```

`./build-iad.sh` makes `docs/iad-complete/iad.wasm`: the same simulator with a model of the IAD machine (`iad.h`: joints, brakes, safety relay, sensors, gripper, boxes), for [`docs/iad-complete/run.html`](../docs/iad-complete/README.md).

MIT License, see [LICENSE-CODE](../LICENSE-CODE).
