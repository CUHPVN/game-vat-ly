import { tap, type Spot, type Tour } from '../../tour/types';
import type { BepDienSim } from './sim';

const X = [150, 360, 570, 780];
const W = [0, 500, 1000, 2000];
/** Nấc mạnh nhất mà món chịu được. */
const notch = (max: number): number => { let k = 3; while (k > 0 && W[k] > max) k -= 1; return k; };
const heat = (s: BepDienSim): Spot | null => { const i = s.pots.findIndex((q) => q.dish && q.e < q.dish.E && q.p === 0); const d = s.pots[i]?.dish; return d ? tap(X[i] - 69 + notch(d.max) * 46, 430) : null; };
const ripe = (s: BepDienSim): Spot | null => { const i = s.pots.findIndex((q) => q.dish && q.e >= q.dish.E); return i < 0 ? null : tap(X[i], 290); };
const put = (s: BepDienSim): Spot | null => { const i = s.pots.findIndex((q) => !q.dish); return i < 0 || !s.orders.length ? null : tap(X[i], 290); };
export const TOUR: Tour<BepDienSim> = [
  { say: 'Bấm vào bếp trống để đặt món lên', at: put, done: (s) => s.pots.some((q) => q.dish) },
  { say: 'Chọn công suất món này chịu được', at: heat, done: (s) => s.pots.some((q) => q.dish && q.p > 0) },
  { say: 'Kim vào vùng xanh là chín, bấm vào nồi để dọn ra', at: ripe, mark: (s) => s.served, done: (s, v) => s.served > v.mark },
];
