import { drag, move, type Tour } from '../../tour/types';
import type { LissajousSim } from './sim';

const off = (s: LissajousSim): number => Math.log(s.zNow / s.lock.r0);
const turn = (s: LissajousSim): ReturnType<typeof drag> => { const d = Math.sign(off(s)) * (s.lock.knob === 'f' && s.lock.part === 'L' ? -1 : 1); return drag([480 - d * 90, 330], [480 + d * 130, 330]); };
export const TOUR: Tour<LissajousSim> = [
  { say: 'Giữ chuột rồi kéo ngang để vặn núm', at: (s) => (s.danger > 0.1 ? null : turn(s)), done: (_, v) => v.held > 0.4 && v.moved > 60 },
  { say: 'Vặn tới khi hình trên màn khớp với hình mẫu', at: (s) => (s.danger > 0.1 ? move(480, 330) : turn(s)), done: (s) => Math.abs(off(s)) < s.tol },
  { say: 'Bảo vệ tới! Nhả chuột ra để trốn', at: (s) => (s.danger > 0.1 ? move(480, 330) : null), later: true, done: (s, v) => v.t > 0.5 && !s.on },
];
