/* devices.h - a small simulated EtherCAT line and a recorder for the Scope, included by st.c.
 *
 * Term 2 EL1004 (4 inputs), Term 3 EL2008 (8 outputs), Drive 4: a servo drive with CiA 402 state machine and seven modes,
 * Box 5: an absolute encoder, Box 6: the interface box of a 6-axis force/torque sensor, Drive 11 to Drive 42: SEW MOVIDRIVE double modules with CiA 402 profile, 64 axes,
 * Term 50 EK1100 with Term 51 and 52 EL1859 (8 inputs, 8 outputs), Term 53 EL3072 (2 analog inputs), Term 54 EL5102 (2 incremental encoders), Term 55 EK1110.
 * The behaviour was written from the public manuals.
 * It is for learning; a real device differs in details.   Copyright (c) 2026 Araham Abeddin. MIT License. */
typedef struct __attribute__((packed)) {   /* one axis of the SEW drive: 32 bytes from the PLC, 32 bytes to the PLC */
  int8_t wmode; uint8_t p5; uint16_t wcw; int32_t wtpos, wtvel; uint32_t wpvel, wpacc, wpdec; int16_t wttq; uint8_t pad5[6];
  int8_t wmoded; uint8_t p6; uint16_t wsw; int32_t wapos, wavel, wperr; int16_t watq; uint16_t wtps; uint8_t pad6[12];
} Wio;
typedef struct __attribute__((packed)) {   /* the terminals 50 to 55, and WcState and InfoData State of 50, 51, 52, 53, 54, 55, 2, 3 */
  uint8_t di[2][8], dq[2][8], ai[2][5], pa[2]; int16_t av[2]; struct __attribute__((packed)) { uint8_t s[19], p; uint32_t cnt, lat, lat2; uint8_t c[10], q[2]; uint32_t set; } e[2]; uint8_t wc[8]; uint16_t ec[8]; uint8_t pad[88];
} Tio;
typedef struct __attribute__((packed)) {   /* the process image: what travels over the cable */
  uint8_t di[8], dq[8], pad0[16];
  uint16_t cw; int8_t mode; uint8_t p1; int32_t tpos, tvel; int16_t ttq; int8_t hm; uint8_t p2; uint32_t pvel, pacc, pdec, hv1, hv2, slope; uint16_t tpf; uint8_t pad1[22];   /* 32: PLC to drive */
  uint16_t ec, sw; int8_t moded; uint8_t p3[3]; int32_t apos, avel; int16_t atq; uint8_t p4[2]; uint32_t din; int32_t perr, tpos1; uint16_t tps; uint8_t pad2[30];   /* 96: drive to PLC */
  uint32_t epos; int32_t espd; uint32_t etime; uint16_t ealm, ewrn; uint32_t eraw; int32_t etmp; uint16_t epos2; uint8_t pad3[6];   /* 160: encoder */
  uint32_t fst; uint16_t fcnt; int32_t ft[6]; uint8_t fres[4]; uint16_t fcw, ftool, ffil; uint8_t pad4[24];   /* 192: interface box of the force/torque sensor: 34 bytes to the PLC, then 6 bytes from the PLC */
  Tio t;      /* 256: the terminals 50 to 55 */
  Wio x[64];  /* from 512: the axes of the 32 SEW double modules, 64 bytes each */
} Img;
enum { D_NRTSO, D_SOD, D_RTSO, D_SO, D_OE, D_QS, D_FAULT };
typedef struct { int32_t st, lastcw, ack, reach, hst, homed, moving, sto, fault, prb, probe[4], cnt[4], par[32], act, open; double rev, w, wref, pref, tq, tqref, integ, target, home, t; } Sew;
typedef struct {
  int32_t st, lastcw, ack, reach, hst, setid, moving, blocked, estop, turns, coupled, esteps, tool; double rev, w, wref, pref, tq, tqref, integ, load, target, lagt, home;   /* rev in turns, w in turns/s */
  double erev, erpm, espdf; int64_t eoff; uint32_t estr, etmr, ecode, epre, ebtn; uint8_t espu[5], efac; double f[6], tare[6], ring[16][6], acc[6]; int32_t noise, lastf, rpos, tcnt, ltool, lfil, unlock; uint32_t rnd, scale, fbits, fboot; float tcp[4][6], flim[4][12]; int32_t homed, prb, dpar[12]; double t, stot; Sew sew[64]; uint8_t tin[16], topen[2], tlin[2], tlo[2], tcable; int32_t tpar[2][3]; int64_t teo[2]; double tma[2], trpm[2], tang[2]; int32_t sto, sto_;   /* sto: bit 0 = STO1 without 24 V, bit 1 = STO2; stot: time since it changed */
} Dev;
static Img *img; static Dev *dv; typedef struct { char *p; int off, n, out, b; } Link; static Link links[2048]; static int nlinks;
#define INC 10000.0
#define WINC 65536.0
#define ERPM (1 / 60.0)
static void devstep(int ms);
static const double FLIM[6] = { 500, 500, 1200, 28, 28, 28 };   /* measuring range of the FTS 070-1200-28 */
/* parameters of the drive that are only kept here: index, sub index, bytes, value as delivered */
static const struct { uint16_t ix; uint8_t sub, n; int32_t v; } DPAR[12] = { { 0x609A, 0, 4, 1000000 }, { 0x607E, 0, 1, 0 }, { 0x6092, 1, 4, 10000 }, { 0x6072, 0, 2, 5000 }, { 0x6080, 0, 4, 10000 }, { 0x6065, 0, 4, 30000 }, { 0x6066, 0, 2, 0 }, { 0x605A, 0, 2, 2 }, { 0x6085, 0, 4, 2000000 }, { 0x607D, 1, 4, 0 }, { 0x607D, 2, 4, 0 }, { 0x2031, 7, 2, 1 } };
static void dparreset(void) { for (int i = 0; i < 12; i++) dv->dpar[i] = DPAR[i].v; }
/* the same for the SEW drive, values as delivered from its manual 27805557, pages 17 to 21 */
static const struct { uint16_t ix; uint8_t sub, n; int32_t v; } WPAR[32] = { { 0x6098, 0, 1, 37 }, { 0x6099, 1, 4, 2000000 }, { 0x6099, 2, 4, 500000 }, { 0x609A, 0, 4, 300000 }, { 0x607C, 0, 4, 0 }, { 0x60B8, 0, 2, 0 }, { 0x60D0, 1, 2, 0 }, { 0x605A, 0, 2, 2 }, { 0x6085, 0, 4, 20000000 }, { 0x6072, 0, 2, 5000 }, { 0x60E0, 0, 2, 5000 }, { 0x60E1, 0, 2, 5000 }, { 0x6065, 0, 4, -1 }, { 0x6066, 0, 2, 0 }, { 0x60C2, 1, 1, 1 }, { 0x607D, 1, 4, 0 }, { 0x607D, 2, 4, 0 }, { 0x60F2, 0, 2, 0 }, { 0x605E, 0, 2, -1 }, { 0x605D, 0, 2, 1 }, { 0x2149, 1, 4, 0 }, { 0x2149, 3, 4, 100000 }, { 0x2149, 6, 4, 1000 }, { 0x607B, 1, 4, 0 }, { 0x607B, 2, 4, 0 }, { 0x60B0, 0, 4, 0 }, { 0x60B1, 0, 4, 0 }, { 0x60B2, 0, 2, 0 }, { 0x6066, 1, 2, 0 }, { 0x2149, 20, 4, 0 }, { 0x2149, 21, 4, 0 }, { 0x2149, 24, 4, 0 } };
enum { W_HM, W_V1, W_V2, W_HA, W_OFF, W_PF, W_PS, W_QC, W_QR, W_DIR = 17, W_MN = 23, W_MX, W_OP, W_OV, W_OT };
static void sewreset(void) { memset(dv->sew, 0, sizeof dv->sew); for (int k = 0; k < 64; k++) { Sew *q = &dv->sew[k]; for (int i = 0; i < 32; i++) q->par[i] = WPAR[i].v; q->st = D_SOD; q->rev = k ? -.5 : 1.25; } }
static int32_t sewpos(Sew *q, double rev) { double v = (rev - q->home) * WINC, R = (double)q->par[W_MX] - q->par[W_MN]; if (R > 0) { v = fmod(v - q->par[W_MN], R); if (v < 0) v += R; v += q->par[W_MN]; } return (int32_t)lround(v); }   /* the position, inside the modulo range if there is one */
static void devreset(void) { memset(img, 0, sizeof *img); memset(dv, 0, sizeof *dv); dv->st = D_SOD; dparreset(); sewreset(); for (int k = 0; k < 2; k++) { dv->tpar[k][0] = 2; dv->tpar[k][2] = -32768; dv->tma[k] = k ? 4 : 12; dv->tang[k] = k ? 7.6 : 2.3; dv->teo[k] = -(int64_t)floor(dv->tang[k] * 4096); } dv->estr = 8192; dv->etmr = 536870912; dv->espu[1] = 1; dv->espu[2] = 3; dv->espu[3] = 16; dv->espu[4] = 5; dv->rnd = 12345; dv->coupled = 0; dv->rev = .37; dv->erev = 3.25; img->pvel = 100000; img->pacc = img->pdec = 1000000; img->slope = 1000; img->hv1 = 50000; img->hv2 = 10000; dv->scale = 1000; for (int b = 0; b < 4; b++) for (int i = 0; i < 6; i++) { dv->flim[b][2 * i] = (float)FLIM[i]; dv->flim[b][2 * i + 1] = (float)-FLIM[i]; } devstep(1); dv->t = 0; }
static double ramp(double v, double to, double by) { return v < to ? fmin(to, v + by) : fmax(to, v - by); }
static double toward2(double p, double v, double to, double vm, double a, double d, double dt) { double r = to - p, s = r < 0 ? -1 : 1, u = v * s, top = fmin(vm, sqrt(2 * d * fabs(r))); u = u < 0 ? fmin(0, u + d * dt) : u > top ? fmax(top, u - 1.3 * d * dt) : fmin(top, u + a * dt); if (u * dt >= fabs(r) && u <= 4 * d * dt + 1e-9) return r / dt; return u * s; }
static double dleft;   /* time that is left in this cycle */
static void drive(double dt) {
  uint16_t c = img->cw; int up = c & ~dv->lastcw; int low = c & 15; Dev *d = dv;
  /* Safe Torque Off, after pages 92 to 94 and 696 to 698 of the EL7-ECS manual: no 24 V at an input, the current is cut and the alarm comes (Er 1C0 both, 1C1, 1C2).
     1C0 goes by itself 200 ms after both are back, the other two need a fault reset. The drive is off after it and waits for the control word. */
  if (d->sto != d->sto_) { d->sto_ = d->sto; d->stot = 0; } d->stot += dt;
  if (d->sto && d->st != D_FAULT && d->stot >= .002) { d->st = D_FAULT; img->ec = d->sto == 3 ? 0x8313 : d->sto == 1 ? 0x8314 : 0x8315; d->moving = 0; }
  if (!d->sto && d->st == D_FAULT && img->ec == 0x8313 && d->stot >= .2) { d->st = D_SOD; img->ec = 0; d->lagt = 0; up &= ~0x80; }
  if (d->st == D_FAULT) { if (up & 0x80 && !d->sto) { d->st = D_SOD; img->ec = 0; d->lagt = 0; } }
  else {
    if (!(c & 2)) { if (d->st != D_SOD) d->st = D_SOD; } else if (!(c & 4)) { if (d->st == D_OE) d->st = D_QS; else if (d->st != D_QS) d->st = D_SOD; }
    else if ((c & 7) == 6) { if (d->st == D_SOD || d->st == D_SO || d->st == D_OE) d->st = D_RTSO; } else if (low == 7) { if (d->st == D_RTSO || d->st == D_OE) d->st = D_SO; } else if (low == 15) { if (d->st == D_RTSO) d->st = D_SO; else if (d->st == D_SO) { d->st = D_OE; d->pref = d->rev; d->wref = 0; d->target = d->rev; d->hst = 0; d->reach = 1; d->tqref = 0; d->integ = 0; d->moving = 0; } }
    if (d->st == D_QS && fabs(d->w) < .02) d->st = D_SOD;
  }
  int m = img->moded, want = img->mode; if (want != m && (want == 0 || want == 1 || want == 3 || want == 4 || want == 6 || want == 8 || want == 9 || want == 10)) { img->moded = m = want; d->pref = d->rev; d->wref = d->w; d->target = d->rev; d->hst = 0; d->reach = 0; d->moving = 0; d->tqref = d->tq; }
  double acc = img->pacc / INC, dec = img->pdec / INC, vm = img->pvel / INC; if (acc < .1) acc = .1; if (dec < .1) dec = .1; int posm = 0, tqm = 0; double ff = 0;
  if (d->st == D_OE) switch (m) {
  case 1:
    if (up & 16) { double t = img->tpos / INC + (c & 64 ? ((c & 32) || !d->moving ? d->pref : d->target) : d->home); d->target = t; d->moving = 1; d->reach = 0; d->ack = 1; } if (!(c & 16)) d->ack = 0;
    ff = d->moving ? toward2(d->pref, d->wref, d->target, c & 256 ? 0 : vm, acc, dec, dt) : 0; d->wref = ff; d->pref += ff * dt; posm = 1; if (d->moving && fabs(d->target - d->pref) < 1e-9) { d->moving = 0; d->wref = 0; } d->reach = !d->moving && fabs(d->rev - d->target) < .003; break;
  case 3: { double t = c & 256 ? 0 : img->tvel / INC; d->wref = ramp(d->wref, t, (fabs(t) > fabs(d->wref) ? acc : dec) * dt); d->reach = fabs(d->w - t) < .1; break; }
  case 4: { double t = c & 256 ? 0 : img->ttq / 10.; d->tqref = ramp(d->tqref, t, img->slope / 10. * dt); d->reach = fabs(d->tqref - t) < .01; tqm = 1; break; }
  case 6: {
    double v1 = img->hv1 / INC, v2 = img->hv2 / INC; int h = img->hm; if (!(c & 16)) { if (d->hst && d->hst < 9) d->hst = 0; } else if (up & 16) { d->hst = h == 35 || h == 37 ? 5 : h == 17 || h == 18 ? 1 : h == 33 || h == 34 ? 3 : 8; if (d->hst == 3) d->target = h == 33 ? ceil(d->rev - 1e-4) - 1 : floor(d->rev + 1e-4) + 1; }
    double v = 0; int lim = h == 17 ? d->rev <= -5 : d->rev >= 5; if (d->hst == 1) { v = h == 17 ? -v1 : v1; if (lim) d->hst = 2; } else if (d->hst == 2) { v = h == 17 ? v2 : -v2; if (!lim) d->hst = 5; }
    if (d->hst == 3) { v = toward2(d->pref, d->wref, d->target, v2, 200, 200, dt); d->wref = v; if (fabs(d->pref + v * dt - d->target) < 1e-9 && fabs(d->rev - d->target) < .003) d->hst = 5; } else d->wref = v = ramp(d->wref, v, 100 * dt);
    d->pref += v * dt; ff = v; posm = 1; if (d->hst == 5) { d->home = d->rev; d->hst = 9; d->homed = 1; } d->reach = d->hst == 9 || !d->hst; break; }
  case 8: { double t = img->tpos / INC + d->home; ff = (t - d->pref) / (dleft > dt ? dleft : dt); if (fabs(ff) > 120) ff = ff > 0 ? 120 : -120; d->pref += ff * dt; posm = 1; ff = d->wref = d->wref * .97 + ff * .03; break; }   /* the way to the new target is spread over the whole cycle, as a real drive does */
  case 9: d->wref = img->tvel / INC; break;
  case 10: d->tqref = img->ttq / 10.; tqm = 1; break;
  default: d->wref = ramp(d->wref, 0, dec * dt); }
  double T = 0, wc = d->wref; if (d->st == D_QS) d->wref = wc = ramp(d->wref, 0, 200 * dt);
  /* the motor: torque in % of the rated torque, inertia so that 100 % gives 600 turns/s2 */
  if (d->st == D_OE || d->st == D_QS) { if (posm) wc = ff + 60 * (d->pref - d->rev); if (wc > 60) wc = 60; if (wc < -60) wc = -60; if (tqm) { T = d->tqref; double top = fmin(50, d->dpar[4] / 60.); if (fabs(d->w) > top && T * d->w > 0) T *= fmax(0, 1 - (fabs(d->w) - top) / 2); } else { double e = wc - d->w; if (fabs(e * 40 + d->integ) < 290 || e * d->integ < 0) d->integ += e * dt * 600; if (d->integ > 300) d->integ = 300; if (d->integ < -300) d->integ = -300; T = e * 40 + d->integ; } } else { d->integ = 0; d->wref = d->w; d->pref = d->rev; }
  if (T > 300) T = 300; if (T < -300) T = -300; d->tq += (T - d->tq) * fmin(1, dt / .0005); double fr = d->w * .15 + (d->w > .01 ? 2 : d->w < -.01 ? -2 : d->w * 200); double A_ = (d->tq - fr - (fabs(d->w) > .005 ? (d->w > 0 ? d->load : -d->load) : fabs(d->tq) < d->load ? d->tq - fr : d->tq > 0 ? d->load : -d->load)) * 6;
  if (d->blocked || (d->st < D_OE && d->estop)) d->w = 0; else { double w1 = d->w + A_ * dt; if (d->st != D_OE && d->st != D_QS && d->w * w1 < 0) w1 = 0; d->w = w1; } d->rev += d->w * dt;
  if (posm && d->st == D_OE && fabs(d->pref - d->rev) > 3) { d->st = D_FAULT; img->ec = 0x8611; d->moving = 0; }   /* position deviation too large */
  dv->lastcw = c;
}
/* SEW MOVIDRIVE modular with CiA 402 profile: 65536 steps in one turn. After manual 27805557: state machine pages 15 and 16, modes page 13, bits 5 and 6
   of the control word in PP choose the direction (page 72), homing starts with the mode or with bit 4 (pages 17 and 76), touch probe page 20.
   Limit switches at -5 and +5 turns, the cam from 2 to 3 turns. With STO the drive stays off; the manual does not say more about it. */
