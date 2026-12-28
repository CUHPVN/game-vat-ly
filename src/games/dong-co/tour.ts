import { when, type Tour } from '../../tour/types';
import type { DongCoSim } from './sim';

const up = (s: DongCoSim): boolean => { const k = Math.round(s.th / Math.PI + 0.02); return s.om > 0 && s.th + s.om / 60 >= k * Math.PI && s.th - k * Math.PI < 0.3 && s.torque <= 0.05; };
export const TOUR: Tour<DongCoSim> = [
  { say: 'Khung dây vừa dựng đứng thì bấm để đảo chiều dòng điện', at: (s) => (s.count > 0 || s.after > 0 ? null : when(up(s), 470, 490)), done: (_, v) => v.taps > 0 },
  { say: 'Bấm đúng lúc thì khung quay càng nhanh', at: (s) => (s.count > 0 || s.after > 0 ? null : when(up(s), 470, 490)), done: (_, v) => v.taps > 2 },
];
