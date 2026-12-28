import { least, tap, type At, type Spot, type Tour } from '../../tour/types';
import type { TiemVongMauSim } from './sim';

const pot = (s: TiemVongMauSim): Spot | null => {
  if (s.sent) return null;
  const live = s.guests.filter((g) => !g.gone);
  if (s.paint.length) { const g = live.find((q) => q.kind !== 'doc' && s.paint.every((b, i) => q.bands[i] === b)); return g ? tap(69 + g.bands[s.paint.length] * 91.4, 484) : tap(668, 366); }
  const g = least(live, (q) => q.wait);
  if (!g) return null;
  return g.kind === 'doc' ? tap([150, 370, 590, 810][g.seat] + (g.opts.indexOf(g.ohm) - 1) * 66, 268) : tap(69 + g.bands[0] * 91.4, 484);
};
/** Lời nhắc chừa những chỗ này ra. */
const keep = (): At[] => Array.from({ length: 10 }, (_, i): At => [69 + i * 91.4, 470]);
export const TOUR: Tour<TiemVongMauSim> = [
  { say: 'Khách cần điện trở này. Bấm lọ màu của vòng đầu tiên', keep, at: pot, mark: (s) => s.served, done: (s, v) => s.paint.length > 0 || s.served > v.mark },
  { say: 'Chấm tiếp cho đủ ba vòng màu là giao luôn', keep, at: pot, mark: (s) => s.served, done: (s, v) => s.served > v.mark },
];
