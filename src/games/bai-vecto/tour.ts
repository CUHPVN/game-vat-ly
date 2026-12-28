import { tap, type At, type Tour } from '../../tour/types';
import type { BaiVectoSim } from './sim';

const memo = new WeakMap<BaiVectoSim, { key: string; ids: number[] }>();
/** Bộ lá ghi nhiều điểm nhất trên tay. */
const plan = (s: BaiVectoSim): number[] => {
  const key = s.hand.map((c) => c.id).join();
  const old = memo.get(s);
  if (old?.key === key) return old.ids;
  let top = -1; let ids: number[] = [];
  for (let m = 1; m < 1 << s.hand.length; m++) {
    const cards = s.hand.filter((_, i) => m & (1 << i));
    if (cards.length > 5) continue;
    const p = s.evaluate(cards)?.pts ?? 0;
    if (p > top) { top = p; ids = cards.map((c) => c.id); }
  }
  memo.set(s, { key, ids });
  return ids;
};
const next = (s: BaiVectoSim): ReturnType<typeof tap> | null => {
  if (s.busy > 0) return null;
  const want = plan(s);
  const id = s.picked.find((q) => !want.includes(q)) ?? want.find((q) => !s.picked.includes(q));
  if (id === undefined) return tap(838, 262);
  const n = s.hand.length;
  return tap(480 + (s.hand.findIndex((c) => c.id === id) - (n - 1) / 2) * Math.min(104, 760 / n), 452);
};
const ready = (s: BaiVectoSim): boolean => { const w = plan(s); return s.picked.length === w.length && w.every((q) => s.picked.includes(q)); };
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: BaiVectoSim): At[] => s.hand.map((_, i): At => [480 + (i - (s.hand.length - 1) / 2) * Math.min(104, 760 / s.hand.length), 440]);
export const TOUR: Tour<BaiVectoSim> = [
  { say: 'Bấm chọn các lá này, chúng ghép thành mũi tên dài', keep, at: next, done: ready },
  { say: 'Bảng bên trái cho biết sẽ được bao nhiêu điểm. Bấm Đánh', keep, at: next, mark: (s) => s.plays, done: (s, v) => s.plays < v.mark || s.busy > 0 },
];
