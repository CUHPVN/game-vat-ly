import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

/** Màu là ba bit: đỏ 4, lục 2, lam 1. Vật phản xạ những màu nào thì bật bit đó. */
export const NAMES = ['mực đen', 'lam', 'lục', 'xanh lơ', 'đỏ', 'tím hồng', 'vàng', 'trắng'];
export interface Fruit { x: number; y: number; vx: number; vy: number; col: number; r: number; rot: number; known: boolean; cut: boolean }
export const G = 560;

/** Chém Màu: vật chỉ trả lại phần ánh sáng nó phản xạ được, nên đổi đèn là đổi màu. */
export class ChemMauSim extends Sim {
  fruits: Fruit[] = [];
  halves: { x: number; y: number; vx: number; vy: number; col: number; a: number; life: number }[] = [];
  /** Màu đèn sân khấu, cũng là ba bit. */
  lamp = 7;
  nextLamp = 4;
  lampLeft = 6;
  torch = 0;
  charges = 2;
  want = 4;
  wantLeft = 14;
  hearts = 3;
  miss = 0;
  missMax = 7;
  cut = 0;
  level = 1;
  px = 480;
  py = 300;
  trail: number[] = [];
  private nextAt = 16;
  private wave = 0;
  private chain = 0;
  private chainAt = -9;

  protected init(): void {
    this.fruits = [];
    this.halves = [];
    this.lamp = 7;
    this.nextLamp = 4;
    this.lampLeft = 7;
    this.torch = 0;
    this.charges = 2;
    this.want = 4;
    this.wantLeft = 16;
    this.hearts = 3;
    this.miss = this.cut = this.chain = 0;
    this.missMax = 7;
    this.level = 1;
    this.nextAt = 16;
    this.trail = [];
    this.wave = 0.3;
    this.chainAt = -9;
    this.hud('hearts', '♥♥♥');
    this.missHud();
    this.hud('torch', 2);
  }

  /** Đèn đang chiếu thật sự: bấm đèn trắng thì trong chốc lát thấy màu thật. */
  get light(): number { return this.torch > 0 ? 7 : this.lamp; }
  /** Màu mắt nhìn thấy = màu đèn ∩ màu vật phản xạ. */
  seen(col: number): number { return col & this.light; }

  private missHud(): void { this.hud('miss', `${this.miss}/${this.missMax}`); }

  protected step(dt: number, input: Input): void {
    this.lights(dt);
    if (input.altPressed) {
      if (this.charges > 0 && this.torch <= 0) { this.charges -= 1; this.torch = 1.7; this.hud('torch', this.charges); this.sfx('power', 1.4); this.fx('flash', 0, 0, { tone: 'info' }); } else this.sfx('error');
    }
    this.wave -= dt;
    if (this.wave <= 0) { this.toss(); this.wave = Math.max(1.05, 2.5 - this.level * 0.16) * this.rng.range(0.85, 1.15); }
    for (const f of this.fruits) {
      f.vy += G * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += dt * 2;
      if (this.seen(f.col)) f.known = true;
    }
    for (const h of this.halves) { h.vy += G * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.a += dt * 4; h.life -= dt; }
    this.halves = this.halves.filter((h) => h.life > 0);
    this.blade(input, dt);
    if (this.phase !== 'playing' || this.choice) return;
    for (const f of this.fruits) if (!f.cut && f.vy > 0 && f.y > 590) { f.cut = true; if (f.col) this.dropped(f); if (this.phase !== 'playing') return; }
    this.fruits = this.fruits.filter((f) => !f.cut);
  }

  private lights(dt: number): void {
    this.torch = Math.max(0, this.torch - dt);
    this.lampLeft -= dt;
    if (this.lampLeft <= 0) {
      this.lamp = this.nextLamp;
      const pool = this.level < 2 ? [7, 4, 2, 7] : this.level < 4 ? [7, 4, 2, 1, 6] : [4, 2, 1, 6, 5, 3];
      do this.nextLamp = pool[this.rng.int(0, pool.length)]; while (this.nextLamp === this.lamp);
      this.lampLeft = this.lamp === 7 ? 4.5 : Math.min(7, 4 + this.level * 0.4);
      this.sfx('click', 0.6);
      this.fx('float', 480, 92, { text: `Đèn ${NAMES[this.lamp]}`, tone: 'info', size: 26 });
    }
    this.wantLeft -= dt;
    if (this.wantLeft <= 0) {
      const old = this.want;
      const pool = this.level < 2 ? [4, 2, 6] : [4, 2, 1, 6, 5, 3, 7];
      do this.want = pool[this.rng.int(0, pool.length)]; while (this.want === old);
      this.wantLeft = 13;
      this.sfx('pickup', 1.3);
    }
  }

  private toss(): void {
    const n = Math.min(4, this.rng.int(1, 3 + Math.floor(this.level / 2)));
    const pool = this.level < 2 ? [4, 2, 6, 2, 4] : [4, 2, 1, 6, 5, 3, 7];
    for (let i = 0; i < n; i++) this.add(this.rng.next() < 0.35 ? this.want : pool[this.rng.int(0, pool.length)]);
    if (this.cut > 5 && this.rng.next() < Math.min(0.62, 0.2 + this.level * 0.06)) this.add(0);
    this.sfx('whoosh', 0.9 + this.rng.next() * 0.3);
  }

