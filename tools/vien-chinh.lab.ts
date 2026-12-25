import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { SafeStorage } from '../src/core/storage';
import { VienChinh } from '../src/games/bay-nhieu/campaign';
import { BayNhieuSim } from '../src/games/bay-nhieu/sim';
import { make } from '../tests/play';

/** Giá trong xưởng Bầy Nhiễu: xếp mọi món theo thứ tự mua dự kiến rồi đặt giá theo thu nhập một chuyến ở lúc đó. */
const WHEN: Record<string, [number, number]> = {
  cong: [0, 1], doi: [0.12, 0.75], them: [0.35, 0.8], ghep: [0.27, 0.27], dau: [0.08, 0.7], mau: [0.01, 0.95], giap: [0.06, 0.92], hoi: [0.1, 0.85], song: [0.3, 0.78],
  chay: [0.03, 0.72], hut: [0.02, 0.6], hoc: [0.05, 0.9], xu: [0.04, 0.8], 'c-cuon': [0.13, 0.13], led: [0.2, 0.2], 'c-nhiet': [0.4, 0.4], 'c-sang': [0.55, 0.55],
};
it('giá xưởng', () => {
  const c = new VienChinh(make('bay-nhieu', BayNhieuSim), new SafeStorage(null));
  const plan = c.upgrades.flatMap((u) => Array.from({ length: u.max }, (_, i) => { const [a, b] = WHEN[u.id]; return { id: u.id, at: a + ((b - a) * i) / Math.max(1, u.max - 1) }; })).sort((p, q) => p.at - q.at);
  const cost: Record<string, number[]> = {};
  plan.forEach((p, n) => {
    const f = n / plan.length;
    const v = 520 * 64 ** f * (0.4 + 0.75 * f);
    const e = 10 ** Math.max(1, Math.floor(Math.log10(v)) - 1);
    const list = (cost[p.id] ??= []);
    list.push(Math.max(Math.round(v / e) * e, Math.ceil(((list[list.length - 1] ?? 0) * 1.1) / 10) * 10));
  });
  writeFileSync('src/games/bay-nhieu/prices.ts', `// Sinh bởi tools/vien-chinh.lab.ts, đừng sửa tay.\nexport const PRICE: Record<string, readonly number[]> = {\n${Object.entries(cost).map(([k, v]) => `  '${k}': [${v.join(', ')}],`).join('\n')}\n};\n`);
  console.log('KQ', plan.length, 'món');
});
