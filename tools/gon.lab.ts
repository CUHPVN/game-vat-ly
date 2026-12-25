import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { GonSim, type Hole, type Stroke } from '../src/games/gon-culong/sim';
import { make } from '../tests/play';
import { DRAFTS } from './holes';
declare const process: { env: Record<string, string | undefined> };

type Node = { x: number; y: number; sign: number; path: Stroke[] };
const N = Number(process.env.PART ?? 0);
const OF = Number(process.env.OF ?? 1);
it('giải các lỗ', () => {
  const out: string[] = [];
  DRAFTS.forEach((d, i) => {
    if (i % OF !== N) return;
    const s = make('gon-culong', GonSim);
    s.course = { ...d, par: 1, sol: [] } as Hole;
    s.start();
    const moves = (sign: number, fine: boolean): Stroke[] => {
      const r: Stroke[] = [];
      const na = fine ? 96 : 48;
      const vs = fine ? [150, 210, 270, 330, 390, 450, 510, 570, 630, 690] : [180, 280, 380, 480, 580, 690];
      for (const g of sign ? [1, -1] : [0]) for (let a = 0; a < na; a++) for (const v of vs) for (const f of g ? (fine ? [-1, 0.2, 0.4, 0.6, 0.8, 1, 1.3, 1.6, 2] : [-1, 0.4, 0.8, 1.3]) : [-1]) r.push({ a: (a / na) * Math.PI * 2, v, sign: g, flip: f });
      return r;
    };
    /** Cú nào lệch tay một chút mà vẫn vào thì chắc ăn hơn. */
    const sure = (p: Node, k: Stroke): number => { let n = 0; for (const da of [-0.024, -0.012, 0, 0.012, 0.024]) for (const dv of [0.97, 1, 1.03]) if (s.trace(p, { ...k, a: k.a + da, v: Math.min(690, k.v * dv) }).end === 'cup') n += 1; return n; };
    /** Các cú trước: lệch tay chút ít mà bóng vẫn dừng gần chỗ cũ thì mới đáng tin. */
    const calm = (path: Stroke[]): number => {
      let at: { x: number; y: number } = { x: d.ball[0], y: d.ball[1] };
      let low = 5;
      for (const k of path) {
        const r = s.trace(at, k);
        low = Math.min(low, [-0.02, -0.01, 0, 0.01, 0.02].filter((e) => { const q = s.trace(at, { ...k, a: k.a + e }); return q.sign === r.sign && Math.hypot(q.x - r.x, q.y - r.y) < 45; }).length);
        at = r;
      }
      return low;
    };
    const seen = new Set<string>();
    let layer: Node[] = [{ x: s.ball.x, y: s.ball.y, sign: 1, path: [] }];
    let sol: Stroke[] | null = null;
    let odds = 0; let plain = 0;
    const coin = new Array<number>(d.coins.length).fill(0);
    for (let depth = 1; depth <= 5 && !sol; depth++) {
      const next: Node[] = [];
      const wins: { p: Node; k: Stroke }[] = [];
      for (const p of layer) {
        const list = moves(p.sign, depth === 1);
        for (const k of list) {
          const r = s.trace(p, k);
          for (const c of r.coins) if (!coin[c]) coin[c] = depth;
          if (r.end === 'cup') { wins.push({ p, k }); if (depth === 1) { odds += 1 / list.length; if (k.flip < 0 && k.sign > 0) plain += 1; } continue; }
          if (r.end === 'water') continue;
          const key = `${Math.round(r.x / 36)},${Math.round(r.y / 36)},${r.sign}`;
          if (seen.has(key)) continue;
          seen.add(key);
          next.push({ x: r.x, y: r.y, sign: r.sign, path: [...p.path, k] });
        }
        if (wins.length > 400) break;
      }
      if (wins.length) {
        const best = wins.filter((_, q) => q % Math.ceil(wins.length / 300) === 0).map((w) => ({ ...w, n: sure(w.p, w.k) - (w.k.flip >= 0 ? 0.5 : 0) + (w.p.path.length ? calm(w.p.path) * 4 : 0) })).sort((a, b) => b.n - a.n)[0];
        // Một gậy mà phải chuẩn từng li thì lấy lời giải hai gậy cho chắc tay
        if (depth === 1 && best.n < 6) { layer = next; continue; }
        sol = [...best.p.path, best.k];
        console.log('KQ', i + 1, d.name, 'ít nhất', depth, 'chắc', best.n, depth === 1 ? `trúng ${(odds * 100).toFixed(2)}% thẳng ${plain}` : `${next.length + layer.length} chỗ`, 'xu', coin.join('/'));
        const need = depth === 1 && (best.n < 9 || odds < 0.006) ? 2 : depth;
        out.push(JSON.stringify({ i, par: need, sol: sol.map((k) => ({ a: +k.a.toFixed(5), v: +k.v.toFixed(0), sign: k.sign, flip: k.flip })) }));
      }
      layer = next;
    }
    if (!sol) console.log('KQ', i + 1, d.name, 'KHÔNG GIẢI ĐƯỢC');
  });
  writeFileSync(`${process.env.OUT}/gon${N}.jsonl`, out.join('\n'));
}, 900000);
