import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

/** L chặn tần số cao, C chặn tần số thấp, LC nối tiếp chỉ cho qua đúng f₀, LC song song chặn đúng f₀. */
export type GK = 'L' | 'C' | 'nt' | 'ss';
export interface Gate { x: number; k: GK; lo: number; hi: number; done: boolean; hit: number; drift: number; ph: number }
export interface Coin { x: number; y: number; got: boolean; kind: 'sao' | 'pin' }
export const TOP = 74;
export const BOT = 486;
export const PX = 220;
export const GW = 74;
export const NAMES: Record<GK, string> = { L: 'Cuộn dây L', C: 'Tụ C', nt: 'LC nối tiếp', ss: 'LC song song' };

/** Bạn là một tín hiệu: giữ thì tần số tăng, nhả thì giảm. Đi qua linh kiện nào phải đúng tần số linh kiện đó cho qua. */
export class VuotAiSim extends Sim {
  x = 0;
  /** Vị trí dọc chính là tần số: càng cao f càng lớn. */
  y = 280;
  vy = 0;
  gates: Gate[] = [];
  coins: Coin[] = [];
  hearts = 3;
  passed = 0;
  combo = 0;
  safe = 0;
  amp = 1;
  trail: { x: number; y: number; ph: number }[] = [];
  phase0 = 0;
  /** Sai lệch của cổng vừa qua so với giữa khe, để khen "sát mép". */
  boost = 0;
  private nextX = 900;
  private last: GK = 'ss';

  protected init(): void {
    this.x = 0;
    this.y = 280;
    this.vy = 0;
    this.gates = [];
    this.coins = [];
    this.hearts = 3;
    this.passed = this.combo = 0;
    this.safe = 1;
    this.amp = 1;
    this.trail = [];
    this.phase0 = 0;
    this.boost = 0;
    this.nextX = 820;
    this.last = 'ss';
    this.hud('hearts', '♥♥♥');
    this.hud('passed', 0);
    this.hud('combo', 'x1');
    this.grow();
  }

  get speed(): number { return Math.min(500, 235 + this.passed * 5.5); }
  /** Tần số hiện tại, kHz, theo thang nhân đôi như phím đàn. */
  get f(): number { return 0.2 * 2 ** (((BOT - this.y) / (BOT - TOP)) * 6); }

  private grow(): void {
    while (this.nextX < this.x + 1500) {
      const n = this.gates.length + this.passed;
      const pool: GK[] = n < 2 ? ['L'] : n < 4 ? ['C'] : n < 6 ? ['L', 'C'] : n < 9 ? ['nt', 'L', 'C'] : ['L', 'C', 'nt', 'nt', 'ss', 'ss'];
      let k = pool[this.rng.int(0, pool.length)];
      if (k === this.last && pool.length > 1) k = pool[this.rng.int(0, pool.length)];
      this.last = k;
      const gap = Math.max(98, 190 - this.passed * 2);
      let lo = 0;
      let hi = 0;
      if (k === 'L') { lo = this.rng.range(250, 370); hi = BOT; } else if (k === 'C') { lo = TOP; hi = this.rng.range(190, 310); } else if (k === 'nt') { const m = this.rng.range(TOP + 70, BOT - 70); lo = m - gap / 2; hi = m + gap / 2; } else { const m = this.rng.range(200, 360); const h = Math.min(120, 74 + this.passed); lo = m - h / 2; hi = m + h / 2; }
      const drift = this.passed + this.gates.length > 16 && (k === 'nt' || k === 'ss') && this.rng.next() < 0.5 ? this.rng.range(22, 48) : 0;
      const g: Gate = { x: this.nextX, k, lo, hi, done: false, hit: 0, drift, ph: this.rng.range(0, 6) };
      this.gates.push(g);
      const mid = this.open(g);
      // Sao dẫn đường: chỉ chỗ mà linh kiện sắp tới cho qua
      for (let i = 0; i < 3; i++) this.coins.push({ x: this.nextX - 60 + i * 74, y: clamp(mid, TOP + 24, BOT - 24), got: false, kind: 'sao' });
      if (n > 5 && this.rng.next() < 0.12) this.coins.push({ x: this.nextX + 210, y: this.rng.range(TOP + 40, BOT - 40), got: false, kind: 'pin' });
      this.nextX += this.rng.range(370, 470) + this.speed * 0.32;
    }
  }

  /** Giữa vùng cho qua của một cổng. */
  open(g: Gate): number {
    const [lo, hi] = this.span(g);
    if (g.k === 'ss') return lo - TOP > BOT - hi ? (TOP + lo) / 2 : (hi + BOT) / 2;
    return (lo + hi) / 2;
  }
  span(g: Gate): [number, number] { const d = g.drift * Math.sin(this.t * 1.7 + g.ph); return [g.lo + d, g.hi + d]; }
  /** Tổng trở ở tần số đang đi có cho qua không. */
  blocks(g: Gate, y: number): boolean {
    const [lo, hi] = this.span(g);
    const r = 9;
    return g.k === 'ss' ? y > lo - r && y < hi + r : y < lo + r || y > hi - r;
  }

