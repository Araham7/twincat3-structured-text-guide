#!/bin/sh
# Builds ../esi-wasm.js. Needs zig (pip install ziglang) or set CC to clang with a WASI sysroot.
set -e
cd "$(dirname "$0")"
CC=${CC:-"python3 -m ziglang cc"}
$CC --target=wasm32-wasi -mexec-model=reactor -std=c99 -Os -s -Wall -Wextra -Wl,-z,stack-size=1048576 -o esi.wasm esi.c check.c wasm.c
{ printf "const WASM = '"; base64 esi.wasm | tr -d '\n'; printf "';\n"; cat glue.js; } > ../esi-wasm.js
# one file for phones: a page opened from a phone's file manager cannot load a second file
python3 - <<'PY'
import re
page, lib = open('../index.html', encoding='utf-8').read(), open('../esi-wasm.js', encoding='utf-8').read()
open('../esi-viewer-mobile.html', 'w', encoding='utf-8').write(re.sub(r'<script src="esi-wasm.js[^"]*"></script>', lambda m: '<script>\n' + lib + '</script>', page))
PY
