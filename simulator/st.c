/* st.c - a small Structured Text (IEC 61131-3) checker and cycle simulator in plain C.
 *
 *   cc -O2 -o st st.c -lm
 *   ./st program.st                     check only
 *   ./st program.st -n 100 -w bLamp     run 100 cycles and show bLamp
 *
 * How it works: text -> tokens -> declarations and memory layout -> typed tree of nodes.
 * Every node holds a pointer to the C function that executes it, so running a cycle is
 * just calling functions. It is for learning and testing logic, not for real machines.
 *
 * Copyright (c) 2026 Araham Abeddin. MIT License.
 */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <stdarg.h>
#include <stddef.h>
#include <math.h>
#include <ctype.h>
#ifdef __wasm__
#define API(n) __attribute__((export_name(#n)))
__attribute__((import_module("env"), import_name("fail"), noreturn)) void js_fail(void);
__attribute__((import_module("env"), import_name("attempt"))) int js_attempt(void *n, void *f);
#else
#include <setjmp.h>
#define API(n)
static jmp_buf trap;
#endif

typedef union { int64_t i; double r; void *p; } Val;
typedef struct Type Type; typedef struct Var Var; typedef struct Func Func; typedef struct Node Node; typedef struct Fr Fr;
enum { K_BOOL, K_INT, K_REAL, K_TIME, K_STR, K_ENUM, K_STRUCT, K_ARRAY, K_FB, K_IFACE, K_PTR, K_LIT, K_RLIT, K_VOID, K_DATE };
enum { S_VAR, S_IN, S_OUT, S_INOUT, S_TEMP, S_CONST, S_RET };
enum { M_ABSTRACT = 1, M_FINAL = 2, M_HIDDEN = 4, M_CALLED = 8 };
struct Var  { const char *low, *name, *link; Type *t; int sec, tok, line; long off; int isk; Val k; Var *next; };
struct Type { int kind; const char *name, *low; long size; int align; int bits, sg; int64_t lo, hi; int len;
              int nd; int64_t dl[4], dh[4]; Type *elem; Var *vars, *last; Type *base; Type *impl[8]; int nimpl;
              Func *meth; int flags, prog, laid, declared; char *img; long tsize; char *timg; int b0, b1; Node *body;
              void (*native)(char *); char *inst; int ref, uni, star, wide; Type *next; };   /* inst: the one instance of a PROGRAM; ref: REFERENCE TO; uni: UNION; star: ARRAY[*]; wide: WSTRING */
struct Func { const char *low, *name; Var *vars, *last; Type *ret, *owner; Var *rv; int flags, prop, line; int b0, b1, s0, s1;
              Node *body, *set; long size; char *img; Func *next; };
struct Fr   { char *l, *self; };
struct Node { Val (*ev)(Node *, Fr *); void *(*ad)(Node *, Fr *); int (*ex)(Node *, Fr *); void (*st)(Node *, Fr *, Val);
              Type *t; Node *a, *b, *c, *d, **v; int n, isk, line, sl, op, virt; Val k; long off; Var *var; Func *f; Type *ct; Func *cf; int64_t *lab; int fx; };   /* fx: a library function that does something, so it may stand alone */

/* ---------- memory, errors, warnings ---------- */
static void **blocks; static int nblocks, cblocks;
static void *mem(long n) {
  void *p = calloc(1, n ? n : 1);
  if (nblocks == cblocks) blocks = realloc(blocks, (cblocks = cblocks * 2 + 64) * sizeof *blocks);
  return blocks[nblocks++] = p;
}
static char errmsg[400]; static int errline, exc, hard, intry;   /* exc: exception code of the last error for __CATCH; hard: __TRY cannot catch it */
enum { X_ACCESS = 0x51, X_BOUNDS = 0x101, X_DIV = 0x102, X_FPU = 0x150, X_FDIV = 0x152 };
static _Noreturn void fail(int line, const char *f, ...) {
  va_list a; va_start(a, f); vsnprintf(errmsg, sizeof errmsg, f, a); va_end(a); errline = line;
  if (!exc) exc = strstr(f, "division by zero") ? X_DIV : strstr(f, "array index") ? X_BOUNDS : strstr(f, "pointer") || strstr(f, "reference points") || strstr(f, "interface is") ? X_ACCESS : strstr(f, "not defined for") || strstr(f, "valid result") ? X_FPU : X_ACCESS;
#ifdef __wasm__
  js_fail();
#else
  longjmp(trap, 1);
#endif
}
static char warns[4000]; static int curline;
static void warn(const char *f, ...) {   /* each different warning is kept once */
  char b[240]; int n = snprintf(b, 40, "line %d: ", curline); va_list a; va_start(a, f); vsnprintf(b + n, sizeof b - n - 2, f, a); va_end(a); strcat(b, "\n");
  if (!strstr(warns, b) && strlen(warns) + strlen(b) < sizeof warns - 1) strcat(warns, b);
}
/* Names are stored once in lower case, so two names are equal if their pointers are equal. */
typedef struct Name { struct Name *next; char s[1]; } Name; static Name *names[512];
static const char *intern(const char *s, int n, int lower) {
  char b[128]; if (n > 127) n = 127; unsigned h = 0;
  for (int i = 0; i < n; i++) { b[i] = lower ? tolower((unsigned char)s[i]) : s[i]; h = h * 31 + b[i]; } b[n] = 0;
  for (Name *x = names[h & 511]; x; x = x->next) if (!strcmp(x->s, b)) return x->s;
  Name *x = mem(sizeof *x + n); strcpy(x->s, b); x->next = names[h & 511]; names[h & 511] = x; return x->s;
}
#define SYM(s) intern(s, sizeof(s) - 1, 1)

/* ---------- lexer ---------- */
enum { T_EOF, T_KW, T_ID, T_INT, T_REAL, T_STR, T_TIME, T_OP, T_SET, T_DATE, T_WSTR };
typedef struct { int k, line; const char *s, *low; Val v; int len; const char *lk; } Tok;   /* lk: the TcLinkTo attribute before it */
static const char *pendlk; static Tok *T; static int nT, cT, P;
static const char *KWS = " IF THEN ELSIF ELSE END_IF CASE OF END_CASE FOR TO BY DO END_FOR WHILE END_WHILE REPEAT UNTIL END_REPEAT EXIT CONTINUE RETURN VAR VAR_INPUT VAR_OUTPUT VAR_IN_OUT VAR_TEMP VAR_STAT VAR_INST VAR_GLOBAL VAR_EXTERNAL END_VAR CONSTANT PERSISTENT RETAIN AND OR XOR NOT MOD AND_THEN OR_ELSE TRUE FALSE ARRAY POINTER REFERENCE PROGRAM FUNCTION FUNCTION_BLOCK METHOD PROPERTY INTERFACE TYPE END_TYPE STRUCT END_STRUCT UNION END_UNION __TRY __CATCH __FINALLY __ENDTRY IMPLEMENTS EXTENDS ABSTRACT FINAL PUBLIC PRIVATE PROTECTED INTERNAL THIS SUPER END_PROGRAM END_FUNCTION END_FUNCTION_BLOCK END_METHOD END_PROPERTY END_INTERFACE AT ";
static int iskw(const char *up) { char b[140]; snprintf(b, sizeof b, " %s ", up); return strstr(KWS, b) != 0; }
static Tok *tok(int k, int line) {
  if (nT == cT) T = realloc(T, (cT = cT * 2 + 1024) * sizeof *T);
  Tok *t = &T[nT++]; memset(t, 0, sizeof *t); t->k = k; t->line = line; t->s = t->low = ""; t->lk = pendlk; pendlk = 0; return t;
}
static int64_t timelit(const char *s, int n, int line) {
  static const char *U[] = { "d", "h", "m", "s", "ms" }; static const double F[] = { 86400000, 3600000, 60000, 1000, 1 }, X[] = { 0, 24, 60, 60, 1000 };
  double o = 0; int last = -1, neg = 0, i = 0, parts = 0; if (n && s[0] == '-') neg = 1, i = 1;
  while (i < n) {
    char b[40]; int k = 0, u = -1; while (i < n && (isdigit((unsigned char)s[i]) || s[i] == '.' || s[i] == '_') && k < 39) { if (s[i] != '_') b[k++] = s[i]; i++; } b[k] = 0;
    char w[4]; int m = 0; while (i < n && isalpha((unsigned char)s[i]) && m < 3) w[m++] = tolower((unsigned char)s[i++]); w[m] = 0;
    for (int q = 0; q < 5; q++) if (!strcmp(U[q], w)) u = q;
    if (!k || u < 0) fail(line, "wrong time value %.*s (example: T#1S500MS)", n, s);
    if (u <= last) fail(line, "wrong order in time value %.*s", n, s);
    double v = atof(b); if (parts && v >= X[u]) fail(line, "time value %.*s: only the first part may be this large", n, s);
    last = u; parts++; o += v * F[u];
  }
  if (!parts) fail(line, "empty time value"); return (int64_t)(neg ? -o : o);
}
/* Days since 1970-01-01, and back. */
static int64_t daynum(int64_t y, int m, int d) { y -= m <= 2; int64_t e = (y >= 0 ? y : y - 399) / 400; int64_t o = y - e * 400, q = (153 * (m + (m > 2 ? -3 : 9)) + 2) / 5 + d - 1; return e * 146097 + o * 365 + o / 4 - o / 100 + q - 719468; }
static void daysplit(int64_t z, int *y, int *m, int *d) { z += 719468; int64_t e = z / 146097, o = z - e * 146097, r = (o - o / 1460 + o / 36524 - o / 146096) / 365, q = o - (365 * r + r / 4 - r / 100), k = (5 * q + 2) / 153; *d = q - (153 * k + 2) / 5 + 1; *m = k < 10 ? k + 3 : k - 9; *y = r + e * 400 + (*m <= 2); }
/* what: 0 DATE (seconds), 1 DT (seconds), 2 TOD (milliseconds) */
static int64_t datelit(const char *s, int n, int what, int line) {
  char b[64]; if (n > 63) n = 63; memcpy(b, s, n); b[n] = 0; int y = 1970, m = 1, d = 1, h = 0, i = 0, k = 0; double c = 0; const char *ex = what == 0 ? "D#2026-12-24" : what == 1 ? "DT#2026-12-24-07:30:00" : "TOD#07:30:00";
  int got = what == 0 ? sscanf(b, "%d-%d-%d%n", &y, &m, &d, &k) == 3 : what == 1 ? sscanf(b, "%d-%d-%d-%d:%d%n", &y, &m, &d, &h, &i, &k) == 5 : sscanf(b, "%d:%d%n", &h, &i, &k) == 2;
  if (got && what && b[k] == ':') { char *e; c = strtod(b + k + 1, &e); k = e - b; } static const int L[] = { 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31 };
  if (!got || b[k] || y < 1970 || y > 2106 || m < 1 || m > 12 || d < 1 || d > L[m - 1] + (m == 2 && ((y % 4 == 0 && y % 100) || y % 400 == 0)) || h < 0 || h > 23 || i < 0 || i > 59 || c < 0 || c >= 60) fail(line, "wrong date or time %s (example: %s)", b, ex);
  return what == 2 ? h * 3600000LL + i * 60000LL + (int64_t)(c * 1000 + .5) : daynum(y, m, d) * 86400 + h * 3600 + i * 60 + (int64_t)c;
}
static void lex(const char *s) {
  int line = 1; pendlk = 0;
  while (*s) {
    const char *b = s; unsigned char c = *s;
    if (c == '\n') { line++; s++; continue; } if (isspace(c)) { s++; continue; }
    if (c == '/' && s[1] == '/') {   /* the comment "---- Set ----" separates Get and Set of a property */
      while (*s && *s != '\n') s++; const char *q = b + 2; while (q < s && (*q == ' ' || *q == '-')) q++;
      if (q > b + 6 && !strncmp(q, "Set ", 4) && q[4] == '-') tok(T_SET, line); continue;
    }
    if (c == '(' && s[1] == '*') { int l0 = line; s += 2; while (*s && !(*s == '*' && s[1] == ')')) { if (*s == '\n') line++; s++; } if (!*s) fail(l0, "comment (* without *)"); s += 2; continue; }
    if (c == '{') {
      const char *e = strchr(s, '}'), *q = s; while (e && q < e && strncasecmp(q, "TcLinkTo", 8)) q++; if (e && q < e) { q = memchr(q + 8, '=', e - q - 8); const char *a = q ? memchr(q, '\'', e - q) : 0, *z = a ? memchr(a + 1, '\'', e - a - 1) : 0; if (z) { char *m = mem(z - a); memcpy(m, a + 1, z - a - 1); pendlk = m; } }
      while (*s && *s != '}') { if (*s == '\n') line++; s++; } if (*s) s++; continue; }
    if (c == '\'' || c == '"') {
      char w[256]; int n = 0; s++;
      while (*s && *s != c) {
        char d = *s++; if (d == '\n') fail(line, "text without closing %c", c);
        if (d == '$' && *s) { d = *s++; switch (d) { case 'N': case 'n': case 'L': case 'l': d = '\n'; break; case 'R': case 'r': d = '\r'; break; case 'T': case 't': d = '\t'; } }
        if (n < 255) w[n++] = d;
      }
      if (!*s) fail(line, "text without closing %c", c); s++; char *m = mem(n + 1); memcpy(m, w, n); Tok *t = tok(c == '"' ? T_WSTR : T_STR, line); t->s = m; t->len = n; continue;
    }
    if (isdigit(c)) {
      char w[80]; int n = 0; while ((isdigit((unsigned char)*s) || *s == '_') && n < 70) { if (*s != '_') w[n++] = *s; s++; }
      if (*s == '#') {
        w[n] = 0; int base = atoi(w); s++; if (base != 2 && base != 8 && base != 16) fail(line, "wrong number base %d#", base); uint64_t v = 0; int m = 0;
        for (; isalnum((unsigned char)*s) || *s == '_'; s++) { if (*s == '_') continue; int d = isdigit((unsigned char)*s) ? *s - '0' : tolower((unsigned char)*s) - 'a' + 10; if (d < 0 || d >= base) fail(line, "wrong digit '%c' in base %d number", *s, base); v = v * base + d; m++; }
        if (!m) fail(line, "number expected after %d#", base); tok(T_INT, line)->v.i = (int64_t)v; continue;
      }
      if (*s == '.' && isdigit((unsigned char)s[1])) {
        do w[n++] = *s++; while (isdigit((unsigned char)*s) && n < 70);
        if ((*s == 'e' || *s == 'E') && (isdigit((unsigned char)s[1]) || ((s[1] == '-' || s[1] == '+') && isdigit((unsigned char)s[2])))) { w[n++] = *s++; do w[n++] = *s++; while (isdigit((unsigned char)*s) && n < 78); }
        w[n] = 0; tok(T_REAL, line)->v.r = strtod(w, 0); continue;
      }
      w[n] = 0; tok(T_INT, line)->v.i = (int64_t)strtoull(w, 0, 10); continue;
    }
    if (isalpha(c) || c == '_') {
      while (isalnum((unsigned char)*s) || *s == '_') s++; int n = s - b; const char *low = intern(b, n, 1);
      if (*s == '#' && (low == SYM("t") || low == SYM("time") || low == SYM("ltime"))) {
        const char *q = ++s; if (*s == '-') s++; while (isalnum((unsigned char)*s) || *s == '_' || *s == '.') s++; tok(T_TIME, line)->v.i = timelit(q, s - q, line); continue;
      }
      if (*s == '#') {
        int w = low == SYM("d") || low == SYM("date") ? 0 : low == SYM("dt") || low == SYM("date_and_time") ? 1 : low == SYM("tod") || low == SYM("time_of_day") ? 2 : -1;
        if (w >= 0) { const char *q = ++s; while (isdigit((unsigned char)*s) || *s == '-' || *s == ':' || *s == '.') s++; Tok *t = tok(T_DATE, line); t->v.i = datelit(q, s - q, w, line); t->len = w; continue; }
      }
      char up[128]; int i; for (i = 0; low[i]; i++) up[i] = toupper((unsigned char)low[i]); up[i] = 0;
      Tok *t = tok(iskw(up) ? T_KW : T_ID, line); t->low = low; t->s = intern(b, n, 0);
      if (t->k == T_KW && strcmp(t->s, up)) fail(line, "write the keyword in capital letters: %s", up); continue;
    }
    static const char *O[] = { ":=", "=>", "<=", ">=", "<>", "..", 0 }; int n = 1; for (int i = 0; O[i]; i++) if (!strncmp(s, O[i], 2)) n = 2;
    if (c == '%') { while (isalnum((unsigned char)s[n]) || s[n] == '.' || s[n] == '*') n++; }
    else if (n == 1 && !strchr("+-*/=<>()[],;:.^#", c)) fail(line, "unexpected character '%c'", c);
    Tok *t = tok(T_OP, line); t->s = t->low = intern(s, n, 0); s += n;
  }
  tok(T_EOF, line)->s = "end of the code";
}
#define C (T[P])
static int is(const char *s) { return (C.k == T_KW || C.k == T_OP) && !strcasecmp(C.s, s); }
static int eat(const char *s) { if (is(s)) { P++; return 1; } return 0; }
static void need(const char *s) { if (!eat(s)) { int l = C.line; if (P && !strcmp(s, ";") ) l = T[P - 1].line; fail(l, "'%s' expected%s%s%s", s, C.k == T_EOF ? " before the end" : " before '", C.k == T_EOF ? "" : C.s, C.k == T_EOF ? "" : "'"); } }
static Tok *ident(void) { if (C.k != T_ID) fail(C.line, C.k == T_KW ? "'%s' is a keyword and cannot be a name" : "name expected, found '%s'", C.s); return &T[P++]; }

/* ---------- types ---------- */
static Type *types, *tBOOL, *tREAL, *tLREAL, *tTIME, *tLTIME, *tDATE, *tDT, *tTOD, *tWSTR, *tARG, *tEXC, *tAXIS, *tSTR, *tLIT, *tRLIT, *tVOID, *tDINT, *tINT, *tLINT, *glob;
static Func *funcs; static Type *mainprog;
static struct { const char *low; Type *t; } base[140]; static int nbase;
static Type *mkt(int kind, const char *name, int size) { Type *t = mem(sizeof *t); t->kind = kind; t->name = name; t->low = intern(name, strlen(name), 1); t->size = t->align = size; t->laid = size > 0; return t; }
static Type *bas(Type *t) { base[nbase].low = t->low; base[nbase++].t = t; return t; }
static Type *mki(const char *n, int bits, int sg) { Type *t = bas(mkt(K_INT, n, bits / 8)); t->bits = bits; t->sg = sg; t->hi = bits == 64 ? INT64_MAX : ((int64_t)1 << (bits - sg)) - 1; t->lo = sg ? -t->hi - 1 : 0; return t; }
static Type *mks(int len) { Type *t = mkt(K_STR, "STRING", 1); t->size = len + 1; t->align = 1; t->len = len; return t; }
static Type *mkw(int len) { Type *t = mkt(K_STR, "WSTRING", 1); t->size = 2 * (len + 1); t->align = 2; t->len = len; t->wide = 1; return t; }
static Var *addv(Var **h, Var **l, const char *name, Type *t, int sec) { Var *v = mem(sizeof *v); v->name = name; v->low = intern(name, strlen(name), 1); v->t = t; v->sec = sec; v->tok = -1; if (*l) (*l)->next = v; else *h = v; *l = v; return v; }
static Var *findv(Var *v, const char *low) { for (; v; v = v->next) if (v->low == low) return v; return 0; }
static Var *fieldof(Type *t, const char *low) { for (; t; t = t->base) { Var *v = findv(t->vars, low); if (v) return v; } return 0; }
static Func *methof(Type *t, const char *low) {
  for (Type *x = t; x; x = x->base) { for (Func *f = x->meth; f; f = f->next) if (f->low == low) return f; if (x->kind == K_IFACE) for (int i = 0; i < x->nimpl; i++) { Func *f = methof(x->impl[i], low); if (f) return f; } }
  return 0;
}
static Type *findt(const char *low) { for (int i = 0; i < nbase; i++) if (base[i].low == low) return base[i].t; for (Type *t = types; t; t = t->next) if (t->low == low) return t; return 0; }
static int has(Type *t, Type *i) { for (; t; t = t->base) { if (t == i) return 1; for (int k = 0; k < t->nimpl; k++) if (has(t->impl[k], i)) return 1; } return 0; }
static const char *tn(Type *t) { return t->kind == K_LIT ? "a whole number" : t->kind == K_RLIT ? "a decimal number" : t->kind == K_VOID ? "nothing" : t->name; }

