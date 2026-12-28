import { when, type Spot, type Tour } from '../../tour/types';
import type { VuotAiSim } from './sim';

const fly = (s: VuotAiSim): Spot => { const g = s.gates.find((q) => !q.done && q.x > s.x - 40); return when(s.y + s.vy * 0.24 > (g ? s.open(g) : 280), 400, 400); };
export const TOUR: Tour<VuotAiSim> = [
  { say: 'Giữ chuột để bay lên, nhả ra để hạ xuống', at: fly, done: (_, v) => v.taps > 2 && v.held > 0.12 },
  { say: 'Bay theo các ngôi sao để lọt qua cửa', at: fly, mark: (s) => s.passed, done: (s, v) => s.passed > v.mark },
];
