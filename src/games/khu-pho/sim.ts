import { Sim } from '../../core/sim';
import { type Input, vn } from '../../core/types';

/** I: dây thẳng, L: dây cong, B: nguồn chính (cố định), P: pin phụ. */
export type Wire = 'I' | 'L' | 'B' | 'P';
export interface House { ttl: number; max: number }
export interface Tile { id: number; type: Wire; rot: number; house: House | null; drop: number; lit: number }
export const COLS = 8;
export const ROWS = 5;
export const CELL = 84;
export const OX = 24;
export const OY = 70;
export const BATTERY = { c: 3, r: 2 };
export const SWITCH = { x: 730, y: 372, w: 206, h: 96 };
export const HINT = { x: 773, y: OY + 208, w: 120, h: 36 };
/** Hướng: 0 Đông, 1 Nam, 2 Tây, 3 Bắc. */
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];

export const ports = (t: Pick<Tile, 'type' | 'rot'>): [number, number] =>
  t.type === 'L' ? [(t.rot + 3) % 4, t.rot % 4] : t.rot % 2 ? [1, 3] : [0, 2];

export type Status = 'open' | 'short' | 'weak' | 'ok';

/** Xoay dây để khép mạch kín qua các nhà, rồi đóng công tắc. */
export class KhuPhoSim extends Sim {
  grid: Tile[] = [];
  path: number[] = [];
  closed = false;
  status: Status = 'open';
  houses = 0;
  volts = 6;
  lives = 4;
  served = 0;
  busy = 0;
  hint: number[] = [];
  /** Các pin phụ đang mắc ngược chiều dòng điện. */
  reversed = new Set<number>();
  idle = 0;
  private houseT = 0;
  private nextId = 1;

  protected init(): void {
    this.nextId = 1;
    this.grid = Array.from({ length: COLS * ROWS }, () => this.newTile());
    this.grid[BATTERY.r * COLS + BATTERY.c] = { ...this.newTile(), type: 'B', rot: 0 };
    this.lives = 4;
    this.served = 0;
    this.busy = 0;
    this.houseT = 5;
    this.idle = 0;
    this.hint = [];
    this.ensureSolvable([]);
    this.addHouse();
    this.addHouse();
    this.trace();
    this.hud('lives', '♥'.repeat(this.lives));
    this.hud('served', 0);
  }

  private newTile(): Tile {
    const r = this.rng.next();
    return { id: this.nextId++, type: r < 0.62 ? 'L' : r < 0.94 ? 'I' : 'P', rot: this.rng.int(0, 4), house: null, drop: 1, lit: 0 };
  }

  /** Mọi vòng kín có thể tạo được từ nguồn nếu xoay tuỳ ý (giới hạn độ dài). */
  findLoops(maxLen = 16, limit = 400): number[][] {
    const start = BATTERY.r * COLS + BATTERY.c;
    const used = new Set<number>([start]);
    const path = [start];
    const loops: number[][] = [];
    let budget = 26000;
    const walk = (cell: number, dir: number): void => {
      if (loops.length >= limit || --budget < 0) return;
      const c = (cell % COLS) + DX[dir];
      const r = Math.floor(cell / COLS) + DY[dir];
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return;
      const next = r * COLS + c;
      if (next === start) {
        if (dir === 0) loops.push([...path]);
        return;
      }
      if (used.has(next) || path.length >= maxLen) return;
      if (path.length + Math.abs(c - BATTERY.c) + Math.abs(r - BATTERY.r) > maxLen + 1) return;
      used.add(next);
      path.push(next);
      if (this.grid[next].type === 'L') {
        walk(next, (dir + 1) % 4);
        walk(next, (dir + 3) % 4);
      } else walk(next, dir);
      path.pop();
      used.delete(next);
    };
    walk(start, 0);
    return loops;
  }

  private addHouse(): void {
    const loops = this.findLoops();
    const free = [...new Set(loops.flat())].filter((i) => !this.grid[i].house && (this.grid[i].type === 'I' || this.grid[i].type === 'L'));
    const ttl = Math.max(22, 36 - this.served * 0.4);
    // Chỉ nhận chỗ nào mà mọi nhà vẫn còn một vòng đủ điện
    for (let k = 0; k < 6 && free.length > 0; k++) {
      const [i] = free.splice(this.rng.int(0, free.length), 1);
      this.grid[i].house = { ttl, max: ttl };
      if (this.stuckHouses(loops).length === 0) return;
      this.grid[i].house = null;
    }
  }

  /** Vòng này có nhà và đủ điện nếu xoay hết pin cho cùng chiều. */
  private playable(loop: number[]): boolean {
    const n = loop.filter((i) => this.grid[i].house).length;
    return n > 0 && (6 + loop.filter((i) => this.grid[i].type === 'P').length * 3) / n >= 1.5;
  }

