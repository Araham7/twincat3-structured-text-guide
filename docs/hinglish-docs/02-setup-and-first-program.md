# 2. TwinCAT 3 setup aur pehla program

**🌐 Language:** [English](../english-docs/02-setup-and-first-program.md) | **Hinglish** · Part 1: Foundation

## Zaroori shabd

| Shabd | Matlab |
|---|---|
| **XAE** | Engineering side, jahan code likhte ho (Visual Studio shell) |
| **XAR** | Runtime, jahan code real-time me chalta hai |
| **POU** | Program Organization Unit: PROGRAM, FUNCTION ya FUNCTION_BLOCK |
| **DUT** | Data Unit Type: STRUCT, ENUM, UNION, ALIAS |
| **GVL** | Global Variable List |
| **Task** | Jo POU ko fixed cycle time par call karta hai |

## Project banane ke steps

1. **File > New > Project > TwinCAT XAE Project**
2. Solution Explorer me **PLC** par right click, **Add New Item > Standard PLC Project**
3. **POUs > MAIN** kholo
4. Code likho, phir **Build**
5. **Activate Configuration** karo aur Run mode me restart karo. Trial license maange to generate kar lo.
6. **PLC > Login**, phir **Start (F5)**

## Left side ka project tree (Solution Explorer)

```text
Solution 'Book' (1 project)
└─ Book
   ├─ SYSTEM
   ├─ MOTION
   ├─ PLC
   │  └─ Book_MAIN
   │     └─ Book_MAIN Project
   │        ├─ External Types
   │        ├─ References
   │        ├─ DUTs
   │        ├─ GVLs
   │        ├─ POUs
   │        │  └─ MAIN (PRG)
   │        ├─ VISUs
   │        └─ PlcTask (PlcTask)
   │           └─ MAIN
   ├─ SAFETY
   ├─ C++
   └─ I/O
```

| Folder | Isme kya hota hai |
|---|---|
| **References** | Libraries, jaise Tc2_Standard jisme `TON` aur `CTU` hain |
| **DUTs** | Tumhare apne types: STRUCT aur ENUM |
| **GVLs** | Global variables ki lists |
| **POUs** | Programs (PRG), function blocks (FB) apne methods aur properties ke saath, functions (FUN), interfaces |
| **VISUs** | HMI pages |
| **PlcTask** | Task, aur uske neeche wo programs jinhe wo call karta hai |

[Digital book](https://araham7.github.io/twincat3-structured-text-guide/#hi/02-setup-and-first-program) ke code runner me bhi yahi tree hai. Kisi object par tap karo, wo khul jayega. Right click, long press ya **⋯** button se object add, rename (F2) ya delete karo. Rename karne par wo naam jahan bhi use hua hai, sab jagah badal jata hai. Phone ya tablet par tabs ke paas wala tree button ise kholta hai.

Book ke icons apne hain, TwinCAT ke icons se alag dikhte hain. **Naam, folders, order aur (PRG), (FB), (FUN) same hain**, isliye inhi se pehchano:

| Book ka icon | Object |
|---|---|
| Kaagaz par PRG (neela) | Program (PRG) |
| Kaagaz par FB (purple) | Function block (FB) |
| Kaagaz par FUN (orange) | Function (FUN) |
| Kaagaz par ITF (hara) | Interface |
| M (purple circle) | Method |
| P (grey circle) | Property, Get aur Set ke saath |
| Kaagaz par ST (teal) | Structure (STRUCT) |
| Kaagaz par ENUM (brown) | Enum |
| Kaagaz par GVL (pink) | Global variable list (GVL) |

Asli TwinCAT ke screenshots Beckhoff ke is page par hain: [Your first TwinCAT 3 PLC project](https://infosys.beckhoff.com/content/1033/tc3_system/2525041803.html).

## Editor me do windows hoti hain

```mermaid
flowchart TD
    subgraph POU[Ek POU, jaise MAIN]
        D[Upar: Declaration window<br/>PROGRAM MAIN, VAR, END_VAR]
        I[Neeche: Implementation window<br/>Asli logic]
    end
    D --> I
```

Is guide ke code blocks me dono ek saath likhe hain. **`// ---------- Implementation ----------` line ke upar wala part declaration window me**, neeche wala implementation window me daalo.

## Pehla program

```iecst
PROGRAM MAIN
VAR
    nCounter : UDINT;
END_VAR
// ---------- Implementation ----------
nCounter := nCounter + 1;
```

Login karke dekho: `nCounter` lagatar badhega, kyunki program har cycle me chal raha hai. C me ye line ek hi baar chalti.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/02-setup-and-first-program/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 1. Sabse bada mindset change: Scan Cycle](01-scan-cycle.md) | [Saare chapters](README.md) | [3. C vs ST cheat sheet →](03-c-vs-st-cheat-sheet.md)
