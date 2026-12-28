/* iad.h - the IAD machine around the PLC program: joints, rope, tool, boxes, safety relay, TwinSAFE, sensors. Included by st.c when IAD is defined.
 *
 * It writes the inputs of the program (GVL_In, by name) before every cycle and reads the outputs after it, as the terminals and devices do.
 * Sizes: docs/iad-complete/IAD/config.js. Seen from above: X forward, Y to the left, Z up, mm; angles in degree, plus = counter-clockwise.
 * Simple model for testing the logic: no swinging, no elastic arm, no friction. Not for a real machine.   Copyright (c) 2026 Araham Abeddin. MIT License. */
#define NBOX 3
typedef struct { double x, y, z, yaw, vz, kg; } Box;   /* z: its lower side */
static struct {
  double q[4], f[4], hang, jaw, tare[4], enc0[4], slip[4], t, kgrope, on[4], tart, ferr; int64_t raw[4]; int estop, reset, en[2], btn, air, relay, safe, sto, held, tarestep, tbit, comerr, ackold, rstold, cnt; int lost[12], wire, drv[4], encalm, swbad; uint32_t rnd; Box b[NBOX]; int ready; } pl;
static struct { char *lim[7], *btn, *air, *open, *closed, *relay, *ropev, *ropes, *enc[4], *fts, *ftc, *ftv[4], *drv[4], *saf, *diag[12], *valve, *cmd, *sc; Axis *ax[4]; int ok; } io;
enum { DLIM, DGRP, DROPE, DENC, DFTS = DENC + 4, DDRV };   /* the devices in the order of io.diag: terminals, 4 encoders, force sensor, 4 drives */

/* The place of a global variable, "aEncoder[2].nPosition". */
static char *varat(const char *s, Type **tp) {
  if (!glob) return 0; Type *t = glob; char *p = glob->img; char w[80];
  while (*s) {
    if (*s == '.') s++; if (*s == '[') { int i = strtol(s + 1, (char **)&s, 10); if (*s == ']') s++; if (t->kind != K_ARRAY || i < t->dl[0] || i > t->dh[0]) return 0; p += (i - t->dl[0]) * t->elem->size; t = t->elem; continue; }
    int n = 0; while (*s && *s != '.' && *s != '[' && n < 79) w[n++] = *s++; w[n] = 0; const char *l = intern(w, n, 1); Var *v = 0; for (Type *x = t; x && !v; x = x->base) for (v = x->vars; v && v->low != l; v = v->next); if (!v) return 0; p += v->off; t = v->t;
  }
  if (tp) *tp = t; return p;
}
API(iad_val) double iad_val(const char *s) { Type *t; char *p = varat(s, &t); if (!p) return -1e99; Val v = load(t, p); return t->kind == K_REAL ? v.r : (double)v.i; }
API(iad_put) int iad_put(const char *s, double d) { Type *t; char *p = varat(s, &t); if (!p) return 0; Val v; if (t->kind == K_REAL) v.r = d; else v.i = (int64_t)d; store(t, p, v); return 1; }
API(iad_str) const char *iad_str(const char *s) { Type *t; char *p = varat(s, &t); return p && t->kind == K_STR ? p : ""; }