/* native function blocks: the C structures below are their instances */
static int64_t now;
typedef struct { Type *h; uint8_t in, q, o; uint32_t pt, et; int64_t s; } Tim; typedef struct { Type *h; uint8_t clk, q, o; } Trg;
typedef struct { Type *h; uint8_t cu, cd, reset, load, q, qu, qd, o, p; uint16_t pv, cv; } Ctr; typedef struct { Type *h; uint8_t a, b, q; } Lat;
static void n_ton(char *m) { Tim *t = (void *)m; if (!t->in) { t->q = t->o = 0; t->et = 0; } else { if (!t->o) { t->o = 1; t->s = now; } t->et = now - t->s < t->pt ? now - t->s : t->pt; t->q = t->et >= t->pt; } }
static void n_tof(char *m) { Tim *t = (void *)m; if (t->in) { t->q = 1; t->et = 0; t->o = 0; } else if (t->q) { if (!t->o) { t->o = 1; t->s = now; } t->et = now - t->s < t->pt ? now - t->s : t->pt; if (t->et >= t->pt) t->q = 0; } }
static void n_tp(char *m) { Tim *t = (void *)m; if (t->in && !t->o && !t->q) { t->s = now; t->q = 1; } t->o = t->in; if (t->q) { t->et = now - t->s < t->pt ? now - t->s : t->pt; if (t->et >= t->pt) t->q = 0; } else if (!t->in) t->et = 0; }
static void n_rt(char *m) { Trg *t = (void *)m; t->q = t->clk && !t->o; t->o = t->clk; }
static void n_ft(char *m) { Trg *t = (void *)m; t->q = !t->clk && t->o; t->o = t->clk; }
static void n_ctu(char *m) { Ctr *c = (void *)m; if (c->reset) c->cv = 0; else if (c->cu && !c->o && c->cv < 65535) c->cv++; c->o = c->cu; c->q = c->cv >= c->pv; }
static void n_ctd(char *m) { Ctr *c = (void *)m; if (c->load) c->cv = c->pv; else if (c->cd && !c->o && c->cv) c->cv--; c->o = c->cd; c->q = c->cv == 0; }
static void n_ctud(char *m) { Ctr *c = (void *)m; int u = c->cu && !c->o, d = c->cd && !c->p; if (c->reset) c->cv = 0; else if (c->load) c->cv = c->pv; else if (u && !d && c->cv < 65535) c->cv++; else if (d && !u && c->cv) c->cv--; c->o = c->cu; c->p = c->cd; c->qu = c->cv >= c->pv; c->qd = c->cv == 0; }
static void n_sr(char *m) { Lat *l = (void *)m; l->q = l->a || (l->q && !l->b); }
static void n_rs(char *m) { Lat *l = (void *)m; l->q = !l->b && (l->a || l->q); }
static Type *nat(const char *n, long size, void (*f)(char *)) { Type *t = bas(mkt(K_FB, n, 8)); t->size = size; t->align = 8; t->laid = 1; t->native = f; t->img = mem(size); *(Type **)t->img = t; return t; }
static void nf(Type *t, const char *n, Type *ty, int sec, long off) { addv(&t->vars, &t->last, n, ty, sec)->off = off; }

/* ---------- running: small helpers ---------- */
#define STACK (4 << 20)
#define HEAP (1 << 20)
/* The places where variables are. A pointer may only lead into one of them. */
typedef struct { char *p; long n; int keep; } Reg; static Reg *regs; static int nregs, cregs, lastreg;
static void region(char *p, long n, int keep) { if (nregs == cregs) regs = realloc(regs, (cregs = cregs * 2 + 16) * sizeof *regs); regs[nregs++] = (Reg){ p, n, keep }; }
/* Memory for __NEW: a chain of pieces (size, used). It is one region, so the debugger can copy it. */
typedef struct { long n, used; } Hd; static char *heap; static int heapreg;
static char *hnew(long n) { n = (n + 15) & ~15L; for (long o = 0; o < HEAP; ) { Hd *h = (Hd *)(heap + o); if (!h->used) { Hd *x; while ((char *)(x = (Hd *)((char *)h + 16 + h->n)) < heap + HEAP && !x->used) h->n += 16 + x->n; if (h->n >= n) { if (h->n >= n + 32) { x = (Hd *)((char *)h + 16 + n); x->n = h->n - n - 16; x->used = 0; h->n = n; } h->used = 1; memset(heap + o + 16, 0, n); return heap + o + 16; } } o += 16 + h->n; } return 0; }
static int hold(const char *p, long n) { for (long o = 0; o < HEAP; ) { Hd *h = (Hd *)(heap + o); if (p >= heap + o && p < heap + o + 16 + h->n) return h->used && p >= heap + o + 16 && p + n <= heap + o + 16 + h->n; o += 16 + h->n; } return 0; }
static int okptr(const char *p, long n) {
  if (lastreg < nregs && p >= regs[lastreg].p && p + n <= regs[lastreg].p + regs[lastreg].n) return lastreg != heapreg || hold(p, n);
  for (int i = 0; i < nregs; i++) if (p >= regs[i].p && p + n <= regs[i].p + regs[i].n) { lastreg = i; return i != heapreg || hold(p, n); } return 0;
}
static int istype(Type *t) { for (int i = 0; i < nbase; i++) if (base[i].t == t) return 1; for (Type *x = types; x; x = x->next) if (x == t) return 1; return 0; }
#define TEXT (1 << 18)
static char *stk, *txt; static long sp, tp;
static char *text(const char *s, int n) { if (n > 1020) n = 1020; if (n < 0) n = 0; if (tp + n + 1 > TEXT) fail(curline, "too much text in one statement"); char *p = txt + tp; memmove(p, s, n); p[n] = 0; tp += n + 1; return p; }
static int64_t wrap(Type *t, int64_t v) {
  if (t->bits == 64) return v; if (v >= t->lo && v <= t->hi) return v; warn("%lld does not fit into %s", (long long)v, t->name);
  uint64_t u = (uint64_t)v & (((uint64_t)1 << t->bits) - 1); return t->sg && (int64_t)u > t->hi ? (int64_t)u - ((int64_t)1 << t->bits) : (int64_t)u;
}
/* WSTRING is stored as UTF-16, two bytes for each letter as in TwinCAT, and used as UTF-8 while calculating. */
static int u8next(const char **s) { const unsigned char *p = (const unsigned char *)*s; int c = *p++, k = c < 0x80 ? 0 : c < 0xE0 ? 1 : c < 0xF0 ? 2 : 3; c &= k ? 0x3F >> k : 0x7F; while (k-- && (*p & 0xC0) == 0x80) c = c << 6 | (*p++ & 0x3F); *s = (const char *)p; return c; }
static void wput(char *p, const char *s, int len) { uint16_t *w = (uint16_t *)p; int n = 0; while (*s) { int c = u8next(&s); if (n + (c > 0xFFFF) >= len) break; if (c > 0xFFFF) { c -= 0x10000; w[n++] = 0xD800 | c >> 10; w[n++] = 0xDC00 | (c & 0x3FF); } else w[n++] = c; } w[n] = 0; }
static int wget(const char *p, int len, char *b) { const uint16_t *w = (const uint16_t *)p; int o = 0; for (int i = 0; i < len && w[i]; i++) { int c = w[i]; if (c >= 0xD800 && c < 0xDC00 && i + 1 < len) c = 0x10000 + ((c & 0x3FF) << 10 | (w[++i] & 0x3FF)); if (c < 0x80) b[o++] = c; else if (c < 0x800) { b[o++] = 0xC0 | c >> 6; b[o++] = 0x80 | (c & 63); } else if (c < 0x10000) { b[o++] = 0xE0 | c >> 12; b[o++] = 0x80 | (c >> 6 & 63); b[o++] = 0x80 | (c & 63); } else { b[o++] = 0xF0 | c >> 18; b[o++] = 0x80 | (c >> 12 & 63); b[o++] = 0x80 | (c >> 6 & 63); b[o++] = 0x80 | (c & 63); } } b[o] = 0; return o; }
static void store(Type *t, char *p, Val v) {
  switch (t->kind) {
  case K_BOOL: *(uint8_t *)p = v.i != 0; break;
  case K_INT: { int64_t x = wrap(t, v.i); switch (t->size) { case 1: *(int8_t *)p = x; break; case 2: *(int16_t *)p = x; break; case 4: *(int32_t *)p = x; break; default: *(int64_t *)p = x; } break; }
  case K_ENUM: switch (t->size) { case 1: *(int8_t *)p = v.i; break; case 2: *(int16_t *)p = v.i; break; case 4: *(int32_t *)p = v.i; break; default: *(int64_t *)p = v.i; } break;
  case K_DATE: *(uint32_t *)p = v.i; break;
  case K_REAL: if (t->size == 4) *(float *)p = v.r; else *(double *)p = v.r; break;
  case K_TIME: if (t->size == 4) *(uint32_t *)p = v.i; else *(int64_t *)p = v.i; break;
  case K_STR: { if (t->wide) { wput(p, v.p, t->len); break; } int n = strlen(v.p); if (n > t->len) n = t->len; memmove(p, v.p, n); p[n] = 0; break; }
  case K_IFACE: case K_PTR: *(void **)p = v.p; break;
  default: memmove(p, v.p, t->size);
  }
}
static char *wtext(const char *p, int len) { if (tp + 3L * len + 4 > TEXT) fail(curline, "too much text in one statement"); char *b = txt + tp; tp += wget(p, len, b) + 1; return b; }
static Val load(Type *t, char *p) {
  Val v; v.i = 0;
  switch (t->kind) {
  case K_BOOL: v.i = *(uint8_t *)p != 0; break;
  case K_INT: case K_ENUM: if (t->sg) switch (t->size) { case 1: v.i = *(int8_t *)p; break; case 2: v.i = *(int16_t *)p; break; case 4: v.i = *(int32_t *)p; break; default: v.i = *(int64_t *)p; }
    else switch (t->size) { case 1: v.i = *(uint8_t *)p; break; case 2: v.i = *(uint16_t *)p; break; case 4: v.i = *(uint32_t *)p; break; default: v.i = *(int64_t *)p; } break;
  case K_DATE: v.i = *(uint32_t *)p; break;
  case K_REAL: v.r = t->size == 4 ? *(float *)p : *(double *)p; break;
  case K_TIME: v.i = t->size == 4 ? *(uint32_t *)p : *(int64_t *)p; break;
  case K_IFACE: case K_PTR: v.p = *(void **)p; break;
  case K_STR: v.p = t->wide ? wtext(p, t->len) : p; break;
  default: v.p = p;
  }
  return v;
}

/* ---------- node functions: values ---------- */
#define EV(n) static Val n(Node *n_, Fr *f)
#define N n_
#define A (N->a->ev(N->a, f))
#define B (N->b->ev(N->b, f))
#define I_(e) return (Val){ .i = (e) }
#define R_(e) return (Val){ .r = (e) }
EV(e_k) { return N->k; }
static void *a_loc(Node *n, Fr *f) { return f->l + n->off; }
static void *a_self(Node *n, Fr *f) { return f->self + n->off; }
static void *a_abs(Node *n, Fr *f) { (void)f; return n->k.p; }
static void *a_locref(Node *n, Fr *f) { return *(void **)(f->l + n->off); }
static void *a_selfref(Node *n, Fr *f) { return *(void **)(f->self + n->off); }
static void *a_this(Node *n, Fr *f) { (void)n; return f->self; }
static void *a_fld(Node *n, Fr *f) { return (char *)n->a->ad(n->a, f) + n->off; }
static void *a_deref(Node *n, Fr *f) {
  void *p = n->a->ev(n->a, f).p; Type *t = n->a->t; if (!p) fail(n->line, t->kind == K_IFACE ? "the interface is empty (0)" : t->ref ? "the reference points to nothing, assign it with REF= first" : "the pointer is 0");
  if (!okptr(p, t->kind == K_IFACE ? 8 : n->t->size)) fail(n->line, "the %s leads to a place where no variable is", t->kind == K_IFACE ? "interface is broken, it" : t->ref ? "reference points outside, it" : "pointer"); return p;
}
static void *a_pidx(Node *n, Fr *f) { char *p = n->a->ev(n->a, f).p; if (!p) fail(n->line, "the pointer is 0"); p += n->v[0]->ev(n->v[0], f).i * n->off; if (!okptr(p, n->t->size)) fail(n->line, "the pointer leads to a place where no variable is"); return p; }
/* ARRAY[*]: behind the address stand the limits of the array that was handed over */
typedef struct { void *p; int64_t pad, lo[4], hi[4]; } Star; static Star *starof(Node *v, Fr *f) { return (Star *)((v->op ? f->l : f->self) + v->off); }
static void *a_idxs(Node *n, Fr *f) {
  Star *d = starof(n->a, f); int64_t o = 0; if (!d->p) fail(n->line, "the array is missing");
  for (int i = 0; i < n->n; i++) { int64_t v = n->v[i]->ev(n->v[i], f).i; if (v < d->lo[i] || v > d->hi[i]) fail(n->line, "array index %lld is outside %lld..%lld", (long long)v, (long long)d->lo[i], (long long)d->hi[i]); o = o * (d->hi[i] - d->lo[i] + 1) + v - d->lo[i]; }
  return (char *)d->p + o * n->off;
}
static void *a_idx(Node *n, Fr *f) {
  Type *t = n->a->t; int64_t o = 0;
  for (int i = 0; i < n->n; i++) { int64_t v = n->v[i]->ev(n->v[i], f).i; if (v < t->dl[i] || v > t->dh[i]) fail(n->line, "array index %lld is outside %lld..%lld", (long long)v, (long long)t->dl[i], (long long)t->dh[i]); o = o * (t->dh[i] - t->dl[i] + 1) + v - t->dl[i]; }
  return (char *)n->a->ad(n->a, f) + o * n->off;
}
EV(e_mem) { return load(N->t, N->ad(N, f)); }
EV(e_bool) { I_(*(uint8_t *)N->ad(N, f) != 0); }
EV(e_i16) { I_(*(int16_t *)N->ad(N, f)); }
EV(e_i32) { I_(*(int32_t *)N->ad(N, f)); }
EV(e_f64) { R_(*(double *)N->ad(N, f)); }
EV(e_addr) { return (Val){ .p = N->ad(N, f) }; }
EV(e_adr) { return (Val){ .p = N->a->ad(N->a, f) }; }
EV(e_bound) { Star *d = starof(N->a, f); int64_t k = N->b->ev(N->b, f).i; if (k < 1 || k > N->a->t->nd) fail(N->line, "this array has %d dimension%s", N->a->t->nd, N->a->t->nd == 1 ? "" : "s"); I_(N->op ? d->hi[k - 1] : d->lo[k - 1]); }
static void s_mem(Node *n, Fr *f, Val v) { store(n->t, n->ad(n, f), v); }
EV(e_bit) { I_((uint64_t)A.i >> N->off & 1); }
static void s_bit(Node *n, Fr *f, Val v) { uint64_t x = n->a->ev(n->a, f).i, m = (uint64_t)1 << n->off; x = v.i ? x | m : x & ~m; Type *t = n->a->t; if (t->sg && t->bits < 64 && (int64_t)x > t->hi) x -= (uint64_t)1 << t->bits; n->a->st(n->a, f, (Val){ .i = (int64_t)x }); }
EV(e_dsub) { int64_t v = A.i - B.i; if (N->op) v *= 1000; if (v < 0) { curline = N->line; warn("a TIME went below 0"); } I_(v); }
EV(e_dadd) { int64_t a = A.i, b = B.i; if (N->op) b = -b; if (N->t == tTOD) { a = (a + b) % 86400000; I_(a < 0 ? a + 86400000 : a); } I_(a + b / 1000); }
EV(e_padd) { char *p = A.p; I_((int64_t)(intptr_t)(p + (N->op ? -B.i : B.i))); }
EV(e_i2r) { R_((double)A.i); }
EV(e_add) { I_((int64_t)((uint64_t)A.i + (uint64_t)B.i)); }
EV(e_sub) { I_((int64_t)((uint64_t)A.i - (uint64_t)B.i)); }
EV(e_subu) { int64_t v = A.i - B.i; if (v < 0) { curline = N->line; warn(N->t->kind == K_TIME ? "a TIME went below 0" : "a value without sign (%s) went below 0", tn(N->t)); } I_(v); }
EV(e_mul) { I_((int64_t)((uint64_t)A.i * (uint64_t)B.i)); }
#define U64 (N->t->kind == K_INT && N->t->bits == 64 && !N->t->sg)
EV(e_div) { int64_t a = A.i, b = B.i; if (!b) fail(N->line, "division by zero"); if (U64) I_((int64_t)((uint64_t)a / (uint64_t)b)); if (b == -1) I_((int64_t)(0 - (uint64_t)a)); I_(a / b); }
EV(e_mod) { int64_t a = A.i, b = B.i; if (!b) fail(N->line, "division by zero"); if (U64) I_((int64_t)((uint64_t)a % (uint64_t)b)); if (b == -1) I_(0); I_(a % b); }
EV(e_neg) { I_((int64_t)(0 - (uint64_t)A.i)); }
EV(e_radd) { R_(A.r + B.r); } EV(e_rsub) { R_(A.r - B.r); } EV(e_rmul) { R_(A.r * B.r); } EV(e_rneg) { R_(-A.r); }
EV(e_rdiv) { double a = A.r, b = B.r; if (b == 0) { exc = X_FDIV; fail(N->line, "division by zero"); } R_(a / b); }
EV(e_and) { int64_t a = A.i, b = B.i; I_(a & b); } EV(e_or) { int64_t a = A.i, b = B.i; I_(a | b); } EV(e_xor) { I_(A.i ^ B.i); }
EV(e_andt) { I_(A.i ? B.i : 0); } EV(e_orel) { I_(A.i ? 1 : B.i); }
EV(e_notb) { I_(!A.i); } EV(e_noti) { int64_t v = ~A.i; if (!N->t->sg && N->t->bits < 64) v &= N->t->hi; I_(v); }
#define CMP(nm, op) EV(e_##nm) { I_(A.i op B.i); } EV(e_r##nm) { I_(A.r op B.r); } EV(e_u##nm) { I_((uint64_t)A.i op (uint64_t)B.i); } EV(e_s##nm) { const char *a = A.p, *b = B.p; I_(strcmp(a, b) op 0); }
CMP(eq, ==) CMP(ne, !=) CMP(lt, <) CMP(gt, >) CMP(le, <=) CMP(ge, >=)
EV(e_peq) { I_(A.p == B.p); } EV(e_pne) { I_(A.p != B.p); }
/* standard functions */
#define X(i) (N->v[i]->ev(N->v[i], f))
EV(e_min) { int64_t m = X(0).i; for (int i = 1; i < N->n; i++) { int64_t v = X(i).i; if (v < m) m = v; } I_(m); }
EV(e_max) { int64_t m = X(0).i; for (int i = 1; i < N->n; i++) { int64_t v = X(i).i; if (v > m) m = v; } I_(m); }
EV(e_rmin) { double m = X(0).r; for (int i = 1; i < N->n; i++) { double v = X(i).r; if (v < m) m = v; } R_(m); }
EV(e_rmax) { double m = X(0).r; for (int i = 1; i < N->n; i++) { double v = X(i).r; if (v > m) m = v; } R_(m); }
EV(e_lim) { int64_t a = X(0).i, v = X(1).i, b = X(2).i; if (v < a) v = a; I_(v < b ? v : b); }
EV(e_rlim) { double a = X(0).r, v = X(1).r, b = X(2).r; if (v < a) v = a; R_(v < b ? v : b); }
EV(e_sel) { return X(0).i ? X(2) : X(1); }
EV(e_mux) { int64_t k = X(0).i; if (k < 0) k = 0; if (k > N->n - 2) k = N->n - 2; return X(1 + k); }
EV(e_abs) { int64_t v = X(0).i; I_(v < 0 ? -v : v); } EV(e_rabs) { R_(fabs(X(0).r)); }
enum { F_SQRT, F_SIN, F_COS, F_TAN, F_ASIN, F_ACOS, F_ATAN, F_LN, F_LOG, F_EXP };
EV(e_math) {
  double x = X(0).r, y = 0;
  switch (N->op) { case F_SQRT: y = sqrt(x); break; case F_SIN: y = sin(x); break; case F_COS: y = cos(x); break; case F_TAN: y = tan(x); break; case F_ASIN: y = asin(x); break; case F_ACOS: y = acos(x); break; case F_ATAN: y = atan(x); break; case F_LN: y = log(x); break; case F_LOG: y = log10(x); break; case F_EXP: y = exp(x); }
  if (!isfinite(y)) fail(N->line, "this function is not defined for %g", x); R_(y);
}
EV(e_expt) { double a = X(0).r, b = X(1).r, y = pow(a, b); if (!isfinite(y)) fail(N->line, "EXPT(%g, %g) has no valid result", a, b); R_(y); }
EV(e_trunc) { I_(wrap(N->t, (int64_t)trunc(X(0).r))); }
EV(e_shift) {
  int b = N->t->bits; uint64_t m = b == 64 ? ~(uint64_t)0 : ((uint64_t)1 << b) - 1, v = (uint64_t)X(0).i & m; int64_t k = X(1).i; if (k < 0) fail(N->line, "negative shift");
  if (N->op < 2) { if (k >= b) I_(0); I_((int64_t)(N->op ? v >> k : v << k & m)); } k %= b; if (!k) I_((int64_t)v);
  I_((int64_t)((N->op == 2 ? v << k | v >> (b - k) : v >> k | v << (b - k)) & m));
}
enum { G_LEN, G_LEFT, G_RIGHT, G_MID, G_CONCAT, G_FIND, G_INSERT, G_DELETE, G_REPLACE };
static long u8at(const char *s, int n, int64_t k) { const char *p = s; while (k-- > 0 && p < s + n) u8next(&p); return p - s; }
static int clampi(int64_t v, int lo, int hi) { return v < lo ? lo : v > hi ? hi : (int)v; }
EV(e_str) {
  const char *s = X(0).p; int n = strlen(s);
  if (N->virt) {   /* WLEN, WLEFT ...: count letters, not bytes */
    int c = 0; for (const char *p = s; *p; c++) u8next(&p); char b[1600]; const char *ins = ""; int64_t pos = c, del = 0;
    switch (N->op) {
    case G_LEN: I_(c);
    case G_LEFT: return (Val){ .p = text(s, u8at(s, n, clampi(X(1).i, 0, c))) };
    case G_RIGHT: { long o = u8at(s, n, c - clampi(X(1).i, 0, c)); return (Val){ .p = text(s + o, n - o) }; }
    case G_MID: { int64_t l = X(1).i, p = X(2).i; if (p < 1 || p > c || l < 1) return (Val){ .p = text("", 0) }; long o = u8at(s, n, p - 1); return (Val){ .p = text(s + o, u8at(s + o, n - o, l)) }; }
    case G_FIND: { const char *q = X(1).p, *r = strstr(s, q); if (!r) I_(0); int k = 1; for (const char *p = s; p < r; k++) u8next(&p); I_(k); }
    case G_CONCAT: ins = X(1).p; break; case G_INSERT: ins = X(1).p; pos = clampi(X(2).i, 0, c); break;
    case G_DELETE: del = X(1).i; pos = clampi(X(2).i - 1, 0, c); break; case G_REPLACE: ins = X(1).p; del = X(2).i; pos = clampi(X(3).i - 1, 0, c); break;
    }
    long o = u8at(s, n, pos), e = o + u8at(s + o, n - o, del < 0 ? 0 : del); int m = snprintf(b, sizeof b, "%.*s%s%s", (int)o, s, ins, s + e); return (Val){ .p = text(b, m) };
  }
  switch (N->op) {
  case G_LEN: I_(n);
  case G_LEFT: return (Val){ .p = text(s, clampi(X(1).i, 0, n)) };
  case G_RIGHT: { int k = clampi(X(1).i, 0, n); return (Val){ .p = text(s + n - k, k) }; }
  case G_MID: { int64_t l = X(1).i, p = X(2).i; if (p < 1 || p > n || l < 1) return (Val){ .p = text("", 0) }; return (Val){ .p = text(s + p - 1, clampi(l, 0, n - (int)p + 1)) }; }
  case G_FIND: { const char *q = X(1).p, *r = strstr(s, q); I_(r ? r - s + 1 : 0); }
  }
  char b[1024]; int del = 0, pos = n; const char *ins = "";
  if (N->op == G_CONCAT) ins = X(1).p;
  if (N->op == G_INSERT) { ins = X(1).p; pos = clampi(X(2).i, 0, n); }
  if (N->op == G_DELETE) { del = clampi(X(1).i, 0, n); pos = clampi(X(2).i - 1, 0, n); }
  if (N->op == G_REPLACE) { ins = X(1).p; del = clampi(X(2).i, 0, n); pos = clampi(X(3).i - 1, 0, n); }
  if (del > n - pos) del = n - pos; int m = snprintf(b, sizeof b, "%.*s%s%s", pos, s, ins, s + pos + del); if (m > 255) m = 255; return (Val){ .p = text(b, m) };
}
static int fmtreal(char *b, int n, double v, int max) { for (int p = 1; p <= max; p++) { snprintf(b, n, "%.*g", p, v); double w = strtod(b, 0); if (max < 10 ? (float)w == (float)v : w == v) break; } if (!strpbrk(b, ".en")) strncat(b, ".0", n - strlen(b) - 1); return strlen(b); }
EV(e_conv) {   /* A_TO_B and TO_B */
  Type *s = N->a->t, *d = N->t; Val v = A; curline = N->line; char b[64];
  if (s->kind == K_DATE || d->kind == K_DATE) {
    if (d->kind == K_STR) { int y, m, q; int64_t x = v.i; daysplit(x / 86400, &y, &m, &q); int k = x % 86400, n = s == tDATE ? snprintf(b, 64, "D#%d-%02d-%02d", y, m, q) : s == tDT ? snprintf(b, 64, "DT#%d-%02d-%02d-%02d:%02d:%02d", y, m, q, k / 3600, k / 60 % 60, k % 60) : snprintf(b, 64, x % 1000 ? "TOD#%02d:%02d:%02d.%03d" : "TOD#%02d:%02d:%02d", (int)(x / 3600000), (int)(x / 60000 % 60), (int)(x / 1000 % 60), (int)(x % 1000)); return (Val){ .p = text(b, n) }; }
    if (s == tDT && d == tDATE) I_(v.i / 86400 * 86400); if (s == tDT && d == tTOD) I_(v.i % 86400 * 1000); if (d->kind == K_INT) I_(wrap(d, v.i)); if (d->kind == K_REAL) R_((double)v.i); return v;
  }
  if (s->kind == K_STR) {
    if (d->kind == K_STR) return v; if (d->kind == K_REAL) R_(strtod(v.p, 0)); if (d->kind == K_BOOL) I_(!strcasecmp(v.p, "TRUE") || !strcmp(v.p, "1")); I_(d->kind == K_INT ? wrap(d, strtoll(v.p, 0, 10)) : strtoll(v.p, 0, 10));
  }
  int sr = s->kind == K_REAL || s->kind == K_RLIT;
  if (d->kind == K_STR) {
    int n = s->kind == K_BOOL ? snprintf(b, 64, v.i ? "TRUE" : "FALSE") : sr ? fmtreal(b, 64, v.r, s->size == 4 ? 9 : 17) : s->kind == K_TIME ? snprintf(b, 64, "T#%lldms", (long long)v.i) : snprintf(b, 64, "%lld", (long long)v.i); return (Val){ .p = text(b, n) };
  }
  if (d->kind == K_REAL) { double x = sr ? v.r : (double)v.i; R_(d->size == 4 ? (float)x : x); }
  if (sr) { if (d->kind == K_BOOL) I_(v.r != 0); if (fabs(v.r) > 9e18) { warn("%g does not fit into %s", v.r, d->name); I_(0); } v.i = (int64_t)(v.r < 0 ? -floor(.5 - v.r) : floor(v.r + .5)); }
  if (d->kind == K_BOOL) I_(v.i != 0); if (d->kind == K_INT) I_(wrap(d, v.i)); return v;
}