static void sewstep(int ax, double dt) {
  Sew *d = &dv->sew[ax]; Wio *io = &img->x[ax]; uint16_t c = io->wcw; int up = c & ~d->lastcw, m = d->act, want = io->wmode, start = 0; d->lastcw = c; double qr = d->par[W_QR] / WINC, r0 = d->rev;
  if (d->fault && d->st != D_FAULT) { d->st = D_FAULT; }
  if (d->st == D_FAULT) { if (up & 0x80) { d->st = D_SOD; d->fault = 0; } }
  else if (d->sto || !(c & 2)) d->st = D_SOD;
  else if (!(c & 4)) { if (d->st == D_OE) d->st = D_QS; else if (d->st != D_QS) d->st = D_SOD; }
  else if (d->st == D_QS) { if ((c & 15) == 15) d->st = D_OE; }
  else if ((c & 7) == 6) { if (d->st != D_OE) d->st = D_RTSO; else if (fabs(d->w) < .02) d->st = D_RTSO; }
  else if ((c & 15) == 7) { if (d->st == D_RTSO) d->st = D_SO; else if (d->st == D_OE && fabs(d->w) < .02) d->st = D_SO; }
  else if ((c & 15) == 15) { if (d->st == D_RTSO) d->st = D_SO; else if (d->st == D_SO) { d->st = D_OE; d->pref = d->target = d->rev; d->wref = 0; d->tqref = d->integ = 0; d->moving = d->hst = 0; start = m == 6; } }
  if (d->st == D_QS && fabs(d->w) < .02 && d->par[W_QC] != 6) d->st = D_SOD;
  if (want != m && (want == 0 || want == 1 || want == 3 || want == 6 || (want >= 8 && want <= 10) || want == -13 || want == -14 || want == -19 || want == -21)) { d->act = m = want; if (want > -13 || want < -14) io->wmoded = want; d->pref = d->target = d->rev; d->wref = d->w; d->hst = d->reach = d->moving = d->ack = 0; d->tqref = d->tq; start = m == 6; }
  double acc = fmax(.1, io->wpacc / WINC), dec = fmax(.1, io->wpdec / WINC), vm = io->wpvel / WINC, ff = 0; int posm = 0, tqm = 0, stop = c & 256;
  if (d->st == D_OE) { if (!(c & 8) || (c & 7) != 7) { d->wref = ramp(d->wref, 0, qr * dt); } else switch (m) {
  case 1: if (up & 16) { double R = ((double)d->par[W_MX] - d->par[W_MN]) / WINC, way = (io->wtpos - (double)sewpos(d, d->rev)) / WINC; int b = c >> 5 & 3; if (R > 0 && b && d->par[W_DIR] == b * 64) { if (b == 1 && way > .001) way -= R; if (b == 2 && way < -.001) way += R; if (b == 3) { way = fmod(way, R); if (way > R / 2) way -= R; if (way <= -R / 2) way += R; } } d->target = d->rev + way; d->moving = d->ack = d->hst = 1; d->reach = 0; } if (!(c & 16)) d->ack = 0;
    ff = d->moving ? toward2(d->pref, d->wref, d->target, stop ? 0 : vm, acc, dec, dt) : 0; d->wref = ff; d->pref += ff * dt; posm = 1; if (d->moving && fabs(d->target - d->pref) < 1e-9) { d->moving = 0; d->wref = 0; } d->reach = d->ack || d->moving ? 0 : fabs(d->rev - d->target) < .003 && d->hst; break;
  case 3: { double t = stop ? 0 : io->wtvel / WINC; d->wref = ramp(d->wref, t, (fabs(t) > fabs(d->wref) ? acc : dec) * dt); break; }
  case 6: { int h = d->par[W_HM], idx = h == 1 || h == 2 || h == 10 || h == 14 || h == 33, neg = h == 1 || h == 17 || h == 30 || h == 14; double v1 = d->par[W_V1] / WINC, v2 = d->par[W_V2] / WINC, v = 0;
    if (up & 16) start = d->hst == 0; if (start) d->hst = h == 37 ? 5 : h == 33 ? 3 : 1;
    int on = h == 1 || h == 17 ? d->rev <= -5 : h == 2 || h == 18 ? d->rev >= 5 : h == 10 || h == 26 ? d->rev >= 3 : d->rev <= 2;
    if (d->hst == 1) { v = neg ? -v1 : v1; if (on) d->hst = 2; } else if (d->hst == 2) { v = neg ? v2 : -v2; if (!on) d->hst = idx ? 3 : 5; } else if (d->hst == 3) { v = neg ? v2 : -v2; if (floor(d->rev) != floor(d->rev + v * dt * 2)) d->hst = 5; }
    d->wref = v = ramp(d->wref, stop ? 0 : v, fmax(1, d->par[W_HA] / WINC) * 10 * dt); if (d->hst == 5) { d->home = d->rev - d->par[W_OFF] / WINC; d->hst = 9; d->homed = 1; } if (d->hst == 9) d->wref = ramp(d->wref, 0, 200 * dt); d->pref += d->wref * dt; ff = d->wref; posm = 1; break; }
  case 8: { double t = (io->wtpos + (double)d->par[W_OP]) / WINC + d->home; ff = (t - d->pref) / (dleft > dt ? dleft : dt); if (fabs(ff) > 120) ff = ff > 0 ? 120 : -120; d->pref += ff * dt; posm = 1; ff = d->wref = d->wref * .97 + ff * .03; break; }
  case 9: d->wref = (io->wtvel + (double)d->par[W_OV]) / WINC; break;
  case 10: d->tqref = (io->wttq + d->par[W_OT]) / 10.; tqm = 1; break;
  case -19: posm = 1; if (fabs(d->wref) > .01) { d->wref = ramp(d->wref, 0, qr * dt); d->pref += d->wref * dt; ff = d->wref; } break;
  default: d->wref = ramp(d->wref, 0, qr * dt); } }
  if (d->st == D_QS) d->wref = ramp(d->wref, 0, qr * dt);
  double T = 0; if (d->st == D_OE || d->st == D_QS) { double wc = posm ? ff + 60 * (d->pref - d->rev) : d->wref; wc = fmax(-60, fmin(60, wc)); if (tqm) T = d->tqref; else { double e = wc - d->w; if (fabs(e * 40 + d->integ) < 290 || e * d->integ < 0) d->integ += e * dt * 600; T = e * 40 + d->integ; } } else { d->integ = 0; d->wref = d->w; d->pref = d->rev; }
  T = fmax(-300, fmin(300, T)); d->tq += (T - d->tq) * fmin(1, dt / .0005); double fr = d->w * .15 + (d->w > .01 ? 2 : d->w < -.01 ? -2 : d->w * 200);
  d->open = d->st < D_OE && c >> 14 & 1; if (d->open) d->w += (d->w > 0 ? fmax(-d->w, -fr * 6 * dt) : fmin(-d->w, -fr * 6 * dt)); else if (d->st < D_OE || d->st == D_FAULT || m == -21) d->w = ramp(d->w, 0, 150 * dt); else d->w += (d->tq - fr) * 6 * dt; d->rev += d->w * dt;   /* the brake closes when the drive is off, and in the brake test */
  /* touch probe 1 and 2: input 1 is a sensor from 2 to 3 turns, source 5 of 60D0h the zero pulse in every turn */
  int f = d->par[W_PF], ev = 0; for (int k = 0; k < 2; k++) { int g = f >> 8 * k & 255, o = d->prb >> 8 * k & 255, at = 8 * k, z = g & 4 || (g & 8 && d->par[W_PS] == 5); if (!(g & 1)) { io->wtps &= ~(7 << at); continue; } if (!(o & 1)) io->wtps = (io->wtps & ~(7 << at)) | 1 << at;
    int a = r0 >= 2 && r0 < 3, b = d->rev >= 2 && d->rev < 3; if (z) { a = 0; b = floor(r0) != floor(d->rev); } ev = g & 2; if (g & 16 && b && !a && (ev || !(io->wtps & 2 << at))) { io->wtps |= 2 << at; d->cnt[2 * k]++; d->probe[2 * k] = sewpos(d, d->rev); } if (g & 32 && a && !b && (ev || !(io->wtps & 4 << at))) { io->wtps |= 4 << at; d->cnt[2 * k + 1]++; d->probe[2 * k + 1] = sewpos(d, d->rev); } } d->prb = f;
}
static void sewout(int ax) {
  Sew *d = &dv->sew[ax]; Wio *io = &img->x[ax]; int s = d->st, m = d->act; uint16_t w = s == D_SOD ? 0x250 : s == D_RTSO ? 0x231 : s == D_SO ? 0x233 : s == D_OE ? 0x237 : s == D_QS ? 0x217 : 0x218; if (s == D_OE) { if (m == 1) w |= (d->reach ? 0x400 : 0) | (d->ack ? 0x1000 : 0); if (m == 6 && d->hst == 9) w |= 0x1000; if (m >= 8) { d->t += 1; w |= 0x1000 | ((int)d->t & 1) << 10; } }
  io->wsw = w; io->wapos = sewpos(d, d->rev); io->wavel = (int32_t)lround(d->w * WINC); io->watq = (int16_t)lround(d->tq * 10); io->wperr = s == D_OE && (m == 1 || m == 6 || m == 8 || m == -19) ? (int32_t)lround((d->pref - d->rev) * WINC) : 0;
}
/* Force/torque sensor with interface box, after the commissioning instructions for firmware 2.3 (1674269-EC). The sensor measures 1000 times
   a second here. Status: 0 ready, 1 fieldbus has control, 2 data invalid, 3 command error, 4 command done (toggles), 5 wrong number,
   6 number changed (toggles), 7 temperature, 8 hardware, 9 mechanical overrange, 10 own limit, 11 firmware mismatch. */
