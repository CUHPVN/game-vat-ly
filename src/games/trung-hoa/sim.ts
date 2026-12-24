import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

export const COLS = 8;
export const ROWS = 6;
export const S = 68;
export const X0 = 208;
export const Y0 = 66;
export interface Tile { q: number; /** Số lượt còn lại trước khi phóng điện, 0 là ô thường. */ fuse: number; /** Ô sét: nối qua là dọn cả hàng và cột. */ bolt: boolean; y: number; pop: number }
export const cell = (i: number): { x: number; y: number } => ({ x: X0 + ((i % COLS) + 0.5) * S, y: Y0 + (Math.floor(i / COLS) + 0.5) * S });
export const near = (a: number, b: number): boolean => a !== b && Math.abs((a % COLS) - (b % COLS)) <= 1 && Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS)) <= 1;

/** Trung Hoà: nối các điện tích thành một chuỗi có tổng bằng 0. */
export class TrungHoaSim extends Sim {
  tiles: Tile[] = [];
  path: number[] = [];
  level = 1;
  moves = 14;
  goal = 0;
  done = 0;
  hearts = 3;
  cursor = 18;
  kb = false;
  fall = 0;
  best3 = 0;
  hints = 3;
  tip: number[] = [];
  extra = 0;
  private bombs = 0;

  protected init(): void {
    this.level = 1;
    this.hearts = 3;
    this.best3 = 0;
    this.hints = 3;
    this.extra = 0;
    this.cursor = 18;
    this.kb = false;
    this.load();
  }

  /** Tổng điện tích của chuỗi đang nối. */
  get sum(): number { return this.path.reduce((a, i) => a + this.tiles[i].q, 0); }

  private load(): void {
    this.path = [];
    this.tip = [];
    this.fall = 0;
    this.moves = 13 + this.extra;
    this.done = 0;
    this.goal = 32 + this.level * 11;
    this.bombs = this.level < 2 ? 0 : Math.min(4, Math.floor(this.level / 2) + 1);
    this.tiles = Array.from({ length: COLS * ROWS }, () => this.fresh());
    if (!this.find(3).length) this.load();
    this.show();
  }

  private show(): void {
    this.hud('level', this.level);
    this.hud('moves', this.moves);
    this.hud('goal', `${Math.min(this.done, this.goal)}/${this.goal}`);
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
  }

  private fresh(): Tile {
    const max = this.level < 2 ? 1 : this.level < 4 ? 2 : 3;
    const u = this.rng.next();
    const size = max === 1 ? 1 : u < 0.5 ? 1 : u < 0.82 || max < 3 ? 2 : 3;
    return { q: (this.rng.next() < 0.5 ? 1 : -1) * size, fuse: 0, bolt: false, y: 0, pop: 0 };
  }

  protected step(dt: number, input: Input): void {
    for (const t of this.tiles) { if (t.y > 0) t.y = Math.max(0, t.y - (900 + t.y * 4) * dt); t.pop = Math.max(0, t.pop - dt * 4); }
    if (this.fall > 0) { this.fall -= dt; if (this.fall <= 0) this.after(); return; }
    this.kb = !input.usingPointer;
    if (input.usingPointer) {
      const x = (input.x - X0) / S;
      const y = (input.y - Y0) / S;
      const c = Math.floor(x);
      const r = Math.floor(y);
      if (c >= 0 && r >= 0 && c < COLS && r < ROWS && Math.hypot(x - c - 0.5, y - r - 0.5) < 0.42) this.cursor = r * COLS + c;
      else if (input.btnPressed) { if (input.x > 770 && input.y > 372 && input.y < 440) this.hint(); return; }
      if (input.btnPressed) this.begin();
      else if (input.btnDown && this.path.length) this.extend(this.cursor);
    } else {
      for (const k of input.keys) {
        const c = this.cursor % COLS;
        const r = Math.floor(this.cursor / COLS);
        const c2 = c + (k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0);
        const r2 = r + (k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? -1 : 0);
        if (c2 >= 0 && r2 >= 0 && c2 < COLS && r2 < ROWS) this.cursor = r2 * COLS + c2;
      }
      if (input.btnPressed) this.begin();
      else if (input.btnDown && this.path.length) this.extend(this.cursor);
    }
    if (input.altPressed) this.hint();
    if ((input.btnReleased || !input.btnDown) && this.path.length) this.release();
  }

