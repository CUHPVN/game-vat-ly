import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const TOP = 84;
export const BOT = 470;
export const PX = 250;
export interface Dot { x: number; y: number; k: number; dead: number }
export interface Gate { x: number; y0: number; y1: number; op: '+' | '×' | '−' | '÷'; n: number; used: boolean; name: string }
export interface Ion { x: number; y: number; r: number; vy: number; ph: number }
export interface Foe { x: number; y: number; n: number; alive: number }
/** Đoạn dây nhỏ: tiết diện hẹp nên cả đoàn phải dàn dài ra và chạy nhanh hơn. */
export interface Neck { x0: number; x1: number; lo: number; hi: number }

/** Đoàn electron chạy trong dây: gom càng đông, dòng càng mạnh, đèn cuối đường càng sáng. */
export class DoanElectronSim extends Sim {
  x = 0;
  y = 277;
  dots: Dot[] = [];
  gates: Gate[] = [];
  ions: Ion[] = [];
  foes: Foe[] = [];
  necks: Neck[] = [];
  level = 1;
  goal = 0;
  lampX = 0;
  /** Số electron đã qua đèn ở cuối màn, và độ sáng. */
  through = 0;
  lit = 0;
  ending = 0;
  start0 = 10;
  bonus = 0;
  luck = 0;
  I = 0;

  protected init(): void {
    this.level = 1;
    this.start0 = 10;
    this.bonus = this.luck = 0;
    this.load();
  }

  get n(): number { return this.dots.length; }
  /** Đoạn dây hẹp nhất tại hoành độ x. */
  neck(x: number): Neck | undefined { return this.necks.find((q) => x > q.x0 && x < q.x1); }
  get speed(): number { return (205 + Math.min(80, this.level * 7)) * (this.neck(this.x) ? 1.55 : 1); }

  private load(): void {
    this.x = 0;
    this.y = 277;
    this.dots = [];
    this.gates = [];
    this.ions = [];
    this.foes = [];
    this.necks = [];
    this.through = this.lit = this.ending = 0;
    this.add(this.start0 + this.bonus, PX, 277);
    const parts = 5 + Math.min(4, Math.floor(this.level / 2));
    let x = 620;
    let best = this.start0 + this.bonus;
    for (let i = 0; i < parts; i++) {
      best = this.pair(x, best);
      x += 330;
      // Màn đầu: hai cặp cổng trước tiên không có gì cản, để làm quen
      const u = this.level === 1 && i < 2 ? 2 : this.rng.next();
      if (u > 1) { x += 120; continue; }
      if (u < 0.34 && this.level > 1) {
        const n = Math.max(3, Math.round(best * Math.min(0.36, this.rng.range(0.12, 0.2) + this.level * 0.02)));
        this.foes.push({ x, y: this.rng.range(170, 384), n, alive: n });
        best -= n * 0.6;
      } else if (u < 0.68) {
        const m = 1 + Math.min(2, Math.floor(this.level / 3));
        for (let k = 0; k <= m; k++) this.ions.push({ x: x + k * 90 - 40, y: this.rng.range(150, 404), r: Math.min(36, 20 + this.level * 2.5) + this.rng.range(0, 6), vy: this.level > 2 ? this.rng.range(-90, 90) : 0, ph: this.rng.range(0, 6) });
      } else {
        const m = this.rng.range(200, 354);
        const h = Math.max(64, 104 - this.level * 3);
        this.necks.push({ x0: x - 70, x1: x + 210, lo: m - h / 2, hi: m + h / 2 });
        x += 60;
      }
      x += 300;
    }
    this.lampX = x + 160;
    this.goal = Math.max(8, Math.round((best * Math.min(0.68, 0.3 + this.level * 0.035)) / 5) * 5);
    this.hud('level', this.level);
    this.hud('goal', this.goal);
    this.hud('n', this.n);
  }

