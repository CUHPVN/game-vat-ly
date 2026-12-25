import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { GonSim, type Hole, type Stroke } from '../src/games/gon-culong/sim';
import { make } from '../tests/play';
import { DRAFTS } from './holes';
declare const process: { env: Record<string, string | undefined> };

/** Gộp kết quả máy giải, thử nhặt đủ ba xu trong một lượt rồi ghi ra holes.ts. */
it('gộp', () => {
  const got = new Map<number, { par: number; sol: Stroke[] }>();
  for (let p = 0; p < 60; p++) if (existsSync(`${process.env.OUT}/gon${p}.jsonl`)) for (const l of readFileSync(`${process.env.OUT}/gon${p}.jsonl`, 'utf8').split('\n').filter(Boolean)) { const o = JSON.parse(l) as { i: number; par: number; sol: Stroke[] }; got.set(o.i, o); }
  const rows = DRAFTS.map((d, i) => {
    const g = got.get(i);
    if (!g) throw new Error(`thiếu lời giải ${d.name}`);
    const s = make('gon-culong', GonSim);
    s.course = { ...d, par: g.par, sol: g.sol } as Hole;
    s.start();
    let at = { x: s.ball.x, y: s.ball.y, sign: 1 };
    const left = new Set(d.coins.map((_, k) => k));
    let used = 0;
    const list = (sign: number): Stroke[] => { const r: Stroke[] = []; for (const q of sign ? [1, -1] : [0]) for (let a = 0; a < 48; a++) for (const v of [180, 280, 380, 480, 580, 690]) for (const f of q ? [-1, 0.5, 1] : [-1]) r.push({ a: (a / 48) * Math.PI * 2, v, sign: q, flip: f }); return r; };
    while (used < 9 && left.size) {
      let best: { n: number; at: typeof at; coins: number[] } | null = null;
      const mids: (typeof at)[] = [];
      for (const k of list(at.sign)) { const r = s.trace(at, k); if (r.end !== 'rest') continue; const c = r.coins.filter((q) => left.has(q)); mids.push(r); if (c.length > (best?.n ?? 0)) best = { n: c.length, at: r, coins: c }; }
      if (!best) { used += 1; at = mids[(used * 37) % mids.length]; } else { used += 1; at = best.at; best.coins.forEach((q) => left.delete(q)); }
    }
    let home = 0;
    let layer = [at];
    for (let depth = 1; depth <= 3 && !home; depth++) { const next: (typeof at)[] = []; for (const p of layer.slice(0, 60)) for (const k of list(p.sign)) { const r = s.trace(p, k); if (r.end === 'cup') { home = depth; break; } if (r.end === 'rest' && next.length < 400) next.push(r); } layer = next.filter((_, q) => q % 7 === 0); }
    const plan = left.size || !home ? 99 : used + home;
    console.log('KQ', i + 1, d.name, 'chuẩn', g.par, 'nhặt đủ xu', plan);
    const { name, note, group, ...rest } = d;
    return `  { name: ${JSON.stringify(name)}, note: ${JSON.stringify(note)}, group: ${JSON.stringify(group)}, max: ${Math.max(g.par + 4, plan + 2)}, hole: ${JSON.stringify({ ...rest, par: g.par, sol: g.sol })} },`;
  });
  writeFileSync('src/games/gon-culong/holes.ts', `import type { Hole } from './sim';\n\n/** Sinh bởi tools/gon-merge.lab.ts từ bản thảo tools/holes.ts, đừng sửa tay. */\nexport const HOLES: { name: string; note: string; group: string; max: number; hole: Hole }[] = [\n${rows.join('\n')}\n];\n`);
}, 300000);
