import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

export const CX = 300;
export const G = 1500;
/** Tần số riêng của xe trên lò xo: 1,5 Hz. */
export const OM0 = 2 * Math.PI * 1.5;
export type Kind = 'phang' | 'oga' | 'gonthua' | 'gonday' | 'bac' | 'cau';
export interface Part { x0: number; x1: number; kind: Kind; amp: number; len: number }
export interface Egg { h: number; v: number; hp: number; rot: number; lost: boolean; ox: number; thin: number }
export const LABEL: Record<Kind, string> = { phang: '', oga: 'Ổ gà', gonthua: 'Gợn thưa', gonday: 'Gợn dày', bac: 'Bậc cao', cau: 'Cầu vồng' };
/** Gợi ý mức giảm xóc hợp với từng đoạn đường, để vẽ biển báo. */
export const HINT: Record<Kind, 'mềm' | 'cứng' | 'vừa' | ''> = { phang: '', oga: 'vừa', gonthua: 'cứng', gonday: 'mềm', bac: 'vừa', cau: 'vừa' };

/** Thân xe là vật nặng trên lò xo có giảm chấn: y'' = −ω₀²(y − đường) − 2ζω₀(y' − đường'). */
export class XeTrungSim extends Sim {
  x = 0;
  y = 0;
  vy = 0;
  ay = 0;
  /** Hệ số giảm chấn, 1 là tới hạn. */
  zeta = 0.6;
  speed = 230;
  parts: Part[] = [];
  eggs: Egg[] = [];
  market = 0;
  marketX = 0;
  coins = 0;
  smooth = 0;
  straw = 0;
  bonus = 1;
  slots = 6;
  private road0 = 0;

  protected init(): void {
    this.x = 0;
    this.zeta = 0.6;
    this.speed = 220;
    this.y = this.vy = this.ay = this.road0 = 0;
    this.market = this.coins = this.smooth = this.straw = 0;
    this.bonus = 1;
    this.slots = 6;
    this.parts = [{ x0: -400, x1: 520, kind: 'phang', amp: 0, len: 1 }];
    this.marketX = 4200;
    this.refill();
    this.build();
    this.hud('eggs', '6/6');
    this.hud('market', 1);
  }

  private refill(): void {
    this.eggs = Array.from({ length: this.slots }, (_, i) => ({ h: 0, v: 0, hp: 100, rot: 0, lost: false, ox: (i - (this.slots - 1) / 2) * 25, thin: 0.62 + 0.7 * ((i * 0.618) % 1) }));
  }

  get alive(): Egg[] { return this.eggs.filter((e) => !e.lost); }

  private build(): void {
    const kinds: Kind[] = ['oga', 'gonthua', 'gonday', 'bac', 'cau'];
    const lvl = Math.min(1, this.market / 8);
    for (let last = this.parts[this.parts.length - 1]; last.x1 < this.x + 1600; last = this.parts[this.parts.length - 1]) {
      if (last.kind !== 'phang') {
        this.parts.push({ x0: last.x1, x1: last.x1 + this.rng.range(240, 360 - lvl * 90), kind: 'phang', amp: 0, len: 1 });
        continue;
      }
      const near = last.x1 > this.marketX - 500 && last.x1 < this.marketX + 500;
      const kind = near ? 'phang' : kinds[this.rng.int(0, this.market === 0 && last.x1 < 1600 ? 2 : 5)];
      const f = OM0 / (2 * Math.PI);
      // Bước gợn tính theo tốc độ xe để tần số xóc rơi đúng chỗ cần
      const len = kind === 'gonthua' ? this.speed / (f * this.rng.range(0.95, 1.15)) : kind === 'gonday' ? this.speed / (f * this.rng.range(3.6, 4.6)) : kind === 'cau' ? 420 : 110;
      const amp = kind === 'gonthua' ? 9 + lvl * 6 : kind === 'gonday' ? 5 + lvl * 3 : kind === 'cau' ? 70 + lvl * 25 : kind === 'bac' ? 36 + lvl * 9 : 25 + lvl * 2;
      const n = kind === 'gonthua' ? 6 : kind === 'gonday' ? 24 : kind === 'cau' ? 1 : kind === 'bac' ? 1 : 2;
      const w = kind === 'phang' ? 300 : kind === 'oga' ? 330 : kind === 'bac' ? 260 : len * n;
      this.parts.push({ x0: last.x1, x1: last.x1 + w, kind, amp, len });
    }
    while (this.parts.length > 3 && this.parts[1].x1 < this.x - 700) this.parts.shift();
  }

  partAt(x: number): Part { return this.parts.find((p) => x < p.x1) ?? this.parts[this.parts.length - 1]; }
  /** Độ cao mặt đường, dương là lồi lên. */
  road(x: number): number {
    const p = this.partAt(x);
    const u = x - p.x0;
    const w = p.x1 - p.x0;
    const ease = Math.min(1, u / 40, (w - u) / 40);
    if (p.kind === 'gonthua' || p.kind === 'gonday') return p.amp * Math.sin((u / p.len) * 2 * Math.PI) * Math.max(0, ease);
    if (p.kind === 'cau') return (p.amp * (1 - Math.cos((u / w) * 2 * Math.PI))) / 2;
    if (p.kind === 'oga') {
      let y = 0;
      for (const c of [90, 235]) if (Math.abs(u - c) < 44) y -= (p.amp * (1 + Math.cos(((u - c) / 44) * Math.PI))) / 2;
      return y;
    }
    if (p.kind === 'bac') {
      const up = clamp((u - 60) / 34, 0, 1);
      const down = clamp((u - 180) / 60, 0, 1);
      const s = (q: number): number => q * q * (3 - 2 * q);
      return p.amp * (s(up) - s(down));
    }
    return 0;
  }

