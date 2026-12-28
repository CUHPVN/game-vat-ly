import { hold, least, move, type Spot, type Tour } from '../../tour/types';
import type { CauTuSim } from './sim';

const scrap = (s: CauTuSim): Spot | null => {
  const q = least(s.items.filter((i) => i.iron && i.kind !== 'bom' && !i.held && i.x < 700), (i) => Math.abs(i.x - 330));
  return q ? hold(q.x, 415) : null;
};
const got = (s: CauTuSim): boolean => s.items.some((i) => i.held);
export const TOUR: Tour<CauTuSim> = [
  { say: 'Giữ chuột trên đống sắt để bật nam châm', at: scrap, done: got },
  { say: 'Vẫn giữ, kéo sang xe tải', at: (s) => (got(s) ? hold(815, 290) : scrap(s)), done: (s) => got(s) && Math.abs(s.mag.x - 815) < 45 },
  { say: 'Tới xe thì nhả chuột ra', at: () => move(815, 290), done: (s, v) => !got(s) && v.now === 0 },
];