/* ---------- debugger ----------
 * The code runs inside nested C calls, so a cycle cannot simply be left in the middle and continued. Instead, all data is
 * copied before the cycle. To stop at statement 7 the cycle runs until there and is then left like after an error. To go on,
 * the copy is put back and the cycle runs again, now until statement 8. The same start always gives the same way, and
 * values that the user changed while the program stood still are changed again at the same statement. */
#define MAXDEPTH 400
typedef struct { Type *fb; Func *f; char *l, *self; int line, set; } Dfr;
typedef struct Poke { struct Poke *next; int64_t at; char *p; long n; char *d; } Poke;
enum { D_GO, D_IN, D_OVER, D_OUT };
static int dbg, dmode, dhold, ddepth, dtop, dline, dlast, ndl, dl_; static int64_t dcount, dpos, dnow; static Dfr dfr[MAXDEPTH + 2];
static char *dsave, *dobj, *dstmt, *dbp; static long dsz; static Poke *pokes, *pokel;   /* dstmt: lines with a statement, dbp: lines with a breakpoint */
static void dframe(int k, Type *fb, Func *f, char *l, char *self, int set) { dfr[k].fb = fb; dfr[k].f = f; dfr[k].l = l; dfr[k].self = self; dfr[k].set = set; dfr[k].line = 0; }
static void hook(int line, int depth) {
  dcount++; for (; pokel && pokel->at <= dcount; pokel = pokel->next) memcpy(pokel->p, pokel->d, pokel->n);
  int same = line == dlast && depth == dl_; dlast = line; dl_ = depth; dfr[depth].line = line; if (dcount <= dpos) return;
  if (dmode == D_IN || (dmode == D_OVER && depth <= ddepth) || (dmode == D_OUT && depth < ddepth) || (!same && line < ndl && dbp[line])) { dpos = dcount; ddepth = dtop = depth; dline = line; dhold = 1; fail(line, "stopped"); }
}

/* ---------- node functions: calls ---------- */
enum { NEXT, EXIT, CONT, RET };
static int runbody(Node *b, Fr *f) { return b ? b->ex(b, f) : 0; }
static int depth; static long loopsum;
static void tick(int line) { if (++loopsum > 20000000) { hard = 1; fail(line, "this cycle does not come to an end: endless loop?"); }; }
static char *push(long n) { n = (n + 15) & ~15L; if (sp + n > STACK) fail(curline, "too many nested calls (endless recursion?)"); char *p = stk + sp; sp += n; return p; }
static void args(Node *n, Fr *f, char *dst) {   /* v = triples: parameter, value */
  for (int i = 0; i < n->n; i++) { Node *a = n->v[i]; if (a->op == S_IN) { Val v = a->a->ev(a->a, f); curline = n->line; store(a->var->t, dst + a->var->off, v); } else if (a->op == S_INOUT) {
    if (a->var->t->star) { Star *d = (Star *)(dst + a->var->off); if (a->a->t->star) *d = *starof(a->a, f); else { d->p = a->a->ad(a->a, f); memcpy(d->lo, a->a->t->dl, sizeof d->lo); memcpy(d->hi, a->a->t->dh, sizeof d->hi); } }
    else *(void **)(dst + a->var->off) = a->a->ad(a->a, f); } }
}
static void outs(Node *n, Fr *f, char *src) { for (int i = 0; i < n->n; i++) { Node *a = n->v[i]; if (a->op == S_OUT) a->a->st(a->a, f, load(a->var->t, src + a->var->off)); } }
EV(e_call) {
  long s0 = sp; Func *fn = N->f; char *self = 0;
  if (N->a) {
    self = N->a->ad(N->a, f);
    if (N->virt) { Type *t = *(Type **)self; if (t != N->ct) { if (!istype(t)) fail(N->line, "the interface is broken: its object was overwritten"); N->ct = t; N->cf = methof(t, fn->low); } fn = N->cf; }
  }
  if (++depth > MAXDEPTH) fail(N->line, "%s: too many nested calls, does it call itself forever?", fn->name);
  char *l = push(fn->size); memcpy(l, fn->img, fn->size); args(N, f, l); if (!fn->body) fail(N->line, "%s has no code", fn->name);
  if (dbg) dframe(depth, 0, fn, l, self, 0); Fr g = { l, self }; runbody(fn->body, &g); depth--; curline = N->line; outs(N, f, l);
  Val v; v.i = 0; if (fn->ret) { v = load(fn->ret, l + fn->rv->off); if (fn->ret->kind == K_STR) v.p = text(v.p, strlen(v.p)); } sp = s0; return v;
}
static void s_prop(Node *n, Fr *f, Val v) {
  long s0 = sp; char *self = n->a->ad(n->a, f); Func *fn = n->virt ? methof(*(Type **)self, n->f->low) : n->f; if (++depth > MAXDEPTH) fail(n->line, "%s: too many nested calls", fn->name); if (!fn->set) fail(n->line, "the property %s has no Set", fn->name);
  char *l = push(fn->size); memcpy(l, fn->img, fn->size); store(fn->ret, l + fn->rv->off, v); if (dbg) dframe(depth, 0, fn, l, self, 1); Fr g = { l, self }; runbody(fn->set, &g); sp = s0; depth--;
}
static void runfb(Type *t, char *self) {
  if (t->native) { t->native(self); return; } if (++depth > MAXDEPTH) fail(curline, "%s: too many nested calls", t->name); long s0 = sp; char *l = push(t->tsize); if (t->tsize) memcpy(l, t->timg, t->tsize); if (dbg) dframe(depth, t, 0, l, self, 0); Fr g = { l, self }; runbody(t->body, &g); sp = s0; depth--;
}
EV(e_fb) { char *self = N->a->ad(N->a, f); args(N, f, self); runfb(N->ct ? N->ct : N->a->t, self); outs(N, f, self); I_(0); }

/* ---------- node functions: statements ---------- */
#define EX(n) static int n(Node *n_, Fr *f)
EX(x_block) { for (int i = 0; i < N->n; i++) { Node *s = N->v[i]; if (dbg) hook(s->sl, depth); int r = s->ex(s, f); if (r) return r; } return 0; }
EX(x_asg) { long t0 = tp; Val v = B; curline = N->line; N->a->st(N->a, f, v); tp = t0; return 0; }
EX(x_set) { if (B.i) N->a->st(N->a, f, (Val){ .i = N->op }); return 0; }
EX(x_expr) { long t0 = tp; A; tp = t0; return 0; }
EX(x_if) { for (int i = 0; i + 1 < N->n; i += 2) { long t0 = tp; int64_t c = X(i).i; tp = t0; if (c) return N->v[i + 1]->ex(N->v[i + 1], f); } return N->b ? N->b->ex(N->b, f) : 0; }
EX(x_case) { int64_t v = A.i; for (int i = 0; i < N->n; i++) if (v >= N->lab[3 * i] && v <= N->lab[3 * i + 1]) { Node *b = N->v[N->lab[3 * i + 2]]; return b->ex(b, f); } return N->b ? N->b->ex(N->b, f) : 0; }
EX(x_for) {
  Node *v = N->a; curline = N->line; v->st(v, f, B); int64_t by = N->d ? N->d->ev(N->d, f).i : 1; if (!by) fail(N->line, "FOR with BY 0 never ends"); Node *body = N->v[0];
  for (;;) {
    int64_t x = v->ev(v, f).i, e = N->c->ev(N->c, f).i; if (by > 0 ? x > e : x < e) return 0;
    tick(N->line); int r = body->ex(body, f); if (r == EXIT) return 0; if (r == RET) return r;
    x = v->ev(v, f).i + by; if (x < v->t->lo || x > v->t->hi) fail(N->line, "the FOR variable overflows %s: endless loop", v->t->name); v->st(v, f, (Val){ .i = x }); if (dbg) hook(N->sl, depth);
  }
}
EX(x_while) { Node *b = N->v[0]; for (;;) { if (!A.i) return 0; tick(N->line); int r = b->ex(b, f); if (r == EXIT) return 0; if (r == RET) return r; if (dbg) hook(N->sl, depth); } }
EX(x_repeat) { Node *b = N->v[0]; for (;;) { tick(N->line); int r = b->ex(b, f); if (r == EXIT) return 0; if (r == RET) return r; if (dbg) hook(N->op, depth); if (A.i) return 0; } }
EX(x_jump) { (void)f; return N->op; }
/* __TRY: an error inside comes back here. What was running is taken back to the state before. */
static int guarded(Node *b, Fr *f) {
#ifdef __wasm__
  return js_attempt(b, f);
#else
  jmp_buf old; memcpy(old, trap, sizeof old); int r; if (setjmp(trap)) r = -1; else r = b->ex(b, f); memcpy(trap, old, sizeof old); return r;
#endif
}
EX(x_try) {
  int d0 = depth, r; long s0 = sp, t0 = tp; exc = 0; r = guarded(N->v[0], f);
  if (r < 0) {
    if (dhold || hard) { char m[400]; memcpy(m, errmsg, 400); fail(errline, "%s", m); }
    depth = d0; sp = s0; tp = t0; Val e = { .i = exc }; exc = 0; errmsg[0] = 0; if (N->a) N->a->st(N->a, f, e); r = N->b ? N->b->ex(N->b, f) : 0;
  }
  if (N->c) { int q = N->c->ex(N->c, f); if (q) r = q; } return r;
}
EX(x_ref) { *(void **)N->a->ad(N->a, f) = B.p; return 0; }
/* memory, dynamic objects, FB_FormatString */
static void span(int line, const char *p, int64_t n, const char *w) { if (n < 0 || !p) fail(line, "%s: the pointer is 0", w); if (n && !okptr(p, n)) fail(line, "%s: these %lld bytes are not all inside one variable, the pointer or the number is wrong", w, (long long)n); }
EV(e_memop) { char *d = X(0).p; int64_t n = X(2).i; if (N->op == 2) { int64_t v = X(1).i; span(N->line, d, n, "MEMSET"); memset(d, (int)v, n); } else { char *q = X(1).p; const char *w = N->op == 0 ? "MEMCPY" : N->op == 1 ? "MEMMOVE" : "MEMCMP"; span(N->line, d, n, w); span(N->line, q, n, w); if (N->op == 3) { int c = memcmp(d, q, n); I_(c < 0 ? -1 : c > 0); } memmove(d, q, n); } I_(n); }
EV(e_new) { int64_t n = N->a ? A.i : 1; Type *t = N->t->elem; if (n < 1 || n * t->size > HEAP) return (Val){ .p = 0 }; char *p = hnew(n * t->size); if (p) for (int64_t i = 0; i < n; i++) memcpy(p + i * t->size, t->img, t->size); return (Val){ .p = p }; }
EV(e_del) { char *p = A.p; if (p) { if (p < heap || p >= heap + HEAP || !hold(p, 1)) fail(N->line, "__DELETE: the pointer does not come from __NEW, or it was deleted before"); ((Hd *)(p - 16))->used = 0; N->a->st(N->a, f, (Val){ .p = 0 }); } I_(0); }
EV(e_valid) { char *p = A.p; I_(p && okptr(p, N->a->t->elem->size)); }
EV(e_query) { char *p = A.p; Type *t = p && okptr(p, 8) ? *(Type **)p : 0; int ok = t && istype(t) && has(t, N->b->t); N->b->st(N->b, f, (Val){ .p = ok ? p : 0 }); I_(ok); }
EV(e_raise) { int64_t c = A.i; exc = (int)c; fail(N->line, "exception 16#%llX (F_RaiseException)", (long long)(uint32_t)c); }
EV(e_dtcat) { int64_t d = X(0).i; I_(d + X(1).i / 1000); }
typedef struct { int32_t kind; uint32_t len; void *p; } Targ;
EV(e_targ) { char *b = text("                       ", 23), *q = (char *)(((uintptr_t)b + 7) & ~(uintptr_t)7); Targ a = { N->op, N->a->t->size, N->a->ad(N->a, f) }; memcpy(q, &a, sizeof a); return (Val){ .p = q }; }
typedef struct { Type *h; char fmt[256]; Targ a[10]; uint8_t err; uint32_t id; char out[256]; } Fmt;
static void n_fmt(char *m) {
  Fmt *t = (void *)m; int k = 0, o = 0; char b[600]; t->err = 0; t->id = 0;
  for (const char *p = t->fmt; *p && o < 255; ) {
    if (*p != '%') { b[o++] = *p++; continue; } if (p[1] == '%') { b[o++] = '%'; p += 2; continue; }
    char s[24] = "%"; int n = 1; p++; while (*p && strchr("+- #0123456789.", *p) && n < 12) s[n++] = *p++; char c = *p ? *p++ : 0; Targ *a = k < 10 ? &t->a[k] : 0; k++; char w[400]; const char *bad = 0;
    int prec = 0; { const char *q = strchr(s, '.'); int wd = atoi(s + 1 + strspn(s + 1, "+- #0")); prec = q ? atoi(q + 1) : 0; if (wd > 250 || prec > 100) bad = "w"; }
    if (!a || !a->kind || !a->p || !okptr(a->p, a->len)) bad = "a";
    int64_t v = 0; double r = 0; if (!bad && (a->kind == 2 || a->kind == 1)) v = a->len == 1 ? *(int8_t *)a->p : a->len == 2 ? *(int16_t *)a->p : a->len == 4 ? *(int32_t *)a->p : *(int64_t *)a->p; if (!bad && a->kind == 3) v = a->len == 1 ? *(uint8_t *)a->p : a->len == 2 ? *(uint16_t *)a->p : a->len == 4 ? *(uint32_t *)a->p : *(int64_t *)a->p; if (!bad && a->kind == 4) r = a->len == 4 ? *(float *)a->p : *(double *)a->p;
    if (bad) ; else if (strchr("diuxXoc", c) && c && a->kind != 4 && a->kind != 5) { if (c == 'c') { s[n] = 'c'; s[n + 1] = 0; snprintf(w, 400, s, (int)v); } else { if (strchr("xXo", c) && a->len < 8) v &= ((int64_t)1 << a->len * 8) - 1; s[n] = s[n + 1] = 'l'; s[n + 2] = c; s[n + 3] = 0; snprintf(w, 400, s, (long long)v); } }
    else if (c == 'b' && a->kind != 4 && a->kind != 5) { char q[72]; int z = 0; uint64_t u = (uint64_t)v; if (a->len < 8) u &= ((uint64_t)1 << a->len * 8) - 1; for (int i = 63; i >= 0; i--) if (u >> i & 1 || z || !i || i < prec) q[z++] = '0' + (u >> i & 1); q[z] = 0; char *d = strchr(s, '.'); if (d) n = d - s; int zero = s[1] == '0', wd = atoi(s + 1 + strspn(s + 1, "+- #0")); int l = 0; while (l + z < wd && !strchr(s, '-')) w[l++] = zero ? '0' : ' '; strcpy(w + l, q); while (strchr(s, '-') && (int)strlen(w) < wd) strcat(w, " "); }
    else if (strchr("eEfFgG", c) && c && a->kind == 4) { s[n] = c; s[n + 1] = 0; snprintf(w, 400, s, r); } else if (c == 's' && a->kind == 5) { s[n] = 's'; s[n + 1] = 0; char q[256]; int l = a->len < 256 ? (int)a->len : 256; memcpy(q, a->p, l); q[l - 1] = 0; snprintf(w, 400, s, q); } else bad = "t";
    if (bad) { t->err = 1; t->id = *bad == 'a' ? 0x7FF : 0x7FE; t->out[0] = 0; return; } int l = strlen(w); if (o + l > 255) l = 255 - o; memcpy(b + o, w, l); o += l;
  }
  memcpy(t->out, b, o); t->out[o] = 0;
}
/* The clock of the controller: seconds since 1970 at the time 0 of the program. */
static double clock0 = 1798095600; typedef struct { uint16_t y, m, wd, d, h, mi, s, ms; } Tstr; typedef struct { Type *h; uint8_t en, ok; uint32_t cyc; Tstr t; } Lst;
static Tstr tstr(double sec) { Tstr r; int y, m, d; int64_t x = (int64_t)floor(sec); int k = (int)(x % 86400); daysplit(x / 86400, &y, &m, &d); r = (Tstr){ y, m, (x / 86400 + 4) % 7, d, k / 3600, k / 60 % 60, k % 60, (int)((sec - x) * 1000) }; return r; }
static void n_lst(char *p) { Lst *l = (void *)p; l->ok = l->en; if (l->en) l->t = tstr(clock0 + now / 1000.); }
API(st_clock) void st_clock(double sec) { clock0 = sec - now / 1000.; }
EV(e_st2dt) { Tstr *t = A.p; I_(daynum(t->y, t->m, t->d) * 86400 + t->h * 3600 + t->mi * 60 + t->s); }
EV(e_dt2st) { char *b = text("                       ", 23), *q = (char *)(((uintptr_t)b + 7) & ~(uintptr_t)7); Tstr t = tstr((double)A.i); memcpy(q, &t, sizeof t); return (Val){ .p = q }; }
static Type *tTSTR;
#include "motion.h"
#include "devices.h"
#undef N
#undef A
#undef B
#undef X

