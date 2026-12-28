import { hold, least, move, type Spot, type Tour } from '../../tour/types';
import { type DienBaoSim, MORSE } from './sim';

/** Dấu kế tiếp của chữ đang đánh. */
const next = (s: DienBaoSim): string => { const q = s.lock ?? least(s.ships.filter((z) => !z.away), (z) => z.x); return q ? MORSE[q.word[q.at]]?.[s.code.length] ?? '' : ''; };
const key = (s: DienBaoSim): Spot | null => { const n = next(s); return n ? (s.down && s.held > (n === '.' ? 0.05 : 0.3) ? move : hold)(480, 420) : null; };
const typed = (s: DienBaoSim): number => s.sent * 100 + s.code.length;
export const TOUR: Tour<DienBaoSim> = [
  { say: 'Đánh mã ghi trên tàu: dấu chấm thì bấm nhanh, dấu gạch thì giữ lâu hơn', at: key, mark: typed, done: (s, v) => typed(s) !== v.mark && v.now === 0 },
  { say: 'Đánh hết các dấu là xong một chữ', at: key, mark: (s) => s.sent, done: (s, v) => s.sent > v.mark },
];
