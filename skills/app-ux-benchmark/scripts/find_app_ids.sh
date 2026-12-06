#!/bin/bash
# usage: find_app_ids.sh <country> "<app name>" ["<app name>" ...]
# Prints "slug id  # store title" lines for apps.txt, via Apple's public iTunes Search API.
country=$1; shift
for name in "$@"; do
  curl -sS -G https://itunes.apple.com/search --data-urlencode "term=$name" \
    -d entity=software -d limit=3 -d country="$country" |
  python3 -I -c '
import json,sys,re
name=sys.argv[1]; r=json.load(sys.stdin).get("results",[])
if not r: print(f"# not found: {name}"); sys.exit()
slug=re.sub(r"[^a-z0-9]+","-",name.lower()).strip("-")
for i,x in enumerate(r):
    tid,title,seller=x["trackId"],x["trackName"],x["sellerName"]
    print(("" if i==0 else "# alt: ")+f"{slug} {tid}  # {title} — {seller}")
' "$name"
done
