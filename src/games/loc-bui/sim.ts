import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const PL = 210;
export const PR = 750;
export const TOPY = 84;
export const BINY = 452;
export interface Dust { x: number; y: number; q: 1 | -1; m: number; vy: number; ph: number; gold: boolean; done: number; vx: number }
export interface Bin { x: number; to: number; w: number; q: 1 | -1 }

/** Hạt bụi tích điện rơi giữa hai bản kim loại. E = U/d kéo hạt dương và hạt âm về hai phía ngược nhau. */
export class LocBuiSim extends Sim {
  /** Điện áp giữa hai bản, −1..1. Dương: hạt dương bị kéo sang phải. */
  U = 0;
  dust: Dust[] = [];
  bins: Bin[] = [];
  smog = 0;
  combo = 0;
  clean = 0;
  shift = 1;
  best5 = 0;
  private spawnT = 0;
  private shiftT = 0;

  protected init(): void {
    this.U = 0;
    this.dust = [];
    this.bins = [{ x: 350, to: 350, w: 150, q: -1 }, { x: 610, to: 610, w: 150, q: 1 }];
    this.smog = this.combo = this.clean = 0;
    this.shift = 1;
    this.spawnT = 0.4;
    this.shiftT = 20;
    this.hud('clean', 0);
    this.hud('smog', '0%');
    this.hud('combo', 'x1');
  }

  private spawn(): void {
    const lvl = Math.min(1, this.t / 130);
    const q: 1 | -1 = this.rng.next() < 0.5 ? 1 : -1;
    const m = this.shift >= 3 && this.rng.next() < 0.35 ? 1.7 : 1;
    const gold = this.rng.next() < 0.09;
    this.dust.push({ x: this.rng.range(PL + 130, PR - 130), y: TOPY - 6, q, m, vy: (74 + lvl * 46) * (gold ? 1.35 : 1) * this.rng.range(0.92, 1.1), ph: this.rng.range(0, 6), gold, done: 0, vx: 0 });
  }

  private nextShift(): void {
    this.shift += 1;
    this.shiftT = 20;
    this.addScore(100);
    this.smog = Math.max(0, this.smog - 22);
    const swap = this.shift % 2 === 0;
    const w = Math.max(104, 150 - this.shift * 6);
    const gap = this.rng.range(200, 290);
    const c = this.rng.range(PL + gap / 2 + w / 2 + 10, PR - gap / 2 - w / 2 - 10);
    const [a, b] = swap ? [1, 0] : [0, 1];
    this.bins[a].to = c - gap / 2;
    this.bins[b].to = c + gap / 2;
    for (const k of this.bins) k.w = w;
    this.hud('smog', `${Math.round(this.smog)}%`);
    this.fx('float', 480, 220, { text: `Ca ${this.shift}: ${swap ? 'hai thùng đổi chỗ!' : 'thùng dời chỗ'}`, tone: 'info', size: 32 });
    this.sfx('win');
  }

  private miss(d: Dust, text: string, n: number): void {
    d.done = 0.01;
    this.combo = 0;
    this.smog = Math.min(100, this.smog + n);
    this.hud('smog', `${Math.round(this.smog)}%`);
    this.hud('combo', 'x1');
    this.fx('float', d.x, d.y - 14, { text, tone: 'bad', size: 22 });
    this.fx('burst', d.x, d.y, { tone: 'bad', n: 9 });
    this.sfx('error', 0.9);
    if (this.smog >= 100) this.end('Xưởng mù khói', [`Lọc sạch ${this.clean} hạt bụi, tới ca ${this.shift}`, 'Mẹo: hạt dương và hạt âm luôn lệch ngược nhau, nên kéo từng nhịp ngắn'], this.shift >= 5);
  }

  protected step(dt: number, input: Input): void {
    const want = input.usingPointer ? clamp((input.x - 480) / 230, -1, 1) : clamp(this.U + input.moveX * dt * 4, -1, 1);
    this.U += (want - this.U) * Math.min(1, dt * 12);
    if (Math.abs(this.U) < 0.03) this.U *= 0.9;
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawn();
      this.spawnT = Math.max(0.62, 1.75 - this.t * 0.0085) * this.rng.range(0.85, 1.2);
    }
    this.shiftT -= dt;
    if (this.shiftT <= 0) this.nextShift();
    for (const b of this.bins) b.x += clamp(b.to - b.x, -190 * dt, 190 * dt);
    for (const d of this.dust) {
      if (d.done) { d.done += dt; continue; }
      // Trong không khí hạt trôi với tốc độ tỉ lệ với lực điện: hạt nặng trôi chậm hơn
      d.vx += ((d.q * this.U * 190) / d.m - d.vx) * Math.min(1, dt * 9);
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < PL + 14 || d.x > PR - 14) {
        d.x = clamp(d.x, PL + 14, PR - 14);
        this.miss(d, 'Dính vào bản cực', 8);
        if (this.phase !== 'playing') return;
        continue;
      }
      if (d.y < BINY) continue;
      const b = this.bins.find((k) => Math.abs(k.x - d.x) < k.w / 2);
      if (!b) this.miss(d, 'Bay ra ngoài', 8);
      else if (b.q !== d.q) this.miss(d, 'Nhầm thùng', 12);
      else {
        d.done = 0.01;
        this.clean += 1;
        this.combo += 1;
        const k = Math.min(6, 1 + Math.floor(this.combo / 6));
        const mid = Math.abs(b.x - d.x) < 16;
        const pts = (10 + (mid ? 10 : 0) + (d.gold ? 60 : 0) + (d.m > 1 ? 10 : 0)) * k;
        this.addScore(pts);
        this.smog = Math.max(0, this.smog - 0.7);
        this.hud('clean', this.clean);
        this.hud('combo', `x${k}`);
        this.fx('float', d.x, BINY - 14, { text: `+${pts}`, tone: d.gold || mid ? 'gold' : 'good', size: mid ? 26 : 21 });
        this.fx('burst', d.x, BINY, { tone: d.gold ? 'gold' : 'good', n: 7 });
        this.sfx(d.gold ? 'perfect' : 'pickup', 0.8 + Math.min(24, this.combo) * 0.03);
      }
      if (this.phase !== 'playing') return;
    }
    this.dust = this.dust.filter((d) => d.done < 0.4);
    this.hud('smog', `${Math.round(this.smog)}%`);
  }

  debug(): Record<string, unknown> {
    return { U: +this.U.toFixed(2), clean: this.clean, smog: Math.round(this.smog), shift: this.shift, dust: this.dust.length };
  }
}
