import { move, type Spot, type Tour } from '../../tour/types';
import type { TauLuonSim } from './sim';

const rail = (s: TauLuonSim): Spot => {
  const next = s.feats.filter((f) => !f.done && f.x > s.front - 40).sort((a, b) => a.x - b.x);
  const f = next.find((q) => q.kind !== 'sao' && q.kind !== 'pin' && q.x < s.front + 230) ?? next[0];
  let h = 180;
  if (f) h = f.kind === 'nui' ? f.h + 34 : f.kind === 'dam' ? f.h - 78 : f.kind === 'cong' ? f.h * 0.55 : f.h - 20;
  return move(700, 496 - Math.max(20, Math.min(h, s.energyAt(s.front + 60) - 40)));
};
export const TOUR: Tour<TauLuonSim> = [
  { say: 'Rê chuột lên xuống để vẽ đường ray trước mũi tàu', at: rail, done: (_, v) => v.t > 1.2 && v.moved > 60 },
  { say: 'Đi vòng qua núi, chui dưới dầm cầu, và đừng lên chạm vạch cam', at: rail, mark: (s) => s.x, done: (s, v) => s.x > v.mark + 900 },
];
