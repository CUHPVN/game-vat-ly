import { least, move, tap, type At, type Spot, type Tour } from '../../tour/types';
import type { SanAnhSim } from './sim';

/** Chỗ đặt khung ngắm: ngang theo con thú, cao thấp theo khoảng cách của nó. */
const frame = (s: SanAnhSim, snap: boolean): Spot | null => {
  const q = least(s.subjects.filter((z) => !z.gone), (z) => (z.kind === 'chim' ? 5 : z.d));
  if (!q) return null;
  const d = q.kind === 'chim' ? q.d : Math.max(1.12, q.d - q.v * 0.12);
  const y = Math.max(60, Math.min(500, 112 + (((0.05 * d) / (d - 0.05)) * 1000 - 50.1) / 2.4 * 364));
  return (snap && s.sharp(q) > 0.7 && Math.abs(q.x - s.x) < 60 ? tap : move)(q.x, y);
};
const sharp = (s: SanAnhSim): boolean => s.subjects.some((q) => !q.gone && s.sharp(q) > 0.78 && Math.abs(q.x - s.x) < 60);
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: SanAnhSim): At[] => s.subjects.filter((q) => !q.gone).flatMap((q): At[] => [[q.x, 230], [q.x, 290]]);
export const TOUR: Tour<SanAnhSim> = [
  { say: 'Rê khung ngắm vào con thú, rê lên xuống cho hình nét', keep, at: (s) => frame(s, false), done: (s, v) => v.t > 0.8 && sharp(s) },
  { say: 'Khung đổi màu là nét rồi, bấm để chụp', keep, at: (s) => frame(s, true), mark: (s) => s.photos, done: (s, v) => s.photos > v.mark },
];
