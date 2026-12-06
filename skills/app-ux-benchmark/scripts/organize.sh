#!/bin/bash
# usage: organize.sh <workdir>
# Copies the raw images into a browsable inspiration/ tree for the user:
#   inspiration/app-store/<category>/<slug>-<n>.jpg  (portrait only; categories from apps-by-category.txt "slug category")
#   inspiration/dribbble/<query-slug>/...  and inspiration/contact-sheets/
set -e
W=$(cd "$1" && pwd); cd "$W"; I=inspiration; mkdir -p $I/app-store $I/dribbble $I/contact-sheets
if [ -f apps-by-category.txt ]; then
  while read -r app cat; do [ -z "$app" ] && continue; mkdir -p "$I/app-store/$cat"; n=0
    for f in $(ls stores/$app-*.jpg 2>/dev/null | sort -t- -k2 -n); do
      read -r w h < <(magick identify -format "%w %h\n" "$f"); (( h*10 > w*17 )) || continue
      n=$((n+1)); cp "$f" "$I/app-store/$cat/$app-$n.jpg"
    done
  done < apps-by-category.txt
fi
for f in dribbble/img/*.jpg; do [ -e "$f" ] || continue; b=$(basename "$f" .jpg); q=${b%-*}; mkdir -p "$I/dribbble/$q"; cp "$f" "$I/dribbble/$q/"; done
cp sheets/*.jpg $I/contact-sheets/ 2>/dev/null || true
echo "$W/$I"
