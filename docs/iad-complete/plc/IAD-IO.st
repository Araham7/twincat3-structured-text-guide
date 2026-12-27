// ============================================================================
//  IAD: saare I/O, types aur naam. Ek hi jagah.
//  Table aur linking ka tareeka: ../IO-LIST.md    Taar ke number: ../WIRE-CODES.md
//
//  Naam ka rule:  b = BOOL   n = poora number   w = WORD, bits dekhne ke liye
//                 f = LREAL  st = STRUCT        a = ARRAY    fb = function block
//  _NC = Normally Closed switch: chhua nahi to TRUE. Daba, taar toota ya 24 V gaya to FALSE.
//  AT %I* = hardware se PLC mein aata hai.   AT %Q* = PLC se hardware ko jaata hai.
//  * ka matlab: address TwinCAT khud deta hai, tum sirf variable ko channel se link karte ho.
// ============================================================================

// ---------------------------------------------------------------- DATA TYPES

// Ek EtherCAT device zinda hai ya nahi. Ye dono value TwinCAT har device ke neeche khud deta hai.
TYPE ST_EcDeviceDiag :
STRUCT
    bWcState : BOOL;    // WcState > WcState. FALSE = data taaza hai, TRUE = data purana hai, bharosa mat karo
    nState   : UINT;    // InfoData > State. 8 = OP, yaani device kaam kar raha hai
END_STRUCT
END_TYPE

// Baumer EAL580, process data set 3 (1A02h). Kul 16 byte.
TYPE ST_EncoderIn :
STRUCT
    nPosition : UDINT;  // Position value, 6004h. 8192 steps = 1 chakkar, chakkar bhi isi mein ginte hain
    nSpeed    : DINT;   // Speed value 4 bytes, 2004h. Minus = ulti taraf
    nTime     : UDINT;  // System Time, 2000h. Har cycle badalna chahiye, ruka to data purana hai
    wAlarms   : WORD;   // Alarms, 6503h. 0 = theek
    wWarnings : WORD;   // Warnings, 6505h. 0 = theek
END_STRUCT
END_TYPE

// SCHUNK FTS (box IFB-EC), box se PLC ko. Kul 34 byte.
// pack_mode 1 zaroori hai: warna TwinCAT nCounter ke baad 2 khaali byte daal dega.
{attribute 'pack_mode' := '1'}
TYPE ST_ForceSensorIn :
STRUCT
    nStatus  : DWORD;   // Status Double Word. bit 0 = ready, 1 = control PLC ke paas, 2 = data galat, 9 = overload
    nCounter : UINT;    // Sample Counter. Badalta rahe to nayi value aa rahi hai
    nFx      : DINT;    // force X, N x 1000 (12345 = 12.345 N)
    nFy      : DINT;    // force Y, N x 1000
    nFz      : DINT;    // force Z, N x 1000
    nMx      : DINT;    // torque X (SCHUNK ise Tx kehta hai), Nm x 1000
    nMy      : DINT;    // torque Y (Ty), Nm x 1000
    nMz      : DINT;    // torque Z (Tz), Nm x 1000
    nDebug   : DINT;    // use nahi hota, sirf 34 byte poore karne ke liye
END_STRUCT
END_TYPE

// SCHUNK FTS, PLC se box ko. Kul 6 byte.
TYPE ST_ForceSensorOut :
STRUCT
    wControl  : WORD;   // Command Word. bit 0 = tare (abhi ka load zero), bit 1 = tare hatao. Ek baar mein ek hi bit
    nToolNo   : UINT;   // Tool Settings Number, 0 se 3
    nFilterNo : UINT;   // Noise Reduction Filter Number, 0 se 4 (1, 2, 4, 8, 16 values ka average)
END_STRUCT
END_TYPE

// SEW drive ki extra jaankari, sirf dikhane aur alarm ke liye. Motor NC chalata hai, ye struct nahi.
// CSP module ke process data mein ye dono pehle se NAHI hote: Process Data tab mein 1A00h mein khud jodo.
TYPE ST_DriveInfoIn :
STRUCT
    nErrorCode    : UINT;   // 603Fh. 0 = koi error nahi
    nTorqueActual : INT;    // 6077h. 0.1 % mein: 1000 = motor ka poora nominal torque
