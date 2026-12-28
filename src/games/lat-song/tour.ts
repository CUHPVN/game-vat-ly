import { when, type Tour } from '../../tour/types';
import type { LatSongSim } from './sim';

const low = (s: LatSongSim): boolean => s.wave(s.x + s.speed / 60) < 0;
export const TOUR: Tour<LatSongSim> = [
  { say: 'Sóng xuống dưới vạch thì giữ chuột để lật lên', at: (s) => when(low(s), 480, 430), done: (s, v) => v.now > 0.3 && low(s) },
  { say: 'Sóng lên trên vạch thì nhả ra', at: (s) => when(low(s), 480, 430), done: (s, v) => !low(s) && v.now === 0 && v.t > 0.3 },
  { say: 'Dưới thì giữ, trên thì nhả, cho pin đầy dần', at: (s) => when(low(s), 480, 430), mark: (s) => s.t, done: (s, v) => s.t > v.mark + 3 },
];
