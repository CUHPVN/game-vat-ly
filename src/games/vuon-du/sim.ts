import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const WATER = 486;
export const G = 980;
export interface Hook { x: number; y: number; rot: boolean; used: number }
export interface Fruit { x: number; y: number; got: boolean }
export interface Hive { x: number; y: number; hit: number; ph: number }

/** Vượn đu dây: mỗi sợi dây là một con lắc đơn. Bám thì thế năng thành động năng, buông đúng lúc thì bay xa. */
export class VuonDuSim extends Sim {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  hooks: Hook[] = [];
  fruits: Fruit[] = [];
  hives: Hive[] = [];
  on: Hook | null = null;
  len = 0;
  lives = 3;
  swings = 0;
  combo = 0;
  safe = 0;
  dive = 0;
  spin = 0;
  dist = 0;
  aim: Hook | null = null;
  private nextX = 0;
  private held = 0;
  private base = 0;

  protected init(): void {
    this.hooks = [];
    this.fruits = [];
    this.hives = [];
    this.nextX = 330;
    this.lives = 3;
    this.swings = this.combo = 0;
    this.safe = this.dive = this.spin = this.dist = this.held = this.base = 0;
    this.grow();
    const h = this.hooks[0];
    this.on = h;
    this.len = 190;
    this.x = h.x - 150;
    this.y = h.y + Math.sqrt(190 ** 2 - 150 ** 2);
    this.vx = this.vy = 0;
    this.hud('lives', '♥♥♥');
    this.hud('dist', '0 m');
    this.hud('combo', 'x1');
  }

  /** Chu kì của con lắc đang bám, 100 px là 1 m. */
  get T(): number { return 2 * Math.PI * Math.sqrt(this.len / 100 / 9.8); }
  get mult(): number { return Math.min(6, 1 + Math.floor(this.combo / 3)); }

  private grow(): void {
    while (this.nextX < this.x + 1700) {
      const d = this.nextX / 100;
      const n = this.hooks.length;
      const y = n === 0 ? 130 : this.rng.range(86, 170 + Math.min(50, d * 0.3));
      const rot = d > 45 && this.rng.next() < Math.min(0.35, d / 500);
      this.hooks.push({ x: this.nextX, y, rot, used: 0 });
      const gap = this.rng.range(300, 370) + Math.min(110, d * 0.5);
      // Chuối nằm theo đường bay đẹp giữa hai cành
      if (n > 0 && this.rng.next() < 0.75) for (let i = 0; i < 4; i++) { const u = 0.3 + i * 0.16; this.fruits.push({ x: this.nextX + gap * u, y: 300 - Math.sin(u * Math.PI) * 120, got: false }); }
      if (d > 25 && this.rng.next() < Math.min(0.5, d / 260)) this.hives.push({ x: this.nextX + gap * 0.5, y: this.rng.next() < 0.5 ? this.rng.range(380, 420) : this.rng.range(70, 110), hit: 0, ph: this.rng.range(0, 6) });
      this.nextX += gap;
    }
    this.hooks = this.hooks.filter((h) => h.x > this.x - 700);
    this.fruits = this.fruits.filter((f) => f.x > this.x - 500 && !f.got);
    this.hives = this.hives.filter((h) => h.x > this.x - 500);
  }

  /** Cành bám được tốt nhất lúc này: ở phía trước, trong tầm tay. */
  private seek(): Hook | null {
    let best: Hook | null = null;
    let top = 1e9;
    for (const h of this.hooks) {
      const dx = h.x - this.x;
      const d = Math.hypot(dx, h.y - this.y);
      if (d > 345 || h.y > this.y - 30 || dx < -40 || h.used > 0.5) continue;
      const cost = Math.abs(dx - 110) + d * 0.2;
      if (cost < top) { top = cost; best = h; }
    }
    return best;
  }

  private grab(h: Hook): void {
    this.on = h;
    this.held = 0;
    this.len = Math.max(110, Math.hypot(h.x - this.x, h.y - this.y));
    // Dây căng: phần vận tốc dọc dây mất, phần ngang dây giữ nguyên và được đạp thêm một chút
    const nx = (this.x - h.x) / this.len;
    const ny = (this.y - h.y) / this.len;
    const tx = -ny;
    const ty = nx;
    const v = this.vx * tx + this.vy * ty;
    const speed = Math.sign(v || -1) * Math.max(Math.abs(v), Math.hypot(this.vx, this.vy) * 0.86, 210);
    this.vx = tx * speed;
    this.vy = ty * speed;
    this.sfx('click', 1.2);
    this.fx('burst', h.x, h.y, { tone: 'good', n: 6 });
  }

  private letGo(): void {
    const h = this.on;
    if (!h) return;
    this.on = null;
    h.used = 1;
    this.swings += 1;
    const a = Math.atan2(-this.vy, this.vx);
    const v = Math.hypot(this.vx, this.vy);
    if (this.vx > 0 && a > 0.35 && a < 1.05 && v > 330) {
      this.combo += 1;
      const pts = 20 * this.mult;
      this.addScore(pts);
      this.vx *= 1.07;
      this.vy *= 1.07;
      this.fx('float', this.x, this.y - 46, { text: `Buông đẹp! +${pts}`, tone: 'gold', size: 25 });
      this.sfx('perfect', 0.9 + this.mult * 0.06);
    } else {
      this.combo = 0;
      this.sfx('jump');
    }
    this.hud('combo', `x${this.mult}`);
  }

