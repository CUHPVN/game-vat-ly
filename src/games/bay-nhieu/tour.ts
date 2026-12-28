import { least, move, type At, type Spot, type Tour } from '../../tour/types';
import type { BayNhieuSim } from './sim';

/** Chạy về phía hạt sáng gần nhất mà không đâm vào nhiễu. */
const run = (s: BayNhieuSim): Spot => {
  let fx = 0; let fy = 0;
  for (const q of s.mobs) { const dx = s.x - q.x; const dy = s.y - q.y; const d = Math.hypot(dx, dy); if (d < 170) { const k = ((170 - d) / 170) ** 2 * 2.2; fx += (dx / d) * k; fy += (dy / d) * k; } }
  const g = least(s.gems, (q) => Math.hypot(q.x - s.x, q.y - s.y));
  if (g) { const d = Math.hypot(g.x - s.x, g.y - s.y) || 1; fx += (g.x - s.x) / d; fy += (g.y - s.y) / d; }
  const l = Math.hypot(fx, fy);
  return l < 0.05 ? move(480 + 130 * Math.cos(s.t), 285 + 130 * Math.sin(s.t)) : move(480 + (fx / l) * 130, 285 + (fy / l) * 130);
};
/** Lời nhắc chừa những chỗ này ra. */
const keep = (): At[] => [[480, 285]];
export const TOUR: Tour<BayNhieuSim> = [
  { say: 'Rê chuột quanh nhân vật để chạy. Vũ khí tự đánh', keep, at: run, done: (_, v) => v.t > 1.5 && v.moved > 120 },
  { say: 'Chạy tới nhặt hạt sáng để lên cấp', keep, at: run, mark: (s) => s.lv * 1000 + s.xp, done: (s, v) => s.lv * 1000 + s.xp > v.mark + 1 },
];
