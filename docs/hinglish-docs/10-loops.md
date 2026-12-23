# 10. Loops

**🌐 Language:** [English](../english-docs/10-loops.md) | **Hinglish** · Part 2: Core Language

## FOR

```iecst
// C: for (int i = 0; i <= 9; i++)
FOR i := 0 TO 9 DO              // 9 bhi include hai!
    aData[i] := i * 2;
END_FOR

FOR i := 10 TO 0 BY -2 DO       // 10, 8, 6, 4, 2, 0
    nSum := nSum + i;
END_FOR
```

> **Infinite loop trap:** End value counter type ki maximum value ke barabar nahi honi chahiye. Agar `b : BYTE` hai to `FOR b := 0 TO 255` kabhi khatam nahi hoga, kyunki 255 + 1 wapas 0 ban jata hai. Bada type lo, jaise `INT`.

## WHILE aur REPEAT

```iecst
WHILE nIndex < 100 AND NOT bFound DO
    bFound := aData[nIndex] = nTarget;
    nIndex := nIndex + 1;
END_WHILE

REPEAT
    nTry := nTry + 1;
UNTIL nTry >= 5                 // TRUE hone par RUKTA hai
END_REPEAT
```

C ka `do-while` condition true rehne tak **chalta** hai, ST ka `REPEAT-UNTIL` condition true hone par **rukta** hai. Bilkul ulta.

## EXIT aur CONTINUE

```iecst
FOR i := 0 TO 99 DO
    IF aData[i] < 0 THEN
        CONTINUE;               // is wale ko skip
    END_IF
    IF aData[i] = nTarget THEN
        nFoundAt := i;
        EXIT;                   // C ka break
    END_IF
END_FOR
```

## PLC me loop ka golden rule

**Loop poora ek hi cycle ke andar chalta hai.** Isliye loop kabhi kisi input ya timer ka wait nahi kar sakta:

```iecst
// GALAT: bSensor cycle ke beech me update hi nahi hota, PLC hang
WHILE NOT bSensor DO
    ;
END_WHILE

// SAHI: har cycle check karo
IF bSensor THEN
    eState := E_State.Next;
END_IF
```

Loop sirf data process karne ke liye hai (array, buffer, search), wait karne ke liye nahi.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/10-loops/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 9. IF aur CASE](09-if-and-case.md) | [Saare chapters](README.md) | [11. Arrays →](11-arrays.md)
