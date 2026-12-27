#!/bin/sh
# Builds the version with the IAD machine model (iad.h) for docs/iad-complete/run.html. Needs Zig: pip install ziglang
cd "$(dirname "$0")" || exit 1
python3 -m ziglang cc -DIAD -target wasm32-wasi -mexec-model=reactor -O2 -s -Wl,-z,stack-size=1048576 -Wl,--export=__stack_pointer st.c -o ../docs/iad-complete/iad.wasm -lm && ls -l ../docs/iad-complete/iad.wasm
