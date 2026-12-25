import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const FX0 = 40;
export const FX1 = 920;
export const FY0 = 74;
export const FY1 = 512;
export const BR = 11;
export const HOLE = 20;
/** Cọc tích điện: q dương đẩy bóng dương, q âm hút bóng dương. */
export interface Post { x: number; y: number; q: number }
export interface Wall { x: number; y: number; w: number; h: number }
export interface Shot { x: number; y: number; vx: number; vy: number; sign: number }
const K = 5.2e6;
/** Một cú đánh mẫu: góc, lực, dấu lúc đặt bóng, và giây thứ mấy thì đổi dấu (âm là không đổi). */
export interface Stroke { a: number; v: number; sign: number; flip: number }
/** Lỗ gôn thiết kế tay. Hình chữ nhật ghi [x, y, rộng, cao]. */
export interface Hole {
  ball: [number, number]; cup: [number, number];
  posts?: [number, number, number][]; walls?: [number, number, number, number][]; coins: [number, number][];
  sand?: [number, number, number, number][]; water?: [number, number, number, number][];
  /** Cửa màu: chỉ bóng đúng dấu mới lọt qua. */
  gates?: [number, number, number, number, number][];
  /** Tấm chạm: [x, y, bán kính, dấu]. Dấu 0 là nối đất, bóng mất hết điện. */
  pads?: [number, number, number, number][];
  par: number; sol: Stroke[]; max?: number; no?: number;
}
const inside = (x: number, y: number, r: readonly number[]): boolean => x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3];

/** Đánh gôn bằng bóng tích điện, lực giữa bóng và cọc theo định luật Coulomb F = k|q₁q₂|/r². */
export class GonSim extends Sim {
  hole = 0;
  par = 3;
  used = 0;
  bank = 8;
  ball: Shot = { x: 0, y: 0, vx: 0, vy: 0, sign: 1 };
  cup = { x: 0, y: 0 };
  posts: Post[] = [];
  walls: Wall[] = [];
  coins: { x: number; y: number; got: boolean }[] = [];
  moving = false;
  flipped = false;
  aim: { x: number; y: number } | null = null;
  sink = 0;
  holeIn = false;
  /** Lỗ thiết kế tay đang chơi (chế độ dài). null là sân ngẫu nhiên như thường. */
  course: Hole | null = null;
  gates: { x: number; y: number; w: number; h: number; s: number }[] = [];
  got = 0;
  /** Số lần thua lỗ này, đủ ba lần thì vẽ gợi ý cú đầu. */
  tries = 0;
  private from: Shot = { x: 0, y: 0, vx: 0, vy: 0, sign: 1 };
  private still = 0;
  private flyT = 0;

  protected init(): void {
    this.hole = 0;
    this.bank = 12;
    this.sink = this.got = 0;
    this.holeIn = false;
    this.aim = null;
    if (this.course) this.lay(this.course); else { this.gates = []; this.nextHole(); }
  }

  /** Bày lỗ thiết kế tay ra sân. */
  private lay(h: Hole): void {
    this.hole = h.no ?? 1;
    this.used = this.got = 0;
    this.moving = this.flipped = false;
    this.ball = { x: h.ball[0], y: h.ball[1], vx: 0, vy: 0, sign: 1 };
    this.from = { ...this.ball };
    this.cup = { x: h.cup[0], y: h.cup[1] };
    this.posts = (h.posts ?? []).map(([x, y, q]) => ({ x, y, q }));
    this.walls = (h.walls ?? []).map(([x, y, w, hh]) => ({ x, y, w, h: hh }));
    this.gates = (h.gates ?? []).map(([x, y, w, hh, s]) => ({ x, y, w, h: hh, s }));
    this.coins = h.coins.map(([x, y]) => ({ x, y, got: false }));
    this.par = h.par;
    this.bank = h.max ?? h.par + 5;
    this.report();
  }

  private nextHole(): void {
    this.hole += 1;
    this.used = 0;
    this.moving = this.flipped = false;
    this.sink = 0;
    const lvl = Math.min(1, (this.hole - 1) / 12);
    for (let q = 0; q < 30; q++) {
      this.build(lvl);
      const n = this.solutions();
      // Phải có đường vào lỗ, nhưng không phải bắn bừa cũng trúng
      if (n >= 1 && n <= (this.hole < 3 ? 40 : 9)) break;
      if (q > 22 && n >= 1) break;
    }
    this.par = 2 + Math.round(lvl * 1.4);
    this.report();
  }

