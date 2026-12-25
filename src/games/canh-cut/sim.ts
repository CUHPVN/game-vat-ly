import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

export const PX = 240;
interface Hill { x0: number; x1: number; y0: number; y1: number }
export interface Fish { x: number; y: number; got: boolean }
export interface Gem { x: number; y: number; got: boolean }
export const G = 560;
const HOLD = 2700;

/** Trượt đồi: đè lúc xuống dốc để thế năng biến thành động năng, thả lúc lên dốc để bay. */
export class CanhCutSim extends Sim {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  air = false;
  held = false;
  combo = 0;
  fever = 0;
  chase = 0;
  chaseV = 0;
  hills: Hill[] = [];
  fish: Fish[] = [];
  gems: Gem[] = [];
  airT = 0;
  top = 0;
  jumps = 0;
  private slideT = 0;
  private mark = 0;

  protected init(): void {
    this.hills = [{ x0: -600, x1: 220, y0: 220, y1: 200 }];
    this.fish = [];
    this.gems = [];
    this.x = 200;
    this.grow(2400);
    this.y = this.ground(200);
    this.vx = 130;
    this.vy = 0;
    this.air = this.held = false;
    this.combo = this.fever = this.airT = this.top = this.jumps = this.slideT = this.mark = 0;
    this.chase = -620;
    this.chaseV = 195;
    this.hud('dist', '0 m');
    this.hud('combo', 'x1');
  }

  private grow(to: number): void {
    for (let last = this.hills[this.hills.length - 1]; last.x1 < to; last = this.hills[this.hills.length - 1]) {
      const down = last.y1 <= last.y0;
      const lvl = Math.min(1, last.x1 / 26000);
      const amp = this.rng.range(86, 150 + lvl * 90);
      const y1 = clamp(last.y1 + (down ? amp : -amp * 0.99), 150, 560);
      const w = Math.max(150, Math.abs(y1 - last.y1) * this.rng.range(1.55, 2.2));
      const h: Hill = { x0: last.x1, x1: last.x1 + w, y0: last.y1, y1 };
      this.hills.push(h);
      if (down && h.x0 > 500) {
        const r = this.rng.next();
        // Đá quý ở đáy dốc, cá thành vòng cung trên đỉnh dốc kế
        if (r < 0.42) this.gems.push({ x: h.x1, y: h.y1 - 18, got: false });
        else if (r < 0.9) for (let i = 0; i < 5; i++) this.fish.push({ x: h.x1 + 130 + i * 46, y: h.y1 - 190 - Math.sin((i / 4) * Math.PI) * 60, got: false });
      }
    }
    while (this.hills.length > 4 && this.hills[1].x1 < this.x - 1500) this.hills.shift();
    this.fish = this.fish.filter((f) => f.x > this.x - 400);
    this.gems = this.gems.filter((f) => f.x > this.x - 400);
  }

  private hill(x: number): Hill {
    for (const h of this.hills) if (x < h.x1) return h;
    return this.hills[this.hills.length - 1];
  }
  /** Mặt đồi ghép từ các nửa chu kì cosin nên trơn ở mọi chỗ nối. */
  ground(x: number): number {
    const h = this.hill(x);
    const k = clamp((x - h.x0) / (h.x1 - h.x0), 0, 1);
    return h.y0 + ((h.y1 - h.y0) * (1 - Math.cos(k * Math.PI))) / 2;
  }
  slope(x: number): number {
    const h = this.hill(x);
    const w = h.x1 - h.x0;
    const k = clamp((x - h.x0) / w, 0, 1);
    return (((h.y1 - h.y0) * Math.PI) / (2 * w)) * Math.sin(k * Math.PI);
  }
  get speed(): number { return Math.hypot(this.vx, this.vy); }
  /** Động năng và thế năng của một kilôgam, đổi sang đơn vị gọn để vẽ thước. */
  get kinetic(): number { return (this.speed * this.speed) / 2; }
  get potential(): number { return G * Math.max(0, 580 - this.y); }

