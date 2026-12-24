import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type SpotKind = 'nha' | 'be' | 'xuong';
export interface Site { kind: SpotKind; x: number; x0: number; w: number; top: number; ph: number; v: number; done: boolean; missed: boolean }
export interface Pack { x: number; y: number; vx: number; vy: number; from: number; dead: boolean }
export interface Pole { x: number; h: number; hit: boolean }
export interface Bird { x: number; y: number; ph: number; hit: boolean }
export interface Crate { x: number; y: number; got: boolean }
export const SEA = 470;
export const G = 460;
export const TOP = 84;
export const LOW = 372;

/** Thả Hàng Cứu Trợ: gói hàng giữ nguyên vận tốc ngang của máy bay nên phải thả trước khi tới nơi. */
export class ThaHangSim extends Sim {
  x = 0;
  y = 200;
  v = 225;
  sites: Site[] = [];
  packs: Pack[] = [];
  poles: Pole[] = [];
  birds: Bird[] = [];
  crates: Crate[] = [];
  ammo = 6;
  hearts = 4;
  helped = 0;
  streak = 0;
  level = 1;
  /** Vẽ trước bao nhiêu phần của đường rơi. */
  sight = 0.4;
  net = 0;
  safe = 0;
  private nextAt = 7;
  private far = 0;
  private regen = 0;

  protected init(): void {
    this.x = 0; this.y = 200;
    this.v = 225;
    this.sites = []; this.packs = []; this.poles = []; this.birds = []; this.crates = [];
    this.ammo = 6;
    this.hearts = 4;
    this.helped = this.streak = this.net = this.safe = this.regen = 0;
    this.level = 1;
    this.nextAt = 7;
    this.sight = 0.4;
    this.far = 620;
    this.grow();
    this.hud('hearts', '♥♥♥♥');
    this.hud('helped', 0);
    this.hud('ammo', 6);
    this.hud('combo', 'x1');
  }

  get mult(): number { return 1 + Math.min(4, Math.floor(this.streak / 3)); }
  /** Thời gian rơi từ độ cao H: t = √(2H/g), không phụ thuộc máy bay nhanh hay chậm. */
  fallTime(y: number, top: number): number { return Math.sqrt((2 * Math.max(0, top - y)) / G); }
  /** Tầm xa L = v·t. */
  range(y: number, top: number): number { return this.v * this.fallTime(y, top); }
  /** Thả từ càng cao càng nhiều điểm. */
  highOf(y: number): number { return y < 170 ? 3 : y < 270 ? 2 : 1; }

  private grow(): void {
    while (this.far < this.x + 1500) {
      const n = this.sites.length + this.helped;
      const lv = this.level;
      const r = this.rng.next();
      const kind: SpotKind = n < 3 ? 'nha' : r < 0.45 ? 'nha' : r < 0.75 ? 'be' : 'xuong';
      const x = this.far;
      this.sites.push({ kind, x, x0: x, w: (kind === 'nha' ? 86 : kind === 'be' ? 74 : 80) - Math.min(26, lv * 3), top: kind === 'nha' ? 418 : 456, ph: this.rng.range(0, 6), v: kind === 'xuong' ? this.rng.range(30, 46 + lv * 5) * (this.rng.next() < 0.5 ? -1 : 1) : 0, done: false, missed: false });
      const gap = Math.max(330, this.rng.range(520, 640) - lv * 26) * (this.v / 225) ** 0.7;
      if (n >= 2 && this.rng.next() < 0.3 + lv * 0.09) this.poles.push({ x: x + gap * 0.5, h: this.rng.range(130, 190 + lv * 10), hit: false });
      if (n >= 4 && this.rng.next() < 0.2 + lv * 0.05) for (let i = 0; i < 3; i++) this.birds.push({ x: x + gap * 0.42 + i * 34, y: 120 + (i % 2) * 24, ph: i, hit: false });
      if (this.rng.next() < 0.35) this.crates.push({ x: x + gap * this.rng.range(0.3, 0.6), y: this.rng.range(110, 300), got: false });
      this.far += gap;
    }
    const cut = this.x - 420;
    this.sites = this.sites.filter((s) => s.x > cut); this.poles = this.poles.filter((p) => p.x > cut); this.birds = this.birds.filter((b) => b.x > cut); this.crates = this.crates.filter((c) => c.x > cut);
  }

  protected step(dt: number, input: Input): void {
    this.safe = Math.max(0, this.safe - dt);
    this.x += this.v * dt;
    const want = input.moveY ? this.y + input.moveY * 60 : input.usingPointer ? clamp(input.y, TOP, LOW) : this.y;
    this.y = clamp(this.y + clamp((want - this.y) * 5, -230, 230) * dt, TOP, LOW);
    this.grow();
    this.regen += this.ammo < 3 ? dt : 0;
    if (this.regen > 2) { this.regen = 0; this.ammo += 1; this.hud('ammo', this.ammo); }
    if (input.btnPressed) this.release();
    for (const s of this.sites) { s.ph += dt; if (s.kind === 'xuong') s.x += s.v * dt; else if (s.kind === 'be') s.x = s.x0 + Math.sin(s.ph * 1.1) * 36; }
    for (const p of this.packs) this.fall(p, dt);
    this.packs = this.packs.filter((p) => !p.dead);
    if (this.phase !== 'playing' || this.choice) return;
    for (const s of this.sites) if (!s.done && !s.missed && s.x < this.x - 150 && !this.packs.some((p) => p.x < s.x + 90)) { s.missed = true; this.hurt('Bỏ sót một nhà!', s.x, s.top - 60); if (this.phase !== 'playing') return; }
    this.touch(dt);
  }

