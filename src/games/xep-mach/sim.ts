import { Sim } from '../../core/sim';
import { type Input, vn } from '../../core/types';
import { type Flow, solve } from './circuit';
import type { Job } from './jobs';

export const N = 8;
export const CELL = 52;
export const BX = 272;
export const BY = 78;
export const TRAY_Y = [150, 290, 430];
export const TRAY_X = 850;
/** 0 trống, 1 dây, 2 đèn, 3 gỉ sét (không dẫn điện). */
export type Cell = 0 | 1 | 2 | 3;
export interface Piece { cells: [number, number][]; lamp: number; hue: number; w: number; h: number }

const SHAPES: [number, number][][] = [
  [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]],
  [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [1, 1], [1, 2], [0, 2]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 1], [1, 1], [2, 1], [2, 0]],
  [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
];

export interface Placed { piece: Piece; x: number; y: number; step: number }
/** Đọc hình vẽ của một bàn: lưới ban đầu, và các khối kèm chỗ đặt mẫu theo thứ tự đợt. */
export const readJob = (j: Job): { grid: Cell[]; pieces: Placed[] } => {
  const grid = new Array<Cell>(N * N).fill(0);
  const pieces: Placed[] = [];
  let hue = 0;
  j.steps.forEach((rows, step) => {
    const at = new Map<string, { x: number; y: number; lamp: boolean }[]>();
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      if ('#*x'.includes(ch)) { if (!step) grid[y * N + x] = ch === '#' ? 1 : ch === '*' ? 2 : 3; return; }
      const k = ch.toUpperCase();
      at.set(k, [...(at.get(k) ?? []), { x, y, lamp: ch !== k }]);
    }));
    // Đảo thứ tự trong khay để vị trí khối không chỉ sẵn đường đi
    for (const [, c] of [...at.entries()].sort((a, b) => (a[0].charCodeAt(0) * 7) % 5 - (b[0].charCodeAt(0) * 7) % 5)) {
      const x0 = Math.min(...c.map((q) => q.x));
      const y0 = Math.min(...c.map((q) => q.y));
      pieces.push({ step, x: x0, y: y0, piece: { cells: c.map((q) => [q.x - x0, q.y - y0]), lamp: c.findIndex((q) => q.lamp), hue: hue++ % 5, w: Math.max(...c.map((q) => q.x)) - x0 + 1, h: Math.max(...c.map((q) => q.y)) - y0 + 1 } });
    }
  });
  return { grid, pieces };
};

/** Xếp khối dây dẫn. Nối liền cực trái với cực phải là có dòng điện; ô nào có dòng chạy qua thì biến mất. */
export class XepMachSim extends Sim {
  grid: Cell[] = [];
  hue: number[] = [];
  tray: (Piece | null)[] = [];
  left: number[] = [];
  right: number[] = [];
  drag: { i: number; x: number; y: number } | null = null;
  flow: Flow | null = null;
  flash = 0;
  combo = 0;
  lamps = 0;
  moves = 0;
  level = 1;
  /** Bàn thiết kế tay đang chơi (chế độ dài). null là bàn vô tận như thường. */
  job: Job | null = null;
  store: Piece[] = [];
  /** Tổng số đèn của bàn thiết kế tay. */
  want = 0;
  solved = false;
  backs = 0;
  private past: { grid: Cell[]; hue: number[]; tray: (Piece | null)[]; store: Piece[]; lamps: number }[] = [];
  private sinceClear = 0;

