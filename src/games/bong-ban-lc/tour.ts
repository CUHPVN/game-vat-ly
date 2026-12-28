import { least, move, when, type Tour } from '../../tour/types';
import type { BongBanSim } from './sim';

const next = (s: BongBanSim): { y: number; in: number } | null => {
  const eta = (b: BongBanSim['balls'][number]): number => (b.vx < 0 ? (b.x - 106) / -b.vx : (854 - b.x) / b.vx);
  const b = least(s.balls, eta);
  if (!b) return null;
  let y = b.y + b.vy * eta(b);
  for (let i = 0; i < 4; i++) { if (y < 88) y = 176 - y; if (y > 472) y = 944 - y; }
  return { y, in: eta(b) };
};
export const TOUR: Tour<BongBanSim> = [
  { say: 'Rê chuột lên xuống để đưa vợt ra đỡ bóng', at: (s) => { const q = next(s); return q ? move(480, q.y) : null; }, mark: (s) => s.rally, done: (s, v) => s.rally > v.mark },
  { say: 'Bóng sắp chạm vợt thì bấm để đập mạnh hơn', at: (s) => { const q = next(s); return q ? when(q.in < 0.12, 480, q.y) : null; }, done: (_, v) => v.taps > 0 },
];
