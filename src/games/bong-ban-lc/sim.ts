import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const PL = 92;
export const PR = 868;
export const TOP = 76;
export const BOT = 484;
export interface Ball { x: number; y: number; vx: number; vy: number; tail: number[]; dead: boolean }
export interface Mob { x: number; y: number; hp: number; max: number; r: number; vy: number; hit: number; kind: 'R' | 'dien' | 'tach' }

/** Mạch LC: năng lượng qua lại giữa tụ (½CU²) và cuộn dây (½LI²). Điện trở R ăn bớt sau mỗi lượt. */
export class BongBanSim extends Sim {
  /** Năng lượng còn trong mạch, 0..100. */
  E = 70;
  y = 290;
  balls: Ball[] = [];
  mobs: Mob[] = [];
  wave = 1;
  rally = 0;
  best5 = 0;
  /** Nửa chiều dài mặt vợt. */
  half = 52;
  /** Cú đập đang có hiệu lực. */
  swing = 0;
  lock = 0;
  leak = 1;
  pump = 1;
  base = 330;
  pause = 0;
  killed = 0;

  protected init(): void {
    this.E = 70;
    this.y = 290;
    this.wave = this.leak = this.pump = 1;
    this.rally = this.best5 = this.swing = this.lock = this.killed = 0;
    this.half = 52;
    this.base = 330;
    this.balls = [];
    this.newWave();
    this.serve();
  }

  private serve(): void {
    const a = this.rng.range(-0.45, 0.45);
    this.balls.push({ x: PL + 30, y: this.y, vx: Math.cos(a) * this.base, vy: Math.sin(a) * this.base, tail: [], dead: false });
    this.pause = 0.6;
  }

  private newWave(): void {
    const n = Math.min(9, 2 + this.wave);
    this.mobs = [];
    for (let i = 0, q = 0; i < n && q < 200; q++) {
      const x = this.rng.range(270, 690);
      const y = this.rng.range(TOP + 50, BOT - 50);
      if (this.mobs.some((m) => Math.hypot(m.x - x, m.y - y) < 92)) continue;
      const r = this.rng.next();
      const kind = this.wave > 1 && r < 0.16 ? 'tach' : r < 0.34 ? 'dien' : 'R';
      const hp = kind === 'R' ? 1 + (this.wave > 2 && this.rng.next() < 0.5 ? 1 : 0) + (this.wave > 6 ? 1 : 0) : 1;
      this.mobs.push({ x, y, hp, max: hp, r: 27, vy: this.wave > 3 ? this.rng.range(-1, 1) * (18 + this.wave * 5) : 0, hit: 0, kind });
      i += 1;
    }
    this.hud('wave', this.wave);
  }

  /** Tỉ lệ năng lượng đang nằm trong tụ, còn lại ở cuộn dây. */
  share(b: Ball): number { return clamp((PR - b.x) / (PR - PL), 0, 1); }
  get speed(): number { return this.base * (1 + Math.min(0.75, this.rally * 0.018)) * (0.86 + this.E * 0.0026); }

  protected step(dt: number, input: Input): void {
    this.y = clamp(input.usingPointer ? input.y : this.y + input.moveY * 560 * dt, TOP + this.half * 0.6, BOT - this.half * 0.6);
    this.swing = Math.max(0, this.swing - dt);
    this.lock = Math.max(0, this.lock - dt);
    if (input.btnPressed && this.lock <= 0) {
      this.swing = 0.17;
      this.lock = 0.42;
      this.sfx('whoosh', 1.4);
    }
    if (this.pause > 0) { this.pause -= dt; return; }
    // R toả nhiệt liên tục: E giảm theo hàm mũ
    this.E -= (this.E * 0.02 + 0.7 + this.wave * 0.3) * this.leak * dt;
    for (const m of this.mobs) {
      m.hit = Math.max(0, m.hit - dt);
      m.y += m.vy * dt;
      if (m.y < TOP + 34 || m.y > BOT - 34) m.vy *= -1;
      m.y = clamp(m.y, TOP + 34, BOT - 34);
    }
    for (const b of this.balls) this.ball(b, dt);
    this.balls = this.balls.filter((b) => !b.dead);
    if (this.phase !== 'playing') return;
    if (this.mobs.length === 0) this.clear();
    else if (this.balls.length === 0) this.serve();
    this.hud('E', `${Math.max(0, Math.ceil(this.E))}%`);
    this.hud('rally', this.rally);
    if (this.E <= 0) this.over();
  }

  private over(): void {
    this.end('Mạch tắt hẳn', [`Tới đợt ${this.wave}, hạ ${this.killed} con điện trở`, 'Mẹo: bấm ngay trước khi bóng chạm vợt để bơm thêm năng lượng'], this.wave >= 6);
  }

