/* Servo drives with EtherCAT: what the ESI file does not say.
 * Leadshine EL7: user manual of the EL7-ECS (V1.1), chapters 5.2 to 5.11, 6.8 and 8.
 * SEW MOVIDRIVE modular with CiA402 profile: manual 27805557/EN (07/2023), chapters 4 and 10, and operating instructions 33349126/EN (09/2025), chapter 7.
 * The orders need more process data than the drive sends as delivered: esi_full() adds it to 1600h and 1A00h (EL7: at most 10 entries each).
 * SEW allows 8 entries: in the module "(pp + pv)" esi_full_mod() puts 6071h in the place of 607Ch; the touch probe is switched and read over CoE.
 * opt: 2 = position (PP), 4 = speed (PV), 8 = jog (PV), 16 = torque (PT), 32 = homing (HM), 64 = touch probe, 128 = cyclic (CSP, CSV, CST). FB_x is put together from the chosen parts. 256 = brake test, 512 = the block for inputs, voltage and current, 1024 = open the brake without current (all SEW).
 * DRV_EL and DRV_SEW mark a text for one maker only. The texts use the names of the EL7, SEW_NAME changes them. */
enum { DRV_BRAKE = 256, DRV_VALUES = 512, DRV_OPEN = 1024, DRV_EL = 4096, DRV_SEW = 8192, DRV_POS = 2, DRV_SPEED = 4, DRV_JOG = 8, DRV_TORQUE = 16, DRV_HOME = 32, DRV_PROBE = 64, DRV_CYCLIC = 128 };
static const struct { int64_t pdo, index; } DRV_FULL[] = {
    {0x1600, 0x6060}, {0x1600, 0x60FF}, {0x1600, 0x6071}, {0x1600, 0x6081}, {0x1600, 0x6083}, {0x1600, 0x6084}, {0x1600, 0x6087},
    {0x1A00, 0x606C}, {0x1A00, 0x6077}, {0x1A00, 0x60F4}};
static const int64_t SEW_FULL[][2] = {{0x1600, 0x6071}, {0x1A00, 0x606C}, {0x1A00, 0x60F4}, {0x1A00, 0x6077}, {0x1A00, 0x60B9}};
static const char *SEW_NAME[][2] = {
    {"_nActualMotorPosition", "_nPositionActualValue"}, {"_nActualMotorVelocity", "_nVelocityActualValue"}, {"_nActualMotorTorque", "_nTorqueActualValue"}, {"_nPositionLoopError", "_nFollowingErrorActualValue"},
    {"_nProfileTargetPosition", "_nTargetPosition"}, {"_nProfileTargetVelocity", "_nProfileVelocity"}, {"_nProfileTargetAcceleration", "_nProfileAcceleration"}, {"_nProfileTargetDeceleration", "_nProfileDeceleration"}};
