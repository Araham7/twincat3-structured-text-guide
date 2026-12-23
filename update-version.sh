#!/bin/sh
# Run this after changing docs/book/book.js, edit.js, check.js, machine.js, visu.js, pages.js, run.js or book.css. It gives the files a new version number
# in docs/index.html, so every phone and browser loads the new files at once.
cd "$(dirname "$0")/docs" || exit 1
for f in book.js edit.js check.js machine.js visu.js pages.js run.js cm.js book.css marked.js; do
  v=$(sha1sum "book/$f" | cut -c1-8)
  sed -i "s#book/$f\(?v=[0-9a-f]*\)\{0,1\}\"#book/$f?v=$v\"#" index.html
done
grep -o 'book/[a-z.]*?v=[0-9a-f]*' index.html
