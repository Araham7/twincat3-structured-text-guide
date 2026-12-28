# IAD: the complete prototype in 3D

The complete Intelligent Assist Device (IAD) on one page: column, two arms, mast, winch, gripper, control cabinet, compressor and every wire. All of it is drawn by code, there is no CAD file and no logo of a maker.

- **Open it:** `index.html` (needs the files in `../book/model`), or `IAD-Complete-System.html`: one file, works without internet.
- **Run it:** `run.html`. The complete PLC program moves the machine: an operator walks to the handle, pushes it, lifts boxes; Manual, Auto, Home, emergency stop and eight faults.
- **Status:** 28 December 2026. A model for learning, not a drawing to build from.

## What the page can do

- **Three languages:** Hindi, English and Hinglish, chosen with the buttons at the top. The search in the wiring list finds a name in any of them.
- Turn, move and zoom without a limit. Views for every joint, the cabinet, the tool and the air.
- **Move the picture on a computer:** left button turns; Ctrl, Shift or Cmd with the left button, the right or the middle button moves; the wheel zooms to the pointer. With fingers: one turns, two move and zoom. (`run.html`)
- **Click a wire in the running machine** (`run.html`): its way from START to END lights up, also inside the cabinet and while the machine moves. The card shows code, both ends, job, color, cable, length in the model and the PLC variable with its value of this moment. The tab "Wiring" has the list of all.
- **Click a device** (`run.html`): name, order code, job, its wires and its PLC value. The picture then turns, moves and zooms round it, also while the machine moves. A click beside it lets go, the picture stays where it is. The button "Names" shows the names of all devices.
- **Zoom without an end** (`run.html`): down to 1.5 mm in front of a part. What is near is drawn with its full shape (1.5 million triangles in all), what is far with a light one.
- **Open the doors** (`run.html`): one button for the doors of the control cabinet, one for the lid of box X40 with the interface box of the force sensor. They turn on their hinges, the wires to the door follow. A click on a door opens it, a click on a wire opens all of them. Signs, terminals and wire codes can be read.
- **Click a wire:** it shines, all others turn pale, start and end are marked. Every connection has a code (001 to 604) that is also written on the wire: [WIRE-CODES.md](WIRE-CODES.md).
- **Floor:** four floors to choose from, and a yellow safety line.
- **What the colors mean:** what the color of each cable means. A1 (blue) and A2 (yellow) are air hoses, orange is motor power.
- **PLC I/O:** terminal, wire, variable and type of every signal. The full list with linking and settings: [IO-LIST.md](IO-LIST.md).

## How it is connected

```mermaid
flowchart LR
  PC[PC C6040] -->|EtherCAT 501| T[EtherCAT terminals]
  T -->|502| E1[Encoder J1] -->|503| E4[Encoder J4, winch] -->|504| E2[Encoder J2] -->|505| E3[Encoder J3]
  E3 -->|506| X40[SCHUNK IFB-EC in box X40] -->|507| MDP[SEW supply MDP90A] --> AX[SEW axes J1 to J4]
  FTS[Force sensor FTS 070] -->|508| X40
```

```mermaid
flowchart LR
  S1[Emergency stop S1] --> KS[Safety relay PNOZ s4]
  S45[Two enabling switches] --> EL1918[EL1918] --> EL2904[EL2904] -->|204, 205| KS
  KS -->|STO| AX[SEW axes]
  KS -->|243| BW[Temperature switch of the braking resistor] -->|246| K1[Contactor K1]
```

```mermaid
flowchart LR
  C[Compressor] -->|A0| R[Filter regulator, 6 bar] --> V[5/2 valve Y1]
  V -->|port 4, A1 blue| A[Gripper port A: opens]
  V -->|port 2, A2 yellow| B[Gripper port B: closes]
```

## Program: inputs and outputs

- [IO-LIST.md](IO-LIST.md): every signal with wire, name, type and meaning, how to set the EL3072 to 4 to 20 mA, TwinSAFE, encoders, force sensor, SEW axes (in Hinglish).
- [plc/IAD-IO.st](plc/IAD-IO.st): the same as commented TwinCAT code. [plc/TwinCAT](plc/TwinCAT): one file per object, for "Add > Existing Item".

