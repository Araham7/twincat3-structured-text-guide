// ============================================================================
//  IAD: machine ka poora program.
//  Pehle IAD-IO.st (types, I/O, P_ReadInputs), phir ye file. Library: Tc2_MC2.
//
//  Task: 2 ms, aur NC-Task 1 SAF bhi 2 ms. Task mein sirf MAIN chalta hai.
//  Kram: P_ReadInputs -> P_Safety -> P_Machine -> P_Axes -> P_Gripper -> P_Hmi
//
//  Coordinates, upar se dekho:   X = home par Arm-1 jis taraf hai,  Y = uske baayein,  Z = upar.
//  Joint plus = ghadi ki ulti disha (counter-clockwise). Axis 4 = carriage ki unchai zameen se, mm, plus = upar.
//  Angle hamesha degree mein, sirf SIN aur COS ke andar radian.
//
//  SAFETY: ye program koi safety function NAHI hai. Emergency stop, enabling switch aur STO sirf
//  safety relay aur TwinSAFE karte hain. Program bas unke saath tameez se chalta hai.
// ============================================================================

// ---------------------------------------------------------------- TYPES

{attribute 'qualified_only'}
{attribute 'strict'}
TYPE E_IadState :
(
    Start     := 0,     // devices ka intezaar, phir encoder se position lena
    NoSafety  := 10,    // safety relay off: emergency stop ya reset baaki
    Ready     := 20,    // sab theek, dono enabling switch pakadne ka intezaar
    PowerOn   := 30,    // motors on ho rahi hain
    Running   := 40,    // machine chal sakti hai
    Stopping  := 50,    // ruk kar motors off
    Fault     := 90     // galti: wajah hatao, phir Reset
) INT;
END_TYPE

{attribute 'qualified_only'}
{attribute 'strict'}
TYPE E_IadMode :
(
    Assist := 0,        // haath se chalao: handle jidhar dhakelo udhar jao
    Manual := 1,        // ek ek joint button se
    Auto   := 2,        // sikhaye hue pick aur place points
    Home   := 3         // ghar jao
) INT;
END_TYPE

// Ek jagah: teen joint aur unchai.
TYPE ST_IadPose :
STRUCT
    aJoint : ARRAY[1..4] OF LREAL;      // 1, 2, 3 degree mein, 4 = unchai mm mein
    bValid : BOOL;                      // TRUE = sikhaya ja chuka hai
END_STRUCT
END_TYPE

// Ek joint ki seema aur raftaar.
TYPE ST_JointConfig :
STRUCT
    fMin     : LREAL;                   // soft limit, switch se thoda pehle
    fMax     : LREAL;
    fMaxVelo : LREAL;                   // degree/s ya mm/s
    fMaxAcc  : LREAL;                   // degree/s2 ya mm/s2
    fEncTol  : LREAL;                   // encoder aur motor mein itna farq chalega
END_STRUCT
END_TYPE

// Haath se chalane ki feeling. "Mass" bada = bhaari lagega, "damping" bada = dheere chalega.
TYPE ST_AssistConfig :
STRUCT
    fDeadband  : LREAL := 6.0;          // N: isse halka chhoona mat maano
    fMass      : LREAL := 35.0;         // kg, jaisa haath ko lagega
    fDamping   : LREAL := 140.0;        // Ns/m: 35 N par 0.25 m/s
    fDeadbandZ : LREAL := 8.0;          // N, upar neeche
    fDeadbandM : LREAL := 0.6;          // Nm, tool ghumana
    fInertia   : LREAL := 1.5;          // kgm2
    fDampingM  : LREAL := 6.0;          // Nms/rad: 4 Nm par 38 degree/s
    fMaxSpeed  : LREAL := 225.0;        // mm/s, tool ki chaal. Jhatke mein asli raftaar 250 tak jaati hai
    fMaxTurn   : LREAL := 45.0;         // degree/s, tool ghumne ki
END_STRUCT
END_TYPE

// HMI se PLC ko. Button dabne par TRUE, chhodne par FALSE.
TYPE ST_HmiCmd :
STRUCT
    eMode       : E_IadMode;            // kaunsa mode chahiye
    bReset      : BOOL;                 // alarm mitao
    bStart      : BOOL;                 // Auto ya Home shuru, ya wahin se aage
    bPause      : BOOL;                 // Auto ya Home roko
    aJogPlus    : ARRAY[1..4] OF BOOL;  // Manual
    aJogMinus   : ARRAY[1..4] OF BOOL;
    bGripOpen   : BOOL;                 // Manual: jaws kholo
    bGripClose  : BOOL;                 // Manual: jaws band
    bForceOpen  : BOOL;                 // Manual: 3 s dabaye rakho, load hawa mein ho tab bhi khule
    bLimitTest  : BOOL;                 // Manual: soft limit chhodo, dheere chalkar asli limit switch tak jao
    bTare       : BOOL;                 // force sensor zero
    bTeachPick  : BOOL;                 // abhi ki jagah = uthane ki jagah
    bTeachPlace : BOOL;                 // abhi ki jagah = rakhne ki jagah
    aSetZero    : ARRAY[1..4] OF BOOL;  // commissioning: joint abhi fZeroAt par khada hai
    aZeroAt     : ARRAY[1..4] OF LREAL; // asli angle ya naapi hui unchai
    bRopeZero   : BOOL;                 // khaali tool = 0 kg
    bRopeLoad   : BOOL;                 // 10 kg ka pata wazan laga hai
    fSpeed      : LREAL := 100.0;       // 5 se 100 %
END_STRUCT
END_TYPE

// PLC se HMI ko.
TYPE ST_HmiStatus :
STRUCT
    eState      : E_IadState;
    eMode       : E_IadMode;
    sText       : STRING(80);           // abhi kya karna hai
    sAlarm      : STRING(80);           // pehla alarm
    nAlarm      : INT;
    aJoint      : ARRAY[1..4] OF LREAL;
    fToolX      : LREAL;                // mm
    fToolY      : LREAL;
    fToolZ      : LREAL;
    fToolYaw    : LREAL;                // degree
    fToolSpeed  : LREAL;                // mm/s
    aForce      : ARRAY[1..3] OF LREAL; // N, haath ka bal, tool ke hisaab se
    fTorque     : LREAL;                // Nm
    fLoadKg     : LREAL;
    bLoadValid  : BOOL;
    bPartHeld   : BOOL;
    nAutoStep   : INT;
    nCycles     : UDINT;
END_STRUCT
END_TYPE

// ---------------------------------------------------------------- SETTINGS

{attribute 'qualified_only'}
VAR_GLOBAL CONSTANT  // GVL_Const
    cDt        : LREAL := 0.002;        // task ka cycle, s. Task badlo to yahan bhi badlo
    cArm1      : LREAL := 1750.0;       // mm, J1 se J2
    cArm2      : LREAL := 1500.0;       // mm, J2 se J3
    cTool      : LREAL := 190.0;        // mm, J3 se tool ke beech tak
    cRad       : LREAL := 0.0174532925199433;   // degree -> radian
    cEncSteps  : LREAL := 8192.0;       // Baumer: 1 chakkar
    cRopeMm    : LREAL := 647.168;      // mm ek drum chakkar mein: 2 x PI x 103
    cSwl       : LREAL := 10.0;         // kg, kaam ki seema
    cOverload  : LREAL := 11.0;         // kg, isse upar uthana band
    cSlackKg   : LREAL := -4.0;         // kg, isse kam = rope dheeli, neeche jaana band
END_VAR

{attribute 'qualified_only'}
VAR_GLOBAL CONSTANT  // GVL_Alarm: aAlarm[] mein har alarm ka number
    DeviceLost      : INT := 1;   // EtherCAT device OP mein nahi
    AxisError       : INT := 2;   // NC ya SEW drive mein error
    EncoderMismatch : INT := 3;   // Baumer encoder aur motor alag bol rahe: belt, coupling ya rope fisli
    EncoderAlarm    : INT := 4;   // Baumer ka alarm bit
    ForceSensor     : INT := 5;   // SCHUNK ka data galat ya overload
    RopeSensor      : INT := 6;   // rope sensor: taar toota ya range se bahar
    Overload        : INT := 7;   // SWL se zyada wazan
    GripperTime     : INT := 8;   // jaws time par nahi pahunche
    GripperSensor   : INT := 9;   // khula aur band dono ek saath
    AirLow          : INT := 10;  // hawa kam
    PartLost        : INT := 11;  // pakda hua saaman gir gaya
    NotReferenced   : INT := 12;  // encoder ka zero abhi sikhaya nahi
    SafetyGroup     : INT := 13;  // TwinSAFE group mein error
    DriveTimeout    : INT := 14;  // motors time par on nahi hui
    LimitUnexpected : INT := 15;  // limit switch daba, par encoder kehta hai jagah door hai
END_VAR

