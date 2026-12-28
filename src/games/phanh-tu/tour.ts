import { least, move, when, type Tour } from '../../tour/types';
import type { PhanhTuSim } from './sim';

const lane = (s: PhanhTuSim): number => { const r = least(s.rocks.filter((q) => !q.hit && q.y > s.y - 40), (q) => q.y); if (!r || r.y - s.y > 700) return 480; const a = r.x0 - 250; const b = 710 - r.x1; return a > b ? 250 + a / 2 : 710 - b / 2; };
export const TOUR: Tour<PhanhTuSim> = [
  { say: 'Rê chuột sang ngang để lách mỏm đá', at: (s) => move(lane(s), 330), done: (_, v) => v.t > 1.2 && v.moved > 40 },
  { say: 'Sắp tới đáy thì giữ chuột để phanh cho êm', at: (s) => when(s.v > 120 && s.floor - s.y < 460, lane(s), 330), done: (s, v) => v.held > 0.5 && s.v < 260 },
];
