import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type PK = 'than' | 'nuoc' | 'khi';
/** ramp: mỗi giây tổ máy đổi được bao nhiêu MW. */
export const PLANTS: { k: PK; name: string; max: number; ramp: number; note: string }[] = [
  { k: 'than', name: 'Nhiệt điện', max: 500, ramp: 26, note: 'mạnh mà chậm' },
  { k: 'nuoc', name: 'Thuỷ điện', max: 300, ramp: 210, note: 'nhanh, hồ có hạn' },
  { k: 'khi', name: 'Tua bin khí', max: 200, ramp: 110, note: 'nhanh, tốn tiền' },
];
export const LX = [112, 305, 498];
export const LY0 = 330;
export const LY1 = 486;
export const AHEAD = 14;
export interface Ev { at: number; end: number; name: string; dem: number; sun: number }
const EVENTS = [
  { name: 'Hết hiệp, cả phố đun nước', dem: 150, sun: 0, len: 7 },
  { name: 'Mây che pin mặt trời', dem: 0, sun: -120, len: 9 },
  { name: 'Xưởng thép vào ca', dem: 120, sun: 0, len: 13 },
  { name: 'Nắng to bất chợt', dem: 0, sun: 110, len: 9 },
  { name: 'Cả thành phố tắt đèn đi ngủ', dem: -150, sun: 0, len: 10 },
  { name: 'Trời nóng, bật điều hoà', dem: 130, sun: 0, len: 14 },
];

/** Điều độ lưới: nguồn phát phải bằng tải. Phát thừa thì rôto quay nhanh, f vượt 50 Hz; thiếu thì ì lại. */
export class GiuNhipSim extends Sim {
  f = 50;
  want = [0, 0, 0];
  out = [0, 0, 0];
  lake = 100;
  hearts = 4;
  sel = 0;
  day = 1;
  events: Ev[] = [];
  warn = 0;
  streak = 0;
  ang = 0;
  inertia = 1;
  ramps = [1, 1, 1];
  rain = 1;
  band = 0.5;
  smooth = 0;
  /** Bộ điều tốc: máy tự bù một phần chênh lệch nhỏ, như lưới điện thật. */
  gov = 28;
  private nextEv = 0;
  private scoreAcc = 0;
  private praise = 0;
  private grab = false;

  protected init(): void {
    this.f = 50;
    this.want = [240, 60, 0];
    this.out = [240, 60, 0];
    this.lake = 100;
    this.hearts = 4;
    this.sel = 0;
    this.day = 1;
    this.events = [];
    this.warn = this.streak = this.ang = 0;
    this.inertia = this.rain = 1;
    this.ramps = [1, 1, 1];
    this.band = 0.5;
    this.smooth = 0;
    this.gov = 28;
    this.nextEv = 13;
    this.scoreAcc = this.praise = 0;
    this.grab = false;
    this.hud('hearts', '♥♥♥♥');
    this.hud('day', 1);
    this.hud('combo', 'x1');
  }

  /** Tải và nắng tại thời điểm t, biết trước được nên vẽ thành đường dự báo. */
  demand(t: number): number {
    const base = 300 + 24 * Math.sin(t * 0.21) + 34 * Math.sin(t * 0.083 + 1) - 28.6 + Math.min(150, t * 0.42);
    return base + this.ev(t, 'dem');
  }
  sun(t: number): number { return Math.max(0, 40 * Math.sin(t * 0.1) ** 2 * Math.min(1, t / 20) + this.ev(t, 'sun')); }
  private ev(t: number, k: 'dem' | 'sun'): number {
    let q = 0;
    for (const e of this.events) if (t > e.at - 1.4 && t < e.end + 1.4) q += e[k] * clamp((t - e.at + 1.4) / 2.8, 0, 1) * clamp((e.end + 1.4 - t) / 2.8, 0, 1);
    return q;
  }
  /** Phần ba nhà máy phải gánh. */
  net(t: number): number { return this.demand(t) - this.sun(t); }
  get supply(): number { return this.out[0] + this.out[1] + this.out[2]; }
  get gap(): number { return this.supply - this.net(this.t); }

  private control(dt: number, input: Input): void {
    if (input.usingPointer) {
      if (input.btnPressed || input.ptrPressed) {
        const i = LX.findIndex((x) => Math.abs(x - input.x) < 92);
        this.grab = i >= 0 && input.y > 296;
        if (this.grab) { this.sel = i; this.sfx('click'); }
      }
      if (!input.btnDown && !input.ptrDown) this.grab = false;
      if (this.grab) this.set(this.sel, ((LY1 - input.y) / (LY1 - LY0)) * PLANTS[this.sel].max);
    } else {
      for (const k of input.keys) {
        if (k === 'ArrowLeft' || k === 'KeyA') this.sel = Math.max(0, this.sel - 1);
        if (k === 'ArrowRight' || k === 'KeyD') this.sel = Math.min(2, this.sel + 1);
      }
      if (input.moveY) this.set(this.sel, this.want[this.sel] - input.moveY * PLANTS[this.sel].max * 0.55 * dt);
      if (input.btnPressed) this.sel = (this.sel + 1) % 3;
    }
  }
  private set(i: number, v: number): void { this.want[i] = clamp(v, 0, PLANTS[i].max); }

