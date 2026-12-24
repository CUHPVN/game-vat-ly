import { Sim } from '../../core/sim';
import { type Input, vn } from '../../core/types';

export const U0 = 12;
export const RATED = 10;
const TAU_RC = 0.5;
const G = 1400;
const V_MAX = 760;
export const ANGLE = 0.96;
export type PadKind = 'nha' | 'chuyen' | 'nho';
export interface Pad { id: number; x: number; y: number; bx: number; w: number; C: number; kind: PadKind; phase: number; age: number; fallen: number; hit: number }
export interface Ion { x: number; y: number; used: boolean }
const CS = [0.7, 1, 1.5] as const;

/** Giữ để nạp tụ, nhả để phóng điện thành cú nhảy; quá điện áp định mức thì tụ bị đánh thủng. */
export class NhayTuSim extends Sim {
  pads: Pad[] = [];
  ions: Ion[] = [];
  cur = 0;
  mode: 'stand' | 'air' | 'dead' = 'stand';
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  u = 0;
  charging = false;
  lives = 3;
  jumps = 0;
  combo = 0;
  maxCombo = 0;
  ionCount = 0;
  spin = 0;
  private wait = 0;
  private beep = 0;
  private nextId = 1;

  protected init(): void {
    this.nextId = 1;
    this.pads = [{ id: 0, x: 0, bx: 0, y: 0, w: 130, C: 1, kind: 'nha', phase: 0, age: 0, fallen: 0, hit: 0 }];
    this.ions = [];
    this.cur = 0;
    this.x = this.y = this.vx = this.vy = this.u = 0;
    this.mode = 'stand';
    this.charging = false;
    this.lives = 3;
    this.jumps = this.combo = this.maxCombo = this.ionCount = 0;
    while (this.pads.length < 6) this.addPad();
    this.syncHud();
  }

  private syncHud(): void {
    this.hud('lives', '♥'.repeat(Math.max(0, this.lives)));
    this.hud('ion', `${this.ionCount % 5}/5`);
    this.hud('combo', `x${Math.max(1, this.combo)}`);
  }

  /** v ∝ √W với W = ½CU². */
  static speed(u: number, C: number): number {
    return V_MAX * (u / RATED) * Math.sqrt(C);
  }
  static reach(C: number): number {
    return (NhayTuSim.speed(RATED, C) ** 2 * Math.sin(2 * ANGLE)) / G;
  }
  /** Điện áp cần để từ (0,0) tới (dx, dy); dy < 0 là cao hơn. */
  static needed(dx: number, dy: number, C: number): number {
    const v2 = (G * dx * dx) / (2 * Math.cos(ANGLE) ** 2 * (dx * Math.tan(ANGLE) + dy));
    return (Math.sqrt(v2) / (V_MAX * Math.sqrt(C))) * RATED;
  }
  /** Thời gian nạp tới điện áp u: đường cong mũ, càng đầy càng chậm. */
  static timeTo(u: number, C: number): number {
    return -Math.log(1 - u / U0) * TAU_RC * C;
  }

  private addPad(): void {
    const last = this.pads[this.pads.length - 1];
    const n = this.pads.length;
    const r = this.rng.next();
    const kind: PadKind = n > 7 && r < 0.28 ? 'chuyen' : n > 4 && r < 0.55 ? 'nho' : 'nha';
    const w = kind === 'nho' ? 62 : Math.max(78, 120 - n * 1.2);
    const lo = Math.min(0.62, 0.38 + n * 0.008);
    let dist = NhayTuSim.reach(last.C) * this.rng.range(lo, 0.86);
    const y = Math.max(-90, Math.min(90, last.y + this.rng.range(-70, 70)));
    // Mái cao hơn thì phải gần lại, để luôn nhảy tới được mà chưa chạm 10 V
    while (NhayTuSim.needed(dist, y - last.y, last.C) > RATED * 0.93) dist *= 0.96;
    const x = last.bx + dist;
    const C = n < 3 ? 1 : CS[this.rng.int(0, 3)];
    this.pads.push({ id: this.nextId++, x, bx: x, y, w, C, kind, phase: this.rng.range(0, 6), age: 0, fallen: 0, hit: 0 });
    if (this.rng.next() < 0.6) {
      const u = NhayTuSim.needed(dist, y - last.y, last.C);
      const v = NhayTuSim.speed(u, last.C);
      const t = (v * Math.sin(ANGLE)) / G;
      this.ions.push({ x: last.bx + v * Math.cos(ANGLE) * t, y: last.y - 26 - (v * Math.sin(ANGLE) * t) / 2, used: false });
    }
  }

  get pad(): Pad { return this.pads[this.cur]; }
  get holdLimit(): number { return Math.max(3.6, 8 - this.jumps * 0.1); }

  protected step(dt: number, input: Input): void {
    for (const p of this.pads) {
      p.hit = Math.max(0, p.hit - dt * 3);
      if (p.kind === 'chuyen' && p.fallen === 0) p.x = p.bx + Math.sin(this.t * 1.5 + p.phase) * 34;
      if (p.fallen > 0) p.fallen += dt;
    }
    if (this.mode === 'stand') this.stand(dt, input);
    else if (this.mode === 'air') this.air(dt);
    else {
      this.wait -= dt;
      if (this.wait <= 0) this.respawn();
    }
  }

