import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { type Board, ChayTauSim, G, type Train } from '../src/games/chay-tau/sim';
import { SeededRng } from '../src/core/rng';
import { make } from '../tests/play';

/**
 * Thợ dựng màn sa bàn. Mỗi màn có một ý (ga nào, tàu loại nào, luật gì), máy chỉ dò giờ khởi hành
 * sao cho lời giải ngắn nhất nằm trong khoảng mong muốn và cách sửa "thấy đâu vá đó" thì tốn hơn.
 * Chạy: npx vitest run --config tools/vitest.levels.ts
 */
export interface Solved { par: number; waits: number[][]; greedy: number; seen: number }
export function solve(b: Board): Solved | null {
  const s = make('chay-tau', ChayTauSim, 1);
  s.board = { ...b, par: 0 };
  s.start();
  const base: Train[] = s.trains;
  type St = { w: number[][]; c: number };
  const clash = (w: number[][]) => {
    const n = base.map((q, i) => s.nodes(q, w[i]));
    let best: { t: number; a: number; b: number } | null = null;
    for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) { const m = s.meet(n[i], n[j], 0); if (m && (!best || m.t < best.t)) best = { t: m.t, a: i, b: j }; }
    if (best) return best;
    return null;
  };
  const late = (w: number[][]): boolean => base.some((q, i) => { const n = s.nodes(q, w[i]); return q.due !== undefined && n[n.length - 1].at > q.due + 0.04; });
  const grow = (st: St): St[] => {
    const c = clash(st.w);
    if (!c) return [];
    const out: St[] = [];
    for (const [x, o] of [[c.a, c.b], [c.b, c.a]]) {
      if (base[x].lock) continue;
      const other = s.nodes(base[o], st.w[o]);
      const n = s.nodes(base[x], st.w[x]);
      for (let k = 0; k < n.length - 1 && n[k].at < c.t + 0.5; k++) for (let d = 0.25; d <= 9; d += 0.25) {
        const w = st.w.map((r) => [...r]);
        w[x][k] += d;
        const m = s.meet(s.nodes(base[x], w[x]), other, 0);
        if (m && m.t < c.t + 1.2) continue;
        if (!late(w)) out.push({ w, c: st.c + d });
        break;
      }
    }
    return out;
  };
  const start: St = { w: base.map((q) => [...q.wait]), c: 0 };
  if (late(start.w)) return null;
  // Sửa "thấy đâu vá đó"
  let g: St | undefined = start;
  for (let i = 0; g && i < 30; i++) { if (!clash(g.w)) break; g = grow(g).sort((p, q) => p.c - q.c)[0]; }
  const greedy = g && !clash(g.w) ? g.c : 99;
  const open: St[] = [];
  // Đống nhị phân: lấy ra cách xếp rẻ nhất trước
  const put = (x: St): void => { let i = open.push(x) - 1; while (i > 0) { const p = (i - 1) >> 1; if (open[p].c <= open[i].c) break; [open[p], open[i]] = [open[i], open[p]]; i = p; } };
  const take = (): St => { const top = open[0]; const end = open.pop() as St; if (open.length) { open[0] = end; let i = 0; for (;;) { const l = i * 2 + 1; if (l >= open.length) break; const m = l + 1 < open.length && open[l + 1].c < open[l].c ? l + 1 : l; if (open[i].c <= open[m].c) break; [open[m], open[i]] = [open[i], open[m]]; i = m; } } return top; };
  put(start);
  const seen = new Set<string>();
  while (open.length && seen.size < (process.env.GOP ? 20000 : 1200)) {
    const st = take();
    const key = st.w.map((r) => r.join()).join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    if (!clash(st.w)) {
      // Kiểm lại bằng luật đầy đủ, kể cả ga hết đường
      s.trains = base.map((q, i) => ({ ...q, wait: st.w[i] }));
      const jam = s.crowded().length > 0;
      s.trains = base;
      if (jam) continue;
      return { par: st.c, waits: st.w, greedy, seen: seen.size };
    }
    grow(st).forEach(put);
  }
  return null;
}

