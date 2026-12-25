import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export interface Shrimp { x: number; y: number; vx: number; vy: number; ph: number; big: boolean }
export interface Foe { kind: 'nhong' | 'map'; x: number; y: number; vx: number; vy: number; wait: number; stun: number; hp: number; dead: boolean; tx: number; ty: number }
export interface Net { x: number; v: number; torn: boolean }
export interface Stream { y: number; h: number; v: number; left: number }
export const TOP = 62;
export const BED = 506;
/** Diện tích mặt cản khi thon và khi phồng: lực cản tỉ lệ thuận với nó. */
export const SLIM = 1;
export const FAT = 6;
const K = 0.006;

/** Cá Nóc Phồng To: thân thon thì lướt nhanh, phồng to thì lực cản lớn gấp sáu nên phanh gấp. */
export class CaNocSim extends Sim {
  x = 480; y = 290; vx = 0; vy = 0;
  puff = false;
  /** Phồng được bao lâu rồi. */
  since = 9;
  air = 1.8;
  airMax = 1.8;
  spent = false;
  push = 653;
  spike = 34;
  shrimps: Shrimp[] = [];
  foes: Foe[] = [];
  nets: Net[] = [];
  stream: Stream | null = null;
  hearts = 4;
  ate = 0;
  poked = 0;
  streak = 0;
  level = 1;
  safe = 0;
  private work = 0;
  private nextAt = 14;
  private foeIn = 0;
  private netIn = 0;
  private streamIn = 0;

  protected init(): void {
    this.x = 480; this.y = 290; this.vx = this.vy = 0;
    this.puff = this.spent = false;
    this.since = 9;
    this.air = this.airMax = 1.8;
    this.push = 653;
    this.spike = 34;
    this.shrimps = []; this.foes = []; this.nets = []; this.stream = null;
    this.hearts = 4;
    this.ate = this.poked = this.streak = this.safe = this.work = 0;
    this.level = 1;
    this.nextAt = 14;
    this.foeIn = 5; this.netIn = 26; this.streamIn = 18;
    for (let i = 0; i < 7; i++) this.addShrimp();
    this.hud('hearts', '♥♥♥♥'); this.hud('ate', 0); this.hud('poked', 0); this.hud('combo', 'x1');
  }

  get mult(): number { return 1 + Math.min(5, Math.floor(this.streak / 6)); }
  get area(): number { return this.puff ? FAT : SLIM; }
  get radius(): number { return this.puff ? this.spike : 16; }
  /** Tốc độ lớn nhất: lúc lực quạt đuôi cân bằng với lực cản. */
  get top(): number { return Math.sqrt(this.push / (K * this.area)); }
  flow(y: number): number { const s = this.stream; return s && Math.abs(y - s.y) < s.h / 2 ? s.v : 0; }

  private addShrimp(): void {
    for (let i = 0; i < 20; i++) {
      const x = this.rng.range(50, 910); const y = this.rng.range(TOP + 30, BED - 30);
      if (Math.hypot(x - this.x, y - this.y) < 130) continue;
      const a = this.rng.range(0, 6.28);
      this.shrimps.push({ x, y, vx: Math.cos(a) * 26, vy: Math.sin(a) * 18, ph: this.rng.range(0, 6), big: this.rng.next() < 0.1 });
      return;
    }
  }

  protected step(dt: number, input: Input): void {
    this.safe = Math.max(0, this.safe - dt);
    this.breathe(dt, input.btnDown);
    this.swim(dt, input);
    this.eat(dt);
    this.spawn(dt);
    for (const f of this.foes) this.hunt(f, dt);
    this.foes = this.foes.filter((f) => !(f.dead ? f.y < -60 || f.y > 600 : f.kind === 'nhong' && f.wait <= 0 && (f.x < -90 || f.x > 1050 || f.y < -90 || f.y > 630)));
    this.sweep(dt);
    if (this.phase === 'playing' && this.work >= this.nextAt) this.levelUp();
  }

  private breathe(dt: number, want: boolean): void {
    if (!want) this.spent = false;
    const on = want && !this.spent && this.air > 0;
    if (on && !this.puff) { this.since = 0; this.sfx('whoosh', 0.7); }
    if (!on && this.puff) this.sfx('whoosh', 1.5);
    this.puff = on;
    this.since += dt;
    this.air = clamp(this.air + (on ? -dt : dt * 0.62), 0, this.airMax);
    if (this.air <= 0 && on) { this.spent = true; this.puff = false; this.fx('float', this.x, this.y - 40, { text: 'Hụt hơi!', tone: 'bad', size: 20 }); this.sfx('error'); }
  }

