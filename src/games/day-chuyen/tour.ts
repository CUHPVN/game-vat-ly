import { hold, move, type Spot, type Tour } from '../../tour/types';
import type { DayChuyenSim } from './sim';

const memo = new WeakMap<DayChuyenSim, { key: string; x: number; y: number }>();
/** Chỗ có nhiều hạt nhân ở gần nhất, xa quả nuốt neutron. */
const heart = (s: DayChuyenSim): { x: number; y: number } => {
  const key = `${s.round}/${s.trap >= s.trapMax * 0.98}/${s.mode}`;
  const old = memo.get(s);
  if (old?.key === key || (old && s.trap < s.trapMax * 0.98 && s.mode === 'gom')) return old;
  let best = -1e9;
  const p = { key, x: 480, y: 270 };
  for (let x = 140; x <= 820; x += 40) for (let y = 130; y <= 400; y += 30) {
    let k = 0;
    for (const c of s.cores) { const d = c.dead ? 1e9 : Math.hypot(c.x - x, c.y - y); if (d < s.reach) k += 1.2 - d / s.reach; }
    for (const r of s.rods) { const d = Math.hypot(r.x - x, r.y - y); if (d < s.reach) k -= 2 * (1.2 - d / s.reach); }
    if (k > best) { best = k; p.x = x; p.y = y; }
  }
  memo.set(s, p);
  return p;
};
const pull = (s: DayChuyenSim): Spot | null => { if (s.mode !== 'gom') return null; const p = heart(s); return (s.trap > 0.45 ? hold : move)(p.x, p.y); };
export const TOUR: Tour<DayChuyenSim> = [
  { say: 'Giữ chuột để gom các hạt nhân lại cho dày', at: pull, done: (s, v) => v.now > 0.4 && s.trap < s.trapMax * 0.55 },
  { say: 'Dày rồi thì nhả ra để bắn neutron mồi', at: pull, done: (s) => s.mode === 'no' },
];
