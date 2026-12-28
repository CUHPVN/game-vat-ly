import { hold, least, move, type At, type Spot, type Tour } from '../../tour/types';
import type { VoDapSim } from './sim';

const leak = (s: VoDapSim): Spot | null => {
  const m = s.moles.find((q) => !q.hit);
  const l = least(s.leaks.filter((q) => q.state !== 'bit' && s.press(q.y) > 0), (q) => Math.hypot(q.x - s.x, q.y - s.y) - s.jet(q) * 60);
  const q = m ?? l;
  return q ? (Math.hypot(q.x - s.x, q.y - s.y) < 30 ? hold : move)(q.x, q.y) : null;
};
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: VoDapSim): At[] => [[s.x, s.y]];
export const TOUR: Tour<VoDapSim> = [
  { say: 'Rê chuột tới chỗ nứt, hải ly bơi theo', keep, at: leak, done: (s) => leak(s)?.do === 'giữ' },
  { say: 'Tới nơi thì giữ chuột cho tới khi bịt kín', keep, at: leak, mark: (s) => s.fixed, done: (s, v) => s.fixed > v.mark },
];
