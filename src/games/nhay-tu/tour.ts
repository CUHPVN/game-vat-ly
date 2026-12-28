import { hold, move, type Tour } from '../../tour/types';
import { NhayTuSim } from './sim';

/** Điện áp cần nạp để nhảy trúng mái nhà kế. */
const enough = (s: NhayTuSim): number => { const q = s.pads[s.cur + 1]; return Math.min(9.4, NhayTuSim.needed(q.x - s.x, q.y - s.pad.y, s.pad.C)); };
export const TOUR: Tour<NhayTuSim> = [
  { say: 'Giữ chuột để nạp điện', at: (s) => (s.mode === 'stand' ? hold(480, 400) : null), done: (s) => s.charging && s.u > enough(s) * 0.9 },
  { say: 'Nhả ra là nhảy. Nạp càng lâu nhảy càng xa', at: (s) => (s.mode === 'stand' ? (s.charging && s.u < enough(s) * 0.98 ? hold(480, 400) : move(480, 400)) : null), done: (s) => s.mode === 'air' },
];
