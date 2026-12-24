import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const SAND = { x0: 24, x1: 936, y0: 64, y1: 404 };
export type ItemKind = 'bac' | 'nhan' | 'dongho' | 'vuong' | 'lon' | 'dinh' | 'nap' | 'neo';
/** pull > 0: kim loại không từ làm L giảm, tần số tăng. pull < 0: sắt làm L tăng, tần số giảm. */
export const ITEMS: Record<ItemKind, { name: string; pull: number; worth: number }> = {
  bac: { name: 'Đồng bạc', pull: 0.75, worth: 40 },
  nhan: { name: 'Nhẫn vàng', pull: 0.62, worth: 90 },
  dongho: { name: 'Đồng hồ vàng', pull: 0.95, worth: 130 },
  vuong: { name: 'Vương miện cổ', pull: 1.4, worth: 320 },
  lon: { name: 'Lon nhôm', pull: 0.5, worth: 8 },
  dinh: { name: 'Đinh sắt', pull: -0.55, worth: 2 },
  nap: { name: 'Nắp chai sắt', pull: -0.7, worth: 2 },
  neo: { name: 'Neo sắt', pull: -1.4, worth: 5 },
};
export interface Item { kind: ItemKind; x: number; y: number; deep: number; dug: boolean }
export interface Crab { x: number; y: number; vx: number; vy: number; turn: number }

/** Săn Kho Báu: máy dò kim loại là một mạch LC, kim loại lại gần làm tần số dao động lệch đi. */
export class DoKimLoaiSim extends Sim {
  x = 480;
  y = 380;
  items: Item[] = [];
  holes: { x: number; y: number; good: boolean }[] = [];
  crabs: Crab[] = [];
  day = 1;
  time = 0;
  money = 0;
  dig = 0;
  digging = false;
  stun = 0;
  tide = 60;
  signal = 0;
  coil = 78;
  shovel = 1;
  walk = 175;
  found: { kind: ItemKind; life: number } | null = null;
  bag = 0;
  /** Vừa bị kẹp thì cua tha cho một lúc. */
  private calm = 0;
  private beep = 0;
  private px = 480;
  private py = 380;

  protected init(): void {
    this.day = 1;
    this.bag = 0;
    this.coil = 78;
    this.shovel = 1;
    this.walk = 175;
    this.newDay();
  }

  get dayLen(): number { return 44; }
  get quota(): number { return Math.round((180 * 1.42 ** (this.day - 1)) / 10) * 10; }

  private newDay(): void {
    this.x = this.px = 480;
    this.y = this.py = 388;
    this.money = 0;
    this.dig = this.stun = this.calm = this.signal = this.beep = 0;
    this.digging = false;
    this.time = this.dayLen;
    this.tide = SAND.y0;
    this.items = [];
    this.holes = [];
    this.found = null;
    const put = (kind: ItemKind, y0: number, y1: number): void => {
      for (let i = 0; i < 80; i++) {
        const x = this.rng.range(60, 900); const y = this.rng.range(y0, y1);
        if (this.items.some((q) => Math.hypot(q.x - x, q.y - y) < 74)) continue;
        this.items.push({ kind, x, y, deep: this.rng.range(0.55, 1), dug: false });
        return;
      }
    };
    // Đồ quý nằm gần mép nước, nơi thuỷ triều nuốt trước
    if (this.day >= 2 && this.rng.next() < 0.55) put('vuong', 90, 150);
    for (let i = 0; i < 2 + Math.floor(this.day / 3); i++) put('dongho', 90, 210);
    for (let i = 0; i < 3 + Math.floor(this.day / 2); i++) put('nhan', 110, 290);
    for (let i = 0; i < 5; i++) put('bac', 170, 385);
    for (let i = 0; i < 1 + Math.min(4, this.day); i++) put('lon', 120, 385);
    for (let i = 0; i < 3 + Math.min(5, this.day); i++) put(this.rng.next() < 0.5 ? 'dinh' : 'nap', 110, 385);
    if (this.day >= 2) put('neo', 110, 320);
    this.crabs = Array.from({ length: Math.min(3, this.day) }, () => ({ x: this.rng.range(80, 880), y: this.rng.range(110, 330), vx: 0, vy: 0, turn: 0 }));
    this.hud('day', this.day);
    this.money = 0;
    this.pay(0);
  }

