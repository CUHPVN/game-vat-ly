import { least, type Spot, type Tour } from '../../tour/types';
import type { GuongMaSim } from './sim';

const gap = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const mirror = (s: GuongMaSim): Spot | null => {
  const g = least(s.ghosts, (q) => (q.d - 40) / q.v);
  const lamp = g && least(s.lamps, (q) => gap(q.a, g.a));
  if (!g || !lamp) return null;
  const n = s.aimFor(lamp.a, g.a);
  return { do: s.fog > 0 ? 'giữ' : 'rê', x: 480 + Math.cos(n) * 170, y: 296 + Math.sin(n) * 170 };
};
export const TOUR: Tour<GuongMaSim> = [
  { say: 'Rê chuột vòng quanh chú tiểu để xoay gương, hắt ánh sáng vào con ma', at: mirror, mark: (s) => s.killed, done: (s, v) => s.killed > v.mark },
  { say: 'Con nào tới gần nhất thì chiếu con đó trước', at: mirror, mark: (s) => s.killed, done: (s, v) => s.killed > v.mark },
  { say: 'Gương mờ rồi! Giữ chuột để lau', at: (s) => (s.fog > 0 ? mirror(s) : null), later: true, done: (s, v) => v.held > 0.2 && s.fog === 0 },
];
