import { move, type Spot, type Tour } from '../../tour/types';
import type { DoanElectronSim } from './sim';

const lead = (s: DoanElectronSim): Spot | null => {
  if (s.ending) return null;
  const g = s.gates.filter((q) => !q.used && q.x > s.x).sort((a, b) => a.x - b.x).slice(0, 2);
  if (!g.length) return move(480, s.y);
  const q = g.reduce((a, b) => (s.apply(s.n, b) > s.apply(s.n, a) ? b : a));
  return move(480, (q.y0 + q.y1) / 2);
};
export const TOUR: Tour<DoanElectronSim> = [
  { say: 'Rê chuột lên xuống để dẫn đoàn qua cổng làm đoàn đông hơn', at: lead, mark: (s) => s.n, done: (s, v) => s.n > v.mark },
  { say: 'Hai cổng thì chọn cổng cho nhiều hơn', at: lead, mark: (s) => s.n, done: (s, v) => s.n > v.mark },
];
