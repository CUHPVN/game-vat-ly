import type { Sim } from '../src/core/sim';
import { IDLE_INPUT, type Input } from '../src/core/types';
import { TourRun } from '../src/tour/run';
import type { Spot, Tour } from '../src/tour/types';
import { DT } from './play';

export interface Trail { done: number; of: number; secs: number; phase: string; /** Chỗ bàn tay chỉ ra ngoài cảnh chơi. */ off: string[] }
/** Người mới chỉ biết làm đúng theo bàn tay, không hiểu gì về game. Làm vậy mà xong được các bước thì bàn tay chỉ đúng. */
export function follow<S extends Sim>(sim: S, tour: Tour<S>, seconds = 70, fair = false): Trail {
  const run = new TourRun(tour, sim, fair);
  const must = tour.filter((q) => !q.later).length;
  const off: string[] = [];
  let x = 480; let y = 270; let btn = false; let k = 0; let kind = ''; let path: Extract<Spot, { do: 'kéo' }>['path'] = [];
  let i = 0; let len = 36;
  for (; i < seconds / DT && sim.phase === 'playing' && !run.over && run.index < must; i++) {
    if (sim.choice) { sim.choose(Math.max(0, sim.choice.options.findIndex((o) => !o.disabled))); btn = false; continue; }
    const p = run.spot;
    const now = p ? `${run.index}${p.do}` : '';
    if (now !== kind) { kind = now; k = 0; }
    let down = false; let alt = false;
    if (p) {
      for (const [a, b] of p.do === 'kéo' ? p.path : p.do === 'nút' ? [] : [[p.x, p.y]]) if (!(a >= 0 && a <= 960 && b >= 0 && b <= 540)) off.push(`${run.index}: ${a},${b}`);
      if (p.do === 'nút') alt = !p.wait && k % 30 > 8 && k % 30 < 14;
      else if (p.do === 'kéo') {
        // Kéo dài thì lâu hơn, chừng 600 điểm ảnh một giây như tay người
        const c = k % (len + 42);
        if (c === 0) { path = p.path; len = Math.max(24, Math.round(path.slice(1).reduce((s, q, n) => s + Math.hypot(q[0] - path[n][0], q[1] - path[n][1]), 0) / 10)); }
        const legs = path.length - 1; const f = Math.max(0, Math.min(1, (c - 14) / len)) * legs; const j = Math.min(legs - 1, Math.floor(f));
        x = path[j][0] + (path[j + 1][0] - path[j][0]) * (f - j); y = path[j][1] + (path[j + 1][1] - path[j][1]) * (f - j);
        down = c >= 8 && c < len + 22;
      } else {
        x += (p.x - x) * 0.4; y += (p.y - y) * 0.4;
        down = p.do === 'giữ' || (p.do === 'bấm' && k % 36 >= 12 && k % 36 < 17);
      }
    }
    k += 1;
    const input: Input = { ...IDLE_INPUT, x, y, ptrDown: down, btnDown: down, ptrPressed: down && !btn, btnPressed: down && !btn, ptrReleased: !down && btn, btnReleased: !down && btn, altDown: alt, altPressed: alt && k % 30 === 10 };
    if (!sim.thaw()) { sim.update(DT * run.pace, input); run.saw(input, DT); btn = down; }
  }
  return { done: run.index, of: must, secs: Math.round(i * DT), phase: sim.phase, off };
}
