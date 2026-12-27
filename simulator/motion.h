/* motion.h - a simulated NC axis and the MC_ function blocks of Tc2_MC2, included by st.c.
 *
 * The axis works like the TwinCAT NC task in small: every 2 ms a new set position is calculated (limited acceleration and
 * deceleration, no jerk limit), and a simple servo model follows it. Error numbers are those of the TwinCAT NC.
 * Not for real machines.   Copyright (c) 2026 Araham Abeddin. MIT License. */
typedef struct { uint32_t ctl, ovr; double xp, xv, xa; int32_t xd; } PlcNc;   /* x..: set values of the external set point generator */
typedef struct { uint32_t state, err; int32_t axst; uint32_t homing; double pos, mpos, velo, diff, spos, svelo, sacc, target, torque; } NcPlc;
typedef struct { uint8_t error, errstop, disabled, stopping, still, discrete, cont, sync, homing, constv, acc, dec, oper, homed, moving, pos, neg, inpos, intarget, job; uint32_t errid; int32_t state; } AxSt;
enum { J_NONE, J_POS, J_VEL, J_HALT, J_STOP, J_HOME, J_EXT }; enum { RES_DONE = 1, RES_ABORT, RES_ERR };
typedef struct { int32_t id, kind, buf, phase; double target, v, a, d, vend; } Job;
typedef struct { int32_t id, res; uint32_t err; } Fin;
typedef struct { Type *h; PlcNc o; NcPlc n; AxSt s;   /* what the program sees */
  int32_t man, block, homed, lock, id, cam, ntick; uint32_t err; double p, v, sa, ap, av, ready, lagt; Job cur, nxt; Fin fin[16]; double vmax, adef, lagmax, smin, smax; int32_t slim, off; double vph; int32_t rev, nolag, xold; } Axis;   /* off: AXIS_REF has no axis; vph: fastest speed of the real motor, 0 = no limit; rev: the encoder counts against the motor; nolag: no position lag monitoring */
typedef struct { Type *h; Axis *ax; uint8_t ex, px, q, busy, active, abort, error, b1, b2, b3, fin, seen; uint32_t errid; int32_t id, mode, buf; double pos, velo, acc, dec, jerk, out, ovr; AxSt st; } Mc;
#define MAXAX 16
static struct { Axis *a; char name[64]; } axes[MAXAX]; static int naxes;

