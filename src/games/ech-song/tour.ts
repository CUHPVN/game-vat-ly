import { when, type Tour } from '../../tour/types';
import type { EchSongSim } from './sim';

/** Độ cao của một lá sau `d` giây nữa. */
const lift = (s: EchSongSim, i: number, d: number): number => { const z = s.zone(i); return z.A ? Math.sin(2 * Math.PI * (z.f * (s.t + d - z.t0) - (i - z.from) / z.n)) : 0.35; };
const hop = (s: EchSongSim): boolean => !s.air && s.hold <= 0 && !s.pad(s.at + 1).gone && Math.min(lift(s, s.at + 1, 0.22), lift(s, s.at + 1, 0.57)) > -0.36;
export const TOUR: Tour<EchSongSim> = [
  { say: 'Lá kế nhô lên thì bấm nhanh một cái để nhảy sang', at: (s) => when(hop(s), 520, 430), mark: (s) => s.at, done: (s, v) => s.at > v.mark },
  { say: 'Bấm nhanh là nhảy một lá, giữ lâu hơn là nhảy xa', at: (s) => when(hop(s), 520, 430), mark: (s) => s.at, done: (s, v) => s.at > v.mark + 1 },
];