  private stand(dt: number, input: Input): void {
    const p = this.pad;
    this.x = p.x + Math.max(-p.w / 2, Math.min(p.w / 2, this.x - p.x));
    if (p.kind === 'chuyen') this.x = p.x;
    this.y = p.y;
    if (this.cur > 0) p.age += dt;
    if (p.age > this.holdLimit) {
      p.fallen = 0.01;
      this.sfx('land', 0.5);
      this.die('Mái nhà sập!');
      return;
    }
    if (input.btnPressed) {
      this.charging = true;
      this.u = 0;
    }
    if (!this.charging) return;
    this.u += ((U0 - this.u) / (TAU_RC * p.C)) * dt;
    this.tone(120 + this.u * 60, 0.45);
    this.beep -= dt;
    if (this.u > RATED * 0.86 && this.beep <= 0) {
      this.beep = 0.07;
      this.sfx('tick');
    }
    if (this.u >= RATED) {
      this.fx('boom', this.x, this.y - 26, { tone: 'bad', n: 34 });
      this.sfx('boom');
      this.die('Quá 10 V, tụ bị đánh thủng!');
      return;
    }
    if (input.btnReleased || !input.btnDown) {
      this.charging = false;
      this.tone(0, 0);
      if (this.u < 1.2) {
        this.u = 0;
        return;
      }
      const v = NhayTuSim.speed(this.u, p.C);
      this.vx = v * Math.cos(ANGLE);
      this.vy = -v * Math.sin(ANGLE);
      this.mode = 'air';
      this.spin = 0;
      this.sfx('zap', 0.8 + this.u / 20);
      this.sfx('jump');
      this.fx('burst', this.x, this.y - 10, { tone: 'gold', n: 12 });
    }
  }

  private air(dt: number): void {
    const py = this.y;
    this.vy += G * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.spin += dt * 9;
    this.u = Math.max(0, this.u - dt * 26);
    for (const i of this.ions) {
      if (i.used || Math.hypot(i.x - this.x, i.y - (this.y - 26)) > 46) continue;
      i.used = true;
      this.ionCount += 1;
      this.addScore(20);
      this.sfx('coin');
      this.fx('burst', i.x, i.y, { tone: 'info', n: 12 });
      if (this.ionCount % 5 === 0 && this.lives < 5) {
        this.lives += 1;
        this.fx('float', i.x, i.y - 30, { text: '+1 mạng', tone: 'good', size: 30 });
        this.sfx('power');
      }
      this.syncHud();
    }
    if (this.vy > 0) {
      for (let k = this.cur; k < Math.min(this.pads.length, this.cur + 5); k++) {
        const p = this.pads[k];
        if (p.fallen > 0 || py > p.y || this.y < p.y || Math.abs(this.x - p.x) > p.w / 2 + 17) continue;
        this.land(k);
        return;
      }
    }
    if (this.y > 340) this.die('Hụt chân!');
  }

  private land(k: number): void {
    const p = this.pads[k];
    const skipped = k - this.cur;
    this.mode = 'stand';
    this.y = p.y;
    this.vx = this.vy = 0;
    this.u = 0;
    p.hit = 1;
    if (skipped === 0) {
      this.sfx('land');
      return;
    }
    this.cur = k;
    this.jumps += skipped;
    const off = Math.abs(this.x - p.x);
    const perfect = off < Math.max(9, p.w * 0.13);
    if (perfect) {
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      const pts = 20 + this.combo * 15;
      this.addScore(pts);
      this.fx('float', this.x, this.y - 80, { text: `Chính giữa! +${pts}`, tone: 'gold', size: 24 + Math.min(14, this.combo * 2) });
      this.fx('ring', this.x, this.y - 4, { tone: 'gold', n: 80 });
      this.sfx('perfect', 0.8 + Math.min(1, this.combo * 0.08));
    } else {
      this.combo = 0;
      this.addScore(10);
      const edge = off > p.w / 2;
      this.fx('float', this.x, this.y - 74, { text: edge ? 'Suýt rơi! +10' : '+10', tone: edge ? 'info' : 'good', size: 22 });
      this.sfx('land');
    }
    if (skipped > 1) {
      this.addScore(50 * (skipped - 1));
      this.fx('float', this.x, this.y - 120, { text: `Nhảy cóc +${50 * (skipped - 1)}`, tone: 'info' });
    }
    this.fx('burst', this.x, this.y, { tone: 'info', n: 6 });
    while (this.pads.length < this.cur + 6) this.addPad();
    this.syncHud();
  }

  private die(why: string): void {
    this.mode = 'dead';
    this.charging = false;
    this.wait = 0.95;
    this.lives -= 1;
    this.combo = 0;
    this.tone(0, 0);
    this.fx('float', this.pad.x + 60, Math.min(this.y, 60) - 90, { text: why, tone: 'bad', size: 28 });
    this.fx('shake', 0, 0, { n: 9 });
    this.sfx('hit');
    this.syncHud();
  }

  private respawn(): void {
    if (this.lives <= 0) {
      this.end('Hết tụ dự phòng', [`Nhảy qua ${this.jumps} mái nhà`, `Chuỗi chính giữa dài nhất: ${this.maxCombo}`, `Nhặt ${this.ionCount} hạt điện`], this.jumps >= 30);
      return;
    }
    const p = this.pad;
    p.fallen = 0;
    p.age = 0;
    this.x = p.x;
    this.y = p.y;
    this.vx = this.vy = this.u = 0;
    this.mode = 'stand';
  }

  debug(): Record<string, unknown> {
    const p = this.pad;
    const n = this.pads[this.cur + 1];
    return { mode: this.mode, lives: this.lives, jumps: this.jumps, u: +this.u.toFixed(2), x: Math.round(this.x), need: n && +NhayTuSim.needed(n.x - this.x, n.y - p.y, p.C).toFixed(2), C: p.C, uText: vn(this.u, 1) };
  }
}