/* ---------- compiler: expressions ---------- */
static Type *own; static Func *cfn; static int loops; static void layout(Type *t); static char *image(Type *t); static Type *typ(void);
static Node *nw(Type *t, Val (*ev)(Node *, Fr *)) { Node *n = mem(sizeof *n); n->t = t; n->ev = ev; n->line = C.line; return n; }
static Node *op2(Type *t, Val (*ev)(Node *, Fr *), Node *a, Node *b) { Node *n = nw(t, ev); n->a = a; n->b = b; if (P) n->line = T[P - 1].line; return n; }
static Node *expr(void); static Node *place(void);
static Node *lit(Type *t, Val v) { Node *n = nw(t, e_k); n->isk = 1; n->k = v; return n; }
static Val ival(int64_t i) { return (Val){ .i = i }; }
static int can(Type *d, Node *n) {
  Type *s = n->t; if (d == s) return 1; if (d->star && d->kind == K_ARRAY) return s->kind == K_ARRAY && s->nd == d->nd && (d->elem == s->elem || (d->elem->kind == s->elem->kind && d->elem->size == s->elem->size && d->elem->kind != K_STRUCT && d->elem->kind != K_FB)); if (s->star && s->kind == K_ARRAY) return 0;
  switch (d->kind) {
  case K_INT: if (s->kind == K_LIT) return !n->isk || d->bits == 64 || (n->k.i >= d->lo && n->k.i <= d->hi); if (s->kind != K_INT) return 0; return d->sg == s->sg ? d->bits >= s->bits : d->sg && d->bits > s->bits;
  case K_REAL: if (s->kind == K_LIT || s->kind == K_RLIT) return 1; if (s->kind == K_REAL) return d->size >= s->size; return s->kind == K_INT && s->bits <= (d->size == 4 ? 16 : 32);
  case K_STR: return s->kind == K_STR && s->wide == d->wide;
  case K_TIME: return s->kind == K_TIME && (d->size >= s->size || n->isk);
  case K_ARRAY: if (s->kind != K_ARRAY || s->nd != d->nd) return 0; for (int i = 0; i < d->nd; i++) if (d->dl[i] != s->dl[i] || d->dh[i] != s->dh[i]) return 0; return d->elem == s->elem || (d->elem->kind == s->elem->kind && d->elem->size == s->elem->size && d->elem->kind != K_STRUCT && d->elem->kind != K_FB);
  case K_IFACE: return (s->kind == K_LIT && n->isk && !n->k.i) || ((s->kind == K_FB || s->kind == K_IFACE) && has(s, d));
  case K_PTR: return (s->kind == K_LIT && n->isk && !n->k.i) || (s->kind == K_PTR && (s->elem == d->elem || s->star || d->elem == tVOID || s->elem == tVOID));
  case K_LIT: return s->kind == K_LIT; case K_RLIT: return s->kind == K_LIT;
  }
  return 0;
}
static int isr(Type *t) { return t->kind == K_REAL || t->kind == K_RLIT; }
static Node *toreal(Node *n) { if (isr(n->t)) return n; if (n->isk) return lit(tRLIT, (Val){ .r = (double)n->k.i }); Node *c = nw(tLREAL, e_i2r); c->a = n; return c; }
static Node *coerce(Node *n, Type *d, const char *what) {
  if (!can(d, n)) {
    if (n->t->kind == K_LIT && n->isk && d->kind == K_INT) fail(n->line, "%s: %lld does not fit into %s", what, (long long)n->k.i, tn(d));
    fail(n->line, "%s: cannot convert %s to %s", what, tn(n->t), tn(d));
  }
  return d->kind == K_REAL ? toreal(n) : n;
}
static Node *mustbool(Node *n, const char *w) { if (n->t != tBOOL) fail(n->line, "%s must be BOOL, but this is %s", w, tn(n->t)); return n; }
static Type *num(Node *a, Node *b, const char *op) {
  Type *t = a->t, *u = b->t; int k = t->kind, m = u->kind;
  if (k == K_LIT && m == K_LIT) return tLIT; if ((k == K_RLIT && (m == K_LIT || m == K_RLIT)) || (k == K_LIT && m == K_RLIT)) return tRLIT;
  if (k == K_LIT && (m == K_INT || m == K_REAL)) return u; if (m == K_LIT && (k == K_INT || k == K_REAL)) return t;
  if (k == K_RLIT && m == K_REAL) return u; if (m == K_RLIT && k == K_REAL) return t;
  if ((k == K_INT || k == K_REAL) && (m == K_INT || m == K_REAL)) { if (can(t, b)) return t; if (can(u, a)) return u; }
  fail(a->line, "%s %s %s: these types do not fit together, convert one of them", tn(t), op, tn(u));
}
static Node *fold(Node *n) { if (n->a->isk && (!n->b || n->b->isk)) { Node *k = lit(n->t, n->ev(n, 0)); k->line = n->line; return k; } return n; }
static Node *arith(char o, Node *a, Node *b) {
  char s[2] = { o == '%' ? 'M' : o, 0 }; Type *t = a->t, *u = b->t;
  if (t->kind == K_DATE || u->kind == K_DATE) {
    if (t == u && o == '-') { Node *x = op2(tTIME, e_dsub, a, b); x->op = t != tTOD; return fold(x); }
    if ((t == tDT || t == tTOD) && u->kind == K_TIME && (o == '+' || o == '-')) { Node *x = op2(t, e_dadd, a, b); x->op = o == '-'; return fold(x); }
    fail(a->line, "%s %s %s is not possible%s", tn(t), s, tn(u), t == tDATE && u->kind == K_TIME ? ", use DT" : "");
  }
  if (t->kind == K_PTR && !t->ref && (o == '+' || o == '-') && (u->kind == K_INT || u->kind == K_LIT)) { Node *x = op2(t, e_padd, a, b); x->op = o == '-'; return x; }
  if (t->kind == K_TIME && u->kind == K_TIME && t != u) t = u = tLTIME;
  if (t->kind == K_TIME || u->kind == K_TIME) {
    if (t == u && o == '+') return fold(op2(t, e_add, a, b)); if (t == u && o == '-') return fold(op2(t, e_subu, a, b));
    if (t->kind == K_TIME && (u->kind == K_INT || u->kind == K_LIT) && (o == '*' || o == '/')) return fold(op2(t, o == '*' ? e_mul : e_div, a, b));
    fail(a->line, "%s %s %s is not possible", tn(t), s, tn(u));
  }
  Type *n = num(a, b, o == '%' ? "MOD" : s);
  if (isr(n)) { if (o == '%') fail(a->line, "MOD works only with whole numbers"); a = toreal(a); b = toreal(b); return fold(op2(n, o == '+' ? e_radd : o == '-' ? e_rsub : o == '*' ? e_rmul : e_rdiv, a, b)); }
  return fold(op2(n, o == '+' ? e_add : o == '-' ? (n->kind == K_INT && !n->sg && n->bits < 64 ? e_subu : e_sub) : o == '*' ? e_mul : o == '/' ? e_div : e_mod, a, b));
}
static Node *cmp(int o, Node *a, Node *b) {
  static Val (*const F[4][6])(Node *, Fr *) = { { e_eq, e_ne, e_lt, e_gt, e_le, e_ge }, { e_req, e_rne, e_rlt, e_rgt, e_rle, e_rge }, { e_ueq, e_une, e_ult, e_ugt, e_ule, e_uge }, { e_seq, e_sne, e_slt, e_sgt, e_sle, e_sge } };
  static const char *S[] = { "=", "<>", "<", ">", "<=", ">=" }; int k = a->t->kind, m = b->t->kind;
  if (k == K_PTR || k == K_IFACE || m == K_PTR || m == K_IFACE) { if (o > 1 || !(can(a->t, b) || can(b->t, a))) fail(a->line, "%s %s %s is not possible", tn(a->t), S[o], tn(b->t)); return op2(tBOOL, o ? e_pne : e_peq, a, b); }
  if (k == K_TIME && m == K_TIME) return op2(tBOOL, F[0][o], a, b);
  if (k == K_STR && m == K_STR && a->t->wide == b->t->wide) return op2(tBOOL, F[3][o], a, b);
  if (a->t == b->t && (k == K_BOOL || k == K_ENUM || k == K_TIME || k == K_DATE)) return op2(tBOOL, F[0][o], a, b);
  int ka = k == K_INT || k == K_LIT || isr(a->t), kb = m == K_INT || m == K_LIT || isr(b->t); if (!ka || !kb) fail(a->line, "cannot compare %s with %s", tn(a->t), tn(b->t));
  if (isr(a->t) || isr(b->t)) return op2(tBOOL, F[1][o], toreal(a), toreal(b));
  Type *n = num(a, b, S[o]); return fold(op2(tBOOL, F[n->kind == K_INT && n->bits == 64 && !n->sg ? 2 : 0][o], a, b));
}
static Node *logic(int o, Node *a, Node *b) {   /* 0 AND, 1 OR, 2 XOR, 3 AND_THEN, 4 OR_ELSE */
  static const char *S[] = { "AND", "OR", "XOR", "AND_THEN", "OR_ELSE" }; static Val (*const F[])(Node *, Fr *) = { e_and, e_or, e_xor, e_andt, e_orel };
  if (a->t == tBOOL && b->t == tBOOL) return fold(op2(tBOOL, F[o], a, b));
  if (o > 2 || a->t == tBOOL || b->t == tBOOL) fail(a->line, "%s %s %s: both sides must be BOOL", tn(a->t), S[o], tn(b->t));
  Type *n = num(a, b, S[o]); if (n->kind != K_INT && n->kind != K_LIT) fail(a->line, "%s does not work with %s", S[o], tn(n)); return fold(op2(n, F[o], a, b));
}
static int nest;
static Node *unary1(void);
static Node *unary(void) { if (++nest > 200) fail(C.line, "too many brackets inside each other"); Node *n = unary1(); nest--; return n; }
static Node *unary1(void) {
  if (eat("-")) { Node *a = unary(); if (!(a->t->kind == K_LIT || isr(a->t) || (a->t->kind == K_INT && a->t->sg))) fail(a->line, "minus does not work with %s", tn(a->t)); return fold(op2(a->t, isr(a->t) ? e_rneg : e_neg, a, 0)); }
  if (eat("+")) return unary();
  if (eat("NOT")) { Node *a = unary(); if (a->t == tBOOL) return fold(op2(tBOOL, e_notb, a, 0)); if (a->t->kind != K_INT) fail(a->line, "NOT does not work with %s", tn(a->t)); return op2(a->t, e_noti, a, 0); }
  Tok t = C;
  switch (t.k) { case T_INT: P++; return lit(tLIT, t.v); case T_REAL: P++; return lit(tRLIT, t.v); case T_TIME: P++; return lit(t.v.i > 0xFFFFFFFFLL ? tLTIME : tTIME, t.v); case T_DATE: P++; return lit(t.len == 0 ? tDATE : t.len == 1 ? tDT : tTOD, t.v); case T_WSTR: { P++; return lit(tWSTR, (Val){ .p = (void *)t.s }); } case T_STR: { P++; Node *n = lit(tSTR, (Val){ .p = (void *)t.s }); return n; } }
  if (eat("TRUE")) return lit(tBOOL, ival(1)); if (eat("FALSE")) return lit(tBOOL, ival(0));
  if (eat("(")) { Node *n = expr(); need(")"); return n; }
  Node *n = place(); if (n->t == tVOID) fail(n->line, "this call returns nothing"); return n;
}
static Node *mul(void) { Node *a = unary(); for (;;) { if (eat("*")) a = arith('*', a, unary()); else if (eat("/")) a = arith('/', a, unary()); else if (eat("MOD")) a = arith('%', a, unary()); else return a; } }
static Node *add(void) { Node *a = mul(); for (;;) { if (eat("+")) a = arith('+', a, mul()); else if (eat("-")) a = arith('-', a, mul()); else return a; } }
static Node *rel(void) { Node *a = add(); for (;;) { if (eat("<")) a = cmp(2, a, add()); else if (eat(">")) a = cmp(3, a, add()); else if (eat("<=")) a = cmp(4, a, add()); else if (eat(">=")) a = cmp(5, a, add()); else return a; } }
static Node *equ(void) { Node *a = rel(); for (;;) { if (eat("=")) a = cmp(0, a, rel()); else if (eat("<>")) a = cmp(1, a, rel()); else return a; } }
static Node *land(void) { Node *a = equ(); for (;;) { if (eat("AND")) a = logic(0, a, equ()); else if (eat("AND_THEN")) a = logic(3, a, equ()); else return a; } }
static Node *lxor(void) { Node *a = land(); while (eat("XOR")) a = logic(2, a, land()); return a; }
static Node *expr(void) { Node *a = lxor(); for (;;) { if (eat("OR")) a = logic(1, a, lxor()); else if (eat("OR_ELSE")) a = logic(4, a, lxor()); else return a; } }