  private build(lvl: number): void {
    const r = this.rng;
    const left = r.next() < 0.5;
    this.ball = { x: left ? 120 : 840, y: r.range(150, 440), vx: 0, vy: 0, sign: 1 };
    this.cup = { x: left ? r.range(700, 850) : r.range(110, 260), y: r.range(130, 460) };
    this.posts = [];
    this.walls = [];
    this.coins = [];
    const free = (x: number, y: number, d: number): boolean => Math.hypot(x - this.ball.x, y - this.ball.y) > d && Math.hypot(x - this.cup.x, y - this.cup.y) > d && this.posts.every((p) => Math.hypot(p.x - x, p.y - y) > 110);
    const n = this.hole === 1 ? 1 : 1 + Math.round(1 + lvl * 3);
    for (let i = 0, q = 0; i < n && q < 60; q++) {
      const x = r.range(260, 700);
      const y = r.range(120, 470);
      if (!free(x, y, 120)) continue;
      const sign = this.hole === 1 ? -1 : r.next() < 0.5 ? 1 : -1;
      this.posts.push({ x, y, q: sign * r.range(0.8, 1.3 + lvl * 0.5) });
      i += 1;
    }
    const w = this.hole < 3 ? 0 : 1 + Math.round(lvl * 1.5);
    for (let i = 0, q = 0; i < w && q < 60; q++) {
      const tall = r.next() < 0.65;
      const b: Wall = { x: r.range(300, 640), y: r.range(100, 380), w: tall ? 26 : r.range(90, 150), h: tall ? r.range(100, 190) : 26 };
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      if (b.y + b.h > FY1 - 20 || this.posts.some((p) => Math.abs(p.x - cx) < b.w / 2 + 40 && Math.abs(p.y - cy) < b.h / 2 + 40)) continue;
      if (Math.hypot(cx - this.cup.x, cy - this.cup.y) < 130) continue;
      this.walls.push(b);
      i += 1;
    }
    for (let i = 0, q = 0; i < 3 && q < 40; q++) {
      const x = r.range(220, 740);
      const y = r.range(110, 480);
      if (!free(x, y, 60) || this.posts.some((p) => Math.hypot(p.x - x, p.y - y) < 60)) continue;
      if (this.walls.some((b) => x > b.x - 20 && x < b.x + b.w + 20 && y > b.y - 20 && y < b.y + b.h + 20)) continue;
      this.coins.push({ x, y, got: false });
      i += 1;
    }
  }

  /** Mấy lỗ đầu miệng rộng cho dễ quen tay. */
  get cupR(): number { if (this.course) return 24; return Math.max(HOLE, 34 - this.hole * 2.4); }

  /** Một nhịp vật lí của bóng. Trả về tên va chạm nếu có. */
  move(s: Shot, dt: number): 'cup' | 'wall' | 'post' | 'water' | '' {
    let ax = 0;
    let ay = 0;
    let hit: '' | 'wall' | 'post' = '';
    for (const p of this.posts) {
      const dx = s.x - p.x;
      const dy = s.y - p.y;
      const d2 = Math.max(900, dx * dx + dy * dy);
      const d = Math.sqrt(d2);
      const f = (K * p.q * s.sign) / d2;
      ax += (dx / d) * f;
      ay += (dy / d) * f;
      const real = Math.hypot(dx, dy);
      if (real < 22 + BR) {
        const nx = dx / (real || 1);
        const ny = dy / (real || 1);
        const vn = s.vx * nx + s.vy * ny;
        if (vn < 0) {
          s.vx -= 1.6 * vn * nx;
          s.vy -= 1.6 * vn * ny;
          hit = 'post';
          // Chạm cọc thì bóng nhiễm điện cùng dấu với cọc và bị đẩy bật ra
          s.sign = Math.sign(p.q);
        }
        s.x = p.x + nx * (22 + BR);
        s.y = p.y + ny * (22 + BR);
      }
    }
    const v = Math.hypot(s.vx, s.vy);
    // Ma sát cỏ đủ giữ bóng đứng yên khi lực điện yếu
    let fr = 150;
    const lay = this.course;
    if (lay) {
      if (lay.water?.some((r) => inside(s.x, s.y, r))) return 'water';
      if (lay.sand?.some((r) => inside(s.x, s.y, r))) fr = 620;
      for (const p of lay.pads ?? []) if (Math.hypot(s.x - p[0], s.y - p[1]) < p[2]) s.sign = p[3];
    }
    const pull = Math.hypot(ax, ay);
    if (v < 9 && pull < fr) {
      s.vx = s.vy = 0;
    } else {
      s.vx += ax * dt;
      s.vy += ay * dt;
      const v2 = Math.hypot(s.vx, s.vy) || 1;
      const k = Math.max(0, v2 - fr * dt - v2 * 0.35 * dt) / v2;
      s.vx *= k;
      s.vy *= k;
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s.x < FX0 + BR || s.x > FX1 - BR) { s.vx *= -0.75; s.x = clamp(s.x, FX0 + BR, FX1 - BR); hit = 'wall'; }
    if (s.y < FY0 + BR || s.y > FY1 - BR) { s.vy *= -0.75; s.y = clamp(s.y, FY0 + BR, FY1 - BR); hit = 'wall'; }
    for (const b of this.gates.length ? [...this.walls, ...this.gates.filter((g) => g.s !== s.sign)] : this.walls) {
      const nx = clamp(s.x, b.x, b.x + b.w);
      const ny = clamp(s.y, b.y, b.y + b.h);
      const dx = s.x - nx;
      const dy = s.y - ny;
      const d = Math.hypot(dx, dy);
      if (d >= BR || d === 0) continue;
      const ux = dx / d;
      const uy = dy / d;
      const vn = s.vx * ux + s.vy * uy;
      if (vn < 0) { s.vx -= 1.75 * vn * ux; s.vy -= 1.75 * vn * uy; }
      s.x = nx + ux * BR;
      s.y = ny + uy * BR;
      hit = 'wall';
    }
    if (Math.hypot(s.x - this.cup.x, s.y - this.cup.y) < this.cupR && Math.hypot(s.vx, s.vy) < 520) return 'cup';
    return hit;
  }