static void axfin(Axis *a, Job *j, int res, uint32_t err) { if (j->kind && j->id) a->fin[j->id & 15] = (Fin){ j->id, res, err }; memset(j, 0, sizeof *j); }
static void axdrop(Axis *a, int res, uint32_t err) { axfin(a, &a->cur, res, err); axfin(a, &a->nxt, res, err); }
static void axerr(Axis *a, uint32_t e) { if (!a->err) { a->err = e; axdrop(a, RES_ERR, e); a->lock = 0; } }
static int axon(Axis *a) { return a->ready >= .02 && !a->err; }
static double toward(double v, double to, double up, double down) { double r = (v >= 0 ? to > v : to < v) ? up : down; if (fabs(to - v) <= r) return to; double n = v + (to > v ? r : -r); if (v * n < 0) n = 0; return n; }
static double blendv(Axis *a) { Job *c = &a->cur, *n = &a->nxt; if (n->buf < 2 || c->kind != J_POS || n->kind != J_POS || (c->target - a->p) * (n->target - c->target) <= 0) return 0; return n->buf == 2 ? fmin(c->v, n->v) : n->buf == 3 ? c->v : n->buf == 4 ? n->v : fmax(c->v, n->v); }
static void axnext(Axis *a) { axfin(a, &a->cur, RES_DONE, 0); if (a->nxt.kind) { a->cur = a->nxt; memset(&a->nxt, 0, sizeof a->nxt); } }
static void axstep(Axis *a, double dt) {
  int en = (a->o.ctl & 1) || a->man; double o = a->man ? 1 : a->o.ovr / 1e6, v0 = a->v; Job *c = &a->cur;
  if (en && !a->err && !a->off) a->ready += dt; else a->ready = 0;
  if (!axon(a)) { if (!a->err) axdrop(a, RES_ERR, 0x4260); a->lock = a->lock && !a->err; a->v = 0; }
  else switch (c->kind) {
  case J_VEL: a->v = toward(a->v, c->v * o, c->a * dt, c->d * dt); a->p += a->v * dt; break;
  case J_HALT: case J_STOP: a->v = toward(a->v, 0, c->d * dt, c->d * dt); a->p += a->v * dt; if (a->v == 0) axnext(a); break;
  case J_HOME: {   /* slowly down until the switch, then back until it is free: there is the reference position */
    if (!c->phase && a->cam) c->phase = 1; else if (c->phase == 1 && !a->cam) { double d = c->target - a->ap; a->p += d; a->ap += d; a->homed = 1; c->phase = 2; }
    a->v = toward(a->v, c->phase == 0 ? -30 : c->phase == 1 ? 30 : 0, a->adef * dt, a->adef * dt); a->p += a->v * dt; if (c->phase == 2 && a->v == 0) axnext(a); break; }
  case J_POS: {
    double r = c->target - a->p, dir = r < 0 ? -1 : 1, e = blendv(a), top = fmin(c->v * o, sqrt(e * e + 2 * c->d * fabs(r))), v = a->v * dir;
    v = v < 0 ? fmin(0, v + c->d * dt) : v > top ? fmax(top, v - 1.3 * c->d * dt) : fmin(top, v + c->a * dt); a->v = v * dir;
    if (v > 0 && v * dt >= fabs(r) && v <= e + 4 * c->d * dt) { a->p = c->target; if (!e) a->v = 0; axnext(a); } else if (r == 0 && fabs(a->v) <= c->d * dt) { a->v = 0; axnext(a); } else a->p += a->v * dt; break; }
  case J_EXT: { int now_ = a->o.xd != 0; if (now_ || a->xold) { a->p = a->o.xp; a->v = a->o.xv; } else a->v = 0; a->xold = now_; break; }   /* the program gives the position; with direction 0 only one more cycle counts */
  default: a->v = toward(a->v, 0, a->adef * dt, a->adef * dt); a->p += a->v * dt;
  }
  if (axon(a) && a->v > 0 && !(a->o.ctl & 2) && !a->man) axerr(a, 0x4358); if (axon(a) && a->v < 0 && !(a->o.ctl & 4) && !a->man) axerr(a, 0x4357);
  double lag = a->p - a->ap, w = axon(a) ? a->v + 25 * lag + a->sa * .0034 : 0; if (a->vph > 0) w = fmax(-a->vph, fmin(a->vph, w)); if (a->rev) { w = -w; } if (a->block) a->av = 0; else a->av += (w - a->av) * dt / (axon(a) ? .004 : .05); if (fabs(a->av) < 1e-9) a->av = 0; a->ap += a->av * dt;
  if (!axon(a)) { a->p = a->ap; lag = 0; } else { lag = a->p - a->ap; if (fabs(lag) > a->lagmax && !a->nolag) { a->lagt += dt; if (a->lagt > .02) axerr(a, 0x4550); } else a->lagt = 0; }
  a->sa = dt > 0 ? (a->v - v0) / dt : 0; a->n.torque = axon(a) ? fmax(-300, fmin(300, a->sa / 30 + a->av / 100 + (a->block ? lag * 40 : 0))) : 0;
}
static void axshow(Axis *a) {
  NcPlc *n = &a->n; Job *c = &a->cur; int on = axon(a), still = a->v == 0 && !c->kind; n->pos = fabs(a->ap) < 5e-7 ? 0 : a->ap; n->mpos = fmod(fmod(a->ap, 360) + 360, 360); n->velo = fabs(a->av) < 5e-7 ? 0 : a->av; n->spos = a->p; n->svelo = a->v; n->sacc = a->sa; n->diff = a->p - a->ap; if (fabs(n->diff) < 5e-7) n->diff = 0; n->err = a->err; if (c->kind == J_POS) n->target = c->target;
  n->axst = a->err ? 3 : !on ? 1 : a->lock ? 4 : c->kind == J_HOME ? 5 : c->kind == J_VEL ? 7 : c->kind ? 6 : 2; n->homing = c->kind == J_HOME ? c->phase + 1 : 0;
  n->state = (on ? 1u : 0) | (a->homed ? 2u : 0) | (still ? 4u : 0) | (fabs(n->diff) < .1 && still ? 8u : 0) | (a->v < 0 ? 0x200u : 0) | (a->v > 0 ? 0x400u : 0) | (c->kind ? 0x20000u : 0) | (a->err ? 0x80000000u : 0);
}
static void nctask(int ms) { if (ms <= 0) return; int k = ms < 2 ? 1 : ms / 2; for (int i = 0; i < naxes; i++) { for (int q = 0; q < k; q++) axstep(axes[i].a, ms / 1000. / k); axes[i].a->ntick++; axshow(axes[i].a); } }
static void n_axis(char *m) {   /* Axis(); or Axis.ReadStatus(): copies the present state into .Status */
  Axis *a = (void *)m; AxSt *s = &a->s; int st = a->n.axst; memset(s, 0, sizeof *s); s->error = a->err != 0; s->errid = a->err; s->state = st; s->disabled = st == 1; s->still = st == 2; s->errstop = st == 3; s->stopping = st == 4; s->homing = st == 5; s->discrete = st == 6; s->cont = st == 7;
  s->oper = axon(a); s->homed = a->homed; s->pos = a->v > 0; s->neg = a->v < 0; s->moving = a->v != 0; s->acc = a->sa * a->v > 1e-6; s->dec = a->sa * a->v < -1e-6; s->constv = a->v != 0 && !s->acc && !s->dec; s->job = a->cur.kind != 0; s->inpos = fabs(a->n.diff) < .1; s->intarget = s->inpos && !s->job && !s->moving;
}
/* Starts a movement. Returns 0 or the error number. */
static uint32_t axgo(Axis *a, Mc *m, Job j) {
  if (a->err) return 0x4B01; if (!axon(a)) return 0x4260; if (a->lock && j.kind != J_STOP) return 0x42EF;
  if ((j.kind == J_POS || j.kind == J_VEL) && (fabs(j.v) <= 0 || fabs(j.v) > a->vmax || !isfinite(j.v))) return 0x4221; if (j.a < 0 || j.d < 0) return 0x4B06;
  if (j.a == 0) j.a = a->adef; if (j.d == 0) j.d = a->adef; if (j.kind == J_POS && a->slim && (j.target < a->smin || j.target > a->smax)) return 0x4222;
  j.id = ++a->id; if (m) m->id = j.id; if (j.buf && a->cur.kind) { if (a->nxt.kind) return 0x4220; a->nxt = j; return 0; }
  axdrop(a, RES_ABORT, 0); a->cur = j; return 0;
}
static void mcerr(Mc *m, uint32_t e) { m->error = 1; m->errid = e; m->busy = m->active = m->q = 0; m->id = 0; m->fin = 1; }
/* The same behaviour for all blocks with Execute: start at the rising edge, results stay until Execute is FALSE. */
static int mcedge(Mc *m) { int up = m->ex && !m->px; if (up || (!m->ex && m->fin)) { m->q = m->busy = m->active = m->abort = m->error = 0; m->errid = 0; m->fin = 0; m->id = 0; } m->px = m->ex; return up; }
static void mcwatch(Mc *m) {
  Axis *a = m->ax; if (!m->id) return; Fin *f = &a->fin[m->id & 15];
  if (a->cur.id == m->id) { m->busy = m->active = 1; return; } if (a->nxt.id == m->id) { m->busy = 1; m->active = 0; return; }
  m->busy = m->active = 0; m->fin = 1; if (f->id == m->id && f->res == RES_DONE) m->q = 1; else if (f->id == m->id && f->res == RES_ERR) { m->error = 1; m->errid = f->err; } else { m->abort = 1; m->q = 0; } m->id = 0;
}
static void n_move(Mc *m, Job j) { if (mcedge(m)) { j.a = m->acc; j.d = m->dec; j.buf = m->buf; uint32_t e = axgo(m->ax, m, j); if (e) mcerr(m, e); } mcwatch(m); }
static double axbase(Mc *m) { Axis *a = m->ax; return m->buf && a->cur.kind == J_POS ? a->nxt.kind == J_POS ? a->nxt.target : a->cur.target : a->p; }
static void n_mabs(char *p) { Mc *m = (void *)p; n_move(m, (Job){ .kind = J_POS, .target = m->pos, .v = m->velo }); }
static void n_mrel(char *p) { Mc *m = (void *)p; n_move(m, (Job){ .kind = J_POS, .target = axbase(m) + m->pos, .v = m->velo }); }
static void n_madd(char *p) { Mc *m = (void *)p; Axis *a = m->ax; n_move(m, (Job){ .kind = J_POS, .target = (a->cur.kind == J_POS ? a->cur.target : a->p) + m->pos, .v = m->velo }); }
static void n_mmod(char *p) {
  Mc *m = (void *)p; double at = m->ax->p, t = fmod(fmod(m->pos, 360) + 360, 360), d = fmod(fmod(t - at, 360) + 360, 360); int k = m->mode == 4 ? (m->ax->v < 0 ? 3 : 1) : m->mode; if (d > 359.9999999) d = 0;
  if (k == 3 && d > 0) d -= 360; else if (k == 2 && d > 180) d -= 360; if (m->ex && !m->px && (k < 1 || k > 3)) { mcedge(m); mcerr(m, 0x4B04); return; } n_move(m, (Job){ .kind = J_POS, .target = at + d, .v = m->velo });
}
static void n_mvel(char *p) { Mc *m = (void *)p; int k = m->mode == 4 ? (m->ax->v < 0 ? 3 : 1) : m->mode; if (m->ex && !m->px && k != 1 && k != 3) { mcedge(m); mcerr(m, 0x4B05); return; } n_move(m, (Job){ .kind = J_VEL, .v = k == 3 ? -m->velo : m->velo }); m->q = m->active && fabs(m->ax->v - m->ax->cur.v * m->ax->o.ovr / 1e6) < 1e-6; }
static void n_halt(char *p) { Mc *m = (void *)p; m->buf = 0; n_move(m, (Job){ .kind = J_HALT }); }
static void n_stop(char *p) {
  Mc *m = (void *)p; Axis *a = m->ax; if (m->b1 && !m->ex && !m->busy) { a->lock = 0; m->b1 = 0; }
  if (mcedge(m)) { Job j = { .kind = J_STOP, .d = m->dec }; uint32_t e = a->lock ? 0x4242 : axgo(a, m, j); if (e) { mcerr(m, e); return; } a->lock = 1; m->b1 = 1; } mcwatch(m); if (m->b1 && a->err) m->b1 = 0;
}
static void n_home(char *p) {
  Mc *m = (void *)p; Axis *a = m->ax; a->cam = m->b1; double to = m->pos > 1e300 ? 0 : m->pos;
  if (mcedge(m)) { if (m->mode == 0) { uint32_t e = axgo(a, m, (Job){ .kind = J_HOME, .target = to, .buf = m->buf }); if (e) mcerr(m, e); } else { if (m->mode == 1) { double d = to - a->ap; a->p += d; a->ap += d; a->homed = 1; } else a->homed = m->mode == 2; axshow(a); m->q = m->fin = 1; } } mcwatch(m);
}
static void n_power(char *p) {
  Mc *m = (void *)p; Axis *a = m->ax; double o = m->ovr; m->error = 0; m->errid = 0; if (!(o >= 0 && o <= 100)) { m->error = 1; m->errid = 0x4B06; o = o > 100 ? 100 : 0; }
  a->o.ctl = (m->ex ? 1u : 0) | (m->ex && m->b2 ? 2u : 0) | (m->ex && m->b3 ? 4u : 0); a->o.ovr = (uint32_t)(o * 1e4 + .5); m->q = m->ex && axon(a); m->busy = m->ex; m->active = m->q; if (a->err) { m->error = 1; m->errid = a->err; }
}
static void n_reset(char *p) { Mc *m = (void *)p; if (mcedge(m)) { m->busy = 1; m->ax->err = 0; m->ax->lagt = 0; axshow(m->ax); return; } if (m->busy) { m->busy = 0; m->q = 1; m->fin = 1; } }
static void n_setpos(char *p) { Mc *m = (void *)p; Axis *a = m->ax; if (mcedge(m)) { double d = m->b1 ? m->pos : m->pos - a->ap; a->p += d; a->ap += d; if (a->cur.kind == J_POS) a->cur.target += d; if (a->nxt.kind == J_POS) a->nxt.target += d; axshow(a); m->q = m->fin = 1; } }
static void n_jog(char *p) {
  Mc *m = (void *)p; Axis *a = m->ax; int f = m->b2 && !m->b3, b = m->b3 && !m->b2, w = f - b, was = m->seen - 1; if (!m->seen) was = 0; double v = m->mode == 0 ? 100 : m->mode == 1 ? 600 : m->velo; m->ex = w != 0;
  if (w != was) {
    m->seen = w + 1; m->q = m->abort = m->error = 0; m->errid = 0;
    if (w) { Job j = m->mode >= 3 ? (Job){ .kind = J_POS, .target = a->p + w * m->pos, .v = v } : (Job){ .kind = J_VEL, .v = w * v }; if (m->mode > 1) { j.a = m->acc; j.d = m->dec; } uint32_t e = axgo(a, m, j); if (e) { m->error = 1; m->errid = e; m->busy = m->active = 0; m->id = 0; } }
    else if (m->id && (a->cur.id == m->id) && a->cur.kind == J_VEL) { double d = a->cur.d; m->id = 0; axgo(a, m, (Job){ .kind = J_HALT, .d = d }); }
  }
  int fin = m->fin; m->fin = 0; mcwatch(m); (void)fin;
}
static void n_exton(char *p) { Mc *m = (void *)p; Axis *a = m->ax; if (mcedge(m)) { a->o.xp = a->p; a->o.xv = 0; a->o.xd = 0; a->xold = 0; uint32_t e = axgo(a, m, (Job){ .kind = J_EXT }); if (e) mcerr(m, e); else { m->q = m->fin = 1; m->id = 0; } } m->b3 = a->cur.kind == J_EXT; }
static void n_extoff(char *p) { Mc *m = (void *)p; Axis *a = m->ax; if (mcedge(m)) { if (a->cur.kind == J_EXT) { axdrop(a, RES_DONE, 0); } m->q = m->fin = 1; } m->b3 = a->cur.kind == J_EXT; }
static void n_read(char *p) { Mc *m = (void *)p; Axis *a = m->ax; m->q = m->busy = m->ex; m->error = 0; if (!m->ex) { m->out = 0; return; } m->out = m->mode == 1 ? a->n.velo : m->mode == 2 ? a->err : a->n.pos; }
static void n_rdst(char *p) { Mc *m = (void *)p; m->q = m->busy = m->ex; if (m->ex) { AxSt k = m->ax->s; n_axis((char *)m->ax); m->st = m->ax->s; m->ax->s = k; } else memset(&m->st, 0, sizeof m->st); }

