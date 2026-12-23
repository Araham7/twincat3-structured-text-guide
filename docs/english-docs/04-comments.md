# 4. Comments

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/04-comments.md) · Part 1: Foundation

Comments are ignored by the compiler. TwinCAT 3 supports both single-line and multi-line comments.

| Type | C | Structured Text |
|---|---|---|
| Single line | `// text` | `// text` |
| Multi-line | `/* text */` | `(* text *)` |

```iecst
PROGRAM P_Comments
VAR
    nCount : INT;       // single-line comment
    nMax   : INT := 10; (* this style also works on one line *)
END_VAR
// ---------- Implementation ----------
// Single-line comment: ends at the end of the line
nCount := nCount + 1;

(* Multi-line comment:
   it can span as many lines as you like *)
IF nCount > nMax THEN
    nCount := 0;
END_IF
```

## Keyboard shortcuts

| Action | Shortcut |
|---|---|
| Comment out the selection | `Ctrl+K`, then `Ctrl+C` |
| Uncomment the selection | `Ctrl+K`, then `Ctrl+U` |

1. Select the line or lines you want to comment out.
2. Hold `Ctrl`, press `K`, then press `C`.

The same shortcut works for one line or many. You can also find the command in the menu under **Edit > Advanced**.

## Nested comments

In C, a `/* */` comment cannot contain another one. In TwinCAT, `(* *)` comments can be nested:

```iecst
(* outer comment
   (* inner comment *)
   still part of the outer comment *)
nCount := 0;
```

## Which one should you use?

- **Prefer `//`**, even for several lines. If the closing `*)` is deleted by mistake, the code after it can become part of the comment.
- Use `(* *)` for a long description, or to comment out part of a line.
- Explain **why** the code does something. The code already says **what** it does.
- Do not leave old code commented out forever. Keep the history in Git instead.

> **Note:** `///` is used for documentation comments, for example when you document a library.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/04-comments/~quiz). You see at once whether an answer is right, and why.

---

[← 3. C vs ST cheat sheet](03-c-vs-st-cheat-sheet.md) | [All chapters](README.md) | [5. Variables →](05-variables.md)
