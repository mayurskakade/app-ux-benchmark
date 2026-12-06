#!/bin/bash
# usage: sheets.sh <workdir>
# Contact sheets you can read as images (one Read per sheet instead of hundreds):
#   sheets/<group>.jpg       from groups.txt lines "group slug slug slug" (6 portrait shots per app per row)
#   sheets/dribbble-NN.jpg   two queries per sheet, 10 shots each
# Needs ImageMagick 7 (magick, montage).
set -e
W=$(cd "$1" && pwd); cd "$W"; mkdir -p sheets
portrait() { read -r w h < <(magick identify -format "%w %h\n" "$1"); (( h*10 > w*17 )); }
if [ -f groups.txt ]; then
  while read -r g apps; do [ -z "$g" ] && continue; args=()
    for a in $apps; do c=0
      for f in $(ls stores/$a-*.jpg 2>/dev/null | sort -t- -k2 -n); do
        portrait "$f" || continue   # iPad and landscape shots break the grid
        c=$((c+1)); (( c>6 )) && break; args+=(-label "$a" "$f")
      done
      while (( c<6 )); do args+=(-label "" null:); c=$((c+1)); done
    done
    montage "${args[@]}" -tile 6x -geometry 250x540+3+3 -pointsize 13 -background '#f4f4f4' "sheets/$g.jpg"
    echo "sheets/$g.jpg"
  done < groups.txt
fi
if [ -f queries.txt ]; then
  Q=(); while IFS= read -r l; do [ -n "$l" ] && Q+=("$l"); done < queries.txt; s=0
  for ((i=0;i<${#Q[@]};i+=2)); do s=$((s+1)); args=()
    for q in "${Q[i]}" "${Q[i+1]:-}"; do [ -z "$q" ] && continue
      slug=$(echo "$q" | tr 'A-Z' 'a-z' | sed -E 's/[^a-z0-9]+/-/g; s/^-|-$//g')
      for k in $(seq 1 10); do f=dribbble/img/$slug-$k.jpg; [ -s "$f" ] && args+=(-label "$q #$k" "$f"); done
    done
    [ ${#args[@]} -eq 0 ] && continue
    out=sheets/dribbble-$(printf %02d $s).jpg
    montage "${args[@]}" -tile 5x -geometry 380x285+4+4 -pointsize 13 -background '#f4f4f4' "$out"; echo "$out"
  done
fi
