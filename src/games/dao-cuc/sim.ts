import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const TOP = 70;
export const BOT = 490;
export const SHIP_X = 230;
/** Một đoạn đường ray: `up` = cực của ray trên (1 = N, −1 = S), ray dưới luôn ngược lại. */
export interface Zone { x: number; up: 1 | -1 }
export interface Rock { x: number; y: number; r: number; amp: number; ph: number; passed: boolean }
export interface Star { x: number; y: number; got: boolean }

/** Tàu là một nam châm: cùng cực với ray thì bị đẩy, khác cực thì bị hút. Bấm để đổi cực. */
export class DaoCucSim extends Sim {
  x = 0;
  y = 280;
  vy = 0;
  pole: 1 | -1 = 1;
  speed = 230;
  lives = 3;
  safe = 0;
  combo = 0;
  graze = 0;
  flip = 0;
  zones: Zone[] = [];
  rocks: Rock[] = [];
  stars: Star[] = [];
  private genX = 0;
  private zoneX = 0;

  protected init(): void {
    this.x = 0;
    this.y = 280;
    this.vy = 0;
    this.pole = 1;
    this.speed = 230;
    this.lives = 3;
    this.safe = 0;
    this.combo = this.graze = this.flip = 0;
    this.zones = [{ x: -500, up: 1 }];
    this.rocks = [];
    this.stars = [];
    this.genX = 700;
    this.zoneX = 1900;
    this.hud('lives', '♥♥♥');
    this.hud('dist', '0 m');
    this.hud('combo', 'x1');
  }

  zoneAt(x: number): Zone {
    let z = this.zones[0];
    for (const q of this.zones) if (q.x <= x) z = q;
    return z;
  }

  /** Gia tốc do hai ray. Dương là đi xuống. Càng sát ray càng mạnh. */
  pull(y: number, pole: number, up: number): number {
    const a = 46;
    const near = (d: number): number => 2.6e6 / (Math.max(0, d) + a) ** 2;
    // Cùng cực với ray trên: bị ray trên đẩy xuống và ray dưới hút xuống
    return pole * up * (300 + near(y - TOP) + near(BOT - y));
  }

  private spawn(): void {
    while (this.genX < this.x + 1100) {
      const lvl = Math.min(1, this.genX / 14000);
      const gap = 300 - lvl * 95;
      const kind = this.rng.next();
      const gx = this.genX;
      if (kind < 0.45) {
        const y = this.rng.range(TOP + 70, BOT - 70);
        this.rocks.push({ x: gx, y, r: this.rng.range(28, 40 + lvl * 14), amp: lvl > 0.25 && this.rng.next() < 0.5 ? 50 : 0, ph: this.rng.range(0, 6), passed: false });
      } else if (kind < 0.8) {
        // Hai tảng chừa một khe
        const c = this.rng.range(TOP + 130, BOT - 130);
        const half = 76 - lvl * 10;
        this.rocks.push({ x: gx, y: c - half - 44, r: 44, amp: 0, ph: 0, passed: false }, { x: gx, y: c + half + 44, r: 44, amp: 0, ph: 0, passed: true });
        this.stars.push({ x: gx, y: c, got: false });
      } else {
        const base = this.rng.range(TOP + 90, BOT - 90);
        const dir = base > 280 ? -1 : 1;
        for (let i = 0; i < 6; i++) this.stars.push({ x: gx + i * 44, y: base + dir * Math.sin((i / 5) * Math.PI) * 90, got: false });
      }
      this.genX += gap + this.rng.range(0, 90);
    }
    while (this.zoneX < this.x + 1200) {
      const last = this.zones[this.zones.length - 1];
      this.zones.push({ x: this.zoneX, up: last.up === 1 ? -1 : 1 });
      this.zoneX += this.rng.range(900, 1700);
    }
    this.rocks = this.rocks.filter((r) => r.x > this.x - 420);
    this.stars = this.stars.filter((s) => s.x > this.x - 420);
    if (this.zones.length > 6) this.zones.shift();
  }

  rockY(r: Rock): number { return r.y + Math.sin(this.t * 1.8 + r.ph) * r.amp; }

