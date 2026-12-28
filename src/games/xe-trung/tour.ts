import { move, type At, type Tour } from '../../tour/types';
import type { XeTrungSim } from './sim';

const BEST: Record<string, number> = { phang: 0.7, oga: 0.45, gonthua: 1.3, gonday: 0.1, bac: 0.6, cau: 0.7 };
const want = (s: XeTrungSim): number => BEST[s.partAt(s.x + 40).kind] ?? 0.6;
const at = (s: XeTrungSim): ReturnType<typeof move> => move(180 + 600 * ((want(s) - 0.06) / 1.9) ** (1 / 1.6), 400);
/** Lời nhắc chừa những chỗ này ra. */
const keep = (): At[] => [[250, 330], [330, 330], [410, 330]];
export const TOUR: Tour<XeTrungSim> = [
  { say: 'Rê chuột sang trái cho giảm xóc mềm, sang phải cho cứng', keep, at, done: (s, v) => v.t > 1.2 && v.moved > 40 && Math.abs(s.zeta - want(s)) < 0.25 },
  { say: 'Đường đổi thì chỉnh lại theo đường', keep, at, mark: (s) => s.x, done: (s, v) => s.x > v.mark + 700 },
];