  /** Các nhà không nằm trên vòng nào nối được mà đủ điện: để vậy thì người chơi mất mạng oan. */
  stuckHouses(loops = this.findLoops()): number[] {
    const lit = new Set(loops.filter((l) => this.playable(l)).flat());
    return this.grid.map((_, i) => i).filter((i) => this.grid[i].house && !lit.has(i));
  }

  /** Sau khi thay ô, bảo đảm mọi nhà đang chờ vẫn có ít nhất một cách nối đủ điện; bí quá thì đổi dần cả bàn. */
  private ensureSolvable(fresh: number[]): void {
    for (let attempt = 0; attempt < 90; attempt++) {
      const loops = this.findLoops();
      const stuck = this.stuckHouses(loops);
      if (stuck.length === 0 && new Set(loops.flat()).size > 8) return;
      if (attempt > 25) for (const i of stuck) this.grid[i].type = this.rng.next() < 0.6 ? 'L' : 'I';
      const pool = attempt > 25 ? this.grid.map((_, i) => i).filter(() => this.rng.next() < 0.3) : fresh;
      for (const i of pool) if (!this.grid[i].house && this.grid[i].type !== 'B') this.grid[i] = this.newTile();
    }
    this.stampLoop();
  }

  /** Lưới an toàn: đặt hẳn một vòng chữ nhật qua nguồn rồi dời các nhà đang chờ lên đó, nên không bao giờ kẹt bàn. */
  private stampLoop(): void {
    const ring: number[] = [];
    for (let r = BATTERY.r; r < ROWS; r++) for (let c = 1; c < COLS - 1; c++) {
      const side = c === 1 || c === COLS - 2;
      const edge = r === BATTERY.r || r === ROWS - 1;
      const i = r * COLS + c;
      if ((!side && !edge) || this.grid[i].type === 'B') continue;
      this.grid[i].type = side && edge ? 'L' : 'I';
      ring.push(i);
    }
    // Hai pin trên cạnh dưới để vòng này đủ điện cho cả 7 nhà
    const cells = [(ROWS - 1) * COLS + 3, (ROWS - 1) * COLS + 4];
    const waiting = this.grid.filter((t) => t.house).map((t) => t.house);
    for (const t of this.grid) t.house = null;
    for (const i of cells) this.grid[i].type = 'P';
    const free = ring.filter((i) => !cells.includes(i));
    waiting.forEach((h, k) => { this.grid[free[(k * 3) % free.length]].house = h; });
  }

