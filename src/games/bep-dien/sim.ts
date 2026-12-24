import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

/** Mỗi món cần một lượng điện năng (Wh) và chịu được công suất tối đa (W). Trong game 1 giây tính là 1 phút. */
export interface Dish { key: string; name: string; E: number; max: number; pay: number; day: number }
export const DISHES: Dish[] = [
  { key: 'trung', name: 'Trứng ốp', E: 60, max: 1000, pay: 20, day: 1 },
  { key: 'canh', name: 'Canh rau', E: 150, max: 2000, pay: 30, day: 1 },
  { key: 'com', name: 'Cơm trắng', E: 130, max: 1000, pay: 30, day: 2 },
  { key: 'thit', name: 'Thịt nướng', E: 200, max: 2000, pay: 45, day: 3 },
  { key: 'pho', name: 'Nước phở', E: 150, max: 500, pay: 60, day: 4 },
];
export const POWERS = [0, 500, 1000, 2000];
export const SX = [150, 360, 570, 780];
export interface Pot { dish: Dish | null; e: number; p: number; smoke: number; flash: number }
export interface Order { dish: Dish; wait: number; max: number }

/** Bếp Điện: điện năng = công suất × thời gian. Canh bốn bếp cho đủ Wh mà không nhảy aptomat. */
export class BepDienSim extends Sim {
  pots: Pot[] = [];
  orders: Order[] = [];
  hearts = 5;
  combo = 0;
  served = 0;
  day = 1;
  left = 8;
  limit = 3500;
  /** Aptomat nóng dần khi quá tải, đầy thì nhảy. */
  trip = 0;
  dark = 0;
  tol = 0.16;
  save = 0;
  kwh = 0;
  sel = 0;
  row = 0;
  kb = false;
  private next = 0;

  protected init(): void {
    this.pots = SX.map(() => ({ dish: null, e: 0, p: 0, smoke: 0, flash: 0 }));
    this.orders = [];
    this.hearts = 5;
    this.combo = this.served = 0;
    this.day = 1;
    this.left = 8;
    this.limit = 3500;
    this.trip = this.dark = this.kwh = this.save = 0;
    this.tol = 0.16;
    this.sel = this.row = 0;
    this.kb = false;
    this.next = 0.4;
    this.hud('hearts', '♥♥♥♥♥');
    this.hud('day', 1);
    this.hud('combo', 'x1');
    this.hud('kwh', '0 kWh');
  }

  get load(): number { return this.pots.reduce((a, q) => a + q.p, 0); }
  get mult(): number { return Math.min(5, 1 + Math.floor(this.combo / 4)); }
  /** Vùng chín tới, tính theo phần của điện năng cần. */
  ripe(q: Pot): 'song' | 'chin' | 'khet' { const u = q.dish ? q.e / q.dish.E : 0; return u < 1 ? 'song' : u <= 1 + this.tol ? 'chin' : 'khet'; }

  protected step(dt: number, input: Input): void {
    this.arrive(dt);
    this.hands(input);
    this.cook(dt);
  }

  private arrive(dt: number): void {
    this.next -= dt;
    if (this.next <= 0 && this.left > 0 && this.orders.length < 5) {
      const pool = DISHES.filter((d) => d.day <= this.day);
      const fresh = pool.filter((d) => d.day === this.day);
      const first = this.day > 1 && this.left === 8 + Math.min(6, this.day) && fresh.length > 0;
      const from = first ? fresh : pool;
      const dish = from[this.rng.int(0, from.length)];
      const max = Math.max(18, 37 - this.day * 1.9);
      this.orders.push({ dish, wait: max, max });
      this.left -= 1;
      this.next = this.served + this.pots.length < 2 ? 2.5 : Math.max(1.5, 4.3 - this.day * 0.4) * this.rng.range(0.7, 1.3);
      this.sfx('pickup', 0.9);
    }
    for (const o of this.orders) o.wait -= dt;
    const gone = this.orders.filter((o) => o.wait <= 0);
    if (gone.length) {
      this.orders = this.orders.filter((o) => o.wait > 0);
      for (const o of gone) this.hurt(`Khách bỏ về: ${o.dish.name}`, 480, 130);
    }
  }

  /** Bấm bếp trống để đặt món đầu hàng, bấm nồi để dọn món, bấm một trong bốn nút để chọn công suất. */
  tap(x: number, y: number): void {
    const i = SX.findIndex((q) => Math.abs(x - q) < 100);
    if (i < 0) return;
    if (y > 396) {
      const k = Math.floor((x - (SX[i] - 92)) / 46);
      this.power(i, Math.max(0, Math.min(3, k)));
    } else if (y > 170) this.touch(i);
  }

  power(i: number, k: number): void {
    if (this.dark > 0) { this.sfx('error'); return; }
    this.pots[i].p = POWERS[k];
    this.sfx('click', 0.8 + k * 0.15);
  }

