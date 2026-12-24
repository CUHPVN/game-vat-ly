import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

export const G = 760;
export const FLOOR = 470;
export interface Pend { x: number; y: number; L: number; A: number; ph: number }
export interface Candy { p: number; x: number; y: number; vx: number; vy: number; free: boolean; gone: boolean }
export interface Bar { x: number; y: number; w: number }
export interface Path { x: number; t: number; hit: boolean; pts: number[] }

/** Thả Kẹo: con lắc dao động điều hoà, cắt dây lúc nào thì kẹo bay theo vận tốc lúc đó. */
export class ThaKeoSim extends Sim {
  pends: Pend[] = [];
  candy: Candy | null = null;
  bars: Bar[] = [];
  stars: { x: number; y: number; got: boolean }[] = [];
  /** Miệng quái: tâm, biên độ và tốc độ chạy qua lại. */
  mouth = { x: 480, B: 0, w: 0, ph: 0, half: 40 };
  fed = 0;
  hearts = 4;
  combo = 0;
  hunger = 1;
  chew = 0;
  sad = 0;
  swap = 0;
  sight = 1;
  extra = 0;

  protected init(): void {
    this.fed = 0;
    this.hearts = 4;
    this.combo = 0;
    this.chew = this.sad = this.swap = this.extra = 0;
    this.sight = 1;
    this.mouth = { x: 480, B: 0, w: 0, ph: 0, half: 40 };
    this.build();
    this.hud('hearts', '♥♥♥♥');
    this.hud('fed', 0);
    this.hud('combo', 'x1');
  }

  get mult(): number { return Math.min(5, 1 + Math.floor(this.combo / 3)); }
  om(p: Pend): number { return Math.sqrt(G / p.L); }
  angle(p: Pend, t: number): number { return p.A * Math.cos(this.om(p) * t + p.ph); }
  bob(p: Pend, t: number): { x: number; y: number; vx: number; vy: number } {
    const a = this.angle(p, t);
    const w = -p.A * this.om(p) * Math.sin(this.om(p) * t + p.ph);
    return { x: p.x + Math.sin(a) * p.L, y: p.y + Math.cos(a) * p.L, vx: Math.cos(a) * p.L * w, vy: -Math.sin(a) * p.L * w };
  }
  mouthAt(t: number): number { return this.mouth.x + this.mouth.B * Math.sin(this.mouth.w * t + this.mouth.ph); }

  /** Nếu cắt dây lúc t thì kẹo rơi ở đâu, có vướng thanh gỗ không. */
  drop(p: Pend, t: number, bars: readonly Bar[] = this.bars): Path {
    const b = this.bob(p, t);
    const pts: number[] = [];
    let { x, y, vy } = b;
    let u = 0;
    while (y < FLOOR - 26 && u < 3) {
      vy += G / 60;
      x += b.vx / 60;
      y += vy / 60;
      u += 1 / 60;
      pts.push(x, y);
      if (bars.some((q) => x > q.x - q.w / 2 - 13 && x < q.x + q.w / 2 + 13 && Math.abs(y - q.y) < 19)) return { x, t: u, hit: true, pts };
    }
    return { x, t: u, hit: x < 30 || x > 930, pts };
  }

  /** Dựng màn ngược: chọn trước một lúc cắt đẹp rồi mới đặt miệng, sao và thanh chắn quanh quỹ đạo đó. */
  private build(): void {
    const n = this.fed;
    const two = n >= 8 && n % 3 === 2;
    for (let tries = 0; tries < 60; tries++) {
      const L = this.rng.range(110, 150 + Math.min(110, n * 7));
      const p: Pend = { x: this.rng.range(260, 700), y: 70, L, A: this.rng.range(0.5, 0.72 + Math.min(0.32, n * 0.02)), ph: this.rng.range(0, 6) };
      const at = this.rng.range(0, (2 * Math.PI) / this.om(p));
      const path = this.drop(p, this.t + at, []);
      if (path.hit || path.x < 110 || path.x > 850) continue;
      this.bars = [];
      const nb = n < 4 ? 0 : n < 10 ? 1 : 2;
      for (let k = 0, g = 0; k < nb && g < 40; g++) {
        const q: Bar = { x: this.rng.range(140, 820), y: this.rng.range(300, 400), w: this.rng.range(90, 170) };
        let near = false;
        for (let i = 0; i < path.pts.length; i += 2) if (Math.abs(path.pts[i] - q.x) < q.w / 2 + 34 && Math.abs(path.pts[i + 1] - q.y) < 44) near = true;
        if (near || this.bars.some((o) => Math.abs(o.x - q.x) < (o.w + q.w) / 2 + 40) || Math.abs(q.x - p.x) > 360 || Math.hypot(q.x - p.x, q.y - p.y) < L + q.w / 2 + 40) continue;
        this.bars.push(q);
        k += 1;
      }
      this.stars = [];
      const m = path.pts.length / 2;
      for (const u of n < 2 ? [0.55] : [0.32, 0.66]) { const i = Math.floor(m * u) * 2; if (path.pts[i + 1] > 0) this.stars.push({ x: path.pts[i], y: path.pts[i + 1], got: false }); }
      const move = n >= 6 && !two;
      const w = move ? this.rng.range(0.9, 1.2 + Math.min(0.9, n * 0.03)) : 0;
      const B = move ? Math.min(this.rng.range(50, 60 + Math.min(120, n * 6)), path.x - 60, 900 - path.x) : 0;
      this.mouth = { x: path.x, B, w, ph: move ? -w * (this.t + at + path.t) : 0, half: Math.max(27, 40 - n * 0.5) + this.extra };
      this.pends = [p];
      if (two) this.pends.push({ ...p, x: p.x + (p.x > 480 ? -190 : 190), L: L * 0.62, ph: p.ph + 1.7 });
      this.hang();
      this.hunger = 1;
      return;
    }
  }

