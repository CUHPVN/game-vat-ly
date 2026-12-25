import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { join, SanDienSim, type Move, type Puzzle } from '../src/games/san-dien/sim';
import { make } from '../tests/play';
import { DRAFTS } from './san-dien-drafts';

it('chọn đích cho từng màn', () => {
  const rows = DRAFTS.map((d, n) => {
    const s = make('san-dien', SanDienSim);
    const own = { C: d.C, U: d.U };
    // Bộ số người đặt không đủ sâu thì chỉnh dần mức ban đầu, vẫn giữ tụ rỗng, ổ pin, đất và dáng bộ tụ
    let tries = 0;
    for (let depth = d.d; depth > 0;) {
      if (tries) { d.U = own.U.map((v, i) => (d.fix?.includes(i) || (v === 0 && tries < 200) ? v : s.rng.int(1, 13))); if (tries > 60) d.C = own.C.map((v) => Math.max(1, v + s.rng.int(-1, 2))); }
      if (++tries > 500) { depth -= 1; tries = 0; d.C = own.C; d.U = own.U; }
      s.puzzle = { C: d.C, U: d.U, goals: [[0, 0]], par: depth, path: [], ...(d.fix ? { fix: d.fix } : {}), ...(d.wires ? { wires: d.wires } : {}), ...(d.flip ? { flip: true } : {}) };
      const all = s.explore(d.C, d.U, depth, !!d.flip);
      const nice = (u: number): boolean => u > 0.9 && u < 12 && Math.abs(u * 2 - Math.round(u * 2)) < 1e-6;
      const free = d.C.map((_, i) => i).filter((i) => !d.fix?.includes(i));
      const sets = d.goals === 2 ? free.flatMap((a, k) => free.slice(k + 1).map((b) => [a, b])) : free.map((a) => [a]);
      // Đích nào cần đúng depth bước, và có bao nhiêu trạng thái cuối cùng ăn được
      const best = new Map<string, { g: [number, number][]; d: number; path: Move[]; n: number }>();
      for (const q of all) for (const set of sets) {
        if (!set.every((i) => nice(q.U[i]))) continue;
        const g = set.map((i) => [i, +q.U[i].toFixed(3)] as [number, number]);
        const k = JSON.stringify(g);
        const o = best.get(k);
        if (!o) best.set(k, { g, d: q.d, path: q.path, n: 1 }); else if (q.d === o.d) o.n += 1; else if (q.d < o.d) best.set(k, { g, d: q.d, path: q.path, n: 1 });
      }
      const near = (o: { g: [number, number][] }): number => Math.min(...o.g.map(([i, u]) => Math.min(...all.filter((q) => q.d < depth && Math.abs(q.U[i] - u) > 0.02).map((q) => Math.abs(q.U[i] - u)))));
      const good = [...best.values()].filter((o) => o.d === depth && (!d.flip || o.path.some((m) => m.flip)) && o.g.every(([i, u]) => Math.abs(u - d.U[i]) > 0.4) && (o.g.length < 2 || o.g[0][1] !== o.g[1][1]))
        .sort((a, b) => a.n - b.n || Math.abs(b.g[0][1] % 1) * -1 + Math.abs(a.g[0][1] % 1) || near(b) - near(a));
      if (!good.length) continue;
      const o = good[n % Math.min(3, good.filter((q) => q.n === good[0].n).length)];
      let U = d.U; for (const m of o.path) U = join(d.C, U, m, d.fix);
      if (!o.g.every(([i, u]) => Math.abs(U[i] - u) < 0.01)) throw new Error('lời giải sai');
      const p: Puzzle = { ...s.puzzle, goals: o.g, path: o.path };
      console.log('KQ', n + 1, d.name, `bước ${depth}/${d.d}`, tries > 1 ? `chỉnh C ${d.C} U ${d.U}` : '', 'đích', JSON.stringify(o.g), 'lối cuối', o.n, 'trạng thái', all.length);
      return `  { name: ${JSON.stringify(d.name)}, note: ${JSON.stringify(d.note)}, group: ${JSON.stringify(d.group)}, puzzle: ${JSON.stringify(p)} },`;
    }
    console.log('KQ', n + 1, d.name, 'KHÔNG CÓ ĐÍCH');
    return '';
  });
  writeFileSync('src/games/san-dien/puzzles.ts', `import type { Puzzle } from './sim';\n\n/** Sinh bởi tools/san-dien.lab.ts từ bản thảo tools/san-dien-drafts.ts, đừng sửa tay. */\nexport const PUZZLES: { name: string; note: string; group: string; puzzle: Puzzle }[] = [\n${rows.filter(Boolean).join('\n')}\n];\n`);
}, 300000);
