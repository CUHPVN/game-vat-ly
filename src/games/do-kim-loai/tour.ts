import { hold, least, move, type At, type Tour } from '../../tour/types';
import type { DoKimLoaiSim } from './sim';

const near = (s: DoKimLoaiSim): DoKimLoaiSim['items'][number] | undefined => least(s.items.filter((q) => !q.dug && q.y > s.tide + 20), (q) => Math.hypot(q.x - s.x, q.y - s.y));
const far = (s: DoKimLoaiSim): number => { const q = near(s); return q ? Math.hypot(q.x - s.x, q.y - s.y) : 999; };
const dug = (s: DoKimLoaiSim): number => s.items.filter((q) => q.dug).length;
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: DoKimLoaiSim): At[] => [[s.x, s.y]];
export const TOUR: Tour<DoKimLoaiSim> = [
  { say: 'Rê chuột để đi. Tiếng bíp càng dồn là càng gần kim loại', keep, at: (s) => { const q = near(s); return q ? move(q.x, q.y) : null; }, done: (s) => far(s) < 16 },
  { say: 'Đúng chỗ rồi, giữ chuột để đào', keep, at: (s) => { const q = near(s); return q ? (far(s) < 18 ? hold : move)(q.x, q.y) : null; }, mark: dug, done: (s, v) => dug(s) > v.mark },
];