enum { F_ERR = 8, F_DONE = 16, F_WRONG = 32, F_NUM = 64, F_FIL = 1 << 16 };
static void ftrot(const float *t, const double *in, double *o) {   /* forces and torques seen from the tool zero point: first moved, then turned */
  double f[3] = { in[0], in[1], in[2] }, m[3] = { in[3] - (t[1] * in[2] - t[2] * in[1]), in[4] - (t[2] * in[0] - t[0] * in[2]), in[5] - (t[0] * in[1] - t[1] * in[0]) };
  for (int k = 0; k < 3; k++) if (t[3 + k]) { double c = cos(t[3 + k]), q = sin(t[3 + k]); int a = (k + 1) % 3, b = (k + 2) % 3; for (int j = 0; j < 2; j++) { double *v = j ? m : f, x = v[a], y = v[b]; v[a] = c * x + q * y; v[b] = c * y - q * x; } }
  for (int k = 0; k < 3; k++) { o[k] = f[k]; o[3 + k] = m[k]; }
}
static void fts(int ms) {
  static const double res[6] = { .025, .025, .048, .00112, .00112, .00084 }; static const int W[5] = { 1, 2, 4, 8, 16 }; Dev *d = dv; uint16_t c = img->fcw, up = c & ~d->lastf; int over = 0, own = 0; double avg[6], out[6];
  if (up & 0x8000 && !(c & 0x7FFF)) { d->fboot = 1500; d->tcnt = 0; memset(d->tare, 0, sizeof d->tare); d->fbits = 0; }
  if (d->fboot) { d->fboot = d->fboot > (uint32_t)ms ? d->fboot - ms : 0; d->lastf = c; memset(img->ft, 0, sizeof img->ft); img->fst = 4; return; }   /* it starts again: not ready, data invalid */
  if (up) { if (c & (c - 1) || c & 0x3FFC) d->fbits |= F_ERR; else { d->fbits &= ~F_ERR; if (up & 1) { d->tcnt = 10; memset(d->acc, 0, sizeof d->acc); } if (up & 2) { memset(d->tare, 0, sizeof d->tare); d->fbits ^= F_DONE; } } } d->lastf = c;
  if (c == 0x4000) { img->fst &= ~2u; return; }   /* control authority released: the values on the fieldbus stand still */
  if (img->ftool != d->ltool || img->ffil != d->lfil) { int bad = img->ftool > 3 || img->ffil > 4; d->fbits = bad ? d->fbits | F_WRONG : (d->fbits & ~F_WRONG) ^ F_NUM; d->ltool = img->ftool; d->lfil = img->ffil; }
  int b = d->ltool > 3 ? 0 : d->ltool, w = W[d->lfil > 4 ? 0 : d->lfil];
  for (int n = ms < 200 ? ms : 200; n > 0; n--) {
    double *r = d->ring[d->rpos = (d->rpos + 1) & 15]; for (int i = 0; i < 6; i++) { d->rnd = d->rnd * 1103515245u + 12345u; r[i] = d->f[i] + (i == 2 ? -d->tool / 10. : 0) + ((d->rnd >> 16 & 0x7FFF) / 16384. - 1) * res[i] * 4 * d->noise; if (fabs(r[i]) > FLIM[i]) over = 1; }
    if (d->tcnt) { for (int i = 0; i < 6; i++) d->acc[i] += r[i] / 10; if (!--d->tcnt) { memcpy(d->tare, d->acc, sizeof d->tare); d->fbits ^= F_DONE; } }   /* tare: the mean of ten values is the new zero */
  }
  for (int i = 0; i < 6; i++) { double a = 0; for (int k = 0; k < w; k++) a += d->ring[(d->rpos - k) & 15][i]; a /= w; if (a > FLIM[i] * 1.1) a = FLIM[i] * 1.1; if (a < -FLIM[i] * 1.1) a = -FLIM[i] * 1.1; avg[i] = a - d->tare[i]; }
  ftrot(d->tcp[b], avg, out); for (int i = 0; i < 6; i++) { if (out[i] > d->flim[b][2 * i] || out[i] < d->flim[b][2 * i + 1]) own = 1; double v = out[i] * d->scale; img->ft[i] = v > 2147483647. ? 2147483647 : v < -2147483647. ? -2147483647 : (int32_t)lround(v); }
  img->fst = 3 | d->fbits | (over || d->unlock ? 4 : 0) | (over ? 0x200 : 0) | (own ? 0x400 : 0); img->fcnt += 2 * ms;
}
/* The Beckhoff terminals. EL3072: 80nDh:11 is the range, as delivered -10 to 10 V; then the current of the sensor is not seen. EL5102: 1024 lines, 4096 steps in one turn, starts at 0. */
static void termstep(double sec) {
  Dev *d = dv; Tio *t = &img->t; for (int k = 0; k < 8; k++) { int off = d->tcable && k < 6; t->wc[k] = off; t->ec[k] = off ? 0x0100 : 8; }
  for (int k = 0; k < 2; k++) {
    double a0 = d->tang[k], a1 = d->tang[k] = a0 + d->trpm[k] / 60 * sec; int64_t cnt = (int64_t)floor(a1 * 4096 + 1e-9) + d->teo[k]; if (d->tcable) { d->teo[k] = -(int64_t)floor(a1 * 4096); continue; }   /* without power the count is lost and the inputs keep their old values */
    for (int i = 0; i < 8; i++) t->di[k][i] = d->tin[8 * k + i];
    int R = d->tpar[k][0]; double v = R == 19 ? (d->tma[k] - 4) / 16 : R == 17 || R == 18 ? d->tma[k] / 20 : 0; long raw = lround(v * 30517.578125); if (raw > 32767) raw = 32767; if (raw < -32768) raw = -32768; t->av[k] = (int16_t)raw; t->ai[k][0] = R == 19 && raw < d->tpar[k][2]; t->ai[k][1] = raw >= 32767; t->ai[k][2] = raw < d->tpar[k][2] || raw >= 32767; t->ai[k][3] = 0; t->ai[k][4] ^= 1;
    if (t->e[k].c[2] && !t->e[k].s[2]) { d->teo[k] += (int64_t)t->e[k].set - cnt; cnt = t->e[k].set; t->e[k].s[2] = 1; } if (!t->e[k].c[2]) t->e[k].s[2] = 0;
    if (!t->e[k].c[0]) t->e[k].s[0] = 0; else if (!t->e[k].s[0] && floor(a0) != floor(a1)) { t->e[k].s[0] = 1; t->e[k].lat = (uint32_t)((int64_t)llround(floor(fmax(a0, a1)) * 4096) + d->teo[k]); }
    int up = d->tlin[k] && !d->tlo[k], dn = !d->tlin[k] && d->tlo[k]; d->tlo[k] = d->tlin[k]; if (!t->e[k].c[1] && !t->e[k].c[3]) t->e[k].s[1] = 0; else if (!t->e[k].s[1] && ((up && t->e[k].c[1]) || (dn && t->e[k].c[3]))) { t->e[k].s[1] = 1; t->e[k].lat = (uint32_t)cnt; }
    t->e[k].s[6] = d->topen[k]; t->e[k].s[8] = cnt >> 1 & 1; t->e[k].s[9] = (cnt + 1) >> 1 & 1; t->e[k].s[17] = d->tlin[k]; t->e[k].cnt = (uint32_t)cnt;
  }
}
static void devstep(int ms) {
  if (ms <= 0) return; Dev *d = dv; int k = ms * 4; if (k > 400) k = 400; double dt = ms / 1000. / (k ? k : 1), r0 = d->rev; if (d->st == D_SOD && !(img->cw & 2) && !d->w && fabs(d->tq) < .01 && img->moded == img->mode && !d->sto) k = 0; for (int i = 0; i < k; i++) { dleft = (k - i) * dt; drive(dt); }; int m = img->moded, s = d->st; double sec = ms / 1000.; d->t += sec;
  for (int k = 0; k < 64; k++) { Sew *a = &d->sew[k]; Wio *io = &img->x[k]; if (a->st != D_SOD || io->wcw || a->w || a->fault || a->tq || io->wmode != a->act || a->par[W_PF] != a->prb) { int q = ms * 4 > 400 ? 400 : ms * 4; double e = sec / q; for (int i = 0; i < q; i++) { dleft = (q - i) * e; sewstep(k, e); } } sewout(k); }
  termstep(sec);
  uint16_t w = s == D_SOD ? 0x250 : s == D_RTSO ? 0x231 : s == D_SO ? 0x233 : s == D_OE ? 0x237 : s == D_QS ? 0x217 : 0x218; if (s == D_OE) { if (d->reach && m != 8 && m != 9 && m != 10) w |= 0x400; if (m == 1 && d->ack) w |= 0x1000; if (m == 3 && fabs(d->w) < .05) w |= 0x1000; if (m == 6 && d->hst == 9) w |= 0x1000; if (m == 6 && d->hst == 8) w |= 0x2000; if (m == 8 || m == 9 || m == 10) w |= 0x1000; }
  if (d->homed && s == D_OE && (m == 1 || m == 6 || m == 8)) w |= 0x8000;
  /* touch probe 1: the Z signal comes once in every turn, EXT1 is a sensor at 2 turns */
  { uint16_t f = img->tpf; int z = f & 4; if (!(f & 1)) img->tps = 0; else { if (!(d->prb & 1) || (d->prb ^ f) & 0x37) img->tps = 1; else if (f & 16 && (f & 2 || !(img->tps & 2))) { double e = z ? floor(fmax(r0, d->rev)) : 2; if (z ? floor(r0) != floor(d->rev) : r0 < 2 && d->rev >= 2) { img->tps |= 2; img->tpos1 = (int32_t)lround((e - d->home) * INC); } } } d->prb = f; }
  img->sw = w; img->apos = (int32_t)lround((d->rev - d->home) * INC); img->avel = (int32_t)lround(d->w * INC); if (labs(img->avel) < 30) img->avel = 0; img->atq = (int16_t)lround(d->tq * 10); img->perr = s == D_OE && (m == 1 || m == 6 || m == 8) ? (int32_t)lround((d->pref - d->rev) * INC) : 0; img->din = (d->rev <= -5 ? 1u : 0) | (d->rev >= 5 ? 2u : 0) | (d->rev >= 2 ? 1u << 26 : 0);
  /* encoder: 8192 steps for one turn, 65536 turns; can be coupled to the motor */
  double e0 = d->erev; if (d->coupled) d->erev += d->rev - r0; else d->erev += d->erpm / 60 * sec; double rpm = (d->erev - e0) / sec * 60; d->espdf += (rpm - d->espdf) * fmin(1, sec / .04); int64_t raw = (int64_t)floor((d->ecode ? -d->erev : d->erev) * d->estr) + d->eoff, z = d->etmr; raw %= z; if (raw < 0) raw += z;
  img->epos = (uint32_t)raw; img->epos2 = (uint16_t)raw; { int64_t q = (int64_t)floor(d->erev * 8192) % 536870912; img->eraw = (uint32_t)(q < 0 ? q + 536870912 : q); } img->etmp = 34;
  { static const double k[4] = { 1, .1, .01, 0 }; double s = d->ecode ? -d->espdf : d->espdf; img->espd = (int32_t)lround(d->espu[2] == 3 ? s : s / 60 * d->estr * k[d->espu[2]]); } img->etime = (uint32_t)(int64_t)(d->t * 1e6); img->ewrn = fabs(rpm) > 6000 ? 1 : 0; img->ealm = img->ewrn;   /* a speed violation is a warning and a position error */
  fts(ms);
}
static void devio(int out) { for (int i = 0; i < nlinks; i++) { Link *l = &links[i]; char *q = (char *)img + l->off; if (l->out != out) continue; if (out) memcpy(q, l->p, l->n); else memcpy(l->p, q, l->n); } }
/* CoE: the parameters of the devices, read and written with FB_EcCoESdoRead and FB_EcCoESdoWrite. */
static int sdo(int addr, int ix, int sub, int64_t *v, int wr) {   /* gives the number of bytes, 0 = there is no such object */
  Dev *d = dv;
#define OBJ(i, n, x) if (ix == (i)) { if (wr) x = *v; else *v = (int64_t)(x); return n; }
  if (addr == 1004) {
    for (int i = 0; i < 12; i++) if (DPAR[i].ix == ix && DPAR[i].sub == sub) { if (wr) d->dpar[i] = (int32_t)*v; else *v = d->dpar[i]; return DPAR[i].n; }
    if (sub == 1 && (ix == 0x1010 || ix == 0x1011)) { if (wr && *v != (ix == 0x1010 ? 0x65766173 : 0x64616F6C)) return 0; if (wr && ix == 0x1011) dparreset(); if (!wr) *v = 1; return 4; } if (!wr && ix == 0x6079) { *v = 325000; return 4; }
    OBJ(0x6060, 1, img->mode) OBJ(0x6081, 4, img->pvel) OBJ(0x6083, 4, img->pacc) OBJ(0x6084, 4, img->pdec) OBJ(0x6087, 4, img->slope) OBJ(0x6098, 1, img->hm) if (ix == 0x6099 && sub == 2) { OBJ(0x6099, 4, img->hv2) } OBJ(0x6099, 4, img->hv1) if (!wr && ix == 0x603F) { *v = img->ec; return 2; } }
  if (addr == 1005) {
    if (ix == 0x6003) { if (wr) { int64_t z = d->etmr, raw = (int64_t)floor((d->ecode ? -d->erev : d->erev) * d->estr); if (*v < 0 || *v >= z) return 0; d->eoff = *v - raw; d->epre = (uint32_t)*v; } else *v = d->epre; return 4; }
    /* as in the manual: total steps not above steps per turn x 65536; a new scaling clears the preset */
    if (ix == 0x6000) { if (wr) d->ecode = *v & 1; else *v = d->ecode | 4; return 2; } if (ix == 0x6001) { if (wr) { if (*v < 1 || *v > 8192 || d->etmr > *v * 65536) return 0; d->estr = (uint32_t)*v; d->eoff = 0; } else *v = d->estr; return 4; } if (ix == 0x6002) { if (wr) { if (*v < 2 || *v > d->estr * 65536ll) return 0; d->etmr = (uint32_t)*v; d->eoff = 0; } else *v = d->etmr; return 4; }
    if (ix == 0x2002 && sub >= 1 && sub <= 4) { if (wr) { if (sub == 1 ? *v > 1 : sub == 2 ? *v > 3 : *v < 1) return 0; d->espu[sub] = (uint8_t)*v; } else *v = d->espu[sub]; return 1; } if (ix == 0x2005) { if (wr) { if (*v < 0 || *v >= d->etmr) return 0; d->ebtn = (uint32_t)*v; } else *v = d->ebtn; return 4; }
    if ((ix == 0x1010 || ix == 0x1011) && sub == 1) { if (wr) return *v == (ix == 0x1010 ? 0x65766173 : 0x64616F6C) ? 4 : 0; *v = 1; return 4; }
    if (!wr) { if (ix == 0x6501) { *v = 8192; return 4; } if (ix == 0x6502) { *v = 65536; return 4; } if (ix == 0x6500) { *v = d->ecode | 4; return 2; } if (ix == 0x6508) { *v = 1234; return 4; } if (ix == 0x2120) { *v = img->etmp; return 4; } if (ix == 0x600C) { *v = img->eraw; return 4; } if (ix == 0x6004) { *v = img->epos; return 4; } if (ix == 0x6503) { *v = img->ealm; return 2; } if (ix == 0x6505) { *v = img->ewrn; return 2; } }
  }
  if (addr == 1006) {   /* sensor 0x20.., interface box 0x30..; as in the ESI file, subindex 0 is the number of entries, the values start at 1; FLOAT values travel as their 4 bytes */
    static const struct { uint16_t ix; uint8_t n; } N[] = { { 0x2003, 3 }, { 0x2035, 1 }, { 0x2036, 1 }, { 0x2037, 1 }, { 0x2060, 1 }, { 0x2061, 6 }, { 0x2062, 12 }, { 0x2063, 6 }, { 0x2064, 12 }, { 0x2065, 6 }, { 0x2066, 12 }, { 0x2067, 6 }, { 0x2068, 12 }, { 0x3002, 4 }, { 0x3021, 1 }, { 0x3032, 1 } };
    int cnt = 0; for (unsigned i = 0; i < sizeof N / sizeof *N; i++) if (N[i].ix == ix) cnt = N[i].n; if (sub > cnt || !cnt) return 0; if (!sub) { if (wr) return 0; *v = cnt; return 1; } sub--;
    float *q = 0; if (ix >= 0x2061 && ix <= 0x2068) { int b = (ix - 0x2061) / 2; if (ix & 1) q = sub < 6 ? &d->tcp[b][sub] : 0; else q = sub < 12 ? &d->flim[b][sub] : 0; }
    if (q) { uint32_t u; if (wr) { if (!d->unlock) return 0; u = (uint32_t)*v; memcpy(q, &u, 4); } else { memcpy(&u, q, 4); *v = u; } return 4; }
    if (ix == 0x2060) { if (wr) d->unlock = *v & 1; else *v = d->unlock; return 1; } if (ix == 0x3021) { if (wr) { if (*v < 1 || *v > 1000000) return 0; d->scale = (uint32_t)*v; } else *v = d->scale; return 4; }
    if (!wr) { if (ix == 0x2035 || ix == 0x2036) { float t = (float)(31.5 + 4 * (1 - exp(-d->t / 300))); uint32_t u; memcpy(&u, &t, 4); *v = u; return 4; } if (ix == 0x2037) { *v = 0; return 4; } if (ix == 0x3032) { *v = 1; return 1; } if ((ix == 0x2003 || ix == 0x3002) && sub == 1) { memcpy(v, "2.3.0\0\0", 8); return 8; } }
  }
  if (addr == 1053 && (ix == 0x800D || ix == 0x801D) && !d->tcable) { int32_t *q = d->tpar[ix >> 4 & 1]; int i = sub == 0x11 ? 0 : sub == 0x12 ? 1 : sub == 0x17 ? 2 : -1; if (i < 0) return 0; if (wr) { int32_t x = i == 2 ? (int32_t)*v : (uint16_t)*v; if (!i && !(x == 2 || x == 14 || (x >= 17 && x <= 20))) return 0; q[i] = x; } else *v = q[i]; return i == 2 ? 4 : 2; }
  if (addr >= 1011 && addr <= 1042) {   /* the objects of the second axis are 1000h higher */
    int k = ix >= 0x7000 || (ix >= 0x3000 && ix < 0x4000); if (k) ix -= 0x1000; k += 2 * (addr - 1011); Sew *q = &d->sew[k]; for (int i = 0; i < 32; i++) if (WPAR[i].ix == ix && WPAR[i].sub == sub) {
      if (wr) { int32_t x = WPAR[i].n == 1 ? (int8_t)*v : WPAR[i].n == 2 ? (int16_t)*v : (int32_t)*v; if (ix == 0x6098 && (x < 1 || !strchr("\x01\x02\x0A\x0E\x11\x12\x1A\x1E\x21\x25", x))) return 0; q->par[i] = x; } else *v = q->par[i]; return WPAR[i].n; }
    if (wr) return 0; if (ix >= 0x60BA && ix <= 0x60BD && !sub) { *v = q->probe[ix - 0x60BA]; return 4; } if (ix >= 0x60D5 && ix <= 0x60D8 && !sub) { *v = (uint16_t)q->cnt[ix - 0x60D5]; return 2; } if (ix == 0x208E && sub == 1) { *v = 1 | (q->rev >= 2 && q->rev < 3) << 1; return 4; } if (ix == 0x20AC && sub == 0xA0) { *v = 560; return 4; } if (ix == 0x20AC && sub == 0x76) { *v = (int32_t)fabs(q->tq * 10); return 4; } if (ix == 0x603F) { *v = q->fault ? 0x1000 : 0; return 2; } if (ix == 0x6502) { *v = 933; return 4; } if (ix == 0x60FD) { *v = (q->rev <= -5) | (q->rev >= 5) << 1 | (q->rev >= 2 && q->rev < 3) << 2; return 4; }
    if (ix == 0x2149 && (sub == 8 || sub == 9 || sub == 13)) { *v = sub == 9 ? img->x[k].watq : 0; return 4; } }
  return 0;
#undef OBJ
}
typedef struct { Type *h; uint8_t ex, px, busy, err; uint8_t sub, abort; uint16_t addr, ix; uint32_t len, id, n; void *buf; uint32_t to; int64_t t; char net[24]; } Sdo;
static void n_sdo(char *p, int wr) {
  Sdo *s = (void *)p; if (s->ex && !s->px) { s->busy = 1; s->err = 0; s->id = 0; s->t = now; } if (!s->ex && !s->busy) { s->err = 0; s->id = 0; } s->px = s->ex; if (!s->busy || now - s->t < 20) return;   /* a real answer also takes several cycles */
  s->busy = 0; int64_t v = 0; if (!s->buf || !okptr(s->buf, s->len) || s->len > 8) { s->err = 1; s->id = 0x705; return; } int n = sdo(s->addr, s->ix, s->sub, &v, 0); if (!n) { s->err = 1; s->id = s->addr < 1001 || s->addr > 1006 && (s->addr < 1011 || s->addr > 1042) && s->addr != 1053 ? 0x6 : 0x700; return; } if (s->len < (uint32_t)n) { s->err = 1; s->id = 0x705; return; }
  if (wr) { v = 0; memcpy(&v, s->buf, n); if (!sdo(s->addr, s->ix, s->sub, &v, 1)) { s->err = 1; s->id = 0x70B; } } else { memset(s->buf, 0, s->len); memcpy(s->buf, &v, n); s->n = n; }
}
static void n_sdor(char *p) { n_sdo(p, 0); } static void n_sdow(char *p) { n_sdo(p, 1); }
static void devsetup(void) {
  img = mem(sizeof *img + 64); dv = mem(sizeof *dv); region((char *)img, sizeof *img, 1); region((char *)dv, sizeof *dv, 1); nlinks = 0; devreset(); Type *b = tBOOL, *t, *ns = mks(23), *w = findt(SYM("word")), *u = findt(SYM("udint")), *by = findt(SYM("byte")), *pv = findt(SYM("pvoid")); base[nbase].low = SYM("t_amsnetid"); base[nbase++].t = ns;
  for (int i = 0; i < 2; i++) { t = nat(i ? "FB_EcCoESdoWrite" : "FB_EcCoESdoRead", sizeof(Sdo), i ? n_sdow : n_sdor); nf(t, "sNetId", ns, S_IN, offsetof(Sdo, net)); nf(t, "nSlaveAddr", findt(SYM("uint")), S_IN, offsetof(Sdo, addr)); nf(t, "nSubIndex", by, S_IN, offsetof(Sdo, sub)); nf(t, "nIndex", w, S_IN, offsetof(Sdo, ix)); nf(t, i ? "pSrcBuf" : "pDstBuf", pv, S_IN, offsetof(Sdo, buf)); nf(t, "cbBufLen", u, S_IN, offsetof(Sdo, len)); nf(t, "bExecute", b, S_IN, offsetof(Sdo, ex)); nf(t, "tTimeout", tTIME, S_IN, offsetof(Sdo, to)); nf(t, "bBusy", b, S_OUT, offsetof(Sdo, busy)); nf(t, "bError", b, S_OUT, offsetof(Sdo, err)); nf(t, "nErrId", u, S_OUT, offsetof(Sdo, id)); if (!i) nf(t, "cbRead", u, S_OUT, offsetof(Sdo, n)); }
}
API(st_image) char *st_image(void) { return (char *)img; }
API(st_unlink) void st_unlink(void) { nlinks = 0; }
API(st_link) int st_link(char *p, int off, int n, int out) { if (nlinks == 2048 || off < 0 || off + n > (int)sizeof(Img)) return 0; links[nlinks++] = (Link){ p, off, n, out }; return 1; }
API(st_devget) double st_devget(int k) { Dev *d = dv; switch (k) { case 0: return d->rev; case 1: return d->w * 60; case 2: return d->tq; case 3: return d->st; case 4: return d->erev; case 5: return d->erpm; case 6: return d->espdf; case 7: return d->coupled; case 8: return d->blocked; case 9: return d->load; case 10: return d->tool; case 11: return d->noise; case 12: return d->pref; case 13: return d->home; case 14: return d->scale; case 15: return d->fboot; case 16: return d->unlock; case 17: return d->sto; default: if (k >= 30 && k < 670) { Sew *a = &d->sew[(k - 30) / 10]; switch (k % 10) { case 0: return a->rev; case 1: return a->w * 60; case 2: return a->tq; case 3: return a->st; case 4: return a->sto; case 5: return a->fault; case 6: return a->open; } } if (k >= 1000 && k < 1016) return d->tin[k - 1000]; switch (k) { case 1020: case 1021: return d->tma[k - 1020]; case 1030: case 1031: return d->trpm[k - 1030]; case 1032: case 1033: return d->tlin[k - 1032]; case 1034: return d->tcable; case 1040: case 1041: return d->tpar[k - 1040][0]; case 1042: case 1043: return d->topen[k - 1042]; case 1050: case 1051: return d->tang[k - 1050]; } return k >= 20 && k < 26 ? d->f[k - 20] : 0; } }
API(st_devset) void st_devset(int k, double v) { Dev *d = dv; switch (k) { case 4: d->erev = v; break; case 5: d->erpm = v; break; case 7: d->coupled = v != 0; break; case 8: d->blocked = v != 0; break; case 9: d->load = v; break; case 10: d->tool = (int)v; break; case 11: d->noise = (int)v; break; case 14: if (d->st != D_FAULT) { d->st = D_FAULT; img->ec = (uint16_t)v; } break; case 17: d->sto = (int)v & 3; break; default: if (k >= 30 && k < 670) { if (k % 10 == 4) d->sew[k / 10 - 3].sto = v != 0; if (k % 10 == 5) d->sew[k / 10 - 3].fault = v != 0; } else if (k >= 1000 && k < 1016) d->tin[k - 1000] = v != 0; else if (k == 1020 || k == 1021) d->tma[k - 1020] = v; else if (k == 1030 || k == 1031) d->trpm[k - 1030] = v; else if (k == 1032 || k == 1033) d->tlin[k - 1032] = v != 0; else if (k == 1034) d->tcable = v != 0; else if (k == 1040 || k == 1041) { d->tpar[k - 1040][0] = (int)v; d->tpar[k - 1040][2] = v == 19 ? -763 : -32768; } else if (k == 1042 || k == 1043) d->topen[k - 1042] = v != 0; if (k >= 20 && k < 26) d->f[k - 20] = v; } }

