import { when, type Tour } from '../../tour/types';
import type { VuonDuSim } from './sim';

const grab = (s: VuonDuSim): boolean => (s.on ? !(s.vx > 0 && Math.atan2(-s.vy, s.vx) > 0.55 && Math.hypot(s.vx, s.vy) > 330) : Boolean(s.aim) && s.vy > -90);
export const TOUR: Tour<VuonDuSim> = [
  { say: 'Giữ chuột để bám cành có vòng trắng', at: (s) => when(grab(s), 520, 400), done: (s, v) => !!s.on && v.held > 0.2 },
  { say: 'Đang vọt lên phía trước thì nhả ra để bay', at: (s) => when(grab(s), 520, 400), done: (s, v) => !s.on && v.now === 0 && v.t > 0.2 },
  { say: 'Bay tới cành sau thì giữ lại để bám', at: (s) => when(grab(s), 520, 400), mark: (s) => s.swings, done: (s, v) => s.swings > v.mark + 1 },
];