  protected step(dt: number, input: Input): void {
    // Kéo ngang: trái là mềm, phải là cứng
    if (input.usingPointer) {
      const want = 0.06 + 1.9 * clamp((input.x - 180) / 600, 0, 1) ** 1.6;
      this.zeta += (want - this.zeta) * Math.min(1, dt * 14);
    } else this.zeta = clamp(this.zeta + input.moveX * dt * 1.8, 0.06, 1.96);
    this.x += this.speed * dt;
    this.build();
    const n = 4;
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const r = this.road(this.x - this.speed * dt * (1 - (i + 1) / n));
      const rv = (r - this.road0) / h;
      this.road0 = r;
      this.ay = -OM0 * OM0 * (this.y - r) - 2 * this.zeta * OM0 * (this.vy - rv);
      // Hành trình lò xo có hạn: chạm đáy là cộc
      if (Math.abs(this.y - r) > 52) this.ay -= (Math.abs(this.y - r) - 52) * Math.sign(this.y - r) * 900;
      this.vy += this.ay * h;
      this.y += this.vy * h;
      for (const e of this.eggs) this.egg(e, h);
    }
    if (this.phase !== 'playing') return;
    const alive = this.alive.length;
    const calm = this.alive.every((e) => e.h < 3);
    this.smooth = calm ? this.smooth + dt : 0;
    if (this.smooth > 1 && this.partAt(this.x).kind !== 'phang') {
      this.smooth = 0;
      this.addScore(10 * alive * this.bonus);
      this.fx('float', this.x + 10, 250, { text: `Êm ru +${10 * alive * this.bonus}`, tone: 'good', size: 24 });
      this.sfx('coin', 1.1);
    }
    if (this.x > this.marketX) this.arrive();
  }

  private egg(e: Egg, h: number): void {
    if (e.lost) return;
    if (e.h <= 0 && this.ay > -G) {
      e.h = 0;
      e.v = 0;
      return;
    }
    // Đáy khay rơi nhanh hơn trứng thì trứng nảy lên khỏi khay
    e.v += (-G - this.ay) * h;
    e.h += e.v * h;
    e.rot += e.v * 0.004 * h * (e.ox > 0 ? 1 : -1) * 6;
    if (e.h > 62) {
      e.lost = true;
      this.fx('float', this.x + e.ox, 250, { text: 'Văng mất!', tone: 'bad', size: 26 });
      this.fx('burst', this.x + e.ox, 300, { tone: 'gold', n: 14 });
      this.sfx('hit');
      this.count();
      return;
    }
    if (e.h > 0) return;
    const hit = -e.v;
    e.h = 0;
    e.v = hit > 90 ? hit * 0.18 : 0;
    const safe = 88 + this.straw * 35;
    if (hit > safe) {
      e.hp -= (hit - safe) * 0.34 * e.thin;
      this.sfx('clank', 1.6);
      if (e.hp <= 0) {
        e.lost = true;
        this.fx('float', this.x + e.ox, 270, { text: 'Vỡ!', tone: 'bad', size: 28 });
        this.fx('burst', this.x + e.ox, 320, { tone: 'gold', n: 16 });
        this.sfx('error');
        this.count();
      }
    }
  }

  private count(): void {
    this.hud('eggs', `${this.alive.length}/${this.slots}`);
    if (this.alive.length === 0) this.end('Hết sạch trứng', [`Giao được ${this.market} chuyến, đi ${Math.round(this.x / 100)} m`, `Mức giảm xóc cuối: ζ = ${vn(this.zeta, 2)}`], this.market >= 4);
  }

  private arrive(): void {
    const n = this.alive.length;
    this.market += 1;
    this.marketX = this.x + 4000 + this.market * 350;
    const pts = n * 50 * this.bonus + (n === this.slots ? 200 : 0);
    this.addScore(pts);
    this.hud('market', this.market + 1);
    this.fx('float', this.x + 60, 200, { text: n === this.slots ? `Nguyên cả vỉ! +${pts}` : `Giao ${n} quả +${pts}`, tone: 'gold', size: 36 });
    this.sfx('win');
    this.sfx('coin');
    this.speed = Math.min(330, this.speed + 12);
    this.parts = this.parts.filter((p) => p.x0 < this.x + 200);
    const pool = [
      { icon: '🌾', title: 'Lót thêm rơm', desc: 'Trứng rơi xuống khay đỡ đau hơn', run: () => { this.straw += 1; } },
      { icon: '🥚', title: 'Vỉ to hơn', desc: `Chở ${this.slots + 1} quả mỗi chuyến`, run: () => { this.slots = Math.min(9, this.slots + 1); } },
      { icon: '🏷️', title: 'Trứng gà ta', desc: `Điểm nhân ${this.bonus + 1}, đường vẫn thế`, run: () => { this.bonus += 1; } },
      { icon: '🐢', title: 'Đi chậm lại', desc: 'Giảm tốc độ xe một chút', run: () => { this.speed = Math.max(200, this.speed - 30); } },
    ];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = this.rng.int(0, i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const opts = pool.slice(0, 3);
    this.ask(`Tới chợ thứ ${this.market}`, 'Nhận vỉ trứng mới, chọn thêm một món', opts.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => {
      opts[i].run();
      this.refill();
      this.hud('eggs', `${this.slots}/${this.slots}`);
    });
  }

  debug(): Record<string, unknown> {
    return { x: Math.round(this.x), y: +this.y.toFixed(1), zeta: +this.zeta.toFixed(2), eggs: this.alive.length, market: this.market, part: this.partAt(this.x).kind };
  }
}