  private begin(): void {
    this.path = [this.cursor];
    this.tiles[this.cursor].pop = 1;
    this.sfx('click', 0.8);
  }

  extend(i: number): void {
    const n = this.path.length;
    if (i === this.path[n - 1]) return;
    if (n > 1 && i === this.path[n - 2]) { this.path.pop(); this.sfx('tick', 0.8); return; }
    if (this.path.includes(i) || !near(i, this.path[n - 1])) return;
    this.path.push(i);
    this.tiles[i].pop = 1;
    this.sfx(this.sum === 0 ? 'good' : 'tick', 0.9 + n * 0.07);
  }

  private release(): void {
    const n = this.path.length;
    if (n < 2) { this.path = []; return; }
    const last = cell(this.path[n - 1]);
    if (this.sum !== 0) {
      this.fx('float', last.x, last.y - 30, { text: `Còn thừa ${this.sum > 0 ? '+' : '−'}${Math.abs(this.sum)}`, tone: 'bad', size: 24 });
      this.sfx('error');
      this.path = [];
      return;
    }
    this.tip = [];
    const gone = new Set(this.path);
    for (const i of this.path) if (this.tiles[i].bolt) {
      for (let k = 0; k < this.tiles.length; k++) if (k % COLS === i % COLS || Math.floor(k / COLS) === Math.floor(i / COLS)) gone.add(k);
      this.fx('flash', 0, 0, { tone: 'gold' });
      this.sfx('zap', 0.8);
    }
    // Chuỗi càng dài càng lãi, nên đáng công tìm chuỗi dài thay vì cứ ghép đôi
    const gain = n + Math.max(0, n - 3) * 2 + (gone.size - n);
    this.done += gain;
    this.best3 = Math.max(this.best3, n);
    this.addScore(gain * 10);
    const says = n >= 9 ? 'Tuyệt đỉnh!' : n >= 7 ? 'Quá đã!' : n >= 5 ? 'Chuỗi dài!' : '';
    this.fx('float', last.x, last.y - 24, { text: `${says} +${gain * 10}`, tone: n >= 5 ? 'gold' : 'good', size: 22 + Math.min(16, n * 2) });
    for (const i of gone) { const p = cell(i); this.fx('burst', p.x, p.y, { tone: this.tiles[i].q > 0 ? 'bad' : 'info', n: 6 }); }
    this.sfx(n >= 5 ? 'perfect' : 'power', 0.9 + n * 0.04);
    if (n >= 5) this.fx('shake', 0, 0, { n: 3 + n });
    const spot = n >= 6 ? this.path[n - 1] % COLS : -1;
    this.collapse(gone, spot);
    this.path = [];
    this.moves -= 1;
    this.fall = 0.34;
    this.show();
  }

  /** Dọn ô đã trung hoà, các ô trên rơi xuống, ô mới rơi vào từ trên. */
  private collapse(gone: Set<number>, spot: number): void {
    for (let c = 0; c < COLS; c++) {
      const keep: Tile[] = [];
      for (let r = ROWS - 1; r >= 0; r--) { const i = r * COLS + c; if (!gone.has(i)) { const t = this.tiles[i]; t.y = r; keep.push(t); } }
      const add = ROWS - keep.length;
      for (let r = ROWS - 1, k = 0; r >= 0; r--, k++) {
        const old = keep[k];
        const t = old ?? this.fresh();
        t.y = (old ? r - old.y : add + 0.6) * S;
        this.tiles[r * COLS + c] = t;
        if (!old && spot === c) { t.bolt = true; spot = -1; }
      }
    }
  }

