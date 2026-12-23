# 30. Top 15 galtiyan jo C programmers karte hain

**🌐 Language:** [English](../english-docs/30-common-mistakes.md) | **Hinglish** · Part 5: Professional Banna

| # | Galti | Sahi |
|---|---|---|
| 1 | `while(1)` ya wait loop | State machine |
| 2 | `a = 5;` se assign | `a := 5;` |
| 3 | `INT` ko 32-bit samajhna | `DINT` |
| 4 | `AND` ko `&&` samajhna | `AND_THEN` |
| 5 | FB ko `IF` ke andar call karna | Har cycle call, input se control |
| 6 | Button par edge detection nahi | `R_TRIG` |
| 7 | `REAL_TO_INT` se truncate expect karna | `TRUNC` |
| 8 | `SEL` me TRUE value pehle dena | `SEL(cond, falseVal, trueVal)` |
| 9 | `p + 1` se agla element | `p + SIZEOF(type)` ya `p[1]` |
| 10 | Method ke andar `TON` declare karna | FB ke `VAR` me |
| 11 | Ek output do jagah likhna | Ek hi jagah |
| 12 | `REPEAT UNTIL` ko do-while samajhna | Condition ulti hai |
| 13 | `FOR i := 0 TO 10` ko 10 baar samajhna | 11 baar chalta hai |
| 14 | `Execute` ko FALSE na karna | Done ke baad reset |
| 15 | Pointer ko startup par ek hi baar assign karna | Har cycle assign |

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/30-common-mistakes/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 29. Naming aur coding style](29-naming-and-coding-style.md) | [Saare chapters](README.md) | [31. 100 practice exercises, solutions ke saath →](31-practice-exercises.md)