END_STRUCT
END_TYPE

// TwinSAFE se PLC ko: sirf COPY hai, dekhne ke liye. Safety ka faisla TwinSAFE khud karta hai.
TYPE ST_SafetyToPlc :
STRUCT
    bEnableSwitchLeft  : BOOL;  // EL1918 input 1: TRUE = baayan enabling switch pakda hai
    bEnableSwitchRight : BOOL;  // EL1918 input 2: TRUE = daayan enabling switch pakda hai
    bStoReleaseCh1     : BOOL;  // EL2904 output 1: TRUE = STO channel 1 chhoda, motor chal sakta hai
    bStoReleaseCh2     : BOOL;  // EL2904 output 2: TRUE = STO channel 2 chhoda
    bGroupFbError      : BOOL;  // TwinSAFE group "FB Err": safety block mein error
    bGroupComError     : BOOL;  // TwinSAFE group "Com Err": safety terminal se baat tooti
    bGroupOutError     : BOOL;  // TwinSAFE group "Out Err": safe output mein error
END_STRUCT
END_TYPE

// PLC se TwinSAFE ko. In dono ke bina TwinSAFE project valid nahi hota.
TYPE ST_PlcToSafety :
STRUCT
    bGroupRun      : BOOL;      // group ka "Run/Stop": TRUE = safety program chalao
    bGroupErrorAck : BOOL;      // group ka "Err Ack": error theek karne ke baad FALSE > TRUE > FALSE
END_STRUCT
END_TYPE

// Rope sensor ki calibration. Load ruka ho tab pehle khaali, phir pata wazan lagakar teach karo.
TYPE ST_RopeCalibration :
STRUCT
    bDone         : BOOL;           // TRUE = dono teach ho chuke
    fMilliAmpZero : LREAL := 4.0;   // jis current par load 0 kg maana hai
    fKgPerMilliAmp : LREAL := 0.0;  // 1 mA badhne par kitne kg
END_STRUCT
END_TYPE

// ---------------------------------------------------------------- INPUTS
// APNE AAP LINK: TwinCAT ke I/O tree mein box ka naam bilkul ye rakho (F2 se naam badlo), phir Build karo:
//   Limits (EL1859), Gripper (EL1859), Rope (EL3072), Encoder J1 (EAL580) ... Encoder J4 (EAL580),
//   Force Sensor (IFB-EC), Drive J1 (MDA90A) ... Drive J4 (MDA90A).  NC mein: Axis J1 ... Axis J4.
// Haath se link karne wale: stSafety, stSafetyCmd (TwinSAFE project) aur aDriveInfo (603Fh, 6077h jo khud jode).

