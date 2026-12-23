#!/bin/sh
# Builds the browser version used by the "Run" buttons in the book.
# Needs Zig: pip install ziglang
cd "$(dirname "$0")" || exit 1
python3 -m ziglang cc -target wasm32-wasi -mexec-model=reactor -O2 -s -Wl,-z,stack-size=1048576 -Wl,--export=__stack_pointer st.c -o ../docs/book/st.wasm -lm && ls -l ../docs/book/st.wasm