/* The recorder: one value of every channel after each cycle. */
#define RECN 32768
typedef struct { Type *t; char *p; double *b; } Rec; static Rec rec[16]; static int64_t recn;
static void recstep(void) { for (int i = 0; i < 16; i++) if (rec[i].t) { Val v = load(rec[i].t, rec[i].p); rec[i].b[recn & (RECN - 1)] = rec[i].t->kind == K_REAL ? v.r : (double)v.i; } recn++; }
API(st_recadd) int st_recadd(Type *t, char *p) { for (int i = 0; i < 16; i++) if (!rec[i].t) { if (!rec[i].b) rec[i].b = malloc(RECN * sizeof(double)); if (!rec[i].b) return -1; for (int k = 0; k < RECN; k++) rec[i].b[k] = NAN; rec[i].t = t; rec[i].p = p; return i; } return -1; }
API(st_recdel) void st_recdel(int i) { rec[i].t = 0; } API(st_recbuf) double *st_recbuf(int i) { return rec[i].b; } API(st_reccount) double st_reccount(void) { return (double)recn; }

/* The names of the process data, as in the ESI files of the makers (EL7-ECN V1.00, EAx580 V102, SCHUNK FTS V2.3.0). A variable is linked with
   {attribute 'TcLinkTo' := 'TIID^Device 1 (EtherCAT)^Drive 4 (EL7-EC400S)^Transmit PDO 1^Status word'} */
