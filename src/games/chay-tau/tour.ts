import { drag, type Spot, type Tour } from '../../tour/types';
import type { ChayTauSim } from './sim';

const memo = new WeakMap<ChayTauSim, { key: string; spot: Spot | null }>();
/** Tàu nào chờ thêm một chút thì hết đâm nhau: kéo đường của nó sang phải. */
const fix = (s: ChayTauSim): Spot | null => {
  const c = s.clash[0];
  if (s.hold) return memo.get(s)?.spot ?? null;
  if (!c) return null;
  const key = `${c.a}/${c.b}/${Math.floor(s.t * 2)}`;
  const old = memo.get(s);
  if (old?.key === key) return old.spot;
  let low = Infinity; let spot: Spot | null = null;
  for (const id of [c.a, c.b]) {
    const q = s.trains.find((z) => z.id === id);
    if (!q) continue;
    const n = s.nodes(q);
    for (let k = 0; k < n.length - 1; k++) {
      if (n[k].go < s.t + 1.2 || n[k].at > c.t || s.xOf(n[k].go) > 860) continue;
      for (let w = 0.5; w <= 9; w += 0.5) {
        const wait = [...q.wait]; wait[k] += w;
        const mine = s.nodes(q, wait);
        let bad = 0;
        for (const o of s.trains) if (o !== q) bad += s.crossings([mine, s.nodes(o)], s.t, [0, 1]).filter((z) => z.t < s.t + 15).length;
        const x = s.xOf(n[k].go + 0.35); const y = n[k].y + Math.sign(n[k + 1].y - n[k].y) * q.v * 0.35;
        const cost = bad * 14 + w + (x + w * 40.6 > 930 ? 50 : 0);
        if (cost < low) { low = cost; spot = drag([x, y], [Math.min(930, x + w * 40.6 + 6), y]); }
      }
    }
  }
  memo.set(s, { key, spot });
  return spot;
};
export const TOUR: Tour<ChayTauSim> = [
  { say: 'Hai tàu sắp đâm nhau. Kéo đường này sang phải cho tàu đó chờ', at: fix, done: (s, v) => v.held > 0.3 && !s.hold && !s.clash.length },
];
