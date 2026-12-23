# 1. Sabse bada mindset change: Scan Cycle

**🌐 Language:** [English](../english-docs/01-scan-cycle.md) | **Hinglish** · Part 1: Foundation

C me `main()` ek baar chalta hai aur tum khud `while(1)` likhte ho. PLC me **runtime tumhare program ko baar-baar call karta hai**, fixed time par (jaise har 10 ms).

```mermaid
flowchart TD
    A[Task start, har 10 ms] --> B[Inputs read karo]
    B --> C[MAIN program upar se neeche tak ek baar chalao]
    C --> D[Outputs write karo]
    D --> E[Agle cycle ka wait]
    E --> A
```

C me socho to TwinCAT andar se kuch aisa karta hai:

```c
while (1) {
    read_inputs();
    MAIN();              // sirf ye part tum likhte ho
    write_outputs();
    wait_for_next_tick();
}
```

## Iske 4 seedhe matlab

1. **`while(1)` kabhi mat likho.** Cycle khatam hi nahi hoga aur PLC atak jayega.
2. **`delay()` ya `sleep()` nahi hota.** Time ke liye timer (`TON`) use karte hain, jise har cycle call karke poochte hain "time ho gaya kya?"
3. **PROGRAM ke variables apni value yaad rakhte hain** agle cycle tak. C ke `static` variables jaise.
4. **Input cycle ke beech me nahi badalta.** Cycle ke start me jo value padhi gayi, poore cycle me wahi rehti hai.

## Example: LED blink

Arduino/C style (PLC me **galat**):

```c
while (1) {
    led = !led;
    delay(500);
}
```

ST style (**sahi**):

```iecst
PROGRAM MAIN
VAR
    fbTimer : TON;
    bLed    : BOOL;
END_VAR
// ---------- Implementation ----------
fbTimer(IN := NOT fbTimer.Q, PT := T#500MS);

IF fbTimer.Q THEN
    bLed := NOT bLed;
END_IF
```

Yahan koi cheez ruk nahi rahi. Har 10 ms me program aata hai, timer check karta hai aur nikal jata hai. Agar ye concept samajh aa gaya, to aadha PLC programming aa gaya.

> **Yaad rakho:** C me tum sochte ho "ye karo, phir ye karo". PLC me sochte ho "**abhi is waqt** kya hona chahiye?"

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/01-scan-cycle/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[Saare chapters](README.md) | [2. TwinCAT 3 setup aur pehla program →](02-setup-and-first-program.md)