  /** Đếm số cú đánh thẳng một gậy vào lỗ trong lưới 40 hướng × 5 lực. */
  private solutions(): number {
    let n = 0;
    for (let a = 0; a < 40; a++) for (let p = 1; p <= 5; p++) if (this.tryShot((a / 40) * Math.PI * 2, p * 130, 1)) n += 1;
    return n;
  }
  /** Chạy thử trọn một cú, đúng từng nhịp như lúc chơi thật. */
  trace(from: { x: number; y: number }, k: Stroke, path?: number[]): { x: number; y: number; sign: number; end: 'cup' | 'rest' | 'water'; coins: number[] } {
    const s: Shot = { x: from.x, y: from.y, vx: Math.cos(k.a) * k.v, vy: Math.sin(k.a) * k.v, sign: k.sign };
    const coins: number[] = [];
    const at = k.flip < 0 ? -1 : Math.round(k.flip * 60);
    let still = 0;
    for (let i = 0; i < 420; i++) {
      if (i === at) s.sign *= -1;
      for (let j = 0; j < 2; j++) {
        const h = this.move(s, 1 / 120);
        if (h === 'cup') return { x: s.x, y: s.y, sign: s.sign, end: 'cup', coins };
        if (h === 'water') return { x: from.x, y: from.y, sign: k.sign, end: 'water', coins };
      }
      if (path && i % 3 === 0) path.push(s.x, s.y);
      this.coins.forEach((q, n) => { if (!coins.includes(n) && Math.hypot(q.x - s.x, q.y - s.y) < 26) coins.push(n); });
      still = Math.hypot(s.vx, s.vy) < 14 ? still + 1 / 60 : 0;
      if (still > 0.35) break;
    }
    return { x: s.x, y: s.y, sign: s.sign, end: 'rest', coins };
  }
  tryShot(a: number, v: number, sign: number): boolean {
    const s: Shot = { x: this.ball.x, y: this.ball.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, sign };
    for (let i = 0; i < 150; i++) {
      if (this.move(s, 1 / 40) === 'cup') return true;
      if (s.vx === 0 && s.vy === 0) return false;
    }
    return false;
  }

  /** Vận tốc đánh ứng với cú kéo về vị trí (x, y). */
  power(x: number, y: number): { vx: number; vy: number; v: number } {
    const dx = this.ball.x - x;
    const dy = this.ball.y - y;
    const d = Math.hypot(dx, dy) || 1;
    const v = Math.min(690, Math.max(0, d - 14) * 3.6);
    return { vx: (dx / d) * v, vy: (dy / d) * v, v };
  }

  private report(): void {
    this.hud('hole', this.hole);
    this.hud('bank', this.bank);
    this.hud('par', `${this.used}/${this.par}`);
    this.hud('got', `${this.got}/${this.coins.length}`);
  }

  private holed(): void {
    this.sink = 0.9;
    this.moving = false;
    const diff = this.par - this.used;
    const name = this.used === 1 ? 'Một gậy vào lỗ!' : diff > 0 ? 'Dưới chuẩn!' : diff === 0 ? 'Đúng chuẩn' : 'Vào rồi!';
    const pts = Math.max(20, 100 + diff * 60) + (this.used === 1 ? 150 : 0);
    const back = Math.max(1, 2 + diff);
    this.bank = Math.min(15, this.bank + back);
    this.addScore(pts);
    this.fx('float', this.cup.x, this.cup.y - 40, { text: `${name} +${pts}`, tone: diff >= 0 ? 'gold' : 'good', size: 34 });
    this.fx('float', this.cup.x, this.cup.y + 40, { text: `+${back} gậy`, tone: 'good', size: 24 });
    this.fx('boom', this.cup.x, this.cup.y, { tone: 'gold', n: 30 });
    this.sfx(diff > 0 ? 'perfect' : 'win');
    this.holeIn = true;
    this.report();
  }

