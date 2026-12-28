import { hold, least, move, type At, type Spot, type Tour } from '../../tour/types';
import type { NupBongSim } from './sim';

const NX = 28;
const NY = 14;
const px = (i: number): number => 69 + (i % NX) * 30.4;
const py = (i: number): number => 84 + Math.floor(i / NX) * 30.8;
const memo = new WeakMap<NupBongSim, { until: number; goal: number; path: At[] }>();
/** Lối đi trong bóng tối tới con cá gần nhất, đủ cá rồi thì tới cửa. */
const route = (s: NupBongSim): At[] => {
  const goal = least(s.fish.filter((f) => !f.got), (f) => Math.hypot(f.x - s.x, f.y - s.y)) ?? { x: 900, y: 285 };
  const key = s.room * 1e6 + goal.x * 1000 + goal.y;
  const old = memo.get(s);
  if (old && old.goal === key && s.t < old.until) return old.path;
  const near = (x: number, y: number): number => { let b = 0; let d = 1e9; for (let i = 0; i < NX * NY; i++) { const e = Math.hypot(px(i) - x, py(i) - y); if (e < d && s.free(px(i), py(i), 13)) { d = e; b = i; } } return b; };
  const dist = new Array<number>(NX * NY).fill(1e9);
  const prev: (number | undefined)[] = [];
  const open = [near(goal.x, goal.y)];
  const from = near(s.x, s.y);
  dist[open[0]] = 0;
  while (open.length) {
    let k = 0;
    for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[k]]) k = i;
    const a = open.splice(k, 1)[0];
    if (a === from) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = (a % NX) + dx; const y = Math.floor(a / NX) + dy;
      if (x < 0 || y < 0 || x >= NX || y >= NY) continue;
      const b = y * NX + x;
      if (!s.free(px(b), py(b), 13)) continue;
      const w = dist[a] + 1 + s.lightAt(px(b), py(b)) * 9;
      if (w < dist[b]) { if (dist[b] === 1e9) open.push(b); dist[b] = w; prev[b] = a; }
    }
  }
  const path: At[] = [];
  for (let i: number | undefined = from; i !== undefined && path.length < 90; i = prev[i]) path.push([px(i), py(i)]);
  path.push([goal.x, goal.y]);
  memo.set(s, { until: s.t + 0.3, goal: key, path });
  return path;
};
const lead = (s: NupBongSim): Spot => {
  const path = route(s);
  let to = path[Math.min(1, path.length - 1)];
  for (let i = 2; i < Math.min(9, path.length); i++) {
    const [ax, ay] = path[i];
    let ok = true;
    for (let k = 0; k <= 8 && ok; k++) { const x = s.x + ((ax - s.x) * k) / 8; const y = s.y + ((ay - s.y) * k) / 8; ok = s.free(x, y, 11) && (s.lit > 0.05 || s.lightAt(x, y) < 0.05); }
    if (ok) to = path[i];
  }
  return move(to[0], to[1]);
};
const got = (s: NupBongSim): number => s.room * 100 + s.fish.filter((f) => f.got).length;
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: NupBongSim): At[] => [[s.x, s.y]];
export const TOUR: Tour<NupBongSim> = [
  { say: 'Rê chuột, mèo chạy theo. Đi trong bóng tối tới chỗ con cá', keep, at: lead, mark: got, done: (s, v) => got(s) > v.mark },
  { say: 'Lấy đủ cá rồi chạy ra cửa bên phải', keep, at: lead, mark: (s) => s.room, done: (s, v) => s.room > v.mark },
  { say: 'Bị đèn soi rồi! Giữ chuột để chui vào hộp giấy', keep, at: (s) => (s.lit > 0.05 && s.alarm > 0.3 && s.cover > 0.12 ? hold(s.x, s.y) : null), later: true, done: (_, v) => v.held > 0.3 },
];
