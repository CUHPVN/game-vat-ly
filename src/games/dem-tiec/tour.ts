import { least, tap, type Tour } from '../../tour/types';
import type { DemTiecSim } from './sim';

const room = (i: number): ReturnType<typeof tap> | null => (i < 0 ? null : tap(156 + (i % 4) * 216, i < 4 ? 158 : 352));
/** Phòng đang đòi mà bật thêm vẫn chưa quá sức cầu dao. */
const waiting = (s: DemTiecSim): number => (s.dark > 0 ? -1 : least(s.wants.map((w, i) => ({ w, i })).filter((q) => q.w && !s.on[q.i] && s.load + s.watt[q.i] < s.limit - 200), (q) => q.w?.wait ?? 0)?.i ?? -1);
const count = (s: DemTiecSim): number => s.on.filter(Boolean).length;
/** Đang quá sức cầu dao thì tắt bớt phòng tốn nhiều nhất. */
const over = (s: DemTiecSim): number => (s.load > s.limit && s.dark <= 0 ? least(s.on.map((on, i) => ({ on, i })).filter((q) => q.on), (q) => -s.watt[q.i])?.i ?? -1 : -1);
export const TOUR: Tour<DemTiecSim> = [
  { say: 'Phòng này đang cần điện, bấm để bật', at: (s) => room(waiting(s)), mark: count, done: (s, v) => count(s) > v.mark },
  { say: 'Bật thêm phòng khác, miễn tổng số oát chưa quá vạch của cầu dao', at: (s) => room(waiting(s)), mark: (s) => s.served + count(s), done: (s, v) => s.served + count(s) > v.mark },
  { say: 'Quá sức cầu dao rồi! Bấm để tắt bớt một phòng', at: (s) => room(over(s)), later: true, done: (s) => s.load <= s.limit },
];