  /** Hai cổng cạnh nhau, luôn có một cổng rõ ràng tốt hơn nhưng không phải lúc nào cũng dễ thấy. */
  private pair(x: number, best: number): number {
    const mul = (): Omit<Gate, 'x' | 'y0' | 'y1' | 'used'> => { const n = this.rng.next() < 0.75 ? 2 : 3; return { op: '×', n, name: 'dây to' }; };
    const plus = (): Omit<Gate, 'x' | 'y0' | 'y1' | 'used'> => ({ op: '+', n: Math.max(4, Math.round((best * this.rng.range(0.4, 1.5)) / 2) * 2 + this.luck), name: 'thêm pin' });
    const minus = (): Omit<Gate, 'x' | 'y0' | 'y1' | 'used'> => (this.rng.next() < 0.6 ? { op: '−', n: Math.max(2, Math.round(best * this.rng.range(0.25, 0.6))), name: 'điện trở' } : { op: '÷', n: 2, name: 'rẽ nhánh' });
    const a = best < 75 && this.rng.next() < 0.5 ? mul() : plus();
    const b = this.rng.next() < 0.45 ? plus() : minus();
    const flip = this.rng.next() < 0.5;
    const [p, q] = flip ? [a, b] : [b, a];
    this.gates.push({ x, y0: TOP + 6, y1: 271, used: false, ...p }, { x, y0: 283, y1: BOT - 6, used: false, ...q });
    return Math.min(130, Math.max(this.apply(best, a), this.apply(best, b)));
  }

  apply(n: number, g: { op: Gate['op']; n: number }): number {
    return g.op === '+' ? n + g.n : g.op === '×' ? n * g.n : g.op === '−' ? Math.max(0, n - g.n) : Math.ceil(n / g.n);
  }

  private add(n: number, x: number, y: number): void {
    for (let i = 0; i < n && this.dots.length < 160; i++) this.dots.push({ x: x + this.rng.range(-26, 26), y: y + this.rng.range(-26, 26), k: this.dots.length, dead: 0 });
  }
  private drop(n: number): void {
    for (let i = 0; i < n && this.dots.length; i++) { const d = this.dots.pop() as Dot; if (i % 3 === 0) this.fx('burst', d.x, d.y, { tone: 'bad', n: 2 }); }
  }

  protected step(dt: number, input: Input): void {
    if (this.ending > 0) { this.finish(dt); return; }
    const want = input.usingPointer ? input.y : this.y + input.moveY * 330 * dt * 6;
    const nk = this.neck(this.x + 30);
    const lo = nk ? nk.lo + 14 : TOP + 20;
    const hi = nk ? nk.hi - 14 : BOT - 20;
    this.y += clamp(clamp(want, lo, hi) - this.y, -520 * dt, 520 * dt);
    this.x += this.speed * dt;
    this.crowd(dt);
    for (const g of this.gates) if (!g.used && this.x > g.x && this.y > g.y0 - 6 && this.y < g.y1 + 6) {
      for (const o of this.gates) if (o.x === g.x) o.used = true;
      const now = Math.min(160, this.apply(this.n, g));
      const d = now - this.n;
      if (d > 0) { this.add(d, PX, this.y); this.addScore(d); } else this.drop(-d);
      this.fx('float', PX, this.y - 60, { text: `${g.op}${g.n}`, tone: d > 0 ? 'good' : 'bad', size: 34 });
      this.sfx(d > 0 ? 'power' : 'hit', d > 0 ? 1.1 : 0.9);
    }
    for (const q of this.ions) {
      q.y += q.vy * dt;
      if (q.y < 140 || q.y > 414) q.vy *= -1;
      q.ph += dt * 3;
      const ix = q.x - this.x + PX;
      if (ix < -60 || ix > 700) continue;
      for (const d of this.dots) if (!d.dead && Math.hypot(d.x - ix, d.y - q.y) < q.r + 5) { d.dead = 1; this.fx('burst', d.x, d.y, { tone: 'info', n: 3 }); if (this.tick % 2 === 0) this.sfx('tick', 0.8); }
    }
    for (const f of this.foes) {
      if (f.alive <= 0) continue;
      const fx = f.x - this.x + PX;
      const r = 14 + Math.sqrt(f.alive) * 7;
      if (fx > 700) continue;
      for (const d of this.dots) if (!d.dead && f.alive > 0 && Math.hypot(d.x - fx, d.y - f.y) < r) { d.dead = 1; f.alive -= 1; this.fx('burst', d.x, d.y, { tone: 'gold', n: 3 }); if (f.alive === 0) { this.addScore(f.n * 3); this.fx('float', fx, f.y, { text: `Lấp hết lỗ trống +${f.n * 3}`, tone: 'gold', size: 24 }); this.sfx('good'); } }
    }
    this.dots = this.dots.filter((d) => !d.dead);
    this.hud('n', this.n);
    // Cường độ dòng điện: số hạt đi qua một tiết diện mỗi giây
    const nkNow = this.neck(this.x);
    this.I += ((this.n * (nkNow ? 1.55 : 1)) / 10 - this.I) * Math.min(1, dt * 5);
    if (this.n <= 0) { this.fail('Dòng điện tắt hẳn'); return; }
    if (this.x > this.lampX - 60) { this.ending = 0.01; this.sfx('whoosh'); }
  }