  /** Lần theo dây từ cực dương; `closed` khi quay về đúng cực âm. */
  trace(): void {
    const start = BATTERY.r * COLS + BATTERY.c;
    this.path = [start];
    this.closed = false;
    let cell = start;
    let dir = 0;
    this.volts = 6;
    this.reversed.clear();
    for (let guard = 0; guard < COLS * ROWS + 1; guard++) {
      const c = (cell % COLS) + DX[dir];
      const r = Math.floor(cell / COLS) + DY[dir];
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS) break;
      const next = r * COLS + c;
      const back = (dir + 2) % 4;
      const p = ports(this.grid[next]);
      if (!p.includes(back)) break;
      if (next === start) {
        this.closed = true;
        break;
      }
      this.path.push(next);
      // Pin mắc nối tiếp cùng chiều thì cộng điện áp, mắc ngược thì trừ đi.
      if (this.grid[next].type === 'P') {
        const same = this.grid[next].rot === dir;
        this.volts += same ? 3 : -3;
        if (!same) this.reversed.add(next);
      }
      dir = p[0] === back ? p[1] : p[0];
      cell = next;
    }
    const tiles = this.path.map((i) => this.grid[i]);
    this.houses = tiles.filter((t) => t.house).length;
    this.status = !this.closed ? 'open' : this.houses === 0 ? 'short' : this.volts / this.houses < 1.5 ? 'weak' : 'ok';
  }

  rotate(i: number, dir = 1): void {
    const t = this.grid[i];
    if (!t || t.type === 'B' || this.busy > 0) return;
    t.rot = (t.rot + dir + 4) % 4;
    this.idle = 0;
    this.hint = [];
    this.sfx('click', 0.9 + this.path.length * 0.03);
    const was = this.closed;
    this.trace();
    if (this.closed && !was) this.sfx('good', 0.8 + this.houses * 0.1);
  }

  closeSwitch(): void {
    if (this.busy > 0) return;
    const cx = OX + 4 * CELL;
    if (this.status === 'open') {
      this.sfx('error');
      this.fx('float', cx, 280, { text: 'Mạch còn hở, chưa có dòng điện', tone: 'bad' });
      return;
    }
    if (this.status === 'weak') {
      this.sfx('error');
      this.fx('float', cx, 280, { text: 'Điện yếu quá! Thêm pin hoặc xoay pin cho cùng chiều', tone: 'bad' });
      return;
    }
    if (this.status === 'short') {
      this.fx('boom', OX + (BATTERY.c + 0.5) * CELL, OY + (BATTERY.r + 0.5) * CELL, { tone: 'bad' });
      this.fx('float', cx, 250, { text: 'Đoản mạch! Nổ cầu chì', tone: 'bad', size: 34 });
      this.sfx('boom');
      this.loseLife();
      this.scramble();
      return;
    }
    this.busy = 0.85;
    const n = this.houses;
    const len = this.path.length;
    const pts = n * n * 100 + len * 10;
    this.served += n;
    this.addScore(pts);
    for (const i of this.path) this.grid[i].lit = 1;
    this.fx('float', cx, 250, { text: `${n} nhà sáng đèn  +${pts}`, tone: 'gold', size: 26 + n * 5 });
    this.sfx(n > 1 ? 'perfect' : 'good', 0.9 + n * 0.08);
    if (n >= 3) {
      this.hitStop(6);
      this.fx('shake', 0, 0, { n: 3 + n * 2 });
    }
    this.hud('served', this.served);
  }

  /** Dây cháy: xoay ngẫu nhiên các ô vừa dùng. */
  private scramble(): void {
    for (const i of this.path) if (this.grid[i].type !== 'B') this.grid[i].rot = this.rng.int(0, 4);
    this.trace();
  }

  private loseLife(): void {
    this.lives -= 1;
    this.hud('lives', '♥'.repeat(Math.max(0, this.lives)));
    if (this.lives <= 0) this.end('Cả khu phố tối om', [`Đã thắp sáng ${this.served} nhà`, `Trụ được ${vn(this.t)} giây`], this.served >= 25);
  }

  protected step(dt: number, input: Input): void {
    for (const t of this.grid) t.drop = Math.max(0, t.drop - dt * 3.2);
    if (this.busy > 0) {
      this.busy -= dt;
      if (this.busy <= 0) {
        const fresh = this.path.filter((i) => this.grid[i].type !== 'B');
        for (const i of fresh) this.grid[i] = this.newTile();
        this.grid[this.path[0]].lit = 0;
        this.ensureSolvable(fresh);
        if (!this.grid.some((t) => t.house)) this.addHouse();
        this.trace();
      }
      return;
    }
    if (input.ptrPressed || input.altPressed) {
      const c = Math.floor((input.x - OX) / CELL);
      const r = Math.floor((input.y - OY) / CELL);
      if (c >= 0 && r >= 0 && c < COLS && r < ROWS) this.rotate(r * COLS + c, input.altPressed ? -1 : 1);
      else if (input.x > HINT.x && input.x < HINT.x + HINT.w && input.y > HINT.y && input.y < HINT.y + HINT.h) this.showHint();
      else if (input.x > SWITCH.x && input.x < SWITCH.x + SWITCH.w && input.y > SWITCH.y && input.y < SWITCH.y + SWITCH.h) this.closeSwitch();
    }
    if (input.keys.includes('Space')) this.closeSwitch();
    if (this.phase !== 'playing') return;
    this.idle += dt;
    if (input.keys.includes('KeyH') || this.idle > 14) this.showHint();
    this.houseT -= dt;
    if (this.houseT <= 0) {
      this.houseT = Math.max(2.9, 6 - this.served * 0.11);
      if (this.grid.filter((t) => t.house).length < 7) this.addHouse();
    }
    for (const t of this.grid) {
      if (!t.house) continue;
      t.house.ttl -= dt;
      if (t.house.ttl <= 0) {
        const i = this.grid.indexOf(t);
        t.house = null;
        this.fx('float', OX + ((i % COLS) + 0.5) * CELL, OY + (Math.floor(i / COLS) + 0.5) * CELL, { text: 'Chờ lâu quá!', tone: 'bad' });
        this.sfx('hit');
        this.loseLife();
        this.trace();
        if (this.phase !== 'playing') return;
        // Cho thở: các nhà sắp hết giờ được đợi thêm, tránh mất mấy mạng liền một lúc
        for (const o of this.grid) if (o.house) o.house.ttl = Math.max(o.house.ttl, 9);
      }
    }
  }

  showHint(): void {
    this.idle = 0;
    const loops = this.findLoops();
    let best: number[] = [];
    let bestRank = -Infinity;
    for (const loop of loops) {
      const tiles = loop.map((i) => this.grid[i]);
      const n = tiles.filter((t) => t.house).length;
      const v = 6 + tiles.filter((t) => t.type === 'P').length * 3;
      if (n === 0 || v / n < 1.5) continue;
      const urgent = Math.min(...tiles.filter((t) => t.house).map((t) => t.house?.ttl ?? 99));
      const rank = n * 20 - loop.length * 2 - urgent;
      if (rank > bestRank) {
        bestRank = rank;
        best = loop;
      }
    }
    this.hint = best;
  }

  debug(): Record<string, unknown> {
    return { status: this.status, houses: this.houses, waiting: this.grid.filter((t) => t.house).length, lives: this.lives, served: this.served, path: this.path.length };
  }
}
