import { Sim } from '../../core/sim';
import { type Input, vn } from '../../core/types';

export interface Device { id: string; name: string; watt: number; secs: number; x: number; y: number }
/** Vị trí tâm phòng của từng món trong ngôi nhà cắt đôi, công suất ghi như trên nhãn đồ thật. */
export const DEVICES: Device[] = [
  { id: 'den', name: 'Đèn chùm', watt: 100, secs: 6, x: 156, y: 158 },
  { id: 'tv', name: 'Ti vi', watt: 150, secs: 6, x: 372, y: 158 },
  { id: 'say', name: 'Máy sấy tóc', watt: 1200, secs: 3.5, x: 588, y: 158 },
  { id: 'lanh', name: 'Điều hoà', watt: 900, secs: 6, x: 804, y: 158 },
  { id: 'loa', name: 'Loa karaoke', watt: 300, secs: 6, x: 156, y: 352 },
  { id: 'am', name: 'Ấm nước', watt: 1500, secs: 3.5, x: 372, y: 352 },
  { id: 'com', name: 'Nồi cơm', watt: 700, secs: 5, x: 588, y: 352 },
  { id: 'vi', name: 'Lò vi sóng', watt: 1000, secs: 3.5, x: 804, y: 352 },
];
export interface Want { need: number; total: number; wait: number; max: number; face: number }

/** Bật tắt đồ điện cho khách mà tổng công suất không vượt quá cầu dao. */
export class DemTiecSim extends Sim {
  on: boolean[] = [];
  wants: (Want | null)[] = [];
  watt: number[] = [];
  speed: number[] = [];
  base = 2200;
  /** Giây còn lại của đợt điện yếu giờ cao điểm. */
  sag = 0;
  stars = 5;
  heat = 0;
  dark = 0;
  hour = 1;
  left = 45;
  served = 0;
  energy = 0;
  bonus = 0;
  combo = 0;
  fridge = 0;
  sel = 0;
  private spawnT = 0;
  private fridgeT = 0;
  private sagT = 0;
  private thick = 1;

  protected init(): void {
    this.on = DEVICES.map(() => false);
    this.wants = DEVICES.map(() => null);
    this.watt = DEVICES.map((d) => d.watt);
    this.speed = DEVICES.map(() => 1);
    this.base = 2200;
    this.sag = 0;
    this.sagT = 16;
    this.stars = 5;
    this.heat = this.dark = this.served = this.energy = this.combo = this.fridge = this.bonus = 0;
    this.hour = 1;
    this.left = 40;
    this.spawnT = 0.6;
    this.fridgeT = 20;
    this.thick = 1;
    this.sel = 0;
    this.hud('stars', '★★★★★');
    this.hud('hour', '7 giờ tối');
    this.hud('served', 0);
  }

  /** Giờ cao điểm lưới yếu, chỉ được dùng hai phần ba. */
  get limit(): number { return this.sag > 0 ? Math.round((this.base * 0.68) / 100) * 100 : this.base; }
  get load(): number { return this.fridge + this.on.reduce((q, v, i) => q + (v ? this.watt[i] : 0), 0); }

  private lose(text: string, x: number, y: number): void {
    this.stars -= 1;
    this.combo = 0;
    this.hud('stars', '★'.repeat(Math.max(0, this.stars)) + '☆'.repeat(5 - Math.max(0, this.stars)));
    this.fx('float', x, y, { text, tone: 'bad', size: 26 });
    this.sfx('hit');
    if (this.stars <= 0) this.end('Tiệc tan sớm', [`Phục vụ ${this.served} lượt khách`, `Cả buổi dùng hết ${vn(this.energy / 3600, 2)} kWh điện`], this.hour >= 5);
  }

  private spawn(): void {
    // Không gọi món mà riêng nó đã quá sức cầu dao, và để lại ít nhất vài món trống
    const free = DEVICES.map((_, i) => i).filter((i) => !this.wants[i]);
    const open = DEVICES.length - free.length;
    if (!free.length || open >= Math.min(8, 2 + this.hour)) return;
    const light = this.hour === 1 && this.served < 3;
    const pool = light ? free.filter((i) => this.watt[i] <= 900) : free;
    const i = (pool.length ? pool : free)[this.rng.int(0, (pool.length ? pool : free).length)];
    const need = DEVICES[i].secs / this.speed[i];
    const max = need + Math.max(4.5, 14 - this.hour * 1.1) + this.rng.range(0, 3);
    this.wants[i] = { need, total: need, wait: max, max, face: this.rng.int(0, 5) };
    this.sfx('pickup', 0.8 + this.rng.next() * 0.4);
  }

  private toggle(i: number): void {
    if (this.dark > 0) return;
    this.on[i] = !this.on[i];
    this.sel = i;
    this.sfx(this.on[i] ? 'power' : 'tick', this.on[i] ? 1 : 0.7);
    if (this.on[i] && !this.wants[i]) this.fx('float', DEVICES[i].x, DEVICES[i].y - 40, { text: 'Có ai cần đâu, phí điện', tone: 'gold', size: 20 });
  }

  private trip(): void {
    this.dark = 3;
    this.heat = 0;
    this.on.fill(false);
    this.fx('flash', 480, 270, { tone: 'bad' });
    this.fx('shake', 0, 0, { n: 16 });
    this.sfx('boom');
    this.sfx('zap', 0.5);
    this.lose('Quá tải! Cầu dao nhảy, tối om', 480, 260);
  }

