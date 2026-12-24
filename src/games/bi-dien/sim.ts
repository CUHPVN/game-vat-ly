import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const X0 = 262;
export const X1 = 698;
export const TOP = 58;
export const R = 11;
export const KE = 5200;
export const PIV = [{ x: 372, y: 462, s: 1 }, { x: 588, y: 462, s: -1 }];
export const LEN = 81;
export const REST = 0.44;
export const UP = -0.5;
/** Tường: hai góc trên vát, hai máng dốc xuống tay gạt. */
export const WALLS: number[][] = [
  [X0, 108, X0 + 52, TOP], [X1, 108, X1 - 52, TOP],
  [X0, 392, 372, 456], [X1, 392, 588, 456],
];
export interface Bump { x: number; y: number; r: number; q: number; pop: number }
export interface Lamp { x: number; y: number; on: boolean; pop: number }
interface Ball { x: number; y: number; vx: number; vy: number }

/** Pinball Điện: trụ cùng dấu đẩy bi, trụ trái dấu hút bi. Đổi dấu bi khi đang ở sát trụ là phóng vọt đi. */
export class BiDienSim extends Sim {
  ball: Ball = { x: 480, y: 80, vx: 0, vy: 0 };
  sign = 1;
  flip = [REST, REST];
  held = [false, false];
  bumps: Bump[] = [];
  lamps: Lamp[] = [];
  table = 1;
  balls = 3;
  ready = 0;
  live = 0;
  save = 0;
  mult = 1;
  cool = 0;
  coolMax = 1.1;
  trail: number[] = [];
  stuck = 0;
  orbit = 0;
  lit = 0;
  kick = 1;

  protected init(): void {
    this.table = this.mult = this.kick = 1;
    this.balls = 3;
    this.sign = 1;
    this.lit = this.cool = this.save = this.stuck = this.orbit = 0;
    this.coolMax = 1.1;
    this.flip = [REST, REST];
    this.held = [false, false];
    this.layout();
    this.serve();
    this.show();
  }

  private show(): void {
    this.hud('balls', '●'.repeat(Math.max(0, this.balls)));
    this.hud('table', this.table);
    this.hud('lamps', `${this.lamps.filter((l) => l.on).length}/${this.lamps.length}`);
    this.hud('mult', `x${this.mult}`);
  }

  private serve(): void {
    this.ball = { x: 480, y: 84, vx: 0, vy: 0 };
    this.ready = 3;
    this.live = 0;
    this.trail = [];
  }

  private layout(): void {
    const n = Math.min(5, 3 + Math.floor(this.table / 3));
    this.bumps = [];
    for (let i = 0, g = 0; i < n && g < 300; g++) {
      const b: Bump = { x: this.rng.range(X0 + 70, X1 - 70), y: this.rng.range(150, 330), r: 24, q: i % 2 ? -1 : 1, pop: 0 };
      if (this.bumps.some((o) => Math.hypot(o.x - b.x, o.y - b.y) < 104)) continue;
      this.bumps.push(b);
      i += 1;
    }
    this.lamps = [];
    const m = Math.min(8, 3 + this.table);
    for (let i = 0, g = 0; i < m && g < 400; g++) {
      const l: Lamp = { x: this.rng.range(X0 + 26, X1 - 26), y: this.rng.range(112, 372), on: false, pop: 0 };
      if (this.bumps.some((o) => Math.hypot(o.x - l.x, o.y - l.y) < 56) || this.lamps.some((o) => Math.hypot(o.x - l.x, o.y - l.y) < 62)) continue;
      this.lamps.push(l);
      i += 1;
    }
  }

  /** Điện thế do các trụ gây ra tại một điểm. */
  volt(x: number, y: number): number { return this.bumps.reduce((a, b) => a + (b.q * KE) / Math.max(b.r, Math.hypot(x - b.x, y - b.y)), 0); }
  /** Thế năng điện của bi: W = q·V. */
  get W(): number { return this.sign * this.volt(this.ball.x, this.ball.y); }
  get speed(): number { return Math.hypot(this.ball.vx, this.ball.vy); }

  protected step(dt: number, input: Input): void {
    for (const b of this.bumps) b.pop = Math.max(0, b.pop - dt * 4);
    for (const l of this.lamps) l.pop = Math.max(0, l.pop - dt * 2);
    this.cool = Math.max(0, this.cool - dt);
    const down = input.btnDown;
    const L = input.usingPointer ? down && input.x < 480 : down || input.moveX < 0;
    const Rr = input.usingPointer ? down && input.x >= 480 : down || input.moveX > 0;
    [L, Rr].forEach((on, i) => { if (on && !this.held[i]) this.sfx('clank', 1.5); this.held[i] = on; });
    if (input.altPressed && this.cool <= 0) this.swap();
    if (this.ready > 0) {
      this.ready -= dt;
      this.ball.x = 480 + Math.sin(this.t * 2.2) * 120;
      if (input.btnPressed && this.ready < 2.7) this.ready = 0;
      if (this.ready <= 0) { this.ball.vx = this.rng.range(-130, 130); this.ball.vy = 60; this.save = 5; this.sfx('whoosh'); }
      return;
    }
    this.live += dt;
    this.save = Math.max(0, this.save - dt);
    const n = 8;
    for (let i = 0; i < n; i++) this.sub(dt / n);
    this.trail.push(this.ball.x, this.ball.y);
    if (this.trail.length > 28) this.trail.splice(0, 2);
    this.tone(120 + this.speed * 0.35, Math.min(0.02, this.speed / 50000));
    this.touch(dt);
    if (this.ball.y > 560) this.drain();
  }

