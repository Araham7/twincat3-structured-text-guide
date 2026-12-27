#!/bin/sh
# Run this after changing a chapter or docs/book/book.js, edit.js, check.js, machine.js, visu.js, pages.js, why.js, quiz.js, export.js, tcvisu.js, tree.js, the files in docs/book/model, cabinet.js, scan.js, plant.js, run.js or book.css. It gives the files a new version number
# in docs/index.html, so every phone and browser loads the new files at once.
cd "$(dirname "$0")/docs" || exit 1
sed -i "s#esi-wasm.js[?]v=[0-9a-f]*#esi-wasm.js?v=$(sha1sum esi-studio/esi-wasm.js | cut -c1-8)#" esi-studio/index.html
for t in book/icons/*.webp; do n=$(basename "$t"); sed -i "s#icons/$n?v=[0-9a-f]*#icons/$n?v=$(sha1sum "$t" | cut -c1-8)#" book/book.css; done
for f in book.js edit.js check.js machine.js visu.js pages.js why.js quiz.js export.js tree.js model/viewer.js model/Baumer/eal580.js model/SCHUNK/fts-070.js model/SCHUNK/cable-fts-c-m8-m12.js model/SCHUNK/ifb-ec.js model/Leadshine/el7-ec.js model/SEW/p5cg42-cm3c71s.js model/SEW/p5cg32-cm3c63s.js model/SEW/p5cg22-cm3c63s.js model/SEW/mda90a.js model/SEW/mdp90a-0100.js model/SEW/bw047-010-t.js model/SEW/nf0420-513.js model/SEW/nd0300-503.js model/SEW/movidrive-system.js model/SEW/motor-grid.js cabinet.js scan.js plant.js run.js cm.js book.css marked.js; do
  v=$(sha1sum "book/$f" | cut -c1-8)
  sed -i "s#book/$f\(?v=[0-9a-f]*\)\{0,1\}\"#book/$f?v=$v\"#" index.html
done
# the version of every chapter, so that a phone only loads the chapters that have changed
j=$(for f in english-docs/*.md hinglish-docs/*.md book/diagrams/index.json book/st.wasm book/tcvisu.js book/tcdata.json book/quiz/*.json; do printf '"%s":"%s",' "$f" "$(sha1sum "$f" | cut -c1-8)"; done)
sed -i "s#\(id=\"files\">\).*\(</script>\)#\1{${j%,}}\2#" index.html
grep -o 'book/[A-Za-z0-9./-]*?v=[0-9a-f]*' index.html
# one plain page for every chapter and sitemap.xml, for search engines
if command -v node >/dev/null; then (cd .. && node make-pages.js); else echo 'node is missing: docs/en, docs/hi and docs/sitemap.xml were not renewed'; fi
