import { move, type At, type Spot, type Tour } from '../../tour/types';
import type { LanXanhSim } from './sim';

/** Làn vắng, và tốc độ tới ngã tư đúng lúc đèn xanh. */
const ride = (s: LanXanhSim): Spot => {
  const w = s.windows();
  let v = 14;
  if (w.length) { const b = w.filter(([p, q]) => q - p > 0.6 && p < 26).sort((p, q) => q[1] - p[1])[0] ?? w[0]; v = b[1] >= 27.9 ? Math.max((b[0] + b[1]) / 2, Math.min(26, b[0] + 4)) : (b[0] + b[1]) / 2; }
  const room = [-1, 0, 1].map((l) => {
    let k = 60;
    for (const c of s.cars) if ((Math.abs(c.lane - l) < 0.62 || c.goal === l) && c.s > s.s - 7 && c.s - s.s < k && c.v < v + 1) k = c.s - s.s;
    const m = s.meals.some((q) => !q.got && q.lane === l && q.s > s.s + 2 && q.s - s.s < 34);
    return Math.min(34, k) - Math.abs(l - s.lane) * 5 + (m && k > 30 ? 7 : 0);
  });
  const here = Math.min(99, ...s.cars.filter((c) => Math.abs(c.lane - s.lane) < 0.62 && c.s > s.s - 3).map((c) => c.s - s.s - (s.v - c.v) * 0.7));
  if (here < 9) v = 6;
  return move(480 + (room.indexOf(Math.max(...room)) - 1) * 92, 480 - ((v - 4) / 24) * 370);
};
/** Lời nhắc chừa những chỗ này ra. */
const keep = (): At[] => [[480, 440]];
export const TOUR: Tour<LanXanhSim> = [
  { say: 'Rê chuột lên cho nhanh, xuống cho chậm, sang ngang để đổi làn', keep, at: ride, done: (_, v) => v.t > 1.5 && v.moved > 60 },
  { say: 'Giữ kim trong vạch xanh thì tới ngã tư gặp đèn xanh', keep, at: ride, mark: (s) => s.passed, done: (s, v) => s.passed > v.mark },
];
