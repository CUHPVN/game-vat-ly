import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

/** nut: mới nứt, ro: đang rò, bit: đã bịt. */
export interface Leak { x: number; y: number; size: number; state: 'nut' | 'ro' | 'bit'; t: number; fix: number; hold: number }
export interface Mole { x: number; y: number; t: number; hit: boolean }
export const WALL = { l: 70, r: 890, t: 74, b: 424 };
/** Chỗ sâu nhất (chân đập) ở y = WALL.b. 10 điểm ảnh là 1 mét, nên 1 điểm ảnh ứng với 1 kPa. */
export const D = 10;

/** Giữ Đập Đêm Mưa: p = d·h, càng sâu nước ép càng mạnh nên tia nước phun càng dữ. */
export class VoDapSim extends Sim {
  x = 480; y = 300;
  /** Mực nước hồ: toạ độ y của mặt nước. */
  water = 210;
  flood = 0;
  gate = 0;
  leaks: Leak[] = [];
  moles: Mole[] = [];
  night = 1;
  left = 28;
  fixed = 0;
  streak = 0;
  work = 1;
  grip = 60;
  pump = 1.1;
  speed = 620;
  busy: Leak | null = null;
  private leakIn = 0;
  private moleIn = 0;
  private lastFix = -9;

  protected init(): void {
    this.x = 480; this.y = 300;
    this.water = 210; this.flood = this.gate = 0;
    this.leaks = []; this.moles = [];
    this.night = 1; this.left = 28;
    this.fixed = this.streak = 0;
    this.work = 1; this.grip = 60; this.pump = 1.1; this.speed = 620;
    this.busy = null;
    this.leakIn = 0.4; this.moleIn = 12; this.lastFix = -9;
    this.hud('night', 1); this.hud('left', '28 s'); this.hud('flood', '0%'); this.hud('combo', 'x1');
  }

  get mult(): number { return 1 + Math.min(4, Math.floor(this.streak / 4)); }
  /** Độ sâu tính bằng mét. */
  depth(y: number): number { return Math.max(0, y - this.water) / 10; }
  /** Áp suất nước p = d·h, tính bằng kPa. */
  press(y: number): number { return D * this.depth(y); }
  /** Nước phun ra nhanh theo căn bậc hai của độ sâu. */
  jet(l: Leak): number { return l.state === 'ro' ? l.size * Math.sqrt(this.depth(l.y)) : 0; }
  /** Thời gian bịt một lỗ: nước ép càng mạnh càng khó nhét nút. */
  need(l: Leak): number { return (0.3 + this.press(l.y) / 420) * l.size / this.work; }

  private crack(size: number, x?: number, y?: number): void {
    for (let i = 0; i < 24; i++) {
      const px = x ?? this.rng.range(WALL.l + 40, WALL.r - 40);
      const py = y ?? this.rng.range(WALL.t + 60, WALL.b - 24);
      if (x === undefined && this.leaks.some((l) => Math.hypot(l.x - px, l.y - py) < 74)) continue;
      this.leaks.push({ x: px, y: py, size, state: 'nut', t: x === undefined ? 2.4 : 0.1, fix: 0, hold: 0 });
      this.sfx('clank', 0.6);
      return;
    }
  }

  protected step(dt: number, input: Input): void {
    const lv = this.night;
    this.left -= dt;
    this.hud('left', `${Math.max(0, Math.ceil(this.left))} s`);
    // Mưa làm nước hồ dâng, mở cửa xả thì hồ hạ nhưng làng ngập thêm
    this.gate = clamp(this.gate + (input.altDown ? 4 : -4) * dt, 0, 1);
    this.water = clamp(this.water + (this.gate * 17 - (2.4 + lv * 0.45)) * dt, WALL.t + 6, 330);
    const spill = this.water <= WALL.t + 7 ? 5 : 0;
    let q = 0;
    for (const l of this.leaks) q += this.jet(l);
    this.flood = clamp(this.flood + (q * 0.78 + this.gate * 3.6 + spill - this.pump) * dt, 0, 100);
    this.hud('flood', `${Math.round(this.flood)}%`);
    if (this.flood >= 100) { this.end('Làng ngập rồi', [`Bịt ${this.fixed} lỗ, giữ được ${this.night - 1} đêm`, 'Mẹo: lỗ càng sâu phun càng mạnh, bịt lỗ sâu trước'], this.night > 3); return; }
    this.move(dt, input);
    this.age(dt);
    this.hammer(dt, input);
    this.leakIn -= dt; this.moleIn -= dt;
    if (this.leakIn <= 0) { this.leakIn = Math.max(0.5, 2.3 - lv * 0.24) * this.rng.range(0.8, 1.2); this.crack(this.rng.range(0.8, 1.15)); }
    if (this.moleIn <= 0) {
      this.moleIn = Math.max(3.2, 9 - lv * 0.8) * this.rng.range(0.8, 1.2);
      this.moles.push({ x: this.rng.range(WALL.l + 60, WALL.r - 60), y: this.rng.range(WALL.t + 150, WALL.b - 40), t: 3.4, hit: false });
      this.sfx('tick', 0.5);
    }
    if (this.left <= 0) this.dawn();
  }

  private move(dt: number, input: Input): void {
    let dx = 0; let dy = 0;
    if (input.moveX || input.moveY) { dx = input.moveX * 99; dy = input.moveY * 99; } else if (input.usingPointer) { dx = input.x - this.x; dy = input.y - this.y; }
    const d = Math.hypot(dx, dy);
    if (d < 2) return;
    const go = Math.min(d, this.speed * dt);
    this.x = clamp(this.x + (dx / d) * go, WALL.l, WALL.r);
    this.y = clamp(this.y + (dy / d) * go, WALL.t, WALL.b);
  }

