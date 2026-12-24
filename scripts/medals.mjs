// Đặt mốc huy chương từ điểm đo được (dòng @@ trong test-results/lab-*.txt). Chạy qua sh scripts/lab-all.sh
import { readdir, readFile, writeFile } from 'node:fs/promises';
const dir = 'test-results';
const all = {};
for (const f of await readdir(dir)) if (/^lab-\d+\.txt$/.test(f)) Object.assign(all, JSON.parse(/@@(\{.*\})/.exec(await readFile(`${dir}/${f}`, 'utf8'))?.[1] ?? '{}'));
/** Làm tròn còn hai chữ số có nghĩa cho dễ nhớ. */
const nice = (v) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 1); return Math.max(1, Math.round(v / p) * p); };
/** Người thật chơi kém tay giả. Riêng các game cần phản xạ hoặc nhẩm nhanh thì kém hẳn. */
const EASE = { 'bi-dien': 0.2, 'dien-bao': 0.45, 'nam-giay': 0.5, 'dong-dat': 0.5, 'tha-keo': 0.4, 'trung-hoa': 0.5, 'co-la-dinh': 0.5, 'san-sam': 0.5 };
const lines = Object.entries(all).sort(([a], [b]) => (a < b ? -1 : 1)).map(([slug, raw]) => {
  const [slow, fast, bot] = raw.map((v) => v * (EASE[slug] ?? 0.7));
  // Tay giả không kéo thả được ở vài game, khi đó lấy một phần điểm của bot
  const base = slow || bot * 0.4;
  const bronze = nice(base * 0.3);
  const silver = Math.max(bronze + 1, nice(base * 0.8));
  const gold = Math.max(nice(silver * 1.7), nice(Math.min(fast || bot * 0.8, base * 4) * 1.1));
  return `  '${slug}': [${bronze}, ${silver}, ${gold}],`;
});
await writeFile('src/games/medals.ts', `/** Mốc điểm đồng, bạc, vàng. Tệp này do scripts/medals.mjs đo rồi ghi ra, đừng sửa tay. */\nexport const MEDALS: Record<string, readonly [number, number, number]> = {\n${lines.join('\n')}\n};\n`);
console.log(`${lines.length} game có mốc huy chương`);
