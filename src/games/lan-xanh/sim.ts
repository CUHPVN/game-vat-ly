import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type CarKind = 'xedap' | 'xemay' | 'oto';
export interface Car { kind: CarKind; s: number; lane: number; goal: number; v: number; v0: number; hit: boolean; near: boolean }
export interface Meal { s: number; lane: number; got: boolean }
/** Đèn ở vị trí `at` (mét). Xanh khi (t + off) mod T < on. */
export interface Light { at: number; T: number; on: number; off: number; done: boolean; free: number }
/** Tốc độ thật lấy từ bảng 8.2 trong sách. */
export const SPEED: Record<CarKind, number> = { xedap: 4, xemay: 7, oto: 14 };
export const VMIN = 4;
export const VMAX = 28;
export const LANE = 92;
/** 1 mét dài bằng mấy điểm ảnh. */
export const PX = 8;

/** Làn Sóng Xanh: chọn tốc độ v = s : t sao cho tới ngã tư đúng lúc đèn xanh. */
export class LanXanhSim extends Sim {
  s = 0;
  v = 12;
  want = 12;
  /** Vị trí ngang tính theo làn: −1, 0, 1. */
  lane = 0;
  cars: Car[] = [];
  meals: Meal[] = [];
  lights: Light[] = [];
  hearts = 4;
  passed = 0;
  streak = 0;
  level = 1;
  left = 30;
  bonus = 0;
  wide = 0;
  safe = 0;
  jam = 0;
  private nextAt = 5;

  protected init(): void {
    this.s = 0; this.v = this.want = 12; this.lane = 0;
    this.cars = []; this.meals = []; this.lights = [];
    this.hearts = 4;
    this.passed = this.streak = this.bonus = this.wide = this.safe = this.jam = 0;
    this.level = 1; this.left = 30; this.nextAt = 5;
    this.addLight();
    this.hud('hearts', '♥♥♥♥'); this.hud('passed', 0); this.hud('left', '30 s'); this.hud('combo', 'x1');
  }

  get mult(): number { return 1 + Math.min(5, Math.floor(this.streak / 3)); }
  get light(): Light { return this.lights[this.lights.length - 1]; }
  get dist(): number { return this.light.at - this.s; }
  isGreen(l: Light, t = this.t): boolean { return (t + l.off) % l.T < l.on; }
  /** Còn bao lâu nữa thì đèn đổi. */
  turnIn(l: Light): number { const k = (this.t + l.off) % l.T; return k < l.on ? l.on - k : l.T - k; }
  /** Các khoảng tốc độ tới nơi đúng lúc đèn xanh: v = s : t. */
  windows(): [number, number][] {
    const l = this.light; const d = Math.max(1, this.dist); const out: [number, number][] = [];
    const k = (this.t + l.off) % l.T;
    for (let i = 0; i < 4; i++) {
      const a = i * l.T - k; const b = a + l.on;
      if (b <= 0.05) continue;
      const hi = a <= 0 ? VMAX : d / a; const lo = d / b;
      if (hi < VMIN || lo > VMAX) continue;
      out.push([Math.max(VMIN, lo), Math.min(VMAX, hi)]);
    }
    return out;
  }

  private addLight(): void {
    const lv = this.level;
    const from = this.lights.length ? this.light.at : 10;
    const gap = this.rng.range(92, 122) + Math.min(60, lv * 6);
    const at = from + gap;
    const vt = this.passed < 2 ? 14 : this.rng.range(12, 25);
    const on = Math.max(1.3, 4.3 - lv * 0.38) + this.wide;
    const T = on + this.rng.range(3.6, 5);
    // Đặt pha sao cho đi với tốc độ vt thì tới giữa lúc đèn xanh
    const hit = this.t + (at - this.s) / vt - on / 2;
    const off = ((-hit % T) + T) % T;
    const free = this.rng.int(-1, 2);
    this.lights.push({ at, T, on, off, done: false, free });
    if (this.lights.length > 4) this.lights.shift();
    const n = Math.min(4 + lv, Math.floor(this.passed / 2) + (this.passed > 0 ? 1 : 0));
    for (let i = 0; i < n; i++) {
      let lane = this.rng.int(-1, 2);
      if (lane === free) lane = lane === 1 ? -1 : lane + 1;
      const r = this.rng.next();
      const kind: CarKind = r < 0.35 ? 'xedap' : r < 0.75 ? 'xemay' : 'oto';
      const s = from + 34 + (i / n) * (gap - 40);
      if (this.cars.some((q) => q.goal === lane && Math.abs(q.s - s) < 11)) continue;
      this.cars.push({ kind, s, lane, goal: lane, v: SPEED[kind], v0: SPEED[kind], hit: false, near: false });
    }
    for (let i = 0; i < 2; i++) this.meals.push({ s: from + this.rng.range(25, gap - 12), lane: this.rng.int(-1, 2), got: false });
  }

  protected step(dt: number, input: Input): void {
    this.safe = Math.max(0, this.safe - dt); this.jam = Math.max(0, this.jam - dt);
    this.left -= dt;
    this.hud('left', `${Math.max(0, Math.ceil(this.left))} s`);
    if (this.left <= 0) { this.finish('Trễ giờ giao cơm'); return; }
    if (input.moveX || input.moveY) { this.want = clamp(this.want - input.moveY * 14 * dt, VMIN, VMAX); this.lane = clamp(this.lane + input.moveX * 3.4 * dt, -1.15, 1.15); } else if (input.usingPointer) {
      this.want = clamp(VMIN + ((480 - input.y) / 370) * (VMAX - VMIN), VMIN, VMAX);
      this.lane += clamp(clamp((input.x - 480) / LANE, -1.15, 1.15) - this.lane, -4.2 * dt, 4.2 * dt);
    }
    const goal = this.jam > 0 ? VMIN : this.want;
    this.v += clamp(goal - this.v, -26 * dt, 15 * dt);
    const old = this.s;
    this.s += this.v * dt;
    this.traffic(dt);
    if (this.phase !== 'playing') return;
    const l = this.light;
    if (old < l.at && this.s >= l.at) this.cross(l);
  }