#define P_(f) offsetof(Img, f), sizeof(((Img *)0)->f)
#define DRV "Drive 4 (EL7-EC400S)^"
#define ENC "Box 5 (Baumer EAx580 EtherCAT Encoder)^TPDO 3 mapping parameter^"
#define SEWN(b, m) "Drive " b " (MOVI-C MOVIDRIVE CiA402)^Module " m " (Switching modes of operation (pp + pv))^"
#define EN_(n) "Box 5 (Baumer EAx580 EtherCAT Encoder)^TPDO " n " mapping parameter^"   /* the other sets of process data */
#define FTS "Box 6 (SCHUNK FTS V2.3)^"
#define SEWCH(b, m, k) \
  { SEWN(b, m) "Inputs^Modes of operation display", P_(x[k].wmoded), 0, "SINT" }, { SEWN(b, m) "Inputs^Status word", P_(x[k].wsw), 0, "UINT" }, { SEWN(b, m) "Inputs^Position actual value", P_(x[k].wapos), 0, "DINT" }, { SEWN(b, m) "Inputs^Velocity actual value", P_(x[k].wavel), 0, "DINT" }, { SEWN(b, m) "Inputs^Following error actual value", P_(x[k].wperr), 0, "DINT" }, { SEWN(b, m) "Inputs^Torque actual value", P_(x[k].watq), 0, "INT" }, { SEWN(b, m) "Inputs^Touch probe status", P_(x[k].wtps), 0, "UINT" }, \
  { SEWN(b, m) "Outputs^Modes of operation", P_(x[k].wmode), 1, "SINT" }, { SEWN(b, m) "Outputs^Control word", P_(x[k].wcw), 1, "UINT" }, { SEWN(b, m) "Outputs^Target position", P_(x[k].wtpos), 1, "DINT" }, { SEWN(b, m) "Outputs^Target velocity", P_(x[k].wtvel), 1, "DINT" }, { SEWN(b, m) "Outputs^Profile velocity", P_(x[k].wpvel), 1, "UDINT" }, { SEWN(b, m) "Outputs^Profile acceleration", P_(x[k].wpacc), 1, "UDINT" }, { SEWN(b, m) "Outputs^Profile deceleration", P_(x[k].wpdec), 1, "UDINT" }, { SEWN(b, m) "Outputs^Target torque", P_(x[k].wttq), 1, "INT" },
