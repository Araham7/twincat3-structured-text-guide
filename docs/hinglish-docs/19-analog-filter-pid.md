# 19. Analog scaling, filter aur PID

**🌐 Language:** [English](../english-docs/19-analog-filter-pid.md) | **Hinglish** · Part 3: PLC Programming

## Raw value se engineering value

Beckhoff ke 16-bit standard analog terminals me aam taur par `0..32767` ka matlab poora range hota hai (jaise 0 se 10 V). Apne terminal ki documentation me confirm zaroor karo.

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
    fOut  := fIn;                   // startup par jump na aaye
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

// Integral ko output limits me clamp karo (anti-windup)
fIntegral := LIMIT(fOutMin, fIntegral + fKi * fError * fCycleTime, fOutMax);

// Derivative actual value par, taaki setpoint badalne par kick na aaye
fDeriv     := -(fActual - fActualOld) / fCycleTime;
fActualOld := fActual;

fOut := LIMIT(fOutMin, fKp * fError + fIntegral + fKd * fDeriv, fOutMax);
```

Ye seekhne ke liye hai. Production me Beckhoff ki `Tc2_ControllerToolbox` library ke tested blocks dekho.

## Cycle time code se lena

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

`CycleTime` 100 ns units me hota hai, isliye `1.0E-7` se multiply kiya.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/19-analog-filter-pid/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 18. State machine: sabse important pattern](18-state-machine.md) | [Saare chapters](README.md) | [20. Pointers aur references →](20-pointers-and-references.md)