  protected step(dt: number, input: Input): void {
    this.held = input.btnDown;
    this.fever = Math.max(0, this.fever - dt);
    const g = this.held ? HOLD : G;
    if (this.air) {
      this.airT += dt;
      this.vy += g * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.top = Math.max(this.top, this.ground(this.x) - this.y);
      const gy = this.ground(this.x);
      if (this.y >= gy) this.land(gy);
    } else {
      const m = this.slope(this.x);
      const n = Math.hypot(1, m);
      let v = (this.vx + this.vy * m) / n;
      v += (g * m * dt) / n;
      v -= v * Math.abs(v) * 0.000018 * dt * 60;
      v = Math.max(this.fever > 0 ? 330 : 85, v);
      v = Math.min(v, 980);
      this.vx = v / n;
      this.vy = (v * m) / n;
      this.x += this.vx * dt;
      const gy = this.ground(this.x);
      // Đồi cong xuống nhanh hơn đường rơi tự do thì bay khỏi mặt đất
      const fall = this.y + this.vy * dt + 0.5 * g * dt * dt;
      if (gy > fall + 0.25 && !this.held && v > 230) {
        this.air = true;
        this.airT = this.top = 0;
        this.y = fall;
        this.vy += g * dt;
        this.jumps += 1;
        this.sfx('jump', 0.8 + Math.min(0.8, v / 900));
      } else this.y = gy;
      if (m > 0.3 && this.held) this.slideT += dt;
    }
    this.grow(this.x + 1500);
    this.pick();
    this.chaseV = Math.min(560, 195 + this.t * 3);
    this.chase = Math.max(this.chase + this.chaseV * dt, this.x - 900);
    const d = Math.floor(this.x / 10);
    this.hud('dist', `${d - 20} m`);
    if (Math.floor(this.x / 400) > this.mark) {
      this.mark = Math.floor(this.x / 400);
      this.addScore(10);
    }
    if (this.chase > this.x - 16) {
      this.end('Tuyết lở cuốn mất rồi', [`Trượt được ${d - 20} m`, `Bay ${this.jumps} cú, chuỗi đáp đẹp nhất giúp nhân điểm`], this.x > 14000);
      return;
    }
    if (this.chase > this.x - 260 && Math.floor(this.t * 3) !== Math.floor((this.t - dt) * 3)) this.sfx('tick', 0.6);
  }

  private land(gy: number): void {
    const m = this.slope(this.x);
    const n = Math.hypot(1, m);
    const before = this.speed;
    const v = (this.vx + this.vy * m) / n;
    // Chỉ thành phần dọc mặt đồi còn lại, phần đâm thẳng vào đồi mất đi
    const keep = before > 1 ? v / before : 1;
    this.air = false;
    this.y = gy;
    const nv = Math.max(85, v);
    this.vx = nv / n;
    this.vy = (nv * m) / n;
    if (this.airT < 0.22) return;
    if (keep > 0.93 && m > 0.12) {
      this.combo += 1;
      const k = Math.min(8, 1 + this.combo);
      const pts = Math.round((20 + this.top * 0.15) * k);
      this.addScore(pts);
      this.hud('combo', `x${k}`);
      this.fx('float', this.x, this.y - 60, { text: `Đáp đẹp! +${pts}`, tone: 'gold', size: 24 + Math.min(12, this.combo * 2) });
      this.fx('burst', this.x, this.y, { tone: 'info', n: 14 });
      this.sfx('perfect', 0.9 + Math.min(0.8, this.combo * 0.08));
      this.vx *= 1.06;
      this.vy *= 1.06;
      if (this.combo % 4 === 0) {
        this.fever = 4;
        this.fx('float', this.x, this.y - 110, { text: 'Phi như bay!', tone: 'good', size: 36 });
        this.sfx('win');
      }
    } else {
      if (keep < 0.75) {
        this.combo = 0;
        this.hud('combo', 'x1');
        this.fx('float', this.x, this.y - 50, { text: 'Bẹp! Mất đà', tone: 'bad', size: 24 });
        this.fx('shake', 0, 0, { n: 8 });
      }
      this.fx('burst', this.x, this.y, { tone: 'info', n: 8 });
      this.sfx('land', 0.8 + keep * 0.4);
    }
  }

  private pick(): void {
    for (const f of this.fish) {
      if (f.got || Math.hypot(f.x - this.x, f.y - this.y + 16) > 40) continue;
      f.got = true;
      this.addScore(10 * Math.min(8, 1 + this.combo));
      this.fx('burst', f.x, f.y, { tone: 'gold', n: 6 });
      this.sfx('coin', 1 + this.rng.next() * 0.2);
    }
    for (const q of this.gems) {
      if (q.got || Math.abs(q.x - this.x) > 26 || Math.abs(q.y - this.y) > 40) continue;
      q.got = true;
      // Đang đè ở đáy dốc: thế năng vừa đổi hết ra động năng, đẩy thêm lúc này lợi nhất
      const k = this.held ? 1.3 : 1.1;
      this.vx *= k;
      this.vy *= k;
      this.addScore(this.held ? 40 : 15);
      this.fx('float', q.x, q.y - 40, { text: this.held ? 'Trúng đáy, vọt lên!' : 'Hơi sớm', tone: this.held ? 'good' : 'info', size: 24 });
      this.fx('ring', q.x, q.y, { tone: 'info', n: 70 });
      this.sfx('power', this.held ? 1.3 : 0.8);
    }
  }

  debug(): Record<string, unknown> {
    return { x: Math.round(this.x), y: Math.round(this.y), v: Math.round(this.speed), air: this.air, combo: this.combo, gap: Math.round(this.x - this.chase), kin: vn(this.kinetic, 0) };
  }
}
