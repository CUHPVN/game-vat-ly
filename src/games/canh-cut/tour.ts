import { when, type Tour } from '../../tour/types';
import type { CanhCutSim } from './sim';

/** Đang xuống dốc, hoặc sắp đáp trúng sườn xuống, thì nên đè người. */
const press = (s: CanhCutSim): boolean => {
  if (!s.air) return s.slope(s.x + 14) > 0.04;
  let { x, y, vy } = s;
  for (let k = 0; k < 90 && y < s.ground(x); k++) { vy += 2700 / 60; y += vy / 60; x += s.vx / 60; }
  return s.slope(x) > 0.18;
};
export const TOUR: Tour<CanhCutSim> = [
  { say: 'Xuống dốc thì giữ chuột để đè người', at: (s) => when(press(s), 560, 400), done: (s, v) => v.now > 0.35 && press(s) },
  { say: 'Lên dốc thì nhả ra để bay', at: (s) => when(press(s), 560, 400), done: (s, v) => s.air && v.now === 0 && v.t > 0.4 },
  { say: 'Cứ thế: xuống thì giữ, lên thì nhả', at: (s) => when(press(s), 560, 400), mark: (s) => s.jumps, done: (s, v) => s.jumps > v.mark },
];