{attribute 'qualified_only'}
VAR_GLOBAL  // GVL_Config
    aJoint : ARRAY[1..4] OF ST_JointConfig := [
        (fMin := -167.0, fMax := 167.0,  fMaxVelo := 30.0,  fMaxAcc := 40.0,  fEncTol := 2.0),
        (fMin := -117.0, fMax := 117.0,  fMaxVelo := 40.0,  fMaxAcc := 60.0,  fEncTol := 2.0),
        (fMin := -160.0, fMax := 160.0,  fMaxVelo := 60.0,  fMaxAcc := 120.0, fEncTol := 3.0),   // J3 ka ek hi switch +164 aur -167 par dabta hai
        (fMin := 512.0,  fMax := 1900.0, fMaxVelo := 250.0, fMaxAcc := 500.0, fEncTol := 15.0)];   // machine 2282 tak ja sakti hai; 1900 se upar handle tak haath nahi pahunchta
    aEncDir : ARRAY[1..4] OF LREAL := [1.0, 1.0, 1.0, 1.0];     // -1.0 agar encoder ulta ginta hai
    stAssist : ST_AssistConfig;
    stHome   : ST_IadPose := (aJoint := [0.0, 60.0, -60.0, 1800.0], bValid := TRUE);
    fSafeZ     : LREAL := 1500.0;       // mm, Auto mein is unchai par ghoomo
    fManualVelo : LREAL := 0.4;         // Manual mein raftaar ka hissa
    fElbow     : LREAL := 1.0;          // arm bilkul seedha ho to kohni kis taraf mude: 1 ya -1
END_VAR

// Bijli jaane par bhi yaad rahe.
{attribute 'qualified_only'}
VAR_GLOBAL PERSISTENT  // GVL_Memory
    aEncZero  : ARRAY[1..4] OF LREAL;   // encoder ka zero, joint ki unit mein
    aEncDone  : ARRAY[1..4] OF BOOL;    // TRUE = zero sikhaya ja chuka
    stPick    : ST_IadPose;
    stPlace   : ST_IadPose;
    nCycles   : UDINT;                  // kitne Auto cycle poore hue
END_VAR

{attribute 'qualified_only'}
VAR_GLOBAL  // GVL_Hmi
    stCmd    : ST_HmiCmd;
    stStatus : ST_HmiStatus;
END_VAR

// Programs ke beech ki baatein.
{attribute 'qualified_only'}
VAR_GLOBAL  // GVL_Iad
    eState     : E_IadState;
    eMode      : E_IadMode;             // jo mode abhi sach mein chal raha hai
    bSafetyOk  : BOOL;                  // relay on, TwinSAFE mein error nahi
    bEnabled   : BOOL;                  // dono enabling switch pakde hain aur STO khula hai
    bPowerReq  : BOOL;                  // P_Axes: motors on karo
    bAxesReady : BOOL;                  // saari motors on, NC hamari position le raha hai
    bAxesStill : BOOL;                  // sab ruke hain
    bReference : BOOL;                  // encoder se position li ja chuki
    bZeroNew   : BOOL;                  // naya zero sikhaya: position dobara lo
    aVeloCmd   : ARRAY[1..4] OF LREAL;  // P_Machine -> P_Axes: chahi hui raftaar
    bFastStop  : BOOL;                  // tez rukna
    aPos       : ARRAY[1..4] OF LREAL;  // set position
    aVel       : ARRAY[1..4] OF LREAL;
    aEnc       : ARRAY[1..4] OF LREAL;  // encoder se: joint ki asli jagah
    aHitPlus   : ARRAY[1..4] OF BOOL;   // is taraf mat jao
    aHitMinus  : ARRAY[1..4] OF BOOL;
    bGripReqOpen  : BOOL;               // Auto -> gripper: kholo (edge)
    bGripReqClose : BOOL;               // Auto -> gripper: band karo (edge)
    bGripOpen  : BOOL;                  // jaws poore khule
    bPartHeld  : BOOL;                  // kuch pakda hua hai
    bGripBusy  : BOOL;
    bLoadDown  : BOOL;                  // pakda hua saaman neeche tik gaya: rope par uska wazan nahi
    sNote      : STRING(80);            // chhoti baat HMI ke liye, jaise "pehle neeche rakho"
    aAlarm     : ARRAY[1..15] OF BOOL;  // yaad rakhe hue alarm
    nFirst     : INT;                   // sabse pehle aaya alarm
    bTared     : BOOL;                  // force sensor zero ho chuka, ab switch pakad sakte ho
    aForce     : ARRAY[1..3] OF LREAL;  // N, X = bahar, Y = baayein, Z = upar
    fTorque    : LREAL;                 // Nm, plus = counter-clockwise
    bForceOk   : BOOL;
    nAutoStep  : INT;
    bLimitTest : BOOL;                  // Manual mein limit switch ka test
    bAutoRuns  : BOOL;                  // Auto ya Home abhi chal raha hai
END_VAR

// ---------------------------------------------------------------- FUNCTIONS

// Angle of the point (X, Y) in degree, -180 to 180.
FUNCTION F_Angle : LREAL
VAR_INPUT
    fY : LREAL;
    fX : LREAL;
END_VAR
// ---------- Implementation ----------
IF fX > 0.0 THEN
    F_Angle := ATAN(fY / fX) / GVL_Const.cRad;
ELSIF fX < 0.0 AND fY >= 0.0 THEN
    F_Angle := ATAN(fY / fX) / GVL_Const.cRad + 180.0;
ELSIF fX < 0.0 THEN
    F_Angle := ATAN(fY / fX) / GVL_Const.cRad - 180.0;
ELSIF fY > 0.0 THEN
    F_Angle := 90.0;
ELSIF fY < 0.0 THEN
    F_Angle := -90.0;
ELSE
    F_Angle := 0.0;
END_IF

// Raftaar ko itna rakho ki soft limit par bina jhatke ruk sake. Switch daba ho to us taraf 0.
FUNCTION F_LimitVelo : LREAL
VAR_INPUT
    nJoint : INT;
    fVelo  : LREAL;
END_VAR
VAR
    fWay   : LREAL;
END_VAR
// ---------- Implementation ----------
F_LimitVelo := LIMIT(-GVL_Config.aJoint[nJoint].fMaxVelo, fVelo, GVL_Config.aJoint[nJoint].fMaxVelo);
IF F_LimitVelo > 0.0 THEN
    IF GVL_Iad.aHitPlus[nJoint] THEN
        F_LimitVelo := 0.0;
    ELSIF GVL_Memory.aEncDone[nJoint] THEN
        fWay := MAX(GVL_Config.aJoint[nJoint].fMax - GVL_Iad.aPos[nJoint], 0.0);
        fWay := MIN(SQRT(1.6 * GVL_Config.aJoint[nJoint].fMaxAcc * fWay), 20.0 * fWay);
        IF GVL_Iad.bLimitTest THEN
            fWay := MAX(fWay, 0.1 * GVL_Config.aJoint[nJoint].fMaxVelo);    // seema ke baad dheere, ab sirf switch rokega
        END_IF
        F_LimitVelo := MIN(F_LimitVelo, fWay);
    END_IF
ELSIF F_LimitVelo < 0.0 THEN
    IF GVL_Iad.aHitMinus[nJoint] THEN
        F_LimitVelo := 0.0;
    ELSIF GVL_Memory.aEncDone[nJoint] THEN
        fWay := MAX(GVL_Iad.aPos[nJoint] - GVL_Config.aJoint[nJoint].fMin, 0.0);
        fWay := MIN(SQRT(1.6 * GVL_Config.aJoint[nJoint].fMaxAcc * fWay), 20.0 * fWay);
        IF GVL_Iad.bLimitTest THEN
            fWay := MAX(fWay, 0.1 * GVL_Config.aJoint[nJoint].fMaxVelo);
        END_IF
        F_LimitVelo := MAX(F_LimitVelo, -fWay);
    END_IF
END_IF

// Tool ki raftaar mm/s, jab joints aVel se chal rahe hon.
FUNCTION F_ToolSpeed : LREAL
VAR_INPUT
    aPos : ARRAY[1..4] OF LREAL;
    aVel : ARRAY[1..4] OF LREAL;
END_VAR
VAR
    fA, fB, fC    : LREAL;      // direction of arm 1, arm 2 and the tool, rad
    fWa, fWb, fWc : LREAL;      // their speeds, rad/s
    fVx, fVy      : LREAL;
END_VAR
// ---------- Implementation ----------
fA := aPos[1] * GVL_Const.cRad;       fWa := aVel[1] * GVL_Const.cRad;
fB := fA + aPos[2] * GVL_Const.cRad;  fWb := fWa + aVel[2] * GVL_Const.cRad;
fC := fB + aPos[3] * GVL_Const.cRad;  fWc := fWb + aVel[3] * GVL_Const.cRad;
fVx := -GVL_Const.cArm1 * SIN(fA) * fWa - GVL_Const.cArm2 * SIN(fB) * fWb - GVL_Const.cTool * SIN(fC) * fWc;
fVy :=  GVL_Const.cArm1 * COS(fA) * fWa + GVL_Const.cArm2 * COS(fB) * fWb + GVL_Const.cTool * COS(fC) * fWc;
F_ToolSpeed := SQRT(fVx * fVx + fVy * fVy + aVel[4] * aVel[4]);

FUNCTION F_AlarmText : STRING(80)
VAR_INPUT
    nAlarm : INT;
