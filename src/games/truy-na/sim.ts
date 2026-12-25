import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export interface Look { kind: number; col: number; hat: number; glass: boolean; ria: boolean }
export interface Bug extends Look { id: number; x: number; y: number; a: number; v: number; ph: number; wanted: boolean; caught: number }
export const AREA = { l: 200, r: 920, t: 76, b: 512 };
export const KINDS = ['kiến', 'bọ rùa', 'ốc sên', 'nhện'];
export const HATS = ['đầu trần', 'mũ chóp', 'mũ lưỡi trai', 'cài hoa'];
export const COLS = ['đỏ', 'xanh', 'vàng', 'tím', 'hồng'];

/** Truy Nã Tí Hon: con vật bé như hạt vừng, phải soi kính lúp mới nhận ra mặt. */
export class TruyNaSim extends Sim {
  x = 560; y = 290;
  bugs: Bug[] = [];
  want: Look = { kind: 0, col: 0, hat: 0, glass: false, ria: false };
  /** Số bội giác ghi trên hai chiếc kính: G = 25 : f. */
  glasses = [3, 6];
  use = 0;
  /** Kính nâng khỏi giấy bao nhiêu phần tiêu cự: 0 là sát giấy, 1 là đúng tiêu điểm. */
  lift = 0;
  lens = 92;
  hearts = 4;
  got = 0;
  streak = 0;
  level = 1;
  left = 30;
  max = 30;
  extra = 0;
  /** Vòng gợi ý khoanh vùng nghi phạm. */
  hint = { x: 0, y: 0, r: 0 };
  clue = 0;
  private id = 0;
  private px = 560;
  private py = 290;
  private nextIn = 0;

  protected init(): void {
    this.x = this.px = 560; this.y = this.py = 290;
    this.bugs = [];
    this.use = 0; this.lift = 0; this.lens = 92;
    this.hearts = 4;
    this.got = this.streak = this.extra = this.clue = this.id = this.nextIn = 0;
    this.level = 1;
    this.hint = { x: 0, y: 0, r: 0 };
    this.newCase();
    this.hud('hearts', '♥♥♥♥'); this.hud('got', 0); this.hud('g', '3×'); this.hud('combo', 'x1');
  }

  get mult(): number { return 1 + Math.min(4, Math.floor(this.streak / 3)); }
  /** Tiêu cự của kính đang cầm (cm): f = 25 : G. */
  get f(): number { return 25 / this.glasses[this.use]; }
  /** Hình phóng to dần khi nâng kính ra xa, lớn nhất khi vật nằm đúng tiêu điểm. */
  get zoom(): number { return 1 + (this.glasses[this.use] - 1) * this.lift; }
  /** Nhìn qua kính thấy được vùng rộng chừng này trên giấy. */
  get field(): number { return this.lens / this.zoom; }

  private look(): Look { return { kind: this.rng.int(0, 4), col: this.rng.int(0, 5), hat: this.rng.int(0, 4), glass: this.rng.next() < 0.5, ria: this.rng.next() < 0.5 }; }
  same(a: Look, b: Look): boolean { return a.kind === b.kind && a.col === b.col && a.hat === b.hat && a.glass === b.glass && a.ria === b.ria; }

  private add(l: Look, wanted: boolean): void {
    this.bugs.push({ ...l, id: this.id++, x: this.rng.range(AREA.l + 20, AREA.r - 20), y: this.rng.range(AREA.t + 20, AREA.b - 20), a: this.rng.range(0, 6.28), v: this.rng.range(5, 11 + this.level * 2.4), ph: this.rng.range(0, 6), wanted, caught: 0 });
  }

  private newCase(): void {
    this.want = this.look();
    const n = Math.min(56, 8 + Math.floor(this.got * 1.7));
    this.bugs = [];
    for (let i = 0; i < n; i++) {
      let l = this.look();
      // Quá nửa là kẻ giống hệt nghi phạm trừ một nét
      if (this.rng.next() < Math.min(0.75, 0.3 + this.level * 0.09)) {
        l = { ...this.want };
        const k = this.rng.int(0, 5);
        if (k === 0) l.hat = (l.hat + this.rng.int(1, 4)) % 4; else if (k === 1) l.glass = !l.glass; else if (k === 2) l.ria = !l.ria; else if (k === 3) l.kind = (l.kind + this.rng.int(1, 4)) % 4; else l.col = (l.col + this.rng.int(1, 5)) % 5;
      }
      if (this.same(l, this.want)) l.kind = (l.kind + 1) % 4;
      this.add(l, false);
    }
    this.add(this.want, true);
    this.max = Math.max(8, 30 - this.got * 1.25) + this.extra;
    this.left = this.max;
    const w = this.bugs[this.bugs.length - 1];
    const r = 190;
    this.hint = { x: clamp(w.x + this.rng.range(-90, 90), AREA.l + 100, AREA.r - 100), y: clamp(w.y + this.rng.range(-80, 80), AREA.t + 80, AREA.b - 80), r };
  }

