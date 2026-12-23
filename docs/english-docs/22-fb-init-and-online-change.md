# 22. FB_init, FB_exit and Online Change

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/22-fb-init-and-online-change.md) · Part 4: Advanced

## Constructor

Right-click the FB, choose **Add > Method** and pick `FB_init` from the dropdown. The first two parameters are fixed; you can add your own after them:

```iecst
METHOD FB_init : BOOL
VAR_INPUT
    bInitRetains : BOOL;
    bInCopyCode  : BOOL;            // TRUE = called because of an Online Change
    nAxisId      : UINT;            // your own parameter
END_VAR
// ---------- Implementation ----------
_nAxisId := nAxisId;
```

```iecst
VAR
    fbAxisX : FB_Axis(nAxisId := 1);
    fbAxisY : FB_Axis(nAxisId := 2);
END_VAR
```

## The three special methods

| Method | When it runs |
|---|---|
| `FB_init` | When the instance is created |
| `FB_reinit` | After the instance has been copied during an Online Change |
| `FB_exit` | Before the instance is removed (do your `__DELETE` here) |

Do not call these yourself; TwinCAT does it automatically.

## Download vs Online Change

| | Download | Online Change |
|---|---|---|
| Does the PLC stop? | Yes | No |
| Variables | Reset to initial values | Keep their values |
| Pointers | Fresh | **May become invalid** |
| When | Big changes, new project | Small changes on a running machine |

> Before an Online Change on a running machine, remember that the new logic takes effect immediately. If motion is active, bring the machine to a safe state first.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/22-fb-init-and-online-change/~quiz). You see at once whether an answer is right, and why.

---

[← 21. Object-Oriented Programming](21-object-oriented-programming.md) | [All chapters](README.md) | [23. Memory alignment →](23-memory-alignment.md)
