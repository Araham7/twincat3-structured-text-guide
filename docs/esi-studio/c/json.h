/* json.h - the parser structures as JSON; used by main.c and wasm.c */
/* ---- tiny JSON writer ---- */
static int comma;
static char *jb; static size_t jn, jcap;
static void put(const char *s, size_t n) {
    if (jn + n + 1 > jcap) {
        while (jn + n + 1 > jcap) jcap = jcap ? jcap * 2 : 1 << 16;
        jb = realloc(jb, jcap); if (!jb) exit(2);
    }
    memcpy(jb + jn, s, n); jn += n; jb[jn] = 0;
}
static void ch(int c) { char x = (char)c; put(&x, 1); }
static void sep(void) { if (comma) ch(','); comma = 1; }
static void str(const char *s) {
    ch('"');
    for (; s && *s; s++) {
        unsigned char c = (unsigned char)*s;
        if (c == '"' || c == '\\') { ch('\\'); ch(c); } else if (c < 32) { char u[8]; snprintf(u, sizeof u, "\\u%04x", c); put(u, 6); } else ch(c);
    }
    ch('"');
}
static void key(const char *k) { sep(); if (k) { str(k); ch(':'); } comma = 0; }
static void S(const char *k, const char *v) { key(k); str(v); comma = 1; }
static void I(const char *k, int64_t v) { key(k); if (v == NONE) put("null", 4); else { char u[24]; put(u, (size_t)snprintf(u, sizeof u, "%lld", (long long)v)); } comma = 1; }
static void open_(const char *k, char c) { key(k); ch(c); }
static void close_(char c) { ch(c); comma = 1; }
#define LOOP(T, x, L) for (int i_##x = 0; i_##x < (L).n; i_##x++) for (T *x = (L).v[i_##x]; x; x = NULL)

