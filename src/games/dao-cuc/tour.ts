import { when, type Tour } from '../../tour/types';
import type { DaoCucSim } from './sim';

/** Cực đang mang đẩy thuyền ra xa giữa đường thì tới lúc bấm. */
const flip = (s: DaoCucSim): boolean => { const want = (280 - s.y) * 5 - s.vy * 1.35 > 0 ? 1 : -1; return s.pole * s.zoneAt(s.x + 242).up !== want; };
export const TOUR: Tour<DaoCucSim> = [
  { say: 'Bấm chuột để đổi cực, phi thuyền đổi chiều lên xuống', at: (s) => when(flip(s), 420, 330), done: (_, v) => v.taps > 0 },
  { say: 'Sắp chạm ray thì bấm để đổi chiều', at: (s) => when(flip(s), 420, 330), done: (_, v) => v.taps > 2 },
];
