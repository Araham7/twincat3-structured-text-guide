# 22. FB_init, FB_exit aur Online Change

**🌐 Language:** [English](../english-docs/22-fb-init-and-online-change.md) | **Hinglish** · Part 4: Advanced

## Constructor

FB par right click, **Add > Method**, dropdown se `FB_init` choose karo. Pehle do parameters fixed hain, uske baad apne add kar sakte ho:

```iecst
METHOD FB_init : BOOL
VAR_INPUT
    bInitRetains : BOOL;
    bInCopyCode  : BOOL;            // TRUE = Online Change ki wajah se call hua
    nAxisId      : UINT;            // tumhara apna parameter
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

## Teeno special methods

| Method | Kab chalta hai |
|---|---|
| `FB_init` | Instance bante waqt |
| `FB_reinit` | Online Change me instance copy hone ke baad |
| `FB_exit` | Instance hatne se pehle (`__DELETE` yahan karo) |

Inhe khud se call mat karo, TwinCAT automatically karta hai.

## Download vs Online Change

| | Download | Online Change |
|---|---|---|
| PLC rukta hai? | Haan | Nahi |
| Variables | Initial value par reset | Value bani rehti hai |
| Pointers | Fresh | **Invalid ho sakte hain** |
| Kab | Bada change, naya project | Chalti machine par chhota change |

> Chalti machine par Online Change se pehle socho ki naya logic turant lagu hoga. Agar motion chal raha hai to pehle machine ko safe state me lao.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/22-fb-init-and-online-change/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 21. Object-Oriented Programming](21-object-oriented-programming.md) | [Saare chapters](README.md) | [23. Memory alignment →](23-memory-alignment.md)