{attribute 'qualified_only'}
VAR_GLOBAL  // GVL_In
    // ===== EL1859 no. 1: limit switches (CNTD CLS-191, contact 11-12, NC) =====
    // NC hai, isliye FALSE par us taraf ki chaal roko.
    {attribute 'TcLinkTo' := 'TIIB[Limits (EL1859)]^Channel 1^Input'}
    bLimitJ1Plus_NC   AT %I* : BOOL;    // input 1, taar 311, LS1: J1 (column) plus taraf ka end
    {attribute 'TcLinkTo' := 'TIIB[Limits (EL1859)]^Channel 2^Input'}
    bLimitJ1Minus_NC  AT %I* : BOOL;    // input 2, taar 312, LS2: J1 minus taraf ka end
    {attribute 'TcLinkTo' := 'TIIB[Limits (EL1859)]^Channel 3^Input'}
    bLimitJ2Plus_NC   AT %I* : BOOL;    // input 3, taar 313, LS3: J2 (Arm-2) plus taraf ka end
    {attribute 'TcLinkTo' := 'TIIB[Limits (EL1859)]^Channel 4^Input'}
    bLimitJ2Minus_NC  AT %I* : BOOL;    // input 4, taar 314, LS4: J2 minus taraf ka end
    {attribute 'TcLinkTo' := 'TIIB[Limits (EL1859)]^Channel 5^Input'}
    bLimitJ3_NC       AT %I* : BOOL;    // input 5, taar 315, LS5: J3 (tool ghumana) ka end, dono taraf ek hi switch
    {attribute 'TcLinkTo' := 'TIIB[Limits (EL1859)]^Channel 6^Input'}
    bLimitZTop_NC     AT %I* : BOOL;    // input 6, taar 316, LS6: Z sabse upar
    {attribute 'TcLinkTo' := 'TIIB[Limits (EL1859)]^Channel 7^Input'}
    bLimitZBottom_NC  AT %I* : BOOL;    // input 7, taar 317, LS7: Z sabse neeche
    // input 8: khaali (reserve)

    // ===== EL1859 no. 2: gripper, hawa, safety relay =====
    {attribute 'TcLinkTo' := 'TIIB[Gripper (EL1859)]^Channel 1^Input'}
    bHandleGripButton AT %I* : BOOL;    // input 1, taar 322, S3: handle ka button. TRUE = daba hai
    {attribute 'TcLinkTo' := 'TIIB[Gripper (EL1859)]^Channel 2^Input'}
    bAirPressureOk    AT %I* : BOOL;    // input 2, taar 342, B2: hawa ka pressure theek. FALSE = gripper mat kholo
    {attribute 'TcLinkTo' := 'TIIB[Gripper (EL1859)]^Channel 3^Input'}
    bGripperIsOpen    AT %I* : BOOL;    // input 3, taar 324, B3: jaws poore khule
    {attribute 'TcLinkTo' := 'TIIB[Gripper (EL1859)]^Channel 4^Input'}
    bGripperIsClosed  AT %I* : BOOL;    // input 4, taar 327, B4: jaws poore band. Dono FALSE = beech mein hai
    {attribute 'TcLinkTo' := 'TIIB[Gripper (EL1859)]^Channel 5^Input'}
    bSafetyRelayOn    AT %I* : BOOL;    // input 5, taar 245, PNOZ s4 ka Y32: TRUE = relay on, emergency stop dabi nahi
    // input 6, 7, 8: khaali (reserve)

    // ===== EL3072 channel 1: rope ki tension, 4 se 20 mA, taar 358 =====
    // Pehle CoE 800D:11 = 19 karna zaroori hai, dekho IO-LIST.md.
    {attribute 'TcLinkTo' := 'TIIB[Rope (EL3072)]^AI Standard Channel 1^Value'}
    nRopeTensionRaw    AT %I* : INT;    // Value. 0 = 4 mA, 30518 = 20 mA (Extended Range)
    {attribute 'TcLinkTo' := 'TIIB[Rope (EL3072)]^AI Standard Channel 1^Status'}
    wRopeTensionStatus AT %I* : WORD;   // Status. bit 0 = range se neeche, 1 = upar, 6 = error, 14 = data galat
    // channel 2: khaali (reserve)

    // ===== EtherCAT devices =====
    // DHYAN: index = joint ka number, bus ka kram nahi. Bus par kram J1, J4, J2, J3 hai.
    {attribute 'TcLinkTo' := '[1].nPosition := TIIB[Encoder J1 (EAL580)]^TPDO 3 mapping parameter^Position value;
                                    [1].nSpeed := TIIB[Encoder J1 (EAL580)]^TPDO 3 mapping parameter^Speed value 4 bytes;
                                    [1].nTime := TIIB[Encoder J1 (EAL580)]^TPDO 3 mapping parameter^System Time;
                                    [1].wAlarms := TIIB[Encoder J1 (EAL580)]^TPDO 3 mapping parameter^Alarms;
                                    [1].wWarnings := TIIB[Encoder J1 (EAL580)]^TPDO 3 mapping parameter^Warnings;
                                    [2].nPosition := TIIB[Encoder J2 (EAL580)]^TPDO 3 mapping parameter^Position value;
                                    [2].nSpeed := TIIB[Encoder J2 (EAL580)]^TPDO 3 mapping parameter^Speed value 4 bytes;
                                    [2].nTime := TIIB[Encoder J2 (EAL580)]^TPDO 3 mapping parameter^System Time;
                                    [2].wAlarms := TIIB[Encoder J2 (EAL580)]^TPDO 3 mapping parameter^Alarms;
                                    [2].wWarnings := TIIB[Encoder J2 (EAL580)]^TPDO 3 mapping parameter^Warnings;
                                    [3].nPosition := TIIB[Encoder J3 (EAL580)]^TPDO 3 mapping parameter^Position value;
                                    [3].nSpeed := TIIB[Encoder J3 (EAL580)]^TPDO 3 mapping parameter^Speed value 4 bytes;
                                    [3].nTime := TIIB[Encoder J3 (EAL580)]^TPDO 3 mapping parameter^System Time;
                                    [3].wAlarms := TIIB[Encoder J3 (EAL580)]^TPDO 3 mapping parameter^Alarms;
                                    [3].wWarnings := TIIB[Encoder J3 (EAL580)]^TPDO 3 mapping parameter^Warnings;
                                    [4].nPosition := TIIB[Encoder J4 (EAL580)]^TPDO 3 mapping parameter^Position value;
                                    [4].nSpeed := TIIB[Encoder J4 (EAL580)]^TPDO 3 mapping parameter^Speed value 4 bytes;
                                    [4].nTime := TIIB[Encoder J4 (EAL580)]^TPDO 3 mapping parameter^System Time;
                                    [4].wAlarms := TIIB[Encoder J4 (EAL580)]^TPDO 3 mapping parameter^Alarms;
                                    [4].wWarnings := TIIB[Encoder J4 (EAL580)]^TPDO 3 mapping parameter^Warnings'}
    aEncoder       AT %I* : ARRAY[1..4] OF ST_EncoderIn;    // Baumer EAL580: 1 = J1, 2 = J2, 3 = J3, 4 = winch (Z)
    {attribute 'TcLinkTo' := '.nStatus := TIIB[Force Sensor (IFB-EC)]^TxPDO^Status Double Word;
                                    .nCounter := TIIB[Force Sensor (IFB-EC)]^TxPDO^Sample Counter;
                                    .nFx := TIIB[Force Sensor (IFB-EC)]^TxPDO^Fx;
                                    .nFy := TIIB[Force Sensor (IFB-EC)]^TxPDO^Fy;
                                    .nFz := TIIB[Force Sensor (IFB-EC)]^TxPDO^Fz;
                                    .nMx := TIIB[Force Sensor (IFB-EC)]^TxPDO^Tx;
                                    .nMy := TIIB[Force Sensor (IFB-EC)]^TxPDO^Ty;
                                    .nMz := TIIB[Force Sensor (IFB-EC)]^TxPDO^Tz;
                                    .nDebug := TIIB[Force Sensor (IFB-EC)]^TxPDO^Debug'}
    stForceSensor  AT %I* : ST_ForceSensorIn;               // SCHUNK FTS: operator ka haath kidhar dhakel raha hai
    aDriveInfo     AT %I* : ARRAY[1..4] OF ST_DriveInfoIn;  // SEW MDA90A: 1 = J1, 2 = J2, 3 = J3, 4 = winch
    stSafety       AT %I* : ST_SafetyToPlc;                 // TwinSAFE ki copy, sirf dikhane ke liye

    // ===== Kaun zinda hai: har device ka WcState aur State =====
    // Taar tootne par EtherCAT input apni PURANI value par atka reh sakta hai, isliye ye check zaroori hai.
    {attribute 'TcLinkTo' := '.bWcState := TIIB[Limits (EL1859)]^WcState^WcState;
                                    .nState := TIIB[Limits (EL1859)]^InfoData^State'}
    stDiagLimits   AT %I* : ST_EcDeviceDiag;                    // EL1859 no. 1
    {attribute 'TcLinkTo' := '.bWcState := TIIB[Gripper (EL1859)]^WcState^WcState;
                                    .nState := TIIB[Gripper (EL1859)]^InfoData^State'}
    stDiagGripper  AT %I* : ST_EcDeviceDiag;                    // EL1859 no. 2
    {attribute 'TcLinkTo' := '.bWcState := TIIB[Rope (EL3072)]^WcState^WcState;
                                    .nState := TIIB[Rope (EL3072)]^InfoData^State'}
    stDiagRope     AT %I* : ST_EcDeviceDiag;                    // EL3072
    {attribute 'TcLinkTo' := '[1].bWcState := TIIB[Encoder J1 (EAL580)]^WcState^WcState;
                                    [1].nState := TIIB[Encoder J1 (EAL580)]^InfoData^State;
                                    [2].bWcState := TIIB[Encoder J2 (EAL580)]^WcState^WcState;
                                    [2].nState := TIIB[Encoder J2 (EAL580)]^InfoData^State;
                                    [3].bWcState := TIIB[Encoder J3 (EAL580)]^WcState^WcState;
                                    [3].nState := TIIB[Encoder J3 (EAL580)]^InfoData^State;
                                    [4].bWcState := TIIB[Encoder J4 (EAL580)]^WcState^WcState;
                                    [4].nState := TIIB[Encoder J4 (EAL580)]^InfoData^State'}
    aDiagEncoder   AT %I* : ARRAY[1..4] OF ST_EcDeviceDiag;     // Baumer, index = joint
    {attribute 'TcLinkTo' := '.bWcState := TIIB[Force Sensor (IFB-EC)]^WcState^WcState;
                                    .nState := TIIB[Force Sensor (IFB-EC)]^InfoData^State'}
    stDiagForce    AT %I* : ST_EcDeviceDiag;                    // SCHUNK box
    {attribute 'TcLinkTo' := '[1].bWcState := TIIB[Drive J1 (MDA90A)]^WcState^WcState;
                                    [1].nState := TIIB[Drive J1 (MDA90A)]^InfoData^State;
                                    [2].bWcState := TIIB[Drive J2 (MDA90A)]^WcState^WcState;
                                    [2].nState := TIIB[Drive J2 (MDA90A)]^InfoData^State;
                                    [3].bWcState := TIIB[Drive J3 (MDA90A)]^WcState^WcState;
                                    [3].nState := TIIB[Drive J3 (MDA90A)]^InfoData^State;
                                    [4].bWcState := TIIB[Drive J4 (MDA90A)]^WcState^WcState;
                                    [4].nState := TIIB[Drive J4 (MDA90A)]^InfoData^State'}
    aDiagDrive     AT %I* : ARRAY[1..4] OF ST_EcDeviceDiag;     // SEW, index = joint
END_VAR

// ---------------------------------------------------------------- OUTPUTS

{attribute 'qualified_only'}
VAR_GLOBAL  // GVL_Out
    // ===== EL1859 no. 2, output 1 (point 9), taar 344. TwinCAT mein naam: Channel 9 > Output =====
    {attribute 'TcLinkTo' := 'TIIB[Gripper (EL1859)]^Channel 9^Output'}
    bGripperValveOpen AT %Q* : BOOL;    // valve Y1. TRUE = jaws kholo, FALSE = jaws band (bijli gayi to bhi band)
    // EL1859 no. 1 ke output 1 se 8 aur no. 2 ke output 2 se 8: khaali (reserve)

    {attribute 'TcLinkTo' := '.wControl := TIIB[Force Sensor (IFB-EC)]^RxPDO^Command Word;
                                    .nToolNo := TIIB[Force Sensor (IFB-EC)]^RxPDO^Tool Settings Number;
                                    .nFilterNo := TIIB[Force Sensor (IFB-EC)]^RxPDO^Noise Reduction Filter Number'}
    stForceSensorCmd  AT %Q* : ST_ForceSensorOut;   // SCHUNK box ko command
    stSafetyCmd       AT %Q* : ST_PlcToSafety;      // TwinSAFE ko Run aur Error Ack. STO yahan se NAHI chalta
END_VAR

// ---------------------------------------------------------------- MOTORS

{attribute 'qualified_only'}
VAR_GLOBAL  // GVL_Axis
    // SEW MDA90A, mode CSP. AT %I* ya %Q* yahan nahi lagta: har element ko NC axis se link karo.
    // Control word 6040h, status word 6041h, target 607Ah, position 6064h NC khud sambhalta hai.
    {attribute 'TcNcAxis' := '[1]:=Axis J1;[2]:=Axis J2;[3]:=Axis J3;[4]:=Axis J4'}
    aAxis : ARRAY[1..4] OF AXIS_REF;    // 1 = J1 column, 2 = J2 Arm-2, 3 = J3 tool, 4 = winch (Z)
END_VAR

// Calibration power off ke baad bhi yaad rahe, isliye PERSISTENT.
{attribute 'qualified_only'}
VAR_GLOBAL PERSISTENT  // GVL_Persistent
    stRopeCal : ST_RopeCalibration;     // rope sensor ki calibration
END_VAR

// ---------------------------------------------------------------- SAAF SIGNALS
// Baaki program sirf yahin se padhe. Yahan TRUE ka matlab hamesha wahi hai jo naam kehta hai.

{attribute 'qualified_only'}
VAR_GLOBAL  // GVL_Machine
    bLimitJ1PlusHit   : BOOL;   // TRUE = J1 plus end par hai, plus taraf mat jao
    bLimitJ1MinusHit  : BOOL;   // TRUE = J1 minus end par hai
    bLimitJ2PlusHit   : BOOL;   // TRUE = J2 plus end par hai
    bLimitJ2MinusHit  : BOOL;   // TRUE = J2 minus end par hai
    bLimitJ3Hit       : BOOL;   // TRUE = J3 end par hai
    bLimitZTopHit     : BOOL;   // TRUE = Z sabse upar hai
    bLimitZBottomHit  : BOOL;   // TRUE = Z sabse neeche hai
    bAllDevicesOk     : BOOL;   // TRUE = saare EtherCAT devices OP mein aur data taaza
    bGripperFault     : BOOL;   // TRUE = khula aur band dono saath TRUE: sensor ya taar kharab
    fRopeLoadKg       : LREAL;  // rope par load, kg. Sirf tab use karo jab bRopeLoadValid TRUE ho
    bRopeLoadValid    : BOOL;   // TRUE = fRopeLoadKg par bharosa karo
END_VAR

// ---------------------------------------------------------------- FUNCTIONS

// Device theek hai: data taaza aur State = OP.
FUNCTION F_DeviceOk : BOOL
VAR_INPUT
    stDiag : ST_EcDeviceDiag;
END_VAR
// ---------- Implementation ----------
F_DeviceOk := NOT stDiag.bWcState AND ((stDiag.nState AND 16#000F) = 8);

// EL3072 ki raw value se mA, phir kg. Taar tootna bhi pakadta hai.
FUNCTION_BLOCK FB_RopeTension
VAR_INPUT
    nRaw        : INT;      // GVL_In.nRopeTensionRaw
    wStatus     : WORD;     // GVL_In.wRopeTensionStatus
    bDeviceOk   : BOOL;     // F_DeviceOk(GVL_In.stDiagRope)
    bTeachZero  : BOOL;     // edge: rope par sirf khaali tool, isko 0 kg maano
    bTeachLoad  : BOOL;     // edge: fTeachKg jitna wazan laga hai
    fTeachKg    : LREAL := 10.0;    // teach wala pata wazan, kg
END_VAR
VAR_IN_OUT
    stCal       : ST_RopeCalibration;   // GVL_Persistent.stRopeCal
END_VAR
VAR_OUTPUT
    fMilliAmp   : LREAL;    // sensor ka current
    fLoadKg     : LREAL;    // load, kg
    bWireBreak  : BOOL;     // 3.6 mA se kam: taar toota, fuse F9 gaya ya transmitter band
    bOverRange  : BOOL;     // 21 mA se zyada: load bahut zyada ya short
    bValid      : BOOL;     // TRUE = fLoadKg use kar sakte ho
END_VAR
VAR
    fbZero      : R_TRIG;
    fbLoad      : R_TRIG;
    bSignalOk   : BOOL;
END_VAR
VAR CONSTANT
    cRawAt20mA  : LREAL := 30518.0; // Extended Range (800D:12 = 0). Legacy Range mein 32767.0
    cBreakMa    : LREAL := 3.6;     // NAMUR NE43: isse kam = fault
    cOverMa     : LREAL := 21.0;    // NAMUR NE43: isse zyada = fault
    cMinStepMa  : LREAL := 0.05;    // teach mein kam se kam itna farq, warna calibration galat hogi
END_VAR
// ---------- Implementation ----------
fMilliAmp  := 4.0 + INT_TO_LREAL(nRaw) / cRawAt20mA * 16.0;     // 0 = 4 mA, 30518 = 20 mA
bWireBreak := bDeviceOk AND fMilliAmp < cBreakMa;
bOverRange := bDeviceOk AND fMilliAmp > cOverMa;
bSignalOk  := bDeviceOk AND NOT bWireBreak AND NOT bOverRange
              AND NOT wStatus.6 AND NOT wStatus.14;             // bit 6 = Error, bit 14 = TxPDO State

fbZero(CLK := bTeachZero);
fbLoad(CLK := bTeachLoad);
IF fbZero.Q AND bSignalOk THEN
    stCal.fMilliAmpZero := fMilliAmp;
    stCal.bDone := FALSE;                                       // ab wazan wala teach dobara karo
END_IF
IF fbLoad.Q AND bSignalOk AND fTeachKg > 0.0 AND ABS(fMilliAmp - stCal.fMilliAmpZero) > cMinStepMa THEN
    stCal.fKgPerMilliAmp := fTeachKg / (fMilliAmp - stCal.fMilliAmpZero);
    stCal.bDone := TRUE;
END_IF

fLoadKg := (fMilliAmp - stCal.fMilliAmpZero) * stCal.fKgPerMilliAmp;
bValid  := bSignalOk AND stCal.bDone;

// ---------------------------------------------------------------- PROGRAM
// Task mein SABSE PEHLE chalao. Raw inputs ko saaf signals mein badalta hai.

PROGRAM P_ReadInputs
VAR_INPUT
    bTeachZero  : BOOL;     // HMI ka button: khaali tool = 0 kg
    bTeachLoad  : BOOL;     // HMI ka button: 10 kg ka pata wazan laga hai
END_VAR
VAR
    fbRope      : FB_RopeTension;
    bLimitsOk   : BOOL;     // limit switch wala terminal zinda hai
    i           : INT;
END_VAR
// ---------- Implementation ----------
// 1. Limit switches: ulta karo (NC). Terminal hi mar gaya to sabko "daba hua" maano, yahi surakshit hai.
bLimitsOk := F_DeviceOk(GVL_In.stDiagLimits);
GVL_Machine.bLimitJ1PlusHit  := NOT (bLimitsOk AND GVL_In.bLimitJ1Plus_NC);
GVL_Machine.bLimitJ1MinusHit := NOT (bLimitsOk AND GVL_In.bLimitJ1Minus_NC);
GVL_Machine.bLimitJ2PlusHit  := NOT (bLimitsOk AND GVL_In.bLimitJ2Plus_NC);
GVL_Machine.bLimitJ2MinusHit := NOT (bLimitsOk AND GVL_In.bLimitJ2Minus_NC);
GVL_Machine.bLimitJ3Hit      := NOT (bLimitsOk AND GVL_In.bLimitJ3_NC);
GVL_Machine.bLimitZTopHit    := NOT (bLimitsOk AND GVL_In.bLimitZTop_NC);
GVL_Machine.bLimitZBottomHit := NOT (bLimitsOk AND GVL_In.bLimitZBottom_NC);

// 2. Khula aur band ek saath nahi ho sakte.
GVL_Machine.bGripperFault := GVL_In.bGripperIsOpen AND GVL_In.bGripperIsClosed;

// 3. Saare devices.
GVL_Machine.bAllDevicesOk := bLimitsOk AND F_DeviceOk(GVL_In.stDiagGripper)
    AND F_DeviceOk(GVL_In.stDiagRope) AND F_DeviceOk(GVL_In.stDiagForce);
FOR i := 1 TO 4 DO
    GVL_Machine.bAllDevicesOk := GVL_Machine.bAllDevicesOk
        AND F_DeviceOk(GVL_In.aDiagEncoder[i]) AND F_DeviceOk(GVL_In.aDiagDrive[i]);
END_FOR

// 4. Rope ka load.
fbRope(nRaw       := GVL_In.nRopeTensionRaw,
       wStatus    := GVL_In.wRopeTensionStatus,
       bDeviceOk  := F_DeviceOk(GVL_In.stDiagRope),
       bTeachZero := bTeachZero,
       bTeachLoad := bTeachLoad,
       stCal      := GVL_Persistent.stRopeCal);
GVL_Machine.fRopeLoadKg    := fbRope.fLoadKg;
GVL_Machine.bRopeLoadValid := fbRope.bValid;
