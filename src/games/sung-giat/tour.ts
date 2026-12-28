import { least, tap, type At, type Spot, type Tour } from '../../tour/types';
import type { SungGiatSim } from './sim';

const inside = (x: number, y: number): Spot => tap(Math.max(30, Math.min(930, x)), Math.max(40, Math.min(520, y)));
const foe = (s: SungGiatSim): Spot | null => {
  const f = s.ammo > 0 ? least(s.foes, (q) => Math.hypot(q.x - s.x, q.y - s.y)) : undefined;
  if (!f) return null;
  const k = Math.hypot(f.x - s.x, f.y - s.y) / 640;
  return inside(f.x + (f.vx - s.vx) * k, f.y + (f.vy - s.vy) * k);
};
/** Bắn về phía ngược lại thì trôi tới cục pin. */
const drift = (s: SungGiatSim): Spot | null => {
  const c = least(s.cells, (q) => Math.hypot(q.x - s.x, q.y - s.y));
  if (!c || s.ammo < 2) return null;
  const d = Math.hypot(c.x - s.x, c.y - s.y) || 1;
  const ex = ((c.x - s.x) / d) * 120 - s.vx;
  const ey = ((c.y - s.y) / d) * 120 - s.vy;
  const l = Math.hypot(ex, ey);
  return l < 60 ? null : inside(s.x - (ex / l) * 150, s.y - (ey / l) * 150);
};
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: SungGiatSim): At[] => [[s.x, s.y], ...s.foes.map((q): At => [q.x, q.y])];
export const TOUR: Tour<SungGiatSim> = [
  { say: 'Bấm vào con quái để bắn', keep, at: foe, mark: (s) => s.kills, done: (s, v) => s.kills > v.mark },
  { say: 'Bắn về phía này thì súng đẩy bạn trôi ngược lại, tới cục pin', keep, at: (s) => drift(s) ?? (s.cells.length ? null : foe(s)), mark: (s) => s.got, done: (s, v) => s.got > v.mark || v.hits > 2 },
];
