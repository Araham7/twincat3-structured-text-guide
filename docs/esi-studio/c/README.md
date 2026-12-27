# ESI parser, C version

Plain C99, no library. `esi.c` + `esi.h` is the parser.

```
make                      # builds ./esi (command line)
./esi file.xml file.zip   # list devices and warnings
./esi --st 0 file.xml     # Structured Text of device 0
./esi --gen 0 file.xml     # STRUCT, function block and GVL of device 0
./esi --json file.xml     # everything
./build-web.sh            # builds ../esi-wasm.js for the page (needs: pip install ziglang)
make test                 # compares C with ../esi.js (needs Node.js and ../ESI Files)
```

The page: `index.html` loads `esi-wasm.js` = the compiled C (inside the file, so no server is needed)
plus `glue.js`, which only carries data between the page and C.

Differences from esi.js: an apostrophe in a TcLinkTo link is written as `$'`; there is no progress
inside one file; rare non-Latin-1 letters in a PLC name may be split differently.

27 December 2026:

- Predefined PDO sets (`AlternativeSmMapping`) are read from `<Info><VendorSpecific>`; before, no device showed them.
- GB2312, Shift-JIS, EUC-KR and other encodings are read correctly in the page. The command line still knows only UTF-8, UTF-16 and Windows-1252.
- Memory above 2 GB in the browser is addressed correctly, and a full memory gives a message.
- New: `ESI.gen(device, image, { box, net })` gives `[{ name, kind, decl, impl }]`: `ST_x_In`, `ST_x_Out`, `FB_x`, `GVL_x`.
  Every device gets the plain block. What a device can do more is not in an ESI file; it comes from the manual of its maker.
- `fts.h`: all functions of the SCHUNK FTS (EtherCAT, firmware 2.3.x), written after the manual 1674269-EC. `esi_know` recognises the device
  by its process data. `ESI.gen(..., { settings: true })` adds `FB_x_Settings`, which reads and writes the tool settings, limits and scaling (CoE).
- `enc.h`: the functions of the Baumer EAx580 encoder (EtherCAT), written after the manual 174.02.079, for TPDO 1 to 7. `FB_x_Settings` writes preset,
  direction, scaling, speed settings and factory settings (CoE).
- `drv.h`: Leadshine EL7 servo drives (EtherCAT), written after the EL7-ECS manual V1.1. The code is put together from chosen parts:
  position (PP), speed (PV), jog, torque (PT), homing (HM), touch probe 1 and the cyclic modes (CSP, CSV, CST) with a ramp made in the PLC;
  enable, stop, quick stop, fault reset and the text of a fault are always there. A second block reads and writes the settings over CoE.
  As delivered, the drive sends too little process data for this. `ESI.full(device, true)` adds the missing entries to 1600h and 1A00h;
  the page lists them, because the same entries must be added in TwinCAT. Not there: touch probe 2 and falling edges (no room in the PDO), tuning.
- `drv.h` also holds the SEW MOVIDRIVE modular with CiA402 profile (device variant -E..), written after the manuals 27805557 (07/2023) and
  33349126 (09/2025). The process data is in the module "Switching modes of operation (pp + pv)": `ESI.moduleIn(device, slot, n, module, true)` adds 606Ch, 60F4h,
  6077h and 60B9h, and puts 6071h in the place of 607Ch, because the drive takes 8 entries at most. What differs from the EL7: 65536 steps in a turn; bits 5 and 6
  of the control word choose the direction in PP, so a relative target is calculated in the PLC; torque uses CST; mode -19 holds the position; the homing values
  are written before mode 6; both touch probes work over CoE; brake test (256). Also: `nDirection` for a modulo axis (60F2h and bits 5, 6), SEW stop modes -13 and -14, offsets and modulo range in the settings
  block, `FB_x_Values` (512) for inputs, DC link voltage and current, and `bOpenBrake` (1024), which opens the brake without current. A second module "(pp + pv)" in the slot of axis 2
  gives a second instance of the same block with `nAxis := 2`, its objects are 1000h higher. Not there: the number of a fault (603Fh only says 1000h), saving the settings (SEW does that with MOVISUITE or FoE), the scale of the DC link voltage and current (not in the manual).
- `term.h`: Beckhoff terminals. Couplers (EK1100, EK1110, also EL9xxx) have no process data; their block reads InfoData State. Digital terminals: filter, edges,
  inputs FALSE when WcState or State is bad. EL307x: range (80nDh:11), volts or mA, your unit, teach with two values (`VAR PERSISTENT`), filter, wire break below 3.6 mA;
  `FB_x_Settings` writes and reads the range. EL5102 (documentation 1.4.0): counts on over 32 bits, position, angle, rpm, homing on the C pulse, set, latch.
  Tested with an EL5102 device file that was made from public data, not with the original file of Beckhoff.
- Names of digital channels and NC contacts are made by the page (`named` in `index.html`): `GVL_x_IO` and the program `P_x`.
- The motor of a SEW axis (`motored` in `index.html`) sets `fUnitsPerTurn` to 360 / ratio and writes `// motor ...` behind the instance; the simulation reads this comment.
- Several axes: the page (`make` in `index.html`) calls `ESI.gen` once for every drive and joins the GVLs: `fbX_1`, `fbX_2`, `fbX_3` ... Two axes in a drive for SEW double modules. The same count works for every device.
- Not tested in a real TwinCAT or with a real drive yet.

ESI Studio is not an official Beckhoff tool. EtherCAT and TwinCAT are registered trademarks of Beckhoff Automation GmbH.
ESI files belong to their companies, so none are in this repository. For `make test`, put your own in `../ESI Files`.
