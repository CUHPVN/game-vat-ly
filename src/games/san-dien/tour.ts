import { tap, type Spot, type Tour } from '../../tour/types';
import type { SanDienSim } from './sim';

const next = (s: SanDienSim): Spot | null => {
  if (s.spark || s.win > 0) return null;
  const q = s.lv.path[s.used];
  if (!q) return tap(78, 488);
  if (!!q.flip !== s.flip) return tap(230, 488);
  return tap(s.caps[s.sel < 0 ? q.a : s.sel === q.a ? q.b : s.sel].x, 300);
};
export const TOUR: Tour<SanDienSim> = [
  { say: 'Bấm chọn một tụ', at: next, done: (s) => s.sel >= 0 },
  { say: 'Rồi bấm tụ kia, điện chảy qua cho hai bên bằng nhau', at: next, mark: (s) => Number(s.solved) * 99 + s.used, done: (s, v) => Number(s.solved) * 99 + s.used > v.mark },
  { say: 'Làm sao cho tụ có cờ đỏ lên đúng vạch', at: next, done: (s) => s.solved || s.win > 0 },
];
