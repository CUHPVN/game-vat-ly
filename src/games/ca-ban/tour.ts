import { least, move, tap, type Spot, type Tour } from '../../tour/types';
import type { CaBanSim } from './sim';

const bug = (s: CaBanSim): { x: number; y: number } | null => {
  const q = least(s.bugs.filter((z) => z.kind !== 'ong' && z.x > 60 && z.x < 900), (z) => Math.abs(z.x - s.x) + Math.abs(z.vx) * 2);
  return q ? { x: q.x + (q.vx * Math.hypot(q.x - s.x, 452 - q.y)) / 980, y: q.y } : null;
};
const away = (s: CaBanSim): Spot | null => { const b = s.bird; return b && b.t > 0 && Math.abs(s.x - b.x) < 78 ? move(b.x > 480 ? b.x - 260 : b.x + 260, 200) : null; };
const shoot = (s: CaBanSim): Spot | null => { const q = bug(s); return away(s) ?? (q && s.ammo > 0 ? tap(q.x, q.y) : null); };
export const TOUR: Tour<CaBanSim> = [
  { say: 'Rê chuột tới con bọ để ngắm, cá bơi dần theo', at: (s) => { const q = bug(s); return away(s) ?? (q ? move(q.x, q.y) : null); }, done: (_, v) => v.t > 1.2 && v.moved > 40 },
  { say: 'Bấm để phun nước cho nó rơi', at: shoot, mark: (s) => s.eaten, done: (s, v) => s.eaten > v.mark },
];