END_VAR
// ---------- Implementation ----------
CASE nAlarm OF
    1:  F_AlarmText := 'EtherCAT device nahi mil raha: cable aur power dekho';
    2:  F_AlarmText := 'Motor ya NC mein error: SEW drive ka display dekho';
    3:  F_AlarmText := 'Encoder aur motor alag bol rahe: belt, coupling ya rope dekho';
    4:  F_AlarmText := 'Baumer encoder ka alarm';
    5:  F_AlarmText := 'Force sensor ka data galat ya zyada zor laga';
    6:  F_AlarmText := 'Rope sensor: taar toota, fuse F9 ya transmitter dekho';
    7:  F_AlarmText := 'Wazan 10 kg se zyada: neeche rakho';
    8:  F_AlarmText := 'Jaws time par nahi pahunche: hawa aur valve dekho';
    9:  F_AlarmText := 'Jaws ke dono sensor ek saath on: sensor B3, B4 dekho';
    10: F_AlarmText := 'Hawa ka pressure kam hai';
    11: F_AlarmText := 'Pakda hua saaman gir gaya';
    12: F_AlarmText := 'Encoder ka zero sikhana baaki hai: Manual mein karo';
    13: F_AlarmText := 'TwinSAFE group mein error: Error Ack do';
    14: F_AlarmText := 'Motors on nahi hui: 24 V, STO aur drive dekho';
    15: F_AlarmText := 'Limit switch galat jagah par daba: switch ya taar dekho';
ELSE
    F_AlarmText := '';
END_CASE

// ---------------------------------------------------------------- FUNCTION BLOCKS

// Ek motor: power, reset, position lena, aur hamari position NC ko dena.
FUNCTION_BLOCK FB_IadAxis
VAR_INPUT
    nJoint    : INT;
    bPower    : BOOL;       // motor on
    bReset    : BOOL;       // edge: NC aur drive ka error mitao
    bSetPos   : BOOL;       // edge: NC ki position = fSetPos. Sirf motor off hone par
    fSetPos   : LREAL;
    fVelo     : LREAL;      // chahi hui raftaar
    bFastStop : BOOL;
END_VAR
VAR_IN_OUT
    Axis      : AXIS_REF;
END_VAR
VAR_OUTPUT
    bReady    : BOOL;       // on hai aur hamari position maan raha hai
    bError    : BOOL;
    bPosDone  : BOOL;       // bSetPos poora hua
    fPos      : LREAL;      // set position
    fVel      : LREAL;
END_VAR
VAR
    fbPower   : MC_Power;
    fbReset   : MC_Reset;
    fbSetPos  : MC_SetPosition;
    fbExtOn   : MC_ExtSetPointGenEnable;
    fbExtOff  : MC_ExtSetPointGenDisable;
    fTarget   : LREAL;      // raftaar, seema lagane ke baad
    fStep     : LREAL;      // ek cycle mein raftaar itni hi badle
    fAcc      : LREAL;
    fOld      : LREAL;
    nDir      : DINT;
END_VAR
// ---------- Implementation ----------
Axis.ReadStatus();
fbReset(Axis := Axis, Execute := bReset);
fbPower(Axis := Axis, Enable := bPower, Enable_Positive := bPower, Enable_Negative := bPower, Override := 100.0);
fbSetPos(Axis := Axis, Execute := bSetPos AND NOT fbPower.Status, Position := fSetPos, Mode := FALSE);
bPosDone := fbSetPos.Done;
bError := Axis.Status.Error OR fbPower.Error OR fbSetPos.Error OR fbExtOn.Error;

// Motor on hote hi NC ko bolo: ab position PLC dega.
fbExtOn(Axis := Axis, Execute := fbPower.Status, Position := 0.0, PositionType := POSITIONTYPE_ABSOLUTE);
fbExtOff(Axis := Axis, Execute := NOT bPower AND bReady);
bReady := bPower AND fbPower.Status AND fbExtOn.Enabled AND NOT Axis.Status.Error;

fOld := fVel;
IF bReady THEN
    fTarget := F_LimitVelo(nJoint, fVelo);
    fStep := GVL_Config.aJoint[nJoint].fMaxAcc * GVL_Const.cDt;
    IF bFastStop THEN
        fTarget := 0.0;
        fStep := 4.0 * fStep;
    ELSIF fTarget = 0.0 AND ((fVel > 0.0 AND GVL_Iad.aHitPlus[nJoint]) OR (fVel < 0.0 AND GVL_Iad.aHitMinus[nJoint])) THEN
        fStep := 4.0 * fStep;       // switch daba: tez ruko
    END_IF
    fVel := fVel + LIMIT(-fStep, fTarget - fVel, fStep);
    fPos := fPos + fVel * GVL_Const.cDt;
ELSE
    fPos := Axis.NcToPlc.ActPos;    // off hone par motor jahan hai wahin se shuru
    fVel := 0.0;
    fOld := 0.0;
END_IF
fAcc := (fVel - fOld) / GVL_Const.cDt;
nDir := 0;                          // 0 = khada. NC sirf 1 ya -1 par nayi position leta hai
IF fVel > 0.0 THEN
    nDir := 1;
ELSIF fVel < 0.0 THEN
    nDir := -1;
END_IF
MC_ExtSetPointGenFeed(Position := fPos, Velocity := fVel, Acceleration := fAcc, Direction := nDir, Axis := Axis);

// Chaaron axis ek saath chalte aur ek saath rukte hain. Tool ki raftaar seema ke andar rehti hai.
FUNCTION_BLOCK FB_SyncMove
VAR_INPUT
    bRun     : BOOL;                        // FALSE = ruko, TRUE = chalo ya wahin se aage
    bNew     : BOOL;                        // edge: naya target
    aTarget  : ARRAY[1..4] OF LREAL;
    fSpeed   : LREAL;                       // 0 se 1
END_VAR
VAR_OUTPUT
    aVelo    : ARRAY[1..4] OF LREAL;
    bDone    : BOOL;
    bActive  : BOOL;
END_VAR
VAR
    fbNew    : R_TRIG;
    fbGo     : R_TRIG;
    aFrom    : ARRAY[1..4] OF LREAL;
    aWay     : ARRAY[1..4] OF LREAL;
    aEnd     : ARRAY[1..4] OF LREAL;
    fS       : LREAL;                       // raaste ka kitna hissa hua, 0 se 1
    fSd      : LREAL;                       // uski raftaar, 1/s
    fSdMax   : LREAL;
    fSdd     : LREAL;                       // sabse zyada acceleration, 1/s2
    fTool    : LREAL;
    fErr     : LREAL;
    i        : INT;
END_VAR
// ---------- Implementation ----------
fbNew(CLK := bNew);
fbGo(CLK := bRun);
IF fbNew.Q OR (fbGo.Q AND bActive) THEN     // naya raasta, ya rukne ke baad jahan ho wahin se
    IF fbNew.Q THEN
        aEnd := aTarget;
    END_IF
    FOR i := 1 TO 4 DO
        aFrom[i] := GVL_Iad.aPos[i];
        aWay[i] := aEnd[i] - aFrom[i];
    END_FOR
    fS := 0.0; fSd := 0.0; bDone := FALSE; bActive := TRUE;
END_IF

FOR i := 1 TO 4 DO
    aVelo[i] := 0.0;
END_FOR
IF bActive AND bRun THEN
    fSdMax := 1000.0; fSdd := 1000.0;
    FOR i := 1 TO 4 DO
        IF ABS(aWay[i]) > 0.001 THEN
            fSdMax := MIN(fSdMax, GVL_Config.aJoint[i].fMaxVelo / ABS(aWay[i]));
            fSdd   := MIN(fSdd, 0.7 * GVL_Config.aJoint[i].fMaxAcc / ABS(aWay[i]));
        END_IF
    END_FOR
    fTool := F_ToolSpeed(GVL_Iad.aPos, aWay);           // tool itna chalega jab fSd = 1
    IF fTool > 0.001 THEN
        fSdMax := MIN(fSdMax, 0.95 * GVL_Config.stAssist.fMaxSpeed / fTool);
    END_IF
    fSdMax := MIN(fSdMax * LIMIT(0.05, fSpeed, 1.0), SQRT(2.0 * fSdd * MAX(1.0 - fS, 0.0)));
    fSd := MIN(fSd + fSdd * GVL_Const.cDt, MAX(fSdMax, 0.0005));
    fS := MIN(fS + fSd * GVL_Const.cDt, 1.0);
    IF fS >= 1.0 THEN
        fSd := 0.0;
    END_IF
    bDone := fS >= 1.0;
    FOR i := 1 TO 4 DO
        fErr := aFrom[i] + fS * aWay[i] - GVL_Iad.aPos[i];
        aVelo[i] := fSd * aWay[i] + 8.0 * fErr;         // raaste par rakhta hai
        bDone := bDone AND ABS(fErr) < 0.05;
    END_FOR
    IF bDone THEN
        bActive := FALSE;
    END_IF
END_IF

// Haath ka bal -> joints ki raftaar. Virtual "mass aur damping": dhakelo to chale, chhodo to dheere se ruke.
FUNCTION_BLOCK FB_Assist
VAR_INPUT
    bRun     : BOOL;
    aForce   : ARRAY[1..3] OF LREAL;        // N, tool ke hisaab se
    fTorque  : LREAL;                       // Nm
    fSpeed   : LREAL;                       // 0 se 1
END_VAR
VAR_OUTPUT
    aVelo    : ARRAY[1..4] OF LREAL;
