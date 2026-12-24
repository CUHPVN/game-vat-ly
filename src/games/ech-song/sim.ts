import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

export const D = 72;
export const SEA = 330;
/** Giữ lâu hơn ngần này (giây) thì thành cú nhảy một bước sóng. */
export const LONG = 0.18;
/** Vùng sóng: bước sóng tính bằng số lá, f tính bằng Hz. */
export interface Zone { from: number; to: number; n: number; f: number; A: number; t0: number }
export interface Pad { i: number; gone: boolean; fly: number; heart: boolean }

/** Ếch cưỡi sóng: lá sen nhấp nhô theo sóng chạy. Lá ở đáy sóng thì chìm, phải nhảy theo ngọn sóng. */
export class EchSongSim extends Sim {
  zones: Zone[] = [];
  pads = new Map<number, Pad>();
  /** Chỉ số lá đang đứng. */
  at = 0;
  from = 0;
  air = 0;
  airT = 0;
  hold = 0;
  wet = 0;
  lives = 4;
  combo = 0;
  heron = -8;
  safe = 0;
  eaten = 0;
  far = 0;

  protected init(): void {
    this.zones = [{ from: -20, to: 3, n: 6, f: 0, A: 0, t0: 0 }];
    this.pads = new Map();
    this.at = 1;
    this.from = 1;
    this.air = this.airT = this.hold = this.wet = 0;
    this.lives = 4;
    this.combo = this.eaten = this.far = 0;
    this.heron = -9;
    this.safe = 0;
    this.grow();
    this.hud('lives', '♥♥♥♥');
    this.hud('dist', '0 lá');
    this.hud('combo', 'x1');
  }

  get mult(): number { return Math.min(5, 1 + Math.floor(this.combo / 8)); }
  zone(i: number): Zone { return this.zones.find((z) => i >= z.from && i <= z.to) ?? this.zones[this.zones.length - 1]; }
  rock(i: number): boolean { return this.zone(i).A === 0; }
  /** Li độ của lá thứ i, từ −1 tới 1. Lá cách nhau đúng một bước sóng thì luôn cùng pha. */
  u(i: number): number {
    const z = this.zone(i);
    if (z.A === 0) return 0.35;
    return Math.sin(2 * Math.PI * (z.f * (this.t - z.t0) - (i - z.from) / z.n));
  }
  h(i: number): number { return SEA - this.u(i) * (this.zone(i).A || 60); }
  pad(i: number): Pad { return this.pads.get(i) ?? { i, gone: true, fly: 0, heart: false }; }
  get here(): Zone { return this.zone(this.at); }

  private grow(): void {
    let last = this.zones[this.zones.length - 1];
    while (last.to < this.at + 34) {
      const k = this.zones.length;
      if (last.A === 0) {
        const lv = Math.floor(k / 2);
        const n = [6, 8, 5, 7, 6, 9, 5][lv % 7];
        const f = Math.min(0.85, 0.27 + lv * 0.04) * (6 / n) ** 0.4;
        last = { from: last.to + 1, to: last.to + 18 + Math.min(12, lv * 2), n, f, A: 66 + (lv % 3) * 12, t0: 0 };
      } else last = { from: last.to + 1, to: last.to + 3, n: 6, f: 0, A: 0, t0: 0 };
      this.zones.push(last);
    }
    const top = last.to;
    for (let i = Math.floor(this.at) - 12; i <= top; i++) if (!this.pads.has(i)) {
      const z = this.zone(i);
      const prev = this.pads.get(i - 1);
      // Trước chỗ mất lá luôn nhảy được một bước sóng: lá đáp xuống và lá kế nó phải còn
      const landed = this.pads.get(i + 1 - z.n)?.gone || this.pads.get(i - z.n)?.gone;
      const gone = z.A > 0 && i > 30 && i > z.from + 1 && i - 1 + z.n <= z.to + 3 && !prev?.gone && !landed && this.rng.next() < Math.min(0.26, i / 380);
      this.pads.set(i, { i, gone, fly: z.A > 0 && this.rng.next() < 0.26 ? 1 : 0, heart: z.A === 0 && i > 20 && i === z.from + 1 && this.rng.next() < 0.3 });
    }
    for (const i of this.pads.keys()) if (i < this.at - 16) this.pads.delete(i);
    this.zones = this.zones.filter((z) => z.to > this.at - 20);
  }

  /** Nhảy n lá. Trên không thì sóng vẫn chạy. */
  private hop(n: number): void {
    this.from = this.at;
    this.at += n;
    this.air = n;
    this.airT = 0;
    this.sfx('jump', n > 1 ? 0.8 : 1.1);
  }

