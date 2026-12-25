import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { SafeStorage } from '../src/core/storage';
import { DieuDo } from '../src/games/giu-nhip/campaign';
import { GiuNhipSim } from '../src/games/giu-nhip/sim';
import { make } from '../tests/play';

/** Giá đầu tư: xếp theo lúc nên mua trong hai năm, giá tăng dần theo thu nhập một ca. */
const WHEN: Record<string, [number, number]> = {
  lohoi: [0, 0.6], than2: [0.09, 0.42], dap: [0.02, 0.85], tuabin: [0.14, 0.8], khi2: [0.12, 0.75], banhda: [0.05, 0.9], pin: [0.03, 0.95], dubao: [0.01, 0.7], baotri: [0.1, 0.82], kep: [0.2, 0.78],
  troi: [0.07, 0.9], gio: [0.16, 0.96], kho: [0.45, 1], thanre: [0.06, 0.5], chutrinh: [0.24, 0.92], ban: [0.04, 0.88],
};
it('giá đầu tư', () => {
  const c = new DieuDo(make('giu-nhip', GiuNhipSim), new SafeStorage(null));
  const plan = c.upgrades.flatMap((u) => Array.from({ length: u.max }, (_, i) => { const [a, b] = WHEN[u.id]; return { id: u.id, at: a + ((b - a) * i) / Math.max(1, u.max - 1) }; })).sort((p, q) => p.at - q.at);
  const cost: Record<string, number[]> = {};
  let sum = 0;
  plan.forEach((p, n) => {
    const v = 2300 * 12 ** (n / plan.length);
    const list = (cost[p.id] ??= []);
    list.push(Math.max(Math.round(v / 100) * 100, Math.ceil(((list[list.length - 1] ?? 0) * 1.08) / 100) * 100));
    sum += list[list.length - 1];
  });
  writeFileSync('src/games/giu-nhip/prices.ts', `// Sinh bởi tools/dieu-do.lab.ts, đừng sửa tay.\nexport const PRICE: Record<string, readonly number[]> = {\n${Object.entries(cost).map(([k, v]) => `  ${k}: [${v.join(', ')}],`).join('\n')}\n};\n`);
  console.log('KQ', plan.length, 'món, tổng', sum);
});