static Node *memnode(Type *t, void *(*ad)(Node *, Fr *), int writable) {
  Node *n = nw(t, e_mem); n->ad = ad; if (P) n->line = T[P - 1].line;
  if (t == tBOOL) n->ev = e_bool; else if (t == tINT) n->ev = e_i16; else if (t == tDINT) n->ev = e_i32; else if (t == tLREAL) n->ev = e_f64; else if ((t->kind == K_STR && !t->wide) || t->kind == K_STRUCT || t->kind == K_ARRAY || t->kind == K_FB) n->ev = e_addr;
  if (writable) n->st = s_mem; return n;
}
static Node *varnode(Var *v, int local) {
  if (v->isk) { Node *n = lit(v->t, v->k); return n; }
  Node *n = memnode(v->t, v->sec == S_INOUT ? (local ? a_locref : a_selfref) : local ? a_loc : a_self, v->sec != S_CONST); n->off = v->off; n->var = v; n->op = local; return n;
}
static Node **grow(Node **v, int n) { if (n & 7) return v; Node **w = mem((n + 8) * sizeof *w); if (n) memcpy(w, v, n * sizeof *w); return w; }
static Var *allv(Type *fb, Var *own_, int k, int *pos) { if (fb) { if (fb->base) { Var *v = allv(fb->base, 0, k, pos); if (v) return v; } own_ = fb->vars; } for (Var *v = own_; v; v = v->next) if (v->sec == S_IN || v->sec == S_INOUT) if ((*pos)++ == k) return v; return 0; }
/* The address for a REFERENCE TO d. When n is itself a reference, its target is meant. */
static Node *refto(Node *n, Type *d, const char *w) {
  if (n->ad == a_deref && n->a->t->ref) { if (n->a->t->elem != d->elem && !can(d->elem, n)) fail(n->line, "%s: this reference is for %s", w, tn(d->elem)); return n->a; }
  if (!n->ad || n->isk) fail(n->line, "%s: a reference needs a variable", w); if (!(can(d->elem, n) && n->t->size == d->elem->size && n->t->kind == d->elem->kind)) fail(n->line, "%s: this reference needs a variable of type %s, not %s", w, tn(d->elem), tn(n->t));
  Node *x = nw(d, e_adr); x->a = n; return x;
}
static void parseargs(Node *c, Type *fb, Var *vars, const char *who) {
  need("("); int pos = 0;
  while (!eat(")")) {
    Var *v; int out = 0; int line = C.line;
    if (C.k == T_ID && (!strcmp(T[P + 1].s, ":=") || !strcmp(T[P + 1].s, "=>")) && T[P + 1].k == T_OP) {
      Tok *t = ident(); v = fb ? fieldof(fb, t->low) : findv(vars, t->low); if (!v) fail(line, "%s has no parameter %s", who, t->s); out = eat("=>"); if (!out) need(":=");
    } else { int p = 0; v = allv(fb, vars, pos++, &p); if (!v) fail(line, "too many arguments for %s", who); }
    Node *a = nw(v->t, 0); a->var = v; a->op = v->sec; char w[160]; snprintf(w, sizeof w, "%s, parameter %s", who, v->name);
    if (out) { if (v->sec != S_OUT) fail(line, "%s is not an output, use :=", v->name); a->a = place(); if (!a->a->st) fail(line, "%s: the result cannot be stored here", w); Node tmp = *a; tmp.isk = 0; if (!can(a->a->t, &tmp) || a->a->t->kind != v->t->kind) fail(line, "%s: cannot convert %s to %s", w, tn(v->t), tn(a->a->t)); }
    else if (v->sec == S_INOUT) { a->a = place(); if (!a->a->ad || !(can(v->t, a->a) && (v->t->star || a->a->t->size == v->t->size))) fail(line, "%s: VAR_IN_OUT needs a variable of type %s", w, tn(v->t)); }
    else if (v->sec == S_IN && v->t->ref) a->a = refto(place(), v->t, w);
    else if (v->sec == S_IN) a->a = coerce(expr(), v->t, w);
    else fail(line, "%s is an output, use =>", v->name);
    for (int i = 0; i < c->n; i++) if (c->v[i]->var == v) fail(line, "%s is given twice", v->name);
    c->v = grow(c->v, c->n); c->v[c->n++] = a; if (!is(")")) need(",");
  }
  for (Type *t = fb; t || !fb; t = t->base) { for (Var *v = fb ? t->vars : vars; v; v = v->next) if (v->sec == S_INOUT) { int ok = 0; for (int i = 0; i < c->n; i++) ok |= c->v[i]->var == v; if (!ok) fail(c->line, "%s: the VAR_IN_OUT %s is missing", who, v->name); } if (!fb) break; }
}
static Node *callnode(Func *m, Node *obj, int virt) {
  Node *c = nw(m->ret ? m->ret : tVOID, e_call); c->f = m; c->a = obj; c->virt = virt; if (P) c->line = T[P - 1].line; parseargs(c, 0, m->vars, m->name);
  if (!m->owner) for (Var *v = m->vars; v; v = v->next) if (v->sec == S_IN && v->tok < 0) { int ok = 0; for (int i = 0; i < c->n; i++) ok |= c->v[i]->var == v; if (!ok) fail(c->line, "%s: the parameter %s is missing", m->name, v->name); }
  return c;
}
static Node *propnode(Func *m, Node *obj, int virt) { Node *c = nw(m->ret, e_call); c->f = m; c->a = obj; c->virt = virt; c->st = s_prop; if (P) c->line = T[P - 1].line; return c; }
static Node *thisnode(void) { Node *n = nw(own, e_addr); n->ad = a_this; return n; }
/* Functions with their own rules for the arguments. The opening bracket is already read. */
static int isvar(const char *low) { return (cfn && findv(cfn->vars, low)) || (own && fieldof(own, low)) || (glob && findv(glob->vars, low)); }
static Node *anyptr(const char *w) { Node *n = expr(); if (n->t->kind != K_PTR) fail(n->line, "%s needs an address, for example ADR(aData), not %s", w, tn(n->t)); return n; }
static Node *whole(const char *w) { Node *n = expr(); if (n->t->kind != K_INT && n->t->kind != K_LIT) fail(n->line, "%s: a whole number is needed, not %s", w, tn(n->t)); return n; }
static Node *libcall(Tok *t, int line) {
  const char *w = t->low, *nm = t->s; Node *n;
  if (!strcmp(w, "sizeof") || !strcmp(w, "xsizeof")) {
    Type *x = 0; if ((C.k == T_ID && !strcmp(T[P + 1].s, ")") && !isvar(C.low)) || is("ARRAY") || is("POINTER") || is("REFERENCE")) { Type *q = C.k == T_ID ? findt(C.low) : 0; if (C.k != T_ID || C.low == SYM("string") || C.low == SYM("wstring") || (q && !q->prog)) x = typ(); }
    if (!x) { n = expr(); x = n->t->kind == K_LIT ? tINT : n->t; } need(")"); if (x->star) fail(line, "SIZEOF does not work with ARRAY[*], use LOWER_BOUND and UPPER_BOUND"); layout(x); return lit(tLIT, ival(x->size));
  }
  static const char *ME[] = { "memcpy", "memmove", "memset", "memcmp", 0 };
  for (int i = 0; ME[i]; i++) if (!strcmp(w, ME[i])) {
    n = nw(findt(i == 3 ? SYM("dint") : SYM("udint")), e_memop); n->line = line; n->op = i; n->fx = 1; n->v = grow(0, 0); n->n = 3; static const char *PN[4][3] = { { "destaddr", "srcaddr", "n" }, { "destaddr", "srcaddr", "n" }, { "destaddr", "fillbyte", "n" }, { "pbuf1", "pbuf2", "n" } };
    for (int q = 0; q < 3; q++) { if (q) need(","); int at = q; if (C.k == T_ID && !strcmp(T[P + 1].s, ":=")) { for (at = 0; at < 3 && strcmp(PN[i][at], C.low); at++); if (at == 3) fail(C.line, "%s has no parameter %s", nm, C.s); P += 2; } if (n->v[at]) fail(C.line, "%s: an argument is given twice", nm); n->v[at] = at == 2 || (i == 2 && at == 1) ? whole(nm) : anyptr(nm); } need(")"); return n;
  }
  if (!strcmp(w, "__new")) { Type *x = typ(); if (x->kind == K_FB && x->flags & M_ABSTRACT) fail(line, "%s is ABSTRACT, no instance is possible", x->name); Type *p = mkt(K_PTR, "POINTER", 8); p->elem = x; image(x); n = nw(p, e_new); n->line = line; if (eat(",")) n->a = whole(nm); need(")"); return n; }
  if (!strcmp(w, "__delete")) { Node *a = place(); need(")"); if (a->t->kind != K_PTR || !a->st) fail(line, "__DELETE needs a pointer variable"); n = nw(tVOID, e_del); n->line = line; n->a = a; n->fx = 1; return n; }
  if (!strcmp(w, "__isvalidref")) { Node *a = place(); need(")"); if (a->ad != a_deref || !a->a->t->ref) fail(line, "__ISVALIDREF needs a REFERENCE"); n = nw(tBOOL, e_valid); n->a = a->a; return n; }
  if (!strcmp(w, "__queryinterface")) { Node *a = place(); need(","); Node *b = place(); need(")"); if ((a->t->kind != K_IFACE && a->t->kind != K_FB) || b->t->kind != K_IFACE || !b->st) fail(line, "__QUERYINTERFACE needs two interface variables"); n = nw(tBOOL, e_query); n->a = a; n->b = b; n->line = line; n->fx = 1; return n; }
  if (!strcmp(w, "lower_bound") || !strcmp(w, "upper_bound")) {
    Node *a = place(); need(","); Node *b = whole(nm); need(")"); if (a->t->kind != K_ARRAY) fail(line, "%s needs an array", nm); int up = w[0] == 'u';
    if (!a->t->star) { if (!b->isk || b->k.i < 1 || b->k.i > a->t->nd) fail(line, "%s: this array has %d dimension%s", nm, a->t->nd, a->t->nd == 1 ? "" : "s"); return lit(tLIT, ival(up ? a->t->dh[b->k.i - 1] : a->t->dl[b->k.i - 1])); }
    n = nw(tDINT, e_bound); n->line = line; n->a = a; n->b = b; n->op = up; return n;
  }
  if (!strcmp(w, "f_raiseexception")) { Node *a = expr(); need(")"); if (a->t->kind != K_INT && a->t->kind != K_LIT && a->t != tEXC) fail(line, "F_RaiseException needs a code"); n = nw(tVOID, e_raise); n->line = line; n->a = a; n->fx = 1; return n; }
  if (!strcmp(w, "systemtime_to_dt") || !strcmp(w, "dt_to_systemtime")) { int d = w[0] == 'd'; Node *a = coerce(expr(), d ? tDT : tTSTR, nm); need(")"); n = nw(d ? tTSTR : tDT, d ? e_dt2st : e_st2dt); n->a = a; return n; }
  if (!strcmp(w, "concat_date_tod")) { n = nw(tDT, e_dtcat); n->v = grow(0, 0); n->n = 2; n->v[0] = coerce(expr(), tDATE, nm); need(","); n->v[1] = coerce(expr(), tTOD, nm); need(")"); return n; }
  if (w[0] == 'f' && w[1] == '_') {
    Type *x = !strcmp(w + 2, "string") ? tSTR : findt(intern(w + 2, strlen(w + 2), 1)); if (!x || x->kind > K_STR || x->kind == K_TIME) return 0; Node *a = place(); need(")"); if (!a->ad || a->isk) fail(line, "%s needs a variable, not a value", nm); if (a->t != x && !(x == tSTR && a->t->kind == K_STR && !a->t->wide)) fail(line, "%s needs a variable of type %s, not %s", nm, x->name, tn(a->t));
    n = nw(tARG, e_targ); n->a = a; n->op = x->kind == K_BOOL ? 1 : x->kind == K_INT ? x->sg ? 2 : 3 : x->kind == K_REAL ? 4 : 5; n->line = line; return n;
  }
  return 0;
}
static Node *builtin(Tok *t) {
  static const char *MA[] = { "sqrt", "sin", "cos", "tan", "asin", "acos", "atan", "ln", "log", "exp", 0 }, *SH[] = { "shl", "shr", "rol", "ror", 0 }, *ST[] = { "len", "left", "right", "mid", "concat", "find", "insert", "delete", "replace", 0 }, *SG[] = { "s", "si", "si", "sii", "ss", "ss", "ssi", "sii", "ssii" };
  const char *w = t->low, *nm = t->s; int line = t->line; need("(");
  if (!strcmp(w, "adr")) { Node *a = place(); need(")"); if (!a->ad) fail(line, "ADR needs a variable"); Type *p = mkt(K_PTR, "POINTER", 8); p->elem = a->t; p->star = 1; Node *n = nw(p, e_adr); n->a = a; return n; }
  { Node *l = libcall(t, line); if (l) return l; }
  Node *n = nw(tVOID, 0); n->line = line; while (!eat(")")) { n->v = grow(n->v, n->n); n->v[n->n++] = expr(); if (!is(")")) need(","); }
  Node **v = n->v; int k = n->n;
#define NARG(x) if (k != (x)) fail(line, "%s needs %d argument%s, not %d", nm, x, (x) == 1 ? "" : "s", k)
  int ismin = !strcmp(w, "min"), ismax = !strcmp(w, "max"), lim = !strcmp(w, "limit"), sel = !strcmp(w, "sel"), mux = !strcmp(w, "mux");
  if (ismin || ismax || lim || sel || mux) {
    if (lim || sel) NARG(3); if (k < (mux ? 3 : 2)) fail(line, "%s needs more arguments", nm); int s = sel || mux; Type *r = v[s]->t;
    if (sel) mustbool(v[0], "The first argument of SEL"); if (mux && v[0]->t->kind != K_INT && v[0]->t->kind != K_LIT) fail(line, "the first argument of MUX must be a whole number");
    for (int i = s + 1; i < k; i++) if (!(r == v[i]->t || (s && r->kind == K_STR && v[i]->t->kind == K_STR))) { Node x = *v[s]; x.t = r; x.isk = x.isk && r == v[s]->t; r = num(&x, v[i], nm); }
    if (!s && r->kind != K_INT && r->kind != K_LIT && !isr(r) && r->kind != K_TIME && r->kind != K_DATE) fail(line, "%s does not work with %s", nm, tn(r)); if (isr(r)) for (int i = s; i < k; i++) v[i] = toreal(v[i]);
    n->t = r; int f = isr(r); n->ev = sel ? e_sel : mux ? e_mux : ismin ? (f ? e_rmin : e_min) : ismax ? (f ? e_rmax : e_max) : f ? e_rlim : e_lim; return n;
  }
  if (t->low[0] == 'w') for (int i = 0; ST[i]; i++) if (!strcmp(w + 1, ST[i])) {
    NARG((int)strlen(SG[i])); for (int q = 0; q < k; q++) if (SG[i][q] == 's' ? v[q]->t->kind != K_STR || !v[q]->t->wide : !can(tINT, v[q])) fail(line, "%s: argument %d must be %s, not %s", nm, q + 1, SG[i][q] == 's' ? "WSTRING" : "INT", tn(v[q]->t));
    n->t = i == G_LEN || i == G_FIND ? tINT : tWSTR; n->ev = e_str; n->op = i; n->virt = 1; return n;
  }
  if (!strcmp(w, "abs")) { NARG(1); n->t = v[0]->t; if (!isr(n->t) && n->t->kind != K_INT && n->t->kind != K_LIT) fail(line, "ABS does not work with %s", tn(n->t)); n->ev = isr(n->t) ? e_rabs : e_abs; return n; }
  for (int i = 0; MA[i]; i++) if (!strcmp(w, MA[i])) { NARG(1); if (!isr(v[0]->t)) fail(line, "%s needs REAL or LREAL, not %s", nm, tn(v[0]->t)); n->t = v[0]->t->kind == K_REAL ? v[0]->t : tLREAL; n->ev = e_math; n->op = i; return n; }
  if (!strcmp(w, "expt")) { NARG(2); n->t = v[0]->t->kind == K_REAL ? v[0]->t : tLREAL; for (int i = 0; i < 2; i++) { if (!isr(v[i]->t) && v[i]->t->kind != K_INT && v[i]->t->kind != K_LIT) fail(line, "EXPT needs numbers"); v[i] = toreal(v[i]); } n->ev = e_expt; return n; }
  if (!strcmp(w, "trunc") || !strcmp(w, "trunc_int")) { NARG(1); if (!isr(v[0]->t)) fail(line, "%s needs REAL or LREAL", nm); n->t = w[5] ? tINT : tDINT; n->ev = e_trunc; return n; }
  for (int i = 0; SH[i]; i++) if (!strcmp(w, SH[i])) { NARG(2); if (v[0]->t->kind != K_INT) fail(line, "%s needs a variable such as BYTE or WORD first", nm); if (v[1]->t->kind != K_INT && v[1]->t->kind != K_LIT) fail(line, "%s: the number of bits must be a whole number", nm); n->t = v[0]->t; n->ev = e_shift; n->op = i; return n; }
  for (int i = 0; ST[i]; i++) if (!strcmp(w, ST[i])) {
    NARG((int)strlen(SG[i])); for (int q = 0; q < k; q++) if (SG[i][q] == 's' ? v[q]->t->kind != K_STR || v[q]->t->wide : !can(tINT, v[q])) fail(line, "%s: argument %d must be %s, not %s", nm, q + 1, SG[i][q] == 's' ? "STRING" : "INT", tn(v[q]->t));
    n->t = i == G_LEN || i == G_FIND ? tINT : tSTR; n->ev = e_str; n->op = i; return n;
  }
  char b[64]; snprintf(b, sizeof b, "%s", w); char *to = !strncmp(b, "to_", 3) ? b : strstr(b, "_to_");
  if (to) {
    char *d = to == b ? b + 3 : to + 4; Type *dt = !strcmp(d, "string") ? tSTR : !strcmp(d, "wstring") ? tWSTR : findt(intern(d, strlen(d), 1)); if (dt && dt->kind > K_STR && dt->kind != K_DATE) dt = 0;
    if (dt) {
      NARG(1); if (v[0]->t->kind > K_ENUM && v[0]->t->kind != K_DATE && v[0]->t != tLIT && v[0]->t != tRLIT) fail(line, "%s does not work with %s", nm, tn(v[0]->t));
      if (to != b) { *to = 0; Type *s = !strcmp(b, "string") ? tSTR : !strcmp(b, "wstring") ? tWSTR : findt(intern(b, strlen(b), 1)); if (!s) fail(line, "unknown function %s", nm); v[0] = coerce(v[0], s, nm); if (v[0]->isk && v[0]->t != s) v[0]->t = s; }
      if (dt->kind == K_DATE && v[0]->t->kind != K_DATE && v[0]->t->kind != K_INT && v[0]->t->kind != K_LIT) fail(line, "%s is not supported in this simulator", nm);
      if (to != b) ; else if (v[0]->t == tLIT) v[0]->t = tLINT; else if (v[0]->t == tRLIT) v[0]->t = tLREAL;
      Node *c = nw(dt, e_conv); c->a = v[0]; c->line = line; return c;
    }
  }
  fail(line, "unknown function %s", nm);
}
static Node *place(void) {   /* names, calls, fields, elements, bits */
  Node *n = 0; int inside = 0, prg = 0; Tok *t = &C;
  if (eat("THIS")) { need("^"); if (!own) fail(t->line, "THIS exists only inside a function block"); n = thisnode(); inside = 1; }
  else if (eat("SUPER")) {
    need("^"); if (!own || !own->base) fail(t->line, "SUPER needs EXTENDS"); Node *me = thisnode();
    if (is("(")) { n = nw(tVOID, e_fb); n->a = me; n->ct = own->base; parseargs(n, own->base, 0, own->base->name); return n; }
    need("."); Tok *m = ident(); Func *f = methof(own->base, m->low); if (!f) fail(m->line, "%s has no method %s", own->base->name, m->s); n = f->prop ? propnode(f, me, 0) : callnode(f, me, 0);
  } else {
    t = ident(); Var *v; Func *f;
    if (t->low == SYM("__system")) { need("."); Tok *m = ident(); if (m->low != SYM("exceptioncode")) fail(m->line, "__SYSTEM has no %s here", m->s); need("."); m = ident(); v = findv(tEXC->vars, m->low); if (!v) fail(m->line, "ExceptionCode has no value %s", m->s); return lit(tEXC, v->k); }
    if (glob && !strncmp(t->low, "gvl", 3) && is(".") && !(cfn && findv(cfn->vars, t->low)) && !(own && fieldof(own, t->low)) && !findv(glob->vars, t->low)) {   /* GVL.name: the variable of a global variable list */
      eat("."); Tok *g = t; t = ident(); if (!(v = findv(glob->vars, t->low))) fail(t->line, "%s has no variable %s", g->s, t->s);
      if (v->isk) n = lit(v->t, v->k); else { n = memnode(v->t, a_abs, v->sec != S_CONST); n->k.p = glob->img + v->off; }
    }
    else if (cfn && ((v = findv(cfn->vars, t->low)) || (cfn->rv && cfn->rv->low == t->low && !is("(") && (v = cfn->rv)))) n = varnode(v, 1);
    else if (own && (v = fieldof(own, t->low))) n = varnode(v, v->sec == S_TEMP);
    else if (own && (f = methof(own, t->low))) n = f->prop ? propnode(f, thisnode(), 1) : callnode(f, thisnode(), 1);
    else if (glob && (v = findv(glob->vars, t->low))) { if (v->isk) n = lit(v->t, v->k); else { n = memnode(v->t, a_abs, v->sec != S_CONST); n->k.p = glob->img + v->off; } }
    else {
      for (f = funcs; f; f = f->next) if (f->low == t->low) break; Type *e = findt(t->low);
      if (f) n = callnode(f, 0, 0);
      else if (e && e->kind == K_ENUM) { need("."); Tok *m = ident(); v = findv(e->vars, m->low); if (!v) fail(m->line, "%s has no value %s", e->name, m->s); n = lit(e, v->k); }
      else if (e && e->kind == K_FB && e->prog && e->inst) { e->flags |= M_CALLED; if (e == own && is("(")) fail(t->line, "%s calls itself", e->name); n = memnode(e, a_abs, 0); n->k.p = e->inst; prg = 1; }   /* another PROGRAM: there is exactly one */
      else if (is("(")) n = builtin(t);
      else { for (Type *x = types; x && !n; x = x->next) if (x->kind == K_ENUM && (v = findv(x->vars, t->low))) n = lit(x, v->k); for (int i = 0; i < nbase && !n; i++) if (base[i].t->kind == K_ENUM && (v = findv(base[i].t->vars, t->low))) n = lit(base[i].t, v->k); if (!n) fail(t->line, "unknown name %s (missing in VAR?)", t->s); }
    }
  }
  for (;; inside = 0) {
    if (n->t->ref) { Node *x = memnode(n->t->elem, a_deref, 1); x->a = n; n = x; }   /* a REFERENCE is used like the variable itself */
    if (is("[") && n->t->kind == K_PTR) { P++; Node *x = memnode(n->t->elem, a_pidx, 1), *i = expr(); if (i->t->kind != K_INT && i->t->kind != K_LIT) fail(i->line, "a pointer index must be a whole number"); need("]"); x->a = n; x->off = n->t->elem->size; x->v = grow(0, 0); x->v[0] = i; x->n = 1; n = x; }
    else if (is("[")) {
      P++; if (n->t->kind != K_ARRAY) fail(T[P - 1].line, "%s is not an array", tn(n->t)); Node *x = memnode(n->t->elem, n->t->star ? a_idxs : a_idx, n->st != 0); x->a = n; x->off = n->t->elem->size;
      do { Node *i = expr(); if (i->t->kind != K_INT && i->t->kind != K_LIT) fail(i->line, "an array index must be a whole number, not %s", tn(i->t)); x->v = grow(x->v, x->n); x->v[x->n++] = i; } while (eat(","));
      need("]"); if (x->n != n->t->nd) fail(x->line, "this array needs %d index values", n->t->nd); n = x;
    } else if (is("^")) { P++; if (n->t->kind != K_PTR) fail(T[P - 1].line, "^ needs a pointer, not %s", tn(n->t)); if (n->t->elem == tVOID) fail(T[P - 1].line, "a PVOID has no type: use POINTER TO instead"); Node *x = memnode(n->t->elem, a_deref, 1); x->a = n; n = x; }
    else if (is(".")) {
      P++; Type *b = n->t;
      if (C.k == T_INT) { int k = (int)C.v.i; P++; if (b->kind != K_INT || k >= b->bits) fail(T[P - 1].line, "%s has no bit %d", tn(b), k); Node *x = nw(tBOOL, e_bit); x->a = n; x->off = k; if (n->st) x->st = s_bit; n = x; continue; }
      Tok *m = ident(); Var *v = 0;
      if (b->kind == K_STRUCT) { v = fieldof(b, m->low); if (!v) fail(m->line, "%s has no field %s", b->name, m->s); Node *x = memnode(v->t, a_fld, n->st != 0); x->a = n; x->off = v->off; n = x; }
      else if (b->kind == K_FB || b->kind == K_IFACE) {
        Func *f = methof(b, m->low); Node *o = n; if (b->kind == K_IFACE) { o = nw(b, e_addr); o->ad = a_deref; o->a = n; o->line = m->line; }
        if (f) { if ((f->flags & M_HIDDEN) && !inside && own != b) fail(m->line, "%s is PRIVATE or PROTECTED", m->s); n = f->prop ? propnode(f, o, 1) : callnode(f, o, 1); continue; }
        if (b == tAXIS && m->low == SYM("readstatus")) { need("("); need(")"); Node *x = nw(tVOID, e_fb); x->a = n; return x; }
        v = b->kind == K_FB ? fieldof(b, m->low) : 0; if (!v) fail(m->line, "%s has no %s", b->name, m->s);
        if (prg && v->sec == S_VAR) { Node *x = memnode(v->t, a_fld, 0); x->a = n; x->off = v->off; n = x; prg = 0; continue; } if (prg && v->sec == S_CONST) { prg = 0; if (v->isk) { n = lit(v->t, v->k); continue; } }
        if (!inside && v->sec != S_IN && v->sec != S_OUT) fail(m->line, "%s is not an input or output of %s", m->s, b->name);
        if (v->isk) { n = lit(v->t, v->k); continue; } Node *x = memnode(v->t, a_fld, inside || v->sec == S_IN); x->a = n; x->off = v->off; n = x;
      } else fail(m->line, "%s has no .%s", tn(b), m->s);
    } else if (is("(") && n->t->kind == K_FB && n->ad) { Node *x = nw(tVOID, e_fb); x->a = n; x->line = T[P - 1].line; parseargs(x, n->t, 0, n->t->name); return x; }
    else return n;
  }
}

