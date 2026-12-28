import { tap, type Spot, type Tour } from '../../tour/types';
import type { BapBenhSim } from './sim';

const W: Record<string, number> = { chuot: 1, meo: 2, cho: 3, lon: 4, gau: 6, voi: 8, bong: -2 };
/** Chỗ đứng làm thanh ít lệch nhất, tính cả con đứng sau. */
const seat = (s: BapBenhSim): Spot | null => {
  if (s.falling > 0 || s.riders.some((r) => !r.on) || !s.line.length) return null;
  const w = W[s.line[0]];
  const w2 = W[s.line[1]] ?? 1;
  let best = -1e9;
  let at = 1;
  for (let c = -6; c <= 6; c++) {
    const d = c - s.piv;
    if (!d) continue;
    const a = s.moment + w * d;
    let k = -Math.abs(a) * 0.5 - (Math.abs(a) > s.limit ? 500 : 0);
    if (a === 0 && s.riders.length) k += 200;
    for (let e = -6; e <= 6; e++) if (e !== s.piv && a + w2 * (e - s.piv) === 0) { k += 60; break; }
    if (k > best) { best = k; at = c; }
  }
  return tap(480 + at * 58, 300);
};
export const TOUR: Tour<BapBenhSim> = [
  { say: 'Bấm vào một chỗ trên thanh để con thú nhảy xuống', at: seat, mark: (s) => s.riders.length, done: (s, v) => s.riders.length > v.mark },
  { say: 'Con sau đứng bên kia. Nhẹ hơn thì đứng xa trục hơn cho cân', at: seat, mark: (s) => s.bal, done: (s, v) => s.bal > v.mark },
];
