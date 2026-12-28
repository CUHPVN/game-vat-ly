import { hold, move, type Tour } from '../../tour/types';
import type { DoSongSim } from './sim';

export const TOUR: Tour<DoSongSim> = [
  { say: 'Rê chuột sang ngang, dò tới chỗ nghe rõ đài', at: (s) => move(s.px(s.sig), 330), done: (s, v) => v.t > 0.5 && Math.abs(s.f - s.sig) < 0.5 },
  { say: 'Trúng đài thì giữ chuột cho mạch nhọn lại, bớt lẫn đài khác', at: (s) => (Math.abs(s.f - s.sig) < 1.4 ? hold : move)(s.px(s.sig + s.sv * 0.09), 330), done: (_, v) => v.held > 1 },
];
