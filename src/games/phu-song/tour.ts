import { tap, type At, type Spot, type Tour } from '../../tour/types';
import type { PhuSongSim } from './sim';

const memo = new WeakMap<PhuSongSim, { key: string; spot: Spot | null }>();
/** Đất trống phủ được nhiều nhà nhất. */
const land = (s: PhuSongSim): Spot | null => {
  if (s.stock <= 0) return null;
  const key = `${s.homes.length}/${s.towers.length}`;
  const old = memo.get(s);
  if (old?.key === key) return old.spot;
  let top = 0; let spot: Spot | null = null;
  const now = s.towers.map((q) => ({ ...q, boot: 0 }));
  for (const h of s.homes) for (let a = 0; a < 8; a++) for (const r of [38, 78]) {
    const x = h.x + Math.cos(a * 0.785) * r; const y = h.y + Math.sin(a * 0.785) * r;
    if (!s.canPlace(x, y) || s.towers.some((q) => Math.hypot(q.x - x, q.y - 14 - y) < 31)) continue;
    const list = [...now, { x, y, ch: 0, boot: 0, load: 0 }];
    const n = s.homes.filter((o) => s.signal(o.x, o.y, list).sig === 'tot').length;
    if (n > top) { top = n; spot = tap(x, y); }
  }
  memo.set(s, { key, spot });
  return spot;
};
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: PhuSongSim): At[] => s.homes.map((q): At => [q.x, q.y]);
export const TOUR: Tour<PhuSongSim> = [
  { say: 'Bấm vào đất trống gần mấy căn nhà để dựng trạm phát', keep, at: land, mark: (s) => s.towers.length, done: (s, v) => s.towers.length > v.mark },
  { say: 'Bấm vào trạm để đổi tần số, hai trạm gần nhau nên khác màu', keep, at: (s) => { const q = s.towers[s.towers.length - 1]; return q ? tap(q.x, q.y - 14) : null; }, mark: (s) => s.towers[s.towers.length - 1]?.ch ?? 0, done: (s, v) => (s.towers[s.towers.length - 1]?.ch ?? 0) !== v.mark },
];