  protected step(dt: number, input: Input): void {
    this.control(dt, input);
    if (this.t > this.nextEv - AHEAD) {
      const e = EVENTS[this.rng.int(0, EVENTS.length)];
      const k = Math.min(1.5, 0.75 + this.day * 0.12);
      this.events.push({ at: this.nextEv, end: this.nextEv + e.len, name: e.name, dem: e.dem * k, sun: e.sun * k });
      this.nextEv += e.len + this.rng.range(4, 8) * Math.max(0.4, 1.1 - this.day * 0.1);
    }
    this.events = this.events.filter((e) => e.end + 3 > this.t);
    PLANTS.forEach((p, i) => {
      const cap = p.k === 'nuoc' && this.lake <= 0 ? 0 : this.want[i];
      const r = p.ramp * this.ramps[i] * dt;
      this.out[i] += clamp(cap - this.out[i], -r, r);
    });
    this.lake = clamp(this.lake + dt * (2.1 * this.rain - (this.out[1] / PLANTS[1].max) * 7.2), 0, 100);
    // Chênh công suất làm rôto nhanh lên hoặc chậm lại; tải tự giảm chút khi f tụt nên có phần tự hãm
    this.f += (Math.sign(this.gap) * Math.max(0, Math.abs(this.gap) - this.gov) * 0.005 / this.inertia - (this.f - 50) * 0.3) * dt;
    this.f = clamp(this.f, 47, 53);
    this.smooth += (this.gap - this.smooth) * Math.min(1, dt * 6);
    this.ang += this.f * dt * 0.09 * Math.PI;
    this.tone(this.f * 3.4 + (this.f - 50) * 55, 0.018 + Math.min(0.04, Math.abs(this.f - 50) * 0.03));
    const off = Math.abs(this.f - 50);
    if (off < this.band) {
      this.warn = Math.max(0, this.warn - dt * 1.4);
      this.streak += dt * (off < 0.18 ? 1.6 : 1);
      const k = Math.min(5, 1 + Math.floor(this.streak / 10));
      this.hud('combo', `x${k}`);
      this.scoreAcc += dt * (off < 0.18 ? 14 : 8) * k * (1 - 0.35 * (this.out[2] / 200));
      if (this.scoreAcc >= 25) {
        this.addScore(25);
        this.scoreAcc -= 25;
        this.praise += 1;
        if (this.praise % 4 === 0) this.fx('float', 770, 100, { text: `+100`, tone: off < 0.18 ? 'gold' : 'good', size: 24 });
      }
    } else {
      if (off > this.band * 1.6) { this.streak = 0; this.hud('combo', 'x1'); }
      this.warn += dt * (off > 1.6 ? 1.8 : 1);
      if (this.tick % 30 === 0) this.sfx('tick', this.f > 50 ? 1.6 : 0.6);
      if (this.warn > 6) this.blackout();
    }
    if (this.phase !== 'playing') return;
    const d = 1 + Math.floor(this.t / 40);
    if (d > this.day) {
      this.day = d;
      this.hud('day', d);
      this.addScore(100);
      this.upgrade();
    }
    this.hud('lake', `${Math.round(this.lake)}%`);
  }

  private blackout(): void {
    this.hearts -= 1;
    this.warn = 0;
    this.streak = 0;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('boom', 770, 210, { text: this.f > 50 ? 'Quá nhanh, máy tự ngắt!' : 'Quá tải, một khu phố mất điện!', tone: 'bad', n: 34, size: 150 });
    this.sfx('boom');
    this.f = 50 + (this.f - 50) * 0.25;
    if (this.hearts <= 0) this.end('Rã lưới, tối om cả thành phố', [`Trực được ${this.day} ca, ${Math.floor(this.t)} giây`, 'Mẹo: nhìn đường dự báo, đẩy nhiệt điện trước vài giây, chỗ nhọn để thuỷ điện lo'], this.day >= 5);
  }

  private upgrade(): void {
    const opts = [
      { icon: '🎡', title: 'Bánh đà nặng', desc: 'Rôto có quán tính lớn hơn, máy tự bù thêm được 6 MW', run: () => { this.inertia *= 1.2; this.gov += 6; } },
      { icon: '🔥', title: 'Lò hơi mới', desc: 'Nhiệt điện đổi công suất nhanh gấp rưỡi', run: () => { this.ramps[0] *= 1.5; } },
      { icon: '🌧️', title: 'Hồ mở rộng', desc: 'Nước về hồ nhanh hơn 35%', run: () => { this.rain *= 1.35; this.lake = Math.min(100, this.lake + 30); } },
      { icon: '♥', title: 'Đội trực đêm', desc: 'Hồi một tim', run: () => { this.hearts = Math.min(4, this.hearts + 1); this.hud('hearts', '♥'.repeat(this.hearts)); } },
    ];
    opts.splice(this.hearts >= 4 ? 3 : this.rng.int(0, 3), 1);
    this.ask(`Hết ca ${this.day - 1}`, 'Nâng cấp cho lưới điện', opts.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => opts[i].run());
  }

  debug(): Record<string, unknown> {
    return { f: +this.f.toFixed(2), gap: Math.round(this.gap), hearts: this.hearts, day: this.day, lake: Math.round(this.lake) };
  }
}
