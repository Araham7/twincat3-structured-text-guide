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

## Config mode, Run mode, Login aur Start

Controller (XAR) ke do modes hote hain. PLC program sirf **Run mode** me chalta hai.

| Button | Kya karta hai |
|---|---|
| **Activate Configuration** | Project ki configuration controller par likhta hai, phir Run mode me restart ke liye poochta hai |
| **Restart in Run Mode** | Real-time system chalu karta hai. Ab programs chal sakte hain |
| **Restart in Config Mode** | Sab kuch rok deta hai. Ab hardware scan aur change kar sakte ho |
| **Login** | Editor ko PLC se jodta hai, aur zaroorat ho to program load karta hai |
| **Start (F5)** | Program chalu karta hai |
| **Stop (Shift+F5)** | Program rokta hai, variables ki values bani rehti hain |
| **Logout** | Connection band karta hai. Program chalta rehta hai |

```mermaid
flowchart TD
    A["Config mode"] -->|"Activate Configuration"| B["Run mode, logged out"]
    B -->|"Login"| C["Logged in, ruka hua"]
    C -->|"Start"| D["Logged in, chal raha"]
    D -->|"Stop"| C
    D -->|"Logout"| E["Logged out, phir bhi chal raha"]
    E -->|"Login"| D
```

Code badal kar dobara Login karoge to TwinCAT poochta hai:

- **Online change**: sirf badlav load hota hai. Program chalta rehta hai aur variables ki values bani rehti hain.
- **Download**: sab kuch dobara load hota hai. Program ruk jata hai aur variables initial value se shuru hote hain.
- **Login without changes**: controller par purana program hi rehta hai. Tum sirf values dekhte ho, tumhare badlav load nahi hote.

> **Asli machine par dhyan se:** Config mode me restart karne par program ruk jata hai, aur online change chalti hui machine par lagta hai. Pehle pakka karo ki kisi ko chot na lage.

Digital book ke code runner me bhi upar yahi buttons hain. Button ke neeche ki line agla step dikhati hai. Bada **Run** button saare steps ek saath kar deta hai.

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

Book ke icons apne hain, TwinCAT ke icons se alag dikhte hain. **Naam, folders, order aur (PRG), (FB), (FUN) same hain**, isliye inhi se pehchano. Icons ke rang book ki theme ke saath badalte hain:

| Book ka icon | Object |
|---|---|
| Kaagaz par PRG | Program (PRG) |
| Kaagaz par FB | Function block (FB) |
| Kaagaz par FUN | Function (FUN) |
| Kaagaz par ITF | Interface |
| Gol me M | Method |
| Gol me P | Property, Get aur Set ke saath |
| Kaagaz par ST | Structure (STRUCT) |
| Kaagaz par ENUM | Enum |
| Kaagaz par GVL | Global variable list (GVL) |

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