  /** Vòng gợi ý hiện ra khi đã hết một phần thời gian. */
  get hinting(): boolean { return this.nextIn <= 0 && this.left < this.max * (0.62 + this.clue); }

  protected step(dt: number, input: Input): void {
    if (input.moveX || input.moveY) { this.x += input.moveX * 330 * dt; this.y += input.moveY * 330 * dt; } else if (input.usingPointer) { this.x = input.x; this.y = input.y; }
    this.x = clamp(this.x, AREA.l, AREA.r); this.y = clamp(this.y, AREA.t, AREA.b);
    const v = Math.hypot(this.x - this.px, this.y - this.py) / dt;
    this.px = this.x; this.py = this.y;
    // Rê nhanh thì tay hạ kính sát giấy, dừng lại thì nâng dần lên tới tiêu điểm
    const goal = v > 700 ? 0.25 : v > 330 ? 0.6 : 1;
    this.lift += (goal - this.lift) * Math.min(1, dt * (goal > this.lift ? 4.5 : 9));
    if (input.altPressed) { this.use = 1 - this.use; this.lift *= 0.4; this.hud('g', `${this.glasses[this.use]}×`); this.sfx('click', this.use ? 1.4 : 0.9); }
    for (const b of this.bugs) this.crawl(b, dt);
    if (this.nextIn > 0) { this.nextIn -= dt; if (this.nextIn <= 0) { if (this.got % 5 === 0 && this.got) this.levelUp(); else this.newCase(); } return; }
    this.left -= dt;
    if (this.left <= 0) { this.miss('Để nó chạy mất rồi!'); if (this.phase === 'playing') this.newCase(); return; }
    if (input.btnPressed) this.arrest();
  }

  private crawl(b: Bug, dt: number): void {
    if (b.caught > 0) return;
    b.ph += dt * b.v * 0.7;
    b.a += Math.sin(b.ph * 0.31 + b.id) * 1.6 * dt;
    b.x += Math.cos(b.a) * b.v * dt; b.y += Math.sin(b.a) * b.v * dt;
    if (b.x < AREA.l + 12 || b.x > AREA.r - 12) { b.a = Math.PI - b.a; b.x = clamp(b.x, AREA.l + 12, AREA.r - 12); }
    if (b.y < AREA.t + 12 || b.y > AREA.b - 12) { b.a = -b.a; b.y = clamp(b.y, AREA.t + 12, AREA.b - 12); }
  }

  /** Con gần tâm kính nhất, chỉ tính trong tầm bấm. */
  aimed(): Bug | null {
    const r = Math.max(15, 60 / this.zoom);
    let best: Bug | null = null; let d = r;
    for (const b of this.bugs) { const e = Math.hypot(b.x - this.x, b.y - this.y); if (e < d) { d = e; best = b; } }
    return best;
  }

  private arrest(): void {
    const b = this.aimed();
    if (!b) { this.sfx('click', 0.7); return; }
    if (!b.wanted) { b.caught = 0.01; this.miss('Oan cho em quá!'); b.caught = 0; b.v += 30; return; }
    b.caught = 1;
    this.got += 1; this.streak += 1;
    const fast = this.left > this.max * 0.6;
    const pts = (40 + Math.round(this.left * 3)) * this.mult;
    this.addScore(pts);
    this.hud('got', this.got); this.hud('combo', `x${this.mult}`);
    this.fx('float', b.x, b.y - 60, { text: `${fast ? 'Tinh mắt!' : 'Bắt được rồi!'} +${pts}`, tone: fast ? 'gold' : 'good', size: 28 });
    this.fx('boom', b.x, b.y, { tone: 'gold', n: 24, size: 100 });
    this.sfx('perfect');
    this.nextIn = 0.9;
  }

  private miss(why: string): void {
    this.hearts -= 1; this.streak = 0;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts))); this.hud('combo', 'x1');
    this.fx('float', this.x, this.y - 60, { text: why, tone: 'bad', size: 26 }); this.fx('shake', 0, 0, { n: 8 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Hết ca trực', [`Bắt đúng ${this.got} nghi phạm`, 'Mẹo: kính 3× để tìm chỗ đông, kính 6× để nhìn râu với kính mắt'], this.got >= 12);
  }

  private levelUp(): void {
    this.level += 1;
    this.sfx('win');
    this.ask(`Đã bắt ${this.got} nghi phạm`, 'Bọn chúng đông hơn và giống nhau hơn. Lấy một món', [
      { icon: '🔍', title: 'Kính bản to', desc: 'Mặt kính rộng thêm, nhìn được nhiều con cùng lúc' },
      { icon: '🗣️', title: 'Nhân chứng', desc: 'Vòng khoanh vùng hiện ra sớm hơn' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 },
    ], (i) => { if (i === 0) this.lens += 14; else if (i === 1) this.clue = Math.min(0.38, this.clue + 0.19); else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); } this.newCase(); });
  }

  debug(): Record<string, unknown> {
    return { got: this.got, level: this.level, hearts: this.hearts, left: Math.round(this.left), bugs: this.bugs.length, g: this.glasses[this.use] };
  }
}
