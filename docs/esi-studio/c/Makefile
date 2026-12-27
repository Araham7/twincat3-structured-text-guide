CC ?= cc
CFLAGS ?= -std=c99 -O2 -Wall -Wextra

esi: main.c esi.c esi.h json.h fts.h enc.h drv.h term.h
	$(CC) $(CFLAGS) -o $@ main.c esi.c

test: esi
	node compare.js ../esi.js ./esi "../ESI Files"/*.xml

clean:
	rm -f esi