type T = [k: number, dir: 1 | -1, extra?: Partial<Board['trains'][number]>];
interface Idea { g: string; name: string; note: string; st: number[]; closed?: number[]; t: T[]; par: [number, number]; trap?: number; span?: number }
const A = [0, 2, 3, 5, 6]; const B = [0, 1, 3, 6]; const C = [0, 3, 6]; const D = [0, 1, 2, 4, 5, 6]; const E = [0, 1.5, 3, 4.5, 6]; const F = [0, 2, 4, 6];
const IDEAS: Idea[] = [
  { g: 'Gặp nhau ở ga', name: 'Một ga giữa', note: 'Hai tàu, một chỗ tránh', st: C, t: [[1, 1], [1, -1]], par: [0.5, 2.5] },
  { g: 'Gặp nhau ở ga', name: 'Ai chờ rẻ hơn', note: 'Cho tàu gần ga chờ thì rẻ hơn', st: F, t: [[1, 1], [1, -1]], par: [1, 2.5] },
  { g: 'Gặp nhau ở ga', name: 'Bám đuôi', note: 'Tàu nhanh chạy sau tàu chậm', st: F, t: [[0, 1], [2, 1]], par: [0.5, 3] },
  { g: 'Gặp nhau ở ga', name: 'Một đi hai về', note: 'Chờ một lần, tránh được cả hai', st: F, t: [[1, 1], [1, -1], [1, -1]], par: [1.5, 5] },
  { g: 'Gặp nhau ở ga', name: 'Quãng dài', note: 'Ga nằm lệch, quãng dưới rất dài', st: B, t: [[1, 1], [1, -1], [1, 1]], par: [1.5, 6] },
  { g: 'Gặp nhau ở ga', name: 'Bắt chéo', note: 'Hai cặp ngược chiều', st: A, t: [[1, 1], [1, -1], [1, 1], [1, -1]], par: [2, 7], trap: 1.1 },
  { g: 'Gặp nhau ở ga', name: 'Chậm chân', note: 'Tàu chợ ì ạch giữa bầy tàu khách', st: A, t: [[0, 1], [1, -1], [1, 1], [1, -1]], par: [2, 8], trap: 1.1 },
  { g: 'Gặp nhau ở ga', name: 'Năm tàu một buổi', note: 'Vá chỗ này thì hở chỗ kia', st: A, t: [[1, 1], [1, -1], [1, 1], [1, -1], [1, 1]], par: [3, 10], trap: 1.15 },
  { g: 'Tàu tốc hành', name: 'Nhường đường', note: 'Tàu tốc hành không chờ ai', st: F, t: [[2, 1, { lock: true }], [1, -1]], par: [0.5, 3] },
  { g: 'Tàu tốc hành', name: 'Đừng cản mũi', note: 'Tránh sang bên cho tàu sau vượt', st: F, t: [[0, 1], [2, 1, { lock: true }]], par: [1, 4] },
  { g: 'Tàu tốc hành', name: 'Kẹp giữa', note: 'Tốc hành cả hai chiều', st: A, t: [[2, 1, { lock: true }], [1, 1], [2, -1, { lock: true }]], par: [1, 6] },
  { g: 'Tàu tốc hành', name: 'Hai tàu nép một ga', note: 'Ga có ba đường, dùng cho hết', st: F, t: [[1, 1], [1, -1], [2, 1, { lock: true }]], par: [2, 7] },
  { g: 'Tàu tốc hành', name: 'Chọn ga nép', note: 'Ga gần nhất chưa chắc rẻ nhất', st: D, t: [[0, 1], [1, -1], [2, 1, { lock: true }], [1, -1]], par: [2, 8], trap: 1.1 },
  { g: 'Tàu tốc hành', name: 'Hai chuyến gấp', note: 'Hai tốc hành nối đuôi', st: A, t: [[1, -1], [2, 1, { lock: true }], [1, -1], [2, 1, { lock: true }]], par: [2, 9], trap: 1.1 },
  { g: 'Tàu tốc hành', name: 'Tàu chợ khổ', note: 'Ai cũng vượt tàu chợ', st: D, t: [[0, 1], [2, 1, { lock: true }], [2, -1, { lock: true }], [1, 1]], par: [2, 9] },
  { g: 'Tàu tốc hành', name: 'Giờ vàng', note: 'Năm tàu, hai tốc hành', st: D, t: [[1, 1], [1, -1], [2, 1, { lock: true }], [1, -1], [2, -1, { lock: true }]], par: [3, 16], trap: 1.05 },
  { g: 'Ga đang sửa', name: 'Mất một ga', note: 'Ga đang sửa chỉ còn một đường, không tránh nhau được', st: F, closed: [1], t: [[1, 1], [1, -1]], par: [0.5, 4] },
  { g: 'Ga đang sửa', name: 'Đi vòng ý nghĩ', note: 'Chỗ tránh tiện nhất đã đóng', st: E, closed: [2], t: [[1, 1], [1, -1], [1, -1]], par: [2, 7] },
  { g: 'Ga đang sửa', name: 'Chờ từ đầu', note: 'Đôi khi đừng khởi hành vội', st: E, closed: [1, 3], t: [[1, 1], [1, -1], [1, 1]], par: [2, 8] },
  { g: 'Ga đang sửa', name: 'Nút cổ chai', note: 'Hai ga liền nhau cùng đóng', st: D, closed: [2, 3], t: [[1, 1], [1, -1], [1, 1], [1, -1]], par: [3, 12], trap: 1.05 },
  { g: 'Ga đang sửa', name: 'Tốc hành qua công trường', note: 'Dọn đường từ sớm', st: D, closed: [3], t: [[0, 1], [2, -1, { lock: true }], [1, 1]], par: [1.5, 9] },
  { g: 'Ga đang sửa', name: 'Chỉ còn hai đầu', note: 'Giữa đường không có chỗ tránh', st: C, closed: [1], t: [[1, 1], [1, -1], [1, 1]], par: [3, 14] },
  { g: 'Ga đang sửa', name: 'Đoàn dài', note: 'Cho cả tốp cùng chiều đi trước', st: E, closed: [2], t: [[1, 1], [1, 1], [1, -1], [1, -1]], par: [3, 18], trap: 1.05 },
  { g: 'Ga đang sửa', name: 'Công trường kín', note: 'Tốc hành, tàu chợ và hai ga đóng', st: D, closed: [1, 4], t: [[0, 1], [1, -1], [2, 1, { lock: true }], [1, -1], [1, 1]], par: [4, 16], trap: 1.05 },
  { g: 'Đúng hẹn', name: 'Kịp giờ', note: 'Cờ hẹn: tàu phải về trước vạch cờ', st: F, t: [[1, 1, { due: 0 }], [1, -1]], par: [0.5, 4] },
  { g: 'Đúng hẹn', name: 'Ghé lấy hàng', note: 'Tàu phải đỗ đủ phút để lấy hàng', st: F, t: [[1, 1, { stop: [1, 2] }], [1, -1]], par: [0.25, 4] },
  { g: 'Đúng hẹn', name: 'Tận dụng lúc đỗ', note: 'Đằng nào cũng đỗ, tránh luôn ở đó', st: A, t: [[1, 1, { stop: [2, 3] }], [1, -1], [1, -1]], par: [0.5, 5], trap: 1.1 },
  { g: 'Đúng hẹn', name: 'Hai đầu cùng gấp', note: 'Hai tàu ngược chiều đều có hẹn', st: A, t: [[1, 1, { due: 0 }], [1, -1, { due: 0 }], [0, 1]], par: [1, 7] },
  { g: 'Đúng hẹn', name: 'Hàng nặng', note: 'Tàu chợ đỗ lâu, tàu sau phải vượt', st: E, t: [[0, 1, { stop: [2, 3] }], [1, 1], [1, -1, { due: 0 }]], par: [1, 7] },
  { g: 'Đúng hẹn', name: 'Hẹn sát nút', note: 'Chờ thêm nửa phút là trễ', st: A, t: [[1, 1, { due: 0 }], [1, -1], [1, 1], [1, -1, { due: 0 }]], par: [2, 9], trap: 1.1 },
  { g: 'Đúng hẹn', name: 'Chợ phiên', note: 'Hai tàu cùng ghé một ga', st: E, t: [[1, 1, { stop: [2, 2] }], [1, -1, { stop: [2, 2] }], [2, 1, { lock: true }]], par: [1, 8] },
  { g: 'Đúng hẹn', name: 'Thư khẩn', note: 'Tốc hành, lấy hàng và giờ hẹn', st: D, t: [[1, 1, { stop: [2, 2] }], [2, -1, { lock: true }], [1, -1, { due: 0 }], [1, 1]], par: [2, 10], trap: 1.05 },
  { g: 'Trực đêm giao thừa', name: 'Vào ca', note: 'Năm tàu, đủ loại', st: D, t: [[1, 1], [1, -1], [1, 1], [2, -1], [1, 1]], par: [3, 18], trap: 1.02, span: 5 },
  { g: 'Trực đêm giao thừa', name: 'Đường trơn', note: 'Một ga đóng, bốn tàu', st: D, closed: [2], t: [[1, 1], [1, -1], [1, 1], [2, -1]], par: [3, 20], trap: 1.02, span: 4.5 },
  { g: 'Trực đêm giao thừa', name: 'Quà Tết', note: 'Ba tàu ghé lấy hàng', st: D, t: [[1, 1, { stop: [1, 2] }], [1, -1, { stop: [4, 2] }], [0, 1, { stop: [3, 2] }], [1, -1]], par: [2, 12], trap: 1.05 },
  { g: 'Trực đêm giao thừa', name: 'Về trước giao thừa', note: 'Bốn tàu, ba lời hẹn', st: A, t: [[1, 1, { due: 0 }], [1, -1, { due: 0 }], [1, 1, { due: 0 }], [1, -1]], par: [2, 14], trap: 1.02 },
  { g: 'Trực đêm giao thừa', name: 'Pháo hoa', note: 'Hai tốc hành cắt nhau giữa đoàn tàu chợ', st: D, t: [[0, 1], [1, -1], [2, 1, { lock: true }], [2, -1, { lock: true }]], par: [2, 18], trap: 1.02 },
  { g: 'Trực đêm giao thừa', name: 'Một ga duy nhất', note: 'Năm tàu và một chỗ tránh', st: C, t: [[1, 1], [1, -1], [1, 1], [1, -1], [1, 1]], par: [5, 20], trap: 1.05 },
  { g: 'Trực đêm giao thừa', name: 'Chuyến cuối năm', note: 'Mọi luật cùng lúc', st: D, closed: [3], t: [[1, 1, { stop: [2, 2] }], [2, -1, { lock: true }], [1, 1], [1, -1, { due: 0 }], [0, 1]], par: [4, 18], trap: 1.05 },
  { g: 'Trực đêm giao thừa', name: 'Trưởng ga', note: 'Sáu tàu. Chúc may mắn', st: E, t: [[1, 1], [1, -1], [2, 1, { lock: true }], [1, -1], [1, 1], [1, 1]], par: [3, 30], trap: 1.01, span: 5.5 },
];

