import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const L = 300;
export const RT = 660;
export const FLOOR = 512;
export const LINE = 142;
export const DROP_Y = 92;
/** Bán kính theo bậc: 1, 2, 4, 8... µF. */
export const RAD = [15, 21, 28, 37, 47, 59, 74, 92, 113];
export const cap = (k: number): number => 2 ** k;
/** k = -1: kẹp nối tiếp, chạm tụ nào thì điện dung tụ đó còn một nửa. */
export interface Ball { id: number; k: number; x: number; y: number; px: number; py: number; r: number; rot: number; age: number; over: number }

/** Thả tụ điện: hai tụ bằng nhau chạm nhau thì ghép song song, C = C₁ + C₂. */
export class ThaTuSim extends Sim {
  balls: Ball[] = [];
  x = 480;
  hold = 0;
  next = 1;
  cool = 0;
  charge = 0;
  combo = 0;
  top = 0;
  drops = 0;
  blast: { x: number; y: number; t: number; r: number } | null = null;
  private id = 0;
  private comboT = 0;
  /** Cặp đã chạm nhau trong nhịp này, kể cả khi nảy ra ngay sau đó. */
  private hits: [Ball, Ball][] = [];

  protected init(): void {
    this.balls = [];
    this.x = 480;
    this.cool = this.charge = this.combo = this.top = this.drops = this.id = this.comboT = 0;
    this.blast = null;
    this.hold = 0;
    this.next = this.roll();
    this.hud('top', '1 µF');
    this.hud('charge', '0%');
  }

  private roll(): number {
    if (this.drops > 14 && this.rng.next() < 0.07) return -1;
    const m = this.drops < 6 ? 2 : this.drops < 16 ? 3 : 4;
    return Math.min(3, Math.floor(this.rng.next() ** 1.5 * m));
  }
  radius(k: number): number { return k < 0 ? 17 : RAD[k]; }

  private add(k: number, x: number, y: number): Ball {
    const b: Ball = { id: ++this.id, k, x, y, px: x, py: y, r: this.radius(k), rot: 0, age: 0, over: 0 };
    this.balls.push(b);
    return b;
  }

  private merge(a: Ball, b: Ball): void {
    const k = a.k + 1;
    const x = (a.x + b.x) / 2;
    const y = (a.y + b.y) / 2;
    this.balls = this.balls.filter((q) => q !== a && q !== b);
    this.combo += 1;
    this.comboT = 1.1;
    const pts = cap(k) * 5 * Math.min(6, this.combo);
    this.addScore(pts);
    this.charge = Math.min(100, this.charge + 3 + k * 1.5);
    this.hud('charge', `${Math.round(this.charge)}%`);
    if (k >= RAD.length) {
      // Hai tụ lớn nhất: phóng hết, dọn sạch chỗ
      this.fx('boom', x, y, { tone: 'gold', n: 60, size: 260 });
      this.fx('float', x, y, { text: 'Siêu tụ! +2.000', tone: 'gold', size: 44 });
      this.addScore(2000);
      this.sfx('win');
      return;
    }
    const n = this.add(k, x, y);
    n.px = x;
    n.py = y + 0.4;
    n.age = 1;
    if (k > this.top) {
      this.top = k;
      this.hud('top', `${cap(k)} µF`);
      if (k >= 4) {
        this.fx('float', x, y - 34, { text: `Lần đầu có tụ ${cap(k)} µF!`, tone: 'good', size: 26 });
        this.sfx('win');
      }
    }
    this.fx('float', x, y, { text: `${cap(k - 1)} + ${cap(k - 1)} = ${cap(k)}`, tone: this.combo > 2 ? 'gold' : 'info', size: 18 + k * 2 });
    this.fx('ring', x, y, { tone: 'gold', n: this.radius(k) + 26 });
    this.fx('burst', x, y, { tone: 'gold', n: 6 + k * 2 });
    this.sfx('good', 1.5 - k * 0.1 + this.combo * 0.05);
    if (k >= 5) this.hitStop(4);
  }

  /** Phóng điện: tụ to nhất xả năng lượng, biến mất và cuốn theo các tụ nhỏ quanh nó. */
  private discharge(): void {
    if (this.charge < 100) {
      this.fx('float', 810, 300, { text: 'Chưa nạp đầy', tone: 'bad', size: 22 });
      this.sfx('error');
      return;
    }
    const b = this.balls.filter((q) => q.k >= 0).sort((p, q) => q.k - p.k)[0];
    if (!b) return;
    this.charge = 0;
    this.hud('charge', '0%');
    const reach = b.r + 70;
    let n = 0;
    this.balls = this.balls.filter((q) => {
      const d = Math.hypot(q.x - b.x, q.y - b.y);
      if (q === b || (q.k < b.k - 1 && d < reach + q.r)) { n += 1; return false; }
      if (d < reach + 120) { q.px = q.x - ((q.x - b.x) / (d || 1)) * 5; q.py = q.y - ((q.y - b.y) / (d || 1)) * 5; }
      return true;
    });
    const pts = cap(b.k) * 20;
    this.addScore(pts);
    this.blast = { x: b.x, y: b.y, t: 0.5, r: reach };
    this.fx('boom', b.x, b.y, { tone: 'gold', n: 46, size: reach });
    this.fx('float', b.x, b.y, { text: `Phóng điện! +${pts}`, tone: 'gold', size: 34 });
    this.sfx('zap', 0.6);
    this.sfx('boom');
    this.hitStop(8);
    if (n > 5) this.sfx('perfect');
  }

