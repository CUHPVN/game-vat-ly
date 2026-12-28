import { drag, least, type At, type Spot, type Tour } from '../../tour/types';
import type { ChemMauSim } from './sim';

/** Đường chém qua quả đang bay, tránh quả mực. */
const slash = (s: ChemMauSim): Spot | null => {
  const f = least(s.fruits.filter((q) => !q.cut && q.known && q.y > 130 && q.y < 470 && !s.fruits.some((o) => !o.known && !o.cut && Math.hypot(o.x - q.x, o.y - q.y) < 130)), (q) => q.vy);
  if (!f) return null;
  const x = f.x + f.vx * 0.12;
  const y = Math.max(90, Math.min(500, f.y + f.vy * 0.12));
  const k = x > 480 ? 1 : -1;
  return drag([x + k * 95, Math.max(70, y - 45)], [x - k * 95, Math.min(520, y + 45)]);
};
const cuts = (s: ChemMauSim): number => s.cut;
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: ChemMauSim): At[] => s.fruits.filter((q) => !q.cut).map((q): At => [q.x, q.y]);
export const TOUR: Tour<ChemMauSim> = [
  { say: 'Giữ chuột rồi vung qua quả để chém', keep, at: slash, mark: cuts, done: (s, v) => s.cut > v.mark },
  { say: 'Chém tiếp, nhưng chừa quả đen thui ra: có thể là quả mực', keep, at: slash, mark: cuts, done: (s, v) => s.cut > v.mark + 1 },
];