static double noise(double a) { pl.rnd = pl.rnd * 1664525u + 1013904223u; return a * ((pl.rnd >> 8) / 8388608. - 1); }
static double under(double x, double y) { if (fabs(x - 2300) < 330 && fabs(y - 1250) < 330) return 150; if (fabs(x - 1500) < 330 && fabs(y + 2300) < 330) return 700; return 0; }   /* pallet for picking, table for placing */
static void toolat(double *x, double *y, double *a) { double k = M_PI / 180, p = pl.q[0] * k, q = p + pl.q[1] * k, r = q + pl.q[2] * k; *x = 1750 * cos(p) + 1500 * cos(q) + 190 * cos(r); *y = 1750 * sin(p) + 1500 * sin(q) + 190 * sin(r); *a = r; }
static void boxes(void) { pl.b[0] = (Box){ 2300, 1250, 150, 0, 0, 10 }; pl.b[1] = (Box){ 2080, 1420, 150, 0, 0, 5 }; pl.b[2] = (Box){ 2540, 1060, 150, 0, 0, 14 }; }
API(iad_reset) void iad_reset(void) {
  memset(&pl, 0, sizeof pl); pl.q[0] = 12; pl.q[1] = 75; pl.q[2] = -87; pl.q[3] = 1300; pl.air = 1; pl.held = -1; pl.rnd = 7; pl.jaw = 1; pl.ferr = 1;
  static const double e[4] = { 211.7, 88.2, 301.4, 52.9 }; for (int i = 0; i < 4; i++) pl.enc0[i] = 32768 * (i == 3 ? 647.168 : 360) + e[i];   /* the encoders are mounted anywhere */
  boxes(); pl.ready = 1;
}
static void iadfind(void) {
  static const char *L[7] = { "bLimitJ1Plus_NC", "bLimitJ1Minus_NC", "bLimitJ2Plus_NC", "bLimitJ2Minus_NC", "bLimitJ3_NC", "bLimitZTop_NC", "bLimitZBottom_NC" }; char b[60]; memset(&io, 0, sizeof io);
  for (int i = 0; i < 7; i++) io.lim[i] = varat(L[i], 0); io.btn = varat("bHandleGripButton", 0); io.air = varat("bAirPressureOk", 0); io.open = varat("bGripperIsOpen", 0); io.closed = varat("bGripperIsClosed", 0); io.relay = varat("bSafetyRelayOn", 0);
  io.ropev = varat("nRopeTensionRaw", 0); io.ropes = varat("wRopeTensionStatus", 0); io.fts = varat("stForceSensor.nStatus", 0); io.ftc = varat("stForceSensor.nCounter", 0); io.ftv[0] = varat("stForceSensor.nFx", 0); io.ftv[1] = varat("stForceSensor.nFy", 0); io.ftv[2] = varat("stForceSensor.nFz", 0); io.ftv[3] = varat("stForceSensor.nMz", 0); io.saf = varat("stSafety", 0); io.valve = varat("bGripperValveOpen", 0); io.cmd = varat("stForceSensorCmd", 0); io.sc = varat("stSafetyCmd", 0);
  io.diag[DLIM] = varat("stDiagLimits", 0); io.diag[DGRP] = varat("stDiagGripper", 0); io.diag[DROPE] = varat("stDiagRope", 0); io.diag[DFTS] = varat("stDiagForce", 0);
  for (int i = 0; i < 4; i++) { sprintf(b, "aEncoder[%d]", i + 1); io.enc[i] = varat(b, 0); sprintf(b, "aDriveInfo[%d]", i + 1); io.drv[i] = varat(b, 0); sprintf(b, "aDiagEncoder[%d]", i + 1); io.diag[DENC + i] = varat(b, 0); sprintf(b, "aDiagDrive[%d]", i + 1); io.diag[DDRV + i] = varat(b, 0); sprintf(b, "aAxis[%d]", i + 1); io.ax[i] = (Axis *)varat(b, 0); }
  io.ok = io.lim[0] && io.ftv[3] && io.ax[3] && io.saf && io.valve; if (!pl.ready) iad_reset();
}
/* sensors -> inputs of the program */
static void iadin(void) {
  if (!io.ok) return; double *q = pl.q, w3 = fmod(fmod(q[2], 360) + 360, 360); int hit[7] = { q[0] >= 170 && q[0] < 176, q[0] <= -170 && q[0] > -176, q[1] >= 120, q[1] <= -120, w3 >= 163.75 && w3 <= 192.75, q[3] >= 2297, q[3] <= 497 };
  for (int i = 0; i < 12; i++) if (io.diag[i]) { io.diag[i][0] = pl.lost[i] != 0; *(uint16_t *)(io.diag[i] + 2) = pl.lost[i] ? 0x0100 : 8; }
  if (!pl.lost[DLIM]) for (int i = 0; i < 7; i++) *io.lim[i] = !(hit[i] || pl.swbad == i + 1);
  if (!pl.lost[DGRP]) { *io.btn = pl.btn; *io.air = pl.air; *io.open = pl.jaw < .02; *io.closed = pl.jaw > .98; *io.relay = pl.relay; }
  if (!pl.lost[DROPE]) { double ma = pl.wire ? 0 : 4 + 16 * pl.kgrope / 100 + noise(.004); long r = lround((ma - 4) / 16 * 30518); if (r > 32767) r = 32767; *(int16_t *)io.ropev = r; *(uint16_t *)io.ropes = pl.wire ? 0x41 : 0; }
  for (int i = 0; i < 4; i++) {
    if (!pl.lost[DENC + i]) { double turn = (q[i] + pl.slip[i] + pl.enc0[i]) / (i == 3 ? 647.168 : 360); uint32_t *e = (uint32_t *)io.enc[i]; e[1] = 0; e[0] = (uint32_t)llround(turn * 8192); e[2] = (uint32_t)(pl.t * 1e6); *(uint16_t *)(e + 3) = pl.encalm == i + 1; *((uint16_t *)(e + 3) + 1) = 0; }
    if (!pl.lost[DDRV + i]) { *(uint16_t *)io.drv[i] = pl.drv[i] ? 0x1000 : 0; *(int16_t *)(io.drv[i] + 2) = (int16_t)(io.ax[i]->n.torque * 10); }
  }
  if (!pl.lost[DFTS]) {   /* force of the hand, turned into the tool; the weight of the handle is in it until the tare */
    double x, y, a; toolat(&x, &y, &a); double v[4] = { pl.f[0] * cos(a) + pl.f[1] * sin(a) + 2.1, -pl.f[0] * sin(a) + pl.f[1] * cos(a) - 1.4, pl.f[2] - 13.2, pl.f[3] + .12 }; for (int i = 0; i < 4; i++) v[i] += noise(i == 3 ? .02 : .25);
    uint16_t c = *(uint16_t *)io.cmd; if ((c & 1) && !pl.tarestep) { pl.tarestep = 1; pl.tart = pl.t; memset(pl.tare, 0, sizeof pl.tare); pl.cnt = 0; } if (pl.tarestep == 1) { for (int i = 0; i < 4; i++) pl.tare[i] += v[i]; pl.cnt++; if (pl.t - pl.tart > .06) { for (int i = 0; i < 4; i++) pl.tare[i] /= pl.cnt; pl.tarestep = 2; pl.tbit ^= 1; } } if (!(c & 1) && pl.tarestep == 2) pl.tarestep = 0;
    int32_t s[4]; for (int i = 0; i < 4; i++) s[i] = (int32_t)lround((v[i] - (pl.tarestep == 1 ? 0 : pl.tare[i])) * 1000); uint32_t st = 3 | pl.tbit << 4; if (fabs(v[0]) + fabs(v[1]) + fabs(v[2]) > 900) st |= 512; *(uint32_t *)io.fts = st; *(uint16_t *)io.ftc = (uint16_t)(pl.t * 1000); for (int i = 0; i < 4; i++) *(int32_t *)io.ftv[i] = s[i];
  }
  char *k = io.saf; k[0] = pl.en[0]; k[1] = pl.en[1]; k[2] = k[3] = pl.safe; k[4] = 0; k[5] = pl.comerr; k[6] = 0;
}
/* one step of the machine after the NC has moved the motors */
static void iadstep(int ms) {
  if (!io.ok) return; double dt = ms / 1000., x, y, a; pl.t += dt;
  /* safety: PNOZ relay with reset button; TwinSAFE: both enabling switches */
  if (pl.estop) pl.relay = 0; else if (pl.reset && !pl.rstold) pl.relay = 1; pl.rstold = pl.reset; if (pl.comerr && io.sc[1] && !pl.ackold && pl.comerr < 2) pl.comerr = 0; pl.ackold = io.sc[1]; pl.safe = pl.en[0] && pl.en[1] && io.sc[0] && !pl.comerr; pl.sto = !(pl.relay && pl.safe);
  for (int i = 0; i < 4; i++) {
    Axis *b = io.ax[i]; b->lagmax = i == 3 ? 20 : 5; int c = b->o.ctl & 1; if (c && !pl.sto && !pl.drv[i]) pl.on[i] += dt; else { if (c && pl.on[i] > .12) axerr(b, 0x4655); pl.on[i] = 0; } if (pl.on[i] < .12) b->ready = 0;   /* the brake opens after 120 ms */
    if (pl.lost[DDRV + i] && c) axerr(b, 0x4655);
    double lo = i == 0 ? -175 : i == 1 ? -124 : i == 2 ? -1e9 : 480, hi = i == 0 ? 175 : i == 1 ? 124 : i == 2 ? 1e9 : 2312; b->block = (pl.q[i] >= hi && b->v > 0) || (pl.q[i] <= lo && b->v < 0); pl.q[i] += b->av * dt;
  }
  /* jaws and boxes */
  toolat(&x, &y, &a); double h = pl.q[3], to = *io.valve && !pl.lost[DGRP] ? 0 : 1, js = (180 - 119) / 120.; if (pl.air) {
    double n = pl.jaw < to ? fmin(to, pl.jaw + 2.5 * dt) : fmax(to, pl.jaw - 2.5 * dt);
    if (to > 0 && pl.held < 0 && pl.jaw < js && n >= js) for (int i = 0; i < NBOX; i++) { Box *b = pl.b + i; double g = fmod(fabs(a * 180 / M_PI - b->yaw) + 45, 90) - 45; if (hypot(b->x - x, b->y - y) < 45 && fabs(g) < 25 && fabs(b->z + 50 - (h - 325)) < 45) { pl.held = i; b->x = x; b->y = y; b->yaw = a * 180 / M_PI; } }
    if (pl.held >= 0 && to == 0) { pl.b[pl.held].vz = 0; pl.held = -1; } if (pl.held >= 0) n = js; pl.jaw = n;
  }
  double kg = 15 + pl.hang; for (int i = 0; i < NBOX; i++) { Box *b = pl.b + i; double s = under(b->x, b->y); if (pl.held == i) { b->x = x; b->y = y; b->yaw = a * 180 / M_PI; double z = h - 375; kg += b->kg - 2 * fmax(0, s - z); b->z = z; } else if (b->z > s) { b->vz -= 9810 * dt; b->z = fmax(s, b->z + b->vz * dt); } else { b->z = s; b->vz = 0; } }
  pl.kgrope = fmax(0, kg);
}
/* k: 0 emergency stop pressed, 1 reset button, 2 and 3 enabling switches, 4 button on the handle, 5 air, 6 to 9 hand: X, Y, Z (N) and turning (Nm); faults: 10 + device lost, 22 rope wire, 23 TwinSAFE error (1: goes with Ack), 24 encoder alarm, 25 limit switch sticks, 26 to 29 drive fault, 30 to 33 slip; 34 a known weight hung on the rope, kg; 40 to 43 joints, 50 to 52 mass of the boxes, 60 all boxes back on the pallet */
API(iad_set) void iad_set(int k, double v) {
  int n = v != 0; if (k == 0) pl.estop = n; else if (k == 1) pl.reset = n; else if (k == 2 || k == 3) pl.en[k - 2] = n; else if (k == 4) pl.btn = n; else if (k == 5) pl.air = n; else if (k >= 6 && k < 10) pl.f[k - 6] = v; else if (k >= 10 && k < 22) pl.lost[k - 10] = n; else if (k == 22) pl.wire = n; else if (k == 23) pl.comerr = (int)v; else if (k == 24) pl.encalm = (int)v; else if (k == 25) pl.swbad = (int)v;
  else if (k >= 26 && k < 30) pl.drv[k - 26] = n; else if (k >= 30 && k < 34) pl.slip[k - 30] = v; else if (k == 34) pl.hang = v; else if (k >= 40 && k < 44) pl.q[k - 40] = v; else if (k >= 50 && k < 53) pl.b[k - 50].kg = v; else if (k == 60) { pl.held = -1; boxes(); }
}
/* k: 0 to 3 joints, 4 jaws (0 open, 1 closed), 5 box in the jaws or -1, 6 relay, 7 STO, 8 valve, 9 load on the rope, 10 to 13 tool X, Y, height, angle; 20 + 5 i: box i: X, Y, lower side, angle, mass */
API(iad_get) double iad_get(int k) {
  double p[3]; toolat(p, p + 1, p + 2); if (k < 4) return pl.q[k]; switch (k) { case 4: return pl.jaw; case 5: return pl.held; case 6: return pl.relay; case 7: return pl.sto; case 8: return io.ok ? *io.valve : 0; case 9: return pl.kgrope; case 10: return p[0]; case 11: return p[1]; case 12: return pl.q[3]; case 13: return p[2] * 180 / M_PI; }
  if (k >= 20 && k < 20 + 5 * NBOX) { Box *b = pl.b + (k - 20) / 5; double v[5] = { b->x, b->y, b->z, b->yaw, b->kg }; return v[(k - 20) % 5]; } return 0;
}