  private age(dt: number): void {
    for (const l of this.leaks) {
      if (l.state === 'nut') { l.t -= dt; if (l.t <= 0) { l.state = 'ro'; if (this.depth(l.y) > 0) { this.fx('burst', l.x, l.y, { tone: 'info', n: 14 }); this.sfx('whoosh', 0.8); } } }
      // Nước dâng lên, áp suất vượt sức chịu của nút thì nút bật ra
      if (l.state === 'bit' && this.press(l.y) > l.hold) {
        l.state = 'ro'; l.fix = 0;
        this.fx('float', l.x, l.y - 26, { text: 'Bật nút!', tone: 'bad', size: 23 }); this.fx('burst', l.x, l.y, { tone: 'info', n: 22 }); this.fx('shake', 0, 0, { n: 7 });
        this.sfx('hit', 0.8);
      }
    }
    // Nút đã khô thì trám hẳn vào tường, chỉ giữ lại các nút còn có thể bật
    if (this.leaks.length > 26) { const i = this.leaks.findIndex((l) => l.state === 'bit'); if (i >= 0) this.leaks.splice(i, 1); }
    for (const m of this.moles) {
      if (m.hit) { m.t -= dt; continue; }
      m.t -= dt;
      if (m.t <= 0) { this.crack(1.7, m.x, m.y); this.fx('float', m.x, m.y - 30, { text: 'Chuột đục thủng đập!', tone: 'bad', size: 24 }); this.fx('shake', 0, 0, { n: 9 }); this.sfx('boom'); }
    }
    this.moles = this.moles.filter((m) => m.t > 0);
  }

  private hammer(dt: number, input: Input): void {
    this.busy = null;
    if (!input.btnDown) { for (const l of this.leaks) if (l.state !== 'bit') l.fix = Math.max(0, l.fix - dt * 0.8); return; }
    const m = this.moles.find((q) => !q.hit && Math.hypot(q.x - this.x, q.y - this.y) < 44);
    if (m) {
      m.hit = true; m.t = 0.35;
      const pts = 30 * this.mult;
      this.addScore(pts); this.streak += 1;
      this.fx('float', m.x, m.y - 30, { text: `Cốp! +${pts}`, tone: 'gold', size: 25 }); this.fx('burst', m.x, m.y, { tone: 'gold', n: 14 });
      this.sfx('perfect'); this.hitStop(3);
      return;
    }
    const near = this.leaks.filter((l) => Math.hypot(l.x - this.x, l.y - this.y) < 38 && (l.state !== 'bit' || l.hold < this.press(l.y) + this.grip * 0.7));
    const l = near.sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0];
    if (!l) return;
    this.busy = l;
    const was = Math.floor(l.fix * 5);
    l.fix += dt / (l.state === 'bit' ? 0.35 : this.need(l));
    if (Math.floor(l.fix * 5) !== was) this.sfx('clank', 0.8 + l.fix * 0.5);
    if (l.fix < 1) return;
    const redo = l.state === 'bit';
    const early = l.state === 'nut';
    l.fix = 0; l.state = 'bit'; l.hold = this.press(l.y) + this.grip;
    if (redo) { this.addScore(5); this.fx('float', l.x, l.y - 26, { text: 'Chắc thêm +5', tone: 'info', size: 19 }); this.sfx('good'); return; }
    this.streak = this.t - this.lastFix < 5 ? this.streak + 1 : 1;
    this.lastFix = this.t;
    this.fixed += 1;
    const pts = Math.round((10 + this.press(l.y) / 12) * (early ? 1.5 : 1)) * this.mult;
    this.addScore(pts);
    this.hud('combo', `x${this.mult}`);
    this.fx('float', l.x, l.y - 28, { text: early ? `Chặn sớm! +${pts}` : `+${pts}`, tone: early ? 'gold' : 'good', size: early ? 24 : 22 });
    this.fx('ring', l.x, l.y, { n: 46, tone: 'good' });
    this.sfx(early ? 'perfect' : 'good', 0.85 + Math.min(0.7, this.streak * 0.04));
  }

  private dawn(): void {
    const pts = Math.round((100 - this.flood) * 2) + this.night * 50;
    this.addScore(pts);
    this.night += 1;
    this.left = 28;
    this.hud('night', this.night);
    this.water = Math.min(250, this.water + 30);
    this.flood = Math.max(0, this.flood - 25);
    this.moles = [];
    this.sfx('win');
    this.ask(`Qua một đêm, làng khô ${Math.round(100 - this.flood)}%`, `Thưởng ${pts} điểm. Đêm sau mưa to hơn`, [
      { icon: '🔨', title: 'Búa lớn', desc: 'Bịt nhanh hơn 30%' },
      { icon: '🧱', title: 'Nút cao su', desc: 'Nút chịu thêm 45 kPa mới bật' },
      { icon: '🚰', title: 'Máy bơm', desc: 'Bơm nước khỏi làng nhanh hơn' },
    ], (i) => { if (i === 0) this.work *= 1.3; else if (i === 1) { this.grip += 45; for (const l of this.leaks) l.hold += 45; } else this.pump += 0.6; });
  }

  debug(): Record<string, unknown> {
    return { night: this.night, fixed: this.fixed, flood: Math.round(this.flood), water: Math.round(this.water), leaks: this.leaks.filter((l) => l.state === 'ro').length };
  }
}