it('dựng bộ màn sa bàn', () => {
  // Chia phần để chạy song song: PART=0 OF=4. Màn nào có rồi thì giữ, xoá tệp trong test-results/sa-ban để dò lại
  const part = Number(process.env.PART ?? 0); const of = Number(process.env.OF ?? 1);
  const dir = 'test-results/sa-ban';
  mkdirSync(dir, { recursive: true });
  const log: string[] = [];
  const t0 = Date.now();
  IDEAS.forEach((idea, no) => {
    if (no % of !== part || existsSync(`${dir}/${no}.json`) || Date.now() - t0 > 50000) return;
    const rng = new SeededRng(20260101 + no * 97);
    let best: { b: Board; r: Solved; f: number } | null = null;
    const span = idea.span ?? 1.2 + idea.t.length * 1.15;
    for (let i = 0; i < 260 && !(best && best.f > 0.999 && i > 60); i++) {
      const at = idea.t.map((_, k) => Math.round((k === 0 ? rng.range(0, 1.5) : rng.range(0, span)) * 4) / 4);
      // Cùng chiều thì phải rời ga cách nhau
      if (idea.t.some((p, a) => idea.t.some((q, b) => b > a && p[1] === q[1] && Math.abs(at[a] - at[b]) < 1.25))) continue;
      const mk = (due: (number | undefined)[]): Board => ({ st: idea.st, closed: idea.closed, trains: idea.t.map(([k, dir, x], j) => ({ k, dir, at: at[j], ...x, ...(x?.due !== undefined ? { due: due[j] } : {}) })), par: 0 });
      // Chưa có giờ hẹn thì giải trước, rồi đặt cờ sát ngay sau lời giải
      const free = solve(mk(idea.t.map((q) => (q[2]?.due !== undefined ? 60 : undefined))));
      if (!free) continue;
      let r = free; let b = mk(idea.t.map(() => 60));
      if (idea.t.some((q) => q[2]?.due !== undefined)) {
        const s = make('chay-tau', ChayTauSim, 1); s.board = b; s.start();
        const due = s.trains.map((q, j) => { const n = s.nodes(q); return Math.round((n[n.length - 1].at + (j === 0 ? 0.3 : 0.9)) * 2) / 2; });
        b = mk(due);
        const again = solve(b);
        if (!again) continue;
        r = again;
      } else b = mk([]);
      const s = make('chay-tau', ChayTauSim, 1); s.board = b; s.start();
      const end = Math.max(...s.trains.map((q, j) => { const n = s.nodes(q, r.waits[j]); return n[n.length - 1].at; }));
      if (end > G.sec - 0.4 || r.par < idea.par[0] || r.par > idea.par[1]) continue;
      const trap = r.greedy / Math.max(0.5, r.par);
      const f = Math.min(1, idea.trap ? (trap - 1) / (idea.trap - 1) : 1);
      if (!best || f > best.f || (f === best.f && r.seen > best.r.seen)) best = { b, r, f };
    }
    if (!best) { log.push(`!! ${no + 1} ${idea.name}: không tìm được`); return; }
    best.b.par = best.r.par;
    log.push(`${no + 1} ${idea.name}: par ${best.r.par}, vá mò ${best.r.greedy}, xét ${best.r.seen}, đạt ý ${best.f.toFixed(2)}`);
    writeFileSync(`${dir}/${no}.json`, JSON.stringify(best.b));
  });
  console.log('KQ\n' + log.map((l) => 'KQ ' + l).join('\n'));
  const have = IDEAS.map((_, i) => `${dir}/${i}.json`);
  console.log(`KQ có ${have.filter((h) => existsSync(h)).length}/${IDEAS.length} màn`);
  if (process.env.GOP !== '1') return;
  // Giải lại lần cuối bằng luật hiện hành, mốc sao luôn khớp với luật của game
  const out = IDEAS.flatMap((idea, i) => {
    if (!existsSync(have[i])) return [];
    const b = JSON.parse(readFileSync(have[i], 'utf8')) as Board;
    const r = solve(b);
    return r ? [`  { group: ${JSON.stringify(idea.g)}, name: ${JSON.stringify(idea.name)}, note: ${JSON.stringify(idea.note)}, board: ${JSON.stringify({ ...b, par: r.par, sol: r.waits })} },`] : [];
  });
  writeFileSync('src/games/chay-tau/boards.ts', `// Sinh bởi tools/sa-ban.lab.ts, đừng sửa tay. par là lời giải ngắn nhất máy tìm được.\nimport type { Board } from './sim';\n\nexport const BOARDS: { group: string; name: string; note: string; board: Board }[] = [\n${out.join('\n').replaceAll('"', "'").replace(/'(\w+)':/g, '$1: ').replaceAll(",'", ", '")}\n];\n`);
}, 300000);
