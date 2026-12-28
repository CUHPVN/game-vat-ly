import { least, tap, type Tour } from '../../tour/types';
import type { ThaTuSim } from './sim';

const drop = (s: ThaTuSim): ReturnType<typeof tap> | null => {
  if (s.cool > 0) return null;
  const same = least(s.balls.filter((b) => b.k === s.hold && !s.balls.some((o) => o !== b && o.y < b.y && Math.abs(o.x - b.x) < o.r + b.r)), (b) => b.y);
  return tap(same?.x ?? 620 - s.hold * 90, 250);
};
export const TOUR: Tour<ThaTuSim> = [
  { say: 'Chọn chỗ rồi bấm để thả tụ xuống', at: drop, mark: (s) => s.drops, done: (s, v) => s.drops > v.mark },
  { say: 'Thả sao cho hai tụ giống nhau chạm nhau, chúng nhập làm một', at: drop, mark: (s) => s.score, done: (s, v) => s.score > v.mark },
];
