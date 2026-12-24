import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const CW = 26;
/** Một cột hang: mép trên, mép dưới, độ sáng do âm dội lại. moss: rêu mềm, dội âm rất kém. */
export interface Col { top: number; bot: number; moss: boolean; lt: number; lb: number }
export interface Moth { x: number; y: number; ph: number; lit: number; eaten: boolean; gold: boolean }
export interface Owl { x: number; y: number; wake: number; mode: 'ngu' | 'bay' | 've'; vx: number; vy: number; t: number; lit: number }
export interface Pulse { x: number; y: number; r: number; id: number }
export const BAT_X = 250;
const PULSE_V = 640;
const PULSE_MAX = 720;

/** Bay trong hang tối, kêu lên để nghe tiếng dội. Vách đá dội rõ, rêu mềm nuốt âm. */
export class DoiSim extends Sim {
  x = 0;
  y = 270;
  vy = 0;
  cols: Col[] = [];
  moths: Moth[] = [];
  owls: Owl[] = [];
  pulses: Pulse[] = [];
  lives = 3;
  safe = 0;
  food = 100;
  combo = 0;
  chirps = 0;
  cool = 0;
  eaten = 0;
  private mid = 270;
  private aim = 270;
  private half = 170;
  private feature = 0;

  protected init(): void {
    this.x = 0;
    this.y = 270;
    this.vy = 0;
    this.cols = [];
    this.moths = [];
    this.owls = [];
    this.pulses = [];
    this.lives = 3;
    this.safe = 1.5;
    this.food = 100;
    this.combo = this.chirps = this.cool = this.eaten = 0;
    this.mid = this.aim = 270;
    this.half = 170;
    this.feature = 16;
    this.grow();
    this.hud('lives', '♥♥♥');
    this.hud('food', '100%');
    this.hud('eaten', 0);
  }

  get speed(): number { return Math.min(290, 165 + this.t * 1.1); }
  colAt(x: number): Col { return this.cols[clamp(Math.floor(x / CW), 0, this.cols.length - 1)]; }

  private grow(): void {
    while (this.cols.length * CW < this.x + 1300) {
      const i = this.cols.length;
      const lvl = Math.min(1, i / 700);
      if (i % 14 === 0) this.aim = this.rng.range(190, 350);
      this.mid += (this.aim - this.mid) * 0.13;
      this.half += (172 - lvl * 52 - this.half) * 0.1;
      let top = this.mid - this.half + Math.sin(i * 0.9) * 9;
      let bot = this.mid + this.half + Math.cos(i * 0.7) * 9;
      const moss = Math.sin(i * 0.11 + this.seed) > 0.55 - lvl * 0.4;
      if (--this.feature <= 0) {
        const r = this.rng.next();
        const x = (i + 0.5) * CW;
        const reach = this.rng.range(80, 130 + lvl * 40);
        if (r < 0.34) this.spike = { at: i, up: true, h: reach };
        else if (r < 0.68) this.spike = { at: i, up: false, h: reach };
        else if (i > 60) this.owls.push({ x, y: top + 26, wake: 0, mode: 'ngu', vx: 0, vy: 0, t: 0, lit: 0 });
        for (let k = 0; k < 3; k++) this.moths.push({ x: x + 90 + k * 46, y: this.mid + this.rng.range(-80, 80), ph: this.rng.range(0, 6), lit: 0, eaten: false, gold: this.rng.next() < 0.12 });
        this.feature = Math.round(this.rng.range(11, 17 - lvl * 4));
      }
      // Măng đá: ba cột nhọn dần
      const sp = this.spike;
      if (sp && i - sp.at < 5) {
        const h = sp.h * (1 - Math.abs(i - sp.at - 2) * 0.34);
        if (sp.up) top += h;
        else bot -= h;
      }
      this.cols.push({ top: Math.max(-10, top), bot: Math.min(550, bot), moss, lt: 0, lb: 0 });
    }
  }
  private spike: { at: number; up: boolean; h: number } | null = null;

  private chirp(): void {
    if (this.cool > 0) return;
    this.cool = 0.45;
    this.chirps += 1;
    this.pulses.push({ x: this.x + BAT_X, y: this.y, r: 10, id: this.chirps });
    this.sfx('zap', 1.9);
  }

  private echo(p: Pulse, prev: number): void {
    const from = Math.max(0, Math.floor((p.x - p.r) / CW));
    const to = Math.min(this.cols.length - 1, Math.ceil((p.x + p.r) / CW));
    const fade = 1 - (p.r / PULSE_MAX) * 0.5;
    for (let i = from; i <= to; i++) {
      const k = this.cols[i];
      const dx = (i + 0.5) * CW - p.x;
      const v = (k.moss ? 0.2 : 1) * fade;
      const dt = Math.hypot(dx, k.top - p.y);
      const db = Math.hypot(dx, k.bot - p.y);
      if (dt <= p.r && dt > prev) k.lt = Math.max(k.lt, v);
      if (db <= p.r && db > prev) k.lb = Math.max(k.lb, v);
    }
    for (const m of this.moths) {
      const d = Math.hypot(m.x - p.x, m.y - p.y);
      if (d <= p.r && d > prev) m.lit = 1;
    }
    for (const o of this.owls) {
      const d = Math.hypot(o.x - p.x, o.y - p.y);
      if (d > p.r || d <= prev || o.mode !== 'ngu') continue;
      o.lit = 1;
      if (d > 430) continue;
      o.wake += 1;
      if (o.wake >= 3) {
        o.mode = 'bay';
        o.t = 2.4;
        this.fx('float', o.x, o.y - 20, { text: 'Cú thức rồi!', tone: 'bad', size: 28 });
        this.sfx('error', 0.8);
      } else this.fx('float', o.x, o.y - 14, { text: o.wake === 1 ? 'Hửm?' : 'Ồn quá!', tone: 'gold', size: 22 });
    }
  }