  private after(): void {
    let blown = 0;
    this.tiles.forEach((t, i) => {
      if (!t.fuse) return;
      t.fuse -= 1;
      if (t.fuse > 0) return;
      blown += 1;
      const p = cell(i);
      this.fx('boom', p.x, p.y, { text: 'Phóng điện!', tone: 'bad', n: 26, size: 90 });
      t.q = -t.q;
    });
    if (blown) {
      this.hearts -= blown;
      this.sfx('boom');
      this.show();
      if (this.hearts <= 0) { this.lost('Phóng điện hết mạng'); return; }
    }
    if (this.done >= this.goal) { this.win(); return; }
    if (this.moves <= 0) {
      this.hearts -= 1;
      this.show();
      if (this.hearts <= 0) { this.lost('Hết lượt nối'); return; }
      this.moves = 5;
      this.fx('float', 480, 260, { text: 'Hết lượt! Mất một mạng, thêm 5 lượt', tone: 'bad', size: 28 });
      this.sfx('hit');
      this.show();
    }
    if (this.tiles.filter((t) => t.fuse).length < this.bombs && this.rng.next() < 0.4) {
      const t = this.tiles[this.rng.int(0, this.tiles.length)];
      if (!t.fuse && !t.bolt) { t.fuse = Math.max(4, 8 - Math.floor(this.level / 4)); t.pop = 1; this.sfx('tick', 0.5); }
    }
    while (!this.find(3).length) this.tiles = this.tiles.map(() => this.fresh());
  }

  /** Tìm chuỗi tổng bằng 0 dài nhất, không quá `max` ô. */
  find(max: number): number[] {
    let best: number[] = [];
    let work = 0;
    const go = (path: number[], sum: number): void => {
      if (work++ > 60000 || best.length >= max) return;
      if (sum === 0 && path.length > Math.max(1, best.length)) best = [...path];
      if (path.length >= max) return;
      const i = path[path.length - 1];
      const c = i % COLS;
      const r = Math.floor(i / COLS);
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const c2 = c + dc;
        const r2 = r + dr;
        const k = r2 * COLS + c2;
        if ((!dc && !dr) || c2 < 0 || r2 < 0 || c2 >= COLS || r2 >= ROWS || path.includes(k)) continue;
        const s = sum + this.tiles[k].q;
        if (Math.abs(s) > (max - path.length) * 3) continue;
        go([...path, k], s);
        if (best.length >= max) return;
      }
    };
    const urgent = this.tiles.map((t, i) => ({ i, f: t.fuse || 99 })).sort((a, b) => a.f - b.f);
    for (const { i, f } of urgent) { work = 0; go([i], this.tiles[i].q); if (f <= 3 && best.length) break; if (best.length >= max) break; }
    return best;
  }

  private hint(): void {
    if (this.hints <= 0 || this.tip.length || this.path.length) return;
    this.tip = this.find(5);
    if (!this.tip.length) return;
    this.hints -= 1;
    this.sfx('good');
  }

  private win(): void {
    const pts = this.moves * 15 + this.level * 30;
    this.addScore(pts);
    this.sfx('win');
    this.level += 1;
    this.ask(`Qua bàn ${this.level - 1}!`, `Còn thừa ${this.moves} lượt, thưởng ${pts} điểm`, [
      { icon: '⚡', title: 'Hai ô sét', desc: 'Bàn sau có sẵn hai ô dọn cả hàng lẫn cột' },
      { icon: '➕', title: 'Thêm lượt', desc: 'Mỗi bàn thêm 2 lượt nối', disabled: this.extra >= 6 },
      { icon: '♥', title: 'Thêm mạng', desc: 'Thêm một mạng và một gợi ý', disabled: this.hearts >= 5 },
    ], (i) => {
      if (i === 1) this.extra += 2;
      if (i === 2) { this.hearts += 1; this.hints += 1; }
      this.load();
      if (i === 0) for (let k = 0; k < 2; k++) this.tiles[this.rng.int(0, this.tiles.length)].bolt = true;
    });
  }

  private lost(why: string): void {
    this.end(why, [`Tới bàn ${this.level}, chuỗi dài nhất ${this.best3} ô`, 'Mẹo: gặp số lớn thì gom nhiều số nhỏ trái dấu quanh nó, chuỗi sẽ dài ra'], this.level > 5);
  }

  debug(): Record<string, unknown> {
    return { level: this.level, moves: this.moves, done: this.done, goal: this.goal, hearts: this.hearts, best3: this.best3 };
  }
}
