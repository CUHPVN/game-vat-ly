import { it } from 'vitest';
import { BOTS } from './bots.js';
import { type Any, CASES, simOf } from './cases';
import { humanPlay, SKILLS } from './human';
import { make, run } from './play';

/** Bảng đo nhanh khi chỉnh độ khó: VITE_LAB=slug1,slug2 npx vitest run --config vitest.lab.ts */
it('đo', () => {
  for (const slug of String(import.meta.env.VITE_LAB ?? '').split(',').filter(Boolean)) {
    const C = simOf(slug);
    const out: string[] = [`== ${slug}`];
    for (const seed of [1, 2, 3, 4]) {
      const mem = {};
      const t0 = Date.now();
      const s = run(make(slug, C, seed), (q, t) => BOTS[slug].think(q, t, mem), (q) => BOTS[slug].choose(q), CASES[slug].secs) as Any;
      out.push(`bot ${seed}: ${s.phase} ${s.t.toFixed(0)}s điểm ${s.score} ${CASES[slug].good(s) ? 'ĐẠT' : 'hụt'} ${JSON.stringify(s.debug())} ${Date.now() - t0}ms`);
    }
    for (const k of SKILLS) for (const seed of [1, 2, 3]) {
      const f = humanPlay(make(slug, C, seed), slug, k, 200, seed);
      out.push(`${k.name} ${seed}: ${f.secs.toFixed(0)}s điểm ${f.score} điểm đầu ${f.firstScore.toFixed(1)}s đau đầu ${f.firstHurt.toFixed(1)}s lặng ${f.quiet.toFixed(0)}s ${JSON.stringify(f.hurts)} ${JSON.stringify(f.sim.debug())}`);
    }
    const idle = run(make(slug, C, 1), () => ({}), () => 0, 300);
    out.push(`bỏ mặc: ${idle.phase} ${idle.t.toFixed(0)}s điểm ${idle.score}`);
    console.log(out.join('\n'));
  }
}, 300000);
