import { hold, move, tap, when, type At, type Spot, type Tour } from '../../tour/types';
import type { NamGiaySim } from './sim';

const act = (s: NamGiaySim): Spot | null => {
  if (s.stage !== 'làm') return null;
  switch (s.mini) {
    case 'dinh': return when(s.spot() > 0.93, 560, 400);
    case 'tu': return s.a < s.goal + s.b * 0.4 ? hold(560, 400) : move(560, 400);
    case 'khop': return move(200 + ((s.goal - 0.6) / 4.8) * 560, 430);
    case 'chon': case 'dem': { const p = s.list.find((q) => q.i === s.goal); return p ? tap(p.x, p.y) : null; }
    case 'du': return when(Math.cos(s.clock * s.b) < -0.86, 560, 400);
    case 'bat': { const p = s.list.filter((q) => !q.i && !q.on).sort((a, b) => b.y - a.y)[0]; return p ? move(p.x, 430) : null; }
    case 'cong': return move(s.goal, 430);
    case 'can': return move(Math.max(40, Math.min(920, 480 - (s.a * 2.4 + s.v * 0.9) * 240)), 330);
    default: { const p = s.list.find((q) => q.on); return p ? tap(p.x, p.y) : null; }
  }
};
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: NamGiaySim): At[] => s.list.map((q): At => [q.x, q.y]);
export const TOUR: Tour<NamGiaySim> = [
  { say: 'Đọc chữ to rồi làm theo bàn tay', keep, at: act, mark: (s) => s.n, done: (s, v) => s.n > v.mark },
  { say: 'Mỗi trò một kiểu bấm, cứ đọc chữ to trước', keep, at: act, mark: (s) => s.n, done: (s, v) => s.n > v.mark },
];