  private pay(n: number): void {
    this.money += n;
    if (n) this.addScore(n);
    this.hud('money', `${this.money}/${this.quota}`);
  }

  /** Độ lệch tần số do một món gây ra, giảm nhanh theo khoảng cách. */
  pullOf(q: Item): number { return (ITEMS[q.kind].pull * q.deep) / (1 + (Math.hypot(q.x - this.x, q.y - this.y) / (this.coil * 0.5)) ** 4); }
  /** Tần số máy dò lệch bao nhiêu héc so với lúc không có kim loại. */
  get shift(): number { return Math.round(this.signal * 400); }

  protected step(dt: number, input: Input): void {
    this.time -= dt;
    this.hud('time', `${Math.max(0, Math.ceil(this.time))} s`);
    if (this.time < 8 && Math.floor(this.time) !== Math.floor(this.time + dt)) this.sfx('tick', 0.8);
    this.stun = Math.max(0, this.stun - dt);
    this.calm = Math.max(0, this.calm - dt);
    if (this.found) { this.found.life -= dt; if (this.found.life <= 0) this.found = null; }
    const k = 1 - Math.max(0, this.time) / this.dayLen;
    this.tide = SAND.y0 + Math.max(0, k - 0.16) * 1.19 * (SAND.y1 - SAND.y0 - 30);
    this.move(dt, input);
    this.crabStep(dt);
    this.listen(dt);
    this.shovelStep(dt, input);
    if (this.time <= 0) this.evening();
  }

  private move(dt: number, input: Input): void {
    if (input.usingPointer) { this.px = input.x; this.py = input.y; } else if (input.moveX || input.moveY) { this.px = this.x + input.moveX * 60; this.py = this.y + input.moveY * 60; } else { this.px = this.x; this.py = this.y; }
    if (this.stun <= 0 && !this.digging) {
      const dx = this.px - this.x; const dy = this.py - this.y; const d = Math.hypot(dx, dy);
      const wet = this.y < this.tide + 12;
      const m = Math.min(d, this.walk * (wet ? 0.55 : 1) * dt);
      if (d > 5) { this.x += (dx / d) * m; this.y += (dy / d) * m; }
    }
    this.x = clamp(this.x, SAND.x0, SAND.x1);
    // Sóng đẩy người dần về phía bờ
    this.y = clamp(this.y, Math.max(SAND.y0 + 10, this.tide - 6), SAND.y1);
  }

  private crabStep(dt: number): void {
    for (const c of this.crabs) {
      c.turn -= dt;
      if (c.turn <= 0) { const a = this.rng.range(0, 6.28); const v = this.rng.next() < 0.3 ? 0 : 52 + this.day * 4; c.vx = Math.cos(a) * v; c.vy = Math.sin(a) * v * 0.5; c.turn = this.rng.range(0.6, 1.8); }
      c.x = clamp(c.x + c.vx * dt, 40, 920);
      c.y = clamp(c.y + c.vy * dt, Math.min(380, this.tide + 24), 384);
      if (this.calm <= 0 && Math.hypot(c.x - this.x, c.y - this.y) < 21) {
        this.stun = 0.8;
        this.calm = 4;
        this.dig = 0;
        c.turn = 1.5; c.vx = Math.sign(c.x - this.x || 1) * 120; c.vy = 0;
        this.fx('float', this.x, this.y - 46, { text: 'Cua kẹp!', tone: 'bad', size: 26 });
        this.fx('shake', 0, 0, { n: 8 });
        this.sfx('hit');
      }
    }
  }