/* Buttons on the page: work like the "Online" page of an axis in TwinCAT. */
API(st_axes) int st_axes(void) { return naxes; } API(st_axis) char *st_axis(int i) { return (char *)axes[i].a; } API(st_axname) const char *st_axname(int i) { return axes[i].name; }
API(st_axget) double st_axget(char *p, int k) { Axis *a = (void *)p; switch (k) { case 0: return a->ap; case 1: return a->av; case 2: return a->p; case 3: return a->v; case 4: return a->p - a->ap; case 5: return a->err; case 6: return axon(a); case 7: return a->n.axst; case 8: return a->homed; case 9: return a->cur.kind == J_POS ? a->cur.target : a->p; case 10: return a->o.ovr / 1e4; case 11: return a->man; case 12: return a->block; case 13: return a->n.torque; case 14: return a->o.ctl; case 15: return a->vmax; case 16: return a->off; } return 0; }
API(st_axcmd) int st_axcmd(char *p, int k, double x, double y) {
  Axis *a = (void *)p; uint32_t e = 0;
  switch (k) {
  case 1: a->man = x != 0; break; case 2: e = x ? axgo(a, 0, (Job){ .kind = J_VEL, .v = x }) : axon(a) && a->cur.kind ? axgo(a, 0, (Job){ .kind = J_HALT }) : 0; break; case 3: e = axgo(a, 0, (Job){ .kind = J_POS, .target = x, .v = y }); break;
  case 4: a->lock = 0; e = axon(a) ? axgo(a, 0, (Job){ .kind = J_HALT }) : 0; break; case 5: a->err = 0; a->lagt = 0; break; case 6: a->p += x - a->ap; a->ap = x; a->homed = 1; break; case 7: a->block = x != 0; break;
  case 8: a->vph = x; break; case 9: a->rev = x != 0; break; case 10: a->nolag = !(x > 0); if (x > 0) a->lagmax = x; break; case 11: a->vmax = x; break; case 12: a->off = x != 0; break;
  }
  axshow(a); return e;
}
static void recstep(void);
API(st_nctask) void st_nctask(int ms) { for (int i = 0; i < naxes; i++) if (!axes[i].a->man) axes[i].a->o.ctl = 0; nctask(ms); recstep(); }   /* the NC also runs while the PLC stands still */

