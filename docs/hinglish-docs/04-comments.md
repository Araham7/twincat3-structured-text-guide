# 4. Comments

**🌐 Language:** [English](../english-docs/04-comments.md) | **Hinglish** · Part 1: Foundation

Compiler comments ko ignore karta hai. TwinCAT 3 me single-line aur multi-line dono comments hote hain.

| Type | C | Structured Text |
|---|---|---|
| Single line | `// text` | `// text` |
| Multi-line | `/* text */` | `(* text *)` |

```iecst
PROGRAM P_Comments
VAR
    nCount : INT;       // single-line comment
    nMax   : INT := 10; (* ye style ek line me bhi chalta hai *)
END_VAR
// ---------- Implementation ----------
// Single-line comment: line ke end par khatam
nCount := nCount + 1;

(* Multi-line comment:
   jitni chaho utni lines likh sakte ho *)
IF nCount > nMax THEN
    nCount := 0;
END_IF
```

## Keyboard shortcuts

| Kaam | Shortcut |
|---|---|
| Selection ko comment karna | `Ctrl+K`, phir `Ctrl+C` |
| Selection se comment hatana | `Ctrl+K`, phir `Ctrl+U` |

1. Jo line ya lines comment karni hain unhe select karo.
2. `Ctrl` dabaye rakho, pehle `K` dabao, phir `C`.

Ek line ho ya kai, shortcut same hai. Menu me ye command **Edit > Advanced** ke andar milti hai.

## Nested comments

C me `/* */` ke andar doosra `/* */` nahi aa sakta. TwinCAT me `(* *)` ke andar `(* *)` aa sakta hai:

```iecst
(* bahar wala comment
   (* andar wala comment *)
   ye abhi bhi bahar wale comment ka hissa hai *)
nCount := 0;
```

## Kaunsa use karein?

- **Zyadatar `//` use karo**, kai lines ke liye bhi. Closing `*)` galti se delete ho gaya to neeche ka code bhi comment ban sakta hai.
- `(* *)` lambe description ke liye, ya line ke sirf ek hisse ko comment karne ke liye use karo.
- Comment me **kyun** likho, **kya** to code khud bata raha hai.
- Purana code hamesha ke liye comment karke mat chhodo. History Git me rakho.

> **Note:** `///` documentation comments ke liye hota hai, jaise library document karte waqt.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/04-comments/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 3. C vs ST cheat sheet](03-c-vs-st-cheat-sheet.md) | [Saare chapters](README.md) | [5. Variables →](05-variables.md)
