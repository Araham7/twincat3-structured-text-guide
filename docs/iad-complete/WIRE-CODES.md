# IAD: har wire ka code

Yahi code 3D model mein wire par likha hai (dono siron par; lambi cables par beech mein bhi). Galti batani ho to sirf code likho, jaise "114".

Pehla digit = kaam. Source: `IAD/wiring.js`. Kul 164 connections. Naam: `part:terminal`.

Field cable ke andar kai wires hain to cable par pehla aur aakhri code likha hai, jaise 321–334. Hawa ke pipes: A0 = supply, A1 = jaws khule (neela), A2 = jaws band (peela).

## 0xx: 400 V aur 230 V

| Code | Kahan se | Kahan tak | Rang | Cable | Note |
|---|---|---|---|---|---|
| 001 | SUPPLY:L1 | X1:L1 | brown |  |  |
| 002 | SUPPLY:L2 | X1:L2 | black |  |  |
| 003 | SUPPLY:L3 | X1:L3 | grey |  |  |
| 004 | SUPPLY:N | X1:N | light blue |  |  |
| 005 | SUPPLY:PE | X1:PE | green-yellow |  |  |
| 011 | X1:L1 | Q0:1 | brown |  |  |
| 012 | X1:L2 | Q0:3 | black |  |  |
| 013 | X1:L3 | Q0:5 | grey |  |  |
| 014 | Q0:2 | X3:L1 | brown |  |  |
| 015 | Q0:4 | X3:L2 | black |  |  |
| 016 | Q0:6 | X3:L3 | grey |  |  |
| 021 | X3:L1 | Q1:1 | brown |  |  |
| 022 | X3:L2 | Q1:3 | black |  |  |
| 023 | X3:L3 | Q1:5 | grey |  |  |
| 024 | Q1:2 | K1:1L1 | brown |  |  |
| 025 | Q1:4 | K1:3L2 | black |  |  |
| 026 | Q1:6 | K1:5L3 | grey |  |  |
| 027 | K1:2T1 | ND:L1 | brown |  |  |
| 028 | K1:4T2 | ND:L2 | black |  |  |
| 029 | K1:6T3 | ND:L3 | grey |  |  |
| 030 | ND:U | NF:L1 | brown |  |  |
| 031 | ND:V | NF:L2 | black |  |  |
| 032 | ND:W | NF:L3 | grey |  |  |
| 033 | NF:LOAD | MDP:X1 | black cable |  | shielded cable, L1 L2 L3 PE |
| 034 | MDP:X3 | BW:R | black cable |  | shielded cable to the braking resistor on the roof |
| 041 | X3:L1 | F0:1 | brown |  |  |
| 042 | X1:N | F0:N | light blue |  |  |
| 043 | F0:2 | PS1:L | brown |  |  |
| 044 | F0:N2 | PS1:N | light blue |  |  |
| 045 | X3:L2 | F5:1 | black |  |  |
| 046 | F0:N | F5:N | light blue |  |  |
| 047 | F5:2 | PS2:L | black |  |  |
| 048 | F5:N2 | PS2:N | light blue |  |  |

## 1xx: 24 V aur 0 V

| Code | Kahan se | Kahan tak | Rang | Cable | Note |
|---|---|---|---|---|---|
| 101 | PS1:+ | F1:1 | red |  |  |
| 102 | F1:1 | F2:1 | red |  |  |
| 103 | F2:1 | F3:1 | red |  |  |
| 104 | F3:1 | F4:1 | red |  |  |
| 105 | F4:1 | F7:1 | red |  |  |
| 106 | PS1:- | X2:1 | dark blue |  |  |
| 111 | F1:2 | UPS:1 | red |  | Uin |
| 112 | X2:2 | UPS:2 | dark blue |  |  |
| 113 | UPS:3 | XPE:1 | green-yellow |  |  |
| 114 | UPS:4-6 | PC:24V | black cable |  | cable C9900-K903: 24 V, 0 V, shield |
| 121 | F2:2 | EL9550:4 | red |  | system supply Us |
| 122 | X2:3 | EL9550:8 | dark blue |  |  |
| 123 | F3:2 | EL9550:6 | red |  | field supply Up |
| 124 | X2:4 | EL9550:3 | dark blue |  |  |
| 125 | EL9550:1 | EK1100:1 | red |  |  |
| 126 | EL9550:5 | EK1100:5 | dark blue |  |  |
| 131 | F4:2 | B1:5 | red |  | thermostat |
| 132 | B1:4 | FAN:+ | red |  | closes when it gets warm |
| 133 | FAN:- | X2:5 | dark blue |  |  |
| 141 | PS2:+ | F8:1 | red |  |  |
| 142 | PS2:- | MDP:X5.GND | dark blue |  |  |
| 143 | F8:2 | MDP:X5.24V | red |  | 24 V of the drives, behind breaker F8 |

