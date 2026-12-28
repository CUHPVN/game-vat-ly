import { when, type Spot, type Tour } from '../../tour/types';
import type { QuyDaoSim } from './sim';

/** Buông ngay lúc này thì bay trúng vòng kế. */
const go = (s: QuyDaoSim): boolean => {
  const i = s.target();
  if (i <= s.at) return false;
  const p = s.posts[i];
  return Math.abs((p.x - s.x) * s.vy - (p.y - s.y) * s.vx) / Math.hypot(s.vx, s.vy) < p.r * 0.55;
};
const let_ = (s: QuyDaoSim): Spot | null => (s.flying ? null : when(go(s), 600, 430));
export const TOUR: Tour<QuyDaoSim> = [
  { say: 'Vạch trước mặt chỉ đúng vòng tròn kế tiếp thì bấm để buông tay', at: let_, mark: (s) => s.hops, done: (s, v) => s.hops > v.mark },
  { say: 'Lại chờ vạch chỉ đúng rồi bấm', at: let_, mark: (s) => s.hops, done: (s, v) => s.hops > v.mark },
];
