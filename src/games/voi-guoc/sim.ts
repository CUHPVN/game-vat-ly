import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type Tile = 'go' | 'gach' | 'betong' | 'goi' | 'ho';
export interface Cell { kind: Tile; broken: boolean; crack: number }
export interface Floor { y: number; cells: Cell[]; done: boolean; n: number }
export interface Nut { x: number; y: number; got: boolean; heart: boolean }
export const LEFT = 240;
export const CELL = 80;
export const GAP = 165;
/** Tầng cứng chịu được áp suất tới mức này (kPa), vượt quá là vỡ. */
export const HARD: Record<'go' | 'gach' | 'betong', number> = { go: 1000, gach: 4000, betong: 8000 };
/** Gối bông chỉ chịu được chừng này kPa, hơn là thủng. */
export const SOFT = 150;
const G = 640;

/** Voi Đi Guốc: p = F : S. Cùng một con voi, guốc nhọn thủng sàn, ván to thì êm như không. */
export class VoiGuocSim extends Sim {
  x = 480; y = 60; v = 0;
  heel = false;
  /** Trọng lượng voi (kN) và diện tích bốn chiếc ván (m²). Guốc nhọn: 0,01 m². */
  P = 30;
  ski = 1;
  floors: Floor[] = [];
  nuts: Nut[] = [];
  ceil = -330;
  hearts = 4;
  deep = 0;
  streak = 0;
  level = 1;
  standing = false;
  safe = 0;
  private n = 0;
  private run: Tile = 'go';
  private runLeft = 0;
  private idle = 0;

  protected init(): void {
    this.x = 480; this.y = 60; this.v = 0;
    this.heel = this.standing = false;
    this.P = 30; this.ski = 1;
    this.floors = []; this.nuts = [];
    this.ceil = -330;
    this.hearts = 4;
    this.deep = this.streak = this.safe = this.n = this.idle = 0;
    this.level = 1;
    this.run = 'go'; this.runLeft = 5;
    this.grow();
    this.hud('hearts', '♥♥♥♥'); this.hud('deep', 0); this.hud('p', '30 kPa'); this.hud('combo', 'x1');
  }

  get mult(): number { return 1 + Math.min(5, Math.floor(this.streak / 6)); }
  get S(): number { return this.heel ? 0.01 : this.ski; }
  /** Lực ép lên sàn: đứng yên thì bằng trọng lượng, rơi nhanh thì mạnh hơn. */
  force(v: number): number { return this.P * (1 + v / 150); }
  /** Áp suất p = F : S, tính bằng kPa. */
  press(v = this.v): number { return this.force(v) / this.S; }
  get vmax(): number { return Math.min(640, 275 + this.level * 27); }

  private grow(): void {
    while (this.floors.length < 7) {
      const lv = this.level;
      const n = this.n++;
      if (this.runLeft <= 0) {
        this.run = this.run === 'goi' ? (this.rng.next() < Math.min(0.55, lv * 0.13) ? 'gach' : 'go') : 'goi';
        this.runLeft = this.rng.int(1, Math.max(2, 5 - Math.floor(lv / 2)));
      }
      this.runLeft -= 1;
      const main = this.run;
      const cells: Cell[] = [];
      const hole = this.rng.int(0, 6);
      for (let i = 0; i < 6; i++) {
        let kind: Tile = main;
        const r = this.rng.next();
        if (n > 9 && r < 0.16 + Math.min(0.24, lv * 0.025)) kind = main === 'goi' ? 'go' : 'goi';
        else if (lv >= 3 && r > 0.93 - lv * 0.012) kind = 'betong';
        if (n > 5 && i === hole && r > 0.6) kind = 'ho';
        cells.push({ kind, broken: false, crack: 0 });
      }
      // Tầng nào cũng phải có ít nhất một ô đi qua được kể cả khi đang đứng yên
      if (!cells.some((c) => c.kind === 'go' || c.kind === 'goi' || c.kind === 'ho')) cells[hole].kind = 'go';
      const y = 230 + n * GAP;
      this.floors.push({ y, cells, done: false, n });
      if (n > 2 && this.rng.next() < 0.45) this.nuts.push({ x: LEFT + CELL * (this.rng.int(0, 6) + 0.5), y: y - GAP * 0.5, got: false, heart: this.hearts < 3 && this.rng.next() < 0.12 });
    }
  }

  cellAt(f: Floor, x: number): Cell { return f.cells[clamp(Math.floor((x - LEFT) / CELL), 0, 5)]; }

  protected step(dt: number, input: Input): void {
    this.safe = Math.max(0, this.safe - dt);
    if (input.btnDown !== this.heel) { this.heel = input.btnDown; this.sfx('click', this.heel ? 1.6 : 0.8); }
    const want = input.moveX ? this.x + input.moveX * 90 : input.usingPointer ? input.x : this.x;
    this.x = clamp(this.x + clamp((want - this.x) * 9, -620, 620) * dt, LEFT + 20, LEFT + CELL * 6 - 20);
    this.hud('p', `${Math.round(this.press()).toLocaleString('vi-VN')} kPa`);
    const f = this.floors.find((q) => !q.done && q.y >= this.y - 1);
    if (this.standing && f) { this.idle += dt; if (this.idle > 0.9 && this.streak) { this.streak = 0; this.hud('combo', 'x1'); } this.meet(f, 0); } else {
      this.idle = 0;
      this.v = Math.min(this.vmax, this.v + G * dt);
      this.y += this.v * dt;
      if (f && this.y >= f.y) this.meet(f, this.v);
    }
    if (this.phase !== 'playing' || this.choice) return;
    for (const q of this.nuts) if (!q.got && Math.hypot(q.x - this.x, q.y - this.y + 26) < 48) this.take(q);
    this.nuts = this.nuts.filter((q) => q.y > this.y - 400);
    this.floors = this.floors.filter((q) => q.y > this.y - 420);
    this.grow();
    // Trần gai luôn đuổi theo sau
    this.ceil = Math.max(this.ceil + (78 + this.level * 15) * dt, this.y - 400);
    if (this.ceil > this.y - 62 && this.safe <= 0) { this.ceil = this.y - 330; this.hurt('Trần gai!'); }
  }

