# 37. PLC Visualization (HMI)

**🌐 Language:** [English](../english-docs/37-plc-visualization.md) | **Hinglish** · Part 5: Professional Banna

**Is chapter me:**

- [TwinCAT 3 me visualization banana](#twincat-3-me-visualization-banana)
- [ToolBox ke elements](#toolbox-ke-elements)
- [Sabse zaroori properties](#sabse-zaroori-properties)
- [Achhi aadatein](#achhi-aadatein)
- [Exercise: motor ka page](#exercise-motor-ka-page)
- [Page ko TwinCAT me le jao](#page-ko-twincat-me-le-jao)
- [Quiz](#quiz)

---

HMI (human machine interface) wo screen hai jisse operator machine chalata hai. TwinCAT 3 me ise banane ke do tareeke hain:

| | PLC HMI (ye chapter) | TwinCAT HMI (TE2000) |
|---|---|---|
| Kahan banate hain | PLC project ke andar, ek object ki tarah | alag HMI project me |
| Kis par bana hai | PLC project ki visualization | HTML5 aur JavaScript |
| Kiske liye achha | chhoti machines, service page, apna code test karna | modern pages, kai devices ke liye |

PLC HMI ki practice yahin kar sakte ho. [Digital book](https://araham7.github.io/twincat3-structured-text-guide/#hi/37-plc-visualization) ka editor TwinCAT ke editor jaisa hi chalta hai, naam bhi wahi hain.

## TwinCAT 3 me visualization banana

1. PLC project ke `VISUs` folder par right-click karo, phir **Add > Visualization...**
2. Pehli visualization ke saath TwinCAT khud **Visualization Manager** aur zaroori libraries jod deta hai.
3. Visualization editor khulta hai. Elements **ToolBox** me hain, chune hue element ki settings **Properties** me.
4. Element ko page par kheencho aur variable se jodo, jaise `MAIN.bStart`.
5. **Activate Configuration**, **Login**, **Start**. Ab editor wala page hi chalne lagta hai: ise **integrated visualization** kehte hain.

| Tareeka | Kahan chalta hai | Visualization Manager ke neeche kya jodna hai |
|---|---|---|
| Integrated visualization | development environment me | kuch nahi |
| PLC HMI | control computer ya kisi aur computer par | **TargetVisualization** (TF1800) |
| PLC HMI Web | web browser me | **WebVisualization** (TF1810) |

Digital book me bhi waisa hi hai: **+ Object jodo > Visualization (HMI)**, page banao, **Run** dabao. Dobara badalne ke liye **Roko** dabao.

> **Note:** book ka editor simple rakha gaya hai. Ek program ka ek page aur aam elements. Dialog, ek page se doosre par jaana, user management, alarm table aur recipe sirf TwinCAT me hain. Yahan bana page TwinCAT me copy nahi hota.

## ToolBox ke elements

| Element | Kaam | Main setting |
|---|---|---|
| Rectangle, Rounded rectangle, Ellipse | area, status, text | Texts, Color variables |
| Line | pipe aur connection | Color variables |
| Label | fixed text | Texts |
| Text field | value dikhana aur daalna | Text variable, Write a variable |
| Button | start, stop, reset | Input configuration |
| Checkbox | option ON/OFF | Variable (BOOL) |
| Slider | number set karna | Variable, Scale start, Scale end |
| Lamp | BOOL dikhana | Variable (BOOL), Image = rang |
| Dip, Power, Rocker switch | BOOL badalna, wahi rehta hai | Variable (BOOL) |
| Push switch, Push switch LED | button ya switch | Variable (BOOL) |
| Bar display, Meter | number dikhana | Value, Scale start, Scale end |
| Trend | value ka graph | Variable |

## Sabse zaroori properties

**Position:** X, Y, Width aur Height pixels me. X = 0, Y = 0 upar left corner hai.

**Texts > Text:** likha hua text. Isme value ke liye placeholder ho sakta hai.

**Text variables > Text variable:** iski value placeholder ki jagah aati hai.

| Placeholder | Matlab | Example |
|---|---|---|
| `%s` | koi bhi value text me | `TRUE`, `12.5` |
| `%d` | poora number | `42` |
| `%.1f` | 1 decimal wala number | `12.5` |
| `%05d` | aage zero wala number | `00042` |
| `%x` | hexadecimal | `ff` |

Yaani text `Speed: %.0f rpm` aur text variable `MAIN.fSpeed` ho to `Speed: 1450 rpm` dikhega.

**Colors aur Color variables > Color change:** ye BOOL TRUE ho to element **alarm color** me dikhta hai, warna normal color me. Fault dikhane ke liye achha hai.

**Absolute movement:** program chalte waqt element ko hilata aur ghumata hai.

| Property | Kya karta hai |
|---|---|
| Movement: X | element ko itne pixel right le jata hai |
| Movement: Y | neeche le jata hai. Negative value se upar |
| Interior rotation | element ko uske **Center** ke around ghumata hai, degrees me |

Lift, gate, barrier ya fan page par aise hi chalte hain. Examples [chapter 38](38-hmi-projects.md) me hain.

**State variables:** `Invisibility` ka BOOL TRUE ho to element chhup jata hai. `Input disabled` use gray kar deta hai aur wo chalta nahi.

**Input configuration:** operator element use kare to kya ho.

| Setting | Kya karta hai | Kahan use karein |
|---|---|---|
| Keys: Variable | dabane tak TRUE, chhodne par FALSE | Start, Stop, Reset, jogging |
| Keys: FALSE when pressed | iska ulta | normally closed stop button |
| Toggle a variable | har click par TRUE/FALSE badle | light, automatic mode |
| Write a variable | number pad kholta hai | setpoint. Min aur Max zaroor rakho |

> **Dhyan do:** screen ka stop button sirf normal rokne ke liye hai. Emergency stop hamesha asli, wire wala button hona chahiye jo safety system me ho. Screen hang ho sakti hai, connection toot sakta hai.

## Achhi aadatein

- HMI ke variables alag rakho. `GVL_Hmi` jaisi global list me sab ek jagah rehte hain.
- HMI se output kabhi seedha mat likho. HMI sirf request likhe (`bStart`), faisla program kare.
- Start aur Stop ke liye **Keys** use karo, Toggle nahi. Toggle me bhool se Start TRUE reh jata hai.
- Operator ki har value program me bhi check karo, `LIMIT` se.
- Rang ka matlab hona chahiye: gray = band, green = chal raha hai, red = fault. Sab kuch rangeen hoga to fault kisi ko nahi dikhega.

## Exercise: motor ka page

![Motor ka HMI page](../book/machines/hmi.svg)

Neeche ke taiyaar program ke liye ye page banao: Start aur Stop button, setpoint ke liye slider aur number field, "running" ka lamp, speed ka meter, aur running time. 1200 rpm se upar hi warning dikhe.

**Is order me karo:**

1. Do **Button**. Dono me `Keys: Variable` me `bStart` ya `bStop` daalo.
2. Ek **Lamp**, variable `bRunning`. Run dabao aur test karo.
3. **Slider** 0 se 1500 tak, `fSetpoint` ke saath, aur **Meter** `fSpeed` ke saath.
4. **Rectangle**, text `%.1f s`, text variable `fRunTime`.
5. Warning ke liye **Rectangle**: `Invisibility` = `NOT P_MotorHmi.bFast`.

<details>
<summary>Solution</summary>

```iecst
PROGRAM P_MotorHmi
VAR
    // From the HMI
    bStart    : BOOL;               // button
    bStop     : BOOL;               // button
    fSetpoint : LREAL := 750.0;     // slider, 0 to 1500 rpm
    // To the HMI
    bRunning  : BOOL;               // lamp
    fSpeed    : LREAL;              // meter, rpm
    fRunTime  : LREAL;              // text, seconds
    bFast     : BOOL;               // warning
    // Own variables
    fTarget   : LREAL;
END_VAR
// ---------- Implementation ----------
IF bStop THEN
    bRunning := FALSE;
ELSIF bStart THEN
    bRunning := TRUE;
END_IF

// Simulated motor: changes by at most 5 rpm per 10 ms cycle
fTarget := SEL(bRunning, 0.0, fSetpoint);
fSpeed  := fSpeed + LIMIT(-5.0, fTarget - fSpeed, 5.0);

IF fSpeed > 1.0 THEN
    fRunTime := fRunTime + 0.01;
END_IF
bFast := fSpeed >= 1200.0;
```

Digital book me **Run** is program ko bane-banaye page ke saath kholta hai. Roko dabao aur elements par click karke dekho ki wo kaise jude hain.

</details>

## Page ko TwinCAT me le jao

Page dobara banane ki zaroorat nahi. Digital book ke code runner me **TwinCAT me** button ek ZIP file deta hai, jisme tumhara program aur page dono hain.

1. TwinCAT 3 wale PC par ZIP file unpack karo aur koi bhi TwinCAT project kholo.
2. Solution Explorer me **PLC** par right-click karo, **Add Existing Item** chuno, aur `PLC` folder ki `.plcproj` file do.
3. **Copy project to solution directory** chuno aur build karo.

Page `VISUs` folder me milega. Yahi project TwinCAT 3 ke chaaron HMI me chalta hai:

| HMI | Page kahan chalega | Kya karna hai |
|---|---|---|
| Integrated visualization | engineering environment me, free | kuch nahi |
| TF1800, PLC HMI | panel par full screen | **Visualization Manager** par right-click, **TargetVisualization** add karo |
| TF1810, PLC HMI Web | browser me | **Visualization Manager** par right-click, **WebVisualization** add karo |
| TE2000 / TF2000, TwinCAT HMI | browser me, HTML5 ke saath | `TE2000_HMI` folder ki dono files apne HMI project me add karo, **Map Automap Symbols** chalao, page ko `Desktop.view` par kheencho |

Kaam ki baatein:

- Ghoomne wale parts **Interior rotation** property se ghoomte hain. Bar ka rangeen area **Color areas** me aata hai.
- Trend patle rectangles ki line hai, aur rangeen area wala meter simple elements se bana hai. Unhe `P_Hmi` program hilata hai, jo tumhare program ke baad chalta hai.
- TwinCAT HMI me har element alag control hai. Designer me use khiskao, chhota-bada karo, text ya rang badlo. Script ke upar `ELEMENTS` list me likha hai ki kaun sa control kis variable se juda hai.

> **Abhi try nahi hua:** files TwinCAT 3.1 Build 4024 ke format me hain aur asli projects ki files se milayi gayi hain, par asli TwinCAT me abhi kholi nahi gayi hain.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/37-plc-visualization/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 36. Nakli machines: apne code se chalao](36-simulated-machines.md) | [Saare chapters](README.md) | [38. 30 ready HMI projects →](38-hmi-projects.md)