  private swim(dt: number, input: Input): void {
    let tx = this.x; let ty = this.y;
    if (input.moveX || input.moveY) { tx += input.moveX * 200; ty += input.moveY * 200; } else if (input.usingPointer) { tx = input.x; ty = input.y; }
    let ax = (tx - this.x) * 5 - this.vx; let ay = (ty - this.y) * 5 - this.vy;
    const need = Math.hypot(ax, ay) || 1;
    const f = Math.min(this.push, need * 7);
    ax = (ax / need) * f; ay = (ay / need) * f;
    // Lực cản F = k·S·v², v là tốc độ so với dòng nước
    const ux = this.vx - this.flow(this.y); const uy = this.vy;
    const u = Math.hypot(ux, uy);
    const drag = Math.min(K * this.area * u, 0.9 / dt);
    this.vx += (ax - drag * ux) * dt;
    this.vy += (ay - drag * uy) * dt;
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.x < 26 || this.x > 934) { this.x = clamp(this.x, 26, 934); this.vx *= -0.3; }
    if (this.y < TOP + 16 || this.y > BED - 16) { this.y = clamp(this.y, TOP + 16, BED - 16); this.vy *= -0.3; }
  }

  private eat(dt: number): void {
    for (const q of this.shrimps) {
      q.ph += dt * 5;
      q.x += (q.vx + this.flow(q.y) * 0.8) * dt; q.y += q.vy * dt;
      if (q.x < 34 || q.x > 926) { q.x = clamp(q.x, 34, 926); q.vx *= -1; }
      if (q.y < TOP + 20 || q.y > BED - 20) { q.y = clamp(q.y, TOP + 20, BED - 20); q.vy *= -1; }
    }
    // Phồng thì miệng khép lại, chỉ ăn được khi thon
    if (this.puff) return;
    const got = this.shrimps.filter((q) => Math.hypot(q.x - this.x, q.y - this.y) < 30);
    if (!got.length) return;
    this.shrimps = this.shrimps.filter((q) => !got.includes(q));
    for (const q of got) {
      this.ate += 1; this.streak += 1; this.work += 1;
      const pts = (q.big ? 40 : 10) * this.mult;
      this.addScore(pts);
      this.fx('float', q.x, q.y - 14, { text: `+${pts}`, tone: q.big ? 'gold' : 'good', size: q.big ? 26 : 20 });
      this.fx('burst', q.x, q.y, { tone: 'gold', n: 7 });
      this.sfx('coin', 0.9 + Math.min(0.8, this.streak * 0.03));
      this.addShrimp();
    }
    this.hud('ate', this.ate); this.hud('combo', `x${this.mult}`);
  }

  private spawn(dt: number): void {
    const lv = this.level;
    this.foeIn -= dt; this.netIn -= dt; this.streamIn -= dt;
    if (this.foeIn <= 0) {
      this.foeIn = Math.max(1.05, 4 - lv * 0.3);
      const n = lv >= 5 && this.rng.next() < 0.35 ? 2 : 1;
      for (let i = 0; i < n; i++) this.addPike();
      if (lv >= 3 && this.rng.next() < 0.22 && !this.foes.some((f) => f.kind === 'map')) this.foes.push({ kind: 'map', x: this.x < 480 ? 1010 : -50, y: this.rng.range(140, 440), vx: 0, vy: 0, wait: 0, stun: 0, hp: 3, dead: false, tx: 0, ty: 0 });
    }
    if (this.netIn <= 0) {
      this.netIn = Math.max(9, 20 - lv);
      const left = this.rng.next() < 0.5;
      this.nets.push({ x: left ? -30 : 990, v: (left ? 1 : -1) * (120 + lv * 7), torn: false });
      this.fx('float', 480, 110, { text: 'Lưới tới! Thon người lại mà chui qua', tone: 'info', size: 24 });
      this.sfx('tick', 0.6);
    }
    if (this.stream) { this.stream.left -= dt; if (this.stream.left <= 0) this.stream = null; } else if (this.streamIn <= 0) {
      this.streamIn = this.rng.range(12, 18);
      this.stream = { y: this.rng.range(170, 410), h: 120, v: (this.rng.next() < 0.5 ? -1 : 1) * (170 + lv * 10), left: 9 };
    }
  }

  private addPike(): void {
    const side = this.rng.int(0, 3);
    const x = side === 0 ? -46 : side === 1 ? 1006 : this.rng.range(150, 810);
    const y = side === 2 ? 580 : this.rng.range(110, 470);
    this.foes.push({ kind: 'nhong', x, y, vx: 0, vy: 0, wait: Math.max(0.62, 1.3 - this.level * 0.06), stun: 0, hp: 1, dead: false, tx: this.x, ty: this.y });
    this.sfx('tick', 1.5);
  }

  private hunt(f: Foe, dt: number): void {
    if (f.dead) { f.vy += 260 * dt; f.x += f.vx * dt; f.y += f.vy * dt; return; }
    const dx = this.x - f.x; const dy = this.y - f.y; const d = Math.hypot(dx, dy) || 1;
    if (f.kind === 'nhong') {
      if (f.wait > 0) {
        f.wait -= dt;
        // Ngắm theo bạn tới lúc sắp lao thì thôi
        if (f.wait > 0.35) { f.tx = this.x; f.ty = this.y; }
        if (f.wait <= 0) { const q = Math.hypot(f.tx - f.x, f.ty - f.y) || 1; const v = 385 + this.level * 20; f.vx = ((f.tx - f.x) / q) * v; f.vy = ((f.ty - f.y) / q) * v; this.sfx('whoosh', 1.2); }
        return;
      }
    } else if (f.stun > 0) { f.stun -= dt; f.vx *= 1 - 2.2 * dt; f.vy *= 1 - 2.2 * dt; } else {
      const v = 105 + this.level * 7;
      f.vx += ((dx / d) * v - f.vx) * 2.4 * dt; f.vy += ((dy / d) * v - f.vy) * 2.4 * dt;
    }
    f.x += f.vx * dt; f.y += f.vy * dt;
    const r = (f.kind === 'map' ? 32 : 15) + this.radius;
    if (d > r || f.stun > 0) return;
    if (this.puff) this.poke(f, dx / d, dy / d); else if (this.safe <= 0) this.hurt(f.kind === 'map' ? 'Cá mập đớp!' : 'Bị đớp!');
  }

  private poke(f: Foe, nx: number, ny: number): void {
    const neat = this.since < 0.42;
    f.hp -= 1;
    this.streak += 1;
    if (f.hp <= 0) { f.dead = true; f.vx = -nx * 170; f.vy = -ny * 170 - 120; this.poked += 1; this.work += 2; } else { f.stun = 1.3; f.vx = -nx * 330; f.vy = -ny * 330; }
    const pts = (f.kind === 'map' ? (f.dead ? 150 : 25) : 25) * (neat ? 2 : 1) * this.mult;
    this.addScore(pts);
    this.vx += nx * 60; this.vy += ny * 60;
    if (neat) this.air = Math.min(this.airMax, this.air + 0.7);
    this.hud('poked', this.poked); this.hud('combo', `x${this.mult}`);
    this.fx('float', f.x, f.y - 26, { text: neat ? `Đúng lúc! +${pts}` : `Đau! +${pts}`, tone: neat ? 'gold' : 'good', size: neat ? 27 : 22 });
    this.fx('burst', f.x, f.y, { tone: neat ? 'gold' : 'info', n: neat ? 18 : 10 });
    if (neat) this.fx('shake', 0, 0, { n: 5 });
    this.sfx(neat ? 'perfect' : 'good');
    this.hitStop(neat ? 4 : 2);
  }

  private sweep(dt: number): void {
    for (const n of this.nets) {
      n.x += n.v * dt;
      if (n.torn || !this.puff || Math.abs(n.x - this.x) > this.radius - 6) continue;
      n.torn = true;
      this.hurt('Mắc lưới!');
    }
    this.nets = this.nets.filter((n) => n.x > -50 && n.x < 1010);
  }

  private hurt(why: string): void {
    if (this.safe > 0 || this.phase !== 'playing') return;
    this.hearts -= 1; this.streak = 0; this.safe = 1.8;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts))); this.hud('combo', 'x1');
    this.fx('float', this.x, this.y - 40, { text: why, tone: 'bad', size: 26 });
    this.fx('boom', this.x, this.y, { tone: 'bad', n: 16, size: 70 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Cá nóc về tổ', [`Ăn ${this.ate} con tép, làm ${this.poked} kẻ săn mồi phải bỏ chạy`, 'Mẹo: phồng lên ngay trước khi bị đớp thì được gấp đôi điểm'], this.ate >= 60);
  }

  private levelUp(): void {
    this.level += 1;
    this.nextAt += 14 + this.level * 3;
    this.sfx('win');
    this.ask(`No bụng rồi, lên cấp ${this.level}`, 'Biển sâu hơn, cá dữ nhanh hơn. Lấy một món', [
      { icon: '🐟', title: 'Đuôi khoẻ', desc: 'Lực đẩy tăng 30%, lướt nhanh hơn' },
      { icon: '🫧', title: 'Bụng to', desc: 'Phồng được lâu thêm nửa giây, gai dài hơn' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 },
    ], (i) => {
      if (i === 0) this.push *= 1.3; else if (i === 1) { this.airMax += 0.5; this.air = this.airMax; this.spike += 4; } else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
      this.safe = Math.max(this.safe, 1);
    });
  }

  debug(): Record<string, unknown> {
    return { ate: this.ate, poked: this.poked, level: this.level, hearts: this.hearts, air: +this.air.toFixed(1), foes: this.foes.length };
  }
}
