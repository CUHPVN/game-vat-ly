import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const RW = 1900;
export const RH = 1180;
export interface Rug { x: number; y: number; w: number; h: number; hue: number }
export type Kind = 'giay' | 'toc' | 'tat' | 'long' | 'banh' | 'sach' | 'gau' | 'goi' | 'ghe';
export interface Item { x: number; y: number; vx: number; vy: number; kind: Kind; r: number; pts: number; rot: number; stuck: boolean; a: number; d: number }
export interface Metal { x: number; y: number; r: number; kind: 'muong' | 'xoong' | 'quat' }
export const KINDS: Record<Kind, { r: number; pts: number; need: number }> = {
  giay: { r: 8, pts: 5, need: 0 }, toc: { r: 9, pts: 6, need: 0 }, long: { r: 11, pts: 8, need: 0 },
  tat: { r: 16, pts: 20, need: 34 }, banh: { r: 18, pts: 25, need: 38 }, sach: { r: 25, pts: 50, need: 52 },
  goi: { r: 34, pts: 90, need: 68 }, gau: { r: 38, pts: 130, need: 80 },
  ghe: { r: 50, pts: 300, need: 104 },
};

/** Quả bóng lăn trên thảm len thì tích điện và hút đồ nhẹ. Chạm kim loại là mất sạch điện. */
export class CoSim extends Sim {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  r = 24;
  charge = 0;
  time = 75;
  stun = 0;
  combo = 0;
  sparks = 0;
  tier = 0;
  rugs: Rug[] = [];
  items: Item[] = [];
  metals: Metal[] = [];
  onRug = false;
  private comboT = 0;

  protected init(): void {
    this.x = RW / 2;
    this.y = RH / 2;
    this.vx = this.vy = 0;
    this.r = 24;
    this.charge = 20;
    this.time = 75;
    this.stun = this.combo = this.comboT = this.sparks = this.tier = 0;
    this.rugs = [];
    for (let i = 0; i < 6; i++) {
      const gx = (i % 3) * 620 + 60;
      const gy = Math.floor(i / 3) * 560 + 60;
      this.rugs.push({ x: gx + this.rng.range(0, 170), y: gy + this.rng.range(0, 130), w: this.rng.range(280, 380), h: this.rng.range(190, 270), hue: i });
    }
    this.metals = [];
    while (this.metals.length < 9) {
      const m: Metal = { x: this.rng.range(90, RW - 90), y: this.rng.range(90, RH - 90), r: 0, kind: (['muong', 'xoong', 'quat'] as const)[this.metals.length % 3] };
      m.r = m.kind === 'muong' ? 18 : m.kind === 'xoong' ? 32 : 40;
      if (Math.hypot(m.x - this.x, m.y - this.y) > 260 && !this.metals.some((o) => Math.hypot(o.x - m.x, o.y - m.y) < 230)) this.metals.push(m);
    }
    this.items = [];
    const put = (kind: Kind, n: number): void => { for (let i = 0; i < n; i++) this.addItem(kind); };
    put('giay', 70); put('toc', 45); put('long', 45); put('tat', 26); put('banh', 20); put('sach', 14); put('goi', 9); put('gau', 7); put('ghe', 5);
    this.hud('time', '75 s');
    this.hud('size', '24 cm');
  }

  private addItem(kind: Kind): void {
    const k = KINDS[kind];
    for (let q = 0; q < 12; q++) {
      const x = this.rng.range(40, RW - 40);
      const y = this.rng.range(40, RH - 40);
      if (this.metals.some((m) => Math.hypot(m.x - x, m.y - y) < m.r + k.r + 14)) continue;
      this.items.push({ x, y, vx: 0, vy: 0, kind, r: k.r, pts: k.pts, rot: this.rng.range(0, 6), stuck: false, a: 0, d: 0 });
      return;
    }
  }

  get reach(): number { return this.r + 12 + this.charge * 1.15; }
  get level(): number { return this.charge / 100; }

  private drop(n: number): void {
    const held = this.items.filter((i) => i.stuck).slice(-n);
    for (const i of held) {
      i.stuck = false;
      const a = this.rng.range(0, 6.28);
      i.x = clamp(this.x + Math.cos(a) * (this.r + 80), 20, RW - 20);
      i.y = clamp(this.y + Math.sin(a) * (this.r + 80), 20, RH - 20);
      i.vx = Math.cos(a) * 160;
      i.vy = Math.sin(a) * 160;
    }
  }

