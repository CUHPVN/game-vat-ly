import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

/** Hai máy tạo sóng ở bờ trái, cách nhau a. */
export const S1 = { x: 62, y: 205 };
export const S2 = { x: 62, y: 385 };
export const LAMBDAS = [120, 82, 56];
export const NAMES = ['thưa', 'vừa', 'dày'];
export const NEST_X = 150;
export interface Duck { x: number; y: number; vy: number; hp: number; babies: number; ph: number; gold: boolean; done: number; ate: number }
export interface Croc { x: number; y: number; ph: number; dizzy: number; bite: number }

/** Giao thoa hai nguồn: chỗ hai sóng ngược pha thì nước lặng, cùng pha thì nước động mạnh nhất. */
export class VitSim extends Sim {
  li = 1;
  lambda = LAMBDAS[1];
  /** Độ lệch pha giữa hai nguồn. */
  phi = Math.PI;
  px = 520;
  py = 295;
  ducks: Duck[] = [];
  crocs: Croc[] = [];
  lives = 5;
  saved = 0;
  combo = 0;
  waves = 0;
  private spawnT = 0;
  private crocT = 0;

  protected init(): void {
    this.li = 1;
    this.lambda = LAMBDAS[1];
    this.phi = Math.PI;
    this.px = 520;
    this.py = 295;
    this.ducks = [];
    this.crocs = [];
    this.lives = 5;
    this.saved = this.combo = this.waves = 0;
    this.spawnT = 0.5;
    this.crocT = 32;
    this.hud('lives', '♥♥♥♥♥');
    this.hud('saved', 0);
    this.hud('wave', NAMES[1]);
  }

  /** Hiệu đường đi d₂ − d₁. */
  path(x: number, y: number): number { return Math.hypot(x - S2.x, y - S2.y) - Math.hypot(x - S1.x, y - S1.y); }
  /** Biên độ tổng hợp, 0 là lặng, 1 là mạnh nhất. */
  amp(x: number, y: number): number { return Math.abs(Math.cos((Math.PI * this.path(x, y)) / this.lambda + this.phi / 2)); }

  private spawn(): void {
    const lvl = Math.min(1, this.t / 150);
    const n = this.rng.next() < 0.25 + lvl * 0.45 ? 2 : 1;
    const y0 = this.rng.range(110, 480);
    for (let i = 0; i < n; i++) {
      // Hai đàn cùng lúc cách nhau đúng cỡ một khoảng vân của một mức tần số nào đó
      const gap = this.rng.range(120, 230) * (y0 > 300 ? -1 : 1);
      const y = clamp(i ? y0 + gap : y0, 100, 492);
      this.ducks.push({ x: (this.waves ? 985 : 760) + i * 24, y, vy: this.rng.range(-9, 9) * (1 + lvl), hp: 1, babies: this.rng.int(2, 5), ph: this.rng.range(0, 6), gold: this.rng.next() < 0.12, done: 0, ate: 0 });
    }
    this.waves += 1;
  }

