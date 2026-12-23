# 19. Analog scaling, filtering and PID

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/19-analog-filter-pid.md) · Part 3: PLC Programming

## From raw value to engineering value

On Beckhoff's standard 16-bit analog terminals, `0..32767` usually covers the full range (for example, 0 to 10 V). Always confirm this in the documentation for your terminal.

```iecst
fPressure := F_Scale(
    fIn     := INT_TO_LREAL(GVL_IO.nPressureRaw),
    fInMin  := 0.0,  fInMax  := 32767.0,
    fOutMin := 0.0,  fOutMax := 10.0);      // bar
```

## Low-pass filter (first order)

```iecst
FUNCTION_BLOCK FB_LowPass
VAR_INPUT
    fIn        : LREAL;
    fTau       : LREAL := 0.1;      // time constant, seconds
    fCycleTime : LREAL := 0.01;     // task cycle, seconds
END_VAR
VAR_OUTPUT
    fOut : LREAL;
END_VAR
VAR
    bInit : BOOL;
END_VAR
// ---------- Implementation ----------
IF NOT bInit THEN
    fOut  := fIn;                   // avoid a jump at startup
    bInit := TRUE;
ELSIF fTau + fCycleTime > 0.0 THEN
    fOut := fOut + (fCycleTime / (fTau + fCycleTime)) * (fIn - fOut);
END_IF
```

## PID with anti-windup

```iecst
FUNCTION_BLOCK FB_SimplePid
VAR_INPUT
    bEnable    : BOOL;
    fSetpoint  : LREAL;
    fActual    : LREAL;
    fKp        : LREAL := 1.0;
    fKi        : LREAL := 0.0;      // 1/s
    fKd        : LREAL := 0.0;      // s
    fOutMin    : LREAL := 0.0;
    fOutMax    : LREAL := 100.0;
    fCycleTime : LREAL := 0.01;     // s
END_VAR
VAR_OUTPUT
    fOut : LREAL;
END_VAR
VAR
    fError     : LREAL;
    fIntegral  : LREAL;
    fDeriv     : LREAL;
    fActualOld : LREAL;
END_VAR
// ---------- Implementation ----------
IF NOT bEnable OR fCycleTime <= 0.0 THEN
    fOut       := LIMIT(fOutMin, 0.0, fOutMax);
    fIntegral  := 0.0;
    fActualOld := fActual;
    RETURN;
END_IF

fError := fSetpoint - fActual;

// Clamp the integral to the output limits (anti-windup)
fIntegral := LIMIT(fOutMin, fIntegral + fKi * fError * fCycleTime, fOutMax);

// Derivative on the actual value, so a setpoint change causes no kick
fDeriv     := -(fActual - fActualOld) / fCycleTime;
fActualOld := fActual;

fOut := LIMIT(fOutMin, fKp * fError + fIntegral + fKd * fDeriv, fOutMax);
```

This one is for learning. For production, look at the tested blocks in Beckhoff's `Tc2_ControllerToolbox` library.

## Reading the cycle time in code

```iecst
PROGRAM P_CycleTime
VAR
    nTask      : DINT;
    fCycleTime : LREAL;             // seconds
    bFirst     : BOOL;
END_VAR
// ---------- Implementation ----------
nTask      := GETCURTASKINDEXEX();
fCycleTime := UDINT_TO_LREAL(TwinCAT_SystemInfoVarList._TaskInfo[nTask].CycleTime) * 1.0E-7;
bFirst     := TwinCAT_SystemInfoVarList._TaskInfo[nTask].FirstCycle;
```

`CycleTime` is in units of 100 ns, which is why it is multiplied by `1.0E-7`.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/19-analog-filter-pid/~quiz). You see at once whether an answer is right, and why.

---

[← 18. State machines: the most important pattern](18-state-machine.md) | [All chapters](README.md) | [20. Pointers and references →](20-pointers-and-references.md)
