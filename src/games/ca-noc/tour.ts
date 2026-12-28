import { hold, least, move, type At, type Spot, type Tour } from '../../tour/types';
import type { CaNocSim } from './sim';

/** Có con cá dữ nào sắp đâm trúng mình không. */
const danger = (s: CaNocSim): boolean => {
  if (s.nets.some((n) => { const g = (s.x - n.x) * Math.sign(n.v); return !n.torn && g > -45 && g < 60; })) return false;
  return s.foes.some((f) => {
    if (f.dead || f.stun > 0) return false;
    const dx = s.x - f.x; const dy = s.y - f.y;
    if (f.kind === 'map') return Math.hypot(dx, dy) < 150;
    if (f.wait > 0) return false;
    const v = Math.hypot(f.vx, f.vy) || 1;
    const along = (dx * f.vx + dy * f.vy) / v;
    return along > -20 && Math.abs(dx * f.vy - dy * f.vx) / v < 62 && (along - 45) / v < 0.42;
  });
};
const eat = (s: CaNocSim): Spot => { const q = least(s.shrimps, (z) => Math.hypot(z.x - s.x, z.y - s.y) - (z.big ? 120 : 0)) ?? { x: 480, y: 290 }; return (danger(s) ? hold : move)(q.x, q.y); };
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: CaNocSim): At[] => [[s.x, s.y]];
export const TOUR: Tour<CaNocSim> = [
  { say: 'Rê chuột tới con tép, cá bơi theo để ăn', keep, at: eat, mark: (s) => s.ate, done: (s, v) => s.ate > v.mark },
  { say: 'Cá nhồng lao tới! Giữ chuột để phồng to, xù gai', keep, at: (s) => (danger(s) ? eat(s) : null), later: true, mark: (s) => s.poked, done: (s, v) => s.poked > v.mark },
];
