/* esi.c - see esi.h */
#include "esi.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* ---------- memory: one arena ---------- */
typedef struct Block { struct Block *next; size_t used, cap; } Block;
static Block *arena;
static void *mem(size_t n) {
    n = (n + 15) & ~(size_t)15;
    if (!arena || arena->used + n > arena->cap) {
        size_t cap = !arena ? (1u << 14) : arena->cap < (1u << 20) ? arena->cap * 2 : (1u << 20);
        if (cap < n) cap = n;
        Block *b = calloc(1, 32 + cap);
        if (!b) { fputs("esi: out of memory\n", stderr); exit(2); }
        b->cap = cap; b->next = arena; arena = b;
    }
    void *p = (char *)arena + 32 + arena->used;
    arena->used += n;
    return p;
}
void *esi_arena_swap(void *a) { Block *old = arena; arena = a; return old; }
void esi_arena_free(void *a) { for (Block *b = a; b; ) { Block *next = b->next; free(b); b = next; } }
void esi_free(void) { esi_arena_free(esi_arena_swap(NULL)); }
static char *dupn(const char *s, size_t n) { char *p = mem(n + 1); memcpy(p, s, n); return p; }
static char *dup(const char *s) { return dupn(s, strlen(s)); }
static void push(List *L, void *x) {
    if (L->n == L->cap) {
        int cap = L->cap ? L->cap * 2 : 4;
        void **v = mem((size_t)cap * sizeof *v);
        if (L->n) memcpy(v, L->v, (size_t)L->n * sizeof *v);
        L->v = v; L->cap = cap;
    }
    L->v[L->n++] = x;
}
typedef struct { char *s; size_t n, cap; } Str;
static void add(Str *b, const char *s, size_t n) {
    if (b->n + n + 1 > b->cap) {
        size_t cap = b->cap ? b->cap * 2 : 16;
        while (cap < b->n + n + 1) cap *= 2;
        char *p = mem(cap);
        if (b->n) memcpy(p, b->s, b->n);
        b->s = p; b->cap = cap;
    }
    memcpy(b->s + b->n, s, n); b->n += n; b->s[b->n] = 0;
}
static void adds(Str *b, const char *s) { add(b, s, strlen(s)); }
#define FMT(...) (snprintf(NULL, 0, __VA_ARGS__))
static char *fmt_buf(int n) { return mem((size_t)n + 1); }
#define fmt(out, ...) do { int n_ = FMT(__VA_ARGS__); out = fmt_buf(n_); snprintf(out, (size_t)n_ + 1, __VA_ARGS__); } while (0)

/* ---------- characters ---------- */
static int lower(int c) { return c >= 'A' && c <= 'Z' ? c + 32 : c; }
static int upper(int c) { return c >= 'a' && c <= 'z' ? c - 32 : c; }
static int space(int c) { return c == ' ' || (c >= 9 && c <= 13); }
static int digit(int c) { return c >= '0' && c <= '9'; }
static int hexv(int c) { return digit(c) ? c - '0' : lower(c) >= 'a' && lower(c) <= 'f' ? lower(c) - 'a' + 10 : -1; }
static int word(int c) { return digit(c) || (lower(c) >= 'a' && lower(c) <= 'z') || c == '_'; }
static int ieq(const char *a, const char *b) { for (; *a && *b; a++, b++) if (lower(*a) != lower(*b)) return 0; return *a == *b; }
static char *lowered(const char *s) { char *p = dup(s); for (char *q = p; *q; q++) *q = (char)lower(*q); return p; }
static void utf8(Str *b, unsigned c) {
    char u[4]; int n;
    if (c < 0x80) { u[0] = (char)c; n = 1; }
    else if (c < 0x800) { u[0] = (char)(0xC0 | c >> 6); u[1] = (char)(0x80 | (c & 63)); n = 2; }
    else if (c < 0x10000) { u[0] = (char)(0xE0 | c >> 12); u[1] = (char)(0x80 | (c >> 6 & 63)); u[2] = (char)(0x80 | (c & 63)); n = 3; }
    else { u[0] = (char)(0xF0 | c >> 18); u[1] = (char)(0x80 | (c >> 12 & 63)); u[2] = (char)(0x80 | (c >> 6 & 63)); u[3] = (char)(0x80 | (c & 63)); n = 4; }
    add(b, u, (size_t)n);
}

/* Own search functions: some C libraries (zig's WebAssembly one) read to the end of the text
 * on every strchr/strstr, which makes a big file take quadratic time. These stop at the first hit. */
static const char *find_c(const char *s, char c) { for (; *s; s++) if (*s == c) return s; return NULL; }
static const char *find_s(const char *s, const char *w) {
    for (; *s; s++) { size_t i = 0; while (w[i] && s[i] == w[i]) i++; if (!w[i]) return s; }
    return NULL;
}
/* ---------- XML ---------- */
typedef struct { char *k, *v; } Attr;
struct Node { char *n; List a, c; Str t; size_t from, to; int sliced; };

static char *unent(const char *s, size_t n) {
    Str o = {0}; add(&o, "", 0);
    for (size_t i = 0; i < n; ) {
        const char *amp = memchr(s + i, '&', n - i);
        if (!amp) { add(&o, s + i, n - i); break; }
        add(&o, s + i, (size_t)(amp - s) - i); i = (size_t)(amp - s);
        size_t j = i + 1; while (j < n && j - i < 16 && (word(s[j]) || s[j] == '#')) j++;
        if (j < n && s[j] == ';' && j > i + 1) {
            const char *e = s + i + 1; size_t el = j - i - 1;
            static const char *nm[] = {"lt", "gt", "amp", "quot", "apos"}; static const char ch[] = "<>&\"'";
            int done = 0;
            for (int k = 0; k < 5; k++) if (el == strlen(nm[k]) && !memcmp(e, nm[k], el)) { add(&o, ch + k, 1); done = 1; }
            if (!done && e[0] == '#' && el > 1) {
                int hx = lower(e[1]) == 'x'; unsigned long c = 0; size_t k = hx ? 2 : 1; int ok = k < el;
                for (; k < el; k++) { int v = hexv(e[k]); if (v < 0 || v >= (hx ? 16 : 10)) { ok = 0; break; } if (c < 0x200000) c = c * (hx ? 16 : 10) + (unsigned)v; }
                if (ok && c && c < 0x110000) { utf8(&o, (unsigned)c); done = 1; }
            }
            if (done) { i = j + 1; continue; }
        }
        add(&o, "&", 1); i++;
    }
    return o.s;
}
static const char *local(const char *s, size_t *n) {
    const char *c = memchr(s, ':', *n);
    if (c) { *n -= (size_t)(c + 1 - s); return c + 1; }
    return s;
}
static void warnf(File *f, size_t at, const char *m) {
    if (f->warn.n >= 60) return;
    Warn *w = mem(sizeof *w); w->line = 1;
    for (size_t k = 0; k < at && k < f->len; k++) if (f->text[k] == '\n') w->line++;
    w->msg = dup(m); push(&f->warn, w);
}
static void warn0(File *f, const char *m) { warnf(f, 0, m); ((Warn *)f->warn.v[f->warn.n - 1])->line = 0; }
/* the end of an element that starts at i, without building it */
static long end_of(const char *s, size_t i, const char *name) {
    int depth = 0; size_t nl = strlen(name); const char *p = s + i;
    while ((p = find_c(p, '<'))) {
        if (!strncmp(p, "<!--", 4)) { const char *e = find_s(p + 4, "-->"); if (!e) return -1; p = e + 3; continue; }
        if (!strncmp(p, "<![CDATA[", 9)) { const char *e = find_s(p + 9, "]]>"); if (!e) return -1; p = e + 3; continue; }
        const char *q = p + 1; int closing = *q == '/'; if (closing) q++;
        const char *x = q; while (word(*x) || *x == '.' || *x == '-') x++;
        if (*x == ':') q = x + 1;
        if (strncmp(q, name, nl) || !(space(q[nl]) || q[nl] == '/' || q[nl] == '>')) { p++; continue; }
        const char *g = find_c(q + nl, '>'); if (!g) return -1;
        if (closing) { if (--depth <= 0) return (long)(g + 1 - s); }
        else if (g[-1] != '/') depth++;
        else if (!depth) return (long)(g + 1 - s);
        p = g + 1;
    }
    return -1;
}
static Node *node(const char *n, size_t len) { Node *x = mem(sizeof *x); x->n = dupn(n, len); return x; }
/* slicing: <Device> in <Devices> and <Module> in <Modules> stay as a slice and are not built */
static Node *xml(File *f, size_t from, size_t to, int warn, int slicing) {
    const char *s = f->text; Node *root = node("#", 1); List st = {0}; push(&st, root);
    size_t i = from;
#define W(at, ...) do { if (warn) { char *m_; fmt(m_, __VA_ARGS__); warnf(f, at, m_); } } while (0)
    while (i < to) {
        Node *cur = st.v[st.n - 1];
        const char *lt = memchr(s + i, '<', to - i); size_t j = lt ? (size_t)(lt - s) : to;
        if (j > i) { char *t = unent(s + i, j - i); adds(&cur->t, t); }
        if (j >= to) break;
        unsigned char c = (unsigned char)s[j + 1];
        if (c == '!') {
            if (!strncmp(s + j, "<!--", 4)) { const char *e = find_s(s + j + 4, "-->"); if (!e) { W(j, "comment is not closed"); break; } i = (size_t)(e - s) + 3; }
            else if (!strncmp(s + j, "<![CDATA[", 9)) { const char *e = find_s(s + j, "]]>"); if (!e) { W(j, "CDATA is not closed"); break; } add(&cur->t, s + j + 9, (size_t)(e - s) - j - 9); i = (size_t)(e - s) + 3; }
            else {
                const char *g = find_c(s + j, '>'), *b = g ? memchr(s + j, '[', (size_t)(g - s) - j) : NULL;
                if (b) { g = find_s(b, "]>"); if (g) g++; }
                if (!g) break;
                i = (size_t)(g - s) + 1;
            }
            continue;
        }
        if (c == '?') { const char *e = find_s(s + j, "?>"); if (!e) break; i = (size_t)(e - s) + 2; continue; }
        if (c == '/') {
            const char *e = find_c(s + j, '>'); if (!e) break;
            const char *a = s + j + 2, *b = e; while (a < b && space(*a)) a++; while (b > a && space(b[-1])) b--;
            size_t n = (size_t)(b - a); a = local(a, &n);
            char *nm = dupn(a, n); int k = st.n - 1; while (k > 0 && strcmp(((Node *)st.v[k])->n, nm)) k--;
            if (!k) W(j, "</%s> has no opening tag", nm);
            else { if (k < st.n - 1) W(j, "<%s> is not closed", ((Node *)st.v[st.n - 1])->n); st.n = k; }
            i = (size_t)(e - s) + 1; continue;
        }
        if (!(word(c) && !digit(c)) && c < 128) { W(j, "a loose \"<\" in the text"); add(&cur->t, "<", 1); i = j + 1; continue; }
        const char *e = find_c(s + j, '>'); if (!e) { W(j, "tag is not closed"); break; }
        for (int tries = 0; tries < 50; tries++) {          /* ">" inside a value */
            char q = 0; for (const char *p = s + j + 1; p < e; p++) { if (q) { if (*p == q) q = 0; } else if (*p == '"' || *p == '\'') q = *p; }
            if (!q) break;
            const char *e2 = find_c(e + 1, '>'); if (!e2) break; e = e2;
        }
        const char *tag = s + j + 1; size_t tl = (size_t)(e - tag); int self = tl && tag[tl - 1] == '/';
        size_t sp = 0; while (sp < tl && !space(tag[sp]) && tag[sp] != '/') sp++;
        size_t rl = sp; const char *ln = local(tag, &rl); Node *nd = node(ln, rl);
        for (size_t p = sp; p < tl; ) {                      /* attributes */
            if (space(tag[p]) || tag[p] == '=' || tag[p] == '/') { p++; continue; }
            size_t k0 = p; while (p < tl && !space(tag[p]) && tag[p] != '=' && tag[p] != '/') p++;
            size_t kl = p - k0, q = p; while (q < tl && space(tag[q])) q++;
            if (q >= tl || tag[q] != '=') continue;
            q++; while (q < tl && space(tag[q])) q++;
            if (q >= tl) break;
            size_t v0, v1; const char *end = (tag[q] == '"' || tag[q] == '\'') ? memchr(tag + q + 1, tag[q], tl - q - 1) : NULL;
            if (end) { v0 = q + 1; v1 = (size_t)(end - tag); p = v1 + 1; }
            else { v0 = q; v1 = q; while (v1 < tl && !space(tag[v1]) && tag[v1] != '>') v1++; p = v1; }
            Attr *at = mem(sizeof *at); size_t n = kl; const char *key = local(tag + k0, &n);
            at->k = dupn(key, n); at->v = unent(tag + v0, v1 - v0); push(&nd->a, at);
        }
        Node *up = cur;
        if (st.n > 2 && cur->t.s) {                          /* ESI has no element with both text and children */
            const char *p = cur->t.s; while (space(*p)) p++;
            if (*p) { W(j, "<%s> is not closed", cur->n); st.n--; up = st.v[st.n - 1]; }
        }
        push(&up->c, nd); i = (size_t)(e - s) + 1;
        if (self) continue;
        if (slicing && ((!strcmp(nd->n, "Device") && !strcmp(up->n, "Devices")) || (!strcmp(nd->n, "Module") && !strcmp(up->n, "Modules")))) {
            long z = end_of(s, j, nd->n); if (z < 0) { W(j, "<%s> is not closed", nd->n); z = (long)to; }
            nd->sliced = 1; nd->from = j; nd->to = (size_t)z; i = (size_t)z; continue;
        }
        push(&st, nd);
    }
    if (st.n > 1) W(to, "file ends before </%s>", ((Node *)st.v[1])->n);
    return root;
#undef W
}

