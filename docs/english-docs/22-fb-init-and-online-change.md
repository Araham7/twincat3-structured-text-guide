# 22. FB_init, FB_exit and Online Change

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/22-fb-init-and-online-change.md) · Part 4: Advanced

**On this page:**

- [The constructor: FB_init](#the-constructor-fb_init)
- [The three special methods](#the-three-special-methods)
- [The order of the calls](#the-order-of-the-calls)
- [Example: a buffer from __NEW](#example-a-buffer-from-__new)
- [Download vs Online Change](#download-vs-online-change)
- [What an Online Change really does](#what-an-online-change-really-does)
- [Pointers after an Online Change](#pointers-after-an-online-change)
- [Useful attributes](#useful-attributes)
- [Common mistakes](#common-mistakes)
- [Checklist before an Online Change](#checklist-before-an-online-change)
- [Quiz](#quiz)

---

In C++ every class has a constructor and a destructor. A function block in TwinCAT 3 has the same thing, only the names are different: `FB_init` and `FB_exit`. They matter most when the program changes while the machine is running, the **Online Change**.

## The constructor: FB_init

Right-click the FB, choose **Add > Method** and pick `FB_init` from the dropdown. The first two parameters are fixed; you can add your own after them:

```iecst
FUNCTION_BLOCK FB_Axis              // gets its number from FB_init (method below)
VAR
    _nAxisId : UINT;
    _bReady  : BOOL;
END_VAR
// ---------- Implementation ----------
_bReady := _nAxisId > 0;
```

```iecst
METHOD FB_init : BOOL
VAR_INPUT
    bInitRetains : BOOL;            // TRUE = retain data is being set up
    bInCopyCode  : BOOL;            // TRUE = called because of an Online Change
    nAxisId      : UINT;            // your own parameter
END_VAR
// ---------- Implementation ----------
_nAxisId := nAxisId;
FB_init := TRUE;
```

Each instance gets its own value in the declaration, behind the type:

```iecst
VAR
    fbAxisX : FB_Axis(nAxisId := 1);
    fbAxisY : FB_Axis(nAxisId := 2);
END_VAR
```

The input `nAxisId` lives only while the method runs. That is why it is copied into `_nAxisId`, which belongs to the instance.

> **Careful:** Once an FB has its own FB_init parameters, every instance must pass them. `fbAxisZ : FB_Axis;` is then a compile error. An array of such FBs needs a value for every element: `aAxes : ARRAY[1..2] OF FB_Axis[(nAxisId := 1), (nAxisId := 2)];`

## The three special methods

| Method | When it runs | Typical work |
|---|---|---|
| `FB_init` | When the instance is created: at the start of the PLC, after a Download and during an Online Change | Copy parameters, set up memory, check settings |
| `FB_reinit` | After the instance has been copied during an Online Change | Set pointers and references again |
| `FB_exit` | Before the instance is removed: Download, Reset Origin, stop of TwinCAT, Online Change | Free memory from `__NEW` with `__DELETE`, close handles |

Do not call these yourself; TwinCAT does it automatically. `FB_exit` has one fixed parameter, `bInCopyCode`, just like `FB_init`.

## The order of the calls

For a normal start:

| Step | What happens |
|---|---|
| 1 | Memory is set to the start values from the declaration |
| 2 | `FB_init` runs for every instance (inner FBs first) |
| 3 | The first cycle of the task starts |

During an Online Change in which the layout of the FB has changed:

| Step | What happens |
|---|---|
| 1 | `FB_exit` of the **old** instance, with `bInCopyCode := TRUE` |
| 2 | `FB_init` of the **new** instance, with `bInCopyCode := TRUE` |
| 3 | TwinCAT copies the values of all variables that still exist (same name and type) |
| 4 | `FB_reinit` of the new instance |
| 5 | The next cycle runs with the new code |

The lesson: with `bInCopyCode = TRUE` the old values come back right after your FB_init. Do not do work there that the copy undoes, and do not free memory in `FB_exit` that the new instance still uses.

## Example: a buffer from `__NEW`

A buffer whose size is chosen per instance. The memory comes from the router memory with `__NEW` and must be freed again.

```iecst
FUNCTION_BLOCK FB_Buffer            // memory from FB_init, freed in FB_exit
VAR
    _pData  : POINTER TO LREAL;
    _nSize  : UDINT;
    _nWrite : UDINT;
END_VAR
// ---------- Implementation ----------
// the cyclic code only uses the buffer when it exists
IF _pData = 0 THEN
    RETURN;
END_IF
```

```iecst
METHOD FB_init : BOOL
VAR_INPUT
    bInitRetains : BOOL;
    bInCopyCode  : BOOL;
    nSize        : UDINT;
END_VAR
// ---------- Implementation ----------
IF bInCopyCode THEN
    RETURN;                         // the old pointer is copied over in a moment
END_IF
_nSize := nSize;
_pData := __NEW(LREAL, nSize);      // 0 if there is not enough memory
FB_init := _pData <> 0;
```

```iecst
METHOD FB_exit : BOOL
VAR_INPUT
    bInCopyCode : BOOL;
END_VAR
// ---------- Implementation ----------
IF bInCopyCode THEN
    RETURN;                         // the new instance keeps using this memory
END_IF
IF _pData <> 0 THEN
    __DELETE(_pData);               // also sets _pData to 0
END_IF
FB_exit := TRUE;
```

Without the two `IF bInCopyCode` checks, every Online Change would create a second buffer and free the one that is still in use. That is one of the classic crashes after an Online Change.

> **Careful:** `__NEW` takes memory from the router memory. If it is too small, `__NEW` returns 0. Always check the pointer before you use it.

## Download vs Online Change

| | Download | Online Change |
|---|---|---|
| Does the PLC stop? | Yes | No |
| Variables | Reset to initial values | Keep their values |
| Persistent variables | Keep their values | Keep their values |
| Pointers | Fresh | **May become invalid** |
| When | Big changes, new project | Small changes on a running machine |

> Before an Online Change on a running machine, remember that the new logic takes effect immediately. If motion is active, bring the machine to a safe state first.

## What an Online Change really does

TwinCAT compares the new code with the code on the controller and loads only the changes. Three kinds of change behave differently:

| Change | Effect |
|---|---|
| Only code in an implementation | The cheapest case. Data stays where it is. |
| A new or deleted variable in an FB, a changed type | Every instance of this FB is moved in memory and copied (steps above) |
| A changed `TYPE` (STRUCT, ENUM) | Every variable of this type is copied, everywhere |

- A **renamed** variable counts as deleted plus new. Its value is lost and it gets its start value.
- A variable whose **type** changed (for example `INT` to `DINT`) is converted where possible; otherwise it gets its start value.
- A changed **start value** in a declaration does not change a running variable. It only matters at the next Download.
- After **Login** TwinCAT shows which objects have changed. Read this list: when it is long, a Download in a safe state is the better choice.

## Pointers after an Online Change

A pointer is just an address. When an Online Change moves the variable, the pointer still points to the old place. Reading it gives rubbish; writing through it can destroy other data.

The safest way is not to keep addresses at all, but to take them fresh in every cycle:

```iecst
PROGRAM P_RefEveryCycle
VAR
    aTemps  : ARRAY[1..4] OF REAL := [20.5, 21.0, 22.5, 19.8];
    nSensor : INT := 2;
    refTemp : REFERENCE TO REAL;
    fCopy   : REAL;
END_VAR
// ---------- Implementation ----------
// set the reference again in every cycle: an Online Change cannot leave it at the old place
nSensor := LIMIT(1, nSensor, 4);
refTemp REF= aTemps[nSensor];
IF __ISVALIDREF(refTemp) THEN
    fCopy := refTemp;
END_IF
```

If an address must be kept inside an FB, set it again in `FB_reinit`:

```iecst
METHOD FB_reinit : BOOL
// ---------- Implementation ----------
_pFirst := ADR(_aValues[1]);        // the instance has moved: take the new address
FB_reinit := TRUE;
```

## Useful attributes

| Attribute | Effect |
|---|---|
| `{attribute 'call_after_init'}` on the FB and on a method of the same name | That method runs after `FB_init`, when the start values are set |
| `{attribute 'no_copy'}` on a variable | Not copied during an Online Change; it gets its start value. Useful for pointers and handles. |
| `{attribute 'hide'}` | Hides a variable from the online view and the symbol list |

## Common mistakes

1. **Long work in FB_init.** FB_init runs before the first cycle. No waiting loops, no file access, no ADS calls that wait for an answer. Do such things in the cyclic code with a state machine.
2. **Using other instances in FB_init.** The order of FB_init between instances is not fixed. A global FB may not be ready yet. Only set up your own instance.
3. **Ignoring bInCopyCode.** Memory is created twice or freed while still in use (see the buffer example).
4. **Keeping a pointer for ever.** Set it in every cycle or in `FB_reinit`. `REFERENCE TO` has the same problem.
5. **Online Change of a state machine.** If you delete or renumber an ENUM value, a running state can suddenly hold a value that no longer exists. Add new states at the end and use `ELSE` in the CASE.
6. **Forgetting FB_exit.** Memory from `__NEW` that is never freed stays lost until TwinCAT restarts.

## Checklist before an Online Change

- [ ] The machine is in a safe state and nobody is inside the protected area.
- [ ] I have read the list of changed objects after Login.
- [ ] No pointer or reference is kept from one cycle to the next without `FB_reinit`.
- [ ] No ENUM value used by a running state machine was deleted or renumbered.
- [ ] The project is saved and in version control, so that I can go back.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/22-fb-init-and-online-change/~quiz). You see at once whether an answer is right, and why.

---

[← 21. Object-Oriented Programming](21-object-oriented-programming.md) | [All chapters](README.md) | [23. Memory alignment →](23-memory-alignment.md)