static void ints(const char *k, List L) { open_(k, '['); LOOP(int64_t, v, L) I(NULL, *v); close_(']'); }
static void strs(const char *k, List L) { open_(k, '['); LOOP(char, s, L) S(NULL, s); close_(']'); }
static void enums(List L) { open_("enum", '['); LOOP(Enum, e, L) { open_(NULL, '['); I(NULL, e->v); S(NULL, e->text); close_(']'); } close_(']'); }
static void inits(const char *k, List L) {
    open_(k, '['); LOOP(Init, o, L) { open_(NULL, '{'); S("how", o->how); S("when", o->when); I("index", o->index); I("sub", o->sub); S("idn", o->idn); S("data", o->data); S("note", o->note); S("src", o->src); close_('}'); } close_(']');
}
static void pdos(const char *k, List L) {
    open_(k, '[');
    LOOP(Pdo, p, L) {
        open_(NULL, '{'); S("dir", p->in ? "in" : "out"); I("index", p->index); I("slotIdx", p->slotIdx); S("name", p->name); I("sm", p->sm);
        I("fixed", p->fixed); I("must", p->must); I("byMod", p->byMod); I("over", p->over); I("def", p->def); S("who", p->who ? p->who : "");
        open_("ex", '['); LOOP(Ex, e, p->ex) I(NULL, e->i); close_(']');
        open_("entries", '['); LOOP(Entry, e, p->entries) { open_(NULL, '{'); I("index", e->index); I("slotIdx", e->slotIdx); I("sub", e->sub); I("bits", e->bits); S("name", e->name); S("type", e->type); S("note", e->note); I("pad", e->pad); close_('}'); } close_(']');
        close_('}');
    }
    close_(']');
}
static void objs(const char *k, List L) {
    open_(k, '[');
    LOOP(Obj, o, L) {
        open_(NULL, '{'); I("index", o->index); S("name", o->name); S("type", o->type); I("bits", o->bits); S("acc", o->acc); S("map", o->map);
        S("def", o->def); S("data", o->data); S("min", o->min); S("max", o->max); S("value", esi_value(o->def, o->data, o->type)); S("who", o->who); enums(o->en);
        open_("subs", '['); LOOP(Sub, s, o->subs) { open_(NULL, '{'); I("sub", s->sub); S("name", s->name); S("type", s->type); I("bits", s->bits); S("acc", s->acc); S("map", s->map); S("def", s->def); S("data", s->data); S("min", s->min); S("max", s->max); S("value", esi_value(s->def, s->data, s->type)); enums(s->en); close_('}'); } close_(']');
        close_('}');
    }
    close_(']');
}
static void result(const char *k, Device *d, Module **mods, int n) {
    List P; esi_pdos(d, mods, n, &P);
    char *on = malloc((size_t)P.n + 1); esi_start(&P, on);
    Image img = esi_image(d, &P, on); St st = esi_st(d, &img, NULL, NULL, 0);
    open_(k, '{'); I("in", img.in); I("out", img.out);
    open_("rows", '['); for (int i = 0; i < img.n; i++) I(NULL, img.rows[i].at); close_(']');
    open_("smNow", '['); for (int i = 0; i < img.nsm; i++) I(NULL, img.sm[i].now); close_(']');
    S("code", st.code); strs("notes", st.notes); I("count", st.count);
    char *t = malloc((size_t)P.n + 1);
    open_("toggles", '[');
    for (int k2 = 0; k2 < P.n; k2++) { memcpy(t, on, (size_t)P.n); esi_toggle(&P, t, k2); open_(NULL, '['); for (int i = 0; i < P.n; i++) if (t[i]) I(NULL, i); close_(']'); }
    close_(']');
    open_("sets", '[');
    LOOP(Set, s, d->sets) { esi_use_set(&P, s, t); open_(NULL, '['); for (int i = 0; i < P.n; i++) if (t[i]) I(NULL, i); close_(']'); }
    close_(']'); close_('}'); free(on); free(t);
}
static void item(Item *d) {
    S("type", d->type); I("pc", d->pc); I("rev", d->rev); S("name", d->name); S("group", d->group); S("phys", d->phys);
    I("hidden", d->hidden); I("old", d->old); I("np", d->np); I("slots", d->slots);
}
static __attribute__((unused)) void module_json(Module *m) {
    open_(NULL, '{'); I("pos", m->pos); S("who", m->who); pdos("pdos", m->pdos); inits("init", m->init); objs("dict", m->dict); close_('}');
}
static void device_json(Device *d) {
    open_(NULL, '{'); item(d->item); S("url", d->url); S("note", d->note); S("serial", d->serial); I("ebus", d->ebus); S("groupName", d->groupName); ints("profile", d->profile);
    open_("sm", '['); LOOP(Sm, m, d->sm) { open_(NULL, '{'); I("no", m->no); S("kind", m->kind); I("start", m->start); I("min", m->min); I("max", m->max); I("size", m->size); I("ctrl", m->ctrl); I("on", m->on); I("virt", m->virt); close_('}'); } close_(']');
    strs("fmmu", d->fmmu); pdos("pdos", d->pdos); open_("mailbox", '['); LOOP(Mail, q, d->mailbox) { open_(NULL, '{'); S("n", q->n); open_("a", '{'); for (int i = 0; i + 1 < q->a.n; i += 2) S(q->a.v[i], q->a.v[i + 1]); close_('}'); close_('}'); } close_(']'); inits("init", d->init);
    open_("dc", '['); LOOP(Dc, q, d->dc) { open_(NULL, '{'); S("name", q->name); S("desc", q->desc); I("assign", q->assign); I("t0", q->t0); I("f0", q->f0); I("s0", q->s0); I("t1", q->t1); I("f1", q->f1); I("s1", q->s1);
        open_("sm", '['); LOOP(SmPdo, m, q->sm) { open_(NULL, '{'); I("no", m->no); ints("pdo", m->pdo); close_('}'); } close_(']'); close_('}'); } close_(']');
    open_("sets", '['); LOOP(Set, s, d->sets) { open_(NULL, '{'); S("name", s->name); I("def", s->def); open_("sm", '['); LOOP(SmPdo, m, s->sm) { open_(NULL, '{'); I("no", m->no); ints("pdo", m->pdo); close_('}'); } close_(']'); close_('}'); } close_(']');
    if (d->has_eeprom) { open_("eeprom", '{'); I("size", d->ee_size); S("config", d->ee_config); S("boot", d->ee_boot); close_('}'); }
    List O; esi_objects(d, NULL, 0, &O); objs("objects", O); strs("warn", d->warn);
    if (d->has_slots) {
        open_("slotInfo", '{'); I("inc", d->inc); I("iinc", d->iinc); I("max", d->max); open_("L", '[');
        LOOP(Slot, s, d->slots) { open_(NULL, '{'); S("name", s->name); I("min", s->min); I("max", s->max); I("first", s->first); I("inc", s->inc); I("iinc", s->iinc); I("def", s->def); I("need", s->need); strs("classes", s->classes); close_('}'); }
        close_(']'); close_('}');
    }
    close_('}');
}
/* everything, for the command line and the tests */
static __attribute__((unused)) void device(Item *it, File **files, int nf) {
    Device *d = esi_device(it, files, nf);
    device_json(d); jn--; comma = 1;
    result("default", d, NULL, 0);
    open_("fitted", '[');
    if (d->has_slots) LOOP(Slot, s, d->slots) LOOP(Item, md, s->mods) {
        Module *m = esi_module_in(d, s, 0, md);
        open_(NULL, '{'); I("pos", m->pos); S("who", m->who); pdos("pdos", m->pdos); inits("init", m->init); objs("dict", m->dict); result("result", d, &m, 1); close_('}');
    }
    close_(']'); close_('}');
}
static void file_head(const File *f) {
    S("name", f->name); S("kind", f->kind); I("vid", f->vid); S("vendor", f->vname);
    open_("warn", '['); LOOP(Warn, w, f->warn) { open_(NULL, '['); I(NULL, w->line); S(NULL, w->msg); close_(']'); } close_(']');
    open_("groups", '['); LOOP(Group, g, f->groups) { open_(NULL, '['); S(NULL, g->type); S(NULL, g->name); close_(']'); } close_(']');
    strs("refs", f->refs);
    open_("modules", '['); LOOP(Item, m, f->modules) { open_(NULL, '{'); S("type", m->type); I("ident", m->ident); S("cls", m->cls); S("name", m->name); close_('}'); } close_(']');
}
