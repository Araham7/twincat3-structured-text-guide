# st: Structured Text checker and simulator in C

One file, no libraries. It checks Structured Text code and runs it cycle by cycle, like a PLC.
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

PROGRAM, FUNCTION, FUNCTION_BLOCK, methods, properties, interfaces, EXTENDS, ABSTRACT, structures, enums,
arrays, pointers, all whole-number types, REAL, LREAL, STRING, TIME, conversions, string and maths functions,
TON, TOF, TP, R_TRIG, F_TRIG, CTU, CTD, CTUD, SR, RS.

Not supported: REFERENCE TO, UNION, WSTRING, DATE types, SIZEOF, __NEW, __TRY, FB_init, libraries such as Tc2_MC2.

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

MIT License, see [LICENSE-CODE](../LICENSE-CODE).
