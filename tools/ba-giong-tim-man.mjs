// Tìm màn cho Ba Giọng: sinh ngẫu nhiên theo ý của từng màn rồi để bộ giải chọn.
// Chạy: node tools/ba-giong-tim-man.mjs <tên ý> [số giây] [hạt giống]
import { parse, solve, replay, listen, DX, DY } from '../src/big/ba-giong/rules.ts';

const [, , id, secs = '30', seed0 = '1'] = process.argv;
let s = Number(seed0) * 7919 + 13;
const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (l) => l[Math.floor(rnd() * l.length)];

/** Ý của từng màn. par = [ít nhất, nhiều nhất] lần đẩy; tank = phải cần luật song song; trap = quên luật song song thì tưởng dễ hơn. */
export const SPECS = {
  chon: { w: 8, h: 7, walls: [2, 5], beams: 1, wants: [6], boxes: 'cl', par: [4, 7], spare: true },
  hai: { w: 9, h: 7, walls: [3, 7], beams: 2, wants: [3, 6], boxes: 'cl', par: [6, 9] },
  su: { w: 9, h: 8, walls: [3, 7], join: true, emit: [7, 4], wants: [3], boxes: 'ls', par: [6, 12] },
  ket1: { w: 10, h: 8, walls: [4, 9], beams: 3, wants: [3, 6, 6], boxes: 'ccl', par: [9, 18] },
  noi: { w: 8, h: 7, walls: [1, 5], beams: 1, wants: [2], boxes: 'cl', par: [4, 7] },
  xa: { w: 9, h: 7, walls: [4, 9], beams: 1, mirrors: 1, wants: [2], boxes: 'cl', par: [6, 11], far: true },
  cheo: { w: 9, h: 8, walls: [3, 8], beams: 2, wants: [3, 3], boxes: 'l', par: [8, 14], cross: true },
  cheo2: { w: 9, h: 8, walls: [3, 8], beams: 2, wants: [2, 3], boxes: 'cl', par: [9, 16], cross: true },
  ket2: { w: 10, h: 8, walls: [4, 9], beams: 2, mirrors: 1, wants: [2, 6], boxes: 'ccl', par: [11, 22] },
  song: { w: 8, h: 7, walls: [1, 5], beams: 1, wants: [5], boxes: 'cl', par: [4, 7], tank: true },
  vuong: { w: 9, h: 8, walls: [3, 8], beams: 2, wants: [3, 6], boxes: 'cl', par: [7, 16], trap: true },
  doi: { w: 9, h: 8, walls: [3, 8], beams: 2, wants: [2, 5], boxes: 'cl', par: [8, 16], tank: true },
  mot: { w: 10, h: 8, walls: [2, 7], beams: 1, wants: [1], boxes: 'cll', par: [8, 16], tank: true },
  bong: { w: 10, h: 8, walls: [2, 7], beams: 2, wants: [4, 6], boxes: 'ccl', par: [9, 24], tank: true },
  bong2: { w: 10, h: 8, walls: [2, 7], beams: 2, wants: [4, 3], boxes: 'ccl', par: [9, 24], tank: true },
  cua: { w: 11, h: 7, walls: [2, 6], beams: 2, part: true, wants: [3, 6], door: [0], boxes: 'cl', par: [5, 9] },
  cua2: { w: 11, h: 8, walls: [2, 6], beams: 2, part: true, wants: [3, 2], door: [0], boxes: 'cll', par: [11, 24] },
  nhanh: { w: 10, h: 8, walls: [2, 7], beams: 1, half: 1, wants: [3, 6], boxes: 'cl', par: [8, 14] },
  nhanh2: { w: 10, h: 8, walls: [2, 7], beams: 1, half: 1, wants: [2, 5], boxes: 'cl', par: [6, 20], tank: true },
  nhanh3: { w: 10, h: 8, walls: [2, 7], beams: 1, half: 1, wants: [5, 6], boxes: 'ccl', par: [8, 24], tank: true },
  ket4: { w: 12, h: 8, walls: [2, 6], beams: 2, part: true, wants: [5, 2], door: [0], boxes: 'ccll', par: [14, 30], tank: true },
  baloa: { w: 10, h: 8, walls: [2, 8], trio: true, wants: [1, 4, 2], boxes: 'cl', par: [8, 24], tank: true },
};

