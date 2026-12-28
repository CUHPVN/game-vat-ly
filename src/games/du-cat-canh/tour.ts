import { button, soon, when, type Tour } from '../../tour/types';
import type { DuSim } from './sim';

/** Đu sắp tới đỉnh, tức là gần như đứng lại ở trên cao. */
const top = (s: DuSim): boolean => !s.pumped && Math.abs(s.th) > 0.15 && Math.abs(s.om) < 0.35;
export const TOUR: Tour<DuSim> = [
  { say: 'Đu lên tới đỉnh thì bấm để nhún', at: (s) => (s.mode === 'swing' && s.pumps > 0 ? when(top(s), 640, 330) : null), mark: (s) => s.pumps, done: (s, v) => s.pumps < v.mark },
  { say: 'Mỗi lần tới đỉnh lại bấm một cái', at: (s) => (s.mode === 'swing' && s.pumps > 0 ? when(top(s), 640, 330) : null), done: (s) => s.pumps === 0 || s.mode !== 'swing' },
  { say: 'Đu đang vọt lên phía trước thì bấm Nhảy!', at: (s) => (s.mode !== 'swing' ? null : s.om > 0 && s.th > 0.35 ? button : soon), done: (s) => s.mode !== 'swing' },
  { say: 'Giữ chuột để bung dù, bay được xa hơn', at: (s) => (s.mode === 'fly' && s.p.vy > 0 ? { do: 'giữ', x: 640, y: 380 } : null), done: (s, v) => v.held > 0.3 || s.mode === 'land' },
];
