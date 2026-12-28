import { tap, type Tour } from '../../tour/types';
import type { DanBauSim } from './sim';

/** Vạch chia làm văng nhiều sâu nhất lúc này. */
const pluck = (s: DanBauSim): ReturnType<typeof tap> | null => {
  if (s.cool > 0) return null;
  let best = 0; let n = 0;
  for (let k = 1; k <= s.maxN; k++) {
    let v = 0;
    for (const b of s.bugs) { if (b.out || b.age < 0.35) continue; const a = s.wave(b.x, k); if (b.kind === 'rua') v -= a > 0.45 ? 5 : 0; else if (a > (b.kind === 'sung' ? 0.88 : 0.7)) v += 1; }
    if (v > best) { best = v; n = k; }
  }
  return n ? tap(s.touch(n), 400) : null;
};
const gone = (s: DanBauSim): number => s.score;
export const TOUR: Tour<DanBauSim> = [
  { say: 'Bấm vào vạch này: dây rung mạnh đúng chỗ con sâu đậu', at: pluck, mark: gone, done: (s, v) => s.score > v.mark },
  { say: 'Sâu đậu chỗ khác thì đổi vạch khác', at: pluck, mark: gone, done: (s, v) => s.score > v.mark },
];