  private ball(b: Ball, dt: number): void {
    const v = Math.hypot(b.vx, b.vy) || 1;
    const k = this.speed / v;
    b.vx *= 1 + (k - 1) * Math.min(1, dt * 5);
    b.vy *= 1 + (k - 1) * Math.min(1, dt * 5);
    // Không để bóng bay quá dốc làm lượt đi lâu lê thê
    if (Math.abs(b.vx) < this.speed * 0.55) b.vx = Math.sign(b.vx || 1) * this.speed * 0.55;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.tail.push(b.x, b.y);
    if (b.tail.length > 28) b.tail.splice(0, 2);
    if (b.y < TOP + 12) { b.y = TOP + 12; b.vy = Math.abs(b.vy); this.sfx('tick', 0.8); }
    if (b.y > BOT - 12) { b.y = BOT - 12; b.vy = -Math.abs(b.vy); this.sfx('tick', 0.8); }
    for (const m of this.mobs) {
      const dx = b.x - m.x;
      const dy = b.y - m.y;
      const d = Math.hypot(dx, dy);
      if (d > m.r + 12 || m.hit > 0) continue;
      m.hit = 0.25;
      m.hp -= 1;
      const nx = dx / (d || 1);
      const ny = dy / (d || 1);
      const vn = b.vx * nx + b.vy * ny;
      if (m.hp > 0 && vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; }
      if (m.kind === 'R') this.E -= 1.2 * this.leak;
      this.sfx('hit', 1.2);
      if (m.hp > 0) { this.fx('burst', m.x, m.y, { tone: 'info', n: 6 }); continue; }
      this.kill(m, b);
    }
    this.mobs = this.mobs.filter((m) => m.hp > 0);
    this.paddle(b);
  }

  private kill(m: Mob, b: Ball): void {
    this.killed += 1;
    const pts = (m.kind === 'R' ? 20 * m.max : 30) * Math.min(5, 1 + Math.floor(this.rally / 5));
    this.addScore(pts);
    this.fx('boom', m.x, m.y, { tone: m.kind === 'dien' ? 'good' : 'gold', n: 18, size: 60 });
    this.sfx('good', 1.1);
    if (m.kind === 'dien') {
      this.E = Math.min(100, this.E + 9);
      this.fx('float', m.x, m.y - 24, { text: `Pin! E +9`, tone: 'good', size: 24 });
    } else if (m.kind === 'tach' && this.balls.length < 3) {
      this.balls.push({ x: m.x, y: m.y, vx: -b.vx, vy: b.vy + 90, tail: [], dead: false });
      this.fx('float', m.x, m.y - 24, { text: 'Tách đôi!', tone: 'gold', size: 24 });
    } else this.fx('float', m.x, m.y - 24, { text: `+${pts}`, tone: 'gold', size: 22 });
  }

  private paddle(b: Ball): void {
    const left = b.vx < 0;
    const px = left ? PL : PR;
    if (left ? b.x > px + 14 : b.x < px - 14) return;
    const off = (b.y - this.y) / this.half;
    if (Math.abs(off) < 1.18 && Math.abs(b.x - px) < 34) {
      const hot = this.swing > 0;
      this.rally += 1;
      this.best5 = Math.max(this.best5, this.rally);
      const v = this.speed;
      const a = clamp(off, -1, 1) * 0.95;
      b.vx = (left ? 1 : -1) * Math.cos(a) * v * (hot ? 1.25 : 1);
      b.vy = Math.sin(a) * v * (hot ? 1.25 : 1);
      b.x = left ? px + 15 : px - 15;
      const name = left ? 'Tụ C' : 'Cuộn L';
      if (hot) {
        this.E = Math.min(100, this.E + 5 * this.pump);
        const p = 15 + Math.min(25, this.rally);
        this.addScore(p);
        this.fx('float', b.x + (left ? 70 : -70), b.y - 30, { text: `Bơm trúng nhịp! +${p}`, tone: 'gold', size: 24 });
        this.fx('ring', b.x, b.y, { tone: 'gold', n: 80 });
        this.sfx('perfect', left ? 1 : 1.25);
        this.fx('shake', 0, 0, { n: 4 });
      } else {
        this.E = Math.min(100, this.E + 0.6);
        this.addScore(3);
        this.fx('float', b.x + (left ? 40 : -40), b.y - 26, { text: name, tone: left ? 'good' : 'info', size: 18 });
        this.sfx('jump', left ? 0.9 : 1.15);
      }
      return;
    }
    if (left ? b.x > 20 : b.x < 940) return;
    b.dead = true;
    this.rally = 0;
    const cost = this.balls.length > 1 ? 8 : 20;
    this.E -= cost;
    this.fx('float', left ? 150 : 810, b.y, { text: `Trượt! E −${cost}`, tone: 'bad', size: 28 });
    this.fx('shake', 0, 0, { n: 10 });
    this.sfx('error');
    if (this.E <= 0) this.over();
  }

  private clear(): void {
    const pts = 100 + this.wave * 50;
    this.addScore(pts);
    this.sfx('win');
    this.fx('float', 480, 260, { text: `Sạch đợt ${this.wave}! +${pts}`, tone: 'gold', size: 40 });
    this.wave += 1;
    this.base = Math.min(560, this.base + 16);
    this.E = Math.min(100, this.E + 14);
    this.balls = [];
    if (this.wave % 2 === 0) { this.newWave(); this.serve(); return; }
    const opts = [
      { icon: '🏓', title: 'Bản tụ rộng', desc: 'Vợt dài thêm 16%', run: () => { this.half = Math.min(90, this.half * 1.16); } },
      { icon: '🧊', title: 'Dây siêu dẫn', desc: 'R nhỏ đi, năng lượng hao chậm hơn 22%', run: () => { this.leak *= 0.78; } },
      { icon: '⚡', title: 'Bơm mạnh', desc: 'Đập đúng nhịp được nhiều năng lượng hơn', run: () => { this.pump *= 1.3; } },
    ];
    this.ask(`Đợt ${this.wave}`, 'Lắp thêm vào mạch', opts.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => { opts[i].run(); this.newWave(); this.serve(); });
  }

  debug(): Record<string, unknown> {
    return { E: Math.round(this.E), wave: this.wave, mobs: this.mobs.length, balls: this.balls.length, rally: this.rally };
  }
}