  private swap(): void {
    this.sign = -this.sign;
    this.cool = this.coolMax;
    this.sfx('zap', this.sign > 0 ? 1.2 : 0.8);
    this.fx('burst', this.ball.x, this.ball.y, { tone: this.sign > 0 ? 'bad' : 'info', n: 12 });
    // Vừa hút vào sát lõi rồi đổi dấu: thế năng âm lật thành dương, bi bị bắn ra
    if (this.W > 105 && this.ready <= 0) {
      const pts = Math.round(this.W / 5) * 5 * this.mult;
      this.addScore(pts);
      this.fx('float', this.ball.x, this.ball.y - 34, { text: `Lật thế năng +${pts}`, tone: 'gold', size: 25 });
      this.sfx('perfect', 0.9);
    }
  }

  private sub(h: number): void {
    const b = this.ball;
    let ax = 0;
    let ay = 345 + this.table * 12;
    for (const o of this.bumps) {
      const dx = b.x - o.x;
      const dy = b.y - o.y;
      const d = Math.max(o.r, Math.hypot(dx, dy));
      // Lực là độ dốc của điện thế: F = q·Q·k/d²
      const f = (this.sign * o.q * KE * 210) / (d * d);
      ax += (f * dx) / d;
      ay += (f * dy) / d;
    }
    b.vx += ax * h;
    b.vy += ay * h;
    const v = Math.hypot(b.vx, b.vy);
    if (v > 820) { b.vx *= 820 / v; b.vy *= 820 / v; }
    b.x += b.vx * h;
    b.y += b.vy * h;
    for (let i = 0; i < 2; i++) {
      const was = this.flip[i];
      this.flip[i] = clamp(was + (this.held[i] ? -1 : 1) * 17 * h, UP, REST);
      this.paddle(i, (this.flip[i] - was) / h);
    }
    for (const w of WALLS) this.wall(w);
    if (b.x < X0 + R) { b.x = X0 + R; b.vx = Math.abs(b.vx) * 0.72; }
    if (b.x > X1 - R) { b.x = X1 - R; b.vx = -Math.abs(b.vx) * 0.72; }
    if (b.y < TOP + R) { b.y = TOP + R; b.vy = Math.abs(b.vy) * 0.6; }
    for (const o of this.bumps) this.bump(o);
  }

  private wall(w: number[]): void {
    const b = this.ball;
    const p = near(b.x, b.y, w);
    const d = Math.hypot(b.x - p.x, b.y - p.y);
    if (d >= R + 3 || d < 0.01) return;
    const nx = (b.x - p.x) / d;
    const ny = (b.y - p.y) / d;
    b.x = p.x + nx * (R + 3);
    b.y = p.y + ny * (R + 3);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { b.vx -= 1.45 * vn * nx; b.vy -= 1.45 * vn * ny; }
  }

  tipOf(i: number): { x: number; y: number } { const p = PIV[i]; return { x: p.x + p.s * Math.cos(this.flip[i]) * LEN, y: p.y + Math.sin(this.flip[i]) * LEN }; }

  private paddle(i: number, spin: number): void {
    const b = this.ball;
    const p = PIV[i];
    const e = this.tipOf(i);
    const q = near(b.x, b.y, [p.x, p.y, e.x, e.y]);
    const d = Math.hypot(b.x - q.x, b.y - q.y);
    const rr = R + 9;
    if (d >= rr || d < 0.01) return;
    const nx = (b.x - q.x) / d;
    const ny = (b.y - q.y) / d;
    b.x = q.x + nx * rr;
    b.y = q.y + ny * rr;
    // Vận tốc của điểm chạm trên tay gạt: v = ω × r
    const ux = -(q.y - p.y) * spin * p.s;
    const uy = (q.x - p.x) * spin * p.s;
    const vn = (b.vx - ux) * nx + (b.vy - uy) * ny;
    if (vn >= 0) return;
    const k = spin < -1 ? 1.34 : 1.3;
    b.vx -= k * vn * nx;
    b.vy -= k * vn * ny;
    if (spin < -1 && vn < -150) this.sfx('hit', 1.3);
  }

