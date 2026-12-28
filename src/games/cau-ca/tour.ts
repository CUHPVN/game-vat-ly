import { least, move, when, type Spot, type Tour } from '../../tour/types';
import type { CauCaSim } from './sim';

const PULL = [17, 25, 32, 39, 48, 58];
const chase = (s: CauCaSim): Spot | null => {
  if (s.phase2 !== 'tha') return null;
  const f = least(s.fish.filter((q) => q.y < s.depth && q.y > s.y - 160 && PULL[q.k] <= s.limit), (q) => Math.max(Math.abs(q.y - s.y) / 290, Math.abs(q.x - s.x) / 300));
  if (!f) return move(480, 330);
  return when(s.y > f.y, Math.max(60, Math.min(900, f.x + f.dir * 40 * (Math.abs(f.y - s.y) / 290))), 330);
};
const reel = (s: CauCaSim): Spot | null => (s.phase2 === 'keo' ? when(!s.rage && s.F < s.limit * 0.8, 480, 330) : null);
export const TOUR: Tour<CauCaSim> = [
  { say: 'Rê chuột để lái lưỡi câu tới con cá, giữ chuột thì kéo lên', at: chase, done: (s) => s.phase2 === 'keo' },
  { say: 'Cá cắn rồi! Giữ chuột để cuộn dây, căng quá thì nhả', at: (s) => reel(s) ?? chase(s), mark: (s) => s.caught, done: (s, v) => s.caught > v.mark },
];