static const char DRV_STATE[] =
"// %s: states of the drive (CiA 402, status word 6041h)\n{attribute 'qualified_only'}\nTYPE E_%s_State :\n(\n"
"    NotReady,            // starts, or no connection\n    SwitchOnDisabled,    // off\n    ReadyToSwitchOn,\n    SwitchedOn,\n    OperationEnabled,    // the motor is controlled\n    QuickStop,           // brakes, then goes off\n    Fault\n);\nEND_TYPE\n";
/* parts: 0 = always, else a mask: the line belongs to one of these parts, and to one maker if DRV_EL or DRV_SEW is in it */
typedef struct { int part; const char *text; } Part;
static const Part DRV_PAR[] = {
{0, "    bEnable : BOOL;         // TRUE: the motor holds and takes orders. FALSE: it brakes with fDeceleration, then the current goes off\n"
    "                            // after a fault, STO, quick stop or a lost connection: FALSE, then TRUE again\n"
    "    bReset : BOOL;          // rising edge: reset the fault of the drive and nErrorId\n"
    "    bHalt : BOOL;           // TRUE: brake and wait; FALSE: go on with the same order\n"
    "    bStop : BOOL;           // TRUE: end the order: brake with fDeceleration and hold; no new order while TRUE\n"
    "    bQuickStop : BOOL;      // TRUE: brake as set in 605Ah @Q, then off. This is no emergency stop\n"
    "    bCommOk : BOOL := TRUE; // give it: WcState of the drive = 0. A lost cable leaves old values in the inputs\n"},
{DRV_POS, "    bMoveAbsolute : BOOL;   // rising edge: go to fPosition\n"
    "    bMoveRelative : BOOL;   // rising edge: go on by the distance fPosition\n"
    "    bInterrupt : BOOL;      // TRUE: a new position order replaces the running one at once; FALSE: it is refused (nErrorId 2)\n"
    "    fPosition : LREAL;      // in the unit of fUnitsPerTurn\n"},
{DRV_POS | DRV_SEW, "    nDirection : INT;       // for bMoveAbsolute on an axis that turns endlessly (modulo range in 607Bh, see FB_@_Settings):\n"
    "                            // 0 = normal, 1 = only backwards, 2 = only forwards, 3 = the shortest way. A change is written over CoE before the move\n"},
{DRV_SPEED, "    bRun : BOOL;            // TRUE: turn with fSpeed, minus = backwards; FALSE: brake and hold\n"},
{DRV_JOG, "    bJogForward : BOOL;     // turn as long as the button is pressed\n    bJogBackward : BOOL;    // both together: stop\n"
    "    fJogSpeed : LREAL := 90.0;            // units per second\n"},
{DRV_TORQUE, "    bTorque : BOOL;         // TRUE: push with fTorque; FALSE: brake and hold. Without a load the motor runs away up to fTorqueMaxRpm\n"
    "    fTorque : LREAL;        // percent of the rated torque, minus = backwards; may change while it runs\n"},
{DRV_CYCLIC, "    nCyclicMode : INT;      // 0 = off, 8 = CSP (position), 9 = CSV (speed), 10 = CST (torque); the block sends a new value in every cycle\n"
    "    fCyclicTarget : LREAL;  // CSP: position, CSV: units per second, CST: percent; may change at any time, the block makes the ramp\n"},
{DRV_TORQUE | DRV_CYCLIC, "    fTorqueSlope : LREAL := 100.0;        // percent per second\n"
    "    fTorqueLimit : LREAL := 100.0;        // no torque order is stronger, percent\n"
    "    fTorqueMaxRpm : LREAL := 300.0;       // from 70 % of this speed on the torque gets weaker; at 150 % the order ends (nErrorId 6). @M\n"
    "    tCycle : TIME := T#10MS;              // cycle time of your PLC task; the ramps need it\n"},
{DRV_HOME, "    bHome : BOOL;           // rising edge: find the zero point with nHomingMethod\n"},
{DRV_HOME | DRV_EL, "    nHomingMethod : SINT := 37;           // 6098h: 37 = the place of this moment is zero, 33 and 34 = next Z signal, 17 and 18 = limit switch, -6 to -1 = hard stop\n"},
{DRV_HOME | DRV_SEW, "    nHomingMethod : SINT := 37;           // 6098h: 37 = the place of this moment is zero, 33 = index pulse backwards, 17 and 18 = limit switch, 26 and 30 = cam,\n"
    "                                          // 1, 2, 10, 14 = the same four, then the index pulse. 607Ch (home offset) is added by the drive\n"},
{DRV_HOME,
    "    fHomingFast : LREAL := 360.0;         // units per second, search for the switch\n"
    "    fHomingSlow : LREAL := 36.0;          // units per second, search for the zero point\n"
    "    fHomingAcceleration : LREAL := 3600.0;\n"
    "    tHomingMax : TIME := T#2M;            // longer: the order ends with nErrorId 5\n"},
{DRV_HOME | DRV_EL,
    "    sNetId : T_AmsNetId;    // AMS NetId of the EtherCAT master; homing writes its values over CoE (library Tc2_EtherCAT)\n"
    "    nSlaveAddr : UINT;      // EtherCAT address of the drive, for example 1004\n"},
{DRV_SEW, "    nStopMode : SINT;       // how bStop brakes: 0 = with fDeceleration, -13 = at the application limit, -14 = emergency stop ramp of the drive. No safety function\n"},
{DRV_HOME | DRV_PROBE | DRV_POS | DRV_SEW,
    "    sNetId : T_AmsNetId;    // AMS NetId of the EtherCAT master; homing, touch probe and nDirection work over CoE (library Tc2_EtherCAT)\n"
    "    nSlaveAddr : UINT;      // EtherCAT address of the drive, for example 1011\n"
    "    nAxis : USINT := 1;     // 2 = second axis of a double module (its objects are 1000h higher)\n"},
{DRV_PROBE | DRV_SEW, "    bProbe : BOOL;          // TRUE: catch the position at the next edge. Again: FALSE, wait until bProbeReady is FALSE, then TRUE\n"
    "    nProbe : USINT := 1;    // touch probe 1 or 2 of the drive\n"
    "    bProbeFalling : BOOL;   // TRUE: falling edge, FALSE: rising edge\n"
    "    nProbeSource : INT;     // 0 = the touch probe input, 1 to 4 = digital input 1 to 4, 5 = hardware zero pulse (60D0h:01)\n"
    "    bProbeEvery : BOOL;     // TRUE: go on catching until bProbe is FALSE. The values are read over CoE, so edges faster than about 0.1 s are only counted\n"},
{DRV_BRAKE | DRV_SEW, "    bBrakeTest : BOOL;      // TRUE: brake test (mode -21) as set up in MOVISUITE, until FALSE: the motor pushes against the closed brake\n"
    "                            // the results are in FB_@_Settings\n"},
{DRV_OPEN | DRV_SEW, "    bOpenBrake : BOOL;      // TRUE: open the brake without current, only while bEnable is FALSE and the motor is off (control word, bit 14)\n"
    "                            // DANGER: a hanging load falls down. The drive only does it if it is allowed under FCB 01 in MOVISUITE\n"
    "    tOpenBrakeMax : TIME := T#10S;        // then the brake closes by itself; again: FALSE, then TRUE\n"},
{DRV_PROBE | DRV_EL, "    bProbe : BOOL;          // TRUE: catch the position at the next rising edge of probe 1 (EXT1). Again: FALSE, then TRUE\n"
    "    bProbeZ : BOOL;         // TRUE: the Z signal of the encoder instead of EXT1\n"
    "    bProbeEvery : BOOL;     // TRUE: catch every edge, not only the first\n"},
{DRV_POS | DRV_SPEED | DRV_CYCLIC, "    fSpeed : LREAL := 360.0;              // units per second; may change while it runs\n"},
{0, "    fAcceleration : LREAL := 3600.0;      // units per second in every second\n"
    "    fDeceleration : LREAL := 3600.0;\n"
    "    fMaxRpm : LREAL := 3000.0;            // no order is faster than this; the rated speed of your motor\n"
    "    fUnitsPerTurn : LREAL := 360.0;       // your unit: 360 for degrees, or the way of one motor turn in mm\n"
    "    nStepsPerTurn : UDINT := @P\n"
    "    tStopMax : TIME := T#2S;              // bEnable FALSE: after this time the current goes off, even if the motor still turns\n"},
{-1, NULL}};
static const Part DRV_RES[] = {
{0, "    bOn : BOOL;             // the motor is controlled\n"
    "    bFault : BOOL;          // fault in the drive: look at sFault\n"
    "    sFault : STRING(80);    // @F\n"
    "    bWarning : BOOL;\n"
    "    bBusy : BOOL;           // an order runs or the motor brakes after it\n"},
{DRV_POS, "    bDone : BOOL;           // the position is reached; TRUE until the next order\n"},
{DRV_SPEED | DRV_JOG, "    bAtSpeed : BOOL;        // the wanted speed is reached\n"},
{DRV_TORQUE | DRV_CYCLIC, "    fTorqueNow : LREAL;     // the torque that is ordered now, after ramp and speed limit, percent\n"},
{DRV_CYCLIC, "    bCyclicReached : BOOL;  // the ramp has reached fCyclicTarget\n"
    "    fSetpoint : LREAL;      // CSP: position, CSV: speed that is ordered now, in your unit\n"},
{DRV_HOME | DRV_EL, "    bHomed : BOOL;          // the drive knows its zero point (status word, bit 15); with an absolute encoder it stays TRUE\n"
    "    nCoeError : UDINT;      // error of the CoE block, with nErrorId 7\n"},
{DRV_HOME | DRV_SEW, "    bHomed : BOOL;          // homing has worked since the PLC started and the connection was never lost\n"},
{DRV_HOME | DRV_PROBE | DRV_POS | DRV_SEW, "    nCoeError : UDINT;      // error of the CoE block, with nErrorId 7\n"},
{DRV_PROBE | DRV_SEW, "    bProbeReady : BOOL;     // the drive waits for the edge\n"
    "    nProbeCount : UINT;     // with bProbeEvery: counter of the drive (60D5h to 60D8h). It changes with every edge, fProbePosition is the newest\n"},
{DRV_OPEN | DRV_SEW, "    bBrakeOpen : BOOL;      // the block orders the brake to open\n"},
{DRV_PROBE, "    bProbeDone : BOOL;      // caught: look at fProbePosition\n    fProbePosition : LREAL; // in your unit\n"},
{0, "    bStanding : BOOL;       // slower than 10 rpm for 50 ms\n"
    "    bLimit : BOOL;          // a limit of the drive works (status word, bit 11)\n"
    "    bError : BOOL;\n"
    "    nErrorId : UDINT;       // 1 = a value is not allowed, 2 = another order still runs, 3 = did not switch on in 5 s (@S), 4 = position order not taken\n@E"
    "    fActPosition : LREAL;   // in the unit of fUnitsPerTurn\n"
    "    fActSpeed : LREAL;      // units per second\n"
    "    fActRpm : LREAL;\n"
    "    fActTorque : LREAL;     // percent of the rated torque\n"
    "    fLag : LREAL;           // following error, in your unit\n"},
{-1, NULL}};
static const Part DRV_LOC[] = {
{0, "    fbStart : R_TRIG;\n    fbReset : R_TRIG;\n    tpReset : TP;\n    tonOn : TON;\n    tonStop : TON;\n    tonStill : TON;\n"},
{DRV_POS, "    fbAbsolute : R_TRIG;\n    fbRelative : R_TRIG;\n    tonTake : TON;\n    tonReached : TON;\n    nStep : INT;            // 1 = values, 2 = bit 4 on, 3 = bit 4 off, 4 = on the way\n    nTarget : DINT;\n    fTarget : LREAL;\n"},
{DRV_POS | DRV_EL, "    bRelativeJob : BOOL;\n"},
{DRV_POS | DRV_SEW, "    bAtTarget : BOOL;       // it still holds at nTarget: a relative order counts from there\n"
    "    fbDirection : FB_EcCoESdoWrite;\n    nDirectionJob : INT;\n    nDirectionNow : INT;    // what 60F2h holds: 0 as delivered, -1 = unknown\n    nDirectionValue : UINT;\n"},
{DRV_SPEED, "    fbRun : R_TRIG;\n    bRunOk : BOOL;          // bRun came while the drive was switched on\n"},
{DRV_JOG, "    fbJog : R_TRIG;\n    bJog : BOOL;\n    bJogOk : BOOL;\n"},
{DRV_TORQUE, "    fbTorque : R_TRIG;\n    bTorqueOk : BOOL;\n"},
{DRV_TORQUE | DRV_CYCLIC, "    fDt : LREAL;            // cycle time in seconds\n    fTorqueRamp : LREAL;\n    fTorqueGoal : LREAL;\n    bTorqueJob : BOOL;\n"},
{DRV_CYCLIC, "    fbCyclic : R_TRIG;\n    bCyclicOk : BOOL;\n    bCyclicWish : BOOL;\n    nCyclicOld : INT;\n    nCyclic : SINT;\n    fRampSpeed : LREAL;     // units per second\n    fGoal : LREAL;\n    fWay : LREAL;\n    fTopUnits : LREAL;\n"},
{DRV_HOME, "    fbHome : R_TRIG;\n    fbWrite : FB_EcCoESdoWrite;\n    tonHoming : TON;\n    tonHomed : TON;\n    nHomeStep : INT;        // 1 to 4 = write the values, 5 = mode 6, 6 = search\n    nIndex : WORD;\n    nSub : BYTE;\n    nLength : UDINT;\n    nValue : UDINT;\n    nMethodJob : SINT;\n"},
{DRV_PROBE | DRV_EL, "    bProbeFresh : BOOL;     // the old result is gone\n    nProbe : UINT;\n"},
{DRV_PROBE | DRV_SEW, "    fbProbeWrite : FB_EcCoESdoWrite;\n    fbProbeRead : FB_EcCoESdoRead;\n    nProbeStep : INT;       // 1 = old one off, 2 = source, 3 = on, 4 = wait for the edge, 5 = read the position, 6 = off, 7 and 8 = read the counter\n"
    "    bProbeLock : BOOL;\n    nProbeWord : UINT;      // for 60B8h\n    nProbeMask : UINT;      // the bit in 60B9h: caught\n    nProbeIndex : WORD;     // 60BAh to 60BDh: the position\n    nProbeSub : BYTE;\n    nProbeIx : WORD;\n    nProbeValue : UINT;\n    nProbePos : DINT;\n    nProbeCnt : UINT;\n    bProbeAll : BOOL;\n    nProbeNext : INT;\n"},
{DRV_SEW, "    bStopMode : BOOL;\n"},
{DRV_HOME | DRV_PROBE | DRV_POS | DRV_SEW, "    nOffset : WORD;         // 1000h for the second axis\n"},
{DRV_OPEN | DRV_SEW, "    fbOpen : R_TRIG;\n    tonOpen : TON;\n"},
{DRV_BRAKE | DRV_SEW, "    fbBrake : R_TRIG;\n    bBrakeOk : BOOL;\n"},
{0, "    wStatus : WORD;\n    wControl : WORD;\n    bArmed : BOOL;          // the drive shall be on\n    bWasOn : BOOL;\n    bStopping : BOOL;\n    bQuick : BOOL;\n    bFree : BOOL;           // orders are allowed\n    bValuesOk : BOOL;\n"
    "    nJob : INT;             // 0 = holds the position, 1 = position, 2 = speed, 3 = jog, 4 = brakes in PV, 5 = brakes in PP, 6 = torque, 7 = homing, 8 = cyclic@B\n"
    "@K    fFactor : LREAL;        // steps for one unit\n    fTop : LREAL;           // fMaxRpm in steps per second\n    fWanted : LREAL;\n"},
{DRV_EL, "    nCodeOld : UINT;\n"},
{-1, NULL}};
static const Part DRV_BODY[] = {
{0, "// 1. Units and the state of the drive\n"
    "bValuesOk := nStepsPerTurn > 0 AND fUnitsPerTurn > 0.0 AND fAcceleration > 0.0 AND fDeceleration > 0.0 AND fMaxRpm > 0.0;\n"
    "@T"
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
{DRV_SEW, "bStopMode := bStop AND (nStopMode = -13 OR nStopMode = -14);\n"},
{DRV_HOME | DRV_PROBE | DRV_POS | DRV_SEW, "nOffset := 0;\nIF nAxis = 2 THEN\n    nOffset := 16#1000;\nEND_IF\n"},
{DRV_SPEED, "fbRun(CLK := bRun);\nbRunOk := bRun AND (bRunOk OR fbRun.Q) AND bArmed AND NOT bStop;    // after a fault bRun must come again\n"},
{DRV_JOG, "bJog := bJogForward XOR bJogBackward;\nfbJog(CLK := bJog);\nbJogOk := bJog AND (bJogOk OR fbJog.Q) AND bArmed AND NOT bStop;\n"},
{DRV_POS, "fbAbsolute(CLK := bMoveAbsolute);\nfbRelative(CLK := bMoveRelative);\n"},
{DRV_TORQUE, "fbTorque(CLK := bTorque);\nbTorqueOk := bTorque AND (bTorqueOk OR fbTorque.Q) AND bArmed AND NOT bStop;\n"},
{DRV_HOME, "fbHome(CLK := bHome);\n"},
{DRV_BRAKE | DRV_SEW, "fbBrake(CLK := bBrakeTest);\nbBrakeOk := bBrakeTest AND (bBrakeOk OR fbBrake.Q) AND bArmed AND NOT bStop;\n"},
{DRV_CYCLIC, "bCyclicWish := nCyclicMode <> 0 AND nCyclicMode = nCyclicOld;     // another mode: brake first, then start again\nnCyclicOld  := nCyclicMode;\nfbCyclic(CLK := bCyclicWish);\nbCyclicOk := bCyclicWish AND (bCyclicOk OR fbCyclic.Q) AND bArmed AND NOT bStop;\n"},
{0, "IF NOT bOn THEN\n    nJob := 0;\n"
    "ELSIF bStop OR NOT bFree THEN\n    IF nJob = 1 THEN\n        nJob := 5;\n    ELSIF nJob <> 0 AND nJob <> 5 THEN\n        nJob := 4;\n    END_IF\nEND_IF\n"},
{DRV_SEW, "IF bStopMode AND nJob = 5 THEN\n    nJob := 4;\nEND_IF\n"},
{DRV_SPEED, "IF nJob = 2 AND NOT bRunOk THEN\n    nJob := 4;\nEND_IF\n"},
{DRV_JOG, "IF nJob = 3 AND NOT bJogOk THEN\n    nJob := 4;\nEND_IF\n"},
{DRV_TORQUE, "IF nJob = 6 AND NOT bTorqueOk THEN\n    nJob := 4;\nEND_IF\n"},
{DRV_BRAKE | DRV_SEW, "IF nJob = 9 AND NOT bBrakeOk THEN\n    nJob := 4;\nEND_IF\n"},
{DRV_POS | DRV_SEW, "IF NOT bOn OR nJob > 1 THEN\n    bAtTarget := FALSE;\nEND_IF\n"},
{DRV_CYCLIC, "IF nJob = 8 AND NOT bCyclicOk THEN\n    nJob := 4;\nEND_IF\n"},
{0, "IF bFree AND bStanding THEN\n    IF nJob = 5 THEN\n        nJob := 4;                       // over PV: so the drive forgets the old target\n"
    "    ELSIF nJob = 4 AND @R THEN\n        nJob := 0;\n    END_IF\nEND_IF\n"},
{DRV_JOG, "IF bFree AND bJogOk THEN\n    IF NOT bValuesOk THEN\n        nErrorId := 1; bJogOk := FALSE;\n    ELSIF nJob = 0 OR nJob = 4 THEN\n        nJob := 3; nErrorId := 0;@D\n    ELSIF nJob <> 3 THEN\n        nErrorId := 2; bJogOk := FALSE;\n    END_IF\nEND_IF\n"},
{DRV_SPEED, "IF bFree AND bRunOk THEN\n    IF NOT bValuesOk THEN\n        nErrorId := 1; bRunOk := FALSE;\n    ELSIF nJob = 0 OR nJob = 4 THEN\n        nJob := 2; nErrorId := 0;@D\n    ELSIF nJob <> 2 THEN\n        nErrorId := 2; bRunOk := FALSE;\n    END_IF\nEND_IF\n"},
{DRV_POS, "IF bFree AND NOT bStop AND (fbAbsolute.Q OR fbRelative.Q) THEN\n"
    "    fTarget := fPosition * fFactor;\n"},
{DRV_POS | DRV_SEW, "    IF fbRelative.Q AND (nJob = 1 OR (bAtTarget AND ABS(DINT_TO_LREAL(nTarget) - DINT_TO_LREAL(_nPositionActualValue)) < 1000.0)) THEN      // bits 5 and 6 of the SEW control word choose the direction, so the way is added here\n        fTarget := fTarget + DINT_TO_LREAL(nTarget);\n    ELSIF fbRelative.Q THEN\n        fTarget := fTarget + DINT_TO_LREAL(_nPositionActualValue);\n    END_IF\n"},
{DRV_POS,
    "    IF (fbAbsolute.Q AND fbRelative.Q) OR (nJob <> 0 AND NOT (nJob = 1 AND nStep = 4 AND bInterrupt)) THEN\n        nErrorId := 2;\n"
    "    ELSIF NOT bValuesOk OR fSpeed <= 0.0 OR ABS(fTarget) > 2147483000.0@X THEN\n        nErrorId := 1;\n"
    "    ELSE\n"
    "        nTarget := LREAL_TO_DINT(fTarget);\n"},
{DRV_POS | DRV_EL, "        bRelativeJob := fbRelative.Q;\n"},
{DRV_POS,
    "        nJob := 1; nStep := @Z; nErrorId := 0; bDone := FALSE;\n"
    "    END_IF\nEND_IF\n"},
{DRV_TORQUE, "IF bFree AND bTorqueOk THEN\n    IF NOT bValuesOk OR fTorqueSlope <= 0.0 OR fTorqueMaxRpm <= 0.0 OR tCycle = T#0MS THEN\n        nErrorId := 1; bTorqueOk := FALSE;\n    ELSIF nJob = 0 THEN\n        nJob := 6; nErrorId := 0; fTorqueRamp := 0.0;@D\n    ELSIF nJob <> 6 AND nJob <> 4 THEN\n        nErrorId := 2; bTorqueOk := FALSE;\n    END_IF\nEND_IF\n"},
{DRV_CYCLIC, "IF bFree AND bCyclicOk THEN\n    IF NOT bValuesOk OR fSpeed <= 0.0 OR fTorqueSlope <= 0.0 OR fTorqueMaxRpm <= 0.0 OR tCycle = T#0MS OR nCyclicMode < 8 OR nCyclicMode > 10 THEN\n        nErrorId := 1; bCyclicOk := FALSE;\n    ELSIF nJob = 0 THEN\n        nJob := 8; nErrorId := 0; nCyclic := INT_TO_SINT(nCyclicMode); fTorqueRamp := 0.0;@D\n    ELSIF nJob <> 8 AND nJob <> 4 THEN\n        nErrorId := 2; bCyclicOk := FALSE;\n    END_IF\nEND_IF\n"},
{DRV_HOME, "IF bFree AND NOT bStop AND fbHome.Q THEN\n    IF nJob <> 0 THEN\n        nErrorId := 2;\n"
    "    ELSIF NOT bValuesOk OR fHomingFast <= 0.0 OR fHomingSlow <= 0.0 OR fHomingAcceleration <= 0.0 OR @U THEN\n        nErrorId := 1;\n"
    "    ELSE\n        nJob := 7; nHomeStep := 1; nErrorId := 0; nCoeError := 0; nMethodJob := nHomingMethod;@D\n    END_IF\nEND_IF\n"},
{DRV_BRAKE | DRV_SEW, "IF bFree AND bBrakeOk THEN\n    IF nJob = 0 THEN\n        nJob := 9; nErrorId := 0;@D\n    ELSIF nJob <> 9 AND nJob <> 4 THEN\n        nErrorId := 2; bBrakeOk := FALSE;\n    END_IF\nEND_IF\n"},
{0, "\n// 4. Values for the drive\n"
    "IF nJob >= 2 AND nJob <= 4 THEN\n    nMode := 3;                          // PV: turn with a speed\n@V"},
{DRV_SEW, "IF nJob = 4 AND bStopMode THEN\n    nMode := nStopMode;\nEND_IF\n"},
{DRV_BRAKE | DRV_SEW, "IF nJob = 9 THEN\n    nMode := -21;\nEND_IF\n"},
{DRV_TORQUE, "IF nJob = 6 AND NOT bHalt THEN\n    nMode := @W\nELSIF nJob = 6 THEN\n    nMode := 3;                          // halt: brake with a speed of 0\nEND_IF\n"},
{DRV_HOME | DRV_SEW, "// the search can start with mode 6, so its values must be in the drive before\n"},
{DRV_HOME, "IF nJob = 7@L THEN\n    nMode := 6;\nEND_IF\n"},
{DRV_CYCLIC, "IF nJob = 8 THEN\n    nMode := nCyclic;\n    IF nCyclic = 10 AND bHalt THEN\n        nMode := 3;\n    END_IF\nEND_IF\n"},
{0,     "fTop    := fMaxRpm / 60.0 * UDINT_TO_LREAL(nStepsPerTurn);\nfWanted := 0.0;\n"},
{DRV_SPEED, "IF nJob = 2 THEN\n    fWanted := fSpeed * fFactor;\nEND_IF\n"},
{DRV_JOG, "IF nJob = 3 THEN\n    fWanted := ABS(fJogSpeed) * fFactor;\n    IF bJogBackward THEN\n        fWanted := -fWanted;\n    END_IF\nEND_IF\n"},
{DRV_CYCLIC, "\n// the ramp of the cyclic modes: a little step in every cycle\n"
    "bCyclicReached := FALSE;\n"
    "IF nJob = 8 AND nCyclic < 10 THEN\n"
    "    fTopUnits := fTop / fFactor;\n"
    "    IF _nModesOfOperationDisplay <> nCyclic THEN\n"
    "        fSetpoint  := fActPosition;      // follow the motor until the drive has changed its mode\n"
    "        fRampSpeed := 0.0;\n"
    "    ELSE\n"
    "        IF bHalt THEN\n            fGoal := 0.0;\n"
    "        ELSIF nCyclic = 9 THEN\n            fGoal := LIMIT(-fTopUnits, fCyclicTarget, fTopUnits);\n"
    "        ELSE\n"
    "            fWay  := fCyclicTarget - fSetpoint;\n"
    "            fGoal := MIN(fSpeed, fTopUnits, SQRT(2.0 * fDeceleration * ABS(fWay) + fDeceleration * fDt * fDeceleration * fDt / 4.0) - fDeceleration * fDt / 2.0);\n"
    "            IF fWay < 0.0 THEN\n                fGoal := -fGoal;\n            END_IF\n"
    "        END_IF\n"
    "        IF fGoal * fRampSpeed < 0.0 THEN\n            fGoal := 0.0;                 // the other direction: over standstill\n        END_IF\n"
    "        IF ABS(fGoal) > ABS(fRampSpeed) THEN\n            fRampSpeed := LIMIT(fRampSpeed - fAcceleration * fDt, fGoal, fRampSpeed + fAcceleration * fDt);\n"
    "        ELSE\n            fRampSpeed := LIMIT(fRampSpeed - fDeceleration * fDt * 1.1, fGoal, fRampSpeed + fDeceleration * fDt * 1.1);\n        END_IF\n"
    "        IF nCyclic = 8 THEN\n"
    "            IF NOT bHalt AND ABS(fCyclicTarget - fSetpoint) <= ABS(fRampSpeed) * fDt + 0.5 / fFactor THEN\n"
    "                fSetpoint := fCyclicTarget; fRampSpeed := 0.0; bCyclicReached := TRUE;\n"
    "            ELSE\n                fSetpoint := fSetpoint + fRampSpeed * fDt;\n            END_IF\n"
    "        ELSE\n            fSetpoint := fRampSpeed; bCyclicReached := NOT bHalt AND fRampSpeed = LIMIT(-fTopUnits, fCyclicTarget, fTopUnits);\n        END_IF\n"
    "    END_IF\n"
    "    IF nCyclic = 8 THEN\n        _nProfileTargetPosition := LREAL_TO_DINT(LIMIT(-2147483000.0, fSetpoint * fFactor, 2147483000.0));\n    ELSE\n        fWanted := fRampSpeed * fFactor;\n    END_IF\n"
    "END_IF\n"},
{DRV_TORQUE | DRV_CYCLIC, "\n// torque: ramp, limit, and weaker near the highest speed\n"
    "bTorqueJob := (nMode = 4 OR nMode = 10) AND _nModesOfOperationDisplay = nMode;\nfTorqueNow := 0.0;\n"
    "IF bTorqueJob THEN\n"},
{DRV_TORQUE, "    IF nJob = 6 THEN\n        fTorqueGoal := fTorque;\n    END_IF\n"},
{DRV_CYCLIC, "    IF nJob = 8 THEN\n        fTorqueGoal := fCyclicTarget;\n    END_IF\n"},
{DRV_TORQUE | DRV_CYCLIC, "    fTorqueGoal := LIMIT(-ABS(fTorqueLimit), fTorqueGoal, ABS(fTorqueLimit));\n"
    "    fTorqueRamp := LIMIT(fTorqueRamp - fTorqueSlope * fDt, fTorqueGoal, fTorqueRamp + fTorqueSlope * fDt);\n"
    "    fTorqueNow  := fTorqueRamp;\n"
    "    IF fTorqueNow * fActRpm > 0.0 THEN\n        fTorqueNow := fTorqueNow * LIMIT(0.0, (1.0 - ABS(fActRpm) / fTorqueMaxRpm) / 0.3, 1.0);\n    END_IF\n"
    "    IF ABS(fActRpm) > 1.5 * fTorqueMaxRpm THEN\n        nErrorId := 6; nJob := 4; nMode := 3; fTorqueNow := 0.0;@O\n    END_IF\n"
    "ELSE\n    fTorqueRamp := 0.0;\nEND_IF\n"
    "_nTargetTorque := LREAL_TO_INT(LIMIT(-32000.0, fTorqueNow * 10.0, 32000.0));\n"},
{DRV_TORQUE | DRV_CYCLIC | DRV_EL, "_nTorqueSlope  := 1000000;               // the ramp is made here, the drive shall follow at once\n"},
{DRV_CYCLIC, "IF nJob = 8 AND nCyclic = 10 THEN\n    bCyclicReached := bTorqueJob AND fTorqueRamp = fTorqueGoal;\nEND_IF\n"},
{DRV_PROBE | DRV_SEW, "\n// touch probe: 60B8h switches it on (over CoE), 60B9h tells that it has caught, 60BAh to 60BDh hold the position\n"
    "IF NOT bProbe THEN\n    bProbeLock := FALSE; bProbeDone := FALSE;\nEND_IF\n"
    "IF nProbeStep = 0 AND bProbe AND NOT bProbeLock AND bCommOk THEN\n"
    "    bProbeLock := TRUE;\n"
    "    IF nProbe < 1 OR nProbe > 2 OR nProbeSource < 0 OR nProbeSource > 5 THEN\n        nErrorId := 1;\n"
    "    ELSE\n"
    "        nProbeStep := 1; nProbeWord := 16#0011; nProbeMask := 2; nProbeIndex := 16#60BA;      // on, rising edge\n"
    "        IF bProbeFalling THEN\n            nProbeWord := 16#0021; nProbeMask := 4; nProbeIndex := 16#60BB;\n        END_IF\n"
    "        bProbeAll := bProbeEvery;\n        IF bProbeAll THEN\n            nProbeWord := nProbeWord + 2;\n        END_IF\n"
    "        IF nProbeSource > 0 THEN\n            nProbeWord := nProbeWord + 8;    // the source is in 60D0h:01\n        END_IF\n"
    "        IF nProbe = 2 THEN\n            nProbeWord := nProbeWord * 256; nProbeMask := nProbeMask * 256; nProbeIndex := nProbeIndex + 2;\n        END_IF\n"
    "    END_IF\nEND_IF\n"
    "bProbeReady := (nProbeStep = 4 OR nProbeStep = 8) AND bCommOk;\n"
    "IF nProbeStep = 4 THEN\n"
    "    IF NOT bProbe OR NOT bCommOk THEN\n        nProbeStep := 6;\n"
    "    ELSIF (_nTouchProbeStatus AND nProbeMask) <> 0 THEN\n        nProbeStep := 5;\n        IF bProbeAll THEN\n            nProbeStep := 7;                 // first the counter, then the position\n        END_IF\n    END_IF\n"
    "ELSIF nProbeStep = 5 THEN\n"
    "    fbProbeRead(sNetId := sNetId, nSlaveAddr := nSlaveAddr, nIndex := nProbeIndex + nOffset, nSubIndex := 0, pDstBuf := ADR(nProbePos), cbBufLen := 4, bExecute := TRUE, tTimeout := T#2S);\n"
    "    IF NOT fbProbeRead.bBusy THEN\n"
    "        nProbeNext := 6;\n"
    "        IF fbProbeRead.bError THEN\n            nCoeError := fbProbeRead.nErrId; nErrorId := 7;\n"
    "        ELSIF bProbe AND fFactor > 0.0 THEN\n            fProbePosition := DINT_TO_LREAL(nProbePos) / fFactor; bProbeDone := TRUE;\n"
    "            IF bProbeAll THEN\n                nProbeCount := nProbeCnt; nProbeNext := 8;\n            END_IF\n        END_IF\n"
    "        fbProbeRead(bExecute := FALSE); nProbeStep := nProbeNext;\n"
    "    END_IF\n"
    "ELSIF nProbeStep >= 7 THEN\n"
    "    nProbeIx := nProbeIndex + 16#001B;       // 60BAh -> 60D5h: the counter of the same edge\n"
    "    fbProbeRead(sNetId := sNetId, nSlaveAddr := nSlaveAddr, nIndex := nProbeIx + nOffset, nSubIndex := 0, pDstBuf := ADR(nProbeCnt), cbBufLen := 2, bExecute := TRUE, tTimeout := T#2S);\n"
    "    IF NOT fbProbeRead.bBusy THEN\n"
    "        IF fbProbeRead.bError THEN\n            nCoeError := fbProbeRead.nErrId; nErrorId := 7; nProbeStep := 6;\n"
    "        ELSIF NOT bProbe OR NOT bCommOk THEN\n            nProbeStep := 6;\n"
    "        ELSIF nProbeStep = 7 OR nProbeCnt <> nProbeCount THEN\n            nProbeStep := 5;\n        END_IF\n"
    "        fbProbeRead(bExecute := FALSE);\n"
    "    END_IF\n"
    "ELSIF nProbeStep > 0 THEN\n"
    "    nProbeIx := 16#60B8; nProbeSub := 0; nProbeValue := 0;\n"
    "    IF nProbeStep = 2 THEN\n        nProbeIx := 16#60D0; nProbeSub := 1; nProbeValue := INT_TO_UINT(nProbeSource);\n    ELSIF nProbeStep = 3 THEN\n        nProbeValue := nProbeWord;\n    END_IF\n"
    "    fbProbeWrite(sNetId := sNetId, nSlaveAddr := nSlaveAddr, nIndex := nProbeIx + nOffset, nSubIndex := nProbeSub, pSrcBuf := ADR(nProbeValue), cbBufLen := 2, bExecute := TRUE, tTimeout := T#2S);\n"
    "    IF NOT fbProbeWrite.bBusy THEN\n"
    "        IF fbProbeWrite.bError THEN\n            nCoeError := fbProbeWrite.nErrId; nErrorId := 7; nProbeStep := 0;\n"
    "        ELSIF nProbeStep = 6 THEN\n            nProbeStep := 0;\n"
    "        ELSIF nProbeStep = 1 AND (nProbeWord AND 16#0808) = 0 THEN\n            nProbeStep := 3;                 // no source to write\n"
    "        ELSE\n            nProbeStep := nProbeStep + 1;\n        END_IF\n"
    "        fbProbeWrite(bExecute := FALSE);\n"
    "    END_IF\nEND_IF\n"},
{DRV_PROBE | DRV_EL, "\n// touch probe 1: 60B8h switches it on, 60B9h tells that it has caught, 60BAh is the position\n"
    "nProbe := 0;\nIF bProbe AND bCommOk THEN\n    nProbe := 16#0011;                   // probe 1 on, rising edge\n    IF bProbeEvery THEN\n        nProbe := nProbe + 2;\n    END_IF\n    IF bProbeZ THEN\n        nProbe := nProbe + 4;\n    END_IF\nEND_IF\n"
    "IF NOT bProbe THEN\n    bProbeFresh := FALSE; bProbeDone := FALSE;\n"
    "ELSIF NOT _nTouchProbeStatus.1 THEN\n    bProbeFresh := TRUE;\n"
    "ELSIF bProbeFresh AND _nTouchProbeStatus.0 AND bCommOk AND fFactor > 0.0 THEN\n    bProbeDone     := TRUE;\n    fProbePosition := DINT_TO_LREAL(_nTouchProbePos1PosValue) / fFactor;\nEND_IF\n"
    "_nTouchProbeFunction := nProbe;\n"},
{0, "_nModesOfOperation := nMode;\n_nTargetVelocity   := LREAL_TO_DINT(LIMIT(-fTop, fWanted, fTop));\n"
    "IF bValuesOk THEN\n    _nProfileTargetAcceleration := LREAL_TO_UDINT(LIMIT(1.0, fAcceleration * fFactor, 2147483000.0));\n    _nProfileTargetDeceleration := LREAL_TO_UDINT(LIMIT(1.0, fDeceleration * fFactor, 2147483000.0));\nEND_IF\n"},
{DRV_POS, "IF fSpeed > 0.0 THEN\n    _nProfileTargetVelocity := LREAL_TO_UDINT(LIMIT(1.0, fSpeed * fFactor, fTop));\nEND_IF\n"},
{0, "\n// 5. Control word: one step nearer to the goal\n"
    "wControl := 0;\nCASE eState OF\n"
    "    E_@_State.Fault:\n        wControl.7 := tpReset.Q;\n"
    "    E_@_State.SwitchOnDisabled:\n        IF bArmed THEN\n            wControl := 16#0006;\n        END_IF\n"
    "    E_@_State.ReadyToSwitchOn:\n        IF bArmed THEN\n            wControl := 16#0007;\n        END_IF\n"
    "    E_@_State.SwitchedOn:\n        IF bArmed THEN\n            wControl := 16#000F;\n        END_IF\n"
    "    E_@_State.OperationEnabled:\n        IF bQuick THEN\n            wControl := 16#0002;\n        ELSIF bArmed THEN\n            wControl   := 16#000F;\n            wControl.8 := (bHalt AND nJob <> 8@C) OR bStopping OR nJob = 5;@H\n        END_IF\n"
    "    E_@_State.QuickStop:                 // wait until it stands: 0 would cut the current at once\n        IF bEnable OR NOT bStanding THEN\n            wControl := 16#0002;\n        END_IF\n"
    "END_CASE\n"},
{DRV_POS | DRV_SEW, "\n// the direction for an endless axis: 60F2h and the bits 5 and 6 of the control word must say the same\n"
    "IF NOT bCommOk AND nDirectionNow <> 0 THEN\n    nDirectionNow := -1;\nEND_IF\n"
    "IF nJob = 1 AND nStep = 0 THEN\n"
    "    IF nDirectionNow = nDirectionJob THEN\n        nStep := 1;\n"
    "    ELSE\n"
    "        nDirectionValue := INT_TO_UINT(nDirectionJob) * 64;\n"
    "        fbDirection(sNetId := sNetId, nSlaveAddr := nSlaveAddr, nIndex := 16#60F2 + nOffset, nSubIndex := 0, pSrcBuf := ADR(nDirectionValue), cbBufLen := 2, bExecute := TRUE, tTimeout := T#2S);\n"
    "        IF NOT fbDirection.bBusy THEN\n"
    "            IF fbDirection.bError THEN\n                nCoeError := fbDirection.nErrId; nErrorId := 7; nDirectionNow := -1; nJob := 5;\n"
    "            ELSE\n                nDirectionNow := nDirectionJob; nStep := 1;\n            END_IF\n"
    "            fbDirection(bExecute := FALSE);\n"
    "        END_IF\n"
    "    END_IF\n"
    "ELSIF fbDirection.bBusy THEN\n    nDirectionNow := -1;                  // the order ended while it was written\n    fbDirection(bExecute := FALSE);\nEND_IF\n"},
{DRV_POS, "\n// 6. Position order: bit 4 on, the drive answers with bit 12, bit 4 off, then bit 10 = reached\n"
    "tonTake(IN := nJob = 1 AND nStep > 0 AND nStep < 4@G, PT := T#1S);\n"
    "tonReached(IN := nJob = 1 AND nStep = 4 AND wStatus.10 AND NOT bHalt, PT := T#20MS);\n"
    "IF nJob = 1 THEN\n@I"
    "    CASE nStep OF\n"
    "        1:\n            _nProfileTargetPosition := nTarget;\n            IF _nModesOfOperationDisplay = 1 AND NOT wStatus.12@G THEN\n                nStep := 2;\n            END_IF\n"
    "        2:\n            wControl.4 := TRUE;\n@J            IF wStatus.12 THEN\n                nStep := 3;\n            END_IF\n"
    "        3:\n            IF NOT wStatus.12 THEN\n                nStep := 4;\n            END_IF\n"
    "        4:\n            IF tonReached.Q THEN\n                bDone := TRUE;@A\n                nJob  := 0;\n            END_IF\n"
    "    END_CASE\n"
    "    IF tonTake.Q THEN\n        nErrorId := 4;\n        nJob     := 5;\n    END_IF\nEND_IF\n"},
{DRV_HOME | DRV_SEW, "\n// @N. Homing: write the values over CoE, mode 6, bit 4; done = bit 12, bit 13 = failed\n"
    "tonHomed(IN := nJob = 7 AND nHomeStep = 6 AND wStatus.12 AND bStanding AND NOT bHalt, PT := T#100MS);\n"
    "IF NOT bCommOk OR (nJob = 7 AND NOT tonHomed.Q) THEN\n    bHomed := FALSE;\nELSIF tonHomed.Q THEN\n    bHomed := TRUE;\nEND_IF\n"},
{DRV_HOME | DRV_EL, "\n// @N. Homing: write the values over CoE, mode 6, bit 4; done = bits 10 and 12 together, bit 13 = failed\n"
    "bHomed := bCommOk AND wStatus.15 AND (_nModesOfOperationDisplay = 1 OR _nModesOfOperationDisplay = 6 OR _nModesOfOperationDisplay = 8);\n"
    "tonHomed(IN := nJob = 7 AND nHomeStep = 6 AND wStatus.10 AND wStatus.12 AND NOT bHalt, PT := T#100MS);\n"},
{DRV_HOME, "tonHoming(IN := nJob = 7, PT := tHomingMax);\n"
    "IF nJob = 7 AND nHomeStep <= 4 THEN\n"
    "    nSub := 0; nLength := 4;\n"
    "    CASE nHomeStep OF\n"
    "        1: nIndex := 16#6098; nLength := 1; nValue := USINT_TO_UDINT(SINT_TO_USINT(nMethodJob));\n"
    "        2: nIndex := 16#6099; nSub := 1; nValue := LREAL_TO_UDINT(LIMIT(1.0, fHomingFast * fFactor, fTop));\n"
    "        3: nIndex := 16#6099; nSub := 2; nValue := LREAL_TO_UDINT(LIMIT(1.0, fHomingSlow * fFactor, fTop));\n"
    "        4: nIndex := 16#609A; nValue := LREAL_TO_UDINT(LIMIT(1.0, fHomingAcceleration * fFactor, 2147483000.0));\n"
    "    END_CASE\n"
    "    fbWrite(sNetId := sNetId, nSlaveAddr := nSlaveAddr, nIndex := nIndex@+, nSubIndex := nSub, pSrcBuf := ADR(nValue), cbBufLen := nLength, bExecute := TRUE, tTimeout := T#2S);\n"
    "    IF NOT fbWrite.bBusy THEN\n"
    "        IF fbWrite.bError THEN\n            nCoeError := fbWrite.nErrId; nErrorId := 7; nJob := 4;\n"
    "        ELSE\n            nHomeStep := nHomeStep + 1;\n        END_IF\n"
    "        fbWrite(bExecute := FALSE);\n"
    "    END_IF\n"
    "ELSE\n    fbWrite(bExecute := FALSE);\nEND_IF\n"
    "IF nJob = 7 AND nHomeStep = 5 AND _nModesOfOperationDisplay = 6 THEN\n    nHomeStep := 6;\n"
    "ELSIF nJob = 7 AND nHomeStep = 6 THEN\n"
    "    wControl.4 := TRUE;\n"
    "    IF tonHomed.Q THEN\n        nJob := 0;\n"
    "    ELSIF wStatus.13 THEN\n        nErrorId := 5; nJob := 4;\n    END_IF\nEND_IF\n"
    "IF tonHoming.Q THEN\n    nErrorId := 5; nJob := 4;\nEND_IF\n"},
{DRV_OPEN | DRV_SEW, "\n// the brake without current: only while the drive is off\n"
    "fbOpen(CLK := bOpenBrake);\ntonOpen(IN := bBrakeOpen, PT := tOpenBrakeMax);\n"
    "bBrakeOpen := bOpenBrake AND (bBrakeOpen OR fbOpen.Q) AND bCommOk AND NOT bFault AND NOT bEnable AND NOT bArmed AND NOT bOn AND eState <> E_@_State.QuickStop AND NOT tonOpen.Q;\n"
    "wControl.14 := bBrakeOpen;\n"},
{0, "_nControlWord := WORD_TO_UINT(wControl);\n"
    "bBusy  := nJob <> 0;\nbError := nErrorId <> 0;\n"},
{DRV_SPEED | DRV_JOG, "bAtSpeed := (nJob = 2 OR nJob = 3) AND _nModesOfOperationDisplay = 3 AND @Y AND NOT bHalt;\n"},
{-1, NULL}};
static const Part DRV_SET_DECL[] = {{0,
"// Parameters of the drive over CoE. Needs the library Tc2_EtherCAT. Only while the motor is off (bOn of FB_@ is FALSE)\n"},
{DRV_EL, "// bSave writes to the memory of the drive, which wears out: never in every cycle\n"},
{DRV_SEW, "// The values are gone at power off, unless you save them with MOVISUITE; or put them in the startup list of the drive in TwinCAT\n"},
{0,
"FUNCTION_BLOCK FB_@_Settings\n"
"VAR_INPUT\n"
"    sNetId : T_AmsNetId;    // AMS NetId of the EtherCAT master, from its tab EtherCAT\n"
"    nSlaveAddr : UINT;      // EtherCAT address of the drive, for example 1004\n"
"    bReadInfo : BOOL;       // rising edge: read everything below into the outputs\n"
"    bSetup : BOOL;          // rising edge: write every input below that is not -1. It is gone at power off, unless you save\n"
"    bSoftLimits : BOOL;     // rising edge: write nLimitMin and nLimitMax (607Dh); both 0 = no limits\n"},
{DRV_EL, "    bSave : BOOL;           // rising edge: keep all parameters without power (1010h)\n"
"    bFactory : BOOL;        // rising edge: factory settings for ALL parameters (1011h); your tuning is lost\n"},
{0,
"    bReadOne : BOOL;        // rising edge: read one parameter of your choice: nIndex, nSubIndex, nLength\n"
"    bWriteOne : BOOL;       // rising edge: write nValue to it\n"},
{DRV_SEW, "    bModulo : BOOL;         // rising edge: write nModuloMin and nModuloMax (607Bh): the range of an axis that turns endlessly; both 0 = no range\n"
"    bOffsets : BOOL;        // rising edge: write the three offsets for CSP, CSV and CST\n"
"    nAxis : USINT := 1;     // 2 = second axis of a double module: 1000h is added to every index\n"},
{DRV_EL, "    nDirection : DINT := -1;              // 607Eh: 0 = normal, 224 = the other way round in all modes\n"
"    nStepsPerTurn : DINT := -1;           // 6092h:01, works after save and power off/on; then give it to nStepsPerTurn of FB_@ too\n"
"    nMaxTorque : DINT := -1;              // 6072h, 0.1 percent of the rated torque\n"
"    nMaxRpm : DINT := -1;                 // 6080h, highest speed in every mode; important for torque orders\n"
"    nFollowWindow : DINT := -1;           // 6065h, steps: a larger following error is a fault (Er 180)\n"
"    nFollowTime : DINT := -1;             // 6066h, ms\n"
"    nQuickStopCode : DINT := -1;          // 605Ah: 0 or 3 = ramp 6084h, 1 or 4 = ramp 6085h, 2 = as hard as it can\n"
"    nQuickStopRamp : DINT := -1;          // 6085h, steps per second in every second\n"},
{DRV_SEW, "    nMaxTorque : DINT := -1;              // 6072h, 0.1 percent of the rated torque\n"
"    nTorqueLimitPos : DINT := -1;         // 60E0h, 0.1 percent\n"
"    nTorqueLimitNeg : DINT := -1;         // 60E1h, 0.1 percent, also a positive number\n"
"    nFollowWindow : DINT := -1;           // 6065h, steps: a larger following error is a fault. The drive's own -1 can be written with bWriteOne\n"
"    nFollowTime : DINT := -1;             // 6066h\n"
"    nQuickStopCode : DINT := -1;          // 605Ah: 2 = ramp 6085h, then off, 6 = ramp 6085h, then stay in quick stop\n"
"    nQuickStopRamp : DINT := -1;          // 6085h, steps per second in every second\n"
"    nInterpolationTime : DINT := -1;      // 60C2h:01, ms: must be the cycle time of the PLC task (CSP, CSV, CST)\n"},
{0,
"    nLimitMin : DINT;       // steps\n"
"    nLimitMax : DINT;\n"},
{DRV_SEW, "    nModuloMin : DINT;      // steps, for example 0\n"
"    nModuloMax : DINT;      // steps, for example 65536 = one motor turn\n"
"    nPositionOffset : DINT; // 60B0h, steps\n"
"    nVelocityOffset : DINT; // 60B1h, steps per second; the manual allows no negative value\n"
"    nTorqueOffset : INT;    // 60B2h, 0.1 percent of the rated torque\n"},
{DRV_EL, "    nIndex : WORD;          // for bReadOne and bWriteOne; the manual names them, for example P31.06 = 16#2031, sub index 7\n"},
{DRV_SEW, "    nIndex : WORD;          // for bReadOne and bWriteOne, for example 16#607C = home offset (4 bytes)\n"},
{0,
"    nSubIndex : BYTE;\n"
"    nLength : UDINT := 2;   // bytes: 1, 2 or 4\n"
"    nValue : DINT;\n"
"END_VAR\n"
"VAR_OUTPUT\n"
"    bBusy : BOOL;\n"
"    bDone : BOOL;           // TRUE for one cycle\n"
"    bError : BOOL;\n"
"    nErrorId : UDINT;       // 1 = a value is not allowed, 2 = two orders together, else the error of the CoE block\n"
"    nErrorIndex : WORD;     // the parameter that failed\n"
"    nValueRead : UDINT;     // result of bReadOne\n"},
{DRV_EL, "    nDirectionRead : UDINT;\n"
"    nStepsRead : UDINT;\n"
"    nMaxTorqueRead : UDINT;\n"
"    nMaxRpmRead : UDINT;\n"},
{DRV_SEW, "    nMaxTorqueRead : UDINT;\n"
"    nTorqueLimitPosRead : UDINT;\n"
"    nTorqueLimitNegRead : UDINT;\n"},
{0,
"    nFollowWindowRead : UDINT;\n"
"    nFollowTimeRead : UDINT;\n"
"    nQuickStopCodeRead : UDINT;\n"
"    nQuickStopRampRead : UDINT;\n"
"    nLimitMinRead : DINT;\n"
"    nLimitMaxRead : DINT;\n"},
{DRV_EL, "    fBusVoltage : LREAL;    // volts, 6079h\n"},
{DRV_SEW, "    nInterpolationTimeRead : UDINT;\n"
"    nBrakeStatus : UDINT;   // brake test, 2149h:08: status; its numbers are not explained in the manual, look at it in MOVISUITE\n"
"    nBrakeTorque : DINT;    // 2149h:09: measured motor torque, relative\n"
"    nBrakeMovement : DINT;  // 2149h:0D: measured movement\n"
"    nModuloMinRead : DINT;\n    nModuloMaxRead : DINT;\n"},
{0,
"END_VAR\n"
"VAR\n"
"    fbInfo : R_TRIG;\n    fbSetup : R_TRIG;\n    fbLimits : R_TRIG;\n"},
{DRV_EL, "    fbSave : R_TRIG;\n    fbFactory : R_TRIG;"},
{DRV_SEW, "    fbModulo : R_TRIG;\n    fbOffsets : R_TRIG;\n    nTorqueJob : INT;"},
{0, "\n    fbReadOne : R_TRIG;\n    fbWriteOne : R_TRIG;\n"
"    fbRead : FB_EcCoESdoRead;\n    fbWrite : FB_EcCoESdoWrite;\n"
"    nJob : INT;             // 0 = none, 1 = info, 2 = setup, "},
{DRV_EL, "3 = limits, 4 = save, 5 = factory settings, 6"},
{DRV_SEW, "3 = limits, 8 = modulo, 9 = offsets, 6"},
{0, " = read one, 7 = write one\n"
"    nStep : INT;\n    nLast : INT;\n    nJobs : INT;\n"
"    aSetup : ARRAY[1..8] OF DINT;         // the order keeps its own copy, the inputs may change\n"
"    nMinJob : DINT;\n    nMaxJob : DINT;\n    nOneJob : DINT;\n    nIndexJob : WORD;\n    nSubJob : BYTE;\n    nLengthJob : UDINT;\n"
"    nIx : WORD;\n    nSub : BYTE;\n    nLen : UDINT;\n    nData : UDINT;          // its first bytes are the small types\n"
"    bSkip : BOOL;\n    bStepDone : BOOL;\n    bStepError : BOOL;\n    nStepId : UDINT;\n"
"END_VAR\n"}, {-1, NULL}};
static const Part DRV_SET_BODY[] = {{0,
"fbInfo(CLK := bReadInfo);\nfbSetup(CLK := bSetup);\nfbLimits(CLK := bSoftLimits);\n"},
{DRV_EL, "fbSave(CLK := bSave);\nfbFactory(CLK := bFactory);\n"},
{DRV_SEW, "fbModulo(CLK := bModulo);\nfbOffsets(CLK := bOffsets);\n"},
{0, "fbReadOne(CLK := bReadOne);\nfbWriteOne(CLK := bWriteOne);\n"
"nJobs := BOOL_TO_INT(fbInfo.Q) + BOOL_TO_INT(fbSetup.Q) + BOOL_TO_INT(fbLimits.Q)"},
{DRV_EL, " + BOOL_TO_INT(fbSave.Q) + BOOL_TO_INT(fbFactory.Q)"},
{DRV_SEW, " + BOOL_TO_INT(fbModulo.Q) + BOOL_TO_INT(fbOffsets.Q)"},
{0, " + BOOL_TO_INT(fbReadOne.Q) + BOOL_TO_INT(fbWriteOne.Q);\n"
"bDone := FALSE;\n\n"
"IF nJob = 0 AND nJobs > 0 THEN\n"
"    nErrorId  := 0; nErrorIndex := 0; nStep := 1; nLast := 1;\n"},
{DRV_EL, "    aSetup[1] := nDirection;    aSetup[2] := nStepsPerTurn; aSetup[3] := nMaxTorque;     aSetup[4] := nMaxRpm;\n"
"    aSetup[5] := nFollowWindow; aSetup[6] := nFollowTime;   aSetup[7] := nQuickStopCode; aSetup[8] := nQuickStopRamp;\n"},
{DRV_SEW, "    aSetup[1] := nMaxTorque;  aSetup[2] := nTorqueLimitPos; aSetup[3] := nTorqueLimitNeg; aSetup[4] := nFollowWindow;\n"
"    aSetup[5] := nFollowTime; aSetup[6] := nQuickStopCode;  aSetup[7] := nQuickStopRamp;  aSetup[8] := nInterpolationTime;\n"},
{0,
"    nMinJob   := nLimitMin; nMaxJob := nLimitMax; nOneJob := nValue; nIndexJob := nIndex; nSubJob := nSubIndex; nLengthJob := nLength;\n"},
{DRV_SEW, "    IF fbModulo.Q THEN\n        nMinJob := nModuloMin; nMaxJob := nModuloMax;\n    ELSIF fbOffsets.Q THEN\n        nMinJob := nPositionOffset; nMaxJob := nVelocityOffset; nTorqueJob := nTorqueOffset;\n    END_IF\n"},
{0, "    IF nJobs > 1 THEN\n        nErrorId := 2;\n"
"    ELSIF fbSetup.Q AND "},
{DRV_EL, "(nDirection > 255 OR nStepsPerTurn = 0 OR nStepsPerTurn > 67108864 OR nMaxTorque > 7500 OR nFollowTime > 65535 OR nQuickStopCode > 6)"},
{DRV_SEW, "(nMaxTorque > 32767 OR nTorqueLimitPos > 32767 OR nTorqueLimitNeg > 32767 OR nFollowTime > 65535 OR (nQuickStopCode >= 0 AND nQuickStopCode <> 2 AND nQuickStopCode <> 6) OR nInterpolationTime = 0 OR nInterpolationTime > 10)"},
{0, " THEN\n        nErrorId := 1;\n"
"    ELSIF fbLimits.Q AND nLimitMin >= nLimitMax AND (nLimitMin <> 0 OR nLimitMax <> 0) THEN\n        nErrorId := 1;\n"
"    ELSIF (fbReadOne.Q OR fbWriteOne.Q) AND (nIndex = 0 OR (nLength <> 1 AND nLength <> 2 AND nLength <> 4)) THEN\n        nErrorId := 1;\n"
},
{DRV_SEW, "    ELSIF fbModulo.Q AND ((nModuloMin >= nModuloMax AND (nModuloMin <> 0 OR nModuloMax <> 0)) OR nModuloMin < -1073741824 OR nModuloMax > 1073741823) THEN\n        nErrorId := 1;\n"
"    ELSIF fbOffsets.Q AND nVelocityOffset < 0 THEN\n        nErrorId := 1;\n"},
{0, "    ELSIF fbInfo.Q THEN\n        nJob := 1; "},
{DRV_EL, "nLast := 11;"},
{DRV_SEW, "nLast := 15;"},
{0, "\n"
"    ELSIF fbSetup.Q THEN\n        nJob := 2; nLast := 8;\n"
"    ELSIF fbLimits.Q THEN\n        nJob := 3; nLast := 2;\n"},
{DRV_EL, "    ELSIF fbSave.Q THEN\n        nJob := 4;\n"
"    ELSIF fbFactory.Q THEN\n        nJob := 5;\n"},
{DRV_SEW, "    ELSIF fbModulo.Q THEN\n        nJob := 8; nLast := 2;\n    ELSIF fbOffsets.Q THEN\n        nJob := 9; nLast := 3;\n"},
{0,
"    ELSIF fbReadOne.Q THEN\n        nJob := 6;\n"
"    ELSE\n        nJob := 7;\n    END_IF\n"
"END_IF\n\n"
"IF nJob > 0 THEN\n"
"    // which parameter belongs to this step\n"
"    nSub := 0; nLen := 4; bSkip := FALSE;\n"
"    CASE nJob OF\n"
"        1, 2:\n"
"            CASE nStep OF\n"},
{DRV_EL, "                1: nIx := 16#607E; nLen := 1;\n"
"                2: nIx := 16#6092; nSub := 1;\n"
"                3: nIx := 16#6072; nLen := 2;\n"
"                4: nIx := 16#6080;\n"
"                5: nIx := 16#6065;\n"
"                6: nIx := 16#6066; nLen := 2;\n"
"                7: nIx := 16#605A; nLen := 2;\n"
"                8: nIx := 16#6085;\n"},
{DRV_SEW, "                1: nIx := 16#6072; nLen := 2;\n"
"                2: nIx := 16#60E0; nLen := 2;\n"
"                3: nIx := 16#60E1; nLen := 2;\n"
"                4: nIx := 16#6065;\n"
"                5: nIx := 16#6066; nLen := 2;\n"
"                6: nIx := 16#605A; nLen := 2;\n"
"                7: nIx := 16#6085;\n"
"                8: nIx := 16#60C2; nSub := 1; nLen := 1;\n"},
{0,
"                9: nIx := 16#607D; nSub := 1;\n"
"                10: nIx := 16#607D; nSub := 2;\n"},
{DRV_EL, "                11: nIx := 16#6079;\n"},
{DRV_SEW, "                11: nIx := 16#2149; nSub := 16#08;\n"
"                12: nIx := 16#2149; nSub := 16#09;\n"
"                13: nIx := 16#2149; nSub := 16#0D;\n"
"                14: nIx := 16#607B; nSub := 1;\n"
"                15: nIx := 16#607B; nSub := 2;\n"},
{0,
"            END_CASE\n"
"            IF nJob = 2 THEN\n"
"                bSkip := aSetup[nStep] < 0;\n"
"                IF NOT bSkip THEN\n                    nData := DINT_TO_UDINT(aSetup[nStep]);\n                END_IF\n"
"            END_IF\n"
"        3:\n"
"            nIx := 16#607D; nSub := INT_TO_BYTE(nStep);\n"
"            IF nStep = 1 THEN\n                nData := DINT_TO_UDINT(nMinJob);\n            ELSE\n                nData := DINT_TO_UDINT(nMaxJob);\n            END_IF\n"},
{DRV_EL, "        4: nIx := 16#1010; nSub := 1; nData := 16#65766173;    // the word save\n"
"        5: nIx := 16#1011; nSub := 1; nData := 16#64616F6C;    // the word load\n"},
{0,
"        6: nIx := nIndexJob; nSub := nSubJob; nLen := nLengthJob;\n"
"        7: nIx := nIndexJob; nSub := nSubJob; nLen := nLengthJob; nData := DINT_TO_UDINT(nOneJob);\n"},
{DRV_SEW, "        8:\n            nIx := 16#607B; nSub := INT_TO_BYTE(nStep);\n            IF nStep = 1 THEN\n                nData := DINT_TO_UDINT(nMinJob);\n            ELSE\n                nData := DINT_TO_UDINT(nMaxJob);\n            END_IF\n"
"        9:\n            CASE nStep OF\n                1: nIx := 16#60B0; nData := DINT_TO_UDINT(nMinJob);\n                2: nIx := 16#60B1; nData := DINT_TO_UDINT(nMaxJob);\n                3: nIx := 16#60B2; nLen := 2; nData := DINT_TO_UDINT(INT_TO_DINT(nTorqueJob));\n            END_CASE\n"},
{0, "    END_CASE\n"},
{DRV_SEW, "    IF nAxis = 2 THEN\n        nIx := nIx + 16#1000;\n    END_IF\n"},
{0, "\n"
"    IF bSkip THEN\n        bStepDone := TRUE; bStepError := FALSE;\n"
"    ELSIF nJob = 1 OR nJob = 6 THEN\n"
"        IF NOT fbRead.bBusy THEN\n            nData := 0;\n        END_IF\n"
"        fbRead(sNetId := sNetId, nSlaveAddr := nSlaveAddr, nIndex := nIx, nSubIndex := nSub, pDstBuf := ADR(nData), cbBufLen := nLen, bExecute := TRUE, tTimeout := T#2S);\n"
"        bStepDone := NOT fbRead.bBusy; bStepError := fbRead.bError; nStepId := fbRead.nErrId;\n"
"    ELSE\n"
"        fbWrite(sNetId := sNetId, nSlaveAddr := nSlaveAddr, nIndex := nIx, nSubIndex := nSub, pSrcBuf := ADR(nData), cbBufLen := nLen, bExecute := TRUE, tTimeout := T#5S);\n"
"        bStepDone := NOT fbWrite.bBusy; bStepError := fbWrite.bError; nStepId := fbWrite.nErrId;\n"
"    END_IF\n\n"
"    IF bStepDone THEN\n"
"        fbWrite(bExecute := FALSE);\n        fbRead(bExecute := FALSE);\n"
"        IF nJob = 1 AND NOT bStepError THEN\n"
"            CASE nStep OF\n"},
{DRV_EL, "                1: nDirectionRead := nData;\n                2: nStepsRead := nData;\n                3: nMaxTorqueRead := nData;\n                4: nMaxRpmRead := nData;\n"
"                5: nFollowWindowRead := nData;\n                6: nFollowTimeRead := nData;\n                7: nQuickStopCodeRead := nData;\n                8: nQuickStopRampRead := nData;\n"
"                9: nLimitMinRead := UDINT_TO_DINT(nData);\n                10: nLimitMaxRead := UDINT_TO_DINT(nData);\n                11: fBusVoltage := UDINT_TO_LREAL(nData) / 1000.0;\n"},
{DRV_SEW, "                1: nMaxTorqueRead := nData;\n                2: nTorqueLimitPosRead := nData;\n                3: nTorqueLimitNegRead := nData;\n                4: nFollowWindowRead := nData;\n"
"                5: nFollowTimeRead := nData;\n                6: nQuickStopCodeRead := nData;\n                7: nQuickStopRampRead := nData;\n                8: nInterpolationTimeRead := nData;\n"
"                9: nLimitMinRead := UDINT_TO_DINT(nData);\n                10: nLimitMaxRead := UDINT_TO_DINT(nData);\n"
"                11: nBrakeStatus := nData;\n                12: nBrakeTorque := UDINT_TO_DINT(nData);\n                13: nBrakeMovement := UDINT_TO_DINT(nData);\n"
"                14: nModuloMinRead := UDINT_TO_DINT(nData);\n                15: nModuloMaxRead := UDINT_TO_DINT(nData);\n"},
{0,
"            END_CASE\n"
"        ELSIF nJob = 6 AND NOT bStepError THEN\n            nValueRead := nData;\n        END_IF\n"
"        IF bStepError THEN\n            nErrorId := nStepId; nErrorIndex := nIx; nJob := 0;\n"
"        ELSIF nStep >= nLast THEN\n            nJob := 0; bDone := TRUE;\n"
"        ELSE\n            nStep := nStep + 1;\n        END_IF\n"
"    END_IF\nEND_IF\n"
"bBusy  := nJob <> 0;\nbError := nErrorId <> 0;\n"}, {-1, NULL}};
/* SEW: what is not in the process data, read all the time */
static const char SEW_VAL_DECL[] =
"// Digital inputs, DC link voltage and current of the drive, read over CoE one after the other. Needs the library Tc2_EtherCAT\n"
"// All four are new after about 0.1 to 0.2 s: for a display or a warning, not for fast control\n"
"FUNCTION_BLOCK FB_@_Values\n"
"VAR_INPUT\n"
"    bRead : BOOL := TRUE;   // TRUE: read again and again\n"
"    sNetId : T_AmsNetId;    // AMS NetId of the EtherCAT master, from its tab EtherCAT\n"
"    nSlaveAddr : UINT;      // EtherCAT address of the drive, for example 1011\n"
"    nAxis : USINT := 1;     // 2 = second axis of a double module\n"
"    fVoltageScale : LREAL := 1.0;         // volts for one step of nVoltageRaw. The manual does not give it: compare once with MOVISUITE\n"
"    fCurrentScale : LREAL := 1.0;         // for one step of nCurrentRaw: compare too\n"
"END_VAR\n"
"VAR_OUTPUT\n"
"    bLimitMinus : BOOL;     // 60FDh: negative limit switch\n"
"    bLimitPlus : BOOL;      // positive limit switch\n"
"    bHomeSwitch : BOOL;     // reference cam\n"
"    bInterlock : BOOL;\n"
"    nDigitalInputs : UDINT; // 208Eh:01: all digital inputs as bits; the manual does not say which bit is which input: try it once\n"
"    fVoltage : LREAL;       // DC link\n"
"    fCurrent : LREAL;       // absolute torque-generating current\n"
"    nVoltageRaw : DINT;     // 20ACh:A0 (8364.160)\n"
"    nCurrentRaw : DINT;     // 20ACh:76 (8364.118)\n"
"    bValid : BOOL;          // all four were read without an error in the last round\n"
"    bError : BOOL;\n"
"    nErrorId : UDINT;       // error of the CoE block\n"
"    nErrorIndex : WORD;     // the parameter that failed\n"
"END_VAR\n"
"VAR\n"
"    fbRead : FB_EcCoESdoRead;\n    nStep : INT := 1;\n    nIx : WORD;\n    nSub : BYTE;\n    nData : UDINT;\n    bRoundOk : BOOL := TRUE;\n    bRunning : BOOL;\n"
"END_VAR\n";
static const char SEW_VAL_BODY[] =
"IF bRead OR bRunning THEN\n"
"    nSub := 0;\n"
"    CASE nStep OF\n"
"        1: nIx := 16#60FD;\n"
"        2: nIx := 16#208E; nSub := 1;\n"
"        3: nIx := 16#20AC; nSub := 16#A0;\n"
"        4: nIx := 16#20AC; nSub := 16#76;\n"
"    END_CASE\n"
"    IF nAxis = 2 THEN\n        nIx := nIx + 16#1000;\n    END_IF\n"
"    fbRead(sNetId := sNetId, nSlaveAddr := nSlaveAddr, nIndex := nIx, nSubIndex := nSub, pDstBuf := ADR(nData), cbBufLen := 4, bExecute := TRUE, tTimeout := T#2S);\n"
"    bRunning := fbRead.bBusy;\n"
"    IF NOT fbRead.bBusy THEN\n"
"        IF fbRead.bError THEN\n            bRoundOk := FALSE; nErrorId := fbRead.nErrId; nErrorIndex := nIx;\n"
"        ELSE\n"
"            CASE nStep OF\n"
"                1: bLimitMinus := nData.0; bLimitPlus := nData.1; bHomeSwitch := nData.2; bInterlock := nData.3;\n"
"                2: nDigitalInputs := nData;\n"
"                3: nVoltageRaw := UDINT_TO_DINT(nData);\n"
"                4: nCurrentRaw := UDINT_TO_DINT(nData);\n"
"            END_CASE\n"
"        END_IF\n"
"        fbRead(bExecute := FALSE);\n"
"        nData := 0;\n"
"        IF nStep < 4 THEN\n            nStep := nStep + 1;\n"
"        ELSE\n            nStep := 1; bValid := bRoundOk; bError := NOT bRoundOk; bRoundOk := TRUE;\n        END_IF\n"
"    END_IF\n"
"ELSE\n    bValid := FALSE;\nEND_IF\n"
"fVoltage := DINT_TO_LREAL(nVoltageRaw) * fVoltageScale;\n"
"fCurrent := DINT_TO_LREAL(nCurrentRaw) * fCurrentScale;\n";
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