  /** Mỗi hạt có chỗ riêng trong đoàn, xếp xoắn ốc; vào đoạn dây hẹp thì dàn dài ra. */
  private crowd(dt: number): void {
    const n = this.dots.length;
    this.dots.forEach((d, i) => {
      const r = 10.5 * Math.sqrt(i + 0.3);
      const a = i * 2.39996;
      let tx = PX + Math.cos(a) * r;
      let ty = this.y + Math.sin(a) * r;
      const q = this.neck(this.x + d.x - PX);
      if (q) { const half = (q.hi - q.lo) / 2 - 9; const mid = clamp(this.y, q.lo + half * 0.2, q.hi - half * 0.2); ty = clamp(ty, q.lo + 8, q.hi - 8); tx = PX + Math.cos(a) * r * 1.5 - Math.max(0, Math.abs(Math.sin(a) * r) - half) * 0.7; ty = ty * 0.7 + mid * 0.3; }
      const k = Math.min(1, dt * (9 - Math.min(5, (i / Math.max(20, n)) * 5)));
      d.x += (tx - d.x) * k;
      d.y += (clamp(ty, TOP + 9, BOT - 9) - d.y) * k;
    });
  }

  private finish(dt: number): void {
    this.ending += dt;
    // Từng hạt lao vào đèn, đèn sáng dần
    const lx = this.lampX - this.x + PX;
    for (const d of this.dots) {
      d.x += (330 + (d.k % 7) * 30) * dt;
      d.y += (277 - d.y) * Math.min(1, dt * 5);
      if (d.x > lx && !d.dead) { d.dead = 1; this.through += 1; if (this.through % 3 === 0) this.sfx('coin', 0.8 + Math.min(1.2, (this.through / this.goal) * 0.8)); }
    }
    this.x += 60 * dt;
    this.dots = this.dots.filter((d) => !d.dead);
    this.lit += (Math.min(1.6, this.through / this.goal) - this.lit) * Math.min(1, dt * 8);
    if (this.dots.length || this.ending < 1.6) return;
    if (this.through < this.goal) { this.fail(`Đèn chỉ sáng lờ mờ: ${this.through} trên ${this.goal}`); return; }
    const pts = this.level * 40 + (this.through - this.goal) * 4;
    this.addScore(pts);
    this.fx('float', 480, 150, { text: `Đèn sáng! +${pts}`, tone: 'gold', size: 38 });
    this.sfx('win');
    this.level += 1;
    this.ask(`Sáng đèn số ${this.level - 1}`, `${this.through} electron tới nơi, cần ${this.goal}`, [
      { icon: '🔋', title: 'Pin khoẻ', desc: 'Màn nào cũng xuất phát thêm 4 hạt' },
      { icon: '🧵', title: 'Dây tốt', desc: 'Mọi cổng cộng được thêm 5 hạt' },
      { icon: '✨', title: 'Thưởng ngay', desc: `Nhận ${60 + this.level * 15} điểm` },
    ], (i) => {
      if (i === 0) this.bonus += 4;
      else if (i === 1) this.luck += 5;
      else this.addScore(60 + (this.level) * 15);
      this.load();
    });
  }

  private fail(why: string): void {
    this.end(why, [`Thắp được ${this.level - 1} đèn`, 'Mẹo: đang đông thì chọn nhân, đang ít thì chọn cộng. Trong đoạn dây hẹp đoàn chạy nhanh hơn'], this.level > 5);
  }

  debug(): Record<string, unknown> {
    return { level: this.level, n: this.n, goal: this.goal, x: Math.round(this.x), y: Math.round(this.y), through: this.through };
  }
}