  private traffic(dt: number): void {
    for (const c of this.cars) {
      const l = this.lights.find((q) => q.at > c.s - 1);
      // Gần ngã tư thì xe chậm dạt sang hai làn kia, lúc nào cũng chừa một làn trống
      if (l && c.goal === l.free && l.at - c.s < 42) c.goal = l.free === 0 ? (c.s % 2 < 1 ? -1 : 1) : 0;
      c.lane += clamp(c.goal - c.lane, -0.9 * dt, 0.9 * dt);
      const red = l && !this.isGreen(l) && l.at - c.s < 9 && l.at - c.s > 2;
      const ahead = this.cars.find((q) => q !== c && Math.abs(q.lane - c.lane) < 0.6 && q.s > c.s && q.s - c.s < 8);
      const go = red ? 0 : ahead ? Math.min(c.v0, ahead.v) : c.v0;
      c.v += clamp(go - c.v, -20 * dt, 8 * dt);
      c.s += c.v * dt;
      const gap = c.s - this.s; const side = Math.abs(c.lane - this.lane);
      if (!c.hit && this.safe <= 0 && gap > -4.2 && gap < 5.2 && side < 0.56) {
        c.hit = true;
        this.jam = 0.7; this.v = Math.min(this.v, c.v0);
        c.s += 6;
        this.hurt('Đụng xe!');
        if (this.phase !== 'playing') return;
      } else if (!c.near && !c.hit && gap < -4 && gap > -9 && side < 1.05 && this.v > c.v + 5) {
        c.near = true;
        this.addScore(5 * this.mult);
        this.fx('float', 480 + c.lane * LANE, 340, { text: `Vượt! +${5 * this.mult}`, tone: 'info', size: 18 });
        this.sfx('whoosh', 1.4);
      }
    }
    this.cars = this.cars.filter((c) => c.s > this.s - 30);
    for (const m of this.meals) if (!m.got && Math.abs(m.s - this.s) < 4 && Math.abs(m.lane - this.lane) < 0.5) {
      m.got = true; this.left = Math.min(45, this.left + 1);
      this.addScore(10 * this.mult);
      this.fx('float', 480 + m.lane * LANE, 350, { text: `+${10 * this.mult}, thêm 1 giây`, tone: 'gold', size: 20 });
      this.sfx('coin');
    }
    this.meals = this.meals.filter((m) => m.s > this.s - 20);
  }

  private cross(l: Light): void {
    l.done = true;
    if (!this.isGreen(l)) { this.streak = 0; this.hurt('Vượt đèn đỏ!'); if (this.phase !== 'playing') return; } else {
      const k = ((this.t + l.off) % l.T) / l.on;
      const mid = k > 0.25 && k < 0.75;
      this.passed += 1; this.streak += 1;
      const pts = (mid ? 40 : 20) * this.mult + Math.round(this.v);
      this.addScore(pts);
      const more = Math.max(4.5, 6.4 - this.level * 0.25) + this.bonus;
      this.left = Math.min(45, this.left + more);
      this.hud('passed', this.passed);
      this.fx('float', 480, 300, { text: `${mid ? 'Giữa làn xanh!' : 'Đèn xanh!'} +${pts}`, tone: mid ? 'gold' : 'good', size: mid ? 30 : 25 });
      this.fx('burst', 480, 400, { tone: mid ? 'gold' : 'good', n: 18 });
      this.sfx(mid ? 'perfect' : 'good', 0.85 + Math.min(0.7, this.streak * 0.05));
    }
    this.hud('combo', `x${this.mult}`);
    const up = this.passed >= this.nextAt;
    if (up) this.level += 1;
    this.addLight();
    if (up) this.levelUp();
  }

  private hurt(why: string): void {
    this.hearts -= 1; this.streak = 0; this.safe = 1.5;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts))); this.hud('combo', 'x1');
    this.fx('float', 480, 330, { text: why, tone: 'bad', size: 28 });
    this.fx('boom', 480 + this.lane * LANE, 400, { tone: 'bad', n: 18, size: 80 });
    this.sfx('hit');
    if (this.hearts <= 0) this.finish('Xe phải vào tiệm sửa');
  }

  private finish(why: string): void { this.end(why, [`Qua ${this.passed} ngã tư đúng đèn xanh`, 'Mẹo: quãng đường còn lại chia cho số giây chờ là ra tốc độ cần đi'], this.passed >= 20); }

  private levelUp(): void {
    this.nextAt += 3 + Math.floor(this.level / 2);
    this.sfx('win');
    this.ask(`Qua ${this.passed} ngã tư`, 'Đường đông hơn, đèn xanh ngắn hơn. Lấy một món', [
      { icon: '🟢', title: 'Đèn lâu hơn', desc: 'Mỗi đèn xanh thêm 0,5 giây' },
      { icon: '⏱️', title: 'Khách dễ tính', desc: 'Thêm 6 giây ngay, qua mỗi đèn thêm 0,6 giây' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 },
    ], (i) => { if (i === 0) this.wide += 0.5; else if (i === 1) { this.left = Math.min(45, this.left + 6); this.bonus += 0.6; } else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); } });
  }

  debug(): Record<string, unknown> {
    return { passed: this.passed, level: this.level, hearts: this.hearts, left: Math.round(this.left), v: Math.round(this.v), cars: this.cars.length };
  }
}
