import { type At, hold, least, move, type Spot, type Tour } from '../../tour/types';
import type { CongHuongSim } from './sim';

const ring = (a: number, u: number, down = false): Spot => (down ? hold : move)(480 + Math.cos(a) * (56 + u * 150), 282 + Math.sin(a) * (56 + u * 150));
const near = (s: CongHuongSim): Spot | null => {
  const c = least(s.crystals.filter((q) => !q.dead), (q) => Math.hypot(q.x - 480, q.y - 282));
  return c ? ring(Math.atan2(c.y - 282, c.x - 480), c.u + 0.02) : null;
};
/** Lời nhắc chừa những chỗ này ra. */
const keep = (): At[] => [[440, 282], [480, 240], [520, 282], [480, 320]];
export const TOUR: Tour<CongHuongSim> = [
  { say: 'Rê chuột về phía viên pha lê, dừng trên vòng cùng màu với nó', keep, at: near, mark: (s) => s.kills, done: (s, v) => s.kills > v.mark },
  { say: 'Đúng màu là nó vỡ. Làm tiếp với viên gần nhất', keep, at: near, mark: (s) => s.kills, done: (s, v) => s.kills > v.mark + 1 },
  { say: 'Sóng tới! Giữ chuột trong vòng nhấp nháy', keep, at: (s) => { const w = least(s.waves, (q) => Math.hypot(q.x - 480, q.y - 282)); return w ? ring(Math.atan2(w.y - 282, w.x - 480), w.u, true) : null; }, mark: (s) => s.blocked, later: true, done: (s, v) => s.blocked > v.mark },
];
