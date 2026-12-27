/* esi command line:  esi file.xml|file.zip ...          list devices
 *                    esi --st N files...                Structured Text of device N
 *                    esi --gen N files...               STRUCTs and function block of device N
 *                    esi --json files...                everything, as JSON */
#include "esi.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "json.h"

static unsigned char *slurp(const char *p, size_t *n) {
    FILE *f = fopen(p, "rb"); if (!f) return NULL;
    fseek(f, 0, SEEK_END); long len = ftell(f); rewind(f);
    unsigned char *b = len >= 0 ? malloc((size_t)len + 1) : NULL;
    if (b && fread(b, 1, (size_t)len, f) != (size_t)len) { free(b); b = NULL; }
    fclose(f); if (b) *n = (size_t)len;
    return b;
}
int main(int argc, char **argv) {
    int json = 0, want = -1, gen = 0, a = 1;
    if (a < argc && !strcmp(argv[a], "--json")) { json = 1; a++; }
    else if (a + 1 < argc && !strcmp(argv[a], "--gen")) { gen = 1; want = atoi(argv[a + 1]); a += 2; }
    else if (a + 1 < argc && !strcmp(argv[a], "--st")) { want = atoi(argv[a + 1]); a += 2; }
    if (a >= argc) { fputs("use: esi [--json | --st N | --gen N] file.xml|file.zip ...\n", stderr); return 1; }
    static File *files[4096]; int nf = 0;
    for (; a < argc; a++) {
        size_t n = 0; unsigned char *b = slurp(argv[a], &n);
        if (!b) { fprintf(stderr, "cannot read %s\n", argv[a]); return 1; }
        const char *nm = strrchr(argv[a], '/'); nm = nm ? nm + 1 : argv[a];
        size_t l = strlen(nm);
        if (l > 4 && (!strcmp(nm + l - 4, ".zip") || !strcmp(nm + l - 4, ".ZIP"))) {
            List z = {0};
            if (esi_unzip(b, n, &z)) { fprintf(stderr, "%s: not a zip file\n", nm); return 1; }
            LOOP(ZipEntry, e, z) { if (e->error) fprintf(stderr, "%s: %s\n", e->name, e->error); else if (nf < 4096) files[nf++] = esi_open(e->name, e->data, e->len); }
        } else if (nf < 4096) files[nf++] = esi_open(nm, b, n);
        free(b);
    }
    if (json) {
        open_(NULL, '[');
        for (int i = 0; i < nf; i++) {
            File *f = files[i]; open_(NULL, '{'); file_head(f);
            open_("devices", '['); LOOP(Item, d, f->devices) device(d, files, nf); close_(']'); close_('}');
        }
        close_(']'); puts(jb);
    } else {
        int k = 0;
        for (int i = 0; i < nf; i++) {
            File *f = files[i];
            if (want < 0) { printf("%s: %s, %d device(s), %d module(s)\n", f->name, *f->kind ? f->kind : "?", f->devices.n, f->modules.n); LOOP(Warn, w, f->warn) printf("  warning, line %lld: %s\n", (long long)w->line, w->msg); }
            LOOP(Item, it, f->devices) {
                if (want == k) {
                    Device *d = esi_device(it, files, nf); List P; Module *mod[2]; int nm = 0; if (gen) esi_full(d, 1);
                    if (gen && d->slots.n) LOOP(Slot, s, d->slots) { int had = nm; LOOP(Item, m, s->mods) if (nm == had && nm < 2) { Module *q = esi_module_in(d, s, 0, m); if (esi_full_mod(d, q)) mod[nm++] = q; } }
                    esi_pdos(d, mod, nm, &P);
                    char *on = malloc((size_t)P.n + 1); esi_start(&P, on); Image img = esi_image(d, &P, on);
                    if (gen) { List G = esi_gen(d, &img, NULL, NULL, 2047); LOOP(Unit, u, G) printf("// ===== %s =====\n%s%s\n", u->name, u->decl, u->impl ? u->impl : ""); }
                    else fputs(esi_st(d, &img, NULL, NULL, 0).code, stdout);
                    free(on);
                } else if (want < 0) printf("  [%d] %s (product 0x%llX) %s\n", k, it->type, (unsigned long long)(it->pc == NONE ? 0 : it->pc), it->name);
                k++;
            }
        }
    }
    esi_free(); return 0;
}