  protected step(dt: number, input: Input): void {
    this.safe = Math.max(0, this.safe - dt);
    if (this.dive > 0) {
      this.dive -= dt;
      if (this.dive <= 0) this.revive();
      return;
    }
    const down = input.btnDown;
    this.aim = this.on ? null : this.seek();
    if (!this.on && (input.btnPressed || (down && this.held > 0)) && this.aim) this.grab(this.aim);
    else if (!this.on) this.held = down ? 1 : 0;
    // Lượt đầu cho treo sẵn, bấm rồi nhả mới bắt đầu tính
    if (this.on && ((this.swings > 0 || this.base > 0) ? !down : input.btnReleased)) this.letGo();
    if (down) this.base = 1;
    const n = 4;
    for (let i = 0; i < n; i++) this.move(dt / n);
    this.spin += dt * (this.on ? 0 : clamp(this.vx / 60, -8, 8));
    if (this.on) {
      this.held += dt;
      const h = this.on;
      if (h.rot && this.held > 1.25) { h.used = 1; this.on = null; this.fx('float', h.x, h.y + 20, { text: 'Cành mục gãy!', tone: 'bad', size: 24 }); this.sfx('boom', 1.3); }
    }
    this.things();
    if (this.x > this.dist) {
      const was = Math.floor(this.dist / 1000);
      this.dist = this.x;
      if (Math.floor(this.dist / 1000) > was) { this.addScore(10); if (Math.floor(this.dist / 5000) > Math.floor((was * 1000) / 5000)) this.fx('float', this.x + 120, 150, { text: `${Math.floor(this.dist / 100)} mét!`, tone: 'info', size: 32 }); }
      this.hud('dist', `${Math.floor(this.dist / 100)} m`);
    }
    this.grow();
    if (this.y > WATER) this.fall();
  }

  private move(dt: number): void {
    this.vy += G * dt;
    if (this.on) {
      const h = this.on;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      const dx = this.x - h.x;
      const dy = this.y - h.y;
      const d = Math.hypot(dx, dy) || 1;
      // Dây thu ngắn dần một chút: vượn co người nên quay nhanh hơn
      if (this.len > 150) this.len -= 16 * dt;
      this.x = h.x + (dx / d) * this.len;
      this.y = h.y + (dy / d) * this.len;
      const nx = dx / d;
      const ny = dy / d;
      const vn = this.vx * nx + this.vy * ny;
      this.vx -= vn * nx;
      this.vy -= vn * ny;
      const v = Math.hypot(this.vx, this.vy);
      if (v > 5 && v < 760) { const k = 1 + (90 * dt) / v; this.vx *= k; this.vy *= k; }
      if (this.y < h.y - 40) { this.vx *= 1 - dt; this.vy *= 1 - dt; }
    } else {
      this.vx = clamp(this.vx, -300, 720);
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.y < 30) { this.y = 30; this.vy = Math.max(0, this.vy); }
    }
  }

  private things(): void {
    for (const f of this.fruits) if (!f.got && Math.hypot(f.x - this.x, f.y - this.y) < 40) {
      f.got = true;
      this.addScore(5 * this.mult);
      this.fx('burst', f.x, f.y, { tone: 'gold', n: 5 });
      this.sfx('coin', 1 + (this.tick % 5) * 0.05);
    }
    for (const h of this.hives) {
      if (h.hit > 0 || this.safe > 0 || Math.hypot(h.x - this.x, h.y - this.y) > 44) continue;
      h.hit = 1;
      this.on = null;
      this.vx = Math.max(140, this.vx * 0.6);
      this.vy = -420;
      this.lose('Ong đốt!');
    }
  }

  private lose(text: string): void {
    this.lives -= 1;
    this.combo = 0;
    this.safe = 1.2;
    this.hud('lives', '♥'.repeat(Math.max(0, this.lives)));
    this.hud('combo', 'x1');
    this.fx('boom', this.x, Math.min(this.y, WATER - 20), { text, tone: 'bad', n: 22, size: 80 });
    this.sfx('hit');
    if (this.lives <= 0) this.end('Vượn ướt nhẹp', [`Đu được ${Math.floor(this.dist / 100)} mét qua ${this.swings} cành`, 'Mẹo: buông khi vừa qua đáy và đang bay chếch lên, đó là lúc động năng còn nhiều nhất'], this.dist >= 15000);
  }

  private fall(): void {
    this.on = null;
    this.lose('Tõm!');
    if (this.phase === 'playing') this.dive = 0.7;
  }

  private revive(): void {
    const h = this.hooks.find((q) => q.x > this.x - 40) ?? this.hooks[this.hooks.length - 1];
    h.used = 0;
    h.rot = false;
    this.len = 185;
    this.on = h;
    this.x = h.x - 145;
    this.y = h.y + Math.sqrt(this.len ** 2 - 145 ** 2);
    this.vx = this.vy = 0;
    this.held = 0;
    this.base = 0;
    this.swings = 0;
  }

  debug(): Record<string, unknown> {
    return { m: Math.floor(this.dist / 100), lives: this.lives, on: Boolean(this.on), combo: this.combo };
  }
}
