import { hold, move, type Spot, type Tour } from '../../tour/types';
import type { VoiGuocSim } from './sim';

const NEED: Record<string, number> = { go: 1000, gach: 4000, betong: 8000 };
const step = (s: VoiGuocSim): Spot | null => {
  const f = s.floors.find((q) => !q.done && q.y >= s.y - 1);
  if (!f) return null;
  const v = Math.min(s.vmax, Math.sqrt(s.v * s.v + 1280 * Math.max(0, f.y - s.y)));
  const cost = (i: number): number => { const k = f.cells[i].kind; return Math.abs(280 + i * 80 - s.x) + (NEED[k] && s.force(v) / 0.01 < NEED[k] ? 900 : 0); };
  let at = 0;
  for (let i = 1; i < 6; i++) if (cost(i) < cost(at)) at = i;
  const { kind } = f.cells[Math.max(0, Math.min(5, Math.floor((s.x - 240) / 80)))];
  return (kind !== 'goi' && kind !== 'ho' ? hold : move)(280 + at * 80, 330);
};
export const TOUR: Tour<VoiGuocSim> = [
  { say: 'Gặp sàn gỗ thì giữ chuột để đi guốc nhọn, đạp vỡ sàn', at: (s) => { const p = step(s); return p?.do === 'giữ' ? p : null; }, mark: (s) => s.deep, done: (s, v) => s.deep > v.mark && v.held > 0.2 },
  { say: 'Rê sang ngang chọn ô rơi. Gặp gối bông thì nhả chuột ra', at: step, mark: (s) => s.deep, done: (s, v) => s.deep > v.mark + 2 },
];