  protected init(): void {
    this.grid = new Array<Cell>(N * N).fill(0);
    this.hue = new Array<number>(N * N).fill(0);
    this.drag = null;
    this.flow = null;
    this.flash = this.combo = this.lamps = this.moves = this.sinceClear = 0;
    this.level = 1;
    this.store = [];
    this.past = [];
    this.solved = false;
    this.backs = 0;
    if (this.job) {
      const q = readJob(this.job);
      this.left = this.job.left;
      this.right = this.job.right;
      this.grid = q.grid;
      this.store = q.pieces.map((p) => p.piece);
      this.want = this.grid.filter((g) => g === 2).length + this.store.reduce((a, p) => a + p.cells.filter((_, i) => i === p.lamp).length, 0);
      this.tray = [null, null, null].map(() => this.store.shift() ?? null);
      this.hud('lamps', `0/${this.want}`);
      this.hud('stock', this.stock);
      return;
    }
    this.left = [1, 4, 6];
    this.right = [1, 3, 6];
    // Mở màn sẵn vài ô để cú nối đầu tiên tới nhanh
    for (const i of [8, 9, 10, 14, 15]) this.grid[i] = 1;
    this.deal();
    this.hud('lamps', 0);
    this.hud('level', 1);
    this.hud('combo', 'x1');
  }

  /** Ở bàn thợ khay dồn lên một chút, chừa chỗ cho nút Lùi lại. */
  trayY(i: number): number { return this.job ? 142 + i * 128 : TRAY_Y[i]; }
  /** Số khối chưa đặt. */
  get stock(): number { return this.store.length + this.tray.filter(Boolean).length; }
  /** Số ô dây chưa dùng tới: còn trên bàn hoặc còn trong khay. */
  get waste(): number { return this.grid.filter((g) => g === 1 || g === 2).length + [...this.store, ...this.tray].reduce((a, p) => a + (p?.cells.length ?? 0), 0); }
  get target(): number { if (this.job) return this.want; return this.level * 6; }

  private makePiece(): Piece {
    const big = Math.min(1, this.moves / 60);
    const pool = SHAPES.filter((s) => (s.length <= 2 ? this.rng.next() < 0.55 - big * 0.2 : s.length === 5 ? this.rng.next() < 0.25 + big * 0.5 : true));
    const cells = pool[this.rng.int(0, pool.length)] ?? SHAPES[3];
    const lamp = this.rng.next() < 0.5 ? this.rng.int(0, cells.length) : -1;
    return { cells, lamp, hue: this.rng.int(0, 5), w: Math.max(...cells.map((c) => c[0])) + 1, h: Math.max(...cells.map((c) => c[1])) + 1 };
  }

  private deal(): void {
    for (let q = 0; q < 40; q++) {
      this.tray = [this.makePiece(), this.makePiece(), this.makePiece()];
      if (this.tray.filter((p) => p && this.fitsAnywhere(p)).length >= (q < 25 ? 3 : 1)) return;
    }
  }

  fits(p: Piece, cx: number, cy: number): boolean {
    return p.cells.every(([x, y]) => {
      const gx = cx + x;
      const gy = cy + y;
      return gx >= 0 && gy >= 0 && gx < N && gy < N && this.grid[gy * N + gx] === 0;
    });
  }

  fitsAnywhere(p: Piece): boolean {
    for (let y = 0; y <= N - p.h; y++) for (let x = 0; x <= N - p.w; x++) if (this.fits(p, x, y)) return true;
    return false;
  }

  /** Ô lưới mà góc trên trái của khối đang kéo sẽ rơi vào. */
  aim(): { cx: number; cy: number; ok: boolean; p: Piece } | null {
    const p = this.drag && this.tray[this.drag.i];
    if (!p || !this.drag) return null;
    const cx = Math.round((this.drag.x - (p.w * CELL) / 2 - BX) / CELL);
    const cy = Math.round((this.drag.y - (p.h * CELL) / 2 - BY) / CELL);
    return { cx, cy, p, ok: this.fits(p, cx, cy) };
  }

  /** Thử mạch nếu đặt khối vào ô này, để báo trước cho người chơi. */
  preview(p: Piece, cx: number, cy: number): Flow | null {
    const c = this.grid.map((g) => g === 1 || g === 2);
    for (const [x, y] of p.cells) c[(cy + y) * N + cx + x] = true;
    return solve(c, N, this.left, this.right);
  }