/* ---------- compiler: statements ---------- */
static Node *stmts(const char *a, const char *b, const char *c, int end);
static Node *xs(int (*ex)(Node *, Fr *)) { Node *n = nw(tVOID, 0); n->ex = ex; return n; }
static int islabel(void) { int j = P; while (T[j].k == T_INT || T[j].k == T_ID || (T[j].k == T_OP && (!strcmp(T[j].s, ".") || !strcmp(T[j].s, "..") || !strcmp(T[j].s, ",") || !strcmp(T[j].s, "-")))) j++; return j > P && T[j].k == T_OP && !strcmp(T[j].s, ":"); }
static Node *stmt1(void);
static void mark(int l) { if (l >= ndl) { int n = l * 2 + 64; char *a = mem(n), *b = mem(n); if (ndl) memcpy(a, dstmt, ndl); dstmt = a; dbp = b; ndl = n; } dstmt[l] = 1; }
static Node *stmt(void) { if (++nest > 200) fail(C.line, "too many blocks inside each other"); int l = C.line; Node *n = stmt1(); if (n) { n->sl = l; mark(l); } nest--; return n; }
static Node *stmt1(void) {
  if (eat(";")) return 0; int line = C.line;
  if (eat("IF")) {
    Node *n = xs(x_if); n->line = line;
    do { n->v = grow(n->v, n->n); n->v[n->n++] = mustbool(expr(), "The condition"); need("THEN"); n->v[n->n++] = stmts("ELSIF", "ELSE", "END_IF", 0); } while (eat("ELSIF"));
    if (eat("ELSE")) n->b = stmts("END_IF", 0, 0, 0); need("END_IF"); eat(";"); return n;
  }
  if (eat("CASE")) {
    Node *n = xs(x_case); n->line = line; n->a = expr(); int k = n->a->t->kind, nb = 0, cl = 0; if (k != K_INT && k != K_ENUM) fail(line, "CASE needs a whole number or an enum, not %s", tn(n->a->t)); need("OF");
    while (!is("ELSE") && !is("END_CASE")) {
      if (C.k == T_EOF) fail(line, "CASE without END_CASE"); int l0 = C.line;
      do {
        Node *a = coerce(expr(), n->a->t, "CASE label"), *b = a; if (eat("..")) b = coerce(expr(), n->a->t, "CASE label"); if (!a->isk || !b->isk) fail(l0, "a CASE label must be a constant");
        for (int i = 0; i < n->n; i++) if (a->k.i <= n->lab[3 * i + 1] && b->k.i >= n->lab[3 * i]) fail(l0, "the CASE label %lld is used twice", (long long)a->k.i);
        if (n->n == cl) { int64_t *w = mem((cl = cl * 2 + 16) * 3 * sizeof *w); if (n->n) memcpy(w, n->lab, n->n * 3 * sizeof *w); n->lab = w; }
        n->lab[3 * n->n] = a->k.i; n->lab[3 * n->n + 1] = b->k.i; n->lab[3 * n->n + 2] = nb; n->n++;
      } while (eat(","));
      need(":"); n->v = grow(n->v, nb); n->v[nb++] = stmts("ELSE", "END_CASE", 0, 2);
    }
    if (eat("ELSE")) n->b = stmts("END_CASE", 0, 0, 0); need("END_CASE"); eat(";"); return n;
  }
  if (eat("FOR")) {
    Node *n = xs(x_for); n->line = line; n->a = place(); if (!n->a->st || n->a->t->kind != K_INT) fail(line, "FOR needs a whole-number variable"); need(":="); n->b = coerce(expr(), n->a->t, "FOR start"); need("TO"); n->c = coerce(expr(), n->a->t, "FOR end");
    if (eat("BY")) { n->d = expr(); if (n->d->t->kind != K_LIT) coerce(n->d, n->a->t, "FOR step"); } need("DO"); loops++; n->v = grow(0, 0); n->v[0] = stmts("END_FOR", 0, 0, 0); loops--; need("END_FOR"); eat(";"); return n;
  }
  if (eat("WHILE")) { Node *n = xs(x_while); n->line = line; n->a = mustbool(expr(), "The condition"); need("DO"); loops++; n->v = grow(0, 0); n->v[0] = stmts("END_WHILE", 0, 0, 0); loops--; need("END_WHILE"); eat(";"); return n; }
  if (eat("REPEAT")) { Node *n = xs(x_repeat); n->line = line; loops++; n->v = grow(0, 0); n->v[0] = stmts("UNTIL", 0, 0, 0); loops--; n->op = C.line; mark(C.line); need("UNTIL"); n->a = mustbool(expr(), "The condition"); eat(";"); need("END_REPEAT"); eat(";"); return n; }
  int j = eat("EXIT") ? EXIT : eat("CONTINUE") ? CONT : eat("RETURN") ? RET : 0;
  if (j) { if (j != RET && !loops) fail(line, "EXIT and CONTINUE work only inside a loop"); Node *n = xs(x_jump); n->op = j; need(";"); return n; }
  if (eat("__TRY")) {
    Node *n = xs(x_try); n->line = line; n->v = grow(0, 0); n->v[0] = stmts("__CATCH", "__FINALLY", "__ENDTRY", 0);
    if (eat("__CATCH")) { if (eat("(")) { n->a = place(); if (!n->a->st || n->a->t != tEXC) fail(line, "__CATCH needs a variable of type __SYSTEM.ExceptionCode"); need(")"); } n->b = stmts("__FINALLY", "__ENDTRY", 0, 0); }
    if (eat("__FINALLY")) n->c = stmts("__ENDTRY", 0, 0, 0); need("__ENDTRY"); eat(";"); return n;
  }
  Node *a = place();
  if (a->ad == a_deref && a->a->t->ref && a->a->ev == e_call && is(";")) a = a->a;
  if (C.k == T_ID && C.low == SYM("ref") && !strcmp(T[P + 1].s, "=")) {
    P += 2; if (a->ad != a_deref || !a->a->t->ref || !a->a->ad) fail(line, "REF= needs a variable declared as REFERENCE TO"); Node *n = xs(x_ref); n->line = line; n->a = a->a;
    if (C.k == T_INT && !C.v.i) { P++; n->b = lit(a->a->t, ival(0)); } else n->b = refto(place(), a->a->t, "REF="); need(";"); return n;
  }
  if (is(";")) { if (a->ev != e_call && a->ev != e_fb && !a->fx) fail(line, "this line does nothing (did you mean := ?)"); if (a->f && a->f->prop) fail(line, "this line does nothing"); P++; Node *n = xs(x_expr); n->a = a; n->line = line; return n; }
  if (C.k == T_ID && (!strcmp(C.s, "S") || !strcmp(C.s, "R")) && !strcmp(T[P + 1].s, "=")) { Node *n = xs(x_set); n->op = C.s[0] == 'S'; P += 2; if (a->t != tBOOL || !a->st) fail(line, "S= and R= need a BOOL variable"); n->a = a; n->b = mustbool(expr(), "The right side"); need(";"); return n; }
  if (is("=")) fail(line, "use := to assign a value, = only compares");
  need(":="); Node *b = expr(); if (!a->st) fail(line, a->isk ? "a constant cannot be changed" : "a value cannot be assigned here"); if (a->t->kind == K_FB) fail(line, "a function block instance cannot be copied");
  Node *n = xs(x_asg); n->line = line; n->a = a; n->b = coerce(b, a->t, "Assignment"); need(";"); return n;
}
static Node *stmts(const char *a, const char *b, const char *c, int end) {   /* end: 1 = until position nT, 2 = until the next CASE label */
  Node *n = xs(x_block); int l0 = C.line;
  while (!(a && is(a)) && !(b && is(b)) && !(c && is(c))) {
    if (end == 2 && islabel()) break; if (C.k == T_EOF || C.k == T_SET) { if (end == 1) break; fail(l0, "%s is missing", a); }
    Node *s = stmt(); if (s) { n->v = grow(n->v, n->n); n->v[n->n++] = s; }
  }
  return n;
}

/* ---------- declarations ---------- */
static int64_t constint(void) { Node *n = expr(); if (!n->isk || (n->t->kind != K_LIT && n->t->kind != K_INT)) fail(n->line, "a constant whole number is needed here"); return n->k.i; }
static Type *typ(void) {
  if (eat("ARRAY")) {
    Type *t = mkt(K_ARRAY, "ARRAY", 0); need("["); if (is("*")) { do { need("*"); if (++t->nd > 4) fail(C.line, "too many dimensions"); } while (eat(",")); need("]"); need("OF"); t->elem = typ(); t->star = 1; return t; } do { if (t->nd == 4) fail(C.line, "too many dimensions"); t->dl[t->nd] = constint(); need(".."); t->dh[t->nd] = constint(); if (t->dh[t->nd] < t->dl[t->nd]) fail(C.line, "the array ends before it starts"); t->nd++; } while (eat(",")); need("]"); need("OF"); t->elem = typ(); return t;
  }
  if (eat("POINTER")) { need("TO"); Type *t = mkt(K_PTR, "POINTER", 8); t->elem = typ(); return t; } if (eat("REFERENCE")) { need("TO"); Type *t = mkt(K_PTR, "REFERENCE", 8); t->elem = typ(); t->ref = 1; if (t->elem->ref) fail(C.line, "a REFERENCE TO a REFERENCE is not possible"); return t; }
  Tok *n = ident(); if (n->low == SYM("__system")) { need("."); Tok *m = ident(); if (m->low != SYM("exceptioncode")) fail(m->line, "__SYSTEM has no %s here", m->s); return tEXC; }
  if (!strcmp(n->low, "wstring")) { if (eat("(") || eat("[")) { int l = (int)constint(); if (!eat(")")) need("]"); if (l < 1 || l > 255) fail(n->line, "WSTRING length must be 1 to 255"); return mkw(l); } return tWSTR; }
  if (!strcmp(n->low, "string")) { if (eat("(") || eat("[")) { int l = (int)constint(); if (!eat(")")) need("]"); if (l < 1 || l > 255) fail(n->line, "STRING length must be 1 to 255"); return mks(l); } return tSTR; }
  Type *t = findt(n->low); if (!t) fail(n->line, "unknown type %s", n->s); return t;
}
static void skipinit(void) { int d = 0; while (!(d == 0 && (is(";") || is(",") || is(")")))) { if (C.k == T_EOF) fail(C.line, "';' expected"); if (is("(") || is("[")) d++; if (is(")") || is("]")) d--; P++; } }
static void varblocks(Var **h, Var **l, Type *fb) {
  static const char *S[] = { "VAR", "VAR_INPUT", "VAR_OUTPUT", "VAR_IN_OUT", "VAR_TEMP", "VAR_STAT", "VAR_INST", "VAR_GLOBAL" };
  for (;;) {
    int s = -1; for (int i = 0; i < 8; i++) if (is(S[i])) s = i; if (s < 0) return; int l0 = C.line; P++; int k = 0; while (is("CONSTANT") || is("PERSISTENT") || is("RETAIN")) { k |= is("CONSTANT"); P++; } if (s > 4) s = 0;
    while (!eat("END_VAR")) {
      if (C.k == T_EOF) fail(l0, "VAR without END_VAR"); Tok *nm[32]; int n = 0; do { if (n == 32) fail(C.line, "too many names in one line"); nm[n++] = ident(); } while (eat(","));
      if (eat("AT")) P++; need(":"); Type *t = typ(); int tk = -1; if (C.k == T_ID && C.low == SYM("ref")) fail(C.line, "set the reference in the code: name REF= variable;"); if (t->star && s != 3) fail(C.line, "ARRAY[*] is only possible in VAR_IN_OUT"); if (eat(":=")) { tk = P; skipinit(); } need(";");
      for (int i = 0; i < n; i++) {
        if (findv(*h, nm[i]->low) || (fb && fb->base && fieldof(fb->base, nm[i]->low))) fail(nm[i]->line, "%s is declared twice", nm[i]->s); Type *x = findt(nm[i]->low); if (x && x->kind != K_ENUM && x->kind != K_STRUCT && x->kind != K_FB) fail(nm[i]->line, "%s is a type and cannot be a variable name", nm[i]->s);
        Var *v = addv(h, l, nm[i]->s, t, k ? S_CONST : s); v->tok = tk; v->line = nm[i]->line; v->link = nm[i]->lk; if (k && tk < 0) fail(v->line, "the constant %s needs a value", v->name);
        if (k && t->kind <= K_ENUM) { int p0 = P; P = tk; Node *e = coerce(expr(), t, "Constant"); P = p0; if (!e->isk) fail(v->line, "the value of %s is not constant", v->name); v->isk = 1; v->k = e->k; }
      }
    }
  }
}
static int unitstart(void) { return is("PROGRAM") || is("FUNCTION") || is("FUNCTION_BLOCK") || is("METHOD") || is("PROPERTY") || is("INTERFACE") || is("TYPE") || is("VAR_GLOBAL"); }
static int endword(void) { return is("END_PROGRAM") || is("END_FUNCTION") || is("END_FUNCTION_BLOCK") || is("END_METHOD") || is("END_PROPERTY") || is("END_INTERFACE"); }
static void bodyrange(int *a, int *b) { *a = P; while (C.k != T_EOF && C.k != T_SET && !unitstart() && !endword()) P++; *b = P; }
static void ifaces(Type *t) { do { Tok *n = ident(); Type *i = findt(n->low); if (!i || i->kind != K_IFACE) fail(n->line, "%s is not an interface", n->s); if (t->nimpl == 8) fail(n->line, "too many interfaces"); t->impl[t->nimpl++] = i; } while (eat(",")); }
static void prescan(void) {   /* make all type names known first, so the order in the file does not matter */
  for (int i = 0; i + 1 < nT; i++) if (T[i].k == T_KW) {
    const char *k = T[i].low; int kind = !strcmp(k, "function_block") || !strcmp(k, "program") ? K_FB : !strcmp(k, "interface") ? K_IFACE : !strcmp(k, "type") ? K_STRUCT : -1; if (kind < 0) continue;
    int j = i + 1; while (T[j].k == T_KW) j++; if (T[j].k != T_ID) continue; if (findt(T[j].low)) fail(T[j].line, "%s is declared twice", T[j].s); Type *t = mem(sizeof *t); t->kind = kind; t->name = T[j].s; t->low = T[j].low; if (kind == K_IFACE) t->size = t->align = 8, t->laid = 1;
    if (kind == K_STRUCT) for (int q = j; q < nT && strcmp(T[q].low, "end_type"); q++) if (!strcmp(T[q].s, ":")) { if (!strcmp(T[q + 1].s, "(")) { t->kind = K_ENUM; t->size = t->align = 2; t->sg = 1; t->laid = 1; } break; }
    t->next = types; types = t;
  }
}
static void typedecl(void) {
  Tok *n = ident(); Type *t = findt(n->low); if (eat("EXTENDS")) { Tok *b = ident(); t->base = findt(b->low); if (!t->base || t->base->kind != K_STRUCT) fail(b->line, "%s is not a structure", b->s); } need(":");
  t->uni = is("UNION"); const char *end = t->uni ? "END_UNION" : "END_STRUCT";
  if (eat("STRUCT") || eat("UNION")) { while (!eat(end)) { if (C.k == T_EOF) fail(n->line, "%s is missing", end); Tok *f = ident(); need(":"); Type *ft = typ(); if (findv(t->vars, f->low)) fail(f->line, "%s is declared twice", f->s); Var *v = addv(&t->vars, &t->last, f->s, ft, S_VAR); v->line = f->line; if (eat(":=")) { v->tok = P; skipinit(); } need(";"); } eat(";"); }
  else if (eat("(")) { int64_t k = 0; while (!eat(")")) { Tok *m = ident(); if (eat(":=")) k = constint(); Var *v = addv(&t->vars, &t->last, m->s, t, S_CONST); v->isk = 1; v->k.i = k++; if (!is(")")) need(","); } if (!t->vars) fail(n->line, "empty enum"); if (C.k == T_ID) { Type *b = typ(); if (b->kind != K_INT) fail(n->line, "an enum needs a whole-number type"); t->size = t->align = b->size; t->sg = b->sg; } need(";"); }
  else { Type *a = typ(); need(";"); Type *nx = t->next; const char *low = t->low; if (a->kind == K_STRUCT || a->kind == K_FB) fail(n->line, "this alias is not supported"); *t = *a; t->next = nx; t->low = low; }
  need("END_TYPE");
}
static void unit(void) {
  Type *cur = 0;
  while (C.k != T_EOF) {
    if (endword()) { P++; continue; } own = 0; cfn = 0; int line = C.line;
    if (is("VAR_GLOBAL")) { if (!glob) { glob = mkt(K_FB, "global", 0); glob->align = 8; } varblocks(&glob->vars, &glob->last, 0); continue; }
    if (eat("TYPE")) { typedecl(); continue; }
    int prog = is("PROGRAM"), fb = prog || is("FUNCTION_BLOCK"), fn = is("FUNCTION"), ifc = is("INTERFACE"), prop = is("PROPERTY"); if (!fb && !fn && !ifc && !prop && !is("METHOD")) fail(line, "PROGRAM, FUNCTION_BLOCK, FUNCTION or TYPE expected, found '%s'", C.s); P++;
    int fl = 0; for (;; P++) { if (is("ABSTRACT")) fl |= M_ABSTRACT; else if (is("FINAL")) fl |= M_FINAL; else if (is("PRIVATE") || is("PROTECTED")) fl |= M_HIDDEN; else if (!is("PUBLIC") && !is("INTERNAL")) break; }
    Tok *n = ident();
    if (ifc) { cur = findt(n->low); if (eat("EXTENDS")) ifaces(cur); continue; }
    if (fb) {
      cur = findt(n->low); cur->flags = fl; if (eat("EXTENDS")) { Tok *b = ident(); cur->base = findt(b->low); if (!cur->base || cur->base->kind != K_FB) fail(b->line, "%s is not a function block", b->s); if (cur->base->native) fail(b->line, "%s cannot be extended here", b->s); for (Type *x = cur->base; x; x = x->base) if (x == cur) fail(b->line, "%s extends itself", n->s); }
      if (eat("IMPLEMENTS")) ifaces(cur); own = cur; varblocks(&cur->vars, &cur->last, cur); bodyrange(&cur->b0, &cur->b1); cur->prog = prog; if (prog) mainprog = cur; continue;
    }
    Func *f = mem(sizeof *f); f->name = n->s; f->low = n->low; f->flags = fl; f->prop = prop; f->line = n->line; f->s0 = -1; if (eat(":")) f->ret = typ(); if (prop && !f->ret) fail(n->line, "a property needs a type"); cfn = f; if (!fn) own = cur && cur->kind == K_FB ? cur : 0;
    varblocks(&f->vars, &f->last, 0); bodyrange(&f->b0, &f->b1); if (C.k == T_SET) { P++; if (!prop) fail(C.line, "only a property has a Set part"); bodyrange(&f->s0, &f->s1); }
    if (fn) { if (is("(")) {} for (Func *x = funcs; x; x = x->next) if (x->low == f->low) fail(n->line, "%s is declared twice", n->s); f->next = funcs; funcs = f; }
    else { if (!cur) fail(line, "write the method %s after its function block", n->s); f->owner = cur; for (Func *x = cur->meth; x; x = x->next) if (x->low == f->low) fail(n->line, "%s is declared twice", n->s); f->next = cur->meth; cur->meth = f; }
  }
}

