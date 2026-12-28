import { move, type Tour } from '../../tour/types';
import type { HaiDangSim } from './sim';

export const TOUR: Tour<HaiDangSim> = [
  { say: 'Rê chuột qua lại, đưa nam châm ra vào cuộn dây cho đèn sáng', at: (_, v) => move(480 + Math.sin(v.t * 3.2) * 150, 470), done: (_, v) => v.moved > 900 && v.t > 1.5 },
];