  private place(p: Piece, cx: number, cy: number): void {
    p.cells.forEach(([x, y], k) => {
      const i = (cy + y) * N + cx + x;
      this.grid[i] = k === p.lamp ? 2 : 1;
      this.hue[i] = p.hue;
    });
    this.moves += 1;
    this.addScore(p.cells.length);
    this.sfx('clank', 1.2);
    this.flow = solve(this.grid.map((g) => g === 1 || g === 2), N, this.left, this.right);
    if (this.flow) {
      this.flash = 0.62;
      this.combo = Math.min(8, this.combo + 1);
      this.sinceClear = 0;
      this.hud('combo', `x${this.combo}`);
      this.sfx('zap', 0.9 + this.combo * 0.08);
      this.sfx('power', 0.8 + Math.min(1, this.combo * 0.1));
      const y = BY + (cy + p.h / 2) * CELL;
      this.fx('float', BX + 4 * CELL, y, { text: `R = ${vn(this.flow.R, 1)} Ω`, tone: 'info', size: 26 });
    } else {
      this.sinceClear += 1;
      if (this.sinceClear >= 5 && this.combo) {
        this.combo = 0;
        this.hud('combo', 'x1');
      }
      this.after();
    }
  }

  private clear(): void {
    const f = this.flow;
    if (!f) return;
    this.flow = null;
    let n = 0;
    let lit = 0;
    const gone: number[] = [];
    f.current.forEach((i, k) => {
      if (i <= 0) return;
      n += 1;
      if (this.grid[k] === 2) lit += 1;
      gone.push(k);
    });
    for (const k of gone) {
      this.grid[k] = 0;
      const x = k % N;
      const y = Math.floor(k / N);
      this.fx('burst', BX + (x + 0.5) * CELL, BY + (y + 0.5) * CELL, { tone: 'gold', n: 4 });
      // Tia lửa đánh bong gỉ sét kề bên
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (y + dy) * N + x + dx;
        if (x + dx >= 0 && x + dx < N && y + dy >= 0 && y + dy < N && this.grid[j] === 3) this.grid[j] = 0;
      }
    }
    // Nhiều nhánh song song thì R nhỏ, dòng lớn, điểm nhân lên
    const wide = Math.max(1, Math.round((10 / f.R) * 2) / 2);
    const pts = Math.round((n * 10 + lit * 50) * wide) * this.combo;
    this.addScore(pts);
    this.lamps += lit;
    if (this.job) { this.hud('lamps', `${this.lamps}/${this.want}`); this.finish(); return; }
    this.hud('lamps', this.lamps);
    this.fx('float', BX + 4 * CELL, BY + 3.4 * CELL, { text: `+${pts}`, tone: 'gold', size: Math.min(54, 32 + this.combo * 4) });
    if (wide >= 1.5) this.fx('float', BX + 4 * CELL, BY + 4.6 * CELL, { text: `Song song! x${vn(wide, 1)}`, tone: 'good', size: 28 });
    this.fx('shake', 0, 0, { n: 5 + Math.min(12, n * 0.5) });
    this.sfx('boom');
    if (lit) this.sfx('coin', 1 + lit * 0.1);
    if (this.grid.every((g) => g === 0)) {
      this.addScore(500);
      this.fx('float', BX + 4 * CELL, BY + 2 * CELL, { text: 'Sạch bàn! +500', tone: 'good', size: 40 });
      this.sfx('win');
    }
    if (this.lamps >= this.target) {
      this.lamps -= this.target;
      this.level += 1;
      this.hud('level', this.level);
      this.hud('lamps', this.lamps);
      this.fx('float', BX + 4 * CELL, BY + CELL, { text: `Màn ${this.level}: cực đổi chỗ`, tone: 'info', size: 32 });
      this.sfx('win');
      this.shuffleRails();
    }
    this.after();
  }

  /** Sau mỗi khối của bàn thiết kế tay: sáng hết đèn thì xong, hết khối mà chưa sáng thì nhắc lùi lại. */
  private finish(): void {
    if (this.lamps >= this.want) {
      this.solved = true;
      const w = this.waste;
      this.end(w ? 'Đèn sáng hết!' : 'Sạch bàn!', [w ? `Còn thừa ${w} ô dây` : 'Không thừa mẩu dây nào', `Lùi lại ${this.backs} lần`], true);
      return;
    }
    if (!this.stock || !this.tray.some((p) => p && this.fitsAnywhere(p))) { this.fx('float', BX + 4 * CELL, BY + 4 * CELL, { text: 'Kẹt rồi, bấm Lùi lại', tone: 'bad', size: 28 }); this.sfx('error'); }
  }

  back(): void {
    const p = this.past.pop();
    if (!p) { this.sfx('error'); return; }
    this.grid = p.grid; this.hue = p.hue; this.tray = p.tray; this.store = p.store; this.lamps = p.lamps;
    this.backs += 1;
    this.flow = null;
    this.hud('lamps', `${this.lamps}/${this.want}`);
    this.hud('stock', this.stock);
    this.sfx('whoosh');
  }

  private shuffleRails(): void {
    const n = this.level >= 4 ? 2 : 3;
    const pick = (): number[] => {
      const out = new Set<number>();
      while (out.size < n) out.add(this.rng.int(0, N));
      return [...out].sort((a, b) => a - b);
    };
    this.left = pick();
    this.right = pick();
  }

  private after(): void {
    if (this.job) { this.finish(); return; }
    const every = this.level < 2 ? 0 : Math.max(3, 8 - this.level);
    if (every && this.moves % every === 0) {
      const free = this.grid.flatMap((g, i) => (g === 0 ? [i] : []));
      if (free.length > 12) {
        const i = free[this.rng.int(0, free.length)];
        this.grid[i] = 3;
        this.fx('float', BX + ((i % N) + 0.5) * CELL, BY + (Math.floor(i / N) + 0.5) * CELL, { text: 'Gỉ sét!', tone: 'bad', size: 20 });
      }
    }
    if (this.tray.every((p) => !p)) {
      this.deal();
      this.sfx('pickup');
    }
    if (!this.tray.some((p) => p && this.fitsAnywhere(p))) this.end('Hết chỗ đặt', [`Tới màn ${this.level}, đặt ${this.moves} khối`, 'Mẹo: chừa một hành lang trống giữa hai cực'], this.level >= 3);
  }

  protected step(dt: number, input: Input): void {
    if (this.flash > 0) {
      this.flash -= dt;
      if (this.flash <= 0) this.clear();
      return;
    }
    if (this.job && input.altPressed && !this.drag) { this.back(); return; }
    if (input.ptrPressed) {
      const i = TRAY_Y.findIndex((_, k) => this.tray[k] && Math.abs(input.y - this.trayY(k)) < 64 && Math.abs(input.x - TRAY_X) < 104);
      if (i >= 0) {
        this.drag = { i, x: input.x, y: input.y };
        this.sfx('pickup');
      }
    }
    if (!this.drag) return;
    this.drag.x = input.x;
    // Nhấc khối lên trên ngón tay một chút cho dễ nhìn
    this.drag.y = input.y - 34;
    if (!input.ptrReleased && input.ptrDown) return;
    const a = this.aim();
    if (a?.ok) {
      if (this.job) this.past.push({ grid: [...this.grid], hue: [...this.hue], tray: [...this.tray], store: [...this.store], lamps: this.lamps });
      this.tray[this.drag.i] = this.store.shift() ?? null;
      if (this.job) this.hud('stock', this.stock);
      this.drag = null;
      this.place(a.p, a.cx, a.cy);
    } else {
      this.drag = null;
      this.sfx('error');
    }
  }

  debug(): Record<string, unknown> {
    return { moves: this.moves, level: this.level, filled: this.grid.filter(Boolean).length, lamps: this.lamps, combo: this.combo };
  }
}
