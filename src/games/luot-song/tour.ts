import { move, type Tour } from '../../tour/types';
import type { LuotSongSim } from './sim';

const at = (s: LuotSongSim): ReturnType<typeof move> | null => { const q = s.seg; return q ? move(300 + ((q.f - 240) / 280) * 620, 285 - q.a) : null; };
export const TOUR: Tour<LuotSongSim> = [
  { say: 'Rê chuột tới đây: sóng của bạn trùng các chấm vàng', at, done: (s, v) => { const q = s.seg; return !!q && v.t > 0.8 && Math.abs(s.f - q.f) < 14 && Math.abs(Math.abs(s.a) - q.a) < 16; } },
  { say: 'Sang phải thì sóng dày, lên cao thì sóng to. Bám theo các chấm nhé', at, mark: (s) => s.hits, done: (s, v) => s.hits > v.mark + 5 },
];