  private bump(o: Bump): void {
    const b = this.ball;
    const dx = b.x - o.x;
    const dy = b.y - o.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d >= o.r + R) return;
    const nx = dx / d;
    const ny = dy / d;
    b.x = o.x + nx * (o.r + R);
    b.y = o.y + ny * (o.r + R);
    const vn = b.vx * nx + b.vy * ny;
    const same = o.q === this.sign;
    // Trụ cùng dấu hất mạnh, trụ trái dấu thì bi dính, lăn quanh
    const out = same ? Math.max(260, -vn * 0.9) * this.kick : Math.max(0, -vn * 0.25);
    b.vx += (out - vn) * nx;
    b.vy += (out - vn) * ny;
    if (o.pop > 0.4) return;
    o.pop = 1;
    if (!same) { this.sfx('tick', 0.8); return; }
    const pts = 10 * this.mult;
    this.addScore(pts);
    this.fx('float', o.x, o.y - 34, { text: `+${pts}`, tone: 'good', size: 20 });
    this.fx('burst', b.x, b.y, { tone: 'info', n: 7 });
    this.sfx('boom', 1.8);
  }

  private touch(dt: number): void {
    const b = this.ball;
    const slow = this.speed < 46 && b.y < 440;
    this.stuck = slow ? this.stuck + dt : 0;
    if (this.stuck > 1.6) { this.stuck = 0; b.vx += this.rng.range(-240, 240); b.vy -= 220; this.fx('shake', 0, 0, { n: 5 }); this.sfx('boom', 0.6); }
    const hold = this.bumps.find((o) => o.q !== this.sign && Math.hypot(o.x - b.x, o.y - b.y) < o.r + R + 16);
    this.orbit = hold ? this.orbit + dt : 0;
    // Bám trụ hút lâu quá thì bi tự mất điện tích trái dấu, không cho đứng chờ
    if (this.orbit > 3.2) { this.orbit = 0; this.sign = -this.sign; this.sfx('zap', 0.6); this.fx('float', b.x, b.y - 30, { text: 'Nhiễm điện theo trụ', tone: 'info', size: 20 }); }
    for (const l of this.lamps) if (!l.on && Math.hypot(l.x - b.x, l.y - b.y) < 27) {
      l.on = true;
      l.pop = 1;
      this.lit += 1;
      const pts = 30 * this.mult;
      this.addScore(pts);
      this.fx('burst', l.x, l.y, { tone: 'gold', n: 12 });
      this.fx('float', l.x, l.y - 24, { text: `+${pts}`, tone: 'gold', size: 22 });
      this.sfx('coin', 0.9 + this.lamps.filter((o) => o.on).length * 0.08);
      this.show();
    }
    if (this.lamps.every((l) => l.on)) this.clear();
  }

  private clear(): void {
    const pts = 150 * this.table;
    this.addScore(pts);
    this.table += 1;
    this.mult = Math.min(6, this.mult + 1);
    this.fx('flash', 0, 0, { tone: 'gold' });
    this.fx('float', 480, 250, { text: `Sáng hết đèn! +${pts}`, tone: 'gold', size: 36 });
    this.sfx('win');
    this.tone(0, 0);
    this.ask('Sáng cả bàn', `Lên bàn ${this.table}, điểm nhân ${this.mult}`, [
      { icon: '●', title: 'Thêm bi', desc: 'Được thêm một viên bi', disabled: this.balls >= 4 },
      { icon: '±', title: 'Đổi dấu nhanh', desc: 'Nghỉ ít hơn giữa hai lần đổi dấu', disabled: this.coolMax < 0.5 },
      { icon: '💥', title: 'Trụ hất mạnh', desc: 'Trụ cùng dấu hất bi mạnh hơn 15%' },
    ], (i) => {
      if (i === 0) this.balls += 1;
      else if (i === 1) this.coolMax -= 0.35;
      else this.kick *= 1.15;
      this.layout();
      this.serve();
      this.show();
    });
  }

  private drain(): void {
    this.tone(0, 0);
    if (this.save > 0) { this.fx('float', 480, 420, { text: 'Trả lại bi', tone: 'info', size: 26 }); this.sfx('pickup'); this.serve(); return; }
    this.balls -= 1;
    this.mult = Math.max(1, this.mult - 1);
    this.fx('float', 480, 420, { text: 'Lọt bi!', tone: 'bad', size: 32 });
    this.fx('shake', 0, 0, { n: 7 });
    this.sfx('error');
    this.show();
    if (this.balls <= 0) { this.end('Hết bi', [`Tới bàn ${this.table}, thắp ${this.lit} đèn`, 'Mẹo: để trụ trái dấu hút bi vào sát, rồi đổi dấu. Thế năng lật từ âm sang dương, bi vọt đi'], this.table >= 5); return; }
    this.serve();
  }

  debug(): Record<string, unknown> {
    return { table: this.table, balls: this.balls, lit: this.lit, mult: this.mult, sign: this.sign };
  }
}

export function near(x: number, y: number, w: number[]): { x: number; y: number } {
  const dx = w[2] - w[0];
  const dy = w[3] - w[1];
  const u = clamp(((x - w[0]) * dx + (y - w[1]) * dy) / (dx * dx + dy * dy), 0, 1);
  return { x: w[0] + dx * u, y: w[1] + dy * u };
}
