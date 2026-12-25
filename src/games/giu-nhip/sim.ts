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
/** Nốt đặt trên đường dự báo: lúc nó trôi tới cột nguồn mà phát vừa khớp thì bắt được. got: 0 chưa tới, 1 bắt được, 2 hụt. */
export interface Note { at: number; got: 0 | 1 | 2; big: boolean }
export const TOL = 26;
export interface Ev { at: number; end: number; name: string; dem: number; sun: number }
/** Một ca trực 24 giờ trong chế độ nghề điều độ. Thời gian tính bằng giờ trong ngày. */
export interface Shift {
  /** Mỗi giờ trong ngày dài bao nhiêu giây chơi. */
  hour: number; peak: number; load: readonly number[]; sun: number; wind: number; gust: number; clouds: number; rain: number; lake: number;
  events: { from: number; to: number; name: string; dem?: number; sun?: number; wind?: number }[];
  faults: { h: number; i: number; len: number }[];
  tops: [number, number, number]; ramps: [number, number, number]; drain: number; gov: number; band: number; store: number; inertia: number; ahead: number; hearts: number; level: number;
  price: number; cost: [number, number, number]; bonus: number; tint: string; season: string;
  /** Hợp đồng mời chào đầu ca: thêm tải, đổi lấy tiền thưởng nếu không để mất điện. */
  offers: { icon: string; title: string; desc: string; from: number; to: number; dem: number; bonus: number }[];
}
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
  notes: Note[] = [];
  /** Số nốt bắt được liền nhau. */
  chain = 0;
  caught = 0;
  /** Sự cố: nhà máy `i` chỉ còn chạy được 35% công suất trong `left` giây. Không có trong dự báo. */
  fault: { i: number; left: number } | null = null;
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
  /** Tầm bám của cần gạt (MW), và cần có đang bám không. */
  get snap(): number { return Math.max(24, 51 - this.day * 3) + this.cling; }
  stuck = false;
  shift: Shift | null = null;
  tops: [number, number, number] = [500, 300, 200];
  ahead = AHEAD;
  /** Tiền lãi trong ca, đơn vị tỉ đồng, số tròn cho dễ chơi. */
  profit = 0;
  sold = 0;
  spent = 0;
  green = 0;
  outs = 0;
  private faultAt = 0;
  private bonus = 0;
  private drain = 1;
  private nextEv = 0;
  private nextNote = 0;
  private nextFault = 0;
  private cling = 0;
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
    this.notes = [];
    this.chain = this.caught = 0;
    this.nextNote = 4;
    this.nextFault = 46;
    this.fault = null;
    this.cling = 0;
    this.warn = this.streak = this.ang = 0;
    this.inertia = this.rain = 1;
    this.ramps = [1, 1, 1];
    this.band = 0.5;
    this.smooth = 0;
    this.gov = 28;
    this.stuck = false;
    this.nextEv = 10;
    this.scoreAcc = this.praise = 0;
    this.grab = false;
    this.tops = [500, 300, 200];
    this.ahead = AHEAD;
    this.drain = 1;
    this.profit = this.sold = this.spent = this.green = this.outs = this.faultAt = this.bonus = 0;
    if (this.shift) { this.clockIn(this.shift); return; }
    this.hud('hearts', '♥♥♥♥');
    this.hud('day', 1);
    this.hud('combo', 'x1');
  }

  private clockIn(q: Shift): void {
    this.tops = [...q.tops];
    this.ramps = [...q.ramps];
    this.ahead = q.ahead;
    this.gov = q.gov;
    this.band = q.band;
    this.inertia = q.inertia;
    this.rain = q.rain;
    this.lake = q.lake;
    this.hearts = q.hearts;
    this.day = q.level;
    this.drain = q.drain;
    this.nextEv = this.nextFault = 1e9;
    this.events = q.events.map((e) => ({ at: e.from * q.hour, end: e.to * q.hour, name: e.name, dem: (e.dem ?? 0) - (e.wind ?? 0), sun: e.sun ?? 0 }));
    const n = this.net(0);
    this.out = [Math.min(q.tops[0], n * 0.85), Math.min(q.tops[1], n - Math.min(q.tops[0], n * 0.85)), 0];
    this.want = [...this.out];
    this.hud('hearts', '♥'.repeat(this.hearts));
    this.hud('clock', '0 giờ'); this.hud('profit', '0'); this.hud('green', '100%'); this.hud('lake', `${Math.round(this.lake)}%`);
    if (q.offers.length) this.ask('Hợp đồng hôm nay', 'Tiền thưởng chỉ được trả khi cả ca không mất điện lần nào.', q.offers.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => {
      const o = q.offers[i];
      if (o.dem) this.events.push({ at: o.from * q.hour, end: o.to * q.hour, name: o.title, dem: o.dem, sun: 0 });
      this.bonus = o.bonus;
    });
  }
  /** Giờ trong ngày của ca trực. */
  clock(t = this.t): number { return this.shift ? t / this.shift.hour : 0; }
  /** Tải trong ngày nội suy từ 24 mốc giờ, cộng rung nhẹ cho giống thật. */
  private daily(q: Shift, t: number): number {
    const h = clamp(this.clock(t), 0, 24); const i = Math.min(23, Math.floor(h)); const a = q.load[i]; const b = q.load[(i + 1) % 24]; const u = h - i;
    return q.peak * (a + (b - a) * u * u * (3 - 2 * u)) + (8 + q.level * 2.4) * Math.sin(t * 0.55) + (5 + q.level * 1.8) * Math.sin(t * 1.13 + 2);
  }
  /** Điện gió lúc mạnh lúc yếu, vẫn dự báo được. */
  windAt(t: number): number { const q = this.shift; return q ? q.wind * clamp(0.55 + q.gust * (0.3 * Math.sin(t * 0.13 + q.level) + 0.2 * Math.sin(t * 0.31)), 0.05, 1) : 0; }
  sunAt(t: number): number { const q = this.shift; if (!q) return 0; const h = this.clock(t); return h < 6 || h > 18 ? 0 : q.sun * Math.sin(((h - 6) / 12) * Math.PI) * (1 - q.clouds * (0.5 + 0.5 * Math.sin(t * 0.27))); }
  /** Giá bán: giờ cao điểm 17 đến 20 giờ đắt hơn. */
  priceAt(h: number): number { return (this.shift?.price ?? 0) * (h >= 17 && h < 20 ? 1.45 : h < 5 ? 0.75 : 1); }

  private books(q: Shift, dt: number): void {
    const hrs = dt / q.hour;
    const ok = Math.abs(this.f - 50) < this.band;
    if (ok) this.green += dt;
    const got = Math.min(this.supply, this.net(this.t)) + this.sunAt(this.t) + this.windAt(this.t) - this.storeAt(this.t);
    this.sold += (got * hrs * this.priceAt(this.clock()) * (ok ? 1 : 0.6)) / 1000;
    this.spent += (this.out.reduce((a, p, i) => a + p * q.cost[i], 0) * hrs) / 1000;
    this.profit = this.sold - this.spent - this.outs * 1.5;
    this.hud('clock', `${Math.floor(this.clock())} giờ`);
    this.hud('profit', this.profit.toFixed(1).replace('.', ','));
    this.hud('green', `${Math.round((this.green / Math.max(0.1, this.t)) * 100)}%`);
    const next = q.faults[this.faultAt];
    if (next && this.clock() >= next.h && !this.fault) { this.faultAt += 1; this.break(next.i, next.len); }
    if (this.clock() >= 24) this.clockOut(q);
  }
  private clockOut(q: Shift): void {
    const pct = Math.round((this.green / this.t) * 100);
    const bonus = q.bonus + this.bonus;
    if (!this.outs) this.profit += bonus;
    this.setScore(Math.max(0, this.profit) * 10);
    this.end('Hết ca, bàn giao!', [`Tần số trong vùng xanh ${pct}% thời gian, mất điện ${this.outs} lần`, `Bán điện ${this.sold.toFixed(1).replace('.', ',')} tỉ, chi nhiên liệu ${this.spent.toFixed(1).replace('.', ',')} tỉ${this.outs ? `, phạt ${(this.outs * 1.5).toFixed(1).replace('.', ',')} tỉ` : ''}`, ...(bonus ? [this.outs ? 'Lỡ hợp đồng vì để mất điện' : `Thưởng hợp đồng ${bonus.toFixed(1).replace('.', ',')} tỉ`] : [])], true);
  }

  /** Tải và nắng tại thời điểm t, biết trước được nên vẽ thành đường dự báo. */
  demand(t: number): number {
    if (this.shift) return this.daily(this.shift, t) + this.ev(t, 'dem');
    const base = 300 + 24 * Math.sin(t * 0.21) + 34 * Math.sin(t * 0.083 + 1) - 28.6 + Math.min(150, t * 0.42) + Math.min(20, t * 0.2) * Math.sin(t * 0.62);
    return base + this.ev(t, 'dem');
  }
  sun(t: number): number { if (this.shift) return Math.max(0, this.sunAt(t) + this.ev(t, 'sun') + this.windAt(t)); return Math.max(0, 40 * Math.sin(t * 0.1) ** 2 * Math.min(1, t / 20) + this.ev(t, 'sun')); }
  private ev(t: number, k: 'dem' | 'sun'): number {
    let q = 0;
    for (const e of this.events) if (t > e.at - 1.4 && t < e.end + 1.4) q += e[k] * clamp((t - e.at + 1.4) / 2.8, 0, 1) * clamp((e.end + 1.4 - t) / 2.8, 0, 1);
    return q;
  }
  /** Phần ba nhà máy phải gánh. */
  net(t: number): number { const n = this.demand(t) - this.sun(t); return this.shift ? Math.max(60, n + this.storeAt(t)) : n; }
  /** Kho pin lớn: nạp vào buổi trưa (dương), xả ra buổi tối (âm). */
  storeAt(t: number): number { const q = this.shift; if (!q?.store) return 0; const h = this.clock(t); const w = (a: number, b: number): number => clamp((h - a) / 0.8, 0, 1) * clamp((b - h) / 0.8, 0, 1); return q.store * (w(10, 14) - w(17.2, 21.2)); }
  get supply(): number { return this.out[0] + this.out[1] + this.out[2]; }
  get gap(): number { return this.supply - this.net(this.t); }

  private control(dt: number, input: Input): void {
    this.stuck = false;
    if (input.usingPointer) {
      if (input.btnPressed || input.ptrPressed) {
        const i = LX.findIndex((x) => Math.abs(x - input.x) < 92);
        this.grab = i >= 0 && input.y > 296;
        if (this.grab) { this.sel = i; this.sfx('click'); }
      }
      if (!input.btnDown && !input.ptrDown) this.grab = false;
      if (this.grab) this.set(this.sel, ((LY1 - input.y) / (LY1 - LY0)) * this.tops[this.sel]);
    } else {
      for (const k of input.keys) {
        if (k === 'ArrowLeft' || k === 'KeyA') this.sel = Math.max(0, this.sel - 1);
        if (k === 'ArrowRight' || k === 'KeyD') this.sel = Math.min(2, this.sel + 1);
      }
      if (input.moveY) this.want[this.sel] = clamp(this.want[this.sel] - input.moveY * this.tops[this.sel] * 0.55 * dt, 0, this.tops[this.sel]);
      else if (this.t > 1) this.set(this.sel, this.want[this.sel]);
      if (input.btnPressed) this.sel = (this.sel + 1) % 3;
    }
  }
  /** Công suất lớn nhất nhà máy `i` phát được lúc này. */
  cap(i: number): number { return this.tops[i] * (this.fault?.i === i ? 0.35 : 1); }
  /** Cần đang kéo tới gần mức vừa đủ thì tự bám theo đường tải, để lệch tay vài điểm ảnh không thành lệch cả chục MW. */
  private set(i: number, v: number): void {
    const need = clamp(this.net(this.t + 0.1) - (this.supply - this.out[i]), 0, this.tops[i]);
    this.stuck = Math.abs(v - need) < this.snap;
    this.want[i] = this.stuck ? need : clamp(v, 0, this.tops[i]);
  }

  protected step(dt: number, input: Input): void {
    this.control(dt, input);
    if (!this.shift && this.t > this.nextEv - AHEAD) {
      const e = EVENTS[this.rng.int(0, EVENTS.length)];
      const k = Math.min(2.5, 0.55 + this.day * 0.14); const len = e.len * 0.85;
      this.events.push({ at: this.nextEv, end: this.nextEv + len, name: e.name, dem: e.dem * k, sun: e.sun * k });
      this.nextEv += len + this.rng.range(3.5, 6.5) * Math.max(0.4, 1.1 - this.day * 0.1);
    }
    while (this.nextNote < this.t + this.ahead) { this.notes.push({ at: this.nextNote, got: 0, big: false }); this.nextNote += Math.max(1.7, 2.7 - this.day * 0.12) * (this.rng.next() < 0.25 ? 0.6 : 1); }
    this.events = this.events.filter((e) => e.end + 3 > this.t);
    this.trouble(dt);
    PLANTS.forEach((p, i) => {
      const cap = p.k === 'nuoc' && this.lake <= 0 ? 0 : Math.min(this.want[i], this.cap(i));
      // Hỏng thì tụt nhanh, muốn tăng lại vẫn theo sức của từng nhà máy
      const r = (this.fault?.i === i && this.out[i] > this.cap(i) ? 130 : p.ramp * this.ramps[i]) * dt;
      this.out[i] += clamp(cap - this.out[i], -r, r);
    });
    this.lake = clamp(this.lake + dt * (2.1 * this.rain - (this.out[1] / 300) * 7.2 * this.drain), 0, 100);
    // Chênh công suất làm rôto nhanh lên hoặc chậm lại; tải tự giảm chút khi f tụt nên có phần tự hãm
    this.f += (Math.sign(this.gap) * Math.max(0, Math.abs(this.gap) - this.gov) * 0.005 / this.inertia - (this.f - 50) * 0.3) * dt;
    this.f = clamp(this.f, 47, 53);
    this.beat();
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
    if (this.shift) { this.books(this.shift, dt); this.hud('lake', `${Math.round(this.lake)}%`); return; }
    const d = 1 + Math.floor(this.t / 32);
    if (d > this.day) {
      this.day = d;
      this.hud('day', d);
      this.addScore(100);
      this.upgrade();
    }
    this.hud('lake', `${Math.round(this.lake)}%`);
  }

  private trouble(dt: number): void {
    if (this.fault) { this.fault.left -= dt; if (this.fault.left <= 0) { this.fx('float', LX[this.fault.i], 400, { text: 'Sửa xong!', tone: 'good', size: 24 }); this.sfx('good'); this.fault = null; } return; }
    if (this.t < this.nextFault) return;
    this.nextFault = this.t + Math.max(13, 25 - this.day * 1.5) + this.rng.range(0, 5);
    // Chỉ hỏng nhà máy đang chạy, và chỉ khi hai nhà máy kia gánh nổi
    const busy = [0, 1, 2].filter((i) => this.out[i] > this.tops[i] * 0.4 && !(i !== 1 && this.lake < 25));
    if (!busy.length) { this.nextFault = this.t + 3; return; }
    const i = busy[this.rng.int(0, busy.length)];
    this.break(i, Math.min(9, 5.5 + this.day * 0.4));
  }
  private break(i: number, left: number): void {
    this.fault = { i, left };
    this.fx('float', LX[i], 380, { text: ['Lò hơi hỏng!', 'Kẹt cửa nước!', 'Tua bin hỏng!'][i], tone: 'bad', size: 26 });
    this.fx('boom', LX[i], 330, { tone: 'bad', n: 18, size: 70 });
    this.fx('shake', 0, 0, { n: 8 });
    this.sfx('error', 0.7);
  }

  /** Nốt trôi tới cột nguồn: chênh dưới 26 MW là bắt được, tám nốt liền thì hồ được thêm nước. */
  private beat(): void {
    for (const q of this.notes) {
      if (q.got || q.at > this.t) continue;
      const off = Math.abs(this.gap);
      if (off > TOL) { q.got = 2; if (this.chain >= 3) this.fx('float', 190, 252, { text: 'Hụt nốt', tone: 'info', size: 18 }); this.chain = 0; continue; }
      q.got = 1; q.big = off < 10;
      this.chain += 1; this.caught += 1;
      const p = (q.big ? 20 : 12) * Math.min(5, 1 + Math.floor(this.chain / 4));
      this.addScore(p);
      this.fx('float', 190, 252 - (this.chain % 2) * 20, { text: q.big ? `Khớp chuẩn! +${p}` : `Khớp +${p}`, tone: q.big ? 'gold' : 'good', size: q.big ? 21 : 18 });
      this.sfx('coin', 0.7 + Math.min(1, (this.chain % 12) * 0.08));
      if (this.chain % 8 === 0) { this.lake = Math.min(100, this.lake + 8); this.fx('float', LX[1], 400, { text: 'Hồ thêm nước!', tone: 'info', size: 22 }); this.sfx('power', 1.1); }
    }
    this.notes = this.notes.filter((q) => q.at > this.t - 2.5);
  }

  private blackout(): void {
    this.hearts -= 1;
    this.outs += 1;
    this.warn = 0;
    this.streak = 0;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('boom', 770, 210, { text: this.f > 50 ? 'Quá nhanh, máy tự ngắt!' : 'Quá tải, một khu phố mất điện!', tone: 'bad', n: 34, size: 150 });
    this.sfx('boom');
    this.f = 50 + (this.f - 50) * 0.25;
    if (this.hearts <= 0 && this.shift) { this.setScore(0); this.end('Rã lưới, mất điện toàn tuyến', [`Trụ tới ${Math.floor(this.clock())} giờ`, 'Mẹo: nhìn đường dự báo, đẩy nhiệt điện lên trước cao điểm, để dành nước hồ cho lúc nhọn nhất']); return; }
    if (this.hearts <= 0) this.end('Rã lưới, tối om cả thành phố', [`Trực được ${this.day} ca, bắt được ${this.caught} nốt`, 'Mẹo: nhìn đường dự báo, đẩy nhiệt điện trước vài giây, chỗ nhọn để thuỷ điện lo'], this.day >= 5);
  }

  private upgrade(): void {
    const opts = [
      { icon: '🎡', title: 'Bánh đà nặng', desc: 'Rôto có quán tính lớn hơn, cần gạt bám đường tải từ xa hơn', run: () => { this.inertia *= 1.2; this.gov += 6; this.cling += 10; } },
      { icon: '🔥', title: 'Lò hơi mới', desc: 'Nhiệt điện đổi công suất nhanh gấp rưỡi', run: () => { this.ramps[0] *= 1.5; } },
      { icon: '🌧️', title: 'Hồ mở rộng', desc: 'Nước về hồ nhanh hơn 35%', run: () => { this.rain *= 1.35; this.lake = Math.min(100, this.lake + 30); } },
      { icon: '♥', title: 'Đội trực đêm', desc: 'Hồi một tim', run: () => { this.hearts = Math.min(4, this.hearts + 1); this.hud('hearts', '♥'.repeat(this.hearts)); } },
    ];
    opts.splice(this.hearts >= 4 ? 3 : this.rng.int(0, 3), 1);
    this.ask(`Hết ca ${this.day - 1}`, 'Nâng cấp cho lưới điện', opts.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => opts[i].run());
  }

  debug(): Record<string, unknown> {
    return { ...(this.shift ? { clock: +this.clock().toFixed(1), profit: +this.profit.toFixed(2), green: Math.round((this.green / Math.max(0.1, this.t)) * 100) } : {}), f: +this.f.toFixed(2), gap: Math.round(this.gap), hearts: this.hearts, day: this.day, caught: this.caught, lake: Math.round(this.lake) };
  }
}
