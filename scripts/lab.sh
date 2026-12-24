#!/bin/sh
# Đo cân bằng nhiều game song song: sh scripts/lab.sh slug1 slug2 ...
d=$(mktemp -d)
for g in "$@"; do VITE_LAB=$g npx vitest run --config vitest.lab.ts 2>&1 | grep -E "^==|^bot|^mới|^quen|^bỏ|rror" > "$d/$g" & done
wait; cat "$d"/*; rm -r "$d"