/* ---------- helpers for the tree ---------- */
static Node *one(const Node *n, const char *k) {
    if (n) for (int i = 0; i < n->c.n; i++) if (!strcmp(((Node *)n->c.v[i])->n, k)) return n->c.v[i];
    return NULL;
}
static List all(const Node *n, const char *k) {
    List L = {0};
    if (n) for (int i = 0; i < n->c.n; i++) if (!strcmp(((Node *)n->c.v[i])->n, k)) push(&L, n->c.v[i]);
    return L;
}
#define EACH(x, L) for (int i_##x = 0; i_##x < (L).n; i_##x++) for (Node *x = (L).v[i_##x]; x; x = NULL)
static const char *attr(const Node *n, const char *k) {       /* the last one wins */
    if (n) for (int i = n->a.n - 1; i >= 0; i--) if (!strcmp(((Attr *)n->a.v[i])->k, k)) return ((Attr *)n->a.v[i])->v;
    return NULL;
}
static char *txt(const Node *n) {                             /* trim and collapse white space */
    Str o = {0}; add(&o, "", 0);
    if (n && n->t.s) {
        int gap = 0;
        for (const char *p = n->t.s; *p; p++) {
            int nb = (unsigned char)p[0] == 0xC2 && (unsigned char)p[1] == 0xA0;
            const unsigned char *u = (const unsigned char *)p;   /* wide spaces (Japanese files) */
            int wide = (u[0] == 0xE3 && u[1] == 0x80 && u[2] == 0x80) || (u[0] == 0xE2 && u[1] == 0x80 && u[2] >= 0x80 && u[2] <= 0x8A);
            if (space(*p) || nb || wide) { gap = 1; if (nb) p++; if (wide) p += 2; continue; }
            if (gap && o.n) add(&o, " ", 1);
            gap = 0; add(&o, p, 1);
        }
    }
    return o.s;
}
static char *get(const Node *n, const char *k) { return txt(one(n, k)); }
static int64_t num(const char *s) {
    if (!s) return NONE;
    while (space(*s)) s++;
    size_t n = strlen(s); while (n && space(s[n - 1])) n--;
    if (!n) return NONE;
    size_t a = 0, b = n; int base = 0, neg = 0;
    if (n > 2 && (s[0] == '#' || s[0] == '0') && lower(s[1]) == 'x') { a = 2; base = 16; }
    else {
        size_t k = s[0] == '-'; size_t m = k; while (m < n && digit(s[m])) m++;
        if (m == n && m > k) { a = k; neg = (int)k; base = 10; }
        else if (n > 1 && lower(s[n - 1]) == 'h') { b = n - 1; base = 16; }
        else return NONE;
    }
    uint64_t v = 0;
    for (size_t i = a; i < b; i++) { int d = hexv(s[i]); if (d < 0 || d >= base) return NONE; v = v * (unsigned)base + (unsigned)d; }
    return neg ? -(int64_t)v : (int64_t)v;
}
static int64_t gnum(const Node *n, const char *k) { return num(get(n, k)); }
static int64_t anum(const Node *n, const char *k) { return num(attr(n, k)); }
static int yes(const char *s) { return s && (!strcmp(s, "1") || ieq(s, "true")); }
static char *hexs(int64_t v, int w) { char *s; if (v == NONE) return dup("?"); fmt(s, "%0*llX", w, (unsigned long long)v); return s; }
static char *name_k(const Node *n, const char *k) {           /* English first */
    List L = all(n, k); Node *x = NULL;
    for (int pass = 0; pass < 3 && !x; pass++)
        EACH(e, L) { const char *l = attr(e, "LcId"); if (!x && (pass == 0 ? l && !strcmp(l, "1033") : pass == 1 ? !l || !*l : l && !strcmp(l, "9"))) x = e; }
    if (!x && L.n) x = L.v[0];
    return txt(x);
}
static char *name_of(const Node *n) { return name_k(n, "Name"); }
static const char *or2(const char *a, const char *b) { return *a ? a : b; }

/* ---------- bytes to text ---------- */
static const unsigned short CP1252[32] = { 0x20AC,0x81,0x201A,0x192,0x201E,0x2026,0x2020,0x2021,0x2C6,0x2030,0x160,0x2039,0x152,0x8D,0x17D,0x8F,0x90,0x2018,0x2019,0x201C,0x201D,0x2022,0x2013,0x2014,0x2DC,0x2122,0x161,0x203A,0x153,0x9D,0x17E,0x178 };
static void from1252(Str *o, const unsigned char *b, size_t n) {
    for (size_t i = 0; i < n; i++) utf8(o, b[i] >= 0x80 && b[i] < 0xA0 ? CP1252[b[i] - 0x80] : b[i]);
}
static int valid_utf8(const unsigned char *b, size_t n) {
    for (size_t i = 0; i < n; ) {
        unsigned c = b[i], v; int k;
        if (c < 0x80) { i++; continue; }
        if (c >= 0xC2 && c <= 0xDF) { k = 1; v = c & 31; } else if (c >= 0xE0 && c <= 0xEF) { k = 2; v = c & 15; }
        else if (c >= 0xF0 && c <= 0xF4) { k = 3; v = c & 7; } else return 0;
        if (i + (size_t)k >= n) return 0;
        for (int j = 1; j <= k; j++) { if ((b[i + j] & 0xC0) != 0x80) return 0; v = v << 6 | (b[i + j] & 63); }
        if ((k == 2 && (v < 0x800 || (v >= 0xD800 && v < 0xE000))) || (k == 3 && (v < 0x10000 || v > 0x10FFFF))) return 0;
        i += (size_t)k + 1;
    }
    return 1;
}
static void decode(File *f, const unsigned char *b, size_t n) {
    Str o = {0}; add(&o, "", 0);
    int le = n > 1 && ((b[0] == 0xFF && b[1] == 0xFE) || (b[0] == 60 && !b[1]));
    int be = n > 1 && ((b[0] == 0xFE && b[1] == 0xFF) || (!b[0] && b[1] == 60));
    if (le || be) {
        for (size_t i = (b[0] >= 0xFE) ? 2 : 0; i + 1 < n; i += 2) {
            unsigned c = le ? (unsigned)(b[i] | b[i + 1] << 8) : (unsigned)(b[i] << 8 | b[i + 1]);
            if (c >= 0xD800 && c < 0xDC00 && i + 3 < n) {
                unsigned d = le ? (unsigned)(b[i + 2] | b[i + 3] << 8) : (unsigned)(b[i + 2] << 8 | b[i + 3]);
                if (d >= 0xDC00 && d < 0xE000) { c = 0x10000 + ((c - 0xD800) << 10) + (d - 0xDC00); i += 2; }
            }
            utf8(&o, c);
        }
    } else {
        char head[201] = {0}, enc[40] = "utf-8"; memcpy(head, b, n < 200 ? n : 200);
        const char *p = find_s(head, "encoding");
        if (p) {
            p += 8; while (space(*p)) p++;
            if (*p == '=') { p++; while (space(*p)) p++; if (*p == '"' || *p == '\'') { int k = 0; p++; while (k < 39 && (word(*p) || *p == '.' || *p == ':' || *p == '-')) enc[k++] = (char)lower(*p++); if (k) enc[k] = 0; } }
        }
        if (!strcmp(enc, "iso-8859-1") || !strcmp(enc, "windows-1252") || !strcmp(enc, "latin1") || !strcmp(enc, "us-ascii") || !strcmp(enc, "cp1252") || !strcmp(enc, "iso8859-1") || !strcmp(enc, "iso_8859-1")) from1252(&o, b, n);
        else {
            if (strncmp(enc, "utf", 3)) { char *m; fmt(m, "unknown encoding %s", enc); warn0(f, m); }
            if (n >= 3 && !memcmp(b, "\xEF\xBB\xBF", 3)) { b += 3; n -= 3; }
            if (valid_utf8(b, n)) add(&o, (const char *)b, n);
            else { warn0(f, "the file says UTF-8 but is not; read as Windows-1252"); from1252(&o, b, n); }
        }
    }
    f->text = o.s; f->len = strlen(o.s);
}

