# 30. Top 15 mistakes C programmers make

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/30-common-mistakes.md) · Part 5: Becoming a Professional

| # | Mistake | Correct |
|---|---|---|
| 1 | `while(1)` or a wait loop | State machine |
| 2 | Assigning with `a = 5;` | `a := 5;` |
| 3 | Assuming `INT` is 32-bit | `DINT` |
| 4 | Assuming `AND` works like `&&` | `AND_THEN` |
| 5 | Calling an FB inside an `IF` | Call it every cycle, control it through its inputs |
| 6 | No edge detection on a button | `R_TRIG` |
| 7 | Expecting `REAL_TO_INT` to truncate | `TRUNC` |
| 8 | Putting the TRUE value first in `SEL` | `SEL(cond, falseVal, trueVal)` |
| 9 | Using `p + 1` for the next element | `p + SIZEOF(type)` or `p[1]` |
| 10 | Declaring a `TON` inside a method | Put it in the FB's `VAR` |
| 11 | Writing one output in two places | Only one place |
| 12 | Treating `REPEAT UNTIL` like do-while | The condition is reversed |
| 13 | Thinking `FOR i := 0 TO 10` runs 10 times | It runs 11 times |
| 14 | Not setting `Execute` back to FALSE | Reset it after Done |
| 15 | Assigning a pointer only once at startup | Assign it every cycle |

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/30-common-mistakes/~quiz). You see at once whether an answer is right, and why.

---

[← 29. Naming and coding style](29-naming-and-coding-style.md) | [All chapters](README.md) | [31. 100 practice exercises with solutions →](31-practice-exercises.md)