static Type *mkenum(const char *name, const char *names) {   /* "A B C=5 D" */
  Type *t = bas(mkt(K_ENUM, name, 2)); t->sg = 1; int64_t k = 0; const char *p = names; while (*p) { const char *q = p; while (*q && *q != ' ' && *q != '=') q++; char *n = mem(q - p + 1); memcpy(n, p, q - p); if (*q == '=') k = strtoll(q + 1, (char **)&q, 0); Var *v = addv(&t->vars, &t->last, n, t, S_CONST); v->isk = 1; v->k.i = k++; p = q; while (*p == ' ') p++; } return t;
}
static Type *mkrec(const char *name, long size) { Type *t = bas(mkt(K_STRUCT, name, 8)); t->size = size; t->align = 8; t->laid = 1; t->img = mem(size); return t; }
static void motionsetup(void) {
  Type *b = tBOOL, *r = tLREAL, *u = findt(SYM("udint")), *w = findt(SYM("dword"));
  Type *bm = mkenum("MC_BufferMode", "MC_Aborting MC_Buffered MC_BlendingLow MC_BlendingPrevious MC_BlendingNext MC_BlendingHigh"), *di = mkenum("MC_Direction", "MC_Positive_Direction=1 MC_Shortest_Way MC_Negative_Direction MC_Current_Direction MC_Undefined_Direction=128"),
       *hm = mkenum("MC_HomingMode", "MC_DefaultHoming MC_Direct MC_ForceCalibration MC_ResetCalibration"), *jm = mkenum("E_JogMode", "MC_JOGMODE_STANDARD_SLOW MC_JOGMODE_STANDARD_FAST MC_JOGMODE_CONTINOUS MC_JOGMODE_INCHING"),
       *as = mkenum("MC_AxisStates", "MC_AXISSTATE_UNDEFINED MC_AXISSTATE_DISABLED MC_AXISSTATE_STANDSTILL MC_AXISSTATE_ERRORSTOP MC_AXISSTATE_STOPPING MC_AXISSTATE_HOMING MC_AXISSTATE_DISCRETEMOTION MC_AXISSTATE_CONTINUOUSMOTION MC_AXISSTATE_SYNCHRONIZEDMOTION");
  as->size = as->align = 4; Type *t, *pn = mkrec("PLCTONC_AXIS_REF", sizeof(PlcNc)), *np = mkrec("NCTOPLC_AXIS_REF", sizeof(NcPlc)), *st = mkrec("ST_AxisStatus", sizeof(AxSt));
  nf(pn, "ControlDWord", w, S_VAR, offsetof(PlcNc, ctl)); nf(pn, "Override", u, S_VAR, offsetof(PlcNc, ovr)); nf(pn, "ExtSetPos", r, S_VAR, offsetof(PlcNc, xp)); nf(pn, "ExtSetVelo", r, S_VAR, offsetof(PlcNc, xv)); nf(pn, "ExtSetAcc", r, S_VAR, offsetof(PlcNc, xa)); nf(pn, "ExtSetDirection", tDINT, S_VAR, offsetof(PlcNc, xd));
#define F(n, ty, m) nf(np, n, ty, S_VAR, offsetof(NcPlc, m));
  F("StateDWord", w, state) F("ErrorCode", u, err) F("ActPos", r, pos) F("ModuloActPos", r, mpos) F("ActVelo", r, velo) F("PosDiff", r, diff) F("SetPos", r, spos) F("SetVelo", r, svelo) F("SetAcc", r, sacc) F("TargetPos", r, target) F("ActTorque", r, torque)
#undef F
#define F(n, m) nf(st, n, b, S_VAR, offsetof(AxSt, m));
  F("Error", error) nf(st, "ErrorID", u, S_VAR, offsetof(AxSt, errid)); nf(st, "MotionState", as, S_VAR, offsetof(AxSt, state)); F("ErrorStop", errstop) F("Disabled", disabled) F("Stopping", stopping) F("StandStill", still) F("DiscreteMotion", discrete) F("ContinuousMotion", cont) F("SynchronizedMotion", sync) F("Homing", homing) F("ConstantVelocity", constv) F("Accelerating", acc) F("Decelerating", dec) F("Operational", oper) F("Homed", homed) F("Moving", moving) F("PositiveDirection", pos) F("NegativeDirection", neg) F("InPositionArea", inpos) F("InTargetPosition", intarget) F("HasJob", job)
#undef F
  t = tAXIS = nat("AXIS_REF", sizeof(Axis), n_axis); nf(t, "PlcToNc", pn, S_IN, offsetof(Axis, o)); nf(t, "NcToPlc", np, S_OUT, offsetof(Axis, n)); nf(t, "Status", st, S_OUT, offsetof(Axis, s));
  { Axis *a = (void *)t->img; a->vmax = 2000; a->adef = 1500; a->lagmax = 5; a->o.ovr = 1000000; a->n.axst = 1; }
#define IN(n, ty, m) nf(t, n, ty, S_IN, offsetof(Mc, m));
#define OUT(n, ty, m) nf(t, n, ty, S_OUT, offsetof(Mc, m));
#define AX nf(t, "Axis", tAXIS, S_INOUT, offsetof(Mc, ax));
#define ERR OUT("Error", b, error) OUT("ErrorID", u, errid)
#define MOVE OUT("Busy", b, busy) OUT("Active", b, active) OUT("CommandAborted", b, abort) ERR
#define DYN IN("Velocity", r, velo) IN("Acceleration", r, acc) IN("Deceleration", r, dec) IN("Jerk", r, jerk)
  t = nat("MC_Power", sizeof(Mc), n_power); AX IN("Enable", b, ex) IN("Enable_Positive", b, b2) IN("Enable_Negative", b, b3) IN("Override", r, ovr) IN("BufferMode", bm, buf) OUT("Status", b, q) OUT("Busy", b, busy) OUT("Active", b, active) ERR ((Mc *)t->img)->ovr = 100;
  t = nat("MC_Reset", sizeof(Mc), n_reset); AX IN("Execute", b, ex) OUT("Done", b, q) OUT("Busy", b, busy) ERR
  t = nat("MC_Home", sizeof(Mc), n_home); AX IN("Execute", b, ex) IN("Position", r, pos) IN("HomingMode", hm, mode) IN("BufferMode", bm, buf) IN("bCalibrationCam", b, b1) OUT("Done", b, q) MOVE ((Mc *)t->img)->pos = 1.7e308;
  t = nat("MC_MoveAbsolute", sizeof(Mc), n_mabs); AX IN("Execute", b, ex) IN("Position", r, pos) DYN IN("BufferMode", bm, buf) OUT("Done", b, q) MOVE
  t = nat("MC_MoveRelative", sizeof(Mc), n_mrel); AX IN("Execute", b, ex) IN("Distance", r, pos) DYN IN("BufferMode", bm, buf) OUT("Done", b, q) MOVE
  t = nat("MC_MoveAdditive", sizeof(Mc), n_madd); AX IN("Execute", b, ex) IN("Distance", r, pos) DYN IN("BufferMode", bm, buf) OUT("Done", b, q) MOVE
  t = nat("MC_MoveModulo", sizeof(Mc), n_mmod); AX IN("Execute", b, ex) IN("Position", r, pos) DYN IN("Direction", di, mode) IN("BufferMode", bm, buf) OUT("Done", b, q) MOVE ((Mc *)t->img)->mode = 1;
  t = nat("MC_MoveVelocity", sizeof(Mc), n_mvel); AX IN("Execute", b, ex) DYN IN("Direction", di, mode) IN("BufferMode", bm, buf) OUT("InVelocity", b, q) MOVE ((Mc *)t->img)->mode = 1;
  t = nat("MC_Halt", sizeof(Mc), n_halt); AX IN("Execute", b, ex) IN("Deceleration", r, dec) IN("Jerk", r, jerk) IN("BufferMode", bm, buf) OUT("Done", b, q) MOVE
  t = nat("MC_Stop", sizeof(Mc), n_stop); AX IN("Execute", b, ex) IN("Deceleration", r, dec) IN("Jerk", r, jerk) OUT("Done", b, q) MOVE
  t = nat("MC_Jog", sizeof(Mc), n_jog); AX IN("JogForward", b, b2) IN("JogBackwards", b, b3) IN("Mode", jm, mode) IN("Position", r, pos) DYN OUT("Done", b, q) MOVE
  t = nat("MC_SetPosition", sizeof(Mc), n_setpos); AX IN("Execute", b, ex) IN("Position", r, pos) IN("Mode", b, b1) OUT("Done", b, q) OUT("Busy", b, busy) ERR
  Type *pt = mkenum("E_PositionType", "POSITIONTYPE_ABSOLUTE=1 POSITIONTYPE_RELATIVE");
  t = nat("MC_ExtSetPointGenEnable", sizeof(Mc), n_exton); AX IN("Execute", b, ex) IN("Position", r, pos) IN("PositionType", pt, mode) OUT("Done", b, q) OUT("Busy", b, busy) ERR OUT("Enabled", b, b3)
  t = nat("MC_ExtSetPointGenDisable", sizeof(Mc), n_extoff); AX IN("Execute", b, ex) OUT("Done", b, q) OUT("Busy", b, busy) ERR OUT("Enabled", b, b3)
  t = nat("MC_ReadActualPosition", sizeof(Mc), n_read); AX IN("Enable", b, ex) OUT("Valid", b, q) OUT("Busy", b, busy) ERR OUT("Position", r, out)
  t = nat("MC_ReadActualVelocity", sizeof(Mc), n_read); AX IN("Enable", b, ex) OUT("Valid", b, q) OUT("Busy", b, busy) ERR OUT("ActualVelocity", r, out) ((Mc *)t->img)->mode = 1;
  t = nat("MC_ReadStatus", sizeof(Mc), n_rdst); AX IN("Enable", b, ex) OUT("Valid", b, q) OUT("Busy", b, busy) ERR
#define F(n, m) nf(t, n, b, S_OUT, offsetof(Mc, st.m));
  F("ErrorStop", errstop) F("Disabled", disabled) F("Stopping", stopping) F("StandStill", still) F("DiscreteMotion", discrete) F("ContinuousMotion", cont) F("SynchronizedMotion", sync) F("Homing", homing) F("ConstantVelocity", constv) F("Accelerating", acc) F("Decelerating", dec) OUT("Status", st, st)
#undef F
#undef IN
#undef OUT
#undef AX
#undef ERR
#undef MOVE
#undef DYN
}
static void axwalk(Type *t, char *p, const char *name) {
  if (naxes == MAXAX) return; if (t == tAXIS) { axes[naxes].a = (Axis *)p; snprintf(axes[naxes++].name, 64, "%s", name); return; } if (t->native || t->star) return; char b[100];
  if (t->kind == K_ARRAY && t->nd == 1 && t->elem->kind >= K_STRUCT && t->elem->kind <= K_FB) for (int64_t i = t->dl[0]; i <= t->dh[0] && naxes < MAXAX; i++) { snprintf(b, 100, "%s[%lld]", name, (long long)i); axwalk(t->elem, p + (i - t->dl[0]) * t->elem->size, b); }
  if (t->kind == K_STRUCT || t->kind == K_FB) for (Type *x = t; x; x = x->base) for (Var *v = x->vars; v; v = v->next) if (v->sec != S_INOUT && v->sec != S_TEMP && !v->isk && v->t->kind >= K_STRUCT && v->t->kind <= K_FB) { snprintf(b, 100, "%s%s%s", name, *name ? "." : "", v->name); axwalk(v->t, p + v->off, b); }
}
static void findaxes(void) { naxes = 0; if (glob) axwalk(glob, glob->img, "GVL"); for (Type *t = types; t; t = t->next) if (t->prog) axwalk(t, t->inst, t->name); }