  protected step(dt: number, input: Input): void {
    this.safe = Math.max(0, this.safe - dt);
    if (this.air) {
      this.airT += dt / (this.air > 1 ? 0.4 : 0.19);
      if (input.btnPressed) this.hold = 0.0001;
      if (this.airT >= 1) this.land();
      return this.chase(dt);
    }
    if (input.btnPressed) this.hold = 0.0001;
    if (this.hold > 0) {
      if (input.btnDown) {
        this.hold += dt;
        if (this.hold > LONG && this.hold - dt <= LONG) this.sfx('tick', 1.6);
      } else {
        const long = this.hold > LONG;
        this.hold = 0;
        this.hop(long ? (this.rock(this.at) ? 3 : this.here.n) : 1);
        return;
      }
    }
    // Lá chìm dưới mặt nước thì ếch bị ướt
    const u = this.u(this.at);
    if (!this.rock(this.at) && u < -0.42) {
      this.wet += dt / 0.6;
      if (this.wet >= 1) { this.lose('Lá chìm mất!'); return; }
    } else this.wet = Math.max(0, this.wet - dt * 3);
    this.chase(dt);
  }

  private chase(dt: number): void {
    // Con cò đuổi phía sau: đứng lâu trên đá là nó tới
    const v = this.at < 3 && this.t < 9 ? 0 : Math.min(3.8, 1 + this.at * 0.012);
    this.heron = Math.max(this.heron + v * dt, this.at - 11);
    if (this.heron > this.at - 0.6 && this.safe <= 0) { this.heron -= 7; this.lose('Cò mổ trúng!'); }
  }

  private land(): void {
    const long = this.air > 1;
    this.air = 0;
    this.wet = 0;
    const p = this.pad(this.at);
    if (p.gone) { this.lose('Không có lá!'); return; }
    this.sfx('land', 1.2);
    const x = this.at * D;
    const y = this.h(this.at);
    const gain = this.at - this.far;
    if (gain > 0) {
      this.far = this.at;
      const u = this.u(this.at);
      this.combo += 1;
      const top = u > 0.72 && !this.rock(this.at);
      const pts = (gain * 5 + (top ? 8 : 0) + (long ? 10 : 0)) * this.mult;
      this.addScore(pts);
      if (long && !this.rock(this.at)) this.fx('float', x, y - 60, { text: `Đúng một bước sóng! +${pts}`, tone: 'gold', size: 23 });
      else if (top && this.combo % 3 === 0) this.fx('float', x, y - 56, { text: `Ngọn sóng! +${pts}`, tone: 'good', size: 21 });
      this.hud('dist', `${this.far} lá`);
    }
    if (p.fly) { p.fly = 0; this.eaten += 1; this.addScore(15 * this.mult); this.fx('burst', x, y - 40, { tone: 'gold', n: 7 }); this.sfx('coin', 1.2); }
    if (p.heart) { p.heart = false; if (this.lives < 4) this.lives += 1; else this.addScore(60); this.hud('lives', '♥'.repeat(this.lives)); this.fx('float', x, y - 70, { text: 'Thêm mạng!', tone: 'good', size: 25 }); this.sfx('power'); }
    if (this.rock(this.at) && !this.rock(this.at - 1) && this.at > 5) this.fx('float', x + 60, 130, { text: `Sóng kế: λ = ${this.zones.find((z) => z.from > this.at)?.n ?? ''} lá`, tone: 'info', size: 28 });
    this.hud('combo', `x${this.mult}`);
    this.grow();
  }

  private lose(text: string): void {
    this.lives -= 1;
    this.combo = 0;
    this.wet = 0;
    this.hold = 0;
    this.air = 0;
    this.hud('lives', '♥'.repeat(Math.max(0, this.lives)));
    this.hud('combo', 'x1');
    this.fx('boom', this.at * D, SEA, { text, tone: 'bad', n: 24, size: 80 });
    this.sfx('hit');
    if (this.lives <= 0) { this.end('Ếch rơi xuống ao', [`Vượt ${this.far} lá, đớp ${this.eaten} con ruồi`, 'Mẹo: hai lá cách nhau đúng một bước sóng luôn nhấp nhô giống hệt nhau, nhảy xa là an toàn'], this.far >= 120); return; }
    this.safe = 1.6;
    // Về tảng đá gần nhất phía sau
    let i = this.at;
    while (!this.rock(i)) i -= 1;
    this.at = this.from = i;
    this.heron = i - 9;
  }

  debug(): Record<string, unknown> {
    return { at: this.at, far: this.far, lives: this.lives, u: +this.u(this.at).toFixed(2), eaten: this.eaten };
  }
}
