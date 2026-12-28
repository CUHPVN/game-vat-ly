import { when, type Tour } from '../../tour/types';
import type { ThaKeoSim } from './sim';

const cut = (s: ThaKeoSim): boolean => {
  const q = s.candy;
  if (!q || q.free || s.swap > 0) return false;
  const p = s.drop(s.pends[q.p], s.t);
  return !p.hit && Math.abs(p.x - s.mouthAt(s.t + p.t)) < s.mouth.half * 0.5;
};
export const TOUR: Tour<ThaKeoSim> = [
  { say: 'Kẹo đung đưa tới chỗ rơi trúng miệng bé thì bấm để cắt dây', at: (s) => (!s.candy || s.candy.free || s.swap > 0 ? null : when(cut(s), 560, 330)), mark: (s) => s.fed, done: (s, v) => s.fed > v.mark },
];