/* ---------- zip (with its own inflate) ---------- */
typedef struct { const unsigned char *in; size_t n, pos; unsigned buf; int cnt, err; unsigned char *out; size_t len, cap; } Inf;
typedef struct { short count[16], sym[288]; } Huff;
static int bits(Inf *s, int need) {
    unsigned v = s->buf;
    while (s->cnt < need) { if (s->pos >= s->n) { s->err = 1; return 0; } v |= (unsigned)s->in[s->pos++] << s->cnt; s->cnt += 8; }
    s->buf = v >> need; s->cnt -= need;
    return (int)(v & ((1u << need) - 1));
}
static void build(Huff *h, const short *len, int n) {
    short off[16]; memset(h->count, 0, sizeof h->count);
    for (int i = 0; i < n; i++) h->count[len[i]]++;
    off[1] = 0; for (int i = 1; i < 15; i++) off[i + 1] = (short)(off[i] + h->count[i]);
    for (int i = 0; i < n; i++) if (len[i]) h->sym[off[len[i]]++] = (short)i;
}
static int symbol(Inf *s, const Huff *h) {
    int code = 0, first = 0, index = 0;
    for (int l = 1; l <= 15; l++) {
        code |= bits(s, 1); if (s->err) return -1;
        int count = h->count[l];
        if (code - first < count) return h->sym[index + code - first];
        index += count; first = (first + count) << 1; code <<= 1;
    }
    s->err = 1; return -1;
}
static void emit(Inf *s, unsigned char c) {
    if (s->len == s->cap) {
        if (s->cap >= (512u << 20)) { s->err = 1; return; }      /* guard against a zip bomb */
        size_t cap = s->cap ? s->cap * 2 : 1 << 16; unsigned char *p = realloc(s->out, cap);
        if (!p) { s->err = 1; return; }
        s->out = p; s->cap = cap;
    }
    s->out[s->len++] = c;
}
static void codes(Inf *s, const Huff *L, const Huff *D) {
    static const short lb[29] = {3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258};
    static const short le[29] = {0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0};
    static const unsigned short db[30] = {1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577};
    static const short de[30] = {0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13};
    while (!s->err) {
        int c = symbol(s, L);
        if (c < 0 || c == 256) return;
        if (c < 256) { emit(s, (unsigned char)c); continue; }
        c -= 257; if (c >= 29) break;
        int len = lb[c] + bits(s, le[c]), d = symbol(s, D);
        if (d < 0 || d >= 30) break;
        size_t dist = (size_t)db[d] + (size_t)bits(s, de[d]);
        if (dist > s->len) break;
        while (len-- && !s->err) emit(s, s->out[s->len - dist]);
    }
    s->err = 1;
}
static void inflate_raw(Inf *s) {
    int last;
    do {
        last = bits(s, 1); int type = bits(s, 2);
        if (s->err) return;
        if (type == 0) {
            s->buf = 0; s->cnt = 0;
            if (s->pos + 4 > s->n) { s->err = 1; return; }
            unsigned len = s->in[s->pos] | (unsigned)s->in[s->pos + 1] << 8; s->pos += 4;
            if (s->pos + len > s->n) { s->err = 1; return; }
            while (len-- && !s->err) emit(s, s->in[s->pos++]);
        } else if (type < 3) {
            Huff L, D; short len[320] = {0}; int nl = 288, nd = 30;
            if (type == 1) {
                for (int i = 0; i < 288; i++) len[i] = (short)(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
                for (int i = 0; i < 30; i++) len[288 + i] = 5;
            } else {
                static const short order[19] = {16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15};
                nl = bits(s, 5) + 257; nd = bits(s, 5) + 1; int nc = bits(s, 4) + 4;
                if (nl > 286 || nd > 30) { s->err = 1; return; }
                short cl[19] = {0}; for (int i = 0; i < nc; i++) cl[order[i]] = (short)bits(s, 3);
                Huff C; build(&C, cl, 19);
                for (int i = 0; i < nl + nd && !s->err; ) {
                    int v = symbol(s, &C), rep = 1;
                    if (v < 0) return;
                    if (v == 16) { if (!i) { s->err = 1; return; } v = len[i - 1]; rep = 3 + bits(s, 2); }
                    else if (v == 17) { v = 0; rep = 3 + bits(s, 3); }
                    else if (v == 18) { v = 0; rep = 11 + bits(s, 7); }
                    if (i + rep > nl + nd) { s->err = 1; return; }
                    while (rep--) len[i++] = (short)v;
                }
            }
            build(&L, len, nl); build(&D, len + nl, nd);
            codes(s, &L, &D);
        } else s->err = 1;
    } while (!last && !s->err);
}
static unsigned u16(const unsigned char *p) { return p[0] | (unsigned)p[1] << 8; }
static uint32_t u32(const unsigned char *p) { return u16(p) | (uint32_t)u16(p + 2) << 16; }
static int ends(const char *s, const char *e) { size_t a = strlen(s), b = strlen(e); return a >= b && ieq(s + a - b, e); }
static int unzip(const unsigned char *b, size_t n, List *out, int deep) {
    if (n < 22) return -1;
    long e = (long)n - 22; while (e >= 0 && u32(b + e) != 0x06054b50) e--;
    if (e < 0) return -1;
    size_t p = u32(b + e + 16);
    for (int k = (int)u16(b + e + 10); k > 0 && p + 46 <= n && u32(b + p) == 0x02014b50; k--) {
        unsigned flag = u16(b + p + 8), how = u16(b + p + 10), nl = u16(b + p + 28);
        size_t size = u32(b + p + 20), at = u32(b + p + 42);
        if (p + 46 + nl > n) break;
        char *path = dupn((const char *)b + p + 46, nl), *name = path;
        for (char *q = path; *q; q++) if (*q == '/' || *q == '\\') name = q + 1;
        p += 46 + nl + u16(b + p + 30) + u16(b + p + 32);
        if (!(ends(name, ".xml") || ends(name, ".esi") || ends(name, ".zip")) || find_s(path, "__MACOSX")) continue;
        ZipEntry *z = mem(sizeof *z); z->name = name;
        size_t d = at + 30 <= n ? at + 30 + u16(b + at + 26) + u16(b + at + 28) : n + 1;
        if (flag & 1) z->error = "locked with a password";
        else if (d > n || size > n - d) z->error = "the zip file is damaged";
        else if (how == 0) { z->data = (unsigned char *)dupn((const char *)b + d, size); z->len = size; }
        else if (how == 8) {
            Inf s = {0}; s.in = b + d; s.n = size; inflate_raw(&s);
            if (s.err) z->error = "cannot unpack";
            else { z->data = (unsigned char *)dupn((const char *)s.out, s.len); z->len = s.len; }
            free(s.out);
        } else { char *m; fmt(m, "zip method %u is not supported", how); z->error = m; }
        if (!z->error && ends(name, ".zip")) { if (deep < 3 && unzip(z->data, z->len, out, deep + 1)) { z->error = "not a zip file"; push(out, z); } }
        else push(out, z);
    }
    return 0;
}
int esi_unzip(const unsigned char *b, size_t n, List *out) { return unzip(b, n, out, 0); }

/* ---------- one file ---------- */
static Node *slice(const Item *it, int warn) { Node *r = xml(it->file, it->from, it->to, warn, 0); return r->c.n ? r->c.v[0] : node("Device", 6); }
static const char *root_tag(const char *s) {                  /* <EtherCATInfo, ...Module, ...Dict */
    for (const char *p = s; (p = find_c(p, '<')); p++) {
        const char *q = p + 1, *x = q; while (word(*x) || *x == '.' || *x == '-') x++;
        if (*x == ':') q = x + 1;
        if (strncmp(q, "EtherCAT", 8)) continue;
        q += 8;
        int n = !strncmp(q, "Info", 4) || !strncmp(q, "Dict", 4) ? 4 : !strncmp(q, "Module", 6) ? 6 : 0;
        if (n && (space(q[n]) || q[n] == '>')) return p;
    }
    return NULL;
}
/* A device or module is read once into its own short-lived arena, so a big file needs little memory. */
typedef struct { Block *keep; List warn; } Scratch;
static Scratch scratch_begin(File *f) { Scratch s = { arena, f->warn }; arena = NULL; memset(&f->warn, 0, sizeof f->warn); return s; }
static void scratch_end(File *f, Scratch s, Item *it) {      /* keep the item's strings and the warnings */
    Block *tmp = arena; arena = s.keep;
    it->type = dup(it->type); it->name = dup(it->name); it->group = dup(it->group ? it->group : ""); it->phys = dup(it->phys ? it->phys : ""); it->cls = dup(it->cls ? it->cls : "");
    List made = f->warn; f->warn = s.warn;
    for (int i = 0; i < made.n && f->warn.n < 60; i++) { Warn *w = mem(sizeof *w); *w = *(Warn *)made.v[i]; w->msg = dup(w->msg); push(&f->warn, w); }
    while (tmp) { Block *b = tmp->next; free(tmp); tmp = b; }
}
File *esi_open(const char *fname, const unsigned char *bytes, size_t len) {
    File *f = mem(sizeof *f); f->name = dup(fname); f->size = len; f->kind = ""; f->vid = NONE; f->vname = "";
    decode(f, bytes, len);
    const char *at = root_tag(f->text);
    if (!at) {
        const char *eni = find_s(f->text, "EtherCATConfig");
        warn0(f, eni && eni - f->text < 4000 ? "this is an ENI file (configuration of a whole network), not an ESI file" : "this is not an ESI file");
        return f;
    }
    Node *doc = xml(f, (size_t)(at - f->text), f->len, 1, 1), *R = NULL;
    EACH(x, doc->c) if (!R && (!strcmp(x->n, "EtherCATInfo") || !strcmp(x->n, "EtherCATModule") || !strcmp(x->n, "EtherCATDict"))) R = x;
    if (!R) { warn0(f, "this is not an ESI file"); return f; }
    f->kind = R->n;
    if (!strcmp(R->n, "EtherCATDict")) { f->dict = one(R, "Dictionary"); return f; }
    Node *V = one(R, "Vendor"), *D = one(R, "Descriptions");
    f->vid = num(get(V, "Id")); f->vname = name_of(V);
    if (f->vid == NONE) warn0(f, "Vendor ID is missing");
    EACH(x, all(R, "InfoReference")) push(&f->refs, txt(x));
    EACH(g, all(one(D, "Groups"), "Group")) {
        Group *o = mem(sizeof *o); o->type = get(g, "Type"); o->name = name_of(g); if (!*o->name) o->name = get(g, "Type"); push(&f->groups, o);
    }
    List gone = {0};                                          /* int64_t[2]: product, revision */
    EACH(n, all(one(D, "Devices"), "Device")) {
        if (!n->sliced) continue;
        Item *it = mem(sizeof *it); it->file = f; it->from = n->from; it->to = n->to;
        Scratch sc = scratch_begin(f);
        Node *x = slice(it, 1), *T = one(x, "Type");
        it->type = txt(T); it->pc = anum(T, "ProductCode"); it->rev = anum(T, "RevisionNo");
        it->name = name_of(x); if (!*it->name) it->name = txt(T);
        it->group = get(x, "GroupType"); it->phys = (char *)(attr(x, "Physics") ? attr(x, "Physics") : "");
        it->hidden = yes(attr(x, "Invisible")); it->slots = one(x, "Slots") != NULL; it->cls = "";
        EACH(c, x->c) if (!strcmp(c->n, "RxPdo") || !strcmp(c->n, "TxPdo")) it->np++;
        List h_ = all(x, "HideType"); int nh = h_.n;
        int64_t *hv = malloc((size_t)(nh + 1) * 2 * sizeof *hv);
        if (!hv) nh = 0;
        for (int i = 0; i < nh; i++) { hv[2 * i] = anum(h_.v[i], "ProductCode"); if (hv[2 * i] == NONE) hv[2 * i] = it->pc; hv[2 * i + 1] = anum(h_.v[i], "RevisionNo"); }
        scratch_end(f, sc, it); push(&f->devices, it);
        for (int i = 0; i < nh; i++) { int64_t *g = mem(2 * sizeof *g); g[0] = hv[2 * i]; g[1] = hv[2 * i + 1]; push(&gone, g); }
        free(hv);
    }
    List mods = all(one(D, "Modules"), "Module"), more = all(one(R, "Modules"), "Module");
    EACH(m, more) push(&mods, m);
    EACH(n, mods) {
        if (!n->sliced) continue;
        Item *it = mem(sizeof *it); it->file = f; it->from = n->from; it->to = n->to;
        Scratch sc = scratch_begin(f);
        Node *x = slice(it, 1), *T = one(x, "Type");
        it->type = txt(T); it->ident = anum(T, "ModuleIdent"); it->cls = (char *)(attr(T, "ModuleClass") ? attr(T, "ModuleClass") : "");
        it->name = name_of(x); if (!*it->name) it->name = txt(T);
        scratch_end(f, sc, it); push(&f->modules, it);
    }
    for (int i = 0; i < f->devices.n; i++) {
        Item *d = f->devices.v[i];
        for (int k = 0; k < gone.n; k++) { int64_t *g = gone.v[k]; if (g[0] == d->pc && g[1] == d->rev) d->old = 1; }
    }
    return f;
}

/* ---------- PDO, start list ---------- */
static Pdo *pdo_of(const Node *p) {
    Pdo *o = mem(sizeof *o); Node *I = one(p, "Index");
    o->in = strcmp(p->n, "RxPdo") != 0; o->index = gnum(p, "Index"); o->slotIdx = yes(attr(I, "DependOnSlot"));
    o->name = name_of(p); if (!*o->name) fmt(o->name, "PDO %s", hexs(o->index, 4));
    o->sm = anum(p, "Sm"); o->fixed = yes(attr(p, "Fixed")); o->must = yes(attr(p, "Mandatory"));
    o->byMod = yes(attr(p, "OverwrittenByModule")); o->over = anum(p, "OSFac");
    EACH(e, all(p, "Exclude")) { Ex *x = mem(sizeof *x); x->i = num(txt(e)); x->s = yes(attr(e, "DependOnSlot")); push(&o->ex, x); }
    EACH(e, all(p, "Entry")) {
        Entry *x = mem(sizeof *x); Node *J = one(e, "Index");
        x->index = num(txt(J)); x->slotIdx = yes(attr(J, "DependOnSlot"));
        x->sub = gnum(e, "SubIndex"); if (x->sub == NONE) x->sub = 0;
        x->bits = gnum(e, "BitLen"); if (x->bits == NONE) x->bits = 0;
        x->name = name_of(e); x->type = get(e, "DataType"); x->note = name_k(e, "Comment");
        x->pad = x->index == NONE || x->index == 0; push(&o->entries, x);
    }
    return o;
}
static void init_of(List *out, const Node *box, const char *src, int64_t shift) {
    if (box) EACH(p, box->c) EACH(c, all(p, "InitCmd")) {
        Init *o = mem(sizeof *o); Node *I = one(c, "Index");
        o->index = num(txt(I)); if (o->index != NONE && yes(attr(I, "DependOnSlot"))) o->index += shift;
        Str w = {0}; add(&w, "", 0);
        List T = all(c, "Transition"); EACH(t, T) { if (i_t) add(&w, " ", 1); adds(&w, txt(t)); }
        o->how = p->n; o->when = w.s; o->sub = gnum(c, "SubIndex"); o->idn = get(c, "IDN");
        o->data = get(c, "Data"); o->note = name_k(c, "Comment"); o->src = src; push(out, o);
    }
}

/* ---------- object dictionary ---------- */
typedef struct { const char *name; Node *t; int order; } Type;
static int by_name(const void *a, const void *b) {
    const Type *x = a, *y = b; int c = strcmp(x->name, y->name); return c ? c : x->order - y->order;
}
static Node *type_of(const Type *T, int n, const char *name) {  /* the last of the same name wins */
    int lo = 0, hi = n;
    while (lo < hi) { int m = (lo + hi) / 2; if (strcmp(T[m].name, name) <= 0) lo = m + 1; else hi = m; }
    return lo && !strcmp(T[lo - 1].name, name) ? T[lo - 1].t : NULL;
}
static char *base_type(const Type *T, int n, char *name) {
    Node *t = type_of(T, n, name);
    if (t && !one(t, "SubItem") && !one(t, "ArrayInfo")) { char *b = get(t, "BaseType"); if (*b) return b; }
    return name;
}
static List enums(const Type *T, int n, const char *name) {
    List L = {0};
    EACH(e, all(type_of(T, n, name), "EnumInfo")) { Enum *x = mem(sizeof *x); x->v = gnum(e, "Enum"); x->text = name_k(e, "Text"); push(&L, x); }
    return L;
}
#define INFO(o, I) do { (o)->def = (char *)or2(get(I, "DefaultValue"), get(I, "DefaultString")); (o)->data = get(I, "DefaultData"); \
    (o)->min = (char *)or2(get(I, "MinValue"), get(I, "MinData")); (o)->max = (char *)or2(get(I, "MaxValue"), get(I, "MaxData")); } while (0)
