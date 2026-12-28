import { least, move, type Spot, type Tour } from '../../tour/types';
import type { CoSim } from './sim';

const NEED: Record<string, number> = { tat: 34, banh: 38, sach: 52, goi: 68, gau: 80, ghe: 104 };
const toward = (s: CoSim, x: number, y: number): Spot => { const d = Math.hypot(x - s.x, y - s.y) || 1; const k = Math.min(170, d) / d; return move(480 + (x - s.x) * k, 280 + (y - s.y) * k); };
export const TOUR: Tour<CoSim> = [
  { say: 'Rê chuột lên thảm len, bóng lăn theo và tích điện', at: (s) => { const g = least(s.rugs, (r) => Math.hypot(r.x + r.w / 2 - s.x, r.y + r.h / 2 - s.y)); return g ? toward(s, g.x + g.w / 2 + Math.cos(s.t * 2.6) * g.w * 0.36, g.y + g.h / 2 + Math.sin(s.t * 2.6) * g.h * 0.34) : null; }, done: (s) => s.charge > 60 },
  { say: 'Đủ điện rồi, lăn vào món đồ nhỏ để hút nó', at: (s) => { const i = least(s.items.filter((q) => !q.stuck && s.r >= (NEED[q.kind] ?? 0) && !s.metals.some((m) => Math.hypot(m.x - q.x, m.y - q.y) < m.r + s.r + 20)), (q) => Math.hypot(q.x - s.x, q.y - s.y)); return i ? toward(s, i.x, i.y) : null; }, mark: (s) => s.items.filter((i) => i.stuck).length, done: (s, v) => s.items.filter((i) => i.stuck).length > v.mark },
];