END_VAR
VAR
    fYaw     : LREAL;       // tool ki disha, rad
    fF       : LREAL;       // bal ka size
    fFx, fFy, fFz, fM : LREAL;
    fVx, fVy, fVz, fW : LREAL;      // chahi hui raftaar: mm/s, mm/s, mm/s, rad/s
    fVmax    : LREAL;
    fV       : LREAL;
    fWx, fWy : LREAL;       // J3 (mast) ki raftaar
    fX, fY, fR : LREAL;     // J3 ki jagah
    fVr, fVt : LREAL;       // column se door, aur gol
    fSide    : LREAL;       // kohni kis taraf hai
    fArm     : LREAL;       // J2 ke 1 rad par column se doori kitni badalti hai
    fSin, fCos : LREAL;
    fScale   : LREAL;
    aLast    : ARRAY[1..4] OF LREAL;
    i        : INT;
END_VAR
// ---------- Implementation ----------
IF NOT bRun THEN
    fVx := 0.0; fVy := 0.0; fVz := 0.0; fW := 0.0;
    FOR i := 1 TO 4 DO
        aVelo[i] := 0.0; aLast[i] := 0.0;
    END_FOR
    RETURN;
END_IF

// 1. Bal ko machine ki disha mein ghumao, halka chhoona hatao.
fYaw := (GVL_Iad.aPos[1] + GVL_Iad.aPos[2] + GVL_Iad.aPos[3]) * GVL_Const.cRad;
fF := SQRT(aForce[1] * aForce[1] + aForce[2] * aForce[2]);
fScale := 0.0;
IF fF > GVL_Config.stAssist.fDeadband THEN
    fScale := (fF - GVL_Config.stAssist.fDeadband) / fF;
END_IF
fFx := fScale * (aForce[1] * COS(fYaw) - aForce[2] * SIN(fYaw));
fFy := fScale * (aForce[1] * SIN(fYaw) + aForce[2] * COS(fYaw));
fFz := aForce[3] - LIMIT(-GVL_Config.stAssist.fDeadbandZ, aForce[3], GVL_Config.stAssist.fDeadbandZ);
fM  := fTorque - LIMIT(-GVL_Config.stAssist.fDeadbandM, fTorque, GVL_Config.stAssist.fDeadbandM);

// 2. Admittance: mass x acceleration = bal - damping x raftaar.  (mm/s, isliye 1000)
fVx := fVx + (1000.0 * fFx - GVL_Config.stAssist.fDamping * fVx) / GVL_Config.stAssist.fMass * GVL_Const.cDt;
fVy := fVy + (1000.0 * fFy - GVL_Config.stAssist.fDamping * fVy) / GVL_Config.stAssist.fMass * GVL_Const.cDt;
fVz := fVz + (1000.0 * fFz - GVL_Config.stAssist.fDamping * fVz) / GVL_Config.stAssist.fMass * GVL_Const.cDt;
fW  := fW  + (fM - GVL_Config.stAssist.fDampingM * fW) / GVL_Config.stAssist.fInertia * GVL_Const.cDt;
fVmax := GVL_Config.stAssist.fMaxSpeed * LIMIT(0.05, fSpeed, 1.0);
fV := SQRT(fVx * fVx + fVy * fVy + fVz * fVz);
IF fV > fVmax THEN
    fVx := fVx * fVmax / fV; fVy := fVy * fVmax / fV; fVz := fVz * fVmax / fV;
END_IF
fW := LIMIT(-GVL_Config.stAssist.fMaxTurn * GVL_Const.cRad, fW, GVL_Config.stAssist.fMaxTurn * GVL_Const.cRad);

// 3. Tool se J3 tak: tool J3 se 190 mm bahar hai.
fWx := fVx + fW * GVL_Const.cTool * SIN(fYaw);
fWy := fVy - fW * GVL_Const.cTool * COS(fYaw);

// 4. J3 ki raftaar -> J2 aur J1. Column se doori sirf J2 badalta hai, isliye pehle J2.
fX := GVL_Const.cArm1 * COS(GVL_Iad.aPos[1] * GVL_Const.cRad) + GVL_Const.cArm2 * COS((GVL_Iad.aPos[1] + GVL_Iad.aPos[2]) * GVL_Const.cRad);
fY := GVL_Const.cArm1 * SIN(GVL_Iad.aPos[1] * GVL_Const.cRad) + GVL_Const.cArm2 * SIN((GVL_Iad.aPos[1] + GVL_Iad.aPos[2]) * GVL_Const.cRad);
fR := SQRT(fX * fX + fY * fY);
fVr := (fWx * fX + fWy * fY) / fR;
fVt := (fWy * fX - fWx * fY) / fR;
fSin := SIN(GVL_Iad.aPos[2] * GVL_Const.cRad);
fCos := COS(GVL_Iad.aPos[2] * GVL_Const.cRad);
IF GVL_Iad.aPos[2] > 2.0 THEN
    fSide := 1.0;
ELSIF GVL_Iad.aPos[2] < -2.0 THEN
    fSide := -1.0;
ELSIF fSide = 0.0 THEN
    fSide := GVL_Config.fElbow;
END_IF
// Arm seedha ho to J2 ghumane se doori nahi badalti (singular). Isliye kam se kam 6 degree jitna maano: wahan dheema, par atakta nahi.
fArm := GVL_Const.cArm1 * GVL_Const.cArm2 / fR * MAX(ABS(fSin), 0.105);
aVelo[2] := -fSide * fVr / fArm / GVL_Const.cRad;
IF fVr > 0.0 THEN                           // seedha hote hue: 1 degree par ruko, doosri taraf mat jao
    fV := SQRT(1.6 * GVL_Config.aJoint[2].fMaxAcc * MAX(fSide * GVL_Iad.aPos[2] - 1.0, 0.0));
    aVelo[2] := LIMIT(-fV, aVelo[2], fV);
END_IF
aVelo[2] := F_LimitVelo(2, aVelo[2]);
aVelo[1] := fVt / fR / GVL_Const.cRad - aVelo[2] * GVL_Const.cArm2 * (GVL_Const.cArm1 * fCos + GVL_Const.cArm2) / (fR * fR);
aVelo[4] := fVz;

// 5. Koi joint apni seema se tez na ho: sabko barabar dheema karo, taaki disha na badle.
fScale := 1.0;
FOR i := 1 TO 2 DO
    IF ABS(aVelo[i]) * fScale > GVL_Config.aJoint[i].fMaxVelo THEN
        fScale := GVL_Config.aJoint[i].fMaxVelo / ABS(aVelo[i]);
    END_IF
END_FOR
aVelo[1] := F_LimitVelo(1, aVelo[1] * fScale);
aVelo[2] := aVelo[2] * fScale;
aVelo[3] := F_LimitVelo(3, fW / GVL_Const.cRad - aVelo[1] - aVelo[2]);     // tool ki disha wahi rahe

// 6. Saare joints ek saath tez aur dheere hon, warna raaste mein tool tedha aur tez ho jaata hai.
fScale := 1.0;
FOR i := 1 TO 4 DO
    fV := GVL_Config.aJoint[i].fMaxAcc * GVL_Const.cDt;
    IF ABS(aVelo[i] - aLast[i]) * fScale > fV THEN
        fScale := fV / ABS(aVelo[i] - aLast[i]);
    END_IF
END_FOR
FOR i := 1 TO 4 DO
    aVelo[i] := aLast[i] + fScale * (aVelo[i] - aLast[i]);
END_FOR
fV := F_ToolSpeed(GVL_Iad.aPos, aVelo);
IF fV > fVmax THEN                          // aakhri jaanch: tool kabhi seema se tez nahi
    FOR i := 1 TO 4 DO
        aVelo[i] := aVelo[i] * fVmax / fV;
    END_FOR
END_IF
aLast := aVelo;

// ---------------------------------------------------------------- PROGRAMS

// Safety relay aur TwinSAFE se baat. Faisla unka hai, yahan sirf dekhna aur Run / Error Ack dena.
PROGRAM P_Safety
VAR
    fbAck : TP;