typedef struct { Obj *r; const Type *T; int nt, k; List names; } Ctx;
static void add_sub(Ctx *c, int64_t sub, char *nm, char *type, int64_t bits_, const Node *FF) {
    Node *q = c->k < c->names.n ? c->names.v[c->k] : NULL; c->k++;
    char *nn = q ? name_of(q) : "";
    Sub *s = mem(sizeof *s); s->sub = sub; s->name = *nn && !ieq(nn, "elements") ? nn : nm;
    s->type = base_type(c->T, c->nt, type); s->bits = bits_;
    s->acc = (char *)or2(get(FF, "Access"), c->r->acc); s->map = get(FF, "PdoMapping");
    Node *I = q ? one(q, "Info") : NULL; INFO(s, I);
    s->en = enums(c->T, c->nt, type); push(&c->r->subs, s);
}
static void dict_of(List *out, const Node *D, int64_t shift, const char *who) {
    List types = all(one(D, "DataTypes"), "DataType"); int nt = types.n;
    Type *T = mem((size_t)(nt + 1) * sizeof *T);
    for (int i = 0; i < nt; i++) { T[i].t = types.v[i]; T[i].name = get(T[i].t, "Name"); T[i].order = i; }
    qsort(T, (size_t)nt, sizeof *T, by_name);
    EACH(o, all(one(D, "Objects"), "Object")) {
        char *ty = get(o, "Type"); Node *I = one(o, "Info"), *F = one(o, "Flags"), *X = one(o, "Index");
        Obj *r = mem(sizeof *r);
        r->index = num(txt(X)); if (r->index == NONE) r->index = 0;
        if (yes(attr(X, "DependOnSlot"))) r->index += shift;
        r->name = name_of(o); r->type = ty; r->bits = gnum(o, "BitSize"); r->acc = get(F, "Access"); r->map = get(F, "PdoMapping");
        INFO(r, I); r->en = enums(T, nt, ty); r->who = who;
        Ctx c = { r, T, nt, 0, all(I, "SubItem") };
        EACH(u, all(type_of(T, nt, ty), "SubItem")) {
            char *ut = get(u, "Type"); Node *A = type_of(T, nt, ut), *ai = one(A, "ArrayInfo");
            int64_t b = gnum(u, "BitSize"), i = gnum(u, "SubIdx");
            if (ai && i == NONE) {
                int64_t lo = gnum(ai, "LBound"), n = gnum(ai, "Elements");
                if (lo == NONE) lo = 1;
                if (n == NONE) n = 0;
                if (n > 255) n = 255;
                for (int64_t q = 0; q < n; q++) {
                    int64_t tot = gnum(A, "BitSize"); if (tot == NONE) tot = b; if (tot == NONE) tot = 0;
                    char *nm; fmt(nm, "SubIndex %03lld", (long long)(lo + q));
                    char *bt = get(A, "BaseType");
                    add_sub(&c, lo + q, nm, *bt ? bt : ut, (2 * tot + n) / (2 * n), one(u, "Flags"));
                }
            } else add_sub(&c, i != NONE ? i : c.k, name_of(u), ut, b, one(u, "Flags"));
        }
        r->type = base_type(T, nt, ty); push(out, r);
    }
}
char *esi_value(const char *def, const char *data, const char *type) {
    if (*def) return dup(def);
    char *h = mem(strlen(data) + 1); size_t n = 0; int ok = 1;
    for (const char *p = data; *p; p++) if (!space(*p)) { if (hexv(*p) < 0) ok = 0; h[n++] = *p; }
    if (!n || n % 2 || !ok) return dup(data);
    size_t len = n / 2; unsigned char *b = mem(len + 1);
    for (size_t i = 0; i < len; i++) b[i] = (unsigned char)(hexv(h[2 * i]) << 4 | hexv(h[2 * i + 1]));
    char *t = dup(type); for (char *q = t; *q; q++) *q = (char)upper(*q);
    if (find_s(t, "STRING")) { Str o = {0}; add(&o, "", 0); while (len && !b[len - 1]) len--; from1252(&o, b, len); return o.s; }
    int real = !strcmp(t, "REAL") && len == 4, lreal = !strcmp(t, "LREAL") && len == 8;
    if (len > 8) return h;
    uint64_t v = 0; for (size_t i = len; i--; ) v = v << 8 | b[i];
    char *s;
    if (real || lreal) {
        double d; if (real) { float x; uint32_t u = (uint32_t)v; memcpy(&x, &u, 4); d = x; } else memcpy(&d, &v, 8);
        char tmp[40];
        for (int p = real ? 7 : 1; p <= 17; p++) { snprintf(tmp, sizeof tmp, "%.*g", p, d); if (real || strtod(tmp, NULL) == d) break; }
        char *x = strchr(tmp, 'e');
        if (x) {                                    /* write small and large numbers as esi.js does */
            int ex = atoi(x + 1);
            if (ex < 0 && ex >= -6) snprintf(tmp, sizeof tmp, "%.*f", (real ? 7 : 17) - 1 - ex, d);
            else snprintf(x, sizeof tmp - (size_t)(x - tmp), "e%+d", ex);
            if (ex < 0 && ex >= -6) { char *z = tmp + strlen(tmp) - 1; while (*z == '0') *z-- = 0; }
        }
        return dup(tmp);
    }
    int sign = !strcmp(t, "SINT") || !strcmp(t, "INT") || !strcmp(t, "DINT") || !strcmp(t, "LINT");
    if (!strncmp(t, "INT", 3) && digit(t[3])) { const char *q = t + 3; while (digit(*q)) q++; sign |= !*q; }
    if (sign) { if (len < 8 && (v >> (len * 8 - 1) & 1)) v |= ~(uint64_t)0 << (len * 8); fmt(s, "%lld", (long long)v); }
    else fmt(s, "%llu", (unsigned long long)v);
    return s;
}

/* ---------- everything about one device ---------- */
static void warn_once(List *L, const char *m) { for (int i = 0; i < L->n; i++) if (!strcmp(L->v[i], m)) return; push(L, (void *)m); }
static const char *base_name(const char *p) { const char *q = p; for (; *p; p++) if (*p == '/' || *p == '\\') q = p + 1; return lowered(q); }
static int64_t default_sm(const Device *d, int in) {
    for (int i = 0; i < d->sm.n; i++) if (!strcmp(((Sm *)d->sm.v[i])->kind, in ? "in" : "out")) return ((Sm *)d->sm.v[i])->no;
    return NONE;
}
static List int_list(const Node *n, const char *k) { List L = {0}; EACH(p, all(n, k)) { int64_t *v = mem(sizeof *v); *v = num(txt(p)); push(&L, v); } return L; }
static List sm_pdos(const Node *n, int only_filled) {
    List L = {0};
    EACH(m, all(n, "Sm")) { SmPdo *s = mem(sizeof *s); s->no = anum(m, "No"); s->pdo = int_list(m, "Pdo"); if (s->pdo.n || !only_filled) push(&L, s); }
    return L;
}
Device *esi_device(Item *D, File **files, int nfiles) {
    Device *d = mem(sizeof *d); d->item = D; File *F = D->file;
    Node *x = slice(D, 0), *T = one(x, "Type"), *I = one(x, "Info"), *M = one(x, "Mailbox"), *S = one(x, "Slots"),
         *tcs[2] = { one(one(I, "VendorSpecific"), "TwinCAT"), one(one(x, "VendorSpecific"), "TwinCAT") };
    char *m;
    d->url = name_k(x, "URL"); d->note = name_k(x, "Comment");
    d->serial = (char *)(attr(T, "SerialNo") ? attr(T, "SerialNo") : "");
    d->ebus = num(txt(one(one(I, "Electrical"), "EBusCurrent")));
    d->groupName = D->group;
    for (int i = 0; i < F->groups.n; i++) { Group *g = F->groups.v[i]; if (!strcmp(g->type, D->group)) { if (*g->name) d->groupName = g->name; break; } }
    EACH(p, all(x, "Profile")) {
        List v = {0}; push(&v, get(p, "ProfileNo"));
        EACH(c, all(p, "ChannelInfo")) push(&v, get(c, "ProfileNo"));
        for (int i = 0; i < v.n; i++) {
            int64_t n = num(v.v[i]); if (n == NONE) continue;
            int seen = 0; for (int k = 0; k < d->profile.n; k++) if (*(int64_t *)d->profile.v[k] == n) seen = 1;
            if (!seen) { int64_t *q = mem(sizeof *q); *q = n; push(&d->profile, q); }
        }
    }
    EACH(n, all(x, "Sm")) {
        Sm *s = mem(sizeof *s); s->no = d->sm.n; char *t = lowered(txt(n)); int64_t k = anum(n, "ControlByte");
        if (find_s(t, "mbox") || find_s(t, "mailbox")) {
            const char *cut[] = {"mbox", "mailbox"};
            for (int c = 0; c < 2; c++) { char *p = (char *)find_s(t, cut[c]); if (p) memmove(p, p + strlen(cut[c]), strlen(p + strlen(cut[c])) + 1); }
            s->kind = find_s(t, "in") ? "mbin" : "mbout";
        } else if (find_s(t, "output")) s->kind = "out";
        else if (find_s(t, "input")) s->kind = "in";
        else if (k != NONE) s->kind = (k & 2) ? ((k & 4) ? "mbout" : "mbin") : ((k & 4) ? "out" : "in");
        else { static const char *by[] = {"mbout", "mbin", "out", "in"}; s->kind = s->no < 4 ? by[s->no] : ""; }
        s->start = anum(n, "StartAddress"); s->min = anum(n, "MinSize"); s->max = anum(n, "MaxSize"); s->size = anum(n, "DefaultSize"); s->ctrl = k;
        const char *en = attr(n, "Enable"); s->on = 1;
        if (en && (!strcmp(en, "0") || ieq(en, "false"))) s->on = 0;
        if (en && en[0] == '#' && lower(en[1]) == 'x' && en[2]) { const char *p = en + 2; while (*p == '0') p++; if (!*p) s->on = 0; }
        s->virt = yes(attr(n, "Virtual")); push(&d->sm, s);
    }
    EACH(n, all(x, "Fmmu")) push(&d->fmmu, txt(n));
    EACH(c, x->c) if (!strcmp(c->n, "RxPdo") || !strcmp(c->n, "TxPdo")) push(&d->pdos, pdo_of(c));
    for (int i = 0; i < d->pdos.n; i++) {
        Pdo *p = d->pdos.v[i]; p->def = p->sm != NONE || p->must;
        if (p->sm == NONE) p->sm = default_sm(d, p->in);
        else if (d->sm.n && (p->sm < 0 || p->sm >= d->sm.n)) { fmt(m, "PDO %sh points to SM %lld, which does not exist", hexs(p->index, 4), (long long)p->sm); warn_once(&d->warn, m); }
    }
    if (M) EACH(c, M->c) {
        static const char *mb[] = {"AoE", "EoE", "CoE", "FoE", "SoE", "VoE"};
        for (int k = 0; k < 6; k++) if (!strcmp(c->n, mb[k])) {
            Mail *q = mem(sizeof *q); q->n = c->n;
            for (int i = 0; i < c->a.n; i++) { Attr *t = c->a.v[i]; push(&q->a, t->k); push(&q->a, t->v); }
            push(&d->mailbox, q);
        }
    }
    init_of(&d->init, M, "device", 0);
    EACH(o, all(one(x, "Dc"), "OpMode")) {
        Dc *q = mem(sizeof *q); q->name = get(o, "Name"); q->desc = name_k(o, "Desc"); q->assign = gnum(o, "AssignActivate");
        q->t0 = gnum(o, "CycleTimeSync0"); q->f0 = anum(one(o, "CycleTimeSync0"), "Factor"); q->s0 = gnum(o, "ShiftTimeSync0");
        q->t1 = gnum(o, "CycleTimeSync1"); q->f1 = anum(one(o, "CycleTimeSync1"), "Factor"); q->s1 = gnum(o, "ShiftTimeSync1");
        q->sm = sm_pdos(o, 1); push(&d->dc, q);
    }
    for (int k = 0; k < 2; k++) EACH(a, all(tcs[k], "AlternativeSmMapping")) {   /* the predefined PDO sets are in <Info> */
        Set *s = mem(sizeof *s); s->name = name_of(a); s->def = yes(attr(a, "Default")); s->sm = sm_pdos(a, 0);
        if (*s->name && s->sm.n) push(&d->sets, s);
    }
    Node *E = one(x, "Eeprom");
    if (E) { d->has_eeprom = 1; d->ee_size = gnum(E, "ByteSize"); d->ee_config = get(E, "ConfigData"); d->ee_boot = get(E, "BootStrap"); }
    EACH(p, all(x, "Profile")) {               /* objects: in the file or in a dictionary file */
        Node *q = one(p, "Dictionary"); if (q) dict_of(&d->dict, q, 0, "");
        EACH(r, all(p, "DictionaryFile")) {
            const char *want = base_name(txt(r)); File *found = NULL;
            for (int i = 0; i < nfiles && !found; i++) if (files[i]->dict && !strcmp(base_name(files[i]->name), want)) found = files[i];
            if (found) dict_of(&d->dict, found->dict, 0, "");
            else { fmt(m, "dictionary file \"%s\" is not loaded: the object list is not complete", want); warn_once(&d->warn, m); }
        }
    }
    if (S) {
        List pool = {0}, from = {0}; int has = 0;
        for (int i = 0; i < nfiles; i++) { push(&from, files[i]); if (files[i] == F) has = 1; }
        if (!has) push(&from, F);
        for (int i = 0; i < from.n; i++) { File *f = from.v[i]; if (f->vid == F->vid || f == F) for (int k = 0; k < f->modules.n; k++) push(&pool, f->modules.v[k]); }
        d->has_slots = 1; d->inc = anum(S, "SlotPdoIncrement"); d->iinc = anum(S, "SlotIndexIncrement"); d->max = anum(S, "MaxSlotCount");
        if (d->inc == NONE) d->inc = 0;
        if (d->iinc == NONE) d->iinc = 0;
        int at = 0;
        EACH(q, all(S, "Slot")) {
            Slot *r = mem(sizeof *r); List ids = all(q, "ModuleIdent");
            EACH(c, all(q, "ModuleClass")) push(&r->classes, get(c, "Class"));
            r->name = name_of(q); r->min = anum(q, "MinInstances"); if (r->min == NONE) r->min = 0;
            r->max = anum(q, "MaxInstances"); if (r->max == NONE) r->max = 1;
            r->first = at; r->inc = anum(q, "SlotPdoIncrement"); r->iinc = anum(q, "SlotIndexIncrement");
            r->def = NONE; r->need = ids.n;
            EACH(c, ids) if (r->def == NONE && yes(attr(c, "Default"))) r->def = num(txt(c));
            at += (int)r->max;
            for (int k = 0; k < pool.n; k++) {
                Item *md = pool.v[k]; int hit = 0, seen = 0;
                EACH(c, ids) if (num(txt(c)) == md->ident) hit = 1;
                if (*md->cls) for (int j = 0; j < r->classes.n; j++) if (!strcmp(r->classes.v[j], md->cls)) hit = 1;
                if (!hit) continue;
                for (int j = 0; j < r->mods.n; j++) if (((Item *)r->mods.v[j])->ident == md->ident) seen = 1;
                if (!seen) push(&r->mods, md);
            }
            if (!r->mods.n) {
                char *who = r->name; if (!*who) fmt(who, "%d", r->first);
                fmt(m, "no module found for slot \"%s\": load the module file of %s too", who, *F->vname ? F->vname : "the maker"); warn_once(&d->warn, m);
            }
            push(&d->slots, r);
        }
        for (int i = 0; i < F->refs.n; i++) {
            const char *r = F->refs.v[i]; if (!*r) continue;
            int open = 0, have = 0;
            for (int k = 0; k < d->slots.n; k++) if (!((Slot *)d->slots.v[k])->mods.n) open = 1;
            for (int k = 0; k < nfiles; k++) if (!strcmp(base_name(files[k]->name), base_name(r))) have = 1;
            if (open && !have) { fmt(m, "the file refers to \"%s\", which is not loaded", base_name(r)); warn_once(&d->warn, m); }
        }
    }
    static const struct { const char *t; int w; } W1[] = {{"BOOL",1},{"BIT",1},{"SINT",8},{"USINT",8},{"BYTE",8},{"INT",16},{"UINT",16},{"WORD",16},{"DINT",32},{"UDINT",32},{"DWORD",32},{"REAL",32},{"LINT",64},{"ULINT",64},{"LWORD",64},{"LREAL",64}};
    for (int i = 0; i < d->pdos.n; i++) {
        Pdo *p = d->pdos.v[i]; List seen = {0};
        for (int k = 0; k < p->entries.n; k++) {
            Entry *e = p->entries.v[k]; if (e->pad) continue;
            char *t = dup(e->type); for (char *q = t; *q; q++) *q = (char)upper(*q);
            int64_t w = 0;
            for (size_t j = 0; j < sizeof W1 / sizeof *W1; j++) if (!strcmp(t, W1[j].t)) w = W1[j].w;
            if (!w) {
                static const char *pre[] = {"BITARR", "BIT", "UINT", "INT", "UNSIGNED", "INTEGER"};
                for (int j = 0; j < 6 && !w; j++) { size_t l = strlen(pre[j]); if (!strncmp(t, pre[j], l) && digit(t[l])) { const char *q = t + l; while (digit(*q)) q++; if (!*q) w = atoi(t + l); } }
            }
            if (w && w != e->bits) { fmt(m, "%sh \"%s\": %s has %lld bits, but the file says %lld", hexs(p->index, 4), e->name, e->type, (long long)w, (long long)e->bits); warn_once(&d->warn, m); }
            for (int j = 0; j < seen.n; j++) if (!strcmp(seen.v[j], e->name)) { fmt(m, "%sh: the name \"%s\" is there twice, a link by name is not clear", hexs(p->index, 4), e->name); warn_once(&d->warn, m); break; }
            push(&seen, e->name);
        }
    }
    return d;
}