  private release(): void {
    if (this.ammo <= 0) { this.sfx('error'); this.fx('float', this.x, this.y - 30, { text: 'Hết hàng, chờ chút', tone: 'bad', size: 20 }); return; }
    this.ammo -= 1;
    this.hud('ammo', this.ammo);
    this.packs.push({ x: this.x, y: this.y + 22, vx: this.v, vy: 0, from: this.y, dead: false });
    this.sfx('whoosh', 1.1);
  }

  private fall(p: Pack, dt: number): void {
    // Ngang đi đều, dọc rơi tự do
    p.x += p.vx * dt;
    p.y += p.vy * dt + 0.5 * G * dt * dt;
    p.vy += G * dt;
    const s = this.sites.find((q) => !q.done && Math.abs(q.x - p.x) < q.w / 2 + 9 + this.net && p.y >= q.top && p.y < q.top + 34);
    if (s) { p.dead = true; this.hitSite(s, p); return; }
    if (p.y < SEA) return;
    p.dead = true;
    this.streak = 0;
    this.hud('combo', 'x1');
    const near = this.sites.filter((q) => !q.done).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    this.fx('burst', p.x, SEA, { tone: 'info', n: 14 });
    this.fx('float', p.x, SEA - 24, { text: near && Math.abs(near.x - p.x) < 260 ? (p.x > near.x ? 'Quá đà, thả sớm hơn' : 'Hụt, thả muộn hơn') : 'Tõm!', tone: 'info', size: 20 });
    this.sfx('hit', 1.6);
  }

  private hitSite(s: Site, p: Pack): void {
    s.done = true;
    this.helped += 1;
    this.streak += 1;
    this.ammo = Math.min(9, this.ammo + 1);
    const mid = Math.abs(s.x - p.x) < 15;
    const high = this.highOf(p.from);
    const pts = (20 + (mid ? 20 : 0)) * high * this.mult;
    this.addScore(pts);
    this.hud('helped', this.helped);
    this.hud('ammo', this.ammo);
    this.hud('combo', `x${this.mult}`);
    this.fx('float', s.x, s.top - 34, { text: `${mid ? 'Trúng giữa!' : 'Tới nơi!'} +${pts}`, tone: mid ? 'gold' : 'good', size: mid ? 27 : 23 });
    this.fx('burst', s.x, s.top, { tone: mid ? 'gold' : 'good', n: 16 });
    this.sfx(mid ? 'perfect' : 'good', 0.85 + Math.min(0.7, this.streak * 0.04));
    if (this.helped >= this.nextAt) this.levelUp();
  }

  private touch(dt: number): void {
    for (const p of this.poles) if (!p.hit && Math.abs(p.x - this.x) < 20 && this.y > SEA - p.h - 14 && this.safe <= 0) { p.hit = true; this.hurt('Vướng cột điện!', this.x, this.y - 30); return; }
    for (const b of this.birds) {
      b.x -= 40 * dt;
      if (!b.hit && Math.hypot(b.x - this.x, b.y - this.y) < 30 && this.safe <= 0) { b.hit = true; this.hurt('Đụng đàn cò!', this.x, this.y - 30); return; }
    }
    for (const c of this.crates) if (!c.got && Math.hypot(c.x - this.x, c.y - this.y) < 38) {
      c.got = true;
      this.ammo = Math.min(9, this.ammo + 3);
      this.addScore(10);
      this.hud('ammo', this.ammo);
      this.fx('float', c.x, c.y - 20, { text: '+3 thùng', tone: 'gold', size: 22 });
      this.sfx('pickup');
    }
  }

  private hurt(why: string, x: number, y: number): void {
    this.hearts -= 1;
    this.streak = 0;
    this.safe = 1.6;
    this.hud('combo', 'x1');
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', Math.max(x, this.x - 180), y, { text: why, tone: 'bad', size: 24 });
    this.fx('shake', 0, 0, { n: 9 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Hết chuyến bay', [`Cứu trợ ${this.helped} nhà`, 'Mẹo: bay thấp thì rơi nhanh, gần như thả ngay trên đầu là trúng'], this.helped >= 25);
  }

  private levelUp(): void {
    this.level += 1;
    this.nextAt += 6 + this.level * 2;
    this.v = Math.min(430, this.v + 24);
    this.sfx('win');
    this.ask(`Đã giúp ${this.helped} nhà`, 'Máy bay bay nhanh hơn. Lấy một món', [
      { icon: '🔭', title: 'Vạch ngắm', desc: 'Thấy trước đường rơi dài hơn' },
      { icon: '🪂', title: 'Thùng to', desc: 'Lệch thêm 9 điểm ảnh vẫn trúng' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 },
    ], (i) => { if (i === 0) this.sight = Math.min(1, this.sight + 0.25); else if (i === 1) this.net += 9; else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); } });
  }

  debug(): Record<string, unknown> {
    return { helped: this.helped, level: this.level, hearts: this.hearts, ammo: this.ammo, y: Math.round(this.y), v: Math.round(this.v) };
  }
}