END_VAR
// ---------- Implementation ----------
GVL_Out.stSafetyCmd.bGroupRun := TRUE;
fbAck(IN := GVL_Hmi.stCmd.bReset, PT := T#500MS);
GVL_Out.stSafetyCmd.bGroupErrorAck := fbAck.Q;

GVL_Iad.bSafetyOk := GVL_In.bSafetyRelayOn AND F_DeviceOk(GVL_In.stDiagGripper);    // relay ki khabar EL1859 no. 2 se aati hai
GVL_Iad.bEnabled := GVL_Iad.bSafetyOk
    AND GVL_In.stSafety.bEnableSwitchLeft AND GVL_In.stSafety.bEnableSwitchRight
    AND GVL_In.stSafety.bStoReleaseCh1 AND GVL_In.stSafety.bStoReleaseCh2;

// Force sensor, encoder, alarm, state machine aur modes.
PROGRAM P_Machine
VAR
    fbAssist    : FB_Assist;
    fbMove      : FB_SyncMove;
    fbReset     : R_TRIG;
    fbStart     : R_TRIG;
    fbPick      : R_TRIG;
    fbPlace     : R_TRIG;
    aZeroEdge   : ARRAY[1..4] OF R_TRIG;
    tonStart    : TON;          // devices ko jagne ka time
    tonPower    : TON;
    tonEnable   : TON;          // dono switch thodi der pakde hon
    tonForce    : TON;
    tonRope     : TON;
    tonDevice   : TON;
    tonOver     : TON;
    tonAxis     : TON;
    aTonEnc     : ARRAY[1..4] OF TON;
    tonQuiet    : TON;          // handle chhoda hua hai: ab zero karo
    tonWait     : TON;          // Auto mein chhota ruk
    tonTare     : TON;
    bTare       : BOOL;
    bTareOld    : BOOL;         // status bit 4 pehle kya tha: SCHUNK use command hone par badalta hai
    aCond       : ARRAY[1..15] OF BOOL;     // alarm ki wajah abhi hai
    aStops      : ARRAY[1..15] OF BOOL := [TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, FALSE, FALSE, TRUE, FALSE, TRUE, FALSE, TRUE, TRUE, TRUE];
    bAnyStop    : BOOL;
    bRun        : BOOL;         // Auto ya Home chal raha hai
    eOldMode    : E_IadMode;
    nStep       : INT;          // Auto aur Home ka kadam
    bNewMove    : BOOL;
    aTarget     : ARRAY[1..4] OF LREAL;
    fSpeed      : LREAL;
    fTurn       : LREAL;
    fAway       : LREAL;
    bAllDone    : BOOL;
    i           : INT;
END_VAR
// ---------- Implementation ----------
fSpeed := LIMIT(5.0, GVL_Hmi.stCmd.fSpeed, 100.0) / 100.0;
fbReset(CLK := GVL_Hmi.stCmd.bReset);
fbStart(CLK := GVL_Hmi.stCmd.bStart);
fbPick(CLK := GVL_Hmi.stCmd.bTeachPick);
fbPlace(CLK := GVL_Hmi.stCmd.bTeachPlace);

// ===== 1. Encoder: joint ki asli jagah =====
FOR i := 1 TO 4 DO
    fTurn := UDINT_TO_LREAL(GVL_In.aEncoder[i].nPosition) / GVL_Const.cEncSteps * GVL_Config.aEncDir[i];
    IF i = 4 THEN
        fTurn := fTurn * GVL_Const.cRopeMm;
    ELSE
        fTurn := fTurn * 360.0;             // J1, J2, J3: encoder 1 : 1 belt par
    END_IF
    aZeroEdge[i](CLK := GVL_Hmi.stCmd.aSetZero[i]);
    IF aZeroEdge[i].Q AND GVL_Iad.eMode = E_IadMode.Manual AND GVL_Iad.bAxesStill AND NOT GVL_Iad.bPowerReq AND F_DeviceOk(GVL_In.aDiagEncoder[i]) THEN
        GVL_Memory.aEncZero[i] := fTurn - GVL_Hmi.stCmd.aZeroAt[i];
        GVL_Memory.aEncDone[i] := TRUE;
        GVL_Iad.bReference := FALSE;        // NC ko nayi position do
        GVL_Iad.bZeroNew := TRUE;
    END_IF
    GVL_Iad.aEnc[i] := fTurn - GVL_Memory.aEncZero[i];
END_FOR
bAllDone := GVL_Memory.aEncDone[1] AND GVL_Memory.aEncDone[2] AND GVL_Memory.aEncDone[3] AND GVL_Memory.aEncDone[4];

// ===== 2. Limit switches: kis taraf jaana mana hai =====
GVL_Iad.aHitPlus[1] := GVL_Machine.bLimitJ1PlusHit;   GVL_Iad.aHitMinus[1] := GVL_Machine.bLimitJ1MinusHit;
GVL_Iad.aHitPlus[2] := GVL_Machine.bLimitJ2PlusHit;   GVL_Iad.aHitMinus[2] := GVL_Machine.bLimitJ2MinusHit;
// J3 par ek hi switch hai: encoder batata hai kaunsa end hai. Zero sikhaya na ho to dono taraf band.
GVL_Iad.aHitPlus[3]  := GVL_Machine.bLimitJ3Hit AND (NOT GVL_Memory.aEncDone[3] OR GVL_Iad.aEnc[3] > 0.0);
GVL_Iad.aHitMinus[3] := GVL_Machine.bLimitJ3Hit AND (NOT GVL_Memory.aEncDone[3] OR GVL_Iad.aEnc[3] <= 0.0);
// Upar: switch ya zyada wazan. Neeche: switch ya dheeli rope.
GVL_Iad.aHitPlus[4]  := GVL_Machine.bLimitZTopHit OR GVL_Iad.aAlarm[GVL_Alarm.Overload];
GVL_Iad.aHitMinus[4] := GVL_Machine.bLimitZBottomHit OR (GVL_Machine.bRopeLoadValid AND GVL_Machine.fRopeLoadKg < GVL_Const.cSlackKg);

// ===== 3. Force sensor: X bahar, Y baayein, Z upar (sensor isi tarah laga hai) =====
GVL_Iad.aForce[1] := DINT_TO_LREAL(GVL_In.stForceSensor.nFx) / 1000.0;
GVL_Iad.aForce[2] := DINT_TO_LREAL(GVL_In.stForceSensor.nFy) / 1000.0;
GVL_Iad.aForce[3] := DINT_TO_LREAL(GVL_In.stForceSensor.nFz) / 1000.0;
GVL_Iad.fTorque   := DINT_TO_LREAL(GVL_In.stForceSensor.nMz) / 1000.0;
GVL_Iad.bForceOk := F_DeviceOk(GVL_In.stDiagForce) AND GVL_In.stForceSensor.nStatus.0
    AND NOT GVL_In.stForceSensor.nStatus.2 AND NOT GVL_In.stForceSensor.nStatus.8 AND NOT GVL_In.stForceSensor.nStatus.9;
// Zero (tare) tabhi jab koi handle na pakde ho: dono switch 1 s se chhode hue. Machine khadi ho.
tonQuiet(IN := GVL_Iad.eState = E_IadState.Ready AND NOT GVL_In.stSafety.bEnableSwitchLeft AND NOT GVL_In.stSafety.bEnableSwitchRight AND GVL_Iad.bForceOk, PT := T#1S);
IF GVL_Iad.eState <> E_IadState.Ready THEN
    GVL_Iad.bTared := FALSE;                // har baar chhodne ke baad ek naya zero
ELSIF NOT bTare AND ((tonQuiet.Q AND NOT GVL_Iad.bTared) OR (GVL_Hmi.stCmd.bTare AND tonQuiet.Q)) THEN
    bTare := TRUE;
    bTareOld := GVL_In.stForceSensor.nStatus.4;
END_IF
tonTare(IN := bTare, PT := T#500MS);
IF bTare AND (GVL_In.stForceSensor.nStatus.4 <> bTareOld OR tonTare.Q) THEN
    bTare := FALSE; GVL_Iad.bTared := TRUE;
END_IF
GVL_Out.stForceSensorCmd.wControl := 0;
IF bTare THEN
    GVL_Out.stForceSensorCmd.wControl := 1; // bit 0 = tare
END_IF
GVL_Out.stForceSensorCmd.nToolNo := 0;
GVL_Out.stForceSensorCmd.nFilterNo := 2;    // 4 values ka average

// ===== 4. Alarms =====
tonDevice(IN := NOT GVL_Machine.bAllDevicesOk AND GVL_Iad.eState <> E_IadState.Start, PT := T#20MS);
aCond[1] := tonDevice.Q;
tonAxis(IN := GVL_Iad.eState = E_IadState.Running AND NOT GVL_Iad.bAxesReady AND GVL_Iad.bEnabled, PT := T#50MS);    // STO ki khabar motor ke error se thodi der baad aa sakti hai
aCond[2] := tonAxis.Q;
FOR i := 1 TO 4 DO
    aCond[2] := aCond[2] OR (GVL_In.aDriveInfo[i].nErrorCode <> 0 AND F_DeviceOk(GVL_In.aDiagDrive[i]));
END_FOR
aCond[3] := FALSE; aCond[4] := FALSE; aCond[15] := FALSE;
FOR i := 1 TO 4 DO
    aTonEnc[i](IN := GVL_Iad.bReference AND GVL_Memory.aEncDone[i] AND ABS(GVL_Iad.aEnc[i] - GVL_Axis.aAxis[i].NcToPlc.ActPos) > GVL_Config.aJoint[i].fEncTol, PT := T#60MS);
    aCond[3] := aCond[3] OR aTonEnc[i].Q;
    aCond[4] := aCond[4] OR (GVL_In.aEncoder[i].wAlarms <> 0 AND F_DeviceOk(GVL_In.aDiagEncoder[i]));
END_FOR
tonForce(IN := NOT GVL_Iad.bForceOk AND GVL_Iad.eState <> E_IadState.Start, PT := T#100MS);
aCond[5] := tonForce.Q;
tonRope(IN := GVL_Persistent.stRopeCal.bDone AND NOT GVL_Machine.bRopeLoadValid AND GVL_Iad.eState <> E_IadState.Start, PT := T#100MS);
aCond[6] := tonRope.Q;
tonOver(IN := GVL_Machine.bRopeLoadValid AND GVL_Machine.fRopeLoadKg > GVL_Const.cOverload, PT := T#200MS);
aCond[7] := tonOver.Q;                      // sirf upar jaana band, neeche rakh sakte ho
aCond[9] := GVL_Machine.bGripperFault;
aCond[10] := NOT GVL_In.bAirPressureOk;
aCond[12] := NOT bAllDone;
aCond[13] := GVL_In.stSafety.bGroupFbError OR GVL_In.stSafety.bGroupComError OR GVL_In.stSafety.bGroupOutError;
IF GVL_Iad.bReference AND bAllDone THEN     // switch wahan daba jahan nahi dabna chahiye: 8 degree ya 60 mm se zyada door
    aCond[15] := (GVL_Machine.bLimitJ1PlusHit AND GVL_Iad.aEnc[1] < 162.0) OR (GVL_Machine.bLimitJ1MinusHit AND GVL_Iad.aEnc[1] > -162.0)
        OR (GVL_Machine.bLimitJ2PlusHit AND GVL_Iad.aEnc[2] < 112.0) OR (GVL_Machine.bLimitJ2MinusHit AND GVL_Iad.aEnc[2] > -112.0)
        OR (GVL_Machine.bLimitJ3Hit AND ABS(GVL_Iad.aEnc[3]) < 156.0)
        OR (GVL_Machine.bLimitZTopHit AND GVL_Iad.aEnc[4] < 2230.0) OR (GVL_Machine.bLimitZBottomHit AND GVL_Iad.aEnc[4] > 565.0);
END_IF
bAnyStop := FALSE;
GVL_Iad.nFirst := 0;
FOR i := 15 TO 1 BY -1 DO
    IF aCond[i] THEN
        GVL_Iad.aAlarm[i] := TRUE;
    ELSIF fbReset.Q OR i = GVL_Alarm.Overload OR i = GVL_Alarm.AirLow OR i = GVL_Alarm.NotReferenced
        OR (i = GVL_Alarm.SafetyGroup AND GVL_Out.stSafetyCmd.bGroupErrorAck) THEN    // TwinSAFE Ack ke kuch cycle baad jawab deta hai
        GVL_Iad.aAlarm[i] := FALSE;         // ye teen wajah hatte hi khud chale jaate hain
    END_IF
    IF GVL_Iad.aAlarm[i] THEN
        GVL_Iad.nFirst := i;
        bAnyStop := bAnyStop OR aStops[i];
    END_IF
END_FOR

// ===== 5. State machine =====
IF GVL_Iad.bAxesStill THEN                  // mode sirf khade hone par badlo
    GVL_Iad.eMode := GVL_Hmi.stCmd.eMode;
    IF NOT bAllDone THEN
        GVL_Iad.eMode := E_IadMode.Manual;  // zero sikhaye bina sirf Manual
    END_IF
END_IF
GVL_Iad.bLimitTest := GVL_Hmi.stCmd.bLimitTest AND GVL_Iad.eMode = E_IadMode.Manual AND GVL_Iad.eState = E_IadState.Running;
tonStart(IN := GVL_Iad.eState = E_IadState.Start AND GVL_Machine.bAllDevicesOk, PT := T#1S);
tonEnable(IN := GVL_Iad.bEnabled, PT := T#100MS);
tonPower(IN := GVL_Iad.eState = E_IadState.PowerOn, PT := T#3S);
GVL_Iad.bPowerReq := FALSE;
GVL_Iad.bFastStop := FALSE;
CASE GVL_Iad.eState OF
    E_IadState.Start:
        IF tonStart.Q AND GVL_Iad.bReference THEN
            GVL_Iad.eState := E_IadState.NoSafety;
        END_IF

    E_IadState.NoSafety:
        IF bAnyStop THEN
            GVL_Iad.eState := E_IadState.Fault;
        ELSIF GVL_Iad.bSafetyOk THEN
            GVL_Iad.eState := E_IadState.Ready;
        END_IF

    E_IadState.Ready:
        IF bAnyStop THEN
            GVL_Iad.eState := E_IadState.Fault;
        ELSIF NOT GVL_Iad.bSafetyOk THEN
            GVL_Iad.eState := E_IadState.NoSafety;
        ELSIF tonEnable.Q AND GVL_Iad.bTared AND NOT bTare AND GVL_Iad.bReference THEN
            GVL_Iad.eState := E_IadState.PowerOn;
        END_IF

    E_IadState.PowerOn:
        GVL_Iad.bPowerReq := TRUE;
        IF bAnyStop THEN
            GVL_Iad.eState := E_IadState.Fault;
        ELSIF NOT GVL_Iad.bEnabled THEN
            GVL_Iad.eState := E_IadState.Stopping;
        ELSIF GVL_Iad.bAxesReady THEN
            GVL_Iad.eState := E_IadState.Running;
        ELSIF tonPower.Q THEN
            GVL_Iad.aAlarm[GVL_Alarm.DriveTimeout] := TRUE;
        END_IF

    E_IadState.Running:
        GVL_Iad.bPowerReq := TRUE;
        IF bAnyStop OR NOT GVL_Iad.bEnabled THEN
            GVL_Iad.eState := E_IadState.Stopping;
        END_IF

    E_IadState.Stopping:                    // switch chhuta: STO ne power kaat di. Alarm: pehle tez ruko, phir off
        GVL_Iad.bFastStop := TRUE;
        GVL_Iad.bPowerReq := GVL_Iad.bEnabled AND NOT GVL_Iad.bAxesStill;
        IF GVL_Iad.bAxesStill AND NOT GVL_Iad.bPowerReq THEN
            GVL_Iad.eState := E_IadState.Ready;
            IF bAnyStop THEN
                GVL_Iad.eState := E_IadState.Fault;
            ELSIF NOT GVL_Iad.bSafetyOk THEN
                GVL_Iad.eState := E_IadState.NoSafety;
            END_IF
        END_IF

    E_IadState.Fault:
        IF NOT bAnyStop THEN
            GVL_Iad.eState := E_IadState.Start;
            GVL_Iad.bReference := FALSE;    // encoder se position dobara lo
        END_IF
END_CASE

// ===== 6. Modes: aVeloCmd kaun likhta hai =====
IF GVL_Iad.eState <> E_IadState.Running OR GVL_Iad.eMode <> eOldMode OR GVL_Hmi.stCmd.bPause THEN
    bRun := FALSE;                          // switch chhoda to Auto khud se dobara shuru NAHI hota: Start dabao
END_IF
IF GVL_Iad.eMode <> eOldMode THEN
    nStep := 0;
END_IF
eOldMode := GVL_Iad.eMode;
FOR i := 1 TO 4 DO
    GVL_Iad.aVeloCmd[i] := 0.0;
END_FOR
fbAssist(bRun := GVL_Iad.eState = E_IadState.Running AND GVL_Iad.eMode = E_IadMode.Assist, aForce := GVL_Iad.aForce, fTorque := GVL_Iad.fTorque, fSpeed := fSpeed);
bNewMove := FALSE;
GVL_Iad.bGripReqOpen := FALSE;
GVL_Iad.bGripReqClose := FALSE;

IF GVL_Iad.eState = E_IadState.Running THEN
    CASE GVL_Iad.eMode OF
        E_IadMode.Assist:
            GVL_Iad.aVeloCmd := fbAssist.aVelo;

        E_IadMode.Manual:
            FOR i := 1 TO 4 DO
                fAway := GVL_Config.aJoint[i].fMaxVelo * GVL_Config.fManualVelo * fSpeed;
                IF i < 4 THEN               // tool kabhi seema se tez nahi, arm poora khula ho tab bhi
                    fAway := MIN(fAway, GVL_Config.stAssist.fMaxSpeed / (GVL_Const.cArm1 + GVL_Const.cArm2 + GVL_Const.cTool) / GVL_Const.cRad * SEL(i = 3, 1.0, 10.0));
                END_IF
                IF NOT bAllDone THEN
                    fAway := 0.2 * fAway;   // zero sikhaya nahi: bahut dheere, sirf switch rokenge
                END_IF
                IF GVL_Hmi.stCmd.aJogPlus[i] AND NOT GVL_Hmi.stCmd.aJogMinus[i] THEN
                    GVL_Iad.aVeloCmd[i] := fAway;
                ELSIF GVL_Hmi.stCmd.aJogMinus[i] AND NOT GVL_Hmi.stCmd.aJogPlus[i] THEN
                    GVL_Iad.aVeloCmd[i] := -fAway;
                END_IF
            END_FOR

        E_IadMode.Home:
            IF fbStart.Q THEN
                bRun := TRUE;
                IF nStep = 0 THEN
                    nStep := 1;
                END_IF
            END_IF
            IF bRun THEN
                CASE nStep OF
                    1:                      // pehle upar, baaki khade
                        aTarget := GVL_Iad.aPos; aTarget[4] := MAX(GVL_Iad.aPos[4], GVL_Config.stHome.aJoint[4]);
                        bNewMove := TRUE; nStep := 2;
                    2:
                        IF fbMove.bDone THEN
                            aTarget := GVL_Config.stHome.aJoint; bNewMove := TRUE; nStep := 3;
                        END_IF
                    3:
                        IF fbMove.bDone THEN
                            nStep := 0; bRun := FALSE;
                        END_IF
                END_CASE
            END_IF

        E_IadMode.Auto:
            IF fbStart.Q THEN
                IF NOT (GVL_Memory.stPick.bValid AND GVL_Memory.stPlace.bValid) THEN
                    GVL_Iad.sNote := 'Pehle pick aur place sikhao';
                ELSE
                    bRun := TRUE;
                    IF nStep = 0 THEN
                        nStep := SEL(GVL_Iad.bPartHeld, 10, 60);     // haath mein kuch hai to seedha rakhne jao
                    END_IF
                END_IF
            END_IF
            tonWait(IN := bRun AND (nStep = 42 OR nStep = 92), PT := T#300MS);
            IF bRun THEN
                CASE nStep OF
                    10: GVL_Iad.bGripReqOpen := NOT GVL_Iad.bGripOpen;                                  // jaws kholo
                        IF GVL_Iad.bGripOpen THEN nStep := 15; END_IF
                    15: aTarget := GVL_Iad.aPos; aTarget[4] := MAX(GVL_Iad.aPos[4], GVL_Config.fSafeZ);  // upar
                        bNewMove := TRUE; nStep := 20;
                    20: IF fbMove.bDone THEN                                                            // pick ke upar
                            aTarget := GVL_Memory.stPick.aJoint; aTarget[4] := MAX(GVL_Config.fSafeZ, GVL_Memory.stPick.aJoint[4]);
                            bNewMove := TRUE; nStep := 30;
                        END_IF
                    30: IF fbMove.bDone THEN                                                            // neeche
                            aTarget := GVL_Memory.stPick.aJoint; bNewMove := TRUE; nStep := 40;
                        END_IF
                    40: IF fbMove.bDone THEN nStep := 41; END_IF
                    41: GVL_Iad.bGripReqClose := TRUE; nStep := 42;                                      // pakdo
                    42: IF tonWait.Q AND NOT GVL_Iad.bGripBusy THEN
                            IF GVL_Iad.bPartHeld THEN
                                nStep := 60;
                            ELSE                                                                        // kuch mila nahi
                                GVL_Iad.sNote := 'Auto ruka: pick par kuch nahi mila'; bRun := FALSE; nStep := 0;
                            END_IF
                        END_IF
                    60: aTarget := GVL_Iad.aPos; aTarget[4] := MAX(GVL_Iad.aPos[4], GVL_Config.fSafeZ); // uthao
                        bNewMove := TRUE; nStep := 70;
                    70: IF fbMove.bDone THEN                                                            // place ke upar
                            aTarget := GVL_Memory.stPlace.aJoint; aTarget[4] := MAX(GVL_Config.fSafeZ, GVL_Memory.stPlace.aJoint[4]);
                            bNewMove := TRUE; nStep := 80;
                        END_IF
                    80: IF fbMove.bDone THEN                                                            // neeche
                            aTarget := GVL_Memory.stPlace.aJoint; bNewMove := TRUE; nStep := 90;
                        END_IF
                    90: IF fbMove.bDone THEN
                            IF GVL_Iad.bLoadDown THEN
                                nStep := 91;
                            ELSE                                                                        // abhi tika nahi: dheere 30 mm aur neeche
                                aTarget := GVL_Iad.aPos; aTarget[4] := GVL_Iad.aPos[4] - 30.0; bNewMove := TRUE; nStep := 85;
                            END_IF
                        END_IF
                    85: IF GVL_Iad.bLoadDown OR fbMove.bDone THEN nStep := 91; END_IF
                    91: GVL_Iad.bGripReqOpen := TRUE; nStep := 92;                                       // chhodo
                    92: IF GVL_Iad.bGripOpen THEN
                            nStep := 95;
                        ELSIF tonWait.Q AND NOT GVL_Iad.bGripBusy THEN                                  // load abhi hawa mein hai
                            GVL_Iad.sNote := 'Auto ruka: place par load neeche tika nahi'; bRun := FALSE; nStep := 91;
                        END_IF
                    95: aTarget := GVL_Iad.aPos; aTarget[4] := MAX(GVL_Iad.aPos[4], GVL_Config.fSafeZ); // upar, cycle poora
                        bNewMove := TRUE; nStep := 96;
                    96: IF fbMove.bDone THEN
                            GVL_Memory.nCycles := GVL_Memory.nCycles + 1; nStep := 0; bRun := FALSE;
                        END_IF
                END_CASE
                IF nStep >= 70 AND nStep <= 90 AND NOT GVL_Iad.bPartHeld THEN
                    GVL_Iad.aAlarm[GVL_Alarm.PartLost] := TRUE; nStep := 0; bRun := FALSE;
                END_IF
            END_IF
    END_CASE
END_IF
GVL_Iad.nAutoStep := nStep;
IF nStep = 85 THEN
    fSpeed := MIN(fSpeed, 0.1);
END_IF
GVL_Iad.bAutoRuns := bRun;
fbMove(bRun := bRun AND nStep <> 91, bNew := bNewMove, aTarget := aTarget, fSpeed := fSpeed);
IF bNewMove THEN
    fbMove(bNew := FALSE);                  // agla target bhi edge bane
END_IF
IF bRun AND (GVL_Iad.eMode = E_IadMode.Auto OR GVL_Iad.eMode = E_IadMode.Home) THEN
    GVL_Iad.aVeloCmd := fbMove.aVelo;
END_IF

// ===== 7. Points sikhao: machine khadi ho =====
IF GVL_Iad.bAxesStill AND GVL_Iad.bReference AND bAllDone THEN
    IF fbPick.Q THEN
        GVL_Memory.stPick.aJoint := GVL_Iad.aPos; GVL_Memory.stPick.bValid := TRUE; GVL_Iad.sNote := 'Pick point yaad ho gaya';
    END_IF
    IF fbPlace.Q THEN
        GVL_Memory.stPlace.aJoint := GVL_Iad.aPos; GVL_Memory.stPlace.bValid := TRUE; GVL_Iad.sNote := 'Place point yaad ho gaya';
    END_IF
END_IF

// Chaaron motors.
PROGRAM P_Axes
VAR
    aAxisFb  : ARRAY[1..4] OF FB_IadAxis;
    nRef     : INT;                 // position lene ka kadam
    tonRef   : TON;
    bRefReq  : BOOL;
    bResReq  : BOOL;
    bAll     : BOOL;
    bStill   : BOOL;
    i        : INT;
END_VAR
// ---------- Implementation ----------
// Motor on hone se pehle: purana error mitao (STO ke baad NC mein error aa sakta hai), phir NC ko encoder wali position do.
tonRef(IN := nRef = 1 OR nRef = 3, PT := T#200MS);
bRefReq := FALSE; bResReq := FALSE;
CASE nRef OF
    0:  IF NOT GVL_Iad.bReference AND NOT GVL_Iad.bPowerReq AND GVL_Machine.bAllDevicesOk THEN nRef := 1; END_IF
    1:  bResReq := TRUE;
        IF tonRef.Q THEN nRef := 2; END_IF
    2:  GVL_Iad.bZeroNew := FALSE; nRef := 3;
    3:  bRefReq := TRUE;
        IF tonRef.Q THEN
            bAll := TRUE;
            FOR i := 1 TO 4 DO
                bAll := bAll AND aAxisFb[i].bPosDone;
            END_FOR
            GVL_Iad.bReference := bAll AND NOT GVL_Iad.bZeroNew;
            nRef := 0;
        END_IF
END_CASE

GVL_Iad.bAxesReady := TRUE;
bStill := TRUE;
FOR i := 1 TO 4 DO
    aAxisFb[i](nJoint := i,
        bPower    := GVL_Iad.bPowerReq,
        bReset    := bResReq OR GVL_Hmi.stCmd.bReset,
        bSetPos   := bRefReq,
        fSetPos   := GVL_Iad.aEnc[i],
        fVelo     := GVL_Iad.aVeloCmd[i],
        bFastStop := GVL_Iad.bFastStop,
        Axis      := GVL_Axis.aAxis[i]);
    GVL_Iad.aPos[i] := aAxisFb[i].fPos;
    GVL_Iad.aVel[i] := aAxisFb[i].fVel;
    GVL_Iad.bAxesReady := GVL_Iad.bAxesReady AND aAxisFb[i].bReady;
    bStill := bStill AND ABS(aAxisFb[i].fVel) < 0.001 AND ABS(GVL_Axis.aAxis[i].NcToPlc.ActVelo) < 0.5;
END_FOR
GVL_Iad.bAxesStill := bStill;
// Switch chhodne par STO se ruka ho to agli baar phir encoder se position lo.
IF GVL_Iad.eState = E_IadState.Stopping AND NOT GVL_Iad.bEnabled THEN
    GVL_Iad.bReference := FALSE;
END_IF

// Gripper. Valve spring wala hai: bijli ya signal gaya to jaws BAND rehte hain, saaman nahi girta.
PROGRAM P_Gripper
VAR
    fbButton   : R_TRIG;
    fbOpen     : R_TRIG;
    fbClose    : R_TRIG;
    tonMove    : TON;               // jaws ko itna time
    tonForce   : TON;
    tonHeld    : TON;
    bOpenCmd   : BOOL;              // valve
    bWantOpen  : BOOL;
    bWantClose : BOOL;
    bLoadFree  : BOOL;              // kholna theek hai: kuch hawa mein nahi latka
    tonDown    : TON;
    bUser      : BOOL;
END_VAR
// ---------- Implementation ----------
bUser := GVL_Iad.eState = E_IadState.Running;
fbButton(CLK := GVL_In.bHandleGripButton);
fbOpen(CLK := (GVL_Iad.eMode = E_IadMode.Manual AND GVL_Hmi.stCmd.bGripOpen) OR GVL_Iad.bGripReqOpen);
fbClose(CLK := (GVL_Iad.eMode = E_IadMode.Manual AND GVL_Hmi.stCmd.bGripClose) OR GVL_Iad.bGripReqClose);
// Handle ka button: khula hai to band karo, band hai to kholo. Auto mein button ka asar nahi.
bWantOpen := fbOpen.Q OR (fbButton.Q AND bOpenCmd = FALSE AND GVL_Iad.eMode <> E_IadMode.Auto);
bWantClose := fbClose.Q OR (fbButton.Q AND bOpenCmd AND GVL_Iad.eMode <> E_IadMode.Auto);
tonDown(IN := GVL_Machine.bRopeLoadValid AND GVL_Machine.fRopeLoadKg < 0.5, PT := T#50MS);
GVL_Iad.bLoadDown := tonDown.Q;
bLoadFree := NOT GVL_Iad.bPartHeld OR GVL_Iad.bLoadDown;
tonForce(IN := bUser AND GVL_Iad.eMode = E_IadMode.Manual AND GVL_Hmi.stCmd.bForceOpen, PT := T#3S);

IF bUser AND (bWantOpen OR tonForce.Q) THEN
    IF NOT GVL_In.bAirPressureOk THEN
        GVL_Iad.sNote := 'Gripper nahi khula: hawa kam hai';
    ELSIF NOT bLoadFree AND NOT tonForce.Q THEN
        GVL_Iad.sNote := 'Gripper nahi khula: saaman hawa mein hai, pehle neeche rakho';
    ELSE
        bOpenCmd := TRUE; GVL_Iad.sNote := '';
    END_IF
ELSIF bUser AND bWantClose THEN
    bOpenCmd := FALSE; GVL_Iad.sNote := '';
END_IF
GVL_Out.bGripperValveOpen := bOpenCmd;

GVL_Iad.bGripOpen := bOpenCmd AND GVL_In.bGripperIsOpen;
// Band karne ko bola, par jaws beech mein ruke: matlab kuch pakda hai.
tonHeld(IN := NOT bOpenCmd AND NOT GVL_In.bGripperIsOpen AND NOT GVL_In.bGripperIsClosed AND F_DeviceOk(GVL_In.stDiagGripper), PT := T#800MS);
IF tonHeld.Q THEN
    GVL_Iad.bPartHeld := TRUE;
ELSIF bOpenCmd THEN
    GVL_Iad.bPartHeld := FALSE;
ELSIF GVL_In.bGripperIsClosed AND F_DeviceOk(GVL_In.stDiagGripper) THEN
    IF GVL_Iad.bPartHeld THEN
        GVL_Iad.aAlarm[GVL_Alarm.PartLost] := TRUE;       // pakda tha, ab jaws poore band: gir gaya
    END_IF
    GVL_Iad.bPartHeld := FALSE;
END_IF
GVL_Iad.bGripBusy := (bOpenCmd AND NOT GVL_In.bGripperIsOpen) OR (NOT bOpenCmd AND NOT GVL_In.bGripperIsClosed AND NOT GVL_Iad.bPartHeld);
tonMove(IN := GVL_Iad.bGripBusy AND GVL_In.bAirPressureOk AND F_DeviceOk(GVL_In.stDiagGripper), PT := T#3S);
IF tonMove.Q THEN
    GVL_Iad.aAlarm[GVL_Alarm.GripperTime] := TRUE;
END_IF

// HMI ko dikhane wali baatein.
PROGRAM P_Hmi
VAR
    fA, fB, fC : LREAL;
    tonNote    : TON;
    sOld       : STRING(80);
END_VAR
// ---------- Implementation ----------
fA := GVL_Iad.aPos[1] * GVL_Const.cRad;
fB := fA + GVL_Iad.aPos[2] * GVL_Const.cRad;
fC := fB + GVL_Iad.aPos[3] * GVL_Const.cRad;
GVL_Hmi.stStatus.eState := GVL_Iad.eState;
GVL_Hmi.stStatus.eMode := GVL_Iad.eMode;
GVL_Hmi.stStatus.aJoint := GVL_Iad.aPos;
GVL_Hmi.stStatus.fToolX := GVL_Const.cArm1 * COS(fA) + GVL_Const.cArm2 * COS(fB) + GVL_Const.cTool * COS(fC);
GVL_Hmi.stStatus.fToolY := GVL_Const.cArm1 * SIN(fA) + GVL_Const.cArm2 * SIN(fB) + GVL_Const.cTool * SIN(fC);
GVL_Hmi.stStatus.fToolZ := GVL_Iad.aPos[4];
GVL_Hmi.stStatus.fToolYaw := GVL_Iad.aPos[1] + GVL_Iad.aPos[2] + GVL_Iad.aPos[3];
GVL_Hmi.stStatus.fToolSpeed := F_ToolSpeed(GVL_Iad.aPos, GVL_Iad.aVel);
GVL_Hmi.stStatus.aForce := GVL_Iad.aForce;
GVL_Hmi.stStatus.fTorque := GVL_Iad.fTorque;
GVL_Hmi.stStatus.fLoadKg := GVL_Machine.fRopeLoadKg;
GVL_Hmi.stStatus.bLoadValid := GVL_Machine.bRopeLoadValid;
GVL_Hmi.stStatus.bPartHeld := GVL_Iad.bPartHeld;
GVL_Hmi.stStatus.nAutoStep := GVL_Iad.nAutoStep;
GVL_Hmi.stStatus.nCycles := GVL_Memory.nCycles;
GVL_Hmi.stStatus.nAlarm := GVL_Iad.nFirst;
GVL_Hmi.stStatus.sAlarm := F_AlarmText(GVL_Iad.nFirst);

tonNote(IN := GVL_Iad.sNote <> '' AND GVL_Iad.sNote = sOld, PT := T#5S);     // note 5 s dikhao
sOld := GVL_Iad.sNote;
IF tonNote.Q THEN
    GVL_Iad.sNote := '';
END_IF
IF GVL_Iad.sNote <> '' THEN
    GVL_Hmi.stStatus.sText := GVL_Iad.sNote;
ELSE
    CASE GVL_Iad.eState OF
        E_IadState.Start:    GVL_Hmi.stStatus.sText := 'Devices jag rahe hain';
        E_IadState.NoSafety: GVL_Hmi.stStatus.sText := 'Emergency stop chhodo, phir neela button S2 dabao';
        E_IadState.Ready:
            IF GVL_Iad.bTared THEN
                GVL_Hmi.stStatus.sText := 'Dono enabling switch pakdo';
            ELSE
                GVL_Hmi.stStatus.sText := 'Handle poora chhodo, 1 second ruko: force sensor zero ho raha hai';
            END_IF
        E_IadState.PowerOn:  GVL_Hmi.stStatus.sText := 'Motors on ho rahi hain';
        E_IadState.Stopping: GVL_Hmi.stStatus.sText := 'Ruk raha hai';
        E_IadState.Fault:    GVL_Hmi.stStatus.sText := 'Wajah hatao, phir Reset dabao';
        E_IadState.Running:
            CASE GVL_Iad.eMode OF
                E_IadMode.Assist: GVL_Hmi.stStatus.sText := 'Handle jidhar dhakelo, IAD udhar jaega';
                E_IadMode.Manual: GVL_Hmi.stStatus.sText := 'Joint ke button dabao';
                E_IadMode.Auto:   GVL_Hmi.stStatus.sText := 'Auto: Start dabao, dono switch pakde raho';
                E_IadMode.Home:   GVL_Hmi.stStatus.sText := 'Home: Start dabao, dono switch pakde raho';
            END_CASE
            IF GVL_Iad.bAutoRuns THEN
                GVL_Hmi.stStatus.sText := 'Chal raha hai: dono switch pakde raho';
            END_IF
            IF GVL_Machine.bLimitJ1PlusHit OR GVL_Machine.bLimitJ1MinusHit OR GVL_Machine.bLimitJ2PlusHit OR GVL_Machine.bLimitJ2MinusHit
                OR GVL_Machine.bLimitJ3Hit OR GVL_Machine.bLimitZTopHit OR GVL_Machine.bLimitZBottomHit THEN
                GVL_Hmi.stStatus.sText := 'Limit switch daba: ab sirf ulti taraf jaega';
            ELSIF GVL_Iad.bLimitTest THEN
                GVL_Hmi.stStatus.sText := 'Limit switch test: soft limit band, dheere jao';
            END_IF
    END_CASE
END_IF

// Task sirf isko chalata hai, 2 ms.
PROGRAM MAIN
VAR
END_VAR
// ---------- Implementation ----------
P_ReadInputs(bTeachZero := GVL_Hmi.stCmd.bRopeZero, bTeachLoad := GVL_Hmi.stCmd.bRopeLoad);
P_Safety();
P_Machine();
P_Axes();
P_Gripper();
P_Hmi();
