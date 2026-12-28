import { least, move, type At, type Tour } from '../../tour/types';
import type { RanSim } from './sim';

const food = (s: RanSim): ReturnType<typeof move> | null => { const f = least(s.foods.filter((q) => q.kind !== 'set'), (q) => Math.hypot(q.x - s.x, q.y - s.y) + (q.kind === 'kim' ? 300 : 0)); return f ? move(f.x, f.y) : null; };
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: RanSim): At[] => [[s.x, s.y]];
export const TOUR: Tour<RanSim> = [
  { say: 'Rê chuột tới bóng đèn, rắn bò theo', keep, at: food, mark: (s) => s.eaten, done: (s, v) => s.eaten > v.mark },
  { say: 'Ăn tiếp, đừng để đầu rắn chạm vào thân', keep, at: food, mark: (s) => s.eaten, done: (s, v) => s.eaten > v.mark + 1 },
];