#define T50 "Term 50 (EK1100)^"
#define D8(n, k) { T50 "Term " n " (EL1859)^Channel 1^Input", P_(t.di[k][0]), 0, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 2^Input", P_(t.di[k][1]), 0, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 3^Input", P_(t.di[k][2]), 0, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 4^Input", P_(t.di[k][3]), 0, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 5^Input", P_(t.di[k][4]), 0, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 6^Input", P_(t.di[k][5]), 0, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 7^Input", P_(t.di[k][6]), 0, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 8^Input", P_(t.di[k][7]), 0, "BOOL" }, \
  { T50 "Term " n " (EL1859)^Channel 9^Output", P_(t.dq[k][0]), 1, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 10^Output", P_(t.dq[k][1]), 1, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 11^Output", P_(t.dq[k][2]), 1, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 12^Output", P_(t.dq[k][3]), 1, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 13^Output", P_(t.dq[k][4]), 1, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 14^Output", P_(t.dq[k][5]), 1, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 15^Output", P_(t.dq[k][6]), 1, "BOOL" }, { T50 "Term " n " (EL1859)^Channel 16^Output", P_(t.dq[k][7]), 1, "BOOL" },
#define AI(c, k) { T50 "Term 53 (EL3072)^AI Standard Channel " c "^Status^Underrange", P_(t.ai[k][0]), 0, "BOOL" }, { T50 "Term 53 (EL3072)^AI Standard Channel " c "^Status^Overrange", P_(t.ai[k][1]), 0, "BOOL" }, { T50 "Term 53 (EL3072)^AI Standard Channel " c "^Status^Error", P_(t.ai[k][2]), 0, "BOOL" }, { T50 "Term 53 (EL3072)^AI Standard Channel " c "^Status^TxPDO State", P_(t.ai[k][3]), 0, "BOOL" }, { T50 "Term 53 (EL3072)^AI Standard Channel " c "^Status^TxPDO Toggle", P_(t.ai[k][4]), 0, "BOOL" }, { T50 "Term 53 (EL3072)^AI Standard Channel " c "^Value", P_(t.av[k]), 0, "INT" },
#define EN2(ch, k) \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Latch C valid", P_(t.e[k].s[0]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Latch extern valid", P_(t.e[k].s[1]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Set counter done", P_(t.e[k].s[2]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Counter underflow", P_(t.e[k].s[3]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Counter overflow", P_(t.e[k].s[4]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Status of input status", P_(t.e[k].s[5]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Open circuit", P_(t.e[k].s[6]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Extrapolation stall", P_(t.e[k].s[7]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Status of input A", P_(t.e[k].s[8]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Status of input B", P_(t.e[k].s[9]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Status of input C", P_(t.e[k].s[10]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Status of input gate", P_(t.e[k].s[11]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Diag", P_(t.e[k].s[12]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^TxPDO State", P_(t.e[k].s[13]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Software gate valid", P_(t.e[k].s[14]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Latch extern 2 valid", P_(t.e[k].s[15]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Direction inversion detected", P_(t.e[k].s[16]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Status of extern latch", P_(t.e[k].s[17]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Status^Counter value out of range", P_(t.e[k].s[18]), 0, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Counter value", P_(t.e[k].cnt), 0, "UDINT" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Latch value", P_(t.e[k].lat), 0, "UDINT" }, \
  { T50 "Term 54 (EL5102)^ENC Status Channel " ch "^Latch value 2", P_(t.e[k].lat2), 0, "UDINT" }, \
  { T50 "Term 54 (EL5102)^ENC Control Channel " ch "^Control^Enable latch C", P_(t.e[k].c[0]), 1, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Control Channel " ch "^Control^Enable latch extern on positive edge", P_(t.e[k].c[1]), 1, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Control Channel " ch "^Control^Set counter", P_(t.e[k].c[2]), 1, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Control Channel " ch "^Control^Enable latch extern on negative edge", P_(t.e[k].c[3]), 1, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Control Channel " ch "^Control^Set counter on latch C", P_(t.e[k].c[4]), 1, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Control Channel " ch "^Control^Set software gate", P_(t.e[k].c[5]), 1, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Control Channel " ch "^Control^Set counter on latch extern on positive edge", P_(t.e[k].c[6]), 1, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Control Channel " ch "^Control^Set counter on latch extern on negative edge", P_(t.e[k].c[7]), 1, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Control Channel " ch "^Control^Enable latch extern 2 on positive edge", P_(t.e[k].c[8]), 1, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Control Channel " ch "^Control^Enable latch extern 2 on negative edge", P_(t.e[k].c[9]), 1, "BOOL" }, \
  { T50 "Term 54 (EL5102)^ENC Control Channel " ch "^Set counter value", P_(t.e[k].set), 1, "UDINT" },
static const struct { const char *n; int off, size, out; const char *type; } chan[] = {
#define E1(i) { "Term 1 (EK1200)^Term 2 (EL1004)^Channel " #i "^Input", i - 1, 1, 0, "BOOL" },
#define E2(i) { "Term 1 (EK1200)^Term 3 (EL2008)^Channel " #i "^Output", 7 + i, 1, 1, "BOOL" },
  E1(1) E1(2) E1(3) E1(4) E2(1) E2(2) E2(3) E2(4) E2(5) E2(6) E2(7) E2(8)
  { DRV "Transmit PDO 1^Last error code", P_(ec), 0, "UINT" }, { DRV "Transmit PDO 1^Status word", P_(sw), 0, "UINT" }, { DRV "Transmit PDO 1^Modes of operation display", P_(moded), 0, "SINT" }, { DRV "Transmit PDO 1^Actual motor position", P_(apos), 0, "DINT" }, { DRV "Transmit PDO 1^Actual motor velocity", P_(avel), 0, "DINT" }, { DRV "Transmit PDO 1^Actual motor torque", P_(atq), 0, "INT" }, { DRV "Transmit PDO 1^Digital inputs", P_(din), 0, "UDINT" },
  { DRV "Transmit PDO 1^Position loop error", P_(perr), 0, "DINT" }, { DRV "Transmit PDO 1^Touch Probe Status", P_(tps), 0, "UINT" }, { DRV "Transmit PDO 1^Touch probe pos1 pos value", P_(tpos1), 0, "DINT" }, { DRV "Receive PDO 1^Touch Probe Function", P_(tpf), 1, "UINT" },
  { DRV "Receive PDO 1^Control word", P_(cw), 1, "UINT" }, { DRV "Receive PDO 1^Modes of operation", P_(mode), 1, "SINT" }, { DRV "Receive PDO 1^Profile target position", P_(tpos), 1, "DINT" }, { DRV "Receive PDO 1^Target velocity", P_(tvel), 1, "DINT" }, { DRV "Receive PDO 1^Target Torque", P_(ttq), 1, "INT" }, { DRV "Receive PDO 4^Homing method", P_(hm), 1, "SINT" }, { DRV "Receive PDO 4^Homing velocity (fast)", P_(hv1), 1, "UDINT" }, { DRV "Receive PDO 4^Homing velocity (slow)", P_(hv2), 1, "UDINT" },
  { DRV "Receive PDO 1^Profile target velocity", P_(pvel), 1, "UDINT" }, { DRV "Receive PDO 1^Profile target acceleration", P_(pacc), 1, "UDINT" }, { DRV "Receive PDO 1^Profile target deceleration", P_(pdec), 1, "UDINT" }, { DRV "Receive PDO 1^Torque slope", P_(slope), 1, "UDINT" },
  { ENC "Position value", P_(epos), 0, "UDINT" }, { ENC "Speed value 4 bytes", P_(espd), 0, "DINT" }, { ENC "System Time", P_(etime), 0, "UDINT" }, { ENC "Alarms", P_(ealm), 0, "UINT" }, { ENC "Warnings", P_(ewrn), 0, "UINT" },
  { EN_("1") "Position value", P_(epos), 0, "UDINT" }, { EN_("2") "Position value", P_(epos), 0, "UDINT" }, { EN_("2") "Speed value 4 bytes", P_(espd), 0, "DINT" }, { EN_("4") "Position raw value", P_(eraw), 0, "UDINT" },
  { EN_("5") "Position value", P_(epos), 0, "UDINT" }, { EN_("5") "Speed value 4 bytes", P_(espd), 0, "DINT" }, { EN_("5") "System Time", P_(etime), 0, "UDINT" }, { EN_("5") "Alarms", P_(ealm), 0, "UINT" }, { EN_("5") "Warnings", P_(ewrn), 0, "UINT" }, { EN_("5") "Sensor Temperature", P_(etmp), 0, "DINT" },
  { EN_("6") "Position value", P_(epos), 0, "UDINT" }, { EN_("6") "Warnings", P_(ewrn), 0, "UINT" }, { EN_("6") "System Time", P_(etime), 0, "UDINT" }, { EN_("7") "Position value 2 bytes", P_(epos2), 0, "UINT" },
#define F6(n, i) { FTS "TxPDO^" n, offsetof(Img, ft) + 4 * i, 4, 0, "DINT" },
  { FTS "TxPDO^Status Double Word", P_(fst), 0, "UDINT" }, { FTS "TxPDO^Sample Counter", P_(fcnt), 0, "UINT" }, F6("Fx", 0) F6("Fy", 1) F6("Fz", 2) F6("Tx", 3) F6("Ty", 4) F6("Tz", 5) { FTS "TxPDO^Debug", P_(fres), 0, "DINT" },
  { FTS "RxPDO^Command Word", P_(fcw), 1, "WORD" }, { FTS "RxPDO^Tool Settings Number", P_(ftool), 1, "UINT" }, { FTS "RxPDO^Noise Reduction Filter Number", P_(ffil), 1, "UINT" },
  D8("51", 0) D8("52", 1) AI("1", 0) AI("2", 1) EN2("1", 0) EN2("2", 1)
  { "Term 50 (EK1100)^InfoData^State", P_(t.ec[0]), 0, "UINT" },
  { "Term 50 (EK1100)^Term 51 (EL1859)^WcState^WcState", P_(t.wc[1]), 0, "BOOL" }, { "Term 50 (EK1100)^Term 51 (EL1859)^InfoData^State", P_(t.ec[1]), 0, "UINT" },
  { "Term 50 (EK1100)^Term 52 (EL1859)^WcState^WcState", P_(t.wc[2]), 0, "BOOL" }, { "Term 50 (EK1100)^Term 52 (EL1859)^InfoData^State", P_(t.ec[2]), 0, "UINT" },
  { "Term 50 (EK1100)^Term 53 (EL3072)^WcState^WcState", P_(t.wc[3]), 0, "BOOL" }, { "Term 50 (EK1100)^Term 53 (EL3072)^InfoData^State", P_(t.ec[3]), 0, "UINT" },
  { "Term 50 (EK1100)^Term 54 (EL5102)^WcState^WcState", P_(t.wc[4]), 0, "BOOL" }, { "Term 50 (EK1100)^Term 54 (EL5102)^InfoData^State", P_(t.ec[4]), 0, "UINT" },
  { "Term 50 (EK1100)^Term 55 (EK1110)^InfoData^State", P_(t.ec[5]), 0, "UINT" },
  { "Term 1 (EK1200)^Term 2 (EL1004)^WcState^WcState", P_(t.wc[6]), 0, "BOOL" }, { "Term 1 (EK1200)^Term 2 (EL1004)^InfoData^State", P_(t.ec[6]), 0, "UINT" },
  { "Term 1 (EK1200)^Term 3 (EL2008)^WcState^WcState", P_(t.wc[7]), 0, "BOOL" }, { "Term 1 (EK1200)^Term 3 (EL2008)^InfoData^State", P_(t.ec[7]), 0, "UINT" },
  SEWCH("11", "1", 0) SEWCH("11", "3", 1) SEWCH("12", "1", 2) SEWCH("12", "3", 3) SEWCH("13", "1", 4) SEWCH("13", "3", 5) SEWCH("14", "1", 6) SEWCH("14", "3", 7) SEWCH("15", "1", 8) SEWCH("15", "3", 9) SEWCH("16", "1", 10) SEWCH("16", "3", 11) SEWCH("17", "1", 12) SEWCH("17", "3", 13) SEWCH("18", "1", 14) SEWCH("18", "3", 15) SEWCH("19", "1", 16) SEWCH("19", "3", 17) SEWCH("20", "1", 18) SEWCH("20", "3", 19) SEWCH("21", "1", 20) SEWCH("21", "3", 21) SEWCH("22", "1", 22) SEWCH("22", "3", 23) SEWCH("23", "1", 24) SEWCH("23", "3", 25) SEWCH("24", "1", 26) SEWCH("24", "3", 27) SEWCH("25", "1", 28) SEWCH("25", "3", 29) SEWCH("26", "1", 30) SEWCH("26", "3", 31) SEWCH("27", "1", 32) SEWCH("27", "3", 33) SEWCH("28", "1", 34) SEWCH("28", "3", 35) SEWCH("29", "1", 36) SEWCH("29", "3", 37) SEWCH("30", "1", 38) SEWCH("30", "3", 39) SEWCH("31", "1", 40) SEWCH("31", "3", 41) SEWCH("32", "1", 42) SEWCH("32", "3", 43) SEWCH("33", "1", 44) SEWCH("33", "3", 45) SEWCH("34", "1", 46) SEWCH("34", "3", 47) SEWCH("35", "1", 48) SEWCH("35", "3", 49) SEWCH("36", "1", 50) SEWCH("36", "3", 51) SEWCH("37", "1", 52) SEWCH("37", "3", 53) SEWCH("38", "1", 54) SEWCH("38", "3", 55) SEWCH("39", "1", 56) SEWCH("39", "3", 57) SEWCH("40", "1", 58) SEWCH("40", "3", 59) SEWCH("41", "1", 60) SEWCH("41", "3", 61) SEWCH("42", "1", 62) SEWCH("42", "3", 63) };
#define NCHAN ((int)(sizeof chan / sizeof *chan))
API(st_chans) int st_chans(void) { return NCHAN; } API(st_chan) const char *st_chan(int i) { return chan[i].n; } API(st_chtype) const char *st_chtype(int i) { return chan[i].type; } API(st_choff) int st_choff(int i) { return chan[i].off | chan[i].size << 16 | chan[i].out << 24; }
static int linkto(const char *s, char *p, Type *t, const char *name) {
  const char *q = strstr(s, "(EtherCAT)^"); q = q ? q + 11 : s; for (int i = 0; i < NCHAN; i++) if (!strcasecmp(chan[i].n, q)) {
    if (t->kind > K_REAL || t->size != chan[i].size || (t->kind == K_REAL) != !strcmp(chan[i].type, "REAL")) { warn("%s cannot be linked: %s has the type %s", name, q, chan[i].type); return 0; } return st_link(p, chan[i].off, chan[i].size, chan[i].out); }
  warn("%s: there is no '%s' in the I/O tree", name, q); return 0;
}
/* '.a := TIID^...; .b := TIID^...' at an instance of a function block links its inner variables */
static void linkfb(const char *s, char *p, Type *t, const char *name) {
  while (*s) {
    while (isspace((unsigned char)*s) || *s == ';') s++; if (*s != '.') return; const char *a = ++s; while (isalnum((unsigned char)*s) || *s == '_') s++; const char *low = intern(a, s - a, 1);
    while (*s && *s != '=') s++; if (*s) s++; while (isspace((unsigned char)*s)) s++; const char *e = strchr(s, ';'); if (!e) e = s + strlen(s); char *q = mem(e - s + 1); memcpy(q, s, e - s); s = e;
    Var *v = 0; for (Type *x = t; x && !v; x = x->base) v = findv(x->vars, low); if (v && !v->isk) linkto(q, p + v->off, v->t, v->name); else warn("%s: the block has no variable %s for the link", name, low);
  }
}
static void linkwalk(Type *t, char *p, int d) {
  if (t->native || t->star || d > 6) return; if (t->kind == K_ARRAY && t->elem->kind >= K_STRUCT && t->elem->kind <= K_FB && t->elem->size) for (long i = 0; i < t->size / t->elem->size && i < 200; i++) linkwalk(t->elem, p + i * t->elem->size, d + 1);
  if (t->kind == K_STRUCT || t->kind == K_FB) for (Type *x = t; x; x = x->base) for (Var *v = x->vars; v; v = v->next) { if (v->sec == S_INOUT || v->sec == S_TEMP || v->isk) continue; if (v->link) { curline = v->line; const char *c = v->link; while (isspace((unsigned char)*c)) c++; if (*c == '.' && v->t->kind == K_FB) linkfb(c, p + v->off, v->t, v->name); else linkto(v->link, p + v->off, v->t, v->name); } linkwalk(v->t, p + v->off, d + 1); }
}
static void findlinks(void) { nlinks = 0; if (glob) linkwalk(glob, glob->img, 0); for (Type *t = types; t; t = t->next) if (t->prog) linkwalk(t, t->inst, 0); }
API(st_sdo) int st_sdo(int addr, int ix, int sub, char *v, int wr) { int64_t x; memcpy(&x, v, 8); int n = sdo(addr, ix, sub, &x, wr); memcpy(v, &x, 8); return n; }
API(st_dev) char *st_dev(void) { return (char *)dv; } API(st_devsize) int st_devsize(void) { return sizeof *dv; }
