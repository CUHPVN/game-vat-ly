import { hold, move, type Spot, type Tour } from '../../tour/types';
import type { BiBangSim } from './sim';

const memo = new WeakMap<BiBangSim, { key: string; p: ReturnType<BiBangSim['plan']> }>();
const plan = (s: BiBangSim): ReturnType<BiBangSim['plan']> => { const key = `${s.round}/${s.turn}/${s.spin}`; const old = memo.get(s); if (old?.key === key) return old.p; const p = s.plan(0, s.spin); memo.set(s, { key, p }); return p; };
const aim = (s: BiBangSim): number => 290 + Math.tan(plan(s).ang) * 676;
const throwIt = (s: BiBangSim): Spot | null => (s.mode !== 'ngam' || s.wait > 0 ? null : s.charging && s.power >= (plan(s).v - 220) / 480 ? move(772, aim(s)) : hold(772, aim(s)));
export const TOUR: Tour<BiBangSim> = [
  { say: 'Rê chuột để ngắm vào vòng tròn', at: (s) => (s.mode === 'ngam' && s.wait <= 0 ? move(772, aim(s)) : null), done: (_, v) => v.t > 0.9 },
  { say: 'Giữ chuột cho thanh lực chạy lên', at: throwIt, done: (s) => s.charging && s.power > ((plan(s).v - 220) / 480) * 0.85 },
  { say: 'Đủ lực thì nhả ra để ném', at: throwIt, done: (s) => s.mode === 'truot' },
];
