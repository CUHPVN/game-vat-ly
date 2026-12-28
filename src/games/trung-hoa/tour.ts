import { drag, type Spot, type Tour } from '../../tour/types';
import type { TrungHoaSim } from './sim';

const memo = new WeakMap<TrungHoaSim, { key: string; spot: Spot | null }>();
const chain = (s: TrungHoaSim): Spot | null => {
  if (s.fall > 0) return null;
  const key = `${s.level}/${s.moves}/${s.done}`;
  const old = memo.get(s);
  if (old?.key === key) return old.spot;
  const p = s.find(5);
  const spot = p.length ? drag(...p.map((i): [number, number] => [208 + ((i % 8) + 0.5) * 68, 66 + (Math.floor(i / 8) + 0.5) * 68])) : null;
  memo.set(s, { key, spot });
  return spot;
};
export const TOUR: Tour<TrungHoaSim> = [
  { say: 'Giữ chuột kéo qua các ô cộng lại bằng 0, rồi nhả', at: chain, mark: (s) => s.done, done: (s, v) => s.done > v.mark },
  { say: 'Nối càng nhiều ô một lần càng nhiều điểm', at: chain, mark: (s) => s.done, done: (s, v) => s.done > v.mark },
];
