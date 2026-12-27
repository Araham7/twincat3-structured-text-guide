/* wasm.c - the functions the browser calls. All parsing is in esi.c. */
#include "esi.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "json.h"
#define EXPORT(n) __attribute__((export_name(#n))) n

/* a file, a device or a module lives in its own arena until the page drops it */
typedef struct { void *arena; File *file; Device *dev; Module *mod; } Handle;
static void begin(void) { esi_arena_swap(NULL); jn = 0; comma = 0; }
static Handle *keep(void) { Handle *h = calloc(1, sizeof *h); if (!h) exit(2); h->arena = esi_arena_swap(NULL); return h; }
static void drop(void) { esi_arena_free(esi_arena_swap(NULL)); }

void *EXPORT(w_alloc)(size_t n) { void *p = malloc(n ? n : 1); if (!p) exit(2); return p; }
void EXPORT(w_free)(void *p) { free(p); }
void EXPORT(w_close)(Handle *h) { esi_arena_free(h->arena); free(h); }
const char *EXPORT(w_text)(void) { return jb; }

int EXPORT(w_unzip)(const unsigned char *b, size_t n) {
    begin(); List z = {0};
    if (esi_unzip(b, n, &z)) { drop(); return 0; }
    open_(NULL, '[');
    LOOP(ZipEntry, e, z) { open_(NULL, '{'); S("name", e->name); if (e->error) S("error", e->error); else { I("ptr", (int64_t)(uintptr_t)e->data); I("len", (int64_t)e->len); } close_('}'); }
    close_(']'); return 1;                  /* the data stays until w_unzip_done */
}
void EXPORT(w_unzip_done)(void) { drop(); }

