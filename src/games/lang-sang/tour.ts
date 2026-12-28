import { tap, type Tour } from '../../tour/types';
import type { LangSangSim } from './sim';

export const TOUR: Tour<LangSangSim> = [
  { say: 'Bấm liên tục vào tay quay để có điện', at: () => tap(92, 452), done: (_, v) => v.taps > 4 },
  { say: 'Đủ điện thì bấm vào đây để thắp một căn nhà', at: (s) => (s.e >= s.cost(0) ? tap(780, 92) : tap(92, 452)), mark: (s) => s.has.nha, done: (s, v) => s.has.nha > v.mark },
];