  private add(col: number): void {
    const x = this.rng.range(130, 830);
    this.fruits.push({ x, y: 575, vx: (480 - x) * this.rng.range(0.05, 0.42) + this.rng.range(-40, 40), vy: -this.rng.range(610, 735), col, r: 31, rot: this.rng.range(0, 6), known: false, cut: false });
  }

  private blade(input: Input, dt: number): void {
    const ox = this.px; const oy = this.py;
    this.px = input.x; this.py = input.y;
    if (!input.btnDown || input.btnPressed || !input.usingPointer) { this.trail = []; return; }
    const d = Math.hypot(this.px - ox, this.py - oy);
    this.trail.push(this.px, this.py);
    if (this.trail.length > 18) this.trail.splice(0, 2);
    if (d / dt < 240) return;
    for (const f of this.fruits) {
      if (f.cut || f.y > 560) continue;
      const k = Math.max(0, Math.min(1, ((f.x - ox) * (this.px - ox) + (f.y - oy) * (this.py - oy)) / (d * d)));
      if (Math.hypot(f.x - ox - (this.px - ox) * k, f.y - oy - (this.py - oy) * k) < f.r + 5) this.slice(f, Math.atan2(this.py - oy, this.px - ox));
      if (this.phase !== 'playing' || this.choice) return;
    }
  }

  private slice(f: Fruit, a: number): void {
    f.cut = true;
    const dark = this.seen(f.col) === 0;
    if (!f.col) {
      this.fx('boom', f.x, f.y, { tone: 'bad', n: 30, size: 130 });
      this.fx('float', f.x, f.y - 30, { text: 'Quả mực!', tone: 'bad', size: 28 });
      this.sfx('boom');
      this.chain = 0;
      this.hurt();
      return;
    }
    for (const k of [-1, 1]) this.halves.push({ x: f.x, y: f.y, vx: f.vx + Math.sin(a) * -90 * k, vy: f.vy * 0.4 + Math.cos(a) * 90 * k, col: f.col, a: a + (k > 0 ? Math.PI : 0), life: 1.4 });
    this.cut += 1;
    this.chain = this.t - this.chainAt < 0.45 ? this.chain + 1 : 1;
    this.chainAt = this.t;
    const right = f.col === this.want;
    const pts = (10 + (right ? 20 : 0) + (dark ? 30 : 0)) * Math.min(5, this.chain);
    this.addScore(pts);
    this.fx('float', f.x, f.y - 24, { text: dark ? `Nhìn thấu! +${pts}` : right ? `Đúng quả ${NAMES[f.col]}! +${pts}` : `+${pts}`, tone: dark || right ? 'gold' : 'good', size: dark || right ? 24 : 19 });
    if (this.chain === 3) { this.fx('float', 480, 130, { text: 'Chém liền ba!', tone: 'gold', size: 32 }); this.hitStop(4); }
    this.sfx(dark || right ? 'perfect' : 'coin', 0.8 + Math.min(1, this.chain * 0.12));
    if (this.cut % 14 === 0 && this.charges < 4) { this.charges += 1; this.hud('torch', this.charges); }
    if (this.cut >= this.nextAt) this.levelUp();
  }

  private dropped(f: Fruit): void {
    this.miss += 1;
    this.fx('float', f.x, 500, { text: 'Rơi!', tone: 'bad', size: 18 });
    if (this.miss >= this.missMax) { this.miss = 0; this.fx('float', 480, 260, { text: `Rơi ${this.missMax} quả, mất một mạng`, tone: 'bad', size: 26 }); this.hurt(); }
    this.missHud();
  }

  private hurt(): void {
    this.hearts -= 1;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('shake', 0, 0, { n: 12 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Hạ màn', [`Chém được ${this.cut} quả`, 'Mẹo: quả nào vừa có màu dưới đèn trước thì không phải quả mực'], this.cut >= 60);
  }

  private levelUp(): void {
    this.level += 1;
    this.nextAt += 14 + this.level * 4;
    this.sfx('win');
    this.ask(`Chém được ${this.cut} quả`, 'Đèn sẽ đổi nhiều màu hơn. Lấy một món', [
      { icon: '🔦', title: 'Đèn trắng', desc: 'Thêm hai lần bật đèn trắng' },
      { icon: '🧺', title: 'Rổ hứng', desc: 'Được làm rơi thêm hai quả' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa năm mạng', disabled: this.hearts >= 5 },
    ], (i) => { if (i === 0) { this.charges += 2; this.hud('torch', this.charges); } else if (i === 1) { this.missMax += 2; this.missHud(); } else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); } });
  }

  debug(): Record<string, unknown> {
    return { cut: this.cut, level: this.level, hearts: this.hearts, miss: this.miss, lamp: this.lamp, fruits: this.fruits.length };
  }
}
