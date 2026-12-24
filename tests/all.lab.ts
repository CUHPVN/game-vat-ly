import { it } from 'vitest';
import { GAME_LIST } from '../src/games/registry';
import { BOTS } from './bots.js';
import { CASES, simOf } from './cases';
import { humanPlay, SKILLS } from './human';
import { make, run } from './play';

/**
 * Bảng một dòng mỗi game để tìm game lệch nhất, đồng thời in điểm ở dòng @@ để đặt mốc huy chương.
 * Chạy: sh scripts/lab-all.sh
 */
it('bảng', () => {
  const part = Number(import.meta.env.VITE_PART ?? 0);
  const of = Number(import.meta.env.VITE_OF ?? 1);
  const mid = (v: number[]): number => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
  const scores: Record<string, number[]> = {};
  for (const g of GAME_LIST.filter((_, i) => i % of === part)) {
    const row: string[] = [];
    scores[g.slug] = [];
    for (const k of SKILLS) {
      const f = [1, 2, 3, 4, 5].map((s) => humanPlay(make(g.slug, simOf(g.slug), s), g.slug, k, 200, s));
      const at = (q: (x: (typeof f)[0]) => number, d: number, n: number): string => mid(f.map(q)).toFixed(d).padStart(n);
      row.push(`${k.name}: sống ${at((q) => q.secs, 0, 3)} đầu ${at((q) => q.firstScore, 1, 5)} đau ${at((q) => q.firstHurt, 0, 4)} lặng ${at((q) => q.quiet, 0, 3)} chọn ${at((q) => q.modals, 0, 2)} điểm ${at((q) => q.score, 0, 6)}`);
      scores[g.slug].push(mid(f.map((q) => q.score)));
    }
    const mem = {};
    scores[g.slug].push(run(make(g.slug, simOf(g.slug), 1), (q, t) => BOTS[g.slug].think(q, t, mem), (q) => BOTS[g.slug].choose(q), CASES[g.slug].secs).score);
    console.log(`${g.slug.padEnd(16)}${row.join('  | ')}`);
  }
  console.log(`@@${JSON.stringify(scores)}`);
}, 300000);