  protected step(dt: number, input: Input): void {
    if (this.sink > 0) {
      this.sink -= dt;
      if (this.sink > 0) return;
      if (!this.course) this.nextHole();
      else this.end(this.used <= this.par ? 'Vào lỗ đúng chuẩn!' : 'Vào lỗ!', [`${this.used} gậy, chuẩn là ${this.par}`, `Nhặt ${this.got}/${this.coins.length} xu`], true);
      return;
    }
    if (!this.moving) {
      if (this.bank <= 0 && this.course) { this.tries += 1; this.end('Hết gậy', ['Lỗ này vẫn mở, thử hướng khác xem'], false); return; }
      if (this.bank <= 0) {
        this.end('Hết gậy', [`Qua ${this.hole - 1} lỗ`, 'Mẹo: bay sát cọc hút để bẻ cong đường bóng, đổi dấu để được đẩy ra'], this.hole > 9);
        return;
      }
      if (input.ptrPressed) this.aim = { x: input.x, y: input.y };
      if (input.altPressed && !this.aim) this.flip();
      if (!this.aim) return;
      this.aim = { x: input.x, y: input.y };
      if (input.ptrDown && !input.ptrReleased) return;
      const p = this.power(this.aim.x, this.aim.y);
      this.aim = null;
      if (p.v < 40) return;
      this.from = { ...this.ball };
      this.ball.vx = p.vx;
      this.ball.vy = p.vy;
      this.moving = true;
      this.flipped = false;
      this.still = this.flyT = 0;
      this.used += 1;
      this.bank -= 1;
      this.sfx('hit', 1.3);
      this.sfx('whoosh');
      this.report();
      return;
    }
    if ((input.btnPressed || input.altPressed) && !this.flipped) {
      this.flipped = true;
      this.flip();
    }
    this.flyT += dt;
    for (let i = 0; i < 2 && this.moving; i++) {
      const h = this.move(this.ball, dt / 2);
      if (h === 'cup') {
        this.holed();
        return;
      }
      if (h === 'water') {
        this.fx('burst', this.ball.x, this.ball.y, { tone: 'info', n: 22 });
        this.fx('float', this.ball.x, this.ball.y - 26, { text: 'Tõm! Đánh lại từ chỗ cũ', tone: 'bad', size: 24 });
        this.sfx('land', 0.6);
        this.ball = { ...this.from, vx: 0, vy: 0 };
        this.moving = false;
        return;
      }
      if (h === 'post') { this.fx('float', this.ball.x, this.ball.y - 26, { text: 'Nhiễm điện, bật ra!', tone: 'info', size: 20 }); this.sfx('zap', 1.2); this.fx('burst', this.ball.x, this.ball.y, { tone: 'info', n: 8 }); }
      else if (h === 'wall') this.sfx('land', 1.4);
    }
    for (const q of this.coins) if (!q.got && Math.hypot(q.x - this.ball.x, q.y - this.ball.y) < 26) {
      q.got = true;
      this.got += 1;
      this.hud('got', `${this.got}/${this.coins.length}`);
      this.addScore(25);
      this.fx('float', q.x, q.y - 16, { text: '+25', tone: 'gold', size: 22 });
      this.sfx('coin');
    }
    const v = Math.hypot(this.ball.vx, this.ball.vy);
    this.still = v < 14 ? this.still + dt : 0;
    if (this.still > 0.35 || this.flyT > 7) {
      this.moving = false;
      this.ball.vx = this.ball.vy = 0;
    }
  }

  private flip(): void {
    if (!this.ball.sign) { this.fx('float', this.ball.x, this.ball.y - 26, { text: 'Bóng đang không có điện', tone: 'info', size: 20 }); this.sfx('error'); return; }
    this.ball.sign *= -1;
    this.fx('ring', this.ball.x, this.ball.y, { tone: this.ball.sign > 0 ? 'bad' : 'info', n: 50 });
    this.sfx('zap', this.ball.sign > 0 ? 1.5 : 1);
  }

  debug(): Record<string, unknown> {
    return { hole: this.hole, bank: this.bank, used: this.used, moving: this.moving, x: Math.round(this.ball.x), y: Math.round(this.ball.y), posts: this.posts.length };
  }
}