  private hurt(text: string): void {
    this.lives -= 1;
    this.combo = 0;
    this.safe = 2;
    this.hud('lives', '♥'.repeat(Math.max(0, this.lives)));
    this.fx('float', this.x + BAT_X, this.y - 40, { text, tone: 'bad', size: 30 });
    this.fx('burst', this.x + BAT_X, this.y, { tone: 'bad', n: 18 });
    this.fx('shake', 0, 0, { n: 12 });
    this.sfx('hit');
    this.hitStop(6);
    const k = this.colAt(this.x + BAT_X);
    this.y = (k.top + k.bot) / 2;
    this.vy = 0;
    if (this.lives <= 0) this.finish('Dơi kiệt sức');
  }

  private finish(title: string): void {
    this.end(title, [`Ăn được ${this.eaten} con ngài`, `Bay ${Math.round(this.x / 20)} m, kêu ${this.chirps} lần`], this.eaten >= 40);
  }

  protected step(dt: number, input: Input): void {
    this.x += this.speed * dt;
    this.grow();
    this.safe = Math.max(0, this.safe - dt);
    this.cool = Math.max(0, this.cool - dt);
    if (input.btnPressed || input.altPressed) this.chirp();
    const want = input.usingPointer ? clamp((input.y - this.y) * 5, -360, 360) : input.moveY * 300;
    this.vy += (want - this.vy) * Math.min(1, dt * 9);
    this.y += this.vy * dt;
    for (const p of this.pulses) {
      const prev = p.r;
      p.r += PULSE_V * dt;
      this.echo(p, prev);
    }
    this.pulses = this.pulses.filter((p) => p.r < PULSE_MAX);
    const bx = this.x + BAT_X;
    for (let i = Math.max(0, Math.floor(this.x / CW) - 2); i < this.cols.length; i++) {
      const k = this.cols[i];
      k.lt = Math.max(0, k.lt - dt * 0.42);
      k.lb = Math.max(0, k.lb - dt * 0.42);
    }
    for (const m of this.moths) {
      m.lit = Math.max(0, m.lit - dt * 0.35);
      m.y += Math.sin(this.t * 3 + m.ph) * 26 * dt;
      if (m.eaten || Math.hypot(m.x - bx, m.y - this.y) > 34) continue;
      m.eaten = true;
      this.eaten += 1;
      this.combo = Math.min(9, this.combo + 1);
      const pts = (m.gold ? 50 : 10) * this.combo;
      this.addScore(pts);
      this.food = Math.min(100, this.food + (m.gold ? 22 : 9));
      this.hud('eaten', this.eaten);
      this.fx('float', m.x, m.y - 20, { text: `+${pts}`, tone: m.gold ? 'gold' : 'good', size: 20 + this.combo });
      this.fx('burst', m.x, m.y, { tone: m.gold ? 'gold' : 'good', n: 8 });
      this.sfx('coin', 0.8 + this.combo * 0.08);
    }
    for (const m of this.moths) if (!m.eaten && m.x < bx - 80) {
      m.eaten = true;
      this.combo = 0;
    }
    this.moths = this.moths.filter((m) => m.x > this.x - 100 && !(m.eaten && m.x < bx - 60));
    for (const o of this.owls) {
      o.lit = Math.max(0, o.lit - dt * 0.4);
      if (o.mode === 'ngu') continue;
      o.t -= dt;
      const k = o.mode === 'bay' ? 1 : -1;
      const dx = bx + 30 - o.x;
      const dy = this.y - o.y;
      const d = Math.hypot(dx, dy) || 1;
      o.vx += ((dx / d) * 260 * k + this.speed * 0.62 - o.vx) * dt * 2.4;
      o.vy += ((dy / d) * 165 * k - o.vy) * dt * 2.4;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      if (o.t <= 0) o.mode = 've';
      if (o.mode === 'bay' && this.safe <= 0 && d < 40) {
        o.mode = 've';
        this.hurt('Cú vồ trúng!');
        if (this.phase !== 'playing') return;
      }
    }
    this.owls = this.owls.filter((o) => o.x > this.x - 200 && o.x < this.x + 1500 && o.y > -200);
    const a = this.colAt(bx + 14);
    if (this.y < a.top + 13 || this.y > a.bot - 13) {
      if (this.safe > 0) {
        this.y = clamp(this.y, a.top + 14, a.bot - 14);
        this.vy = 0;
      } else {
        this.hurt(a.moss ? 'Đâm vào rêu, không nghe dội!' : 'Đâm vách đá!');
        return;
      }
    }
    this.food -= dt * (2.6 + this.t * 0.012);
    this.hud('food', `${Math.max(0, Math.ceil(this.food))}%`);
    if (this.food <= 0) this.finish('Dơi đói lả');
  }

  debug(): Record<string, unknown> {
    return { x: Math.round(this.x), y: Math.round(this.y), lives: this.lives, food: Math.round(this.food), eaten: this.eaten, owls: this.owls.length };
  }
}
