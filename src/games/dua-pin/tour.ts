import { when, type Tour } from '../../tour/types';
import type { DuaPinSim } from './sim';

/** Còn tăng tốc được mà vẫn kịp chậm lại trước khúc cua gắt phía trước. */
const free = (s: DuaPinSim): boolean => {
  if (s.heat > 0.8) return false;
  for (let d = 0; d < 190; d += 14) { const lim = s.safe(s.me.s + d) * 0.95; if (s.me.v * s.me.v - 2 * 235 * d > lim * lim) return false; }
  return true;
};
export const TOUR: Tour<DuaPinSim> = [
  { say: 'Giữ chuột để bóp ga', at: (s) => when(free(s), 480, 440), done: (s, v) => s.count <= 0 && v.now > 0.6 },
  { say: 'Sắp vào khúc cua gắt, nhả ra cho xe chậm lại', at: (s) => when(free(s), 480, 440), done: (s, v) => !free(s) && v.now === 0 && s.count <= 0 },
];
