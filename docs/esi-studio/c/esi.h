/* esi.h - EtherCAT ESI (ETG.2000) parser in plain C99. No library.
 * C version of esi.js. Copyright (c) 2026 Araham Abeddin. MIT License.
 * All memory comes from one arena: esi_free() releases everything. Not thread safe. */
#ifndef ESI_H
#define ESI_H
#include <stddef.h>
#include <stdint.h>

#define NONE INT64_MIN                       /* "the file does not say" (null in esi.js) */

typedef struct { void **v; int n, cap; } List;
typedef struct Node Node;
typedef struct { char *name; int64_t line; char *msg; } Warn;
typedef struct { char *type, *name; } Group;

typedef struct File File;
typedef struct {                              /* a device or a module of one file */
    File *file; size_t from, to;              /* its XML slice, built only when needed */
    char *type, *name, *group, *phys, *cls;
    int64_t pc, rev, ident;
    int hidden, old, np, slots;
} Item;
struct File {
    char *name, *text; size_t size, len; char *kind;
    int64_t vid; char *vname;
    List groups, devices, modules, refs, warn;  /* Group, Item, Item, char, Warn */
    Node *dict;                                 /* only for an EtherCATDict file */
};

typedef struct { int64_t index, sub, bits; int slotIdx, pad, added; char *name, *type, *note; } Entry;
typedef struct { int64_t i; int s; } Ex;
typedef struct {
    int in, slotIdx, fixed, must, byMod, def;
    int64_t index, sm, over;
    char *name, *who;
    List ex, entries;                          /* Ex, Entry */
} Pdo;
typedef struct { int no, on, virt; const char *kind; int64_t start, min, max, size, ctrl, now; } Sm;
typedef struct { char *how, *when, *idn, *data, *note; const char *src; int64_t index, sub; } Init;
typedef struct { int64_t v; char *text; } Enum;
typedef struct {
    int64_t sub, bits; char *name, *type, *acc, *map, *def, *data, *min, *max; List en;
} Sub;
typedef struct {
    int64_t index, bits; char *name, *type, *acc, *map, *def, *data, *min, *max; const char *who;
    List en, subs;                             /* Enum, Sub */
} Obj;
typedef struct { int64_t no; List pdo; } SmPdo;       /* pdo: int64_t* */
typedef struct { char *name, *desc; int64_t assign, t0, f0, s0, t1, f1, s1; List sm; } Dc;
typedef struct { char *name; int def; List sm; } Set;
typedef struct {
    char *name; int64_t min, max, inc, iinc, def; int first, need;
    List classes, mods;                        /* char, Item */
} Slot;
typedef struct { char *n; List a; } Mail;              /* a: name, value, name, value ... */
typedef struct {
    Item *item; char *url, *note, *serial, *groupName; int64_t ebus;
    List profile, sm, fmmu, pdos, mailbox, init, dc, sets, dict, slots, warn;
    int has_eeprom; int64_t ee_size; char *ee_config, *ee_boot;
    int has_slots; int64_t inc, iinc, max;
} Device;
typedef struct { int64_t pos; char *who; Item *mod; List init, dict, pdos; } Module;
typedef struct { Pdo *p; Entry *e; int64_t at; } Row;
typedef struct { Row *rows; int n; int64_t in, out; Sm *sm; int nsm; } Image;
typedef struct { char *name, *type, *link, *note, *ch; int in; Entry *e; } Var;   /* one PLC variable; ch: channel number or NULL */
typedef struct { char *code; List notes; int count; List vars; } St;                /* vars: Var */
typedef struct { char *name, *decl, *impl; const char *kind; } Unit;              /* kind: DUT, POU or GVL */

File   *esi_open(const char *name, const unsigned char *bytes, size_t len);
typedef struct { char *name; unsigned char *data; size_t len; char *error; } ZipEntry;
int     esi_unzip(const unsigned char *b, size_t len, List *out);   /* 0, or -1: not a zip */
Device *esi_device(Item *dev, File **files, int nfiles);
Module *esi_module_in(Device *d, const Slot *slot, int nth, Item *mod);
void    esi_pdos(const Device *d, Module **mods, int nmods, List *out);
void    esi_objects(const Device *d, Module **mods, int nmods, List *out);
/* "on" is one char (0/1) for each PDO of the list P */
void    esi_start(const List *P, char *on);
void    esi_toggle(const List *P, char *on, int k);
void    esi_use_set(const List *P, const Set *set, char *on);
Image   esi_image(const Device *d, const List *P, const char *on);
St      esi_st(const Device *d, const Image *img, const char *box, const char *net, int bare);
/* STRUCTs, a function block and its linked instance: a list of Unit */
List    esi_gen(const Device *d, const Image *img, const char *box, const char *net, int opt);   /* opt 1: also the block for the parameters (CoE); drives: + 2 position, 4 speed, 8 jog */
int     esi_full(Device *d, int full);   /* EL7 drives: add the entries that all functions need to the PDOs (1) or take them out (0); gives how many changed */
int     esi_full_mod(const Device *d, Module *m);   /* the same for the module "(pp + pv)" of a SEW drive, first or second axis; only adds */
const char *esi_know(const Device *d, const St *st);   /* kind of a device whose functions are known: "fts", "enc", "drv" "sew", or Beckhoff terminals: "coup", "dio", "ai", "inc" ("drv0", "sew0": a known drive without the entries of esi_full), else "" */
char   *esi_value(const char *def, const char *data, const char *type);
void    esi_free(void);
void    esi_check(const Device *d, const List *P, const char *on, const List *objects,
                  void (*say)(int level, const char *message));
/* for long-running programs: build into a separate arena (NULL = a new one) and free it alone */
void   *esi_arena_swap(void *arena);
void    esi_arena_free(void *arena);
#endif
