#!/bin/sh
# Đo cả bộ game bằng tay người giả rồi đặt lại mốc huy chương: sh scripts/lab-all.sh
mkdir -p test-results
for i in 0 1 2 3 4 5; do VITE_PART=$i VITE_OF=6 npx vitest run --config vitest.all.ts > test-results/lab-$i.txt 2>&1 & done
wait
grep -hE "sống|rror" test-results/lab-?.txt
node scripts/medals.mjs