  protected step(dt: number, input: Input): void {
    const up = input.btnDown || input.moveY < 0;
    this.vy += ((up ? -430 : 390) - this.vy * 0.9) * dt * 3.1;
    this.vy = clamp(this.vy, -400, 380);
    this.y += this.vy * dt;
    if (this.y < TOP + 12) { this.y = TOP + 12; this.vy = Math.max(0, this.vy); }
    if (this.y > BOT - 12) { this.y = BOT - 12; this.vy = Math.min(0, this.vy); }
    this.x += this.speed * dt * (this.boost > 0 ? 1.25 : 1);
    this.boost = Math.max(0, this.boost - dt);
    this.safe = Math.max(0, this.safe - dt);
    this.phase0 += dt * (6 + ((BOT - this.y) / (BOT - TOP)) * 46);
    this.trail.push({ x: this.x, y: this.y, ph: this.phase0 });
    if (this.trail.length > 170) this.trail.shift();
    this.tone(150 * 2 ** (((BOT - this.y) / (BOT - TOP)) * 2.4), 0.022);
    this.grow();
    for (const g of this.gates) {
      g.hit = Math.max(0, g.hit - dt);
      const dx = g.x - this.x;
      if (!g.done && Math.abs(dx) < GW / 2 && this.safe <= 0 && this.blocks(g, this.y)) { this.crash(g); if (this.phase !== 'playing') return; }
      if (!g.done && dx < -GW / 2) this.clear(g);
    }
    for (const c of this.coins) if (!c.got && Math.hypot(c.x - this.x, c.y - this.y) < 30) {
      c.got = true;
      if (c.kind === 'sao') { this.addScore(5 * this.mult); this.sfx('coin', 1 + (this.combo % 8) * 0.05); this.fx('burst', PX, this.y, { tone: 'gold', n: 5 }); } else {
        if (this.hearts < 3) this.hearts += 1; else this.addScore(80);
        this.hud('hearts', '♥'.repeat(this.hearts));
        this.fx('float', PX, this.y - 30, { text: 'Khuếch đại!', tone: 'good', size: 24 });
        this.sfx('power');
      }
    }
    this.gates = this.gates.filter((g) => g.x > this.x - 420);
    this.coins = this.coins.filter((c) => c.x > this.x - 300 && !c.got);
    this.hud('f', `${this.f < 1 ? this.f.toFixed(2).replace('.', ',') : this.f.toFixed(1).replace('.', ',')} kHz`);
  }

  get mult(): number { return Math.min(5, 1 + Math.floor(this.combo / 5)); }

  private clear(g: Gate): void {
    g.done = true;
    if (g.hit > 0) return;
    this.passed += 1;
    this.combo += 1;
    this.hud('passed', this.passed);
    this.hud('combo', `x${this.mult}`);
    const [lo, hi] = this.span(g);
    const edge = Math.min(Math.abs(this.y - lo), Math.abs(this.y - hi));
    const pts = (g.k === 'nt' ? 30 : g.k === 'ss' ? 25 : 15) * this.mult;
    this.addScore(pts + (edge < 26 ? 15 * this.mult : 0));
    this.fx('float', PX + 20, this.y - 34, { text: edge < 26 ? `Sát ngưỡng! +${pts + 15 * this.mult}` : g.k === 'nt' ? `Cộng hưởng! +${pts}` : `+${pts}`, tone: g.k === 'nt' || edge < 26 ? 'gold' : 'good', size: g.k === 'nt' ? 27 : 22 });
    this.sfx(g.k === 'nt' ? 'perfect' : 'good', 0.9 + this.mult * 0.06);
    if (this.passed % 15 === 0) { this.boost = 1.6; this.fx('float', 480, 120, { text: `Qua ${this.passed} cửa, tăng tốc!`, tone: 'info', size: 30 }); this.sfx('win', 1.3); }
  }

  private crash(g: Gate): void {
    this.hearts -= 1;
    g.hit = 9;
    this.combo = 0;
    this.safe = 1.3;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.hud('combo', 'x1');
    const [lo, hi] = this.span(g);
    const why = g.k === 'L' ? 'L chặn tần số cao' : g.k === 'C' ? 'C chặn tần số thấp' : g.k === 'nt' ? 'Lệch tần số cộng hưởng' : 'LC song song chặn đúng f₀';
    this.fx('boom', PX, this.y, { text: why, tone: 'bad', n: 26, size: 90 });
    this.sfx('boom');
    this.hitStop(5);
    this.vy = g.k === 'ss' ? (this.y < (lo + hi) / 2 ? -240 : 240) : this.y < (lo + hi) / 2 ? 260 : -260;
    if (this.hearts <= 0) this.end('Tín hiệu tắt hẳn', [`Qua ${this.passed} cửa`, 'Mẹo: gặp L thì xuống thấp, gặp C thì lên cao, LC nối tiếp thì chui đúng khe'], this.passed >= 30);
  }

  debug(): Record<string, unknown> {
    return { x: Math.round(this.x), y: Math.round(this.y), hearts: this.hearts, passed: this.passed, combo: this.combo };
  }
}