  protected step(dt: number, input: Input): void {
    this.time -= dt;
    this.hud('time', `${Math.max(0, Math.ceil(this.time))} s`);
    if (this.time <= 0) {
      this.end('Hết giờ dọn phòng', [`Bóng to tới ${Math.round(this.r)} cm`, `Dính ${this.items.filter((i) => i.stuck).length} món, phóng tia lửa ${this.sparks} lần`], this.r >= 80);
      return;
    }
    this.stun = Math.max(0, this.stun - dt);
    this.comboT -= dt;
    if (this.comboT <= 0) this.combo = 0;
    let ax = input.moveX;
    let ay = input.moveY;
    if (input.usingPointer) {
      ax = clamp((input.x - 480) / 170, -1, 1);
      ay = clamp((input.y - 280) / 170, -1, 1);
    }
    const len = Math.hypot(ax, ay);
    if (len > 1) { ax /= len; ay /= len; }
    const top = this.stun > 0 ? 40 : 330;
    this.vx += (ax * top - this.vx) * Math.min(1, dt * 4.2);
    this.vy += (ay * top - this.vy) * Math.min(1, dt * 4.2);
    this.x = clamp(this.x + this.vx * dt, this.r, RW - this.r);
    this.y = clamp(this.y + this.vy * dt, this.r, RH - this.r);
    const v = Math.hypot(this.vx, this.vy);
    this.onRug = this.rugs.some((g) => this.x > g.x && this.x < g.x + g.w && this.y > g.y && this.y < g.y + g.h);
    if (this.onRug) this.charge += v * dt * 0.085;
    else this.charge = Math.max(0, this.charge - dt * 4.5);
    if (this.onRug && v > 90 && Math.floor(this.t * 9) !== Math.floor((this.t - dt) * 9)) this.sfx('tick', 0.7 + this.level);
    if (this.charge >= 100) {
      this.charge = 30;
      this.sparks += 1;
      this.stun = 0.7;
      this.drop(4);
      this.fx('boom', this.x, this.y, { tone: 'gold', n: 26 });
      this.fx('float', this.x, this.y - this.r - 26, { text: 'Tích quá đầy, phóng tia lửa!', tone: 'bad', size: 28 });
      this.sfx('zap', 0.6);
      this.sfx('boom');
    }
    for (const m of this.metals) {
      const d = Math.hypot(m.x - this.x, m.y - this.y);
      if (d > m.r + this.r) continue;
      if (this.r > m.r * 2.8) {
        // Bóng đủ to thì cuốn luôn cả đồ kim loại, chỉ mất một nửa điện
        m.r = 0;
        this.charge *= 0.5;
        this.r = Math.sqrt(this.r * this.r + 900);
        this.addScore(200);
        this.fx('float', m.x, m.y - 30, { text: 'Cuốn luôn đồ kim loại! +200', tone: 'gold', size: 28 });
        this.fx('ring', m.x, m.y, { tone: 'gold', n: 120 });
        this.sfx('clank');
        this.sfx('win');
        continue;
      }
      const nx = (this.x - m.x) / (d || 1);
      const ny = (this.y - m.y) / (d || 1);
      this.x = m.x + nx * (m.r + this.r + 1);
      this.y = m.y + ny * (m.r + this.r + 1);
      this.vx = nx * 260;
      this.vy = ny * 260;
      if (this.charge > 12) {
        this.fx('float', this.x, this.y - this.r - 20, { text: 'Kim loại hút hết điện!', tone: 'bad', size: 26 });
        this.fx('burst', m.x + nx * m.r, m.y + ny * m.r, { tone: 'gold', n: 18 });
        this.fx('shake', 0, 0, { n: 9 });
        this.sfx('zap');
        this.drop(2);
      } else this.sfx('clank');
      this.charge = 0;
    }
    this.metals = this.metals.filter((m) => m.r > 0);
    const reach = this.reach;
    for (const i of this.items) {
      if (i.stuck) continue;
      const dx = this.x - i.x;
      const dy = this.y - i.y;
      const d = Math.hypot(dx, dy) || 1;
      const ok = this.r >= KINDS[i.kind].need;
      if (d < reach + i.r && this.charge > 5 && ok) {
        const f = (900 * (0.35 + this.level)) / Math.max(0.5, i.r / 12);
        i.vx += (dx / d) * f * dt;
        i.vy += (dy / d) * f * dt;
      }
      i.vx *= 1 - 3 * dt;
      i.vy *= 1 - 3 * dt;
      i.x += i.vx * dt;
      i.y += i.vy * dt;
      if (d > this.r + i.r * 0.6) continue;
      if (!ok || this.charge <= 5) {
        // Chưa đủ to hoặc hết điện thì chỉ đẩy đi
        i.x -= (dx / d) * 4;
        i.y -= (dy / d) * 4;
        continue;
      }
      i.stuck = true;
      i.a = this.rng.range(0, 6.28);
      i.d = this.rng.range(0.55, 1);
      this.combo += 1;
      this.comboT = 1;
      const k = Math.min(6, 1 + Math.floor(this.combo / 8));
      this.addScore(i.pts * k);
      this.r = Math.sqrt(this.r * this.r + i.r * i.r * 0.32);
      this.hud('size', `${Math.round(this.r)} cm`);
      this.sfx('pickup', 0.7 + Math.min(1, this.combo * 0.05));
      if (i.pts >= 20) this.fx('float', i.x, i.y - 20, { text: `+${i.pts * k}`, tone: 'gold', size: 20 + i.r * 0.4 });
      const t = [34, 38, 52, 68, 80, 104].filter((n) => this.r >= n).length;
      if (t > this.tier) {
        this.tier = t;
        this.time += 8;
        const what = ['', 'tất', 'bóng nhỏ', 'sách', 'gối', 'gấu bông', 'cả ghế'][t];
        this.fx('float', this.x, this.y - this.r - 40, { text: `To hơn rồi! Hút được ${what}, +8 giây`, tone: 'good', size: 28 });
        this.fx('ring', this.x, this.y, { tone: 'good', n: 160 });
        this.sfx('win');
        this.hitStop(6);
      }
    }
    if (this.items.filter((i) => !i.stuck).length < 130) for (const k of ['giay', 'toc', 'long', 'tat', 'banh', 'sach'] as const) this.addItem(k);
  }

  debug(): Record<string, unknown> {
    return { x: Math.round(this.x), y: Math.round(this.y), r: +this.r.toFixed(1), charge: Math.round(this.charge), time: Math.round(this.time), stuck: this.items.filter((i) => i.stuck).length };
  }
}