## 2xx: Safety

| Code | Kahan se | Kahan tak | Rang | Cable | Note |
|---|---|---|---|---|---|
| 201 | F7:2 | KS:A1 | red |  |  |
| 202 | KS:A2 | X2:6 | dark blue |  |  |
| 203 | F7:2 | KS:33 | red |  | for contactor K1 only |
| 204 | SO:1 | KS:13 | violet |  | safe output 1: on only while the enabling switches are held |
| 205 | SO:5 | KS:23 | violet |  | safe output 2 |
| 211 | KS:S11 | S1:11 | black | 211–214 | emergency stop, channel 1 |
| 212 | S1:12 | KS:S12 | black | 211–214 |  |
| 213 | KS:S21 | S1:21 | black | 211–214 | emergency stop, channel 2 |
| 214 | S1:22 | KS:S22 | black | 211–214 |  |
| 221 | KS:S12 | S2:13 | black |  | reset button on the door |
| 222 | S2:14 | K1:21 | black |  | feedback: K1 must have opened |
| 223 | K1:22 | KS:S34 | black |  |  |
| 231 | KS:14 | AX1:X6.1 | violet |  | F_STO_P1 |
| 232 | AX1:X6.1 | AX2:X6.1 | violet |  |  |
| 233 | AX2:X6.1 | AX3:X6.1 | violet |  |  |
| 234 | AX3:X6.1 | AX4:X6.1 | violet |  |  |
| 235 | KS:24 | AX1:X6.3 | violet |  | F_STO_P2 |
| 236 | AX1:X6.3 | AX2:X6.3 | violet |  |  |
| 237 | AX2:X6.3 | AX3:X6.3 | violet |  |  |
| 238 | AX3:X6.3 | AX4:X6.3 | violet |  |  |
| 239 | X2:7 | AX1:X6.2 | dark blue |  | F_STO_M |
| 240 | AX1:X6.2 | AX2:X6.2 | dark blue |  |  |
| 241 | AX2:X6.2 | AX3:X6.2 | dark blue |  |  |
| 242 | AX3:X6.2 | AX4:X6.2 | dark blue |  |  |
| 243 | KS:34 | BW:T1 | violet |  | temperature switch of the braking resistor |
| 244 | K1:A2 | X2:8 | dark blue |  |  |
| 245 | KS:Y32 | DI2:5 | black |  | safety relay on |
| 246 | BW:T2 | K1:A1 | violet |  | opens when the resistor is too hot: K1 falls |

## 3xx: Sensors aur I/O

| Code | Kahan se | Kahan tak | Rang | Cable | Note |
|---|---|---|---|---|---|
| 301 | P24B:1 | LS1:11 | brown | 301/311 | J1 + |
| 311 | LS1:12 | DI1:1 | black | 301/311 | J1 + |
| 302 | P24B:2 | LS2:11 | brown | 302/312 | J1 - |
| 312 | LS2:12 | DI1:2 | black | 302/312 | J1 - |
| 303 | P24B:3 | LS3:11 | brown | 303/313 | J2 + |
| 313 | LS3:12 | DI1:3 | black | 303/313 | J2 + |
| 304 | P24B:4 | LS4:11 | brown | 304/314 | J2 - |
| 314 | LS4:12 | DI1:4 | black | 304/314 | J2 - |
| 305 | P24B:5 | LS5:11 | brown | 305/315 | J3 |
| 315 | LS5:12 | DI1:5 | black | 305/315 | J3 |
| 306 | P24B:6 | LS6:11 | brown | 306/316 | Z top |
| 316 | LS6:12 | DI1:6 | black | 306/316 | Z top |
| 307 | P24B:7 | LS7:11 | brown | 307/317 | Z bottom |
| 317 | LS7:12 | DI1:7 | black | 307/317 | Z bottom |
| 321 | P24B:8 | S3:13 | brown | 321–334 | button on the handle |
| 322 | S3:14 | DI2:1 | black | 321–334 |  |
| 323 | P24A:7 | B3:+ | brown | 321–334 | jaws open |
| 324 | B3:OUT | DI2:3 | black | 321–334 |  |
| 325 | B3:- | P24A:15 | dark blue | 321–334 |  |
| 326 | P24A:8 | B4:+ | brown | 321–334 | jaws closed |
| 327 | B4:OUT | DI2:4 | black | 321–334 |  |
| 328 | B4:- | P24A:16 | dark blue | 321–334 |  |
| 331 | SI:1 | S4:C | brown | 321–334 | enabling switch, left hand |
| 332 | S4:NO | SI:2 | black | 321–334 |  |
| 333 | SI:9 | S5:C | brown | 321–334 | enabling switch, right hand |
| 334 | S5:NO | SI:10 | black | 321–334 |  |
| 341 | P24A:6 | B2:br | brown | 341–343 | pressure switch |
| 342 | B2:bk | DI2:2 | black | 341–343 |  |
| 343 | B2:bl | P24A:14 | dark blue | 341–343 |  |
| 344 | DI2:9 | Y1:1 | orange | 344/345 | valve: 1 = open the jaws |
| 345 | Y1:2 | P24B:9 | dark blue | 344/345 |  |
| 351 | TR:E+ | WZ:E+ | red | 351–354 | load cell |
| 352 | TR:E- | WZ:E- | black | 351–354 |  |
| 353 | WZ:S+ | TR:S+ | green | 351–354 |  |
| 354 | WZ:S- | TR:S- | white | 351–354 |  |
| 355 | AI:3 | F9:1 | red |  |  |
| 356 | F9:2 | TR:P+ | red |  |  |
| 357 | AI:11 | TR:P- | dark blue |  |  |
| 358 | TR:I | AI:13 | orange |  | 4 to 20 mA |
| 359 | TR:G | AI:9 | grey |  |  |
| 361 | P24A:1 | E1:+ | brown | 361/371 | encoder J1 |
| 371 | E1:- | P24A:9 | dark blue | 361/371 |  |
| 362 | P24A:2 | E2:+ | brown | 362/372 | encoder J2 |
| 372 | E2:- | P24A:10 | dark blue | 362/372 |  |
| 363 | P24A:3 | E3:+ | brown | 363/373 | encoder J3 |
| 373 | E3:- | P24A:11 | dark blue | 363/373 |  |
| 364 | P24A:4 | E4:+ | brown | 364/374 | encoder J4 |
| 374 | E4:- | P24A:12 | dark blue | 364/374 |  |
| 365 | P24A:5 | IFB:+ | brown | 365/375 | box X40 on the column |
| 375 | IFB:- | P24A:13 | dark blue | 365/375 |  |

