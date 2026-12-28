import { when, type Spot, type Tour } from '../../tour/types';
import type { ThaHangSim } from './sim';

const site = (s: ThaHangSim): ThaHangSim['sites'][number] | undefined => s.sites.filter((z) => !z.done && !z.missed && z.x > s.x - 10).sort((a, b) => a.x - b.x)[0];
const fly = (s: ThaHangSim): number => {
  let y = 235;
  for (const p of s.poles) if (p.x > s.x - 40 && p.x < s.x + 330) y = Math.min(y, 470 - p.h - 42);
  for (const b of s.birds) if (b.x > s.x - 40 && b.x < s.x + 300 && Math.abs(b.y - y) < 60) y = y > 130 ? b.y + 74 : b.y - 60;
  return y;
};
/** Thả ngay lúc này thì thùng rơi trúng nhà. */
const now = (s: ThaHangSim): boolean => {
  const q = site(s);
  if (!q || s.packs.length) return false;
  const T = s.fallTime(s.y + 22, q.top);
  const tx = q.kind === 'xuong' ? q.x + q.v * T : q.kind === 'be' ? q.x0 + Math.sin((q.ph + T) * 1.1) * 36 : q.x;
  const d = tx - s.x - s.v * T;
  return d < 8 && d > -26;
};
const drop = (s: ThaHangSim): Spot => when(now(s), 480, fly(s));
export const TOUR: Tour<ThaHangSim> = [
  { say: 'Chưa tới nhà đã phải bấm thả, vì thùng còn trôi tới trước', at: drop, mark: (s) => s.helped, done: (s, v) => s.helped > v.mark },
  { say: 'Rê chuột lên xuống để tránh cột điện, đàn cò rồi thả tiếp', at: drop, mark: (s) => s.helped, done: (s, v) => s.helped > v.mark },
];
