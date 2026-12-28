import { hold, least, move, when, type Spot, type Tour } from '../../tour/types';
import type { TauNgamSim } from './sim';

const side = (s: TauNgamSim, x: number): number => { for (const f of s.foes) if (!f.dead) { const dx = s.x - f.x; if (Math.abs(dx) < 76 && Math.abs(f.y - s.y) < 150) return Math.max(40, Math.min(920, s.x + (dx >= 0 ? 170 : -170))); } return Math.max(40, Math.min(920, x)); };
const dive = (s: TauNgamSim): Spot | null => {
  const q = least(s.loot.filter((z) => !z.got && z.kind !== 'khi' && z.y < 1500), (z) => Math.abs(z.x - s.x) + Math.abs(z.y - s.y) * 0.7);
  return q ? when(s.y + s.vy * 0.8 > q.y, side(s, q.x), 330) : null;
};
export const TOUR: Tour<TauNgamSim> = [
  { say: 'Nhả chuột thì tàu tự chìm. Rê sang ngang để lái tới món đồ', at: dive, mark: (s) => s.cargo.length, done: (s, v) => s.cargo.length > v.mark },
  { say: 'Có đồ rồi, giữ chuột để nổi lên mặt nước bán', at: (s) => (s.y > 20 && s.cargo.length ? hold(side(s, s.x), 330) : s.cargo.length ? hold(s.x, 330) : dive(s) ?? move(s.x, 330)), done: (s, v) => !s.cargo.length && v.held > 0.5 },
];
