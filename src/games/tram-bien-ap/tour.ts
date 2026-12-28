import { least, move, tap, type At, type Tour } from '../../tour/types';
import type { TramBienApSim } from './sim';

const X = [130, 300, 470, 640, 810];
/** Lời nhắc chừa những chỗ này ra. */
const keep = (): At[] => [[290, 390], [420, 390], [480, 440], [560, 390], [670, 390]];
export const TOUR: Tour<TramBienApSim> = [
  { say: 'Rê chuột trên thanh này tới khi số vôn đúng bằng số nhà đó cần', keep, at: (s) => { const h = s.target; return h && h.slot === s.sel ? move(150 + ((h.need / s.U1) * 100 / 400) * 660, 480) : null; }, mark: (s) => s.served, done: (s, v) => s.served > v.mark },
  { say: 'Bấm vào nhà khác để chuyển dây sang đó', keep, at: (s) => { const h = least(s.houses.filter((q) => !q.gone && q.slot !== s.sel), (q) => q.wait); return h ? tap(X[h.slot], 220) : null; }, mark: (s) => s.sel, later: true, done: (s, v) => s.sel !== v.mark },
];
