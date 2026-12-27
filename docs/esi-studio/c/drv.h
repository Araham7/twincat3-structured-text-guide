/* Leadshine EL7 servo drives with EtherCAT: what the ESI file does not say. Source: user manual of the EL7-ECS (V1.1), chapters 5.2 to 5.4, 5.8, 5.10 and 8.
 * The orders need more process data than the drive sends as delivered: esi_full() adds it to 1600h and 1A00h (at most 10 entries each).
 * opt: 2 = position (PP), 4 = speed (PV), 8 = jog (PV). FB_x is put together from the chosen parts. */
enum { DRV_POS = 2, DRV_SPEED = 4, DRV_JOG = 8 };
static const struct { int64_t pdo, index; } DRV_FULL[] = {
    {0x1600, 0x6060}, {0x1600, 0x60FF}, {0x1600, 0x6071}, {0x1600, 0x6081}, {0x1600, 0x6083}, {0x1600, 0x6084}, {0x1600, 0x6087},
    {0x1A00, 0x606C}, {0x1A00, 0x6077}, {0x1A00, 0x60F4}};
static const char DRV_STATE[] =
"// %s: states of the drive (CiA 402, status word 6041h)\n{attribute 'qualified_only'}\nTYPE E_%s_State :\n(\n"
"    NotReady,            // starts, or no connection\n    SwitchOnDisabled,    // off\n    ReadyToSwitchOn,\n    SwitchedOn,\n    OperationEnabled,    // the motor is controlled\n    QuickStop,           // brakes, then goes off\n    Fault\n);\nEND_TYPE\n";
/* parts: 0 = always, else a mask: the line belongs to one of these parts */
typedef struct { int part; const char *text; } Part;
static const Part DRV_PAR[] = {
{0, "    bEnable : BOOL;         // TRUE: the motor holds and takes orders. FALSE: it brakes with fDeceleration, then the current goes off\n"
    "                            // after a fault, STO, quick stop or a lost connection: FALSE, then TRUE again\n"
    "    bReset : BOOL;          // rising edge: reset the fault of the drive and nErrorId\n"
    "    bHalt : BOOL;           // TRUE: brake and wait; FALSE: go on with the same order\n"
    "    bStop : BOOL;           // TRUE: end the order: brake with fDeceleration and hold; no new order while TRUE\n"
    "    bQuickStop : BOOL;      // TRUE: brake as set in 605Ah (as delivered: as hard as it can), then off. This is no emergency stop\n"
    "    bCommOk : BOOL := TRUE; // give it: WcState of the drive = 0. A lost cable leaves old values in the inputs\n"},
{DRV_POS, "    bMoveAbsolute : BOOL;   // rising edge: go to fPosition\n"
    "    bMoveRelative : BOOL;   // rising edge: go on by the distance fPosition\n"
    "    bInterrupt : BOOL;      // TRUE: a new position order replaces the running one at once; FALSE: it is refused (nErrorId 2)\n"
    "    fPosition : LREAL;      // in the unit of fUnitsPerTurn\n"},
{DRV_SPEED, "    bRun : BOOL;            // TRUE: turn with fSpeed, minus = backwards; FALSE: brake and hold\n"},
{DRV_JOG, "    bJogForward : BOOL;     // turn as long as the button is pressed\n    bJogBackward : BOOL;    // both together: stop\n"
    "    fJogSpeed : LREAL := 90.0;            // units per second\n"},
{DRV_POS | DRV_SPEED, "    fSpeed : LREAL := 360.0;              // units per second; may change while it runs\n"},
{0, "    fAcceleration : LREAL := 3600.0;      // units per second in every second\n"
    "    fDeceleration : LREAL := 3600.0;\n"
    "    fMaxRpm : LREAL := 3000.0;            // no order is faster than this; the rated speed of your motor\n"
    "    fUnitsPerTurn : LREAL := 360.0;       // your unit: 360 for degrees, or the way of one motor turn in mm\n"
    "    nStepsPerTurn : UDINT := 10000;       // as in 6092h:01 of the drive\n"
    "    tStopMax : TIME := T#2S;              // bEnable FALSE: after this time the current goes off, even if the motor still turns\n"},
{-1, NULL}};
static const Part DRV_RES[] = {
{0, "    bOn : BOOL;             // the motor is controlled\n"
    "    bFault : BOOL;          // fault in the drive: look at sFault\n"
    "    sFault : STRING(80);    // display of the drive and what it means\n"
    "    bWarning : BOOL;\n"
    "    bBusy : BOOL;           // an order runs or the motor brakes after it\n"},
{DRV_POS, "    bDone : BOOL;           // the position is reached; TRUE until the next order\n"},
{DRV_SPEED | DRV_JOG, "    bAtSpeed : BOOL;        // the wanted speed is reached\n"},
{0, "    bStanding : BOOL;       // slower than 10 rpm for 50 ms\n"
    "    bLimit : BOOL;          // a limit of the drive works (status word, bit 11)\n"
    "    bError : BOOL;\n"
    "    nErrorId : UDINT;       // 1 = a value is not allowed, 2 = another order still runs, 3 = did not switch on in 5 s (main supply? fault?), 4 = position order not taken\n"
    "    fActPosition : LREAL;   // in the unit of fUnitsPerTurn\n"
    "    fActSpeed : LREAL;      // units per second\n"
    "    fActRpm : LREAL;\n"
    "    fActTorque : LREAL;     // percent of the rated torque\n"
    "    fLag : LREAL;           // following error, in your unit\n"},
{-1, NULL}};
static const Part DRV_LOC[] = {
{0, "    fbStart : R_TRIG;\n    fbReset : R_TRIG;\n    tpReset : TP;\n    tonOn : TON;\n    tonStop : TON;\n    tonStill : TON;\n"},
{DRV_POS, "    fbAbsolute : R_TRIG;\n    fbRelative : R_TRIG;\n    tonTake : TON;\n    tonReached : TON;\n    nStep : INT;            // 1 = values, 2 = bit 4 on, 3 = bit 4 off, 4 = on the way\n    nTarget : DINT;\n    bRelativeJob : BOOL;\n    fTarget : LREAL;\n"},
{DRV_SPEED, "    fbRun : R_TRIG;\n    bRunOk : BOOL;          // bRun came while the drive was switched on\n"},
{DRV_JOG, "    fbJog : R_TRIG;\n    bJog : BOOL;\n    bJogOk : BOOL;\n"},
{0, "    wStatus : WORD;\n    wControl : WORD;\n    bArmed : BOOL;          // the drive shall be on\n    bWasOn : BOOL;\n    bStopping : BOOL;\n    bQuick : BOOL;\n    bFree : BOOL;           // orders are allowed\n    bValuesOk : BOOL;\n"
    "    nJob : INT;             // 0 = holds the position, 1 = position, 2 = speed, 3 = jog, 4 = brakes in PV, 5 = brakes in PP\n"
    "    nMode : SINT := 1;      // 1 = PP, 3 = PV\n    fFactor : LREAL;        // steps for one unit\n    fTop : LREAL;           // fMaxRpm in steps per second\n    fWanted : LREAL;\n    nCodeOld : UINT;\n"},
{-1, NULL}};
static const Part DRV_BODY[] = {
{0, "// 1. Units and the state of the drive\n"
    "bValuesOk := nStepsPerTurn > 0 AND fUnitsPerTurn > 0.0 AND fAcceleration > 0.0 AND fDeceleration > 0.0 AND fMaxRpm > 0.0;\n"
    "IF nStepsPerTurn > 0 AND fUnitsPerTurn > 0.0 THEN\n"
    "    fFactor      := UDINT_TO_LREAL(nStepsPerTurn) / fUnitsPerTurn;\n"
    "    fActPosition := DINT_TO_LREAL(_nActualMotorPosition) / fFactor;\n"
    "    fActSpeed    := DINT_TO_LREAL(_nActualMotorVelocity) / fFactor;\n"
    "    fActRpm      := DINT_TO_LREAL(_nActualMotorVelocity) / UDINT_TO_LREAL(nStepsPerTurn) * 60.0;\n"
    "    fLag         := DINT_TO_LREAL(_nPositionLoopError) / fFactor;\n"
    "END_IF\n"
    "fActTorque := INT_TO_LREAL(_nActualMotorTorque) / 10.0;\n"
    "tonStill(IN := ABS(fActRpm) < 10.0, PT := T#50MS);\nbStanding := tonStill.Q;\n"
    "\n"
    "wStatus := UINT_TO_WORD(_nStatusWord);\n"
    "IF NOT bCommOk THEN\n    eState := E_@_State.NotReady;\n"
    "ELSIF (wStatus AND 16#004F) = 16#0008 OR (wStatus AND 16#004F) = 16#000F THEN    // 0F: it still brakes because of the fault\n    eState := E_@_State.Fault;\n"
    "ELSIF (wStatus AND 16#004F) = 16#0040 THEN\n    eState := E_@_State.SwitchOnDisabled;\n"
    "ELSIF (wStatus AND 16#006F) = 16#0021 THEN\n    eState := E_@_State.ReadyToSwitchOn;\n"
    "ELSIF (wStatus AND 16#006F) = 16#0023 THEN\n    eState := E_@_State.SwitchedOn;\n"
    "ELSIF (wStatus AND 16#006F) = 16#0027 THEN\n    eState := E_@_State.OperationEnabled;\n"
    "ELSIF (wStatus AND 16#006F) = 16#0007 THEN\n    eState := E_@_State.QuickStop;\n"
    "ELSE\n    eState := E_@_State.NotReady;\nEND_IF\n"
    "bOn      := eState = E_@_State.OperationEnabled;\n"
    "bFault   := eState = E_@_State.Fault;\n"
    "bWarning := bCommOk AND wStatus.7;\n"
    "bLimit   := bCommOk AND wStatus.11;\n"
    "\n"
    "// 2. On and off. The motor never starts by itself after a fault, STO, quick stop or a lost connection\n"
    "fbStart(CLK := bEnable);\nfbReset(CLK := bReset);\n"
    "IF fbReset.Q THEN\n    nErrorId := 0;\nEND_IF\n"
    "tpReset(IN := fbReset.Q AND bFault, PT := T#100MS);\n"
    "IF fbStart.Q AND bCommOk AND NOT bFault AND NOT bQuickStop THEN\n    bArmed := TRUE;\nEND_IF\n"
    "IF bFault OR NOT bCommOk OR (bWasOn AND NOT bOn) OR (bQuickStop AND NOT bOn) THEN\n    bArmed := FALSE;\nEND_IF\n"
    "bWasOn := bOn;\n"
    "tonOn(IN := bArmed AND bEnable AND NOT bOn, PT := T#5S);\n"
    "IF tonOn.Q THEN\n    bArmed   := FALSE;\n    nErrorId := 3;\nEND_IF\n"
    "bStopping := bArmed AND NOT bEnable;\n"
    "tonStop(IN := bStopping, PT := tStopMax);\n"
    "IF bStopping AND (NOT bOn OR ABS(fActRpm) < 10.0 OR tonStop.Q) THEN\n    bArmed := FALSE;\nEND_IF\n"
    "bQuick := bOn AND (bQuickStop OR bQuick);\n"
    "bFree  := bOn AND bArmed AND NOT bStopping AND NOT bQuick;\n"
    "\n"
    "// 3. Orders\n"},
{DRV_SPEED, "fbRun(CLK := bRun);\nbRunOk := bRun AND (bRunOk OR fbRun.Q) AND bArmed AND NOT bStop;    // after a fault bRun must come again\n"},
{DRV_JOG, "bJog := bJogForward XOR bJogBackward;\nfbJog(CLK := bJog);\nbJogOk := bJog AND (bJogOk OR fbJog.Q) AND bArmed AND NOT bStop;\n"},
{DRV_POS, "fbAbsolute(CLK := bMoveAbsolute);\nfbRelative(CLK := bMoveRelative);\n"},
{0, "IF NOT bOn THEN\n    nJob := 0;\n"
    "ELSIF bStop OR NOT bFree THEN\n    IF nJob = 1 THEN\n        nJob := 5;\n    ELSIF nJob = 2 OR nJob = 3 THEN\n        nJob := 4;\n    END_IF\nEND_IF\n"},
{DRV_SPEED, "IF nJob = 2 AND NOT bRunOk THEN\n    nJob := 4;\nEND_IF\n"},
{DRV_JOG, "IF nJob = 3 AND NOT bJogOk THEN\n    nJob := 4;\nEND_IF\n"},
{0, "IF bFree AND bStanding THEN\n    IF nJob = 5 THEN\n        nJob := 4;                       // over PV: so the drive forgets the old target\n"
    "    ELSIF nJob = 4 AND _nModesOfOperationDisplay = 3 THEN\n        nJob := 0;\n    END_IF\nEND_IF\n"},
{DRV_JOG, "IF bFree AND bJogOk THEN\n    IF NOT bValuesOk THEN\n        nErrorId := 1; bJogOk := FALSE;\n    ELSIF nJob = 0 OR nJob = 4 THEN\n        nJob := 3; nErrorId := 0;@D\n    ELSIF nJob <> 3 THEN\n        nErrorId := 2; bJogOk := FALSE;\n    END_IF\nEND_IF\n"},
{DRV_SPEED, "IF bFree AND bRunOk THEN\n    IF NOT bValuesOk THEN\n        nErrorId := 1; bRunOk := FALSE;\n    ELSIF nJob = 0 OR nJob = 4 THEN\n        nJob := 2; nErrorId := 0;@D\n    ELSIF nJob <> 2 THEN\n        nErrorId := 2; bRunOk := FALSE;\n    END_IF\nEND_IF\n"},
{DRV_POS, "IF bFree AND NOT bStop AND (fbAbsolute.Q OR fbRelative.Q) THEN\n"
    "    fTarget := fPosition * fFactor;\n"
    "    IF (fbAbsolute.Q AND fbRelative.Q) OR (nJob <> 0 AND NOT (nJob = 1 AND nStep = 4 AND bInterrupt)) THEN\n        nErrorId := 2;\n"
    "    ELSIF NOT bValuesOk OR fSpeed <= 0.0 OR ABS(fTarget) > 2147483000.0 THEN\n        nErrorId := 1;\n"
    "    ELSE\n"
    "        nTarget      := LREAL_TO_DINT(fTarget);\n"
    "        bRelativeJob := fbRelative.Q;\n"
    "        nJob := 1; nStep := 1; nErrorId := 0; bDone := FALSE;\n"
    "    END_IF\nEND_IF\n"},
{0, "\n// 4. Values for the drive\n"
    "IF nJob >= 2 AND nJob <= 4 THEN\n    nMode := 3;                          // PV: turn with a speed\nELSE\n    nMode := 1;                          // PP: hold or go to a position\nEND_IF\n"
    "fTop    := fMaxRpm / 60.0 * UDINT_TO_LREAL(nStepsPerTurn);\nfWanted := 0.0;\n"},
{DRV_SPEED, "IF nJob = 2 THEN\n    fWanted := fSpeed * fFactor;\nEND_IF\n"},
{DRV_JOG, "IF nJob = 3 THEN\n    fWanted := ABS(fJogSpeed) * fFactor;\n    IF bJogBackward THEN\n        fWanted := -fWanted;\n    END_IF\nEND_IF\n"},
{0, "_nModesOfOperation := nMode;\n_nTargetVelocity   := LREAL_TO_DINT(LIMIT(-fTop, fWanted, fTop));\n"
    "IF bValuesOk THEN\n    _nProfileTargetAcceleration := LREAL_TO_UDINT(LIMIT(1.0, fAcceleration * fFactor, 2147483000.0));\n    _nProfileTargetDeceleration := LREAL_TO_UDINT(LIMIT(1.0, fDeceleration * fFactor, 2147483000.0));\nEND_IF\n"},
{DRV_POS, "IF fSpeed > 0.0 THEN\n    _nProfileTargetVelocity := LREAL_TO_UDINT(LIMIT(1.0, fSpeed * fFactor, fTop));\nEND_IF\n"},
{0, "\n// 5. Control word: one step nearer to the goal\n"
    "wControl := 0;\nCASE eState OF\n"
    "    E_@_State.Fault:\n        wControl.7 := tpReset.Q;\n"
    "    E_@_State.SwitchOnDisabled:\n        IF bArmed THEN\n            wControl := 16#0006;\n        END_IF\n"
    "    E_@_State.ReadyToSwitchOn:\n        IF bArmed THEN\n            wControl := 16#0007;\n        END_IF\n"
    "    E_@_State.SwitchedOn:\n        IF bArmed THEN\n            wControl := 16#000F;\n        END_IF\n"
    "    E_@_State.OperationEnabled:\n        IF bQuick THEN\n            wControl := 16#0002;\n        ELSIF bArmed THEN\n            wControl   := 16#000F;\n            wControl.8 := bHalt OR bStopping OR nJob = 5;\n        END_IF\n"
    "    E_@_State.QuickStop:                 // wait until it stands: 0 would cut the current at once\n        IF bEnable OR NOT bStanding THEN\n            wControl := 16#0002;\n        END_IF\n"
    "END_CASE\n"},
{DRV_POS, "\n// 6. Position order: bit 4 on, the drive answers with bit 12, bit 4 off, then bit 10 = reached\n"
    "tonTake(IN := nJob = 1 AND nStep < 4, PT := T#1S);\n"
    "tonReached(IN := nJob = 1 AND nStep = 4 AND wStatus.10 AND NOT bHalt, PT := T#20MS);\n"
    "IF nJob = 1 THEN\n"
    "    CASE nStep OF\n"
    "        1:\n            _nProfileTargetPosition := nTarget;\n            IF _nModesOfOperationDisplay = 1 AND NOT wStatus.12 THEN\n                nStep := 2;\n            END_IF\n"
    "        2:\n            wControl.4 := TRUE;\n            wControl.5 := bInterrupt;\n            wControl.6 := bRelativeJob;\n            IF wStatus.12 THEN\n                nStep := 3;\n            END_IF\n"
    "        3:\n            IF NOT wStatus.12 THEN\n                nStep := 4;\n            END_IF\n"
    "        4:\n            IF tonReached.Q THEN\n                bDone := TRUE;\n                nJob  := 0;\n            END_IF\n"
    "    END_CASE\n"
    "    IF tonTake.Q THEN\n        nErrorId := 4;\n        nJob     := 5;\n    END_IF\nEND_IF\n"},
{0, "_nControlWord := WORD_TO_UINT(wControl);\n"
    "bBusy  := nJob <> 0;\nbError := nErrorId <> 0;\n"},
{DRV_SPEED | DRV_JOG, "bAtSpeed := (nJob = 2 OR nJob = 3) AND _nModesOfOperationDisplay = 3 AND wStatus.10 AND NOT bHalt;\n"},
{-1, NULL}};
/* 603Fh -> display, chapter 8 of the manual */
static const struct { int code; const char *text; } DRV_ERR[] = {
{0x2211, "Er 0E0: too much current"}, {0x2212, "Er 0E1: too much current in the power module"}, {0x2218, "Er 0E2: motor cable to earth"}, {0x3130, "Er 0D1: a phase of the main supply is missing"},
{0x3153, "Er 0A3: motor cable is not connected"}, {0x3205, "Er 0B0: voltage of the control supply too low"}, {0x3206, "Er 0B1: voltage of the control supply too high"},
{0x3211, "Er 0C0: DC bus voltage too high (braking energy)"}, {0x3221, "Er 0D0: DC bus voltage too low"}, {0x3222, "Er 0D2: no main supply at L1, L2"},
{0x4210, "Er 0F0: drive too hot"}, {0x4211, "Er 0F1: motor too hot"}, {0x5441, "Er 570: alarm input of the drive"}, {0x7321, "Er 150: encoder is not connected"}, {0x7322, "Er 151: encoder communication"},
{0x7323, "Er 152: start position of the encoder"}, {0x7324, "Er 170: encoder data"}, {0x7325, "Er 153: battery of the encoder, or Er 154"}, {0x7326, "Er 155: turns of the encoder have jumped"}, {0x7328, "Er 157: turn counter of the encoder is full"}, {0x7329, "Er 260: both limit switches"},
{0x8201, "Er 801: EtherCAT communication"}, {0x8210, "Er 82B: no new process data"}, {0x8211, "Er 818: no new process data to the PLC"}, {0x8212, "Er 819: no new process data from the PLC"}, {0x821B, "Er 81B: watchdog, the PLC does not send"},
{0x8301, "Er 102: motor is blocked"}, {0x8303, "Er 103: motor has hit something"}, {0x8310, "Er 101: drive overloaded"}, {0x8311, "Er 100: motor overloaded"},
{0x8313, "Er 1C0: STO, both inputs without 24 V"}, {0x8314, "Er 1C1: STO1 without 24 V"}, {0x8315, "Er 1C2: STO2 without 24 V"}, {0x8401, "Er 190: motor vibrates too much"}, {0x8402, "Er 1A0: too fast"}, {0x8403, "Er 1A1: speed out of control"},
{0x8503, "Er 1B1 or 1BA: gear ratio of the drive"}, {0x8610, "Er 181: speed is too far from the wanted one"}, {0x8611, "Er 180: following error too large"}, {0x8614, "Er 890 or 74x: homing"}, {0x8738, "Er 838: distributed clocks"}, {0xFFF0, "an alarm without its own code: read the display of the drive"}, {0, NULL}};
