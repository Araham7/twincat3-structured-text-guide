PROGRAM P_Blink
VAR
    fbTimer : TON;
    bEnable : BOOL;
    bLamp   : BOOL;
END_VAR
fbTimer(IN := bEnable AND NOT fbTimer.Q, PT := T#500MS);
IF NOT bEnable THEN
    bLamp := FALSE;
ELSIF fbTimer.Q THEN
    bLamp := NOT bLamp;
END_IF