  protected step(dt: number, input: Input): void {
    if (input.usingPointer) {
      this.px = clamp(input.x, 180, 940);
      this.py = clamp(input.y, 80, 520);
    } else {
      this.py = clamp(this.py + input.moveY * 260 * dt, 80, 520);
      this.px = clamp(this.px + input.moveX * 260 * dt, 180, 940);
    }
    if (input.btnPressed) {
      this.li = (this.li + 1) % 3;
      this.hud('wave', NAMES[this.li]);
      this.sfx('click', 1.3 - this.li * 0.2);
      this.fx('ring', S1.x, S1.y, { tone: 'info', n: 80 });
      this.fx('ring', S2.x, S2.y, { tone: 'info', n: 80 });
    }
    this.lambda += (LAMBDAS[this.li] - this.lambda) * Math.min(1, dt * 7);
    // Chọn độ lệch pha sao cho dải lặng gần nhất đi qua con trỏ
    const need = Math.PI - (2 * Math.PI * this.path(this.px, this.py)) / this.lambda;
    const d = Math.atan2(Math.sin(need - this.phi), Math.cos(need - this.phi));
    this.phi += clamp(d, -9 * dt, 9 * dt);
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawn();
      this.spawnT = Math.max(2.6, 6.2 - this.t * 0.024) * this.rng.range(0.85, 1.15);
    }
    this.crocT -= dt;
    if (this.crocT <= 0 && this.crocs.length < (this.t < 100 ? 1 : 2)) {
      this.crocT = Math.max(9, 20 - this.t * 0.05);
      this.crocs.push({ x: 985, y: this.rng.range(130, 460), ph: 0, dizzy: 0, bite: 0 });
      this.fx('float', 850, 80, { text: 'Cá sấu! Cho nó vào chỗ sóng mạnh', tone: 'bad', size: 24 });
      this.sfx('error', 0.6);
    }
    for (const u of this.ducks) {
      if (u.done) { u.done += dt; continue; }
      u.x -= (58 + Math.min(34, this.t * 0.2)) * dt;
      u.y += u.vy * dt;
      if (u.y < 100 || u.y > 492) u.vy *= -1;
      u.y = clamp(u.y, 100, 492);
      const a = this.amp(u.x, u.y);
      u.hp = clamp(u.hp + (a < 0.42 ? 0.35 : a > 0.55 ? -(a - 0.45) * 0.72 : 0) * dt, 0, 1);
      // Nước lặng thì vịt mò được ốc, có điểm lai rai trên đường
      if (a < 0.42) u.ate += dt;
      if (u.ate > 2.2) {
        u.ate = 0;
        this.addScore(5);
        this.fx('float', u.x, u.y - 24, { text: '+5', tone: 'good', size: 20 });
        this.sfx('pickup', 1.3);
      }
      if (u.hp <= 0) {
        this.lose('Vịt bị lật!', u.x, u.y);
        u.done = 9;
        if (this.phase !== 'playing') return;
      } else if (u.x < NEST_X) {
        u.done = 0.01;
        this.saved += 1;
        this.combo += 1;
        const pts = (20 + u.babies * 10) * (u.gold ? 4 : 1) * Math.min(5, 1 + Math.floor(this.combo / 3));
        this.addScore(pts);
        this.hud('saved', this.saved);
        this.fx('float', NEST_X + 40, u.y - 24, { text: `Về tổ! +${pts}`, tone: u.gold ? 'gold' : 'good', size: 26 });
        this.fx('burst', u.x, u.y, { tone: 'good', n: 12 });
        this.sfx('good', 0.9 + Math.min(8, this.combo) * 0.05);
        if (this.saved % 15 === 0 && this.lives < 5) {
          this.lives += 1;
          this.hud('lives', '♥'.repeat(this.lives));
          this.fx('float', 480, 120, { text: 'Thêm một tim', tone: 'good', size: 30 });
          this.sfx('win');
        }
      }
    }
    this.ducks = this.ducks.filter((u) => u.done < 0.9);
    this.stepCrocs(dt);
  }

  private stepCrocs(dt: number): void {
    for (const k of this.crocs) {
      k.ph += dt;
      const a = this.amp(k.x, k.y);
      if (a > 0.72) k.dizzy += dt;
      else k.dizzy = Math.max(0, k.dizzy - dt * 0.6);
      if (k.dizzy > 2.2) {
        this.addScore(80);
        this.fx('float', k.x, k.y - 26, { text: 'Cá sấu say sóng! +80', tone: 'gold', size: 26 });
        this.fx('burst', k.x, k.y, { tone: 'info', n: 20 });
        this.sfx('perfect');
        k.dizzy = 99;
        continue;
      }
      const prey = this.ducks.filter((u) => !u.done).sort((p, q) => Math.hypot(p.x - k.x, p.y - k.y) - Math.hypot(q.x - k.x, q.y - k.y))[0];
      const slow = 1 - Math.min(0.85, k.dizzy * 0.5);
      const tx = prey ? prey.x : 480;
      const ty = prey ? prey.y : 290;
      const d = Math.hypot(tx - k.x, ty - k.y) || 1;
      const v = (prey && d < 330 ? 60 + Math.min(18, this.t * 0.12) : 38) * slow;
      k.x += ((tx - k.x) / d) * v * dt;
      k.y += ((ty - k.y) / d) * v * dt;
      if (prey && d < 38) {
        prey.done = 9;
        k.bite = 1;
        this.lose('Bị đớp mất!', prey.x, prey.y);
        k.dizzy = 99;
        if (this.phase !== 'playing') return;
      }
    }
    this.crocs = this.crocs.filter((k) => k.dizzy < 50);
  }

  private lose(text: string, x: number, y: number): void {
    this.lives -= 1;
    this.combo = 0;
    this.hud('lives', '♥'.repeat(Math.max(0, this.lives)));
    this.fx('float', x, y - 24, { text, tone: 'bad', size: 28 });
    this.fx('burst', x, y, { tone: 'info', n: 22 });
    this.fx('shake', 0, 0, { n: 8 });
    this.sfx('hit');
    if (this.lives <= 0) this.end('Đầm nổi sóng quá', [`Đưa ${this.saved} đàn vịt về tổ`, 'Mẹo: hai đàn cách xa nhau thì bấm đổi tần số để hai dải lặng trúng cả hai'], this.saved >= 25);
  }

  debug(): Record<string, unknown> {
    return { lives: this.lives, saved: this.saved, ducks: this.ducks.length, crocs: this.crocs.length, lambda: Math.round(this.lambda) };
  }
}
