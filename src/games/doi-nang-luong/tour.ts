import { drag, type At, type Spot, type Tour } from '../../tour/types';
import type { DoiNangLuongSim } from './sim';

/** Đường ngắn nhất từ một nguồn, qua máy đổi, tới khách. */
const memo = new WeakMap<DoiNangLuongSim, Spot | null>();
const way = (s: DoiNangLuongSim): Spot | null => {
  if (s.orb) return memo.get(s) ?? null;
  let top = Infinity; let spot: Spot | null = null;
  for (const g of s.guests) {
    if (!g || g.glad > 0) continue;
    for (const src of s.sources) {
      const r = s.route(src.en, g.want);
      if (!r || src.cool > 0) continue;
      const path: At[] = [[66, src.y], ...r.path.map((z): At => [z.x, z.y]), [868, g.y]];
      // Chỉ chỉ đường thẳng không vướng máy khác, để người mới kéo là trúng
      const clash = s.machines.some((z) => !r.path.includes(z) && path.slice(1).some((q, i) => { const p = path[i]; const L = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 || 1; const u = Math.max(0, Math.min(1, ((z.x - p[0]) * (q[0] - p[0]) + (z.y - p[1]) * (q[1] - p[1])) / L)); return Math.hypot(z.x - p[0] - (q[0] - p[0]) * u, z.y - p[1] - (q[1] - p[1]) * u) < 50; }));
      const cost = r.path.length + (clash ? 10 : 0) + g.left / g.max;
      if (cost < top) { top = cost; spot = drag(...path); }
    }
  }
  memo.set(s, spot);
  return spot;
};
export const TOUR: Tour<DoiNangLuongSim> = [
  { say: 'Giữ chuột ở nguồn, kéo qua máy đổi rồi thả ở chỗ khách', at: way, mark: (s) => s.score, done: (s, v) => s.score > v.mark },
];
