# IAD: parts to buy

3D models of parts that the IAD (Intelligent Assist Device) needs and that are **not bought yet**. One file for each part. Whether a part is bought is decided later.

- Load `../viewer.js`, then `tools.js`, then the file of the part.
- `window.STModel.MODELS.<model>()` gives the parts of the model with `mesh`, `id` and `base`. Units mm, Y up, front to +Z.
- **All together:** `index.html` shows every part alone and all 35 on one picture, with order code and data sheet. It uses `list.js` (the data) and `all-parts.js` (model `iad_to_buy`, the places follow from the real sizes).
- The main sizes follow public data sheets. Small details are drawn by eye. No CAD file and no logo of a maker is included.
- The strength of bearings, shafts and arms is not checked yet. Do not order the mechanical parts before that.
- When a part is bought, change only its status in this list. Leave the file here, because other pages may load it.

## Joints

| Part | Order code | Qty | Place in the IAD | Note | File | Model | Data | Status |
|---|---|---|---|---|---|---|---|---|
| Slewing ring | Schaeffler VLU200414 | 1 | on top of the column, J1 | Needs 11 mm more height than the IAD model has now | [schaeffler-vlu200414.js](schaeffler-vlu200414.js) | `schaeffler_vlu200414` | [link](https://medias-at.schaeffler.com/en/product/rotary/rolling-and-plain-bearings/combined-axial-,-radial-bearings/slewing-rings/vlu200414-rl1/p/398238) | Not bought |
| Ball bearing 80 mm | SKF 6016-2RS1 | 2 | hollow shaft of J1 | Housing bore 125 instead of 120 | [skf-6016.js](skf-6016.js) | `skf_6016` | [link](https://www.skf.com) | Not bought |
| Ball bearing 70 mm | SKF 6014-2RS1 | 2 | fork of J2 | Bore 110 in the fork | [skf-6014.js](skf-6014.js) | `skf_6014` | [link](https://nonprod.docs.rs-online.com/a63a/0900766b8110cbc6.pdf) | Not bought |
| Thrust bearing 70 mm | SKF 51114 | 2 | J2, carries arm 2 | - | [skf-51114.js](skf-51114.js) | `skf_51114` | [link](https://uk.rs-online.com/web/p/ball-bearings/2076277) | Not bought |
| Ball bearing 60 mm | SKF 6012-2RS1 | 2 | J3 | - | [skf-6012.js](skf-6012.js) | `skf_6012` | [link](https://www.skf.com) | Not bought |
| Thrust bearing 60 mm | SKF 51112 | 1 | J3, carries the mast | - | [skf-51112.js](skf-51112.js) | `skf_51112` | [link](https://www.skf.com) | Not bought |
| Pillow block 35 mm | SKF SY 35 TF | 2 | both sides of the winch drum | Drum shaft 35 instead of 36 | [skf-sy35tf.js](skf-sy35tf.js) | `skf_sy35tf` | [link](https://uk.rs-online.com/web/p/plummer-blocks-pillow-blocks/3398467) | Not bought |

## Belts

| Part | Order code | Qty | Place in the IAD | Note | File | Model | Data | Status |
|---|---|---|---|---|---|---|---|---|
| Belt and pulleys J1 | Gates 1280-8MGT3-50, 28 and 72 teeth | 1 | motor to shaft of J1 | Large pulley: bore 80 to be machined | [gates-1280-8mgt-50.js](gates-1280-8mgt-50.js) | `gates_j1` | [link](https://media-pim.rubix.com/medias/technical_datasheet/11/72/1300000087211/file_save_common_43.pdf) | Not bought |
| Belt and pulleys J2 | Gates 1040-8MGT3-30, 22 and 80 teeth | 1 | motor to shaft of J2 | Large pulley: bore 70 to be machined | [gates-1040-8mgt-30.js](gates-1040-8mgt-30.js) | `gates_j2` | [link](https://media-pim.rubix.com/medias/technical_datasheet/11/72/1300000087211/file_save_common_43.pdf) | Not bought |
| Belt and pulleys J3 | Gates 640-8MGT3-20, 25 and 60 teeth | 1 | motor to shaft of J3 | Large pulley: bore 60 to be machined | [gates-640-8mgt-20.js](gates-640-8mgt-20.js) | `gates_j3` | [link](https://media-pim.rubix.com/medias/technical_datasheet/11/72/1300000087211/file_save_common_43.pdf) | Not bought |
| Encoder belt J1 | Gates 525-5MGT-09, 2 x 60 teeth | 1 | shaft of J1 to its encoder | - | [gates-525-5mgt-09.js](gates-525-5mgt-09.js) | `gates_enc_j1` | [link](https://pdf.directindustry.com/pdf/gates/powergrip-gt-3/4801-975286.html) | Not bought |
| Encoder belt J2, J3 | Gates 425-5MGT-09, 2 x 48 teeth | 2 | shafts of J2 and J3 to their encoders | Shafts 92.5 mm apart instead of 95 | [gates-425-5mgt-09.js](gates-425-5mgt-09.js) | `gates_enc_j23` | [link](https://pdf.directindustry.com/pdf/gates/powergrip-gt-3/4801-975286.html) | Not bought |

## Z axis

| Part | Order code | Qty | Place in the IAD | Note | File | Model | Data | Status |
|---|---|---|---|---|---|---|---|---|
| Linear rail | HIWIN HGR20R, 2140 mm | 2 | both sides of the mast | - | [hiwin-hgr20r.js](hiwin-hgr20r.js) | `hiwin_rail` | [link](https://www.hiwin.com) | Not bought |
| Linear block | HIWIN HGH20CA | 4 | Z carriage, two on each rail | - | [hiwin-hgh20ca.js](hiwin-hgh20ca.js) | `hiwin_block` | [link](https://www.lily-bearing.com/products/hgh20ca2r340zac/) | Not bought |
| Rope sheave | Tractel CSB012 (104359) | 4 | guide pulley, two at J2, one at J3 | Moves the lines of the rope by 5 to 10 mm | [tractel-csb012.js](tractel-csb012.js) | `tractel_csb012` | [link](https://www.tractel.com/PIM/Technical%20Data%20Sheets/LH/Charlet/Sheaves/CSB%20T%206089%20GB%20rev%203.pdf) | Not bought |

## Stop and anchor

| Part | Order code | Qty | Place in the IAD | Note | File | Model | Data | Status |
|---|---|---|---|---|---|---|---|---|
| Rubber stop | Ganter GN 352-50-30-M10-S-55 | 2 | hard stop of J1 | - | [ganter-gn352-50-30-m10.js](ganter-gn352-50-30-m10.js) | `ganter_gn352` | [link](https://www.ganternorm.com/en/products/3.4-Installing-Lifting-Damping-with-Leveling-Feet-Lifting-Gear-and-Rubber-Buffers/Rubber-buffers/GN-352-Buffer-Steel) | Not bought |
| Floor anchor | Hilti HST3 M20 | 4 | base plate of the column | Length depends on base plate and grout | [hilti-hst3-m20.js](hilti-hst3-m20.js) | `hilti_hst3_m20` | [link](https://hilti.co.uk/media-canonical/ASSET_DOC_5412122_APC_RAW) | Not bought |

## Electrical

| Part | Order code | Qty | Place in the IAD | Note | File | Model | Data | Status |
|---|---|---|---|---|---|---|---|---|
| Control cabinet | Rittal VX 8245.000 and plinth | 1 | floor | Plinth 100 mm is an extra part; the plate of the SEW drives, 780 x 912, fits | [rittal-vx8245.js](rittal-vx8245.js) | `rittal_vx8245` | [link](https://www.rittal.com/pdf-creator/variant/ro-ro/8245000) | Not bought |
| Cooling fan | Rittal SK 3240.124 | 1 | left door of the cabinet, low | 130 m3/h with one outlet filter; opening 224 x 224 in the door | [rittal-sk3240-124.js](rittal-sk3240-124.js) | `rittal_sk3240_124` | [link](https://www.rittal.com/pdf-creator/variant/gr-en/3240124) | Not bought |
| Outlet filter | Rittal SK 3240.200 | 1 | right door of the cabinet, high | 159 m3/h with two of them; opening 224 x 224 in the door | [rittal-sk3240-200.js](rittal-sk3240-200.js) | `rittal_sk3240_200` | [link](https://www.rittal.com/pdf-creator/variant/uk-en/3240200) | Not bought |
| Thermostat | Rittal SK 3110.000 | 1 | inside the cabinet, high | Fan to terminals 5 and 4, set to 35 degrees Celsius | [rittal-sk3110.js](rittal-sk3110.js) | `rittal_sk3110` | [link](https://docs.rs-online.com/fd0b/A700000015074430.pdf) | Not bought |
| Main switch | Siemens 3LD2103-0TK53 | 1 | door of the cabinet | Check 25 A against the input current of MDP90A | [siemens-3ld2103.js](siemens-3ld2103.js) | `siemens_3ld2103` | [link](https://www.buerklin.com/en/p/siemens/circuit-breakers/3ld2103-0tk53/70P5760) | Not bought |
| Circuit breaker | Siemens 5SY4325-7 | 1 | before the SEW supply | Order code and size not checked yet | [siemens-5sy4325.js](siemens-5sy4325.js) | `siemens_5sy4325` | [link](https://sieportal.siemens.com) | Not bought |
| Contactor K1 | Siemens 3RT2026-1BB40 | 1 | before the SEW supply | - | [siemens-3rt2026.js](siemens-3rt2026.js) | `siemens_3rt2026` | [link](https://uk.rs-online.com/web/p/contactors/7061352) | Not bought |
| Safety relay | Pilz PNOZ s4 (750104) | 1 | emergency stop to STO of the SEW drives | - | [pilz-pnoz-s4.js](pilz-pnoz-s4.js) | `pilz_pnoz_s4` | [link](https://www.pilz.com/download/open/OM_PNOZ_s4_21396-EN-23.pdf) | Not bought |
| Emergency stop | Schneider XALK178G | 1 | near the operator | - | [schneider-xalk178g.js](schneider-xalk178g.js) | `schneider_xalk178g` | [link](https://www.mouser.com/datasheet/3/187/4/54ad625d26844dc1dd3ad482c8114667e5b06269.pdf) | Not bought |
| Enabling switch | IDEC HE1B-M1N | 2 | handle | Two switches for two channels, to EL1918 | [idec-he1b-m1n.js](idec-he1b-m1n.js) | `idec_he1b` | [link](https://www.mouser.com/datasheet/2/650/idec_HE1BSeries-1893988.pdf) | Not bought |
| 24 V supply for SEW | Beckhoff PS2001-2420-1001 | 1 | cabinet | A second one; check 20 A with drives and brakes | [Beckhoff/ps2001-2420-1001.js](../Beckhoff/ps2001-2420-1001.js) | `ps2001_2420_1001` | [link](https://download.beckhoff.com/download/technical_drawings/Fieldbus_Components/power_supply/pdf/ps_48x124x127.pdf) | Not bought |
| Digital input/output | Beckhoff EL1859 | 1 | Beckhoff panel, add-on | - | [Beckhoff/el1859.js](../Beckhoff/el1859.js) | `el1859` | [link](https://download.beckhoff.com/download/technical_drawings/Fieldbus_Components/EtherCAT_Terminal/pdf/ethercat-_busterminal_12mm_16_pin.pdf) | Not bought |
| 24 V distribution | Beckhoff EL9184 | 1 | Beckhoff panel, add-on | - | [Beckhoff/el9184.js](../Beckhoff/el9184.js) | `el9184` | [link](https://download.beckhoff.com/download/technical_drawings/Fieldbus_Components/EtherCAT_Terminal/pdf/ethercat-_busterminal_12mm_16_pin.pdf) | Not bought |

## Air

| Part | Order code | Qty | Place in the IAD | Note | File | Model | Data | Status |
|---|---|---|---|---|---|---|---|---|
| Compressor | JUN-AIR OF302-15B | 1 | floor | - | [junair-of302-15b.js](junair-of302-15b.js) | `junair_of302` | [link](https://wolflabs.co.uk/documents/Jun-Air_Air-Compressor_OF302-15B.pdf) | Not bought |
| Filter regulator | Festo MS4-LFR-1/4-D7-CRV-AS (529154) | 1 | after the compressor | Scale of the gauge, 0 to 16 bar, not named in the catalogue | [festo-ms4-lfr.js](festo-ms4-lfr.js) | `festo_ms4_lfr` | [link](https://ftp.festo.com/public/PNEUMATIC/SOFTWARE_SERVICE/Documentation/2018/EN/MS-LFR_EN.PDF) | Not bought |
| 5/2 valve | Festo VUVS-LK20-M52-AD-G18-1C1-S (8043214) | 1 | air for the gripper | Length and height drawn by eye | [festo-vuvs-lk20.js](festo-vuvs-lk20.js) | `festo_vuvs` | [link](https://ftp.festo.com/Public/PNEUMATIC/SOFTWARE_SERVICE/DataSheet/DE_DE/8043214.pdf) | Not bought |
| Pressure switch | SMC ISE20-P-01 | 1 | after the regulator | Depth drawn by eye | [smc-ise20.js](smc-ise20.js) | `smc_ise20` | [link](https://docs.rs-online.com/8a21/A700000008814858.pdf) | Not bought |
| Magnetic switch | SCHUNK MMS 22-S-M8-PNP (0301032) | 2 | groove of the gripper PHL 50 | SCHUNK shows MMS 22 for the C-slot of the PHL 50-060-S; confirm the exact order code; needs an M8 extension cable | [schunk-mms22.js](schunk-mms22.js) | `schunk_mms22` | [link](https://schunk.com/us/en/p/000000000000301032) | Not bought |

## No product chosen yet

- Swivel against twisting of the rope: with ball bearing, certified for lifting, at least 250 kg.
- Wire rope 6 mm, 7 x 19, about 12 m, with certificate, and its clamps.
- Flexible cables from the panel to the tool, about 13 m.