  private crash(text: string): void {
    this.lives -= 1;
    this.hud('lives', '♥'.repeat(Math.max(0, this.lives)));
    this.fx('boom', this.x + SHIP_X, this.y, { tone: 'bad', n: 30 });
    this.fx('float', this.x + SHIP_X + 60, this.y - 40, { text, tone: 'bad', size: 30 });
    this.sfx('boom');
    this.hitStop(7);
    this.combo = 0;
    this.hud('combo', 'x1');
    this.safe = 1.8;
    this.y = 280;
    this.vy = 0;
    if (this.lives <= 0) this.end('Tàu dính ray!', [`Bay được ${Math.round(this.x / 10)} m`, `Đổi cực ${this.flip} lần`], this.x > 9000);
  }

  protected step(dt: number, input: Input): void {
    this.speed = Math.min(430, 230 + this.t * 2.1);
    this.x += this.speed * dt;
    this.safe = Math.max(0, this.safe - dt);
    this.spawn();
    if (input.btnPressed) {
      this.pole = this.pole === 1 ? -1 : 1;
      this.flip += 1;
      this.sfx('zap', this.pole === 1 ? 1.2 : 0.8);
      this.fx('ring', this.x + SHIP_X, this.y, { tone: this.pole === 1 ? 'bad' : 'info', n: 46 });
    }
    const wx = this.x + SHIP_X;
    const before = this.zoneAt(wx - this.speed * dt).up;
    const up = this.zoneAt(wx).up;
    if (up !== before) {
      this.sfx('whoosh');
      this.fx('float', wx + 90, 280, { text: 'Ray đổi cực!', tone: 'gold', size: 30 });
    }
    this.vy += this.pull(this.y, this.pole, up) * dt;
    this.vy = clamp(this.vy * (1 - 1.5 * dt), -520, 520);
    this.y += this.vy * dt;
    if (this.y < TOP + 15 || this.y > BOT - 15) {
      if (this.safe > 0) {
        this.y = clamp(this.y, TOP + 16, BOT - 16);
        this.vy *= -0.4;
      } else {
        this.crash('Dính ray!');
        return;
      }
    }
    // Bay sát ray mà không chạm thì được thưởng
    const edge = Math.min(this.y - TOP, BOT - this.y);
    if (edge < 58 && this.safe <= 0) {
      this.graze += dt;
      if (this.graze > 0.35) {
        this.graze = 0;
        this.addScore(5 * (1 + Math.floor(this.combo / 5)));
        this.fx('burst', wx, this.y < 280 ? TOP + 8 : BOT - 8, { tone: 'gold', n: 5 });
        this.sfx('tick', 1.4);
      }
    } else this.graze = 0;
    for (const r of this.rocks) {
      const ry = this.rockY(r);
      if (!r.passed && r.x + r.r < wx - 14) {
        r.passed = true;
        this.addScore(10);
      }
      if (this.safe <= 0 && Math.hypot(r.x - wx, ry - this.y) < r.r + 13) {
        this.crash('Đâm đá!');
        return;
      }
    }
    for (const s of this.stars) {
      if (s.got || Math.hypot(s.x - wx, s.y - this.y) > 34) continue;
      s.got = true;
      this.combo += 1;
      const k = 1 + Math.floor(this.combo / 5);
      this.addScore(10 * k);
      this.hud('combo', `x${k}`);
      this.fx('burst', s.x, s.y, { tone: 'gold', n: 9 });
      this.sfx('coin', 0.9 + Math.min(0.9, (this.combo % 5) * 0.1 + k * 0.08));
    }
    for (const s of this.stars) if (!s.got && s.x < wx - 60) {
      s.got = true;
      this.combo = 0;
      this.hud('combo', 'x1');
    }
    this.hud('dist', `${Math.round(this.x / 10)} m`);
  }

  debug(): Record<string, unknown> {
    return { x: Math.round(this.x), y: Math.round(this.y), pole: this.pole, up: this.zoneAt(this.x + SHIP_X).up, lives: this.lives, combo: this.combo };
  }
}