/* ---------- memory layout and start values ---------- */
static void layout(Type *t);
static long place_(Var *v, long o, int ref) { layout(v->t); if (v->t->star && !ref) fail(v->line, "ARRAY[*] is only possible in VAR_IN_OUT"); int a = ref ? 8 : v->t->align; o = (o + a - 1) / a * a; v->off = o; return o + (ref ? v->t->star ? (long)sizeof(Star) : 8 : v->t->size); }
static void layout(Type *t) {
  if (t->laid == 1) return; if (t->laid == 2) fail(0, "%s contains itself", t->name); t->laid = 2;
  if (t->star) { layout(t->elem); t->size = 0; t->align = 8; }
  else if (t->kind == K_ARRAY) { layout(t->elem); int64_t n = 1; for (int i = 0; i < t->nd; i++) n *= t->dh[i] - t->dl[i] + 1; if (n * t->elem->size > 64000000 || n < 0) fail(C.line, "this array is too large"); t->size = n * t->elem->size; t->align = t->elem->align; }
  else {
    long o = t->kind == K_FB ? 8 : 0, z = 0; t->align = t->kind == K_FB ? 8 : 1; if (t->base) { layout(t->base); o = t->base->size; t->align = t->base->align; }
    if (t->kind == K_STRUCT) {   /* the same rule as TwinCAT 3: every element at a multiple of its own size, the whole at a multiple of the largest */
      long m = 0; for (Var *v = t->vars; v; v = v->next) { long e = place_(v, t->uni ? 0 : o, 0); if (t->uni) { if (e > m) m = e; } else o = e; if (v->t->align > t->align) t->align = v->t->align; }
      if (t->uni) o = m; t->size = (o + t->align - 1) / t->align * t->align; if (!t->size) t->size = 1; t->laid = 1; return;
    }
    for (Var *v = t->vars; v; v = v->next) if (v->sec == S_TEMP) z = place_(v, z, 0); else o = place_(v, o, v->sec == S_INOUT);
    t->size = (o + 7) / 8 * 8; t->tsize = (z + 7) / 8 * 8;
  }
  t->laid = 1;
}
static char *image(Type *t);
static void initval(Type *t, char *p) {
  if (t->kind == K_ARRAY) {
    int64_t n = t->size / t->elem->size, i = 0; int line = C.line; need("[");
    while (!eat("]")) {
      int64_t rep = 1; int q = P, par = 0; if (C.k == T_INT && !strcmp(T[P + 1].s, "(")) { rep = C.v.i; P += 2; par = 1; q = P; }
      for (int64_t k = 0; k < rep; k++) { if (i >= n) fail(line, "too many values for this array"); P = q; initval(t->elem, p + i++ * t->elem->size); } if (par) need(")"); if (!is("]")) need(",");
    }
  } else if (t->ref) fail(C.line, "set the reference in the code with REF=");
  else if (t->kind == K_STRUCT || t->kind == K_FB) { need("("); while (!eat(")")) { Tok *f = ident(); Var *v = fieldof(t, f->low); if (!v || v->sec == S_INOUT) fail(f->line, "%s has no %s", t->name, f->s); need(":="); initval(v->t, p + v->off); if (!is(")")) need(","); } }
  else { Node *e = coerce(expr(), t, "Start value"); if (e->isk) { curline = e->line; store(t, p, e->k); } else { Fr f = { 0, 0 }; if (e->ev == e_mem || e->ad) fail(e->line, "a start value must be constant"); store(t, p, e->ev(e, &f)); } }
}
static void fill(Var *v, char *p, int temps) {
  for (; v; v = v->next) if ((v->sec == S_TEMP) == temps && v->sec != S_INOUT) { if (v->t->kind == K_FB && (v->t->flags & M_ABSTRACT)) fail(v->line, "%s is ABSTRACT, no instance is possible", v->t->name); memcpy(p + v->off, image(v->t), v->t->size); if (v->tok >= 0) { int p0 = P; P = v->tok; initval(v->t, p + v->off); P = p0; } }
}
static char *image(Type *t) {
  if (t->img) return t->img; layout(t); char *m = mem(t->size);
  if (t->star) ;
  else if (t->kind == K_ARRAY) { char *e = image(t->elem); for (long i = 0; i < t->size; i += t->elem->size) memcpy(m + i, e, t->elem->size); }
  else if (t->kind == K_ENUM) { int z = 0; for (Var *v = t->vars; v; v = v->next) z |= !v->k.i; if (!z) store(t, m, t->vars->k); }
  else if (t->kind == K_STRUCT || t->kind == K_FB) { Type *o0 = own; Func *f0 = cfn; if (t->base) memcpy(m, image(t->base), t->base->size); own = t->kind == K_FB && t != glob ? t : 0; cfn = 0; if (t->kind == K_FB) *(Type **)m = t; fill(t->vars, m, 0); if (t->tsize) { t->timg = mem(t->tsize); fill(t->vars, t->timg, 1); } own = o0; cfn = f0; }
  return t->img = m;
}
static void prepfunc(Func *f) {
  own = f->owner && f->owner->kind == K_FB ? f->owner : 0; cfn = f; long o = 0; for (Var *v = f->vars; v; v = v->next) o = place_(v, o, v->sec == S_INOUT);
  if (f->ret) { Var *l = 0; addv(&f->rv, &l, f->name, f->ret, S_RET); o = place_(f->rv, o, 0); } f->size = (o + 7) / 8 * 8; f->img = mem(f->size); fill(f->vars, f->img, 0); if (f->ret) memcpy(f->img + f->rv->off, image(f->ret), f->ret->size);
}
static Node *body(int a, int b) { int k = T[b].k; T[b].k = T_EOF; P = a; loops = 0; Node *n = stmts(0, 0, 0, 1); T[b].k = k; return n; }
static void compfunc(Func *f) {
  own = f->owner && f->owner->kind == K_FB ? f->owner : 0; cfn = f; if (f->owner && f->owner->kind == K_IFACE) return; if (f->flags & M_ABSTRACT) return;
  f->body = body(f->b0, f->b1); if (f->s0 >= 0) f->set = body(f->s0, f->s1);
}
static void same(Func *m, Func *b) {
  if ((m->ret ? m->ret->kind : -1) != (b->ret ? b->ret->kind : -1)) fail(m->line, "%s must return the same type as the original", m->name); Var *x = m->vars, *y = b->vars;
  for (;; x = x->next, y = y->next) { while (x && (x->sec == S_VAR || x->sec == S_CONST)) x = x->next; while (y && (y->sec == S_VAR || y->sec == S_CONST)) y = y->next; if (!x && !y) return; if (!x || !y || x->sec != y->sec || x->low != y->low || x->t->kind != y->t->kind || x->t->size != y->t->size) fail(m->line, "%s must have the same parameters as the original", m->name); }
}
static void needall(Type *t, Type *i) { for (Func *m = i->meth; m; m = m->next) { Func *f = methof(t, m->low); if (!f || f->prop != m->prop) fail(0, "%s does not contain %s of %s", t->name, m->name, i->name); same(f, m); } for (int k = 0; k < i->nimpl; k++) needall(t, i->impl[k]); }
static void checkfb(Type *t) {
  for (Func *m = t->meth; m; m = m->next) { Func *b = t->base ? methof(t->base, m->low) : 0; if (b) { if (b->flags & M_FINAL) fail(m->line, "%s is FINAL and cannot be replaced", m->name); same(m, b); } }
  for (Type *x = t; x; x = x->base) { for (int i = 0; i < x->nimpl; i++) needall(t, x->impl[i]); if (!(t->flags & M_ABSTRACT)) for (Func *m = x->meth; m; m = m->next) if (methof(t, m->low)->flags & M_ABSTRACT) fail(0, "%s must contain the abstract method %s", t->name, m->name); }
}
static void libsetup(void) {
  Type *b = tBOOL, *u = findt(SYM("udint")), *t; Type *pv = bas(mkt(K_PTR, "PVOID", 8)); pv->elem = tVOID; Type *ms = mks(255); base[nbase].low = SYM("t_maxstring"); base[nbase++].t = ms;
  tEXC = mkt(K_ENUM, "ExceptionCode", 4); { static const struct { const char *n; uint32_t v; } E[] = { { "RTSEXCPT_NOEXCEPTION", 0 }, { "RTSEXCPT_UNKNOWN", 0xFFFFFFFF }, { "RTSEXCPT_WATCHDOG", 0x10 }, { "RTSEXCPT_ACCESS_VIOLATION", 0x51 }, { "RTSEXCPT_MISALIGNMENT", 0x100 }, { "RTSEXCPT_ARRAYBOUNDS", 0x101 }, { "RTSEXCPT_DIVIDEBYZERO", 0x102 }, { "RTSEXCPT_OVERFLOW", 0x103 }, { "RTSEXCPT_FPU_ERROR", 0x150 }, { "RTSEXCPT_FPU_DIVIDEBYZERO", 0x152 }, { "RTSEXCPT_VENDOR_EXCEPTION_BASE", 0x2000 }, { "RTSEXCPT_USER_EXCEPTION_BASE", 0x10000 } }; for (unsigned i = 0; i < sizeof E / sizeof *E; i++) { Var *v = addv(&tEXC->vars, &tEXC->last, E[i].n, tEXC, S_CONST); v->isk = 1; v->k.i = E[i].v; } }
  motionsetup(); tARG = mkrec("T_Arg", sizeof(Targ)); nf(tARG, "eType", tDINT, S_VAR, offsetof(Targ, kind)); nf(tARG, "cbLen", u, S_VAR, offsetof(Targ, len)); nf(tARG, "pData", pv, S_VAR, offsetof(Targ, p));
  { Type *w = findt(SYM("word")); t = tTSTR = mkrec("TIMESTRUCT", sizeof(Tstr)); t->align = 2; static const char *TN[] = { "wYear", "wMonth", "wDayOfWeek", "wDay", "wHour", "wMinute", "wSecond", "wMilliseconds" }; for (int i = 0; i < 8; i++) nf(t, TN[i], w, S_VAR, 2 * i); *(uint16_t *)t->img = 0; t = nat("FB_LocalSystemTime", sizeof(Lst), n_lst); nf(t, "bEnable", b, S_IN, offsetof(Lst, en)); nf(t, "dwCycle", findt(SYM("dword")), S_IN, offsetof(Lst, cyc)); nf(t, "bValid", b, S_OUT, offsetof(Lst, ok)); nf(t, "systemTime", tTSTR, S_OUT, offsetof(Lst, t)); }
  t = nat("FB_FormatString", sizeof(Fmt), n_fmt); nf(t, "sFormat", ms, S_IN, offsetof(Fmt, fmt)); static const char *AN[] = { "arg1", "arg2", "arg3", "arg4", "arg5", "arg6", "arg7", "arg8", "arg9", "arg10" }; for (int i = 0; i < 10; i++) nf(t, AN[i], tARG, S_IN, offsetof(Fmt, a) + i * sizeof(Targ)); nf(t, "bError", b, S_OUT, offsetof(Fmt, err)); nf(t, "nErrId", u, S_OUT, offsetof(Fmt, id)); nf(t, "sOut", ms, S_OUT, offsetof(Fmt, out));
}
static void setup(void) {
  tBOOL = bas(mkt(K_BOOL, "BOOL", 1)); mki("SINT", 8, 1); tINT = mki("INT", 16, 1); tDINT = mki("DINT", 32, 1); tLINT = mki("LINT", 64, 1); mki("USINT", 8, 0); mki("UINT", 16, 0); mki("UDINT", 32, 0); mki("ULINT", 64, 0); mki("BYTE", 8, 0); Type *w = mki("WORD", 16, 0); mki("DWORD", 32, 0); mki("LWORD", 64, 0);
  tREAL = bas(mkt(K_REAL, "REAL", 4)); tLREAL = bas(mkt(K_REAL, "LREAL", 8)); tTIME = bas(mkt(K_TIME, "TIME", 4)); tLTIME = bas(mkt(K_TIME, "LTIME", 8)); tSTR = mks(80); tWSTR = mkw(80); tDATE = bas(mkt(K_DATE, "DATE", 4)); tDT = bas(mkt(K_DATE, "DT", 4)); tTOD = bas(mkt(K_DATE, "TOD", 4)); base[nbase].low = SYM("date_and_time"); base[nbase++].t = tDT; base[nbase].low = SYM("time_of_day"); base[nbase++].t = tTOD; tLIT = mkt(K_LIT, "INT", 8); tRLIT = mkt(K_RLIT, "LREAL", 8); tVOID = mkt(K_VOID, "", 8); Type *b = tBOOL, *t;
  struct { const char *n; void (*f)(char *); } tm[] = { { "TON", n_ton }, { "TOF", n_tof }, { "TP", n_tp } }; for (int i = 0; i < 3; i++) { t = nat(tm[i].n, sizeof(Tim), tm[i].f); nf(t, "IN", b, S_IN, offsetof(Tim, in)); nf(t, "PT", tTIME, S_IN, offsetof(Tim, pt)); nf(t, "Q", b, S_OUT, offsetof(Tim, q)); nf(t, "ET", tTIME, S_OUT, offsetof(Tim, et)); }
  for (int i = 0; i < 2; i++) { t = nat(i ? "F_TRIG" : "R_TRIG", sizeof(Trg), i ? n_ft : n_rt); nf(t, "CLK", b, S_IN, offsetof(Trg, clk)); nf(t, "Q", b, S_OUT, offsetof(Trg, q)); }
  t = nat("CTU", sizeof(Ctr), n_ctu); nf(t, "CU", b, S_IN, offsetof(Ctr, cu)); nf(t, "RESET", b, S_IN, offsetof(Ctr, reset)); nf(t, "PV", w, S_IN, offsetof(Ctr, pv)); nf(t, "Q", b, S_OUT, offsetof(Ctr, q)); nf(t, "CV", w, S_OUT, offsetof(Ctr, cv));
  t = nat("CTD", sizeof(Ctr), n_ctd); nf(t, "CD", b, S_IN, offsetof(Ctr, cd)); nf(t, "LOAD", b, S_IN, offsetof(Ctr, load)); nf(t, "PV", w, S_IN, offsetof(Ctr, pv)); nf(t, "Q", b, S_OUT, offsetof(Ctr, q)); nf(t, "CV", w, S_OUT, offsetof(Ctr, cv));
  t = nat("CTUD", sizeof(Ctr), n_ctud); nf(t, "CU", b, S_IN, offsetof(Ctr, cu)); nf(t, "CD", b, S_IN, offsetof(Ctr, cd)); nf(t, "RESET", b, S_IN, offsetof(Ctr, reset)); nf(t, "LOAD", b, S_IN, offsetof(Ctr, load)); nf(t, "PV", w, S_IN, offsetof(Ctr, pv)); nf(t, "QU", b, S_OUT, offsetof(Ctr, qu)); nf(t, "QD", b, S_OUT, offsetof(Ctr, qd)); nf(t, "CV", w, S_OUT, offsetof(Ctr, cv));
  t = nat("SR", sizeof(Lat), n_sr); nf(t, "SET1", b, S_IN, offsetof(Lat, a)); nf(t, "RESET", b, S_IN, offsetof(Lat, b)); nf(t, "Q1", b, S_OUT, offsetof(Lat, q)); t = nat("RS", sizeof(Lat), n_rs); nf(t, "SET", b, S_IN, offsetof(Lat, a)); nf(t, "RESET1", b, S_IN, offsetof(Lat, b)); nf(t, "Q1", b, S_OUT, offsetof(Lat, q));
  libsetup(); devsetup();
}

#ifdef IAD
#include "iad.h"
#define IADF(x) x;
#else
#define IADF(x)
#endif
/* ---------- interface for the command line, the browser and tests ---------- */
#ifdef __wasm__
#define TRY(bad) errmsg[0] = 0;
#else
#define TRY(bad) errmsg[0] = 0; if (setjmp(trap)) return bad;
#endif
API(st_free) void st_free(void) {
  for (int i = 0; i < nblocks; i++) free(blocks[i]); free(blocks); blocks = 0; nblocks = cblocks = 0; free(T); T = 0; nT = cT = P = 0; memset(names, 0, sizeof names); types = glob = mainprog = own = 0; funcs = cfn = 0; nbase = 0; nregs = lastreg = 0; heap = 0; exc = hard = 0; naxes = 0; for (int i = 0; i < 16; i++) rec[i].t = 0; recn = 0; nlinks = 0; now = 0; warns[0] = 0; sp = tp = 0; loops = nest = depth = 0;
  dbg = ndl = dhold = 0; dpos = 0; dsave = dobj = dstmt = dbp = 0; pokes = pokel = 0;
}
/* Which PROGRAM the task calls: MAIN if there is one, otherwise the last one that no other calls. */
static void choose(void) { Type *m = 0; for (Type *t = types; t; t = t->next) if (t->prog) { if (t->low == SYM("main")) { mainprog = t; return; } if (!m && !(t->flags & M_CALLED)) m = t; } if (m) mainprog = m; }
API(st_load) int st_load(const char *src) {
  st_free(); TRY(0) stk = mem(STACK); txt = mem(TEXT); region(stk, STACK, 0); region(heap = mem(HEAP), HEAP, 1); heapreg = 1; ((Hd *)heap)->n = HEAP - 16; setup(); lex(src); prescan(); unit(); if (glob) { glob->laid = 0; image(glob); region(glob->img, glob->size, 1); }
  for (Type *t = types; t; t = t->next) image(t); for (Type *t = types; t; t = t->next) if (t->prog) { t->inst = mem(t->size); memcpy(t->inst, t->img, t->size); region(t->inst, t->size, 1); }
  for (Func *f = funcs; f; f = f->next) prepfunc(f); for (Type *t = types; t; t = t->next) for (Func *m = t->meth; m; m = m->next) prepfunc(m);
  for (Type *t = types; t; t = t->next) if (t->kind == K_FB) checkfb(t);
  for (Func *f = funcs; f; f = f->next) compfunc(f); for (Type *t = types; t; t = t->next) { for (Func *m = t->meth; m; m = m->next) compfunc(m); if (t->kind == K_FB) { own = t; cfn = 0; t->body = body(t->b0, t->b1); } }
  choose(); findaxes(); findlinks(); IADF(iadfind()) return 1;
}
API(st_error) const char *st_error(void) { return errmsg; }
API(st_errline) int st_errline(void) { return errline; }
API(st_warnings) char *st_warnings(void) { return warns; }
API(st_type) Type *st_type(const char *n) { return n ? findt(intern(n, strlen(n), 1)) : mainprog; }
/* The global variables: their type and the place where they are. */
API(st_global) Type *st_global(void) { return glob; } API(st_gimg) char *st_gimg(void) { return glob ? glob->img : 0; }
API(st_new) char *st_new(Type *t) { TRY(0) if (!t) fail(0, "nothing to run: a PROGRAM is missing"); if (t->flags & M_ABSTRACT) fail(0, "%s is ABSTRACT, no instance is possible", t->name); if (t->prog) { for (Type *x = types; x; x = x->next) if (x->prog) memcpy(x->inst, x->img, x->size); return t->inst; } char *m = mem(t->size); memcpy(m, image(t), t->size); region(m, t->size, 1); return m; }
API(st_inst) char *st_inst(Type *t) { return t ? t->inst : 0; }
API(st_run) int st_run(char *o, int n, int ms) { dbg = 0; exc = hard = 0; sp = tp = 0; depth = 0; TRY(0) for (int i = 0; i < n; i++) { loopsum = 0; devio(0); IADF(iadin()) runfb(*(Type **)o, o); devio(1); now += ms; nctask(ms); IADF(iadstep(ms)) devstep(ms); recstep(); } return 1; }
/* Debugger. st_break(line, on) sets a breakpoint. st_debug runs until the next stop or the end of the cycle; mode: 0 to the next
   breakpoint, 1 next statement, 2 next statement without going into calls, 3 out of the present call. After it, st_held() tells
   if the program stands inside a cycle; otherwise the cycle is finished, or there was an error. */