  touch(i: number): void {
    const q = this.pots[i];
    if (!q.dish) {
      const o = this.orders.shift();
      if (!o) { this.sfx('tick', 0.7); return; }
      q.dish = o.dish;
      q.e = 0;
      q.smoke = 0;
      this.sfx('land', 1.1);
      return;
    }
    const d = q.dish;
    const u = q.e / d.E;
    if (u < 1) { if (u > 0.05) this.fx('float', SX[i], 210, { text: `Còn sống, mới ${Math.floor(u * 100)}%`, tone: 'info', size: 20 }); this.sfx('tick', 0.6); return; }
    const nice = u <= 1 + this.tol * 0.5;
    const ok = u <= 1 + this.tol;
    q.dish = null;
    q.p = 0;
    q.flash = 1;
    if (!ok) { this.combo = 0; this.hud('combo', 'x1'); this.addScore(5); this.fx('float', SX[i], 210, { text: 'Hơi khét +5', tone: 'bad', size: 24 }); this.sfx('hit'); }
    else {
      this.combo += 1;
      const pts = Math.round(d.pay * (nice ? 1.5 : 1)) * this.mult;
      this.addScore(pts);
      this.fx('float', SX[i], 210, { text: nice ? `Vừa chín tới! +${pts}` : `Ngon +${pts}`, tone: nice ? 'gold' : 'good', size: 26 });
      this.fx('burst', SX[i], 270, { tone: nice ? 'gold' : 'good', n: 14 });
      this.sfx(nice ? 'perfect' : 'good', 0.9 + this.mult * 0.05);
      this.hud('combo', `x${this.mult}`);
    }
    this.served += 1;
    this.check();
  }

  private hands(input: Input): void {
    this.kb = !input.usingPointer;
    if (input.ptrPressed) { this.tap(input.x, input.y); return; }
    for (const k of input.keys) {
      if (k === 'ArrowLeft') this.sel = (this.sel + 3) % 4;
      if (k === 'ArrowRight') this.sel = (this.sel + 1) % 4;
      const lv = POWERS.indexOf(this.pots[this.sel].p);
      if (k === 'ArrowUp' && lv < 3) this.power(this.sel, lv + 1);
      if (k === 'ArrowDown' && lv > 0) this.power(this.sel, lv - 1);
    }
    if (this.kb && input.btnPressed) this.touch(this.sel);
  }

  private cook(dt: number): void {
    const load = this.load;
    if (this.dark > 0) {
      this.dark -= dt;
      if (this.dark <= 0) this.sfx('power', 0.8);
    } else if (load > this.limit) {
      this.trip += (dt * (load - this.limit)) / 900;
      if (this.tick % 14 === 0) this.sfx('tick', 1.7);
      if (this.trip >= 1) {
        this.trip = 0;
        this.dark = 3;
        this.combo = 0;
        for (const q of this.pots) q.p = 0;
        this.hud('combo', 'x1');
        this.fx('flash', 0, 0, { tone: 'bad' });
        this.fx('float', 480, 150, { text: 'Nhảy aptomat!', tone: 'bad', size: 36 });
        this.sfx('boom', 0.8);
      }
    } else this.trip = Math.max(0, this.trip - dt * 0.7);
    this.pots.forEach((q, i) => {
      q.flash = Math.max(0, q.flash - dt * 2);
      this.kwh += (q.p * dt) / 60 / 1000;
      if (!q.dish) return;
      const was = this.ripe(q);
      // P (W) × t (phút) / 60 = điện năng tính bằng Wh
      q.e += (q.p * dt) / 60 * (1 + this.save);
      if (q.p === 0 && q.e < q.dish.E) q.e = Math.max(0, q.e - (30 * dt) / 60);
      if (was === 'song' && this.ripe(q) === 'chin') this.sfx('coin', 1.3);
      // Lửa to quá sức chịu của món thì bén nồi
      if (q.p > q.dish.max) q.smoke += dt / 1.1;
      else q.smoke = Math.max(0, q.smoke - dt * 0.6);
      if (q.smoke > 0.35 && this.tick % 20 === 0) this.sfx('tick', 0.5);
      if (q.smoke >= 1 || q.e > q.dish.E * 1.75) { q.dish = null; q.p = 0; this.served += 1; this.hurt('Cháy khét!', SX[i], 230); this.check(); }
    });
    this.hud('kwh', `${this.kwh.toFixed(2).replace('.', ',')} kWh`);
  }

  private hurt(text: string, x: number, y: number): void {
    this.hearts -= 1;
    this.combo = 0;
    this.hud('combo', 'x1');
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', x, y, { text, tone: 'bad', size: 26 });
    this.fx('shake', 0, 0, { n: 6 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Quán đóng cửa', [`Nấu ${this.served} món, dùng hết ${this.kwh.toFixed(2).replace('.', ',')} kWh`, 'Mẹo: 1000 W trong 6 phút cũng tốn đúng 100 Wh như 2000 W trong 3 phút'], this.day > 5);
  }

  private check(): void {
    if (this.phase !== 'playing' || this.left > 0 || this.orders.length || this.pots.some((q) => q.dish)) return;
    this.day += 1;
    this.left = 8 + Math.min(6, this.day);
    this.next = 1;
    this.addScore(50 * this.day);
    this.hud('day', this.day);
    this.sfx('win');
    const fresh = DISHES.find((d) => d.day === this.day);
    this.ask(`Hết ngày ${this.day - 1}`, fresh ? `Mai có món mới: ${fresh.name}, tối đa ${fresh.max} W` : 'Khách đang đông dần', [
      { icon: '🔌', title: 'Aptomat to hơn', desc: 'Chịu thêm 700 W trước khi nhảy' },
      { icon: '🍲', title: 'Nồi đáy dày', desc: 'Vùng chín tới rộng hơn' },
      { icon: '♥', title: 'Mời khách trà', desc: 'Thêm một mạng, bếp đun nhanh hơn 6%' },
    ], (i) => {
      if (i === 0) this.limit += 700;
      else if (i === 1) this.tol += 0.05;
      else { this.save += 0.06; if (this.hearts < 5) this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
    });
  }

  debug(): Record<string, unknown> {
    return { day: this.day, served: this.served, hearts: this.hearts, load: this.load, kwh: +this.kwh.toFixed(2), combo: this.combo };
  }
}
