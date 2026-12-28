import { tap, type Tour } from '../../tour/types';
import type { SanSamSim } from './sim';

const heard = (s: SanSamSim): ReturnType<typeof tap> | null => { const q = s.storms.find((k) => k.state === 'ngam' && k.wait > 0.1); if (!q) return null; const p = s.pos(q); return tap(p.x, p.y); };
export const TOUR: Tour<SanSamSim> = [
  { say: 'Sấm vừa tới! Đếm được mấy giây thì bấm vào vòng số đó', at: heard, mark: (s) => s.caught, done: (s, v) => s.caught > v.mark },
];
