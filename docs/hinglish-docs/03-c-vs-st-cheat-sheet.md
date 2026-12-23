# 3. C vs ST cheat sheet

**🌐 Language:** [English](../english-docs/03-c-vs-st-cheat-sheet.md) | **Hinglish** · Part 1: Foundation

| Kaam | C | Structured Text |
|---|---|---|
| Assignment | `a = 5;` | `a := 5;` |
| Equal check | `a == b` | `a = b` |
| Not equal | `a != b` | `a <> b` |
| Logical AND / OR / NOT | `&&` `\|\|` `!` | `AND` `OR` `NOT` |
| Short-circuit AND / OR | `&&` `\|\|` | `AND_THEN` `OR_ELSE` |
| Bitwise AND / OR / XOR | `&` `\|` `^` | `AND` `OR` `XOR` |
| Bitwise NOT | `~a` | `NOT a` |
| Shift | `a << 2`, `a >> 2` | `SHL(a, 2)`, `SHR(a, 2)` |
| Modulo | `a % b` | `a MOD b` |
| Increment | `a++;` | `a := a + 1;` |
| Compound | `a += 5;` | `a := a + 5;` |
| Ternary | `c ? x : y` | `SEL(c, y, x)` (order ulta hai!) |
| Power | `pow(a, b)` | `EXPT(a, b)` |
| Block | `{ }` | `IF ... END_IF` etc. |
| Single line comment | `// text` | `// text` |
| Block comment | `/* text */` | `(* text *)` |
| Hex | `0xFF` | `16#FF` |
| Binary | `0b1010` | `2#1010` |
| String | `"hello"` | `'hello'` |
| Array | `int a[10];` | `a : ARRAY[0..9] OF INT;` |
| Struct access | `s.x` | `s.x` |
| Pointer declare | `int *p;` | `p : POINTER TO INT;` |
| Address | `&x` | `ADR(x)` |
| Dereference | `*p` | `p^` |
| Pointer se member | `p->x` | `p^.x` |
| sizeof | `sizeof(x)` | `SIZEOF(x)` |
| NULL | `NULL` | `0` |
| switch | `switch / case / break` | `CASE / END_CASE` (break nahi) |
| do-while | `do {} while(c);` | `REPEAT ... UNTIL NOT c END_REPEAT` |
| break / continue | `break;` `continue;` | `EXIT;` `CONTINUE;` |
| return | `return x;` | `FunctionName := x; RETURN;` |
| typedef | `typedef int T;` | `TYPE T : INT; END_TYPE` |
| const | `const int N = 5;` | `VAR CONSTANT` me declare |

## Teen baatein turant yaad kar lo

- **ST case-insensitive hai.** `Motor`, `motor` aur `MOTOR` ek hi variable hain.
- **Har statement ke end me `;`** lagta hai.
- **`:=` assign, `=` compare.** `a = 5;` likhoge to assignment nahi hoga.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/03-c-vs-st-cheat-sheet/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 2. TwinCAT 3 setup aur pehla program](02-setup-and-first-program.md) | [Saare chapters](README.md) | [4. Comments →](04-comments.md)
