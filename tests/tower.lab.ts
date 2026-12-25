import { it } from 'vitest';
import { SafeStorage } from '../src/core/storage';
import { LeoThap } from '../src/games/dau-bai-ohm/campaign';
import { TowerSim } from '../src/games/dau-bai-ohm/tower';
import { BOTS } from './bots.js';
import { make, run } from './play';

declare const process: { env: Record<string, string | undefined> };
/** Tỉ lệ lên đỉnh theo bậc và bộ bài: RANK=1 KIT=0 N=30 npx vitest run --config vitest.career.ts tests/tower.lab.ts */
it('leo tháp', () => {
  const rank = Number(process.env.RANK ?? 1); const n = Number(process.env.N ?? 24); const kit = Number(process.env.KIT ?? 0);
  const bot = BOTS['dau-bai-ohm'];
  let win = 0; let turns = 0; let secs = 0; let elites = 0; const died: Record<string, number> = {}; const at: number[] = []; const hp: number[][] = [[], [], []];
  for (let i = 0; i < n; i++) {
    const s = make('dau-bai-ohm', TowerSim);
    const c = new LeoThap(s, new SafeStorage(null));
    c.save.flags.xp = kit ? 200 : 0; c.save.runs = i * 3 + rank;
    for (let k = 1; k < rank; k++) c.save.stars[`b${k}`] = 1;
    c.play(c.stages[rank - 1]);
    if (s.choice) s.choose(kit);
    const mem = {}; let act = 0;
    run(s, (q, t) => { if (q.run && q.run.act > act) { hp[act].push(q.run.hp / q.run.maxHp); act = q.run.act; } return bot.think(q, t, mem); }, (q) => bot.choose(q), 4000);
    const r = s.run;
    if (s.won) { win += 1; hp[2].push((r?.hp ?? 0) / (r?.maxHp ?? 1)); } else { const k = s.phase === 'over' ? s.enemy.name : 'hết giờ'; died[k] = (died[k] ?? 0) + 1; }
    at.push(s.won ? 24 : s.floor); turns += r?.turns ?? 0; secs += s.t; elites += r?.elites ?? 0;
  }
  at.sort((a, b) => a - b);
  console.log(`KQ bậc ${rank} bộ ${kit}: lên đỉnh ${win}/${n}, giữa ${at[n >> 1]}/24, ${(turns / n).toFixed(0)} lượt, máy ${(secs / n / 60).toFixed(1)} phút, tinh anh ${(elites / n).toFixed(1)}, qua tầng ${hp.map((h) => `${h.length}(${(h.reduce((a, b) => a + b, 0) / (h.length || 1)).toFixed(2)})`).join(' ')} | ${JSON.stringify(died)}`);
}, 600000);
