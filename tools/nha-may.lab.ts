import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { SafeStorage } from '../src/core/storage';
import { NhaMay, REACTORS } from '../src/games/day-chuyen/campaign';
import { DayChuyenSim } from '../src/games/day-chuyen/sim';
import { humanPlay, SKILLS } from '../tests/human';
import { make } from '../tests/play';

/**
 * Đặt giá cho nhà máy: đi theo thứ tự mua dự kiến, ở mỗi bước đo thu nhập một ca của tay chơi mới,
 * rồi đặt giá bằng thu nhập nhân số ca muốn người chơi bỏ ra. Đầu game mỗi ca mua được một món, cuối game vài ca một món.
 */
const WHEN: Record<string, [number, number]> = {
  giau: [0, 1], day: [0.03, 0.92], nap: [0.05, 0.9], vang: [0.15, 0.97], cham: [0.01, 0.75], ba: [0.08, 0.88], phan: [0.22, 0.8], doi: [0.12, 0.96],
  tam: [0.005, 0.65], lau: [0.04, 0.7], sac: [0.06, 0.8], moi: [0.07, 0.85], ca: [0.05, 0.86], mat: [0.1, 0.93], tu: [0.18, 0.84], dem: [0.27, 0.9],
};
const OPEN = [0, 0.05, 0.15, 0.28, 0.42, 0.56, 0.7, 0.85];
it('giá nhà máy', () => {
  const c = new NhaMay(make('day-chuyen', DayChuyenSim), new SafeStorage(null));
  const plan = c.upgrades.flatMap((u) => Array.from({ length: u.max }, (_, i) => { const [a, b] = WHEN[u.id]; return { id: u.id, lv: i, at: a + ((b - a) * i) / Math.max(1, u.max - 1) }; })).sort((p, q) => p.at - q.at);
  const income: number[] = []; const lens: number[] = []; const stage: number[] = [];
  plan.forEach((p, n) => {
    const k = OPEN.filter((o) => o <= n / plan.length).length - 1;
    let sum = 0;
    for (let i = 0; i < 3; i++) { c.sim.seed = n * 10 + i; c.play(c.stages[k]); humanPlay(c.sim, 'day-chuyen', SKILLS[0], 60, n + i + 1); sum += c.sim.energy; lens.push(c.sim.t); c.settle(); }
    income.push(sum / 3); stage.push(k);
    c.save.up[p.id] = p.lv + 1;
  });
  // Làm mượt để giá tăng đều
  const smooth = income.map((_, i) => { const w = income.slice(Math.max(0, i - 4), i + 5).map(Math.log); return Math.exp(w.reduce((a, b) => a + b, 0) / w.length); });
  const nice = (v: number): number => { const e = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.max(5, Math.round(v / e) * e); };
  const cost: Record<string, number[]> = {};
  let shifts = 0;
  plan.forEach((p, n) => {
    const f = n / plan.length;
    const a = 0.7 + 2.5 * f ** 0.8;
    shifts += a;
    const list = (cost[p.id] ??= []);
    list.push(Math.max(nice(smooth[n] * a), nice((list[list.length - 1] ?? 0) * 1.15)));
  });
  const goals = REACTORS.map((_, k) => { const n = k + 1 < OPEN.length ? Math.floor(OPEN[k + 1] * plan.length) - 1 : plan.length - 1; return nice(smooth[n] * (k + 1 < OPEN.length ? 1 : 1.1)); });
  console.log('KQ', plan.length, 'món,', Math.round(shifts), 'ca dự kiến', 'thu nhập', income.filter((_, i) => i % 8 === 0).map((v) => v.toExponential(1)).join(' '));
  console.log('KQ mốc', goals.join(' '));
  writeFileSync('src/games/day-chuyen/prices.ts', `// Sinh bởi tools/nha-may.lab.ts từ thu nhập đo được, đừng sửa tay.\nexport const COST: Record<string, readonly number[]> = {\n${Object.entries(cost).map(([k, v]) => `  ${k}: [${v.join(', ')}],`).join('\n')}\n};\nexport const GOALS: readonly number[] = [${goals.join(', ')}];\n`);
}, 300000);