/* ---------- modules, choice of PDOs, process image ---------- */
Module *esi_module_in(Device *d, const Slot *slot, int nth, Item *M) {
    Module *o = mem(sizeof *o); Node *x = slice(M, 0);
    o->mod = M; o->pos = slot->first + nth;
    int64_t pi = o->pos * (slot->inc != NONE ? slot->inc : d->inc), ii = o->pos * (slot->iinc != NONE ? slot->iinc : d->iinc);
    fmt(o->who, "Module %lld (%s)", (long long)o->pos + 1, *M->type ? M->type : M->name);
    init_of(&o->init, one(x, "Mailbox"), o->who, ii);
    EACH(p, all(x, "Profile")) EACH(q, all(p, "Dictionary")) dict_of(&o->dict, q, ii, o->who);
    EACH(c, x->c) if (!strcmp(c->n, "RxPdo") || !strcmp(c->n, "TxPdo")) {
        Pdo *p = pdo_of(c);
        if (p->slotIdx && p->index != NONE) p->index += pi;
        for (int k = 0; k < p->ex.n; k++) { Ex *e = p->ex.v[k]; if (e->s) e->i += pi; e->s = 0; }
        for (int k = 0; k < p->entries.n; k++) { Entry *e = p->entries.v[k]; if (e->slotIdx && e->index != NONE && e->index) e->index += ii; }
        p->def = p->sm != NONE || p->must;
        if (p->sm == NONE) p->sm = default_sm(d, p->in);
        p->who = o->who; push(&o->pdos, p);
    }
    return o;
}
void esi_pdos(const Device *d, Module **mods, int nmods, List *out) {
    memset(out, 0, sizeof *out);
    for (int i = 0; i < d->pdos.n; i++) {
        Pdo *p = d->pdos.v[i]; int gone = 0;
        if (p->byMod) for (int m = 0; m < nmods; m++) for (int k = 0; k < mods[m]->pdos.n; k++) { Pdo *q = mods[m]->pdos.v[k]; if (q->in == p->in && q->index == p->index) gone = 1; }
        if (!gone) push(out, p);
    }
    for (int m = 0; m < nmods; m++) for (int k = 0; k < mods[m]->pdos.n; k++) push(out, mods[m]->pdos.v[k]);
}
typedef struct { Obj *o; int i; } Ord;
static int by_index(const void *a, const void *b) {
    const Ord *x = a, *y = b;
    return x->o->index < y->o->index ? -1 : x->o->index > y->o->index ? 1 : x->i - y->i;
}
void esi_objects(const Device *d, Module **mods, int nmods, List *out) {
    List all_ = {0}; memset(out, 0, sizeof *out);
    for (int i = 0; i < d->dict.n; i++) push(&all_, d->dict.v[i]);
    for (int m = 0; m < nmods; m++) for (int k = 0; k < mods[m]->dict.n; k++) push(&all_, mods[m]->dict.v[k]);
    Ord *v = mem((size_t)(all_.n + 1) * sizeof *v);
    for (int i = 0; i < all_.n; i++) { v[i].o = all_.v[i]; v[i].i = i; }
    qsort(v, (size_t)all_.n, sizeof *v, by_index);
    for (int i = 0; i < all_.n; i++) push(out, v[i].o);
}
void esi_start(const List *P, char *on) { for (int i = 0; i < P->n; i++) on[i] = (char)((Pdo *)P->v[i])->def; }
static int excludes(const Pdo *p, int64_t index) { for (int i = 0; i < p->ex.n; i++) if (((Ex *)p->ex.v[i])->i == index) return 1; return 0; }
void esi_toggle(const List *P, char *on, int k) {
    Pdo *p = P->v[k];
    if (on[k]) { if (!p->must) on[k] = 0; return; }
    for (int i = 0; i < P->n; i++) { Pdo *q = P->v[i]; if (on[i] && q->in == p->in && (excludes(p, q->index) || excludes(q, p->index))) on[i] = 0; }
    on[k] = 1;
}
void esi_use_set(const List *P, const Set *set, char *on) {
    memset(on, 0, (size_t)P->n);
    for (int m = 0; m < set->sm.n; m++) {
        SmPdo *s = set->sm.v[m];
        for (int j = 0; j < s->pdo.n; j++) for (int i = 0; i < P->n; i++) if (((Pdo *)P->v[i])->index == *(int64_t *)s->pdo.v[j]) { on[i] = 1; break; }
    }
    for (int i = 0; i < P->n; i++) {
        Pdo *p = P->v[i]; int listed = 0;
        for (int m = 0; m < set->sm.n; m++) if (((SmPdo *)set->sm.v[m])->no == p->sm) listed = 1;
        if (p->def && !listed) on[i] = 1;
    }
}
Image esi_image(const Device *d, const List *P, const char *on) {
    Image img = {0}; int total = 0;
    for (int i = 0; i < P->n; i++) if (on[i]) total += ((Pdo *)P->v[i])->entries.n;
    img.rows = mem((size_t)(total + 1) * sizeof *img.rows);
    typedef struct { int in; int64_t sm, bits; } Pos;
    Pos *pos = mem((size_t)(P->n + 1) * sizeof *pos); int np = 0;
    for (int i = 0; i < P->n; i++) {
        if (!on[i]) continue;
        Pdo *p = P->v[i]; int k = 0;
        while (k < np && !(pos[k].in == p->in && pos[k].sm == p->sm)) k++;
        if (k == np) { pos[np].in = p->in; pos[np++].sm = p->sm; }
        for (int j = 0; j < p->entries.n; j++) { Entry *e = p->entries.v[j]; Row r = { p, e, pos[k].bits }; img.rows[img.n++] = r; pos[k].bits += e->bits; }
    }
    for (int k = 0; k < np; k++) *(pos[k].in ? &img.in : &img.out) += (pos[k].bits + 7) / 8;
    img.nsm = d->sm.n; img.sm = mem((size_t)(d->sm.n + 1) * sizeof *img.sm);
    for (int i = 0; i < d->sm.n; i++) {
        img.sm[i] = *(Sm *)d->sm.v[i]; img.sm[i].now = 0;
        for (int k = 0; k < np; k++) if (pos[k].sm == img.sm[i].no && !strcmp(img.sm[i].kind, pos[k].in ? "in" : "out")) img.sm[i].now = (pos[k].bits + 7) / 8;
    }
    return img;
}

