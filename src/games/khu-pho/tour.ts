import { tap, type Tour } from '../../tour/types';
import type { KhuPhoSim } from './sim';

const dir = (a: number, b: number): number => (b - a === 1 ? 0 : b - a === 8 ? 1 : b - a === -1 ? 2 : 3);
/** Ô đầu tiên trên đường gợi ý còn xoay sai, -1 là đường đã nối xong. */
const wrong = (s: KhuPhoSim): number => {
  if (!s.hint.some((i) => s.grid[i].house)) s.showHint();
  const p = s.hint;
  for (let k = 1; k < p.length; k++) {
    const need = [dir(p[k], p[k - 1]), dir(p[k], p[(k + 1) % p.length])].sort().join();
    const { type, rot } = s.grid[p[k]];
    const has = (type === 'L' ? [(rot + 3) % 4, rot % 4] : rot % 2 ? [1, 3] : [0, 2]).sort().join();
    if (has !== need || s.reversed.has(p[k])) return p[k];
  }
  return -1;
};
const cell = (i: number): ReturnType<typeof tap> => tap(24 + ((i % 8) + 0.5) * 84, 70 + (Math.floor(i / 8) + 0.5) * 84);
export const TOUR: Tour<KhuPhoSim> = [
  { say: 'Bấm vào ô để xoay dây', at: (s) => { const i = wrong(s); return i < 0 ? null : cell(i); }, done: (s, v) => v.hits > 0 || wrong(s) < 0 },
  { say: 'Xoay tiếp cho dây nối thành một vòng qua nhà', at: (s) => { const i = wrong(s); return i < 0 ? null : cell(i); }, done: (s) => wrong(s) < 0 || s.closed },
  { say: 'Dây kín rồi, đóng công tắc', at: (s) => { const i = wrong(s); return i < 0 ? tap(830, 420) : cell(i); }, mark: (s) => s.served, done: (s, v) => s.closed || s.served > v.mark },
];