  private hang(): void {
    const i = this.pends.length > 1 ? (this.combo + this.fed + this.hearts) % 2 : 0;
    const b = this.bob(this.pends[i], this.t);
    this.candy = { p: i, ...b, free: false, gone: false };
  }

  protected step(dt: number, input: Input): void {
    this.chew = Math.max(0, this.chew - dt);
    this.sad = Math.max(0, this.sad - dt);
    if (this.swap > 0) {
      this.swap -= dt;
      if (this.swap <= 0) { if (this.candy?.gone && this.sad <= 0) this.build(); else this.hang(); }
      return;
    }
    const c = this.candy;
    if (!c) return;
    const hold = Math.max(8, 15 - this.fed * 0.22);
    if (!c.free) {
      this.hunger -= dt / hold;
      if (this.hunger <= 0) { this.hunger = 1; this.hurt('Đói quá!', this.mouthAt(this.t), FLOOR - 90); if (this.phase !== 'playing') return; }
      Object.assign(c, this.bob(this.pends[c.p], this.t));
      if (input.btnPressed) { c.free = true; this.sfx('whoosh', 1.4); this.fx('burst', c.x, c.y - 18, { tone: 'info', n: 6 }); }
      return;
    }
    c.vy += G * dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    for (const s of this.stars) if (!s.got && Math.hypot(s.x - c.x, s.y - c.y) < 34) { s.got = true; this.addScore(15 * this.mult); this.fx('burst', s.x, s.y, { tone: 'gold', n: 10 }); this.sfx('coin', 1.2); }
    if (this.bars.some((q) => c.x > q.x - q.w / 2 - 13 && c.x < q.x + q.w / 2 + 13 && Math.abs(c.y - q.y) < 19)) { this.miss('Vướng gỗ!'); return; }
    if (c.y < FLOOR - 26 && c.x > 0 && c.x < 960) return;
    const off = Math.abs(c.x - this.mouthAt(this.t));
    if (off > this.mouth.half + 8 || c.x <= 0 || c.x >= 960) { this.miss(off < this.mouth.half + 40 ? 'Suýt trúng!' : 'Rơi mất kẹo!'); return; }
    this.eat(off);
  }

  private eat(off: number): void {
    const c = this.candy;
    if (!c) return;
    this.combo += 1;
    this.fed += 1;
    this.chew = 0.7;
    const nice = off < 15;
    const all = this.stars.every((s) => s.got);
    const pts = (nice ? 60 : 35) * this.mult + (all ? 30 : 0);
    this.addScore(pts);
    this.fx('float', c.x, FLOOR - 90, { text: `${nice ? 'Ngậm gọn' : 'Măm'}! +${pts}`, tone: nice ? 'gold' : 'good', size: nice ? 32 : 27 });
    this.fx('burst', c.x, FLOOR - 40, { tone: 'gold', n: 20 });
    this.sfx(nice ? 'perfect' : 'good', 0.9 + this.mult * 0.05);
    this.hud('fed', this.fed);
    this.hud('combo', `x${this.mult}`);
    c.gone = true;
    this.swap = 0.75;
    if (this.fed % 6 !== 0) return;
    this.ask('Bé quái no một bữa', `Đã ăn ${this.fed} viên kẹo`, [
      { icon: '👄', title: 'Miệng rộng', desc: 'Dễ đớp trúng hơn' },
      { icon: '🔭', title: 'Ngắm xa', desc: 'Thấy trước đường rơi dài hơn', disabled: this.sight >= 3 },
      { icon: '♥', title: 'Thêm mạng', desc: 'Thêm một mạng', disabled: this.hearts >= 6 },
    ], (i) => {
      if (i === 0) this.extra += 5;
      else if (i === 1) this.sight += 1;
      else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
    });
  }

  private miss(text: string): void {
    const c = this.candy;
    if (!c) return;
    this.hurt(text, Math.max(80, Math.min(880, c.x)), Math.min(c.y, FLOOR - 40) - 30);
    if (this.phase !== 'playing') return;
    c.gone = true;
    this.sad = 0.8;
    for (const s of this.stars) s.got = false;
    this.swap = 0.6;
  }

  private hurt(text: string, x: number, y: number): void {
    this.hearts -= 1;
    this.combo = 0;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.hud('combo', 'x1');
    this.fx('float', x, y, { text, tone: 'bad', size: 27 });
    this.fx('shake', 0, 0, { n: 5 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Bé quái bỏ đi', [`Cho ăn được ${this.fed} viên kẹo`, 'Mẹo: cắt ở biên thì kẹo rơi thẳng xuống, cắt ở giữa thì kẹo văng xa nhất'], this.fed >= 25);
  }

  debug(): Record<string, unknown> {
    return { fed: this.fed, hearts: this.hearts, combo: this.combo, free: Boolean(this.candy?.free) };
  }
}