/* ---------- Structured Text ---------- */
static const char *st_type(const char *type, int64_t n) {
    static const char *nm[] = {"BOOL","BIT","SINT","USINT","BYTE","INT","UINT","WORD","DINT","UDINT","DWORD","REAL","LINT","ULINT","LWORD","LREAL"};
    static const int w[] = {1,1,8,8,8,16,16,16,32,32,32,32,64,64,64,64};
    char *t = dup(type); while (space(*t)) t++;
    for (char *q = t; *q; q++) *q = (char)upper(*q);
    size_t l = strlen(t); while (l && space(t[l - 1])) t[--l] = 0;
    if (!strcmp(t, "BIT") || !strcmp(t, "BIT1")) t = "BOOL";
    const char *q = t + (*t == 'U');
    if (!strncmp(q, "INT", 3)) {
        const char *a = q + 3, *r = !strcmp(a, "8") ? "SINT" : !strcmp(a, "16") ? "INT" : !strcmp(a, "32") ? "DINT" : !strcmp(a, "64") ? "LINT" : NULL;
        if (r) { char *s; fmt(s, "%s%s", *t == 'U' ? "U" : "", r); t = s; }
    }
    for (int i = 0; i < 16; i++) if (!strcmp(t, nm[i]) && w[i] == n) return t;
    if (!strncmp(t, "ARRAY", 5)) {
        long long lo, hi; char el[32] = {0}; int end = 0;
        if (sscanf(t + 5, " [ %lld .. %lld ] OF %31[A-Z0-9_]%n", &lo, &hi, el, &end) == 3 && end && !t[5 + end])
            for (int i = 0; i < 16; i++) if (!strcmp(el, nm[i]) && w[i] * (hi - lo + 1) == n) { char *s; fmt(s, "ARRAY[%lld..%lld] OF %s", lo, hi, el); return s; }
    }
    if (n == 1) return "BOOL";
    if (n == 8) return "BYTE";
    if (n == 16) return "WORD";
    if (n == 32) return "DWORD";
    if (n == 64) return "LWORD";
    if (n && n % 8 == 0) { char *s; fmt(s, "ARRAY[0..%lld] OF BYTE", (long long)(n / 8 - 1)); return s; }
    return NULL;
}
/* a PLC name: ASCII words joined in CamelCase. Latin-1 accents are split as in esi.js (NFKD). */
static char *ident(const char *s) {
    static const char base[] = "AAAAAA\0CEEEEIIII\0NOOOOO\0\0UUUUY\0\0aaaaaa\0ceeeeiiii\0nooooo\0\0uuuuy\0y";
    Str w = {0}, o = {0}; add(&w, "", 0); add(&o, "", 0);
    for (const unsigned char *p = (const unsigned char *)s; *p; p++) {
        if (*p == '%') adds(&w, " Percent ");
        else if (word(*p)) add(&w, (const char *)p, 1);
        else if (*p == 0xC3 && p[1] >= 0x80 && p[1] <= 0xBF) { char c = base[p[1] - 0x80]; if (c) add(&w, &c, 1); add(&w, " ", 1); p++; }
        else if (*p == 0xC2 && (p[1] == 0xB2 || p[1] == 0xB3 || p[1] == 0xB9)) { add(&w, p[1] == 0xB2 ? "2" : p[1] == 0xB3 ? "3" : "1", 1); p++; }
        else add(&w, " ", 1);
    }
    int start = 1;
    for (const char *p = w.s; *p; p++) {
        if (*p == ' ' || *p == '_') { start = 1; continue; }
        char c = start ? (char)upper(*p) : *p; start = 0; add(&o, &c, 1);
    }
    return o.n ? o.s : "Entry";
}
static const char *short_name(const char *s) { const char *p; while ((p = find_s(s, "__"))) s = p + 2; return s; }
static void split_add(Str *o, const char *s) {                /* "__" becomes "^" */
    const char *p; while ((p = find_s(s, "__"))) { add(o, s, (size_t)(p - s)); add(o, "^", 1); s = p + 2; } adds(o, s);
}
static const char *channel(const char *s) {                   /* "Channel 2", "Ch.2" */
    for (; *s; s++) {
        if (lower(s[0]) != 'c' || lower(s[1]) != 'h') continue;
        const char *p = s + 2;
        if (lower(p[0]) == 'a' && lower(p[1]) == 'n' && lower(p[2]) == 'n' && lower(p[3]) == 'e' && lower(p[4]) == 'l') p += 5;
        else if (*p == '.') p++;
        while (space(*p)) p++;
        if (digit(*p)) { const char *q = p; while (digit(*q)) q++; return dupn(p, (size_t)(q - p)); }
    }
    return NULL;
}
static int used_has(const List *L, const char *n) { for (int i = 0; i < L->n; i++) if (ieq(L->v[i], n)) return 1; return 0; }
/* A safety frame goes to the safety controller (TwinSAFE), never to the PLC. It has FSoE in a name, or a CRC and a connection ID. */
static int has(const char *s, const char *w) { size_t n = strlen(w); for (; *s; s++) { size_t k = 0; while (k < n && s[k] && lower(s[k]) == w[k]) k++; if (k == n) return 1; } return 0; }
static int is_safety(const Pdo *p) {
    int crc = 0, id = 0; if (has(p->name, "fsoe")) return 1;
    for (int i = 0; i < p->entries.n; i++) {
        const char *n = ((Entry *)p->entries.v[i])->name; if (has(n, "fsoe")) return 1;
        if (has(n, "crc")) crc = 1;
        if (has(n, "connid") || has(n, "conn id") || has(n, "connectionid") || has(n, "connection id")) id = 1;
    }
    return crc && id;
}
St esi_st(const Device *d, const Image *img, const char *box, const char *net, int bare) {
    St out = {0}; Str L = {0}; add(&L, "", 0); List used = {0};
    if (!box) { char *b; fmt(b, "Box 1 (%s)", *d->item->type ? d->item->type : d->item->name); box = b; }
    if (!net) net = "Device 1 (EtherCAT)";
    int nr = 0; Row **R = mem((size_t)(img->n + 1) * sizeof *R); char **key = mem((size_t)(img->n + 1) * sizeof *key);
    int left = 0, safe = 0; const Pdo *was = NULL;
    for (int i = 0; i < img->n; i++) if (!img->rows[i].e->pad) { if (img->rows[i].p != was) { was = img->rows[i].p; safe = is_safety(was); } if (safe) { left++; continue; } key[nr] = lowered(ident(short_name(img->rows[i].e->name))); R[nr++] = &img->rows[i]; }
    Pdo *last = NULL; int lines = 0;
#define LINE(...) do { char *l_; fmt(l_, __VA_ARGS__); if (lines++) add(&L, "\n", 1); adds(&L, l_); } while (0)
    for (int in = 1; in >= 0; in--) for (int i = 0; i < nr; i++) {
        Pdo *p = R[i]->p; Entry *e = R[i]->e;
        if (p->in != in) continue;
        if (p != last) {
            if (last) LINE("%s", "");
            LINE("    // %s: %s%s%s (16#%s)", in ? "Inputs" : "Outputs", p->who ? p->who : "", p->who ? ", " : "", p->name, hexs(p->index, 4));
            last = p;
        }
        const char *t = st_type(e->type, e->bits), *ch = channel(p->name); char *k = ident(short_name(e->name)), *n, *b0;
        const char *pre = !t ? "n" : !strcmp(t, "BOOL") ? "b" : ends(t, "REAL") ? "f" : !strncmp(t, "ARRAY", 5) ? "a" : "n";
        int same = 0; for (int j = 0; j < nr; j++) if (!strcmp(key[j], key[i])) same++;
        if (same > 1 && ch) fmt(n, "%s%s_Ch%s", pre, k, ch); else fmt(n, "%s%s", pre, k);
        b0 = n; for (int s = 2; used_has(&used, n); s++) fmt(n, "%s_%d", b0, s);
        push(&used, n);
        int twice = 0; for (int j = 0; j < nr; j++) if (R[j]->p->index == p->index && !strcmp(R[j]->e->name, e->name)) twice++;
        char *why = NULL;
        if (!*e->name) why = "no name in the ESI file";
        else if (!t) { if (*e->type) fmt(why, "%s has no matching PLC type", e->type); else fmt(why, "%lld bits has no matching PLC type", (long long)e->bits); }
        else if (twice > 1) why = "the name is there twice";
        char *note; fmt(note, "%s:%s", hexs(e->index, 4), hexs(e->sub, 2));
        if (why) {
            LINE("    // %s %s: %s, link it by hand", note, e->name, why);
            char *nn; fmt(nn, "%s: %s", *e->name ? e->name : hexs(e->index, 4), why); push(&out.notes, nn);
            continue;
        }
        Str link = {0};
        adds(&link, "TIID^"); adds(&link, net); add(&link, "^", 1); adds(&link, box); add(&link, "^", 1);
        if (p->who) { adds(&link, p->who); add(&link, "^", 1); }
        adds(&link, p->name); add(&link, "^", 1); split_add(&link, e->name);
        Str q = {0}; add(&q, "", 0);                          /* IEC 61131-3 escapes: $$ and $' */
        for (const char *c = link.s; *c; c++) { if (*c == '$' || *c == '\'') add(&q, "$", 1); add(&q, c, 1); }
        Var *v = mem(sizeof *v); v->name = n; v->type = (char *)t; v->link = q.s; v->note = note; v->ch = (char *)ch; v->in = in; v->e = e; push(&out.vars, v);
        LINE("    {attribute 'TcLinkTo' := '%s'}", q.s);
        LINE("    %s AT %%%s* : %s;   // %s", n, in ? "I" : "Q", t, note);
    }
    if (left) { if (nr) LINE("%s", ""); LINE("    // %d safety entries (FSoE) are left out: they belong to the safety controller (TwinSAFE), not to the PLC", left); }
    if (bare) out.code = L.s;
    else fmt(out.code, "{attribute 'qualified_only'}\nVAR_GLOBAL\n%s\nEND_VAR\n", L.s);
    out.count = used.n - out.notes.n;
    return out;
}

#include "fts.h"
#include "enc.h"
#include "term.h"
#include "drv.h"
/* ---------- STRUCTs and a function block ----------
 * FB_x holds the raw process data (AT %I*, AT %Q*) and copies it from and to the STRUCTs. TwinCAT takes the links of a
 * function block at its instance, so they are in the GVL. Three known devices also get values with a meaning. */
