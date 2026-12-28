import { drag, least, type At, type Spot, type Tour } from '../../tour/types';
import type { CapQuangSim } from './sim';

const memo = new WeakMap<CapQuangSim, { key: string; spot: Spot }>();
/** Đường dây lượn vòng rộng quanh ao rồi tới căn nhà gấp nhất. */
const cable = (s: CapQuangSim): Spot | null => {
  const old = memo.get(s);
  if (s.drawing) return old?.spot ?? null;
  const h = least(s.houses.filter((q) => q.state === 'cho'), (q) => q.left);
  if (!h) return null;
  const key = `${h.x}/${h.y}/${s.rocks.length}/${s.houses.length}`;
  if (old?.key === key) return old.spot;
  const N = 30;
  const P: At[] = [];
  for (let i = 0; i <= N; i++) P.push([82 + ((h.x - 82) * i) / N, 292 + ((h.y - 292) * i) / N + Math.sin((i / N) * Math.PI) * 2]);
  const solid = [...s.rocks, ...s.houses.filter((q) => q !== h && q.state === 'cho').map((q) => ({ x: q.x, y: q.y, r: 18 }))];
  const Q = P.map(([x, y]) => [x, y]);
  for (let k = 0; k < 160; k++) for (let i = 1; i < N; i++) {
    Q[i][0] += ((Q[i - 1][0] + Q[i + 1][0]) / 2 - Q[i][0]) * 0.5;
    Q[i][1] += ((Q[i - 1][1] + Q[i + 1][1]) / 2 - Q[i][1]) * 0.5;
    for (const q of solid) { const dx = Q[i][0] - q.x; const dy = Q[i][1] - q.y; const d = Math.hypot(dx, dy) || 1; if (d < q.r + 30) { Q[i][0] = q.x + (dx / d) * (q.r + 30); Q[i][1] = q.y + (dy / d) * (q.r + 30); } }
    Q[i][1] = Math.max(82, Math.min(512, Q[i][1]));
  }
  const spot = drag(...Q.map(([x, y]): At => [x, y]));
  memo.set(s, { key, spot });
  return spot;
};
export const TOUR: Tour<CapQuangSim> = [
  { say: 'Giữ chuột ở trạm phát, kéo dây lượn tới căn nhà đang chờ', at: cable, mark: (s) => s.linked, done: (s, v) => s.linked > v.mark },
];
