import { move, tap, type Spot, type Tour } from '../../tour/types';
import type { TruyNaSim } from './sim';

const wanted = (s: TruyNaSim, f: typeof move): Spot | null => { const b = s.bugs.find((q) => q.wanted && !q.caught); return b ? f(b.x, b.y) : null; };
export const TOUR: Tour<TruyNaSim> = [
  { say: 'Rê kính lúp qua đám con vật rồi so với tranh truy nã. Con này này!', at: (s) => wanted(s, move), done: (s, v) => v.t > 1.2 && !!s.aimed()?.wanted },
  { say: 'Giống hệt tranh rồi, bấm để bắt', at: (s) => wanted(s, tap), mark: (s) => s.got, done: (s, v) => s.got > v.mark },
];