  private listen(dt: number): void {
    let top = 0;
    for (const q of this.items) { if (q.dug || q.y < this.tide - 4) continue; const p = this.pullOf(q); if (Math.abs(p) > Math.abs(top)) top = p; }
    this.signal += (top - this.signal) * Math.min(1, dt * 14);
    const s = Math.abs(this.signal);
    this.beep -= dt;
    if (s < 0.05) { this.tone(0, 0); return; }
    // Bíp càng dồn khi càng gần. Tiếng cao là vàng bạc, tiếng trầm là sắt
    if (this.beep <= 0) this.beep = 0.52 - Math.min(0.42, s * 0.48);
    const on = this.beep > 0.05;
    this.tone(on ? (this.signal > 0 ? 520 + s * 420 : 230 - Math.min(110, s * 90)) : 0, on ? 0.16 : 0);
  }

  private shovelStep(dt: number, input: Input): void {
    this.digging = input.btnDown && this.stun <= 0 && this.y > this.tide;
    if (!this.digging) { this.dig = Math.max(0, this.dig - dt * 3); return; }
    this.dig += dt * 1.25 * this.shovel;
    if (this.tick % 12 === 0) this.sfx('land', 1.5);
    if (this.dig < 1) return;
    this.dig = 0;
    const q = this.items.filter((z) => !z.dug && Math.hypot(z.x - this.x, z.y - this.y) < 34).sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0];
    this.holes.push({ x: this.x, y: this.y, good: Boolean(q) });
    if (!q) { this.fx('float', this.x, this.y - 44, { text: 'Hố rỗng', tone: 'info', size: 21 }); this.sfx('error'); return; }
    q.dug = true;
    const it = ITEMS[q.kind];
    this.found = { kind: q.kind, life: 1.3 };
    const v = Math.round(it.worth * (1 + (this.day - 1) * 0.12));
    this.pay(v);
    const good = it.worth >= 40;
    if (good) this.bag += 1;
    this.fx('float', this.x, this.y - 62, { text: `${it.name} +${v}`, tone: good ? 'gold' : 'info', size: good ? 27 : 20 });
    this.fx('burst', this.x, this.y, { tone: good ? 'gold' : 'info', n: good ? 24 : 8 });
    this.sfx(good ? (it.worth > 100 ? 'win' : 'perfect') : 'clank', 1);
  }

  private evening(): void {
    this.tone(0, 0);
    if (this.money < this.quota) {
      this.fx('shake', 0, 0, { n: 8 });
      this.end('Nước lên hết bãi rồi', [`Trụ được ${this.day - 1} ngày, đào được ${this.bag} món quý`, `Ngày cuối thiếu ${this.quota - this.money} đồng tiền thuê máy`, 'Mẹo: kim lệch trái là sắt, bỏ qua. Đi sát mép nước trước, về bờ sau'], this.day >= 6);
      return;
    }
    const extra = Math.round((this.money - this.quota) * 0.25);
    if (extra) this.addScore(extra);
    this.day += 1;
    this.sfx('win');
    this.ask(`Hết ngày ${this.day - 1}: đủ tiền thuê máy`, `Ngày mai cần ${this.quota} đồng. Nâng cấp một thứ`, [
      { icon: '📡', title: 'Cuộn dây to', desc: 'Nghe được từ xa hơn 22%' },
      { icon: '⛏️', title: 'Xẻng thép', desc: 'Đào nhanh hơn 40%' },
      { icon: '👟', title: 'Giày đi cát', desc: 'Đi nhanh hơn 18%' },
    ], (i) => { if (i === 0) this.coil *= 1.22; else if (i === 1) this.shovel += 0.4; else this.walk *= 1.18; this.newDay(); });
  }

  debug(): Record<string, unknown> {
    return { day: this.day, money: this.money, bag: this.bag, signal: +this.signal.toFixed(2), time: Math.round(this.time) };
  }
}