  protected step(dt: number, input: Input): void {
    this.cool = Math.max(0, this.cool - dt);
    this.comboT -= dt;
    if (this.comboT <= 0) this.combo = 0;
    if (this.blast && (this.blast.t -= dt) <= 0) this.blast = null;
    const r = this.radius(this.hold);
    this.x = clamp(input.usingPointer ? input.x : this.x + input.moveX * 380 * dt, L + r + 2, RT - r - 2);
    if (input.altPressed) this.discharge();
    if (input.btnPressed && this.cool <= 0) {
      const b = this.add(this.hold, this.x, DROP_Y);
      b.py = DROP_Y - 4;
      this.drops += 1;
      this.hold = this.next;
      this.next = this.roll();
      this.cool = 0.5;
      this.sfx('whoosh', 1.3);
    }
    this.hits = [];
    for (let q = 0; q < 4; q++) this.physics(dt / 4);
    this.contacts();
    let danger = false;
    for (const b of this.balls) {
      b.age += dt;
      if (b.age > 1 && b.y - b.r < LINE) b.over += dt;
      else b.over = 0;
      if (b.over > 0.6) danger = true;
      if (b.over > 2.6) {
        this.end('Tràn hộp linh kiện', [`Tụ lớn nhất: ${cap(this.top)} µF`, `Thả ${this.drops} linh kiện`], this.top >= 6);
        return;
      }
    }
    if (danger && Math.floor(this.t * 4) !== Math.floor((this.t - dt) * 4)) this.sfx('tick', 1.6);
  }

  private physics(h: number): void {
    const bs = this.balls;
    for (const b of bs) {
      let vx = (b.x - b.px) * 0.996;
      let vy = (b.y - b.py) * 0.999 + 1500 * h * h;
      const m = 4.2;
      vx = clamp(vx, -m, m);
      vy = clamp(vy, -m, m);
      b.px = b.x;
      b.py = b.y;
      b.x += vx;
      b.y += vy;
      b.rot += vx / b.r;
    }
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < bs.length; i++) {
        const a = bs[i];
        for (let j = i + 1; j < bs.length; j++) {
          const b = bs[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const min = a.r + b.r;
          if (Math.abs(dx) > min || Math.abs(dy) > min) continue;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d >= min) continue;
          if (it === 0 && (a.k === b.k || a.k < 0 || b.k < 0)) this.hits.push([a, b]);
          const ma = a.r * a.r;
          const mb = b.r * b.r;
          const push = ((min - d) / d) * 0.85;
          const wa = mb / (ma + mb);
          const wb = 1 - wa;
          a.x -= dx * push * wa;
          a.y -= dy * push * wa;
          b.x += dx * push * wb;
          b.y += dy * push * wb;
          // Kéo cả vị trí cũ theo để đẩy nhau ra mà không bị bắn vọt đi
          a.px -= dx * push * wa * 0.86;
          a.py -= dy * push * wa * 0.86;
          b.px += dx * push * wb * 0.86;
          b.py += dy * push * wb * 0.86;
          // Ma sát tiếp tuyến cho chồng tụ đỡ trượt mãi
          const tx = -dy / d;
          const ty = dx / d;
          const rel = (b.x - b.px - (a.x - a.px)) * tx + (b.y - b.py - (a.y - a.py)) * ty;
          a.px -= tx * rel * 0.03 * wa;
          a.py -= ty * rel * 0.03 * wa;
          b.px += tx * rel * 0.03 * wb;
          b.py += ty * rel * 0.03 * wb;
        }
        if (a.x < L + a.r) a.x = L + a.r;
        if (a.x > RT - a.r) a.x = RT - a.r;
        if (a.y > FLOOR - a.r) {
          a.y = FLOOR - a.r;
          a.px += (a.x - a.px) * 0.05;
        }
      }
    }
  }

  private contacts(): void {
    for (let i = 0; i < this.balls.length; i++) for (let j = i + 1; j < this.balls.length; j++) if (Math.hypot(this.balls[i].x - this.balls[j].x, this.balls[i].y - this.balls[j].y) <= this.balls[i].r + this.balls[j].r + 1.2) this.hits.push([this.balls[i], this.balls[j]]);
    for (const [a, b] of this.hits) {
      if (a.k < 0 !== b.k < 0) {
        const [clip, c] = a.k < 0 ? [a, b] : [b, a];
        if (clip.age < 0.05) continue;
        this.balls = this.balls.filter((q) => q !== clip);
        if (c.k > 0) {
          c.k -= 1;
          c.r = this.radius(c.k);
        }
        this.fx('float', c.x, c.y - 20, { text: `Nối tiếp: còn ${cap(c.k)} µF`, tone: 'info', size: 24 });
        this.fx('ring', c.x, c.y, { tone: 'info', n: 60 });
        this.sfx('power', 0.8);
        return;
      }
      if (a.k !== b.k || a.k < 0) continue;
      this.merge(a, b);
      return;
    }
  }

  debug(): Record<string, unknown> {
    return { n: this.balls.length, top: cap(this.top), charge: Math.round(this.charge), drops: this.drops };
  }
}