function make(sp) {
  const { w, h } = sp;
  const g = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.')));
  const free = () => { for (let k = 0; k < 60; k++) { const x = int(1, w - 2); const y = int(1, h - 2); if (g[y][x] === '.') return [x, y]; } return null; };
  let px = 0;
  const raw = { name: '', map: [], ...(sp.emit ? { emit: sp.emit } : {}) };
  if (sp.part) {
    px = int(4, w - 5);
    for (let y = 1; y < h - 1; y++) g[y][px] = '#';
    g[int(1, h - 2)][px] = 'A';
    raw.doors = { A: sp.door };
  }
  if (sp.join) {
    const rx = int(4, w - 3); const ry = int(2, h - 3);
    g[ry][rx] = String(sp.wants[0]);
    g[ry][0] = '>'; if (rnd() < 0.5) g[0][rx] = 'v'; else g[h - 1][rx] = '^';
  } else if (sp.trio) {
    // Hai đường nằm sát nhau và một đường dọc cắt ngang: chỗ cặp hộp phải đứng
    const y = int(2, h - 4); const x = int(3, w - 4); const up = rnd() < 0.5; const l = rnd() < 0.5;
    g[y][l ? 0 : w - 1] = l ? '>' : '<'; g[y][l ? w - 1 : 0] = '1';
    g[y + 1][l ? 0 : w - 1] = l ? '>' : '<'; g[y + 1][l ? w - 1 : 0] = '4';
    g[up ? h - 1 : 0][x] = up ? '^' : 'v'; g[up ? 0 : h - 1][x] = '2';
    raw.emit = up ? [3, 6, 7] : [7, 3, 6];
    for (let i = 0, n = int(...sp.walls); i < n; i++) { const c = free(); if (c && c[1] !== y && c[1] !== y + 1 && c[0] !== x) g[c[1]][c[0]] = '#'; }
  } else {
    for (let i = 0; i < (sp.mirrors ?? 0); i++) { const c = free(); if (!c) return null; g[c[1]][c[0]] = pick(['/', '\\']); }
    for (let i = 0; i < (sp.half ?? 0); i++) { const c = free(); if (!c) return null; g[c[1]][c[0]] = pick(['x', 'z']); }
    const used = new Set();
    for (let i = 0; i < sp.beams; i++) {
      const side = int(0, 3);
      // Chừa một ô sát góc để hộp không kẹt ngay
      const [x, y] = side === 0 ? [0, int(1, h - 2)] : side === 1 ? [int(1, w - 2), 0] : side === 2 ? [w - 1, int(1, h - 2)] : [int(1, w - 2), h - 1];
      if (used.has(`${x},${y}`)) return null;
      used.add(`${x},${y}`);
      g[y][x] = '>v<^'[side];
    }
  }
  if (!sp.trio) for (let i = 0, n = int(...sp.walls); i < n; i++) { const c = free(); if (c) g[c[1]][c[0]] = '#'; }
  if (!sp.join && !sp.trio) {
    // Sóng chạy tới đâu khi chưa có hộp thì đặt loa ở đó
    const lv = parse({ map: g.map((r) => r.join('')), doors: { A: [] } });
    const air = listen(lv, [], 3);
    const ends = [];
    for (const r of air.rays) {
      const x = r.to % w; const y = (r.to / w) | 0;
      const steps = Math.abs(r.to % w - r.from % w) + Math.abs(((r.to / w) | 0) - ((r.from / w) | 0));
      if (g[y][x] === '#') { if (steps < 3) return null; ends.push([x, y]); }
    }
    // Gương nào cũng phải nằm trên đường sóng, không để làm cảnh
    if (lv.mirror.some((m, i) => m && !air.rays.some((r) => r.to === i))) return null;
    const uniq = [...new Map(ends.map((e) => [e.join(), e])).values()];
    if (uniq.length !== sp.wants.length) return null;
    const ws = [...sp.wants].sort(() => rnd() - 0.5);
    uniq.sort((a, b) => a[1] - b[1] || a[0] - b[0]).forEach(([x, y], i) => { g[y][x] = String(ws[i]); });
    if (sp.part) {
      // Loa giữ cửa phải đúng loại đã định và nằm bên trái
      const read = uniq.map(([x], i) => ({ x, want: ws[i], i }));
      const key = read.find((r) => r.want === sp.wants[sp.door[0]] && r.x < px);
      const other = read.find((r) => r !== key);
      if (!key || !other || other.x <= px) return null;
      raw.doors = { A: [key.i] };
    }
  }
  for (const b of sp.boxes) {
    for (let k = 0; ; k++) {
      if (k > 40) return null;
      const c = free();
      if (!c) return null;
      const [x, y] = c;
      if (x === 1 || y === 1 || x === w - 2 || y === h - 2) { if (rnd() < 0.85) continue; }
      if (sp.part && x > px && b !== sp.boxes.at(-1) && rnd() < 0.5) continue;
      g[y][x] = b; break;
    }
  }
  for (let k = 0; k < 20; k++) { const c = free(); if (!c) return null; if (sp.part && c[0] >= px) continue; g[c[1]][c[0]] = '@'; raw.map = g.map((r) => r.join('')); return raw; }
  return null;
}
const turns = (lv, path) => { let me = lv.start; let last = -1; let n = 0; let at = lv.boxes.map((b) => b.cell); let ld = -1; let bends = 0;
  for (const d of path) { const step = DX[d] + DY[d] * lv.w; const k = at.indexOf(me + step); if (k >= 0) { at = at.slice(); at[k] = me + 2 * step; if (k !== last) n++; else if (ld !== d) bends++; last = k; ld = d; } me += step; } return { n, bends }; };