  private nextHour(): void {
    this.hour += 1;
    this.left = 40;
    this.sag = 0;
    this.sagT = this.rng.range(9, 16);
    this.addScore(200);
    this.wants.fill(null);
    this.on.fill(false);
    this.heat = 0;
    const cut = (i: number, k: number): void => { this.watt[i] = Math.round((this.watt[i] * k) / 10) * 10; };
    const heavy = [2, 3, 5, 7, 6].sort((a, b) => this.watt[b] - this.watt[a])[0];
    const pool = [
      { icon: '🔌', title: 'Dây to, cầu dao to', desc: `Giới hạn từ ${this.base.toLocaleString('vi-VN')} lên ${(this.base + 400).toLocaleString('vi-VN')} W`, run: () => { this.base += 400; } },
      { icon: '❄️', title: `${DEVICES[heavy].name} đời mới`, desc: 'Công suất giảm còn hai phần ba', run: () => cut(heavy, 0.67) },
      { icon: '⚡', title: 'Ấm nước siêu tốc', desc: 'Đun xong nhanh gấp đôi, công suất giữ nguyên', run: () => { this.speed[5] *= 2; } },
      { icon: '🧊', title: 'Cầu dao chịu nóng', desc: 'Chịu quá tải lâu gấp rưỡi mới nhảy', run: () => { this.thick *= 1.5; } },
      { icon: '💡', title: 'Đèn LED, ti vi mỏng', desc: 'Đèn chùm, ti vi, loa tốn điện bằng một nửa', run: () => { for (const i of [0, 1, 4]) cut(i, 0.5); } },
      { icon: '🍰', title: 'Mời khách ăn bánh', desc: 'Lấy lại một sao', run: () => { this.stars = Math.min(5, this.stars + 1); } },
    ];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = this.rng.int(0, i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const opts = pool.slice(0, 3);
    this.ask(`${6 + this.hour} giờ tối, khách tới đông hơn`, 'Chọn một món cho nhà mình', opts.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => {
      opts[i].run();
      this.spawnT = 0.5;
      this.hud('hour', `${6 + this.hour} giờ tối`);
      this.hud('stars', '★'.repeat(this.stars) + '☆'.repeat(5 - this.stars));
    });
  }

  protected step(dt: number, input: Input): void {
    if (this.dark > 0) this.dark = Math.max(0, this.dark - dt);
    if (input.ptrPressed) {
      const i = DEVICES.findIndex((d) => Math.abs(input.x - d.x) < 104 && Math.abs(input.y - d.y) < 92);
      if (i >= 0) this.toggle(i);
    }
    for (const k of input.keys) {
      const n = /^Digit([1-8])$/.exec(k);
      if (n) this.toggle(Number(n[1]) - 1);
    }
    this.fridgeT -= dt;
    if (this.fridgeT <= 0) {
      this.fridge = this.fridge ? 0 : 200;
      this.fridgeT = this.fridge ? 6 : this.rng.range(9, 15);
      if (this.fridge) this.fx('float', 480, 470, { text: 'Tủ lạnh tự chạy: +200 W', tone: 'info', size: 22 });
    }
    this.sag = Math.max(0, this.sag - dt);
    if (this.hour >= 3) this.sagT -= dt;
    if (this.sagT <= 0) {
      this.sag = 7;
      this.sagT = this.rng.range(16, 24);
      this.fx('float', 480, 440, { text: 'Giờ cao điểm! Lưới điện yếu, tắt bớt đi', tone: 'bad', size: 28 });
      this.sfx('error', 0.7);
    }
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawn();
      this.spawnT = Math.max(0.9, 3.7 - this.hour * 0.36) * this.rng.range(0.8, 1.2);
    }
    const load = this.load;
    this.energy += (load * dt) / 1000;
    if (load > this.limit) {
      const over = (load - this.limit) / this.limit;
      this.heat += (dt * (0.32 + over * 1.6)) / this.thick;
      if (Math.floor(this.t * 5) !== Math.floor((this.t - dt) * 5)) this.sfx('tick', 1.5 + this.heat);
      if (this.heat >= 1) {
        this.trip();
        return;
      }
    } else this.heat = Math.max(0, this.heat - dt * 0.4);
    for (let i = 0; i < DEVICES.length; i++) {
      const w = this.wants[i];
      if (!w) continue;
      const d = DEVICES[i];
      if (this.on[i]) w.need -= dt;
      else w.wait -= dt;
      if (w.need <= 0) {
        this.wants[i] = null;
        this.on[i] = false;
        this.served += 1;
        this.combo += 1;
        // Dùng sát mức cầu dao mà không quá thì được thưởng
        const tight = load > this.limit * 0.8 && load <= this.limit;
        const pts = Math.round((30 + (w.wait / w.max) * 40 + (tight ? 30 : 0)) * (1 + Math.min(10, this.combo) * 0.1));
        this.addScore(pts);
        this.hud('served', this.served);
        this.fx('float', d.x, d.y - 50, { text: `${tight ? 'Vừa khít! ' : ''}+${pts}`, tone: tight ? 'gold' : 'good', size: tight ? 28 : 24 });
        this.fx('burst', d.x, d.y, { tone: 'good', n: 12 });
        this.sfx(tight ? 'perfect' : 'good', 0.9 + Math.min(10, this.combo) * 0.04);
      } else if (w.wait <= 0) {
        this.wants[i] = null;
        this.on[i] = false;
        this.lose('Khách bỏ về!', d.x, d.y - 40);
        if (this.phase !== 'playing') return;
      }
    }
    this.left -= dt;
    if (this.left <= 0) this.nextHour();
  }

  debug(): Record<string, unknown> {
    return { load: this.load, limit: this.limit, heat: +this.heat.toFixed(2), stars: this.stars, hour: this.hour, served: this.served };
  }
}