```mermaid
flowchart LR
  HW[Terminals and devices] -->|"AT %I*"| IN[GVL_In] --> R[P_ReadInputs] --> M[GVL_Machine: clear signals] --> P[Your program]
  P --> OUT[GVL_Out] -->|"AT %Q*"| HW
  P --> AX[GVL_Axis] --> NC[NC axes, SEW]
```

## The complete program

- [PROGRAM.md](PROGRAM.md): how the program works, how to put it into TwinCAT, first start, settings, alarms (in Hinglish).
- [plc/IAD-Program.st](plc/IAD-Program.st): pushing the handle by hand (admittance control), Manual, Auto, Home, gripper with load lock, 15 alarms. `run.html` runs these files unchanged.

```mermaid
flowchart LR
  U[You: handle, buttons] --> M[Model of the machine, simulator/iad.h]
  M -->|inputs| P[PLC program, plc/*.st]
  P -->|outputs, set points| M
  M -->|joints, jaws, boxes| V[3D picture, run-scene.js and run-view.js]
```

The operator is a realistic worker made from open MakeHuman data (CC0). Walking, reaching and gripping are calculated, no recorded clips: [operator/README.md](operator/README.md).

## Checked

- I/O list: page, code, document and wiring list agree. The code was compiled and run in the simulator of this guide (12 cases: terminal lost, switch pressed, broken wire, calibration, overload). Not yet tried in TwinCAT or on hardware.
- The page has a tab for the limit switches: each of the seven is pressed by its cam, the lever turns and the input goes from TRUE to FALSE.
- The program was run in the simulator with the model of the machine: every mode, limit and fault, 12 random operators, the page with every button in a browser. Not in TwinCAT and not on hardware.
- 164 connections: every end in its terminal, right voltage at 75 points, no short, every switch operated one after the other.
- Cables: bend radius, distance to metal, no loose end. Nothing hangs in the air.
- Gripper ports, force sensor and encoder connectors compared with the documents of SCHUNK and Baumer. Seen from the end, port A is left and B is right; the pages `gripper` and `gripper-station` show it the same way.

## Not done yet

- Strength of arms, welds, bearings, anchors and concrete.
- Rating of the breakers and size of the wires: to be confirmed by an electrician.
- Risk assessment, TwinSAFE program, test pulses of the EL2904 against the limits of SEW.
- With the arms stretched out, only about 54 mm remain between tool and compressor: move the compressor before building.

## Files

| File | What it is |
|---|---|
| `index.html` | the page |
| `IAD-Complete-System.html` | the same in one file, made by `build.js` |
| `IO-LIST.md` | I/O list with types, linking and settings |
| `run.html`, `iad.wasm` | the running machine; the simulator with the model of the machine (`simulator/build-iad.sh`) |
| `PROGRAM.md` | how the program works and how to use it |
| `plc/` | I/O and program as TwinCAT code; `make-twincat.py` makes one file per object |
| `operator/` | how the operator is made |
| `IAD/operator-data.js` | body, clothes and pictures of the operator |
| `IAD/run-*.js` | scene, viewer, operator, program runner and words of `run.html` |
| `IAD/config.js` | all main sizes |
| `IAD-Run-Complete.html` | `run.html` with program, simulator and 3D model in one file, 16 MB, works without internet, made by `build.js` |
| `iad-run.bin`, `iad-cabinet.bin` | light 3D model for `run.html`; the second one is loaded when the cabinet is opened |
| `iad-fine.bin`, `iad-cabinet-fine.bin` | the full shapes, loaded in the background. All four are made by `run/bake.js` |
| `IAD/devices.js` | names, order codes and jobs of all devices, in three languages |
| `IAD/wire-info.js` | names, colors and groups of the wires, for both pages |
| `IAD/wiring.js` | list of all connections |
| `IAD/cabinet.js` | control cabinet, its wires and the air plate |
| `IAD/cables.js`, `lanes.js`, `cable-lines.js` | cables of the machine and their final lines |
| `IAD/io-list.js` | I/O list shown on the page |
| `IAD/words.js` | all words of the page in the three languages |
| `IAD/wire-view.js`, `floor-types.js` | viewer with clickable wires, floors |
| other files in `IAD/` | one part of the machine each |

After a change of the 3D parts make the light model again: `cd run && npm install meshoptimizer && node bake.js` (without adding `node_modules` to Git). After a change run `update-version.sh` in the main folder, then `node build.js` here. The parts that are not bought yet: [IAD-Parts-To-Buy](../book/model/IAD-Parts-To-Buy/README.md).
