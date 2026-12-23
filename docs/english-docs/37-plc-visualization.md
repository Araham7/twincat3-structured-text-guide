# 37. PLC visualization (HMI)

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/37-plc-visualization.md) · Part 5: Becoming a Professional

**On this page:**

- [Create a visualization in TwinCAT 3](#create-a-visualization-in-twincat-3)
- [Elements in the ToolBox](#elements-in-the-toolbox)
- [The most important properties](#the-most-important-properties)
- [Good habits](#good-habits)
- [Exercise: a page for a motor](#exercise-a-page-for-a-motor)
- [Take the page into TwinCAT](#take-the-page-into-twincat)
- [Quiz](#quiz)

---

An HMI (human machine interface) is the screen with which an operator runs a machine. TwinCAT 3 has two ways to build one:

| | PLC HMI (this chapter) | TwinCAT HMI (TE2000) |
|---|---|---|
| Where you draw it | inside the PLC project, as an object | in its own HMI project |
| Based on | the visualization of the PLC project | HTML5 and JavaScript |
| Good for | small machines, service pages, testing your code | modern pages for many devices |

You can practise the PLC HMI right here. The editor in the [digital book](https://araham7.github.io/twincat3-structured-text-guide/#en/37-plc-visualization) works like the one in TwinCAT and uses the same names.

## Create a visualization in TwinCAT 3

1. Right-click the `VISUs` folder of your PLC project, then **Add > Visualization...**
2. With the first visualization, TwinCAT also adds the **Visualization Manager** and the libraries it needs.
3. The visualization editor opens. The elements are in the **ToolBox**, the settings of the selected element in **Properties**.
4. Drag an element onto the page and connect it with a variable, for example `MAIN.bStart`.
5. **Activate Configuration**, **Login**, **Start**. The page in the editor now works: this is the **integrated visualization**.

| Variant | Where it runs | What you add under the Visualization Manager |
|---|---|---|
| Integrated visualization | in the development environment | nothing |
| PLC HMI | on the control computer or another computer | **TargetVisualization** (TF1800) |
| PLC HMI Web | in a web browser | **WebVisualization** (TF1810) |

In the digital book it works the same way: **+ Add object > Visualization (HMI)**, build the page, press **Run**. Press **Pause** to edit it again.

> **Note:** the editor in the book is simplified. It has one page per program and the common elements. Dialogs, changing between pages, user management, alarm tables and recipes exist only in TwinCAT. A page built here cannot be copied into TwinCAT.

## Elements in the ToolBox

| Element | Use | Main setting |
|---|---|---|
| Rectangle, Rounded rectangle, Ellipse | areas, status fields, texts | Texts, Color variables |
| Line | pipes and connections | Color variables |
| Label | fixed text | Texts |
| Text field | show and enter a value | Text variable, Write a variable |
| Button | start, stop, reset | Input configuration |
| Checkbox | switch an option | Variable (BOOL) |
| Slider | set a number | Variable, Scale start, Scale end |
| Lamp | show a BOOL | Variable (BOOL), Image = color |
| Dip, Power, Rocker switch | switch a BOOL, it stays | Variable (BOOL) |
| Push switch, Push switch LED | key or switch | Variable (BOOL) |
| Bar display, Meter | show a number | Value, Scale start, Scale end |
| Trend | show a value over time | Variable |

## The most important properties

**Position:** X, Y, Width and Height in pixels. X = 0, Y = 0 is the top left corner.

**Texts > Text:** the label. It can contain a placeholder for a value.

**Text variables > Text variable:** its value replaces the placeholder.

| Placeholder | Meaning | Example |
|---|---|---|
| `%s` | any value as text | `TRUE`, `12.5` |
| `%d` | whole number | `42` |
| `%.1f` | number with 1 decimal | `12.5` |
| `%05d` | whole number with leading zeros | `00042` |
| `%x` | hexadecimal | `ff` |

So the text `Speed: %.0f rpm` with the text variable `MAIN.fSpeed` shows `Speed: 1450 rpm`.

**Colors and Color variables > Color change:** while this BOOL is TRUE, the element has its **alarm color**, otherwise its normal color. Good for faults.

**Absolute movement:** moves and turns an element while the program runs.

| Property | What it does |
|---|---|
| Movement: X | moves the element by this many pixels to the right |
| Movement: Y | moves it down. Negative values move it up |
| Interior rotation | turns the element around its **Center**, in degrees |

This is how a lift, a gate, a barrier or a fan moves on the page. You find examples in [chapter 38](38-hmi-projects.md).

**State variables:** `Invisibility` hides the element while the BOOL is TRUE. `Input disabled` makes it gray, and it cannot be used.

**Input configuration:** what happens when the operator uses the element.

| Setting | What it does | Use it for |
|---|---|---|
| Keys: Variable | TRUE while pressed, FALSE after release | Start, Stop, Reset, jogging |
| Keys: FALSE when pressed | the other way round | a stop button with normally closed logic |
| Toggle a variable | changes TRUE and FALSE with every click | light, automatic mode |
| Write a variable | opens a number pad | setpoints. Always set Min and Max |

> **Careful:** a stop button on a screen is only for normal stopping. An emergency stop must be a real, wired button in the safety system. A screen can freeze, and the connection can be lost.

## Good habits

- Give the HMI its own variables. A global list such as `GVL_Hmi` keeps them together.
- Never let the HMI write an output directly. It writes a request (`bStart`), and the program decides.
- For Start and Stop use **Keys**, not Toggle. With Toggle, a forgotten click leaves Start at TRUE.
- Check every value from the operator in the program too, with `LIMIT`.
- Use color only for a meaning: gray = off, green = running, red = fault. If everything is colorful, nobody sees the fault.

## Exercise: a page for a motor

![HMI page for a motor](../book/machines/hmi.svg)

Build this page for the finished program below: a Start and a Stop button, a slider with a number field for the setpoint, a lamp for "running", a meter for the speed, and a field with the running time. A warning must appear only above 1200 rpm.

**Try it in this order:**

1. Two **Buttons**. For each one set `Keys: Variable` to `bStart` or `bStop`.
2. A **Lamp** with the variable `bRunning`. Press Run and test it.
3. A **Slider** from 0 to 1500 with `fSetpoint`, and a **Meter** with `fSpeed`.
4. A **Rectangle** with the text `%.1f s` and the text variable `fRunTime`.
5. A **Rectangle** as a warning: `Invisibility` = `NOT P_MotorHmi.bFast`.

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

In the digital book, **Run** opens this program together with the finished page. Press Pause and click the elements to see how they are connected.

</details>

## Take the page into TwinCAT

You do not have to draw the page again. In the code runner of the digital book, **To TwinCAT** gives you a ZIP file with your program and your page.

1. Unpack the ZIP file on the PC with TwinCAT 3 and open any TwinCAT project.
2. Right-click **PLC** in the Solution Explorer, choose **Add Existing Item** and pick the `.plcproj` file in the folder `PLC`.
3. Choose **Copy project to solution directory** and build.

The page is in the folder `VISUs`. The same project works for all four HMIs of TwinCAT 3:

| HMI | Where the page runs | What to do |
|---|---|---|
| Integrated visualization | in the engineering environment, free | nothing |
| TF1800, PLC HMI | full screen on the panel | right-click **Visualization Manager**, add a **TargetVisualization** |
| TF1810, PLC HMI Web | in a browser | right-click **Visualization Manager**, add a **WebVisualization** |
| TE2000 / TF2000, TwinCAT HMI | in a browser, with HTML5 | add both files of the folder `TE2000_HMI` to your HMI project, run **Map Automap Symbols**, drag the page onto `Desktop.view` |

Good to know:

- Turning parts use the property **Interior rotation**, bars bring their coloured area as **Color areas**.
- A trend is a line of narrow rectangles, and a meter with a coloured area is built from simple elements. The program `P_Hmi` moves them; it is called after your program.
- In TwinCAT HMI every element is a control of its own. Move it, resize it, change its text or color in the designer. The list `ELEMENTS` at the top of the script says which control uses which variable.

> **Not tried yet:** the files follow the format of TwinCAT 3.1 Build 4024 and were compared with files from real projects, but they have not been opened in a real TwinCAT yet.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/37-plc-visualization/~quiz). You see at once whether an answer is right, and why.

---

[← 36. Simulated machines: run them with your code](36-simulated-machines.md) | [All chapters](README.md) | [38. 30 ready HMI projects →](38-hmi-projects.md)
