import { when, type At, type Tour } from '../../tour/types';
import type { DanhLuaSim } from './sim';

const load = (s: DanhLuaSim): boolean => s.ph > s.aim + Math.log(1 - 0.84 / s.Imax) * s.tau * s.rps && s.ph < s.aim;
/** Lời nhắc chừa những chỗ này ra. */
const keep = (): At[] => [[430, 390], [530, 390], [480, 340], [480, 440]];
export const TOUR: Tour<DanhLuaSim> = [
  { say: 'Kim tới vạch xanh dương thì giữ chuột để nạp điện', keep, at: (s) => when(load(s), 632, 460), done: (s, v) => v.now > 0.05 && s.I > 0.3 * s.Imax },
  { say: 'Kim chạm vùng xanh lá thì nhả ra để đánh lửa', keep, at: (s) => when(load(s), 632, 460), mark: (s) => s.good, done: (s, v) => s.good > v.mark },
  { say: 'Vòng nào cũng làm lại như thế', keep, at: (s) => when(load(s), 632, 460), mark: (s) => s.good, done: (s, v) => s.good > v.mark + 1 },
];
