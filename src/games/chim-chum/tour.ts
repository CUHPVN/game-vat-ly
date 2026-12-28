import { least, tap, type At, type Spot, type Tour } from '../../tour/types';
import type { ChimChumSim } from './sim';

const birds = (s: ChimChumSim): number[] => s.cells.map((c, i) => (c.bird ? i : -1)).filter((i) => i >= 0);
const net = (s: ChimChumSim, i: number): number => { const r = s.rate(i); return r.body + r.touch + r.wind; };
const T = (s: ChimChumSim, i: number): number => s.cells[i].bird?.T ?? 37;
const at = (s: ChimChumSim, i: number | undefined): Spot | null => (i === undefined ? null : tap(s.cells[i].x, s.cells[i].y));
/** Con sắp cóng nhất, và con đang ấm nhất ở chỗ kín gió. */
const cold = (s: ChimChumSim): number | undefined => least(birds(s), (i) => (T(s, i) - 30) / Math.max(0.01, -net(s, i)));
const warm = (s: ChimChumSim): number | undefined => least(birds(s).filter((i) => i !== s.pick), (i) => -T(s, i) - net(s, i) * 2.5);
const next = (s: ChimChumSim): Spot | null => at(s, s.pick < 0 ? cold(s) : warm(s));
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: ChimChumSim): At[] => s.cells.map((c): At => [c.x, c.y]);
export const TOUR: Tour<ChimChumSim> = [
  { say: 'Bấm con đang lạnh ở ngoài rìa', keep, at: next, mark: (s) => s.swaps, done: (s, v) => s.pick >= 0 || s.swaps > v.mark },
  { say: 'Rồi bấm con đang ấm ở giữa để hai con đổi chỗ', keep, at: next, mark: (s) => s.swaps, done: (s, v) => s.swaps > v.mark },
];