static void dcopy(char *o, int back) { (void)o; long z = 0; for (int i = 0; i < nregs; i++) if (regs[i].keep) z += regs[i].n; if (!back) { if (dsz < z || !dsave) dsave = mem(dsz = z); dnow = now; } else now = dnow; z = 0; for (int i = 0; i < nregs; i++) if (regs[i].keep) { if (back) memcpy(regs[i].p, dsave + z, regs[i].n); else memcpy(dsave + z, regs[i].p, regs[i].n); z += regs[i].n; } }
API(st_held) int st_held(void) { return dpos > 0; }
static void dend(void) { dbg = 0; dpos = 0; pokes = pokel = 0; }
API(st_debug) int st_debug(char *o, int ms, int mode) {
  sp = tp = 0; depth = 0; loopsum = 0; exc = hard = 0; dcopy(o, dpos > 0); if (!dpos) pokes = 0; pokel = pokes; dcount = 0; dlast = 0; dl_ = 0; dmode = mode; dhold = 0; dbg = 1;
#ifndef __wasm__
  errmsg[0] = 0; if (setjmp(trap)) { dbg = 0; if (!dhold) { dend(); return 0; } return 2; }
#endif
  devio(0); IADF(iadin()) runfb(*(Type **)o, o); devio(1); now += ms; nctask(ms); IADF(iadstep(ms)) devstep(ms); recstep(); dend(); return 1;
}
API(st_hold) int st_hold(void) { dbg = 0; if (!dhold) dend(); return dhold; }   /* the browser calls this after an error: was it a stop? */
API(st_break) void st_break(int line, int on) { if (line > 0 && line < ndl) dbp[line] = on && dstmt[line]; else if (!line && ndl) memset(dbp, 0, ndl); }
API(st_isline) int st_isline(int line) { return line > 0 && line < ndl && dstmt[line]; }
API(st_dtop) int st_dtop(void) { return dtop; } API(st_dline) int st_dline(int k) { return dfr[k].line; } API(st_dself) char *st_dself(int k) { return dfr[k].self; } API(st_dframe) char *st_dframe(int k) { return dfr[k].l; }
API(st_dfunc) Func *st_dfunc(int k) { return dfr[k].f; } API(st_dset) int st_dset(int k) { return dfr[k].set; } API(st_dtype) Type *st_dtype(int k) { return dfr[k].f ? dfr[k].f->owner : dfr[k].fb; }
API(st_fname) const char *st_fname(Func *f) { return f->name; }
/* The place of a variable: behind VAR_IN_OUT stands only an address. */
API(st_at) char *st_at(Var *v, char *base) { return v->sec == S_INOUT ? *(char **)(base + v->off) : base + v->off; }
static void poke(Type *t, char *p) { if (!dpos) return; Poke *k = mem(sizeof *k), **e = &pokes; k->at = dpos; k->p = p; k->n = t->size; k->d = mem(t->size); memcpy(k->d, p, t->size); while (*e) e = &(*e)->next; *e = k; }
API(st_time) double st_time(void) { return (double)now; } API(st_settime) void st_settime(double t) { now = (int64_t)t; }
API(st_vars) Var *st_vars(Type *t) { return t->vars; } API(st_base) Type *st_base(Type *t) { return t->base; }
API(st_next) Var *st_next(Var *v) { return v->next; } API(st_vname) const char *st_vname(Var *v) { return v->name; } API(st_vtype) Type *st_vtype(Var *v) { return v->t; } API(st_voff) int st_voff(Var *v) { return v->off; } API(st_vsec) int st_vsec(Var *v) { return v->sec; }
API(st_vval) int st_vval(Var *v) { return (int)v->k.i; }
API(st_tname) const char *st_tname(Type *t) { return t->name; } API(st_kind) int st_kind(Type *t) { return t->kind == K_DATE ? K_TIME : t->kind; } API(st_size) int st_size(Type *t) { return t->size; } API(st_elem) Type *st_elem(Type *t) { return t->elem; } API(st_dims) int st_dims(Type *t) { return t->nd; } API(st_lo) int st_lo(Type *t, int i) { return t->dl[i]; } API(st_hi) int st_hi(Type *t, int i) { return t->dh[i]; }
API(st_geti) double st_geti(Type *t, char *p) { Val v = load(t, p); return t->kind == K_REAL ? v.r : (double)v.i; }
API(st_text) const char *st_text(Type *t, char *p) { static char b[1024]; if (t->wide) wget(p, t->len, b); else snprintf(b, sizeof b, "%s", p); return b; }
API(st_date) int st_date(Type *t) { return t->kind == K_DATE; } API(st_ref) int st_ref(Type *t) { return t->ref; }
API(st_setd) int st_setd(Type *t, char *p, double d) { TRY(0) Val v; if (t->kind == K_REAL) v.r = d; else v.i = (int64_t)d; store(t, p, v); poke(t, p); return 1; }
API(st_sets) int st_sets(Type *t, char *p, const char *s) { TRY(0) store(t, p, (Val){ .p = (void *)s }); poke(t, p); return 1; }
/* A date or a time of day, written as in the code; the letters before # may be missing. */
API(st_setdate) int st_setdate(Type *t, char *p, const char *w) { TRY(0) const char *q = strchr(w, '#'); q = q ? q + 1 : w; store(t, p, ival(datelit(q, strlen(q), t == tDATE ? 0 : t == tDT ? 1 : 2, 0))); poke(t, p); return 1; }
API(st_alloc) char *st_alloc(int n) { return malloc(n); } API(st_release) void st_release(char *p) { free(p); }
/* A value as text, the way it would be written in the code. */
static int show(Type *t, char *p, char *b, int n) {
  if (t->kind == K_STR) { char w[1024]; if (t->wide) wget(p, t->len, w); return snprintf(b, n, t->wide ? "\"%s\"" : "'%s'", t->wide ? w : p); }
  Val v = load(t, p); static int deep;
  switch (t->kind) {
  case K_DATE: { int y, m, d; int64_t x = v.i; daysplit(x / 86400, &y, &m, &d); int k = x % 86400; return t == tDATE ? snprintf(b, n, "D#%d-%02d-%02d", y, m, d) : t == tDT ? snprintf(b, n, "DT#%d-%02d-%02d-%02d:%02d:%02d", y, m, d, k / 3600, k / 60 % 60, k % 60) : snprintf(b, n, "TOD#%02d:%02d:%06.3f", (int)(x / 3600000), (int)(x / 60000 % 60), x % 60000 / 1000.); }
  case K_BOOL: return snprintf(b, n, v.i ? "TRUE" : "FALSE"); case K_INT: return t->sg || t->bits < 64 ? snprintf(b, n, "%lld", (long long)v.i) : snprintf(b, n, "%llu", (unsigned long long)v.i);
  case K_REAL: { char w[64]; snprintf(w, 64, "%.*g", t->size == 4 ? 6 : 10, v.r); return snprintf(b, n, "%s%s", w, strpbrk(w, ".en") ? "" : ".0"); } case K_TIME: return v.i % 1000 ? snprintf(b, n, "%lld ms", (long long)v.i) : snprintf(b, n, "%lld s", (long long)v.i / 1000);
  case K_ENUM: for (Var *x = t->vars; x; x = x->next) if (x->k.i == v.i) return snprintf(b, n, "%s", x->name); return snprintf(b, n, "%lld", (long long)v.i); case K_PTR: if (t->ref && v.p && deep < 3 && okptr(v.p, t->elem->size)) { deep++; int o = show(t->elem, v.p, b, n); deep--; return o; } if (t->ref) return snprintf(b, n, "REF= 0"); return snprintf(b, n, v.p ? "pointer" : "0"); case K_IFACE: return snprintf(b, n, "%s", v.p ? (*(Type **)v.p)->name : "0");
  case K_ARRAY: { int o = snprintf(b, n, "["); long c = t->size / t->elem->size; for (long i = 0; i < c && o < n - 24; i++) { if (i) o += snprintf(b + o, n - o, ", "); if (i == 40) { o += snprintf(b + o, n - o, "..."); break; } o += show(t->elem, p + i * t->elem->size, b + o, n - o); if (o >= n) return n - 1; } return o + snprintf(b + o, n - o, "]"); }
  case K_STRUCT: { int o = snprintf(b, n, "("); int k = 0; for (Var *x = t->vars; x && o < n - 40; x = x->next) { o += snprintf(b + o, n - o, "%s%s=", k++ ? ", " : "", x->name); o += show(x->t, p + x->off, b + o, n - o); if (o >= n) return n - 1; } return o + snprintf(b + o, n - o, ")"); }
  }
  return snprintf(b, n, "%s", t->name);
}
API(st_show) const char *st_show(Type *t, char *p) { static char b[2000]; show(t, p, b, sizeof b); return b; }
/* Functions and methods can be called directly, with a frame that the caller fills. */
API(st_func) Func *st_func(Type *t, const char *n) { const char *l = intern(n, strlen(n), 1); if (t) return methof(t, l); for (Func *f = funcs; f; f = f->next) if (f->low == l) return f; return 0; }
API(st_fvars) Var *st_fvars(Func *f) { return f->vars; } API(st_fret) Var *st_fret(Func *f) { return f->rv; }
API(st_frame) char *st_frame(Func *f) { char *m = mem(f->size); memcpy(m, f->img, f->size); region(m, f->size, 0); return m; }
#ifdef __wasm__
API(st_body) int st_body(Node *b, Fr *f) { return b->ex(b, f); }
#endif
API(st_call) int st_call(Func *f, char *frame, char *self) { exc = hard = 0; sp = tp = 0; depth = 0; loopsum = 0; TRY(0) Fr g = { frame, self }; runbody(f->body, &g); return 1; }

/* Writes a small test program for code that has only a function block or a function. */
static void tname(Type *t, char *b, int n) {
  if (t->kind == K_ARRAY) { int o = snprintf(b, n, "ARRAY["); for (int i = 0; i < t->nd; i++) o += snprintf(b + o, n - o, "%s%lld..%lld", i ? ", " : "", (long long)t->dl[i], (long long)t->dh[i]); o += snprintf(b + o, n - o, "] OF "); tname(t->elem, b + o, n - o); }
  else if (t->kind == K_STR && t->len != 80) snprintf(b, n, "%s(%d)", t->name, t->len); else if (t->elem == tVOID && t->kind == K_PTR) snprintf(b, n, "PVOID"); else if (t->kind == K_PTR) { int o = snprintf(b, n, t->ref ? "REFERENCE TO " : "POINTER TO "); tname(t->elem, b + o, n - o); } else snprintf(b, n, "%s", t->name);
}
static int demovars(Type *fb, Var *v, char *img, char *b, int o, int n) {
  if (fb) { if (fb->base) o = demovars(fb->base, 0, img, b, o, n); v = fb->vars; }
  for (; v && o < n - 300; v = v->next) if (v->sec == S_IN || v->sec == S_OUT || v->sec == S_INOUT) {
    char t[120], k[120] = ""; tname(v->t, t, 120); if (v->sec == S_IN && v->t->kind <= K_STR) { if (v->t->kind == K_TIME) snprintf(k, 120, "T#%lldMS", (long long)load(v->t, img + v->off).i); else show(v->t, img + v->off, k, 100); }
    o += snprintf(b + o, n - o, "    %-10s : %s%s%s;\n", v->name, t, *k ? " := " : "", k);
  }
  return o;
}
static int demoargs(Type *fb, Var *v, char *b, int o, int n, int *c) {
  if (fb) { if (fb->base) o = demoargs(fb->base, 0, b, o, n, c); v = fb->vars; }
  for (; v && o < n - 300; v = v->next) if (v->sec == S_IN || v->sec == S_OUT || v->sec == S_INOUT) o += snprintf(b + o, n - o, "%s\n    %s %s %s", (*c)++ ? "," : "", v->name, v->sec == S_OUT ? "=>" : ":=", v->name);
  return o;
}
API(st_demo) const char *st_demo(void) {
  static char b[6000]; int n = sizeof b, c = 0; Type *t = types; while (t && (t->kind != K_FB || (t->flags & M_ABSTRACT))) t = t->next; Func *f = t ? 0 : funcs; b[0] = 0; if (!t && !f) return b;
  int o = snprintf(b, n, "PROGRAM P_Test\nVAR\n"); char r[120];
  if (t) o += snprintf(b + o, n - o, "    fbTest     : %s;\n", t->name); else if (f->ret) { tname(f->ret, r, 120); o += snprintf(b + o, n - o, "    Result     : %s;\n", r); }
  o = demovars(t, f ? f->vars : 0, t ? image(t) : f->img, b, o, n); o += snprintf(b + o, n - o, "END_VAR\n// ---------- Implementation ----------\n%s(", t ? "fbTest" : f->name);
  if (f && f->ret) { o -= strlen(f->name) + 1; o += snprintf(b + o, n - o, "Result := %s(", f->name); } o = demoargs(t, f ? f->vars : 0, b, o, n, &c); snprintf(b + o, n - o, ");\n"); return b;
}

#if !defined(__wasm__) && !defined(ST_LIBRARY)
#include <time.h>
/* An expression or statement from the command line, compiled inside the program. */
static Node *snippet(const char *s, int st) { TRY(0) int p0 = nT; lex(s); P = p0; own = mainprog; cfn = 0; Node *n = st ? stmts(0, 0, 0, 1) : expr(); if (C.k != T_EOF) fail(0, "unexpected '%s'", C.s); return n; }
static int evalshow(Node *n, char *o, char *b, int z) { TRY(0) Fr f = { 0, o }; long t0 = tp; Val v = n->ev(n, &f); if (n->t->kind == K_LIT) snprintf(b, z, "%lld", (long long)v.i); else if (n->t->kind >= K_STR && n->t->kind != K_ENUM && n->t->kind != K_PTR && n->t->kind != K_IFACE) show(n->t, v.p, b, z); else { char m[8]; Type *t = n->t == tRLIT ? tLREAL : n->t; store(t, m, v); show(t, m, b, z); } tp = t0; return 1; }
static int exec1(Node *n, char *o) { TRY(0) Fr f = { 0, o }; n->ex(n, &f); return 1; }
static int bad(const char *file) { fprintf(stderr, "%s:%d: error: %s\n", file, errline, errmsg); return 1; }
int main(int argc, char **argv) {
  const char *file = 0, *watch[32], *set[64]; int nw_ = 0, ns = 0, n = -1, ms = 10, all = 0, bench = 0, stop = 0;
  for (int i = 1; i < argc; i++) {
    if (argv[i][0] == '-' && argv[i][1] && i + 1 < argc && strchr("ndwsg", argv[i][1])) { char o = argv[i][1]; const char *a = argv[++i]; if (o == 'n') n = atoi(a); else if (o == 'g') stop = atoi(a); else if (o == 'd') ms = atoi(a); else if (o == 'w' && nw_ < 32) watch[nw_++] = a; else if (o == 's' && ns < 64) set[ns++] = a; }
    else if (!strcmp(argv[i], "-a")) all = 1; else if (!strcmp(argv[i], "-b")) bench = 1; else file = argv[i];
  }
  if (!file) { puts("st - Structured Text checker and simulator\n\n  st file.st                       check the code\n  st file.st -n 500                run 500 cycles, show the variables at the end\n  st file.st -n 500 -w bLamp       show a line whenever bLamp changes\n  st file.st -n 500 -s '100: bStart := TRUE;'   do this in cycle 100\n  st file.st -n 500 -s '100: #1020 12.5'        set value 1020 of the simulated devices (st_devset in devices.h)\n\n  -d ms   cycle time (10)     -a   show every cycle     -b   measure the speed\n  -g 12   stop at line 12 and show the way from there, statement by statement"); return 2; }
  FILE *f = strcmp(file, "-") ? fopen(file, "rb") : stdin; if (!f) { perror(file); return 2; } char *src = 0; size_t z = 0, r; do { src = realloc(src, z + 65537); r = fread(src + z, 1, 65536, f); z += r; } while (r); src[z] = 0;
  if (!st_load(src)) return bad(file); if (n < 0) { if (!mainprog) printf("%s\n", st_demo()); else printf("%s: OK\n", file); return 0; } char *o = st_new(mainprog); if (!o) return bad(file);
  Node *W[32], *S[64]; int at[64]; static char old[32][400]; for (int i = 0; i < nw_; i++) if (!(W[i] = snippet(watch[i], 0))) return bad(watch[i]);
  for (int i = 0; i < ns; i++) { char *q; at[i] = strtol(set[i], &q, 10); if (*q != ':') { fprintf(stderr, "-s needs 'cycle: statement;'\n"); return 2; } if (q[1 + strspn(q + 1, " ")] == '#') { set[i] = q + 2 + strspn(q + 1, " "); S[i] = 0; } else if (!(S[i] = snippet(q + 1, 1))) return bad(set[i]); }
  if (bench) { clock_t c = clock(); if (!st_run(o, n, ms)) return bad(file); double s = (double)(clock() - c) / CLOCKS_PER_SEC; printf("%d cycles in %.3f s, %.3f microseconds per cycle\n", n, s, s / n * 1e6); return 0; }
  if (stop) {
    if (!st_isline(stop)) { fprintf(stderr, "there is no statement in line %d\n", stop); return 2; } st_break(stop, 1); int k = 1, m = D_GO, c = 0;
    while (k <= (n < 1 ? 1 : n) && c < 200) { int r = st_debug(o, ms, m); if (!r) return bad(file); if (r == 1) { if (m != D_GO) printf("cycle %d finished\n", k); k++; continue; } m = D_IN; c++; printf("cycle %d, line %d, depth %d:", k, dline, dtop); for (Var *v = mainprog->vars; v; v = v->next) if (v->t->kind <= K_ENUM) printf(" %s=%s", v->name, st_show(v->t, o + v->off)); puts(""); }
    return 0;
  }
  if (nw_) { printf("%7s %9s", "cycle", "time"); for (int i = 0; i < nw_; i++) printf("  %-14s", watch[i]); puts(""); }
  for (int k = 1; k <= n; k++) {
    for (int i = 0; i < ns; i++) if (at[i] == k) { if (!S[i]) { char *e; long d = strtol(set[i], &e, 10); st_devset((int)d, atof(e)); } else if (!exec1(S[i], o)) return bad(set[i]); } int64_t t = now; if (!st_run(o, 1, ms)) return bad(file); int ch = all || k == 1;
    for (int i = 0; i < nw_; i++) { char b[400]; if (!evalshow(W[i], o, b, sizeof b)) return bad(watch[i]); if (strcmp(b, old[i])) { ch = 1; strcpy(old[i], b); } }
    if (ch && nw_) { printf("%7d %6lld ms", k, (long long)t); for (int i = 0; i < nw_; i++) printf("  %-14s", old[i]); puts(""); }
  }
  if (!nw_) for (Var *v = mainprog->vars; v; v = v->next) if (v->sec != S_TEMP && v->sec != S_INOUT) printf("  %-16s = %s\n", v->name, st_show(v->t, o + v->off));
  if (warns[0]) printf("\nWarnings:\n%s", warns); free(src); return 0;
}
#endif