static int digits(const char *s) { int v = 0; while (*s >= '0' && *s <= '9') v = v * 10 + *s++ - '0'; return v; }
static void unit(List *G, const char *kind, char *name, char *decl, char *impl) { Unit *u = mem(sizeof *u); u->kind = kind; u->name = name; u->decl = decl; u->impl = impl; push(G, u); }
#define VARS(X, L) for (int i_##X = 0; i_##X < (L).n; i_##X++) for (Var *X = (L).v[i_##X]; X; X = NULL)
#define P(b, ...) do { char *l_; fmt(l_, __VA_ARGS__); adds(&(b), l_); } while (0)
static int have(const St *st, int in, const char *names) {   /* every one of these variables, one space between them */
    while (*names) { size_t n = strcspn(names, " "); int ok = 0; VARS(v, st->vars) if (v->in == in && strlen(v->name) == n && !memcmp(v->name, names, n)) ok = 1; if (!ok) return 0; names += n; while (*names == ' ') names++; }
    return 1;
}
static int is_enc(const Device *d) { return d->item->file->vid == 0xEC && strstr(*d->item->type ? d->item->type : d->item->name, "EAx580") != NULL; }
static int is_sew(const Device *d) { return d->item->file->vid == 89 && strstr(*d->item->type ? d->item->type : d->item->name, "MOVIDRIVE CiA402") != NULL; }
static int is_drv(const Device *d) { return d->item->file->vid == 0x4321 && !strncmp(*d->item->type ? d->item->type : d->item->name, "EL7", 3); }
/* the process data that the functions of a known drive need, added to its PDOs as one would do it in TwinCAT; 0 = as in the file */
int esi_full(Device *d, int full) {
    int n = 0; if (!is_drv(d)) return 0;
    for (size_t k = 0; k < sizeof DRV_FULL / sizeof *DRV_FULL; k++) for (int i = 0; i < d->pdos.n; i++) {
        Pdo *p = d->pdos.v[i]; int at = -1; if (p->index != DRV_FULL[k].pdo || p->byMod) continue;
        for (int j = 0; j < p->entries.n; j++) if (((Entry *)p->entries.v[j])->index == DRV_FULL[k].index) at = j;
        if (!full) { if (at >= 0 && ((Entry *)p->entries.v[at])->added) { memmove(&p->entries.v[at], &p->entries.v[at + 1], (size_t)(p->entries.n - at - 1) * sizeof(void *)); p->entries.n--; n++; } continue; }
        if (at >= 0) continue;
        List O = {0}; esi_objects(d, NULL, 0, &O);
        for (int j = 0; j < O.n; j++) { Obj *o = O.v[j]; if (o->index != DRV_FULL[k].index) continue;
            Entry *e = mem(sizeof *e); e->index = o->index; e->sub = 0; e->bits = o->bits; e->slotIdx = 0; e->pad = 0; e->name = o->name; e->type = o->type; e->note = NULL; e->added = 1; push(&p->entries, e); n++; break; }
    }
    return n;
}
/* the same for the first axis of a SEW drive: its process data is in the module "Switching modes of operation (pp + pv)" */
int esi_full_mod(const Device *d, Module *m) {
    if (!is_sew(d) || (m->pos != 0 && m->pos != 2) || !strstr(m->who, "(pp + pv)")) return 0;
    int n = 0; int64_t ax = m->pos ? 0x1000 : 0, px = m->pos ? 0x20 : 0;   /* the second axis of a double module */
    for (size_t k = 0; k < sizeof SEW_FULL / sizeof *SEW_FULL; k++) for (int i = 0; i < m->pdos.n; i++) {
        Pdo *p = m->pdos.v[i]; Obj *o = NULL; int there = 0; if (p->index != SEW_FULL[k][0] + px) continue;
        for (int j = 0; j < p->entries.n; j++) { Entry *e = p->entries.v[j]; if (e->index == SEW_FULL[k][1] + ax) there = 1; if (e->index == 0x607C + ax) { memmove(&p->entries.v[j], &p->entries.v[j + 1], (size_t)(p->entries.n - j - 1) * sizeof(void *)); p->entries.n--; j--; } }
        for (int j = 0; j < m->dict.n; j++) if (((Obj *)m->dict.v[j])->index == SEW_FULL[k][1] + ax) o = m->dict.v[j];
        if (there || !o) continue;
        Entry *e = mem(sizeof *e); e->index = o->index; e->sub = 0; e->bits = o->bits; e->slotIdx = 0; e->pad = 0; e->name = o->name; e->type = o->type; e->note = NULL; e->added = 1; push(&p->entries, e); n++;
    }
    return n;
}
#define SEW_NEEDS "nModesOfOperationDisplay nStatusWord nPositionActualValue nVelocityActualValue nTorqueActualValue nFollowingErrorActualValue nTouchProbeStatus"
#define SEW_NEEDS2 "nModesOfOperationDisplay_2 nStatusWord_2 nPositionActualValue_2 nVelocityActualValue_2 nTorqueActualValue_2 nFollowingErrorActualValue_2 nTouchProbeStatus_2"
#define DRV_NEEDS "nLastErrorCode nStatusWord nModesOfOperationDisplay nActualMotorPosition nActualMotorVelocity nActualMotorTorque nPositionLoopError"
/* Beckhoff: "coup" = no process data (couplers, end caps), "dio" = only BOOL channels, "ai" = EL307x, "inc" = EL5102 */
static const char *term(const Device *d, const St *st) {
    const char *t = *d->item->type ? d->item->type : d->item->name; int n = 0, b = 0; if (d->item->file->vid != 2) return "";
    if (!st->vars.n) return !strncmp(t, "EK1", 3) || !strncmp(t, "EL9", 3) || !strncmp(t, "EL6070", 6) ? "coup" : "";
    if (!strncmp(t, "EL307", 5)) return have(st, 1, "nValue_Ch1") ? "ai" : "";
    if (!strncmp(t, "EL5102", 6)) return have(st, 1, "nCounterValue_Ch1 nLatchValue_Ch1 bLatchCValid_Ch1 bLatchExternValid_Ch1") && have(st, 0, "bEnableLatchC_Ch1 bEnableLatchExternOnPositiveEdge_Ch1 bEnableLatchExternOnNegativeEdge_Ch1") ? "inc" : "";
    if (strncmp(t, "EL1", 3) && strncmp(t, "EL2", 3)) return "";
    VARS(v, st->vars) { n++; if (!strcmp(v->type, "BOOL") && v->ch && (!strcmp(v->e->name, "Input") || !strcmp(v->e->name, "Output"))) b++; }
    return n == b ? "dio" : "";
}
const char *esi_know(const Device *d, const St *st) {
    if (*term(d, st)) return term(d, st);
    if (is_sew(d) && have(st, 1, "nStatusWord_2") && !(have(st, 1, SEW_NEEDS2) && have(st, 0, "nTargetTorque_2 nProfileDeceleration_2"))) return "sew0";   /* two axes: both need everything */
    if (is_sew(d) && st->vars.n) return have(st, 1, SEW_NEEDS) && have(st, 0, "nControlWord nModesOfOperation nTargetPosition nTargetVelocity nProfileVelocity nProfileAcceleration nProfileDeceleration nTargetTorque") ? "sew" : "sew0";
    if (is_drv(d) && st->vars.n) return have(st, 1, DRV_NEEDS) && have(st, 0, "nControlWord nModesOfOperation nProfileTargetPosition nTargetVelocity nProfileTargetVelocity nProfileTargetAcceleration nProfileTargetDeceleration") ? "drv" : "drv0";
    if (have(st, 1, "nStatusDoubleWord nSampleCounter nFx nFy nFz nTx nTy nTz") && have(st, 0, "nCommandWord nToolSettingsNumber nNoiseReductionFilterNumber")) return "fts";
    if (st->vars.n && is_enc(d)) return "enc";
    return "";
}
/* the chosen parts; @ becomes the name of the device, @D ends an old bDone */
static void parts(Str *o, const Part *p, int opt, const char *id) {
    int sew = !!(opt & DRV_SEW);
    /* what differs in the middle of a line: letter, for EL7, for SEW */
    static const struct { char c; const char *el, *sew; } W[] = {
        {'Q', "(as delivered: as hard as it can)", "(ramp 6085h)"}, {'M', "Set 6080h in the drive too", "The drive itself has no such limit for torque orders"},
        {'P', "10000;       // as in 6092h:01 of the drive", "65536;       // always 65536 with a SEW drive"},
        {'F', "display of the drive and what it means", "the fault number is only on the display of the drive"}, {'S', "main supply? fault?", "main supply? 24 V at DI00? STO? fault?"},
        {'B', "", ", 9 = brake test"},
        {'K', "    nMode : SINT := 1;      // as 6060h: 1 = PP, 3 = PV, 4 = PT, 6 = HM, 8 = CSP, 9 = CSV, 10 = CST\n", "    nMode : SINT := -19;    // as 6060h: 1 = PP, 3 = PV, 6 = HM, 8 = CSP, 9 = CSV, 10 = CST, -19 = hold the position, -21 = brake test\n"},
        {'U', "nHomingMethod < -6 OR nHomingMethod = 0 OR nHomingMethod = 15 OR nHomingMethod = 16 OR nHomingMethod = 31 OR nHomingMethod = 32 OR nHomingMethod > 37",
              "NOT (nHomingMethod = 1 OR nHomingMethod = 2 OR nHomingMethod = 10 OR nHomingMethod = 14 OR nHomingMethod = 17 OR nHomingMethod = 18 OR nHomingMethod = 26 OR nHomingMethod = 30 OR nHomingMethod = 33 OR nHomingMethod = 37)"},
        {'V', "ELSE\n    nMode := 1;                          // PP: hold or go to a position\nEND_IF\n", "ELSIF nJob = 1 OR nJob = 5 THEN\n    nMode := 1;                          // PP: go to a position\nELSE\n    nMode := -19;                        // hold the position, the brake stays open\nEND_IF\n"},
        {'W', "4;                          // PT: push", "10;                         // CST: push"}, {'C', "", " AND nJob <> 0 AND nJob <> 9"}, {'G', "", " AND NOT bHalt"},
        {'R', "_nModesOfOperationDisplay = 3", "(_nModesOfOperationDisplay = 3 OR bStopMode)"}, {'X', "", " OR nDirection < 0 OR nDirection > 3"}, {'+', "", " + nOffset"},
        {'Z', "1", "0; nDirectionJob := SEL(fbRelative.Q, nDirection, 0)"},
        {'I', "", "    IF bHalt AND nStep > 0 THEN\n        nStep := 1;                      // after the halt the target is given again\n    END_IF\n"},
        {'J', "            wControl.5 := bInterrupt;\n            wControl.6 := bRelativeJob;\n", "            wControl.5 := (nDirectionJob MOD 2) = 1;\n            wControl.6 := nDirectionJob >= 2;\n"}, {'L', "", " AND nHomeStep > 4"}, {'A', "", " bAtTarget := TRUE;"},
        {'H', "", "\n        ELSE\n            wControl := 16#0006;             // off: the drive brakes and closes the brake, then the current goes off"},
        {'Y', "wStatus.10", "ABS(DINT_TO_LREAL(_nActualMotorVelocity) - LIMIT(-fTop, fWanted, fTop)) < 0.01 * fTop"}};
    for (; p->part >= 0; p++) {
        int maker = p->part & (DRV_EL | DRV_SEW), job = p->part & ~(DRV_EL | DRV_SEW);
        if ((!maker || maker & opt) && (!job || job & opt)) for (const char *c = p->text; *c; c++) {
            if (*c != '@') { add(o, c, 1); continue; }
            /* @D ends an old bDone, @E the numbers of nErrorId, @T cycle time, @O the edge after too much speed, @N number of the chapter; @ alone is the name of the block */
            size_t k = 0, n = sizeof W / sizeof *W; while (k < n && W[k].c != c[1]) k++;
            if (k < n) { c++; adds(o, sew ? W[k].sew : W[k].el); continue; }
            switch (c[1]) {
            case 'D': c++; if (opt & DRV_POS) adds(o, " bDone := FALSE;"); break;
            case 'E': c++; if (opt & (DRV_HOME | DRV_TORQUE | DRV_CYCLIC) || (sew && opt & (DRV_PROBE | DRV_POS))) { adds(o, "                            // 5 = homing failed, 6 = too fast during a torque order, 7 = "); adds(o, sew ? "a value was not written or read over CoE (nCoeError)\n" : "homing values not written (nCoeError)\n"); } break;
            case 'T': c++; if (opt & (DRV_TORQUE | DRV_CYCLIC)) adds(o, "fDt := TIME_TO_LREAL(tCycle) / 1000.0;\n"); break;
            case 'O': c++; if (opt & DRV_TORQUE) adds(o, " bTorqueOk := FALSE;"); if (opt & DRV_CYCLIC) adds(o, " bCyclicOk := FALSE;"); break;
            case 'N': c++; adds(o, opt & DRV_POS ? "7" : "6"); break;
            default: adds(o, id);
            }
        }
    }
}
/* the body speaks with the names of the EL7 process data: change them to those of the SEW drive */
static Str sew_names(Str a) {
    Str o = {0}; add(&o, "", 0);
    for (const char *c = a.s; *c;) {
        size_t k, n = 0; for (k = 0; k < sizeof SEW_NAME / sizeof *SEW_NAME; k++) { n = strlen(SEW_NAME[k][0]); if (*c == '_' && !strncmp(c, SEW_NAME[k][0], n)) break; }
        if (k < sizeof SEW_NAME / sizeof *SEW_NAME) { adds(&o, SEW_NAME[k][1]); c += n; } else add(&o, c++, 1);
    }
    return o;
}
List esi_gen(const Device *d, const Image *img, const char *box, const char *net, int opt) {
    List G = {0}; St st = esi_st(d, img, box, net, 1), st2 = {0}; Image one = *img, two = *img; const char *type = *d->item->type ? d->item->type : d->item->name; char *n; const char *id;
    Str w = {0}; add(&w, "", 0); for (const char *c = type; *c; c++) { if ((*c >= '0' && *c <= '9') || ((*c | 32) >= 'a' && (*c | 32) <= 'z')) add(&w, c, 1); else if (w.n && w.s[w.n - 1] != '_') add(&w, "_", 1); }
    while (w.n && w.s[w.n - 1] == '_') w.s[--w.n] = 0;
    id = w.n ? w.s : "Device";
    if (!strcmp(esi_know(d, &st), "sew")) {   /* one block; every axis of a double module is an instance of it */
        one.rows = mem((size_t)(img->n + 1) * sizeof(Row)); two.rows = mem((size_t)(img->n + 1) * sizeof(Row)); one.n = two.n = 0;
        for (int i = 0; i < img->n; i++) { const char *w = img->rows[i].p->who; Image *o = w && !strncmp(w, "Module 3 ", 9) ? &two : &one; o->rows[o->n++] = img->rows[i]; }
        if (one.n && two.n) { st = esi_st(d, &one, box, net, 1); st2 = esi_st(d, &two, box, net, 1); }
    }
    int cnt[2] = {0, 0}; VARS(v, st.vars) cnt[v->in]++;
    const char *tk = term(d, &st); int coup = !strcmp(tk, "coup"), dio = !strcmp(tk, "dio"), ai = !strcmp(tk, "ai"), inc = !strcmp(tk, "inc"), nch = 0;
    char *base; if (!box) { char *b; fmt(b, "Box 1 (%s)", type); box = b; } fmt(base, "TIID^%s^%s^", net ? net : "Device 1 (EtherCAT)", box);
    if (coup) {
        char *q; fmt(q, COUP_DECL, type, id); fmt(n, "FB_%s", id); unit(&G, "POU", n, q, (char *)COUP_BODY);
        fmt(q, "{attribute 'qualified_only'}\nVAR_GLOBAL\n    {attribute 'TcLinkTo' := '._nEcState := %sInfoData^State'}\n    fb%s_1 : FB_%s;   // call it once in every cycle\nEND_VAR\n", base, id, id); fmt(n, "GVL_%s", id); unit(&G, "GVL", n, q, NULL); return G;
    }
    if (!cnt[0] && !cnt[1]) return G;
    int ft = !strcmp(esi_know(d, &st), "fts"), sew = !strcmp(esi_know(d, &st), "sew"), drv = sew || !strcmp(esi_know(d, &st), "drv"), own = ft || drv || inc;   /* own: the block gives the orders itself, no stOut */
    for (int in = 1; in >= 0; in--) if (cnt[in] && (in || !own)) {
        Str s = {0}; P(s, "// %s: process data %s the PLC\nTYPE ST_%s_%s :\nSTRUCT\n", type, in ? "to" : "from", id, in ? "In" : "Out");
        VARS(v, st.vars) { if (v->in == in) P(s, "    %s : %s;   // %s\n", v->name, v->type, v->note); }
        adds(&s, "END_STRUCT\nEND_TYPE\n"); fmt(n, "ST_%s_%s", id, in ? "In" : "Out"); unit(&G, "DUT", n, s.s, NULL);
    }
    int enc = is_enc(d);
    Str par = {0}, res = {0}, loc = {0}, body = {0}; add(&par, "", 0); add(&res, "", 0); add(&loc, "", 0); add(&body, "", 0);
    if (ft) { adds(&par, FTS_PAR); adds(&res, FTS_RES); adds(&loc, FTS_LOC); adds(&body, FTS_BODY); }
    if (drv) {
        opt = sew ? opt | DRV_SEW : (opt & 255) | DRV_EL;
        char *q; fmt(q, DRV_STATE, type, id); fmt(n, "E_%s_State", id); unit(&G, "DUT", n, q, NULL);
        P(res, "    eState : E_%s_State;\n", id); parts(&par, DRV_PAR, opt, id); parts(&res, DRV_RES, opt, id); parts(&loc, DRV_LOC, opt, id); parts(&body, DRV_BODY, opt, id);
        if (sew) { body = sew_names(body); adds(&body, "IF bFault THEN\n    sFault := 'Fault: read the number on the display of the drive, then bReset';\nELSE\n    sFault := '';\nEND_IF\n"); }
        else {
        P(body, "\n// %d. Text for the fault, only when the code changes\nIF _nLastErrorCode <> nCodeOld THEN\n    nCodeOld := _nLastErrorCode;\n    CASE _nLastErrorCode OF\n        0: sFault := '';\n", 6 + !!(opt & DRV_POS) + !!(opt & DRV_HOME));
        for (int i = 0; DRV_ERR[i].text; i++) P(body, "        16#%s: sFault := '%s';\n", hexs(DRV_ERR[i].code, 4), DRV_ERR[i].text);
        adds(&body, "    ELSE\n        sFault := 'look for stIn.nLastErrorCode in the manual of the drive (603Fh)';\n    END_CASE\nEND_IF\n");
        }
    }
    if (dio || ai || inc) {
        adds(&loc, ONLINE_VAR); adds(&res, "    bOnline : BOOL;         // the terminal runs and its values are new\n"); adds(&body, "bOnline := NOT _bWcState AND _nEcState = 8;\n");
    }
    if (dio && cnt[1]) {
        adds(&par, "    tFilter : TIME := T#0MS;   // an input must stay the same for this time, against bouncing contacts\n"); adds(&body, "// a signal counts when it has stayed for tFilter. A terminal that is away gives FALSE, so a normally closed limit switch then reports the end\n");
        VARS(v, st.vars) if (v->in) { const char *c = v->ch; P(res, "    bRise_Ch%s : BOOL;   // TRUE for one cycle\n    bFall_Ch%s : BOOL;\n", c, c); P(loc, "    tonCh%s : TON;\n    bOld_Ch%s : BOOL;\n", c, c);
            P(body, "tonCh%s(IN := _%s <> stIn.%s, PT := tFilter);\nIF NOT bOnline THEN\n    stIn.%s := FALSE;\nELSIF tonCh%s.Q OR tFilter = T#0MS THEN\n    stIn.%s := _%s;\nEND_IF\nbRise_Ch%s := stIn.%s AND NOT bOld_Ch%s;\nbFall_Ch%s := NOT stIn.%s AND bOld_Ch%s;\nbOld_Ch%s := stIn.%s;\n", c, v->name, v->name, v->name, c, v->name, v->name, c, v->name, c, c, v->name, c, c, v->name); }
    }
    if (ai || inc) {
        VARS(v, st.vars) if (v->ch && digits(v->ch) > nch) nch = (int)digits(v->ch);
        char *q; adds(&par, "    tCycle : TIME := T#10MS;   // cycle time of the task that calls the block\n");
        if (ai) fmt(q, AI_PAR, type, id, "19"); else fmt(q, INC_PAR, type, id);
        fmt(n, "ST_%s_Par", id); unit(&G, "DUT", n, q, NULL); fmt(q, ai ? AI_VAL : INC_VAL, type, id); fmt(n, "ST_%s_Val", id); unit(&G, "DUT", n, q, NULL);
        fmt(q, ai ? AI_CH_DECL : INC_CH_DECL, id, id, id, id); fmt(n, "FB_%s_Channel", id); unit(&G, "POU", n, q, (char *)(ai ? AI_CH_BODY : INC_CH_BODY));
        for (int k = 1; k <= nch; k++) {
            char *cv; fmt(cv, "%s_Ch%d", ai ? "nValue" : "nCounterValue", k); if (!have(&st, 1, cv)) continue;
            P(par, "    stPar_Ch%d : ST_%s_Par;   // set its members, for example stPar_Ch%d.%s\n", k, id, k, ai ? "nRange" : "nLines"); P(res, "    stCh%d : ST_%s_Val;\n", k, id); P(loc, "    fbCh%d : FB_%s_Channel;\n", k, id);
            P(body, "\nfbCh%d(%s := _%s, bFault := NOT bOnline", k, ai ? "nRaw" : "nCounter", cv);
            if (ai) { VARS(v, st.vars) if (v->ch && digits(v->ch) == k && !strcmp(v->e->name, "Status__TxPDO State")) P(body, " OR _%s", v->name); VARS(v, st.vars) if (v->ch && digits(v->ch) == k && !strcmp(v->e->name, "Status__Error")) P(body, ", bError := _%s", v->name); P(body, ", stPar := stPar_Ch%d, tCycle := tCycle);\nstCh%d := fbCh%d.stVal;\n", k, k, k); }
            else {
                int b16 = 0; VARS(v, st.vars) if (!strcmp(v->name, cv)) b16 = !strcmp(v->type, "UINT");
                VARS(v, st.vars) if (v->ch && digits(v->ch) == k && !strcmp(v->e->name, "Status__TxPDO State")) P(body, " OR _%s", v->name);
                VARS(v, st.vars) if (v->ch && digits(v->ch) == k && !strcmp(v->e->name, "Status__Open circuit")) P(body, ", bOpen := _%s", v->name);
                P(body, ", nLatch := _nLatchValue_Ch%d, b16Bit := %s,\n    bLatchCValid := _bLatchCValid_Ch%d, bLatchValid := _bLatchExternValid_Ch%d, stPar := stPar_Ch%d, tCycle := tCycle);\nstCh%d := fbCh%d.stVal;\n", k, b16 ? "TRUE" : "FALSE", k, k, k, k, k);
                P(body, "_bEnableLatchC_Ch%d := fbCh%d.bEnableC;\n_bEnableLatchExternOnPositiveEdge_Ch%d := fbCh%d.bEnableRise;\n_bEnableLatchExternOnNegativeEdge_Ch%d := fbCh%d.bEnableFall;\n", k, k, k, k, k, k);
            }
        }
    }
    if (enc) {
        Var *pos = NULL, *spd = NULL, *tim = NULL, *alm = NULL, *wrn = NULL, *tmp = NULL;
        VARS(v, st.vars) switch (v->e->index) { case 0x6004: case 0x600C: case 0x2003: pos = v; break; case 0x2004: spd = v; break; case 0x2000: tim = v; break; case 0x6503: alm = v; break; case 0x6505: wrn = v; break; case 0x2120: tmp = v; break; }
        P(par, ENC_PAR, id); P(res, ENC_RES, alm && tim ? "" : "; this process data has no alarms or no time, so look at WcState too");
        if (spd) { adds(&par, "    nSpeedUnit : USINT := 3;           // as in 2002h:02: 3 = rpm, 0 = steps per 1000 ms, 1 = per 100 ms, 2 = per 10 ms\n"); adds(&res, "    fRpm : LREAL;         // in the mode SM3 the cycle time must be in 2201h, otherwise it is wrong\n"); }
        if (tim) { adds(&res, "    bNew : BOOL;          // a new measured value came in this cycle\n"); adds(&loc, "    nTimeOld : UDINT;\n    tonOld : TON;\n"); }
        if (alm) adds(&res, "    bAlarm : BOOL;        // the encoder reports an error\n    bPositionError : BOOL;    // the position is wrong\n    bDiagnosis : BOOL;        // wrong data inside the encoder\n");
        if (wrn) adds(&res, "    bWarning : BOOL;\n    bTooFast : BOOL;      // faster than the encoder can measure\n    bLightLow : BOOL;     // light reserve used up: dirt or age; bValid becomes FALSE too\n    bBatteryLow : BOOL;\n");
        if (tmp) adds(&res, "    nTemperature : DINT;  // degrees Celsius\n");
        adds(&loc, ENC_LOC); adds(&body, "// 1. Can the value be trusted?\n");
        if (tim) P(body, "bNew := _%s <> nTimeOld;\nnTimeOld := _%s;\ntonOld(IN := NOT bNew, PT := T#50MS);    // the time stands still: old values\n", tim->name, tim->name);
        if (alm) P(body, "bAlarm         := _%s <> 0;\nbPositionError := _%s.0;\nbDiagnosis     := _%s.1;\n", alm->name, alm->name, alm->name);
        if (wrn) P(body, "bWarning    := _%s <> 0;\nbTooFast    := _%s.0;\nbLightLow   := _%s.1;\nbBatteryLow := _%s.4;\n", wrn->name, wrn->name, wrn->name, wrn->name);
        if (tmp) P(body, "nTemperature := _%s;\n", tmp->name);
        P(body, "bValid := nStepsPerTurn > 0 AND nTotalSteps > 0%s%s;\n\n", tim ? " AND NOT tonOld.Q" : "", alm ? " AND NOT bAlarm" : "");
        if (pos) {
            P(body, "nRaw   := %s_TO_LINT(_%s);\nnRange := UDINT_TO_LINT(nTotalSteps);\n", pos->type, pos->name);
            if (pos->e->index == 0x2003) adds(&body, "IF nRange > 65536 THEN       // only the lower 2 bytes of the position travel\n    nRange := 65536;\nEND_IF\n");
            if (pos->e->index == 0x600C) adds(&body, "// this is the raw value: the scaling of the encoder (6001h, 6002h) has no effect on it, so give the steps as delivered\n");
            adds(&body, ENC_BODY);
        }
        if (spd) P(body, "\n// 5. Speed\nfRpm := DINT_TO_LREAL(_%s);\nIF nSpeedUnit < 3 AND nSteps > 0 THEN\n    fRpm := fRpm * 60.0 / LINT_TO_LREAL(nSteps);\n    CASE nSpeedUnit OF\n        1: fRpm := fRpm * 10.0;\n        2: fRpm := fRpm * 100.0;\n    END_CASE\nEND_IF\nIF bReverse THEN\n    fRpm := -fRpm;\nEND_IF\n", spd->name);
    }
    Str f = {0}, b = {0}; P(f, "// %s\nFUNCTION_BLOCK FB_%s\n", *d->item->name ? d->item->name : type, id);
    if ((cnt[0] && !own) || par.n) { adds(&f, "VAR_INPUT\n"); if (cnt[0] && !own) P(f, "    stOut : ST_%s_Out;   // to the device\n", id); adds(&f, par.s); adds(&f, "END_VAR\n"); }
    if (cnt[1] || res.n) { adds(&f, "VAR_OUTPUT\n"); if (cnt[1]) P(f, "    stIn : ST_%s_In;   // from the device\n", id); adds(&f, res.s); adds(&f, "END_VAR\n"); }
    adds(&f, "VAR\n"); add(&b, "", 0);
    for (int in = 1; in >= 0; in--) VARS(v, st.vars) { if (v->in != in) continue; P(f, "    _%s AT %%%s* : %s;\n", v->name, in ? "I" : "Q", v->type); if (in) { if (!dio) P(b, "stIn.%s := _%s;\n", v->name, v->name); } else if (!own) P(b, "_%s := stOut.%s;\n", v->name, v->name); }
    adds(&f, loc.s); adds(&f, "END_VAR\n"); if (body.n) { adds(&b, "\n"); adds(&b, body.s); } fmt(n, "FB_%s", id); unit(&G, "POU", n, f.s, b.s);
    if (drv && opt & 1) {
        Str q = {0}, u = {0}; parts(&q, DRV_SET_DECL, opt, id); parts(&u, DRV_SET_BODY, opt, id); fmt(n, "FB_%s_Settings", id); unit(&G, "POU", n, q.s, u.s);
    }
    if (sew && opt & DRV_VALUES) { Part a[] = {{0, SEW_VAL_DECL}, {-1, NULL}}; Str q = {0}; parts(&q, a, opt, id); fmt(n, "FB_%s_Values", id); unit(&G, "POU", n, q.s, (char *)SEW_VAL_BODY); }
    if (ft && opt & 1) {
        char *q; fmt(q, FTS_TOOL, type, id); fmt(n, "ST_%s_Tool", id); unit(&G, "DUT", n, q, NULL);
        fmt(q, FTS_SET_DECL, id, id, id, id, id); fmt(n, "FB_%s_Settings", id); unit(&G, "POU", n, q, (char *)FTS_SET_BODY);
    }
    if (ai && opt & 1) { char *q; fmt(q, AI_SET_DECL, id, nch, nch, nch, nch, nch); fmt(n, "FB_%s_Settings", id); unit(&G, "POU", n, q, (char *)AI_SET_BODY); }
    if (enc && opt & 1) { char *q; fmt(q, ENC_SET_DECL, id, id); fmt(n, "FB_%s_Settings", id); unit(&G, "POU", n, q, (char *)ENC_SET_BODY); }
    Str g = {0}; adds(&g, "{attribute 'qualified_only'}\nVAR_GLOBAL\n    {attribute 'TcLinkTo' := '"); int k = 0;
    VARS(v, st.vars) { if (k++) adds(&g, ";\n        "); P(g, "._%s := %s", v->name, v->link); }
    if (dio || ai || inc) P(g, ";\n        ._bWcState := %sWcState^WcState;\n        ._nEcState := %sInfoData^State", base, base);
    P(g, "'}\n    fb%s_1 : FB_%s%s;   // call it once in every cycle\n", id, id, !st2.vars.n && sew && two.n && opt & (DRV_HOME | DRV_PROBE | DRV_POS) ? " := (nAxis := 2)" : "");
    if (st2.vars.n) {
        adds(&g, "\n    // the second axis of the double module\n    {attribute 'TcLinkTo' := '"); k = 0;
        VARS(v, st2.vars) { if (k++) adds(&g, ";\n        "); P(g, "._%s := %s", v->name, v->link); }
        P(g, "'}\n    fb%s_2 : FB_%s%s;\n", id, id, opt & (DRV_HOME | DRV_PROBE | DRV_POS) ? " := (nAxis := 2)" : "");
    }
    adds(&g, "END_VAR\n"); fmt(n, "GVL_%s", id); unit(&G, "GVL", n, g.s, NULL);
    return G;
}
#undef P
#undef VARS
