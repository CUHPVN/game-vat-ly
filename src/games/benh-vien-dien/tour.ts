import { tap, type Tour } from '../../tour/types';
import type { BenhVienSim } from './sim';

/** Dòng dây đang hỏng, và nút cuối cùng còn điện trên dòng đó. */
const fault = (s: BenhVienSim): { row: number; k: number } | null => {
  if (s.wait > 0 || s.p.volts < 12) return null;
  const row = s.p.rows.findIndex((_, r) => !s.lit(r));
  if (row < 0) return null;
  let k = 0;
  while (k < s.p.rows[row].length - 1 && s.volt(row, k + 1) > 6) k += 1;
  return { row, k };
};
const node = (s: BenhVienSim, d: number): ReturnType<typeof tap> | null => { if (s.p.volts < 12 && s.wait <= 0) return tap(262, 288); const f = fault(s); return f ? tap(s.nodeX(f.row, f.k + d), s.rowY(f.row)) : null; };
export const TOUR: Tour<BenhVienSim> = [
  { say: 'Bấm vào nút tròn để đo: chỗ này còn điện', at: (s) => node(s, 0), done: (s, v) => v.hits > 0 && s.p.volts >= 12 },
  { say: 'Đo nút kế bên: mất điện rồi', at: (s) => node(s, 1), done: (_, v) => v.hits > 0 },
  { say: 'Vậy là đứt ở giữa. Bấm vào khúc đó để hàn', at: (s) => node(s, 0.5), mark: (s) => s.breaks() + s.cured * -99, done: (s, v) => s.breaks() + s.cured * -99 < v.mark },
];
