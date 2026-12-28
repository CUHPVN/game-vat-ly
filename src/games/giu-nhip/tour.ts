import { drag, type Tour } from '../../tour/types';
import type { GiuNhipSim } from './sim';

const TOP = [500, 300, 200];
const y = (i: number, v: number): number => 486 - (Math.max(0, Math.min(TOP[i], v)) / TOP[i]) * 156;
const lever = (s: GiuNhipSim, i: number, x: number, to: number): ReturnType<typeof drag> => drag([x, y(i, s.want[i])], [x, y(i, to)]);
export const TOUR: Tour<GiuNhipSim> = [
  { say: 'Kéo cần thuỷ điện cho cột màu chạm đường trắng', at: (s) => lever(s, 1, 305, s.net(s.t + 3) - s.out[0] - s.out[2]), done: (s, v) => v.held > 0.4 && Math.abs(s.out[0] + s.out[1] + s.out[2] - s.net(s.t)) < 30 },
  { say: 'Nhiệt điện chậm: thấy đường trắng sắp lên thì đẩy trước', at: (s) => lever(s, 0, 112, s.net(s.t + 8) - 60), done: (_, v) => v.hits > 0 && v.held > 0.5 },
];