Handle *EXPORT(w_open)(const char *name, const unsigned char *b, size_t n) {
    begin(); File *f = esi_open(name, b, n); Handle *h = keep(); h->file = f; return h;
}
void EXPORT(w_file)(Handle *h) {
    begin(); File *f = h->file; open_(NULL, '{'); file_head(f);
    open_("devices", '['); LOOP(Item, d, f->devices) { open_(NULL, '{'); item(d); close_('}'); } close_(']'); close_('}');
    drop();
}
Handle *EXPORT(w_device)(Handle *fh, int k, Handle **hs, int n) {
    begin(); File **files = malloc((size_t)(n + 1) * sizeof *files); if (!files) exit(2);
    for (int i = 0; i < n; i++) files[i] = hs[i]->file;
    Device *d = esi_device(fh->file->devices.v[k], files, n); free(files);
    Handle *h = keep(); h->dev = d; return h;
}
void EXPORT(w_device_json)(Handle *h) { begin(); device_json(h->dev); drop(); }
/* EL7 drives: the entries that all functions need are added to the PDOs or taken out */
int EXPORT(w_full)(Handle *h, int on) { void *old = esi_arena_swap(h->arena); int n = esi_full(h->dev, on); h->arena = esi_arena_swap(old); return n; }
/* the same for the process data that a module of a SEW drive brings */
int EXPORT(w_full_mod)(Handle *dh, Handle *h) { void *old = esi_arena_swap(h->arena); int n = esi_full_mod(dh->dev, h->mod); h->arena = esi_arena_swap(old); return n; }
/* which module can go in which slot: index into the modules of the device */
Handle *EXPORT(w_module)(Handle *dh, int slot, int nth, int k) {
    begin(); Slot *s = dh->dev->slots.v[slot];
    Module *m = esi_module_in(dh->dev, s, nth, s->mods.v[k]); Handle *h = keep(); h->mod = m; return h;
}
void EXPORT(w_module_json)(Handle *h) { begin(); module_json(h->mod); drop(); }
/* for each slot, the modules that fit: [file number, module number] */
void EXPORT(w_fits)(Handle *dh, Handle **hs, int n) {
    begin(); Device *d = dh->dev; open_(NULL, '[');
    LOOP(Slot, s, d->slots) {
        open_(NULL, '[');
        LOOP(Item, m, s->mods) {
            for (int i = -1; i < n; i++) {
                File *f = i < 0 ? d->item->file : hs[i]->file; if (f != m->file) continue;
                for (int k = 0; k < f->modules.n; k++) if (f->modules.v[k] == m) { open_(NULL, '['); I(NULL, i); I(NULL, k); close_(']'); }
                break;
            }
        }
        close_(']');
    }
    close_(']'); drop();
}
/* a list of PDOs is pairs (handle of the device or module, number of the PDO) */
static List list(const int *pairs, int n) {
    List P = {0}; P.n = P.cap = n;
    P.v = malloc((size_t)(n + 1) * sizeof *P.v); if (!P.v) exit(2);
    for (int i = 0; i < n; i++) { Handle *h = (Handle *)(uintptr_t)pairs[2 * i]; List *L = h->dev ? &h->dev->pdos : &h->mod->pdos; P.v[i] = L->v[pairs[2 * i + 1]]; }
    return P;
}
void EXPORT(w_image)(Handle *d, const int *pairs, int n, const char *on) {
    begin(); List P = list(pairs, n); Image img = esi_image(d->dev, &P, on);
    open_(NULL, '{'); I("in", img.in); I("out", img.out);
    open_("rows", '['); for (int i = 0; i < img.n; i++) { open_(NULL, '['); int k = 0, e = 0; while (P.v[k] != img.rows[i].p) k++; while (img.rows[i].p->entries.v[e] != img.rows[i].e) e++; I(NULL, k); I(NULL, e); I(NULL, img.rows[i].at); close_(']'); } close_(']');
    open_("smNow", '['); for (int i = 0; i < img.nsm; i++) I(NULL, img.sm[i].now); close_(']'); close_('}');
    free(P.v); drop();
}
void EXPORT(w_st)(Handle *d, const int *pairs, int n, const char *on, const char *box, const char *net, int bare) {
    begin(); List P = list(pairs, n); Image img = esi_image(d->dev, &P, on);
    St st = esi_st(d->dev, &img, *box ? box : NULL, *net ? net : NULL, bare);
    open_(NULL, '{'); S("code", st.code); strs("notes", st.notes); I("count", st.count); S("know", esi_know(d->dev, &st)); close_('}');
    free(P.v); drop();
}
void EXPORT(w_gen)(Handle *d, const int *pairs, int n, const char *on, const char *box, const char *net, int opt) {
    begin(); List P = list(pairs, n); Image img = esi_image(d->dev, &P, on);
    List G = esi_gen(d->dev, &img, *box ? box : NULL, *net ? net : NULL, opt);
    open_(NULL, '['); LOOP(Unit, u, G) { open_(NULL, '{'); S("name", u->name); S("kind", u->kind); S("decl", u->decl); S("impl", u->impl ? u->impl : ""); close_('}'); } close_(']');
    free(P.v); drop();
}
static void say(int level, const char *msg) { open_(NULL, '['); I(NULL, level); S(NULL, msg); close_(']'); }
void EXPORT(w_check)(Handle *d, const int *pairs, int n, const char *on) {
    begin(); List P = list(pairs, n), O = {0}; Module *mods[256]; int nm = 0;
    for (int i = 0; i < n && nm < 256; i++) { Handle *h = (Handle *)(uintptr_t)pairs[2 * i]; int seen = !h->mod; for (int k = 0; k < nm; k++) if (mods[k] == h->mod) seen = 1; if (!seen) mods[nm++] = h->mod; }
    esi_objects(d->dev, mods, nm, &O);
    open_(NULL, '['); esi_check(d->dev, &P, on, &O, say); close_(']'); free(P.v); drop();
}
void EXPORT(w_toggle)(const int *pairs, int n, char *on, int k) { begin(); List P = list(pairs, n); esi_toggle(&P, on, k); free(P.v); drop(); }
void EXPORT(w_use_set)(Handle *d, const int *pairs, int n, int set, char *on) { begin(); List P = list(pairs, n); esi_use_set(&P, d->dev->sets.v[set], on); free(P.v); drop(); }