  /** Chân voi chạm tầng `f` với tốc độ `v`. */
  private meet(f: Floor, v: number): void {
    const c = this.cellAt(f, this.x);
    const p = this.press(v);
    if (c.kind === 'ho') { this.pass(f, c, 1, 0, ''); return; }
    if (c.kind === 'goi') {
      if (p > SOFT) { this.pass(f, c, 0.5, 0, ''); this.hurt(this.heel ? 'Guốc chọc thủng gối!' : 'Nặng quá, ván vẫn thủng!'); return; }
      this.pass(f, c, 0.92, 10, 'Êm!');
      return;
    }
    if (p >= HARD[c.kind]) { this.pass(f, c, c.kind === 'go' ? 0.88 : c.kind === 'gach' ? 0.72 : 0.5, c.kind === 'go' ? 5 : c.kind === 'gach' ? 12 : 30, c.kind === 'betong' ? 'Vỡ bê tông!' : ''); return; }
    // Không đủ áp suất: đứng lại trên sàn
    if (!this.standing) {
      this.standing = true;
      c.crack = Math.min(1, p / HARD[c.kind]);
      this.sfx('land', 0.7); this.fx('shake', 0, 0, { n: 4 });
      if (v > 60) this.fx('float', this.x, f.y - 74, { text: this.heel ? 'Chưa đủ áp suất' : 'Ván to quá, sàn không vỡ', tone: 'info', size: 20 });
    }
    this.y = f.y; this.v = 0;
  }

  private pass(f: Floor, c: Cell, keep: number, pts: number, say: string): void {
    f.done = true; c.broken = true;
    this.y = Math.max(this.y, f.y + 0.5);
    this.standing = false;
    this.v = Math.max(90, this.v * keep);
    this.deep += 1;
    this.hud('deep', this.deep);
    if (pts) {
      this.streak += 1;
      const got = pts * this.mult;
      this.addScore(got);
      this.fx('float', this.x + 46, f.y - 20, { text: say ? `${say} +${got}` : `+${got}`, tone: c.kind === 'betong' ? 'gold' : 'good', size: c.kind === 'betong' ? 26 : 19 });
      this.fx('burst', this.x, f.y, { tone: c.kind === 'goi' ? 'info' : c.kind === 'betong' ? 'gold' : 'bad', n: c.kind === 'betong' ? 22 : 11 });
      this.sfx(c.kind === 'goi' ? 'pickup' : c.kind === 'betong' ? 'boom' : 'clank', 0.8 + Math.min(0.9, this.streak * 0.025));
      if (c.kind !== 'goi') this.fx('shake', 0, 0, { n: c.kind === 'betong' ? 9 : 3 });
      if (c.kind === 'betong') this.hitStop(4);
      this.hud('combo', `x${this.mult}`);
    }
    if (this.deep % 24 === 0) this.levelUp();
  }

  private take(q: Nut): void {
    q.got = true;
    if (q.heart) { this.hearts = Math.min(6, this.hearts + 1); this.hud('hearts', '♥'.repeat(this.hearts)); this.fx('float', q.x, q.y, { text: '+1 mạng', tone: 'gold', size: 24 }); this.sfx('power'); return; }
    this.addScore(15 * this.mult);
    this.fx('float', q.x, q.y, { text: `Lạc! +${15 * this.mult}`, tone: 'gold', size: 21 });
    this.sfx('coin');
  }

  private hurt(why: string): void {
    if (this.safe > 0) return;
    this.hearts -= 1; this.streak = 0; this.safe = 1.1;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts))); this.hud('combo', 'x1');
    this.fx('float', this.x, this.y - 80, { text: why, tone: 'bad', size: 24 });
    this.fx('boom', this.x, this.y - 20, { tone: 'bad', n: 16, size: 80 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Voi mỏi chân rồi', [`Xuống được ${this.deep} tầng`, 'Mẹo: sàn cứng thì đi guốc, gối bông thì đi ván'], this.deep >= 60);
  }

  private levelUp(): void {
    this.level += 1; this.P += 2;
    this.sfx('win');
    this.ask(`Đã xuống ${this.deep} tầng`, 'Voi lớn thêm 2 kN và rơi nhanh hơn. Lấy một món', [
      { icon: '🥜', title: 'Ăn no', desc: 'Voi nặng thêm 5 kN: dễ vỡ bê tông, nhưng gối cũng dễ thủng' },
      { icon: '🎿', title: 'Ván to hơn', desc: 'Diện tích ván thêm 0,3 m², áp suất nhỏ đi' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 },
    ], (i) => {
      if (i === 0) this.P += 5; else if (i === 1) this.ski += 0.3; else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
      this.ceil = Math.min(this.ceil, this.y - 330); this.safe = Math.max(this.safe, 1);
    });
  }

  debug(): Record<string, unknown> {
    return { deep: this.deep, level: this.level, hearts: this.hearts, v: Math.round(this.v), p: Math.round(this.press()), heel: this.heel };
  }
}
