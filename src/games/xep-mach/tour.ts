import { drag, type Spot, type Tour } from '../../tour/types';
import type { XepMachSim } from './sim';

/** Chỗ đặt gần nối được hai cực nhất, nghĩ lại mỗi khi bàn đổi. */
const memo = new WeakMap<XepMachSim, { key: string; spot: Spot | null }>();
const best = (s: XepMachSim): Spot | null => {
  const key = `${s.grid.join('')}|${s.tray.map((p) => (p ? p.cells.join() : '-')).join('|')}`;
  const old = memo.get(s);
  if (old?.key === key) return old.spot;
  const gap = (cells: boolean[]): number => {
    const dist = new Array<number>(64).fill(99); const q: number[] = [];
    for (const r of s.left) if (s.grid[r * 8] !== 3) { dist[r * 8] = cells[r * 8] ? 0 : 1; q.push(r * 8); }
    while (q.length) {
      q.sort((a, b) => dist[a] - dist[b]);
      const i = q.shift() as number; const x = i % 8;
      for (const j of [x > 0 ? i - 1 : -1, x < 7 ? i + 1 : -1, i - 8, i + 8]) { if (j < 0 || j > 63 || s.grid[j] === 3) continue; const d = dist[i] + (cells[j] ? 0 : 1); if (d < dist[j]) { dist[j] = d; q.push(j); } }
    }
    return Math.min(...s.right.map((r) => dist[r * 8 + 7]));
  };
  let top = -Infinity; let spot: Spot | null = null;
  s.tray.forEach((p, i) => {
    if (!p) return;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      if (!s.fits(p, x, y)) continue;
      const cells = s.grid.map((g) => g === 1 || g === 2);
      for (const [a, b] of p.cells) cells[(y + b) * 8 + x + a] = true;
      const v = s.preview(p, x, y) ? 40 : -gap(cells) * 5 - Math.abs(y - 3) * 0.1;
      if (v > top) { top = v; spot = drag([850, [150, 290, 430][i]], [272 + (x + p.w / 2) * 52, 78 + (y + p.h / 2) * 52 + 34]); }
    }
  });
  memo.set(s, { key, spot });
  return spot;
};
const full = (s: XepMachSim): number => s.tray.filter(Boolean).length;
export const TOUR: Tour<XepMachSim> = [
  { say: 'Kéo khối dây thả vào bàn', at: (s) => (s.flash > 0 ? null : best(s)), mark: full, done: (s, v) => full(s) !== v.mark },
  { say: 'Nối cực đỏ bên trái với cực xanh bên phải', at: (s) => (s.flash > 0 ? null : best(s)), done: (s) => s.flash > 0 },
];