## 4xx: Earth

| Code | Kahan se | Kahan tak | Rang | Cable | Note |
|---|---|---|---|---|---|
| 401 | X1:PE | BAR:1 | green-yellow |  |  |
| 402 | XPE:2 | BAR:2 | green-yellow |  |  |
| 403 | PS1:PE | XPE:3 | green-yellow |  |  |
| 404 | PS2:PE | XPE:4 | green-yellow |  |  |
| 405 | X2:9 | XPE:5 | green-yellow |  | 0 V to earth, once |
| 406 | PC:PE | XPE:6 | green-yellow |  |  |
| 407 | MDP:PE | BAR:5 | green-yellow |  |  |
| 408 | AX1:PE | BAR:6 | green-yellow |  |  |
| 409 | AX2:PE | BAR:7 | green-yellow |  |  |
| 410 | AX3:PE | BAR:8 | green-yellow |  |  |
| 411 | AX4:PE | BAR:9 | green-yellow |  |  |
| 412 | ND:PE | BAR:3 | green-yellow |  |  |
| 413 | NF:PE | BAR:4 | green-yellow |  |  |
| 414 | SITE:PE | BAR:10 | green-yellow |  | second earth from the building, 10 mm2 |
| 415 | BAR:11 | DOORL:PE | green-yellow |  | left door |
| 416 | BAR:12 | DOORR:PE | green-yellow |  | right door |
| 417 | BAR:13 | BODY:PE | green-yellow |  | cabinet body |
| 418 | BAR:14 | PLATE:PE | green-yellow |  | mounting plate |
| 419 | BAR:15 | IAD:PE | green-yellow | 419 | column of the IAD, 10 mm2 |

## 5xx: EtherCAT aur force sensor

| Code | Kahan se | Kahan tak | Rang | Cable | Note |
|---|---|---|---|---|---|
| 501 | PC:LAN2 | EK1100:X1 | green |  | EtherCAT |
| 502 | EK1110:X1 | E1:IN | green | 502 |  |
| 503 | E1:OUT | E4:IN | green | 503 |  |
| 504 | E4:OUT | E2:IN | green | 504 |  |
| 505 | E2:OUT | E3:IN | green | 505 |  |
| 506 | E3:OUT | IFB:IN | green | 506 |  |
| 507 | IFB:OUT | MDP:X30 | green | 507 | then from module to module |
| 508 | FTS:M8 | IFB:SENSOR | grey | 508 | cable FTS C-M8-M12-15 |

## 6xx: Motor cables

| Code | Kahan se | Kahan tak | Rang | Cable | Note |
|---|---|---|---|---|---|
| 601 | AX1:X2 | M1:plug | orange | 601 | hybrid cable: motor, brake, encoder |
| 602 | AX2:X2 | M2:plug | orange | 602 | hybrid cable: motor, brake, encoder |
| 603 | AX3:X2 | M3:plug | orange | 603 | hybrid cable: motor, brake, encoder |
| 604 | AX4:X2 | M4:plug | orange | 604 | hybrid cable: motor, brake, encoder |
