import { type Spot, tap, type Tour } from '../../tour/types';
import { type Level, move, solve } from './rules';
import type { BaGiongSim } from './sim';

const memo = new WeakMap<BaGiongSim, { key: string; go: { cell: number; push: boolean } | null }>();
/** Việc kế tiếp trên đường giải: đi tới ô đứng đẩy, hoặc đẩy hộp sát bên. */
const next = (s: BaGiongSim): { cell: number; push: boolean } | null => {
  if (s.won) return null;
  const key = `${s.level}/${s.s.me}/${s.s.at.join()}/${s.s.open}`;
  const old = memo.get(s);
  if (old?.key === key) return old.go;
  const now: Level = { ...s.lv, start: s.s.me, boxes: s.lv.boxes.map((b, i) => ({ kind: b.kind, cell: s.s.at[i] })) };
  const r = solve(now, {}, 40_000);
  let go: { cell: number; push: boolean } | null = null;
  if (r.pushes > 0 && 'path' in r) {
    let at = { ...s.s };
    for (const d of r.path) {
      const n = move(s.lv, at, d);
      if (!n) break;
      if (n.pushed >= 0) { go = at.me === s.s.me ? { cell: at.at[n.pushed], push: true } : { cell: at.me, push: false }; break; }
      at = n;
    }
  }
  memo.set(s, { key, go });
  return go;
};
const point = (s: BaGiongSim): Spot | null => { const q = next(s); return q && s.stepT >= 1 ? tap(...s.at(q.cell)) : null; };
/** Chỉ tay ở hai level đầu. Khoá là số thứ tự level, tính từ 0. */
export const TOURS: Readonly<Record<number, Tour<BaGiongSim>>> = {
  0: [{ say: 'Bấm vào cái hộp sát bên để đẩy nó (hoặc phím mũi tên)', at: point, mark: (s) => s.pushes, done: (s, v) => s.pushes > v.mark }],
  1: [
    { say: 'Bấm vào ô trống, nhân vật tự đi tới đó', at: point, done: (s) => next(s)?.push !== false },
    { say: 'Đứng sát hộp rồi thì bấm vào hộp để đẩy', at: point, mark: (s) => s.pushes, done: (s, v) => s.pushes > v.mark },
    { say: 'Đẩy nhầm thì bấm Lùi lại ở phía trên. Giờ đẩy tiếp cho loa kêu', at: point, done: (s) => s.won > 0 },
  ],
};
