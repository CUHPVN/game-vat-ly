import { move, tap, type Spot, type Tour } from '../../tour/types';
import type { HaiQuanSim } from './sim';

const ray = (k: string): Spot => tap([118, 290, 462, 634][['thuong', 'ngoai', 'tim', 'x'].indexOf(k)], 472);
const here = (s: HaiQuanSim): boolean => !s.bag.out && s.bag.x >= -20;
/** Món cấm còn sót, và loại tia soi ra nó. */
const bad = (s: HaiQuanSim): { x: number; y: number; ray: string } | null => {
  const fake = s.bag.stamps.find((q) => q.fake && !q.got);
  if (fake) return { x: fake.x, y: fake.y, ray: 'tim' };
  const q = s.bag.things.find((z) => z.bad && !z.got);
  return q ? { x: q.x, y: q.y, ray: q.k === 'meo' || q.k === 'rua' ? 'ngoai' : 'x' } : null;
};
export const TOUR: Tour<HaiQuanSim> = [
  { say: 'Rê kính soi khắp vali để tìm đồ cấm', at: (s, v) => (here(s) ? move(480 + Math.cos(v.t * 2.2) * 190, 226 + Math.sin(v.t * 3.1) * 60) : null), done: (_, v) => v.t > 2 && v.moved > 400 },
  { say: 'Có đồ cấm! Chọn tia soi ra nó rồi bấm vào nó', at: (s) => { const q = here(s) ? bad(s) : null; return q ? (s.ray === q.ray ? tap(q.x, q.y) : ray(q.ray)) : null; }, done: (s) => here(s) && !bad(s) },
  { say: 'Hết đồ cấm rồi thì bấm Cho qua', at: (s) => { const q = here(s) ? bad(s) : null; return !here(s) ? null : q ? (s.ray === q.ray ? tap(q.x, q.y) : ray(q.ray)) : tap(842, 472); }, mark: (s) => s.done, done: (s, v) => s.done > v.mark || s.bag.out > 0 },
];
