import { least, move, type At, type Spot, type Tour } from '../../tour/types';
import type { GuongDoiSim } from './sim';

/** Bước kế tiếp đi về phía viên ngọc mà không đụng ma. */
const walk = (s: GuongDoiSim): Spot => {
  const g = least(s.gems, (q) => Math.hypot(q.u - s.me.u, q.v - s.me.v) - (q.big ? 60 : 0)) ?? { u: 0, v: 110 };
  let best = -1e9;
  let at = { u: s.me.u, v: s.me.v };
  for (let i = 0; i < 25; i++) {
    const a = (i / 24) * Math.PI * 2;
    const go = i === 24 ? 0 : s.speed;
    let k = 0;
    let last = at;
    for (const h of [0.1, 0.25, 0.4, 0.6, 0.8]) {
      const p = { u: s.me.u + Math.cos(a) * go * h, v: Math.max(12, s.me.v + Math.sin(a) * go * h) };
      const r = Math.hypot(p.u, p.v);
      if (r > 208) { p.u *= 208 / r; p.v *= 208 / r; }
      for (const q of s.ghosts) { const d = Math.hypot(p.u - q.u - q.vu * h, p.v - q.v - q.vv * h); if (d < 48) k -= (48 - d) * 9 * (1.2 - h); }
      if (h === 0.25) last = p;
    }
    k -= Math.hypot(last.u - g.u, last.v - g.v);
    if (k > best) { best = k; at = last; }
  }
  const w = s.world(at);
  return move(w.x, w.y);
};
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: GuongDoiSim): At[] => { const p = s.world(s.me); return [[p.x, p.y]]; };
export const TOUR: Tour<GuongDoiSim> = [
  { say: 'Rê chuột ở phía bạn đứng để đi. Ảnh trong gương đi ngược lại', keep, at: walk, done: (_, v) => v.t > 1.5 && v.moved > 60 },
  { say: 'Đưa ảnh của bạn tới trùng ảnh viên ngọc', keep, at: walk, mark: (s) => s.got, done: (s, v) => s.got > v.mark },
];
