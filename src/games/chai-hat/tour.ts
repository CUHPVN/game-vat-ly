import { hold, move, type Tour } from '../../tour/types';
import type { ChaiHatSim } from './sim';

const idle = (s: ChaiHatSim): boolean => !s.cur || s.playing >= 0 || s.slide > 0;
export const TOUR: Tour<ChaiHatSim> = [
  { say: 'Giữ chuột để rót nước vào chai', at: (s) => (idle(s) ? null : hold(600, 330)), done: (s, v) => s.pouring && v.held > 0.25 },
  { say: 'Nước lên tới vạch thì nhả ra', at: (s) => (idle(s) || !s.cur ? null : s.fill < s.cur.goal - 1.2 ? hold(600, 330) : move(600, 330)), mark: (s) => s.i, done: (s, v) => s.i !== v.mark || (!s.pouring && s.fill > 5) },
];
