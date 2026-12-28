import { move, tap, type Tour } from '../../tour/types';
import type { DoiSim } from './sim';

/** Giữa khe hang ở ngay trước mặt dơi. */
const mid = (s: DoiSim): number => { let a = -99; let b = 999; for (let q = 0; q <= 130; q += 13) { const k = s.colAt(s.x + 250 + q); a = Math.max(a, k.top); b = Math.min(b, k.bot); } return (a + b) / 2; };
export const TOUR: Tour<DoiSim> = [
  { say: 'Rê chuột lên xuống để lượn giữa hang', at: (s) => move(420, mid(s)), done: (_, v) => v.t > 1.5 && v.moved > 50 },
  { say: 'Bấm chuột để kêu, tiếng dội làm hiện vách đá', at: (s) => tap(420, mid(s)), done: (_, v) => v.taps > 0 },
];
