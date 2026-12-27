/* check.c - validation of one device with the chosen PDOs. level: 2 = error, 1 = warning */
#include "esi.h"
#include <stdio.h>
#include <string.h>

static int overlap(const Sm *a, const Sm *b) {
    int64_t la = a->now ? a->now : a->size, lb = b->now ? b->now : b->size;
    if (a->start == NONE || b->start == NONE || la == NONE || lb == NONE || la <= 0 || lb <= 0) return 0;
    return a->start < b->start + lb && b->start < a->start + la;
}
void esi_check(const Device *d, const List *P, const char *on, const List *O, void (*say)(int, const char *)) {
    char m[512];
    Image img = esi_image(d, P, on);
    for (int i = 0; i < img.nsm; i++) {
        Sm *s = &img.sm[i];
        if (s->now && s->max != NONE && s->max > 0 && s->now > s->max) { snprintf(m, sizeof m, "SM%d: चुने हुए PDO %lld bytes के हैं, MaxSize %lld है", s->no, (long long)s->now, (long long)s->max); say(2, m); }
        if (s->now && s->min != NONE && s->now < s->min) { snprintf(m, sizeof m, "SM%d: %lld bytes, MinSize %lld से कम", s->no, (long long)s->now, (long long)s->min); say(1, m); }
        for (int k = i + 1; k < img.nsm; k++) if (s->on && img.sm[k].on && overlap(s, &img.sm[k])) { snprintf(m, sizeof m, "SM%d और SM%d के address एक दूसरे पर चढ़ रहे हैं", s->no, img.sm[k].no); say(1, m); }
    }
    for (int i = 0; i < P->n; i++) {
        const Pdo *p = P->v[i];
        unsigned long long x = p->index == NONE ? 0 : (unsigned long long)p->index;
        if (p->index == NONE) { snprintf(m, sizeof m, "PDO \"%.80s\" का Index नहीं है", p->name); say(2, m); }
        for (int k = 0; k < i; k++) { const Pdo *q = P->v[k]; if (on[i] && on[k] && p->index == q->index) { snprintf(m, sizeof m, "PDO %04llXh दो बार चुना हुआ है", x); say(2, m); } }
        if (!on[i]) continue;
        if (p->sm != NONE && p->sm >= 0 && p->sm < img.nsm && strcmp(img.sm[p->sm].kind, p->in ? "in" : "out")) { snprintf(m, sizeof m, "PDO %04llXh (%s) गलत दिशा वाले SM%lld पर है", x, p->in ? "input" : "output", (long long)p->sm); say(2, m); }
        for (int k = 0; k < p->ex.n; k++) for (int j = 0; j < P->n; j++) {
            const Pdo *q = P->v[j];
            if (j != i && on[j] && q->in == p->in && q->index == ((Ex *)p->ex.v[k])->i) { snprintf(m, sizeof m, "PDO %04llXh और %04llXh साथ में नहीं चुने जा सकते (Exclude)", x, (unsigned long long)q->index); say(2, m); }
        }
    }
    for (int i = 0; i < img.n; i++) {
        const Entry *e = img.rows[i].e;
        if (e->pad) continue;
        if (e->bits >= 16 && img.rows[i].at % 8) { snprintf(m, sizeof m, "%04llX:%02llX \"%.80s\" byte की सीमा से शुरू नहीं होता", (unsigned long long)e->index, (unsigned long long)e->sub, e->name); say(1, m); }
        if (!O->n) continue;
        const Obj *o = NULL;
        for (int k = 0; k < O->n && !o; k++) if (((Obj *)O->v[k])->index == e->index) o = O->v[k];
        if (!o) { snprintf(m, sizeof m, "%04llXh PDO में है पर CoE dictionary में नहीं", (unsigned long long)e->index); say(1, m); continue; }
        int64_t bits = o->subs.n ? NONE : o->bits;
        for (int k = 0; k < o->subs.n; k++) if (((Sub *)o->subs.v[k])->sub == e->sub) bits = ((Sub *)o->subs.v[k])->bits;
        if (bits != NONE && bits != e->bits) { snprintf(m, sizeof m, "%04llX:%02llX: PDO में %lld bit, CoE dictionary में %lld bit", (unsigned long long)e->index, (unsigned long long)e->sub, (long long)e->bits, (long long)bits); say(1, m); }
    }
}
