import { least, move, type Tour } from '../../tour/types';
import type { LocBuiSim } from './sim';

const steer = (s: LocBuiSim): ReturnType<typeof move> | null => {
  const d = least(s.dust.filter((q) => !q.done), (q) => (452 - q.y) / q.vy);
  if (!d) return null;
  const b = s.bins.find((k) => k.q === d.q);
  if (!b) return null;
  const left = Math.max(0.12, (452 - d.y) / d.vy);
  const u = Math.abs(b.to - d.x) < 8 ? 0 : ((d.q * d.m * (b.to - d.x)) / (215 * left)) * 1.5;
  return move(480 + Math.max(-1, Math.min(1, u)) * 230, 330);
};
export const TOUR: Tour<LocBuiSim> = [
  { say: 'Rê chuột sang ngang: hạt bụi bị đẩy theo điện áp', at: steer, done: (_, v) => v.t > 1 && v.moved > 60 },
  { say: 'Đẩy từng hạt rơi vào thùng cùng màu', at: steer, mark: (s) => s.score, done: (s, v) => s.score > v.mark },
];
