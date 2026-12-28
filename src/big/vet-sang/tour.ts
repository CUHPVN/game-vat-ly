import { type At, button, drag, type Spot, type Tour } from '../../tour/types';
import type { VetSangSim } from './sim';

const run = (s: VetSangSim): boolean => s.part < 3 && s.wait <= 0 && s.clear <= 0 && s.dead <= 0;
/** Kéo ở đâu cũng được, nhưng bàn tay làm mẫu ngay trên núm sẽ xoay. */
const R0: At = [720, 314];
const AMP: At = [858, 314];
const pull = ([x, y]: At, dx: number, dy: number): Spot => drag([x - dx / 2, y - dy / 2], [x + dx / 2, y + dy / 2]);
/** Tên hai núm, sơ đồ mạch, và ô số lúc đang đo. */
const keep = (s: VetSangSim): At[] => [[720, 230], [858, 250], [660, 130], [760, 130], [860, 130], ...(s.part === 3 ? [660, 720, 790, 860].map((x): At => [x, 442]) : [])];
const off = (s: VetSangSim): number => Math.abs(2 ** (1.5 * s.off) - 1);
/** Gần khớp thì kéo ngắn lại, để núm chỉ nhích từng chút. */
const dial = (s: VetSangSim): Spot | null => (s.part === 3 && !s.fixed ? pull(R0, -Math.sign(s.off) * (24 + Math.abs(s.off) * 170), 0) : null);
/** Chỉ tay ở level đầu, và ở level đầu tiên có nút Đảo kênh. Khoá là số thứ tự level, tính từ 0. */
export const TOURS: Readonly<Record<number, Tour<VetSangSim>>> = {
  0: [
    { say: 'Giữ chuột rồi kéo lên cho vệt sáng dài ra, kéo xuống cho ngắn lại', keep, at: (s) => (run(s) ? pull(AMP, 0, s.amp > 0.85 ? 130 : -130) : null), mark: (s) => s.amp, done: (s, v) => Math.abs(s.amp - v.mark) > 0.05 && v.held > 0.2 },
    { say: 'Kéo ngang để xoay vệt sáng, cho đốm chạy qua các tia lửa', keep, at: (s) => (run(s) ? pull(R0, s.knob > 0.6 ? -150 : 150, 0) : null), mark: (s) => s.knob, done: (s, v) => run(s) && Math.abs(s.knob - v.mark) > 0.12 && v.held > 0.2 },
    { say: 'Tới phép đo rồi. Kéo ngang cho vạch nghiêng đúng 45°', keep, at: dial, later: true, done: (s) => s.part === 3 && off(s) < 0.03 },
    { say: 'Đúng 45° rồi, bấm Chốt số', keep, at: (s) => (s.part === 3 && !s.fixed ? (off(s) < 0.045 ? button : dial(s)) : null), later: true, done: (s) => s.fixed > 0 },
  ],
  2: [{ say: 'Bấm Đảo kênh, vệt sáng lật sang hướng kia', keep, at: (s) => (run(s) ? button : null), done: (s, v) => s.inv && v.t > 0.1 }],
};