function judge(raw, sp, cap = 60000) {
  const lv = parse(raw);
  const s0 = listen(lv, lv.boxes.map((b) => b.cell), 0);
  if (s0.lit.some(Boolean) && !sp.easy) return null;
  const r = solve(lv, {}, cap);
  if (r.pushes < sp.par[0] || r.pushes > sp.par[1]) return null;
  const end = replay(lv, r.path);
  if (sp.tank || sp.trap) {
    const n = solve(lv, { noTank: true }, cap);
    if (sp.tank && (n.pushes >= 0 || !n.full)) return null;
    if (sp.trap && (n.pushes < 0 || n.pushes >= r.pushes - 1)) return null;
  }
  if (sp.far) { const [p, q] = end.s.at; if (Math.abs(p % lv.w - q % lv.w) + Math.abs(((p / lv.w) | 0) - ((q / lv.w) | 0)) < 3) return null; }
  // Hộp nào cũng phải cần dùng
  if (!sp.spare) for (let i = 0; i < lv.boxes.length; i++) {
    const map = raw.map.map((row, y) => [...row].map((ch, x) => (y * lv.w + x === lv.boxes[i].cell ? '.' : ch)).join(''));
    if (solve(parse({ ...raw, map }), {}, cap).pushes >= 0) return null;
  }
  const t = turns(lv, r.path);
  return { ...r, ...t, score: r.pushes + t.n * 2.5 + t.bends * 1.5 + Math.log2(r.states) };
}
const sp = SPECS[id];
if (!sp) { console.log(Object.keys(SPECS).join(' ')); process.exit(1); }
const stopAt = Date.now() + Number(secs) * 1000;
const best = [];
let tried = 0;
while (Date.now() < stopAt) {
  const raw = make(sp);
  tried++;
  if (!raw) continue;
  let j = judge(raw, sp);
  if (!j) continue;
  if (best.length >= 3 && j.score <= best.at(-1).j.score) continue;
  // Bỏ bớt tường thừa cho gọn
  for (let y = 1; y < sp.h - 1; y++) for (let x = 1; x < sp.w - 1; x++) {
    if (raw.map[y][x] !== '#') continue;
    if (sp.part && raw.map.every((r, yy) => yy === 0 || yy === sp.h - 1 || '#A'.includes(r[x]))) continue;
    const map = raw.map.map((r, yy) => (yy === y ? r.slice(0, x) + '.' + r.slice(x + 1) : r));
    const k = judge({ ...raw, map }, sp);
    if (k && k.score >= j.score) { raw.map = map; j = k; }
  }
  best.push({ raw, j }); best.sort((a, b) => b.j.score - a.j.score); best.length = Math.min(3, best.length);
}
console.log(`== ${id} thử ${tried}`);
for (const { raw, j } of best) console.log(`par ${j.pushes} bước ${j.path.length} đổi hộp ${j.n} rẽ ${j.bends} trạng thái ${j.states}${raw.doors ? ' cửa ' + JSON.stringify(raw.doors) : ''}${raw.emit ? ' phát ' + JSON.stringify(raw.emit) : ''}\n${raw.map.join('\n')}`);
