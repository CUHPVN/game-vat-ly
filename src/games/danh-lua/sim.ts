import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

/** Tỉ số truyền từng số: vận tốc (m/s) ứng với mỗi vòng máy trong một giây. */
export const GEARS = [9, 12.5, 16.5, 21, 26, 32];
export const RED = 2.1;
export interface Rival { d: number; v: number; hue: number; passed: boolean }

/** Đánh lửa: giữ để dòng điện lớn dần trong cuộn dây, nhả đúng lúc pít-tông gần tới đỉnh để cuộn dây phóng tia lửa. */
export class DanhLuaSim extends Sim {
  /** Pha của trục khuỷu, 0 và 1 là lúc pít-tông ở trên cùng. */
  ph = 0.3;
  v = 9;
  gear = 0;
  dist = 0;
  I = 0;
  /** Hằng số thời gian L/R của cuộn dây, tính bằng giây. */
  tau = 0.17;
  Imax = 1;
  heat = 0;
  burnt = 0;
  time = 26;
  leg = 0;
  legFrom = 0;
  legTo = 420;
  combo = 0;
  sparks = 0;
  good = 0;
  /** Độ rộng vùng đẹp tính bằng giây. */
  win = 0.05;
  fire = 0;
  fireOk = false;
  last = '';
  slope = 0;
  rivals: Rival[] = [];
  passed = 0;
  private fired = false;
  /** Tay đang giữ nút. */
  hold0 = false;

  protected init(): void {
    this.ph = 0.3;
    this.v = 9;
    this.gear = 0;
    this.dist = this.I = this.heat = this.burnt = 0;
    this.tau = 0.17;
    this.Imax = 1;
    this.time = 26;
    this.leg = this.legFrom = 0;
    this.legTo = 420;
    this.combo = this.sparks = this.good = this.fire = this.passed = 0;
    this.win = 0.05;
    this.slope = 0;
    this.last = '';
    this.fired = this.hold0 = this.fireOk = false;
    this.rivals = [];
    this.spawn();
    this.show();
  }

  get rps(): number { return clamp(this.v / GEARS[this.gear], 0.72, 2.4); }
  /** Máy quay càng nhanh thì càng phải đánh lửa sớm. */
  get aim(): number { return 0.97 - 0.045 * (this.rps - 0.72); }
  /** Nửa bề rộng vùng nổ giòn, hẹp dần theo từng trạm. */
  get zone(): number { return this.win * Math.max(0.6, 1 - this.leg * 0.035); }
  get mult(): number { return Math.min(6, 1 + Math.floor(this.combo / 4)); }
  /** Dòng tối thiểu để tia lửa nhảy qua được khe bugi. */
  get need(): number { return 0.55; }

  private spawn(): void {
    while (this.rivals.filter((r) => !r.passed).length < 4) {
      const front = Math.max(this.dist, ...this.rivals.map((r) => r.d));
      this.rivals.push({ d: front + this.rng.range(70, 130), v: 12 + this.leg * 2.2 + this.rng.range(0, 5), hue: this.rng.int(0, 4), passed: false });
    }
    this.rivals = this.rivals.filter((r) => r.d > this.dist - 60);
  }

  private show(): void {
    this.hud('time', `${Math.max(0, Math.ceil(this.time))} giây`);
    this.hud('speed', `${Math.round(this.v * 3.6)} km/h`);
    this.hud('gear', this.gear + 1);
    this.hud('combo', `x${this.mult}`);
  }

  protected step(dt: number, input: Input): void {
    this.time -= dt;
    this.fire = Math.max(0, this.fire - dt * 3.4);
    // Cuộn dây: dòng tăng dần chứ không vọt lên ngay, vì cuộn dây tự cảm chống lại sự biến đổi
    if (this.burnt > 0) {
      this.burnt -= dt;
      this.I = 0;
      if (this.burnt <= 0) this.heat = 0;
    } else {
      if (input.btnDown) { this.I += ((this.Imax - this.I) * dt) / this.tau; this.hold0 = true; }
      else if (this.hold0) { this.hold0 = false; this.spark(); }
      this.heat = clamp(this.heat + (this.I > 0.86 ? dt * 0.85 : -dt * 0.9), 0, 1);
      if (this.heat >= 1) {
        this.burnt = 1.5;
        this.combo = 0;
        this.hold0 = false;
        this.fx('float', 640, 330, { text: 'Cuộn dây quá nóng!', tone: 'bad', size: 26 });
        this.sfx('error');
      }
    }
    const f = this.rps;
    this.ph += f * dt;
    if (this.ph >= 1.16) this.nextTurn();
    // Đường dốc lên làm xe ì lại, dốc xuống thì chạy thoải mái
    const u = this.dist * 0.0052;
    this.slope = this.leg < 1 ? 0 : (Math.sin(u) + Math.sin(u * 2.3 + 1)) * Math.min(0.6, 0.2 + this.leg * 0.06);
    this.v += (-0.0065 * this.v ** 1.55 - 0.5 - this.slope * 3.2) * dt;
    this.v = Math.max(6.5, this.v);
    this.shift();
    this.dist += this.v * dt;
    for (const r of this.rivals) {
      r.d += r.v * dt;
      if (!r.passed && this.dist > r.d + 3) {
        r.passed = true;
        this.passed += 1;
        this.addScore(40 * this.mult);
        this.fx('float', 420, 118, { text: `Vượt mặt! +${40 * this.mult}`, tone: 'good', size: 24 });
        this.sfx('whoosh', 1.1);
      }
    }
    this.spawn();
    this.tone(46 + f * 34, 0.018 + (this.fire > 0 ? 0.02 : 0));
    if (this.time < 6 && Math.ceil(this.time + dt) !== Math.ceil(this.time)) this.sfx('tick', 0.8);
    this.show();
    if (this.dist >= this.legTo) { this.checkpoint(); return; }
    if (this.time <= 0) this.end('Hết giờ', [`Đi được ${Math.round(this.dist)} mét, qua ${this.leg} trạm, vượt ${this.passed} xe`, 'Mẹo: tua càng nhanh càng phải nạp sớm. Vừa nổ xong là giữ ngay cho vòng kế'], this.leg >= 8);
  }

  private nextTurn(): void {
    this.ph -= 1;
    if (!this.fired) {
      this.v *= 0.965;
      if (this.combo > 0) this.combo = Math.max(0, this.combo - 4);
      this.last = 'lỡ vòng';
    }
    this.fired = false;
  }

  private shift(): void {
    if (this.v / GEARS[this.gear] > RED && this.gear < GEARS.length - 1) {
      this.gear += 1;
      this.fx('float', 200, 330, { text: `Số ${this.gear + 1}`, tone: 'info', size: 30 });
      this.sfx('clank', 1.2);
    } else if (this.gear > 0 && this.v / GEARS[this.gear] < 1.05) this.gear -= 1;
  }

  private spark(): void {
    const I = this.I;
    this.I = 0;
    if (I < 0.12) return;
    // Nhả hai lần trong một vòng thì lần sau không còn hơi xăng để cháy
    if (this.fired) { this.last = 'hết hơi xăng'; return; }
    this.sparks += 1;
    if (I < this.need) {
      this.last = 'tia yếu';
      this.fx('float', 480, 300, { text: 'Tia lửa yếu quá', tone: 'bad', size: 24 });
      this.sfx('tick', 0.6);
      return;
    }
    const e = (this.ph - this.aim) / this.rps;
    const early = this.ph < 0.5 && this.ph > 0.17;
    this.sfx('zap', 0.8 + I * 0.5);
    if (early || Math.abs(e) > this.zone * 2.8) {
      this.last = e < 0 ? 'sớm quá' : 'muộn quá';
      if (this.ph > 0.55 || this.ph < 0.17) this.fired = true;
      if (e < 0 && this.ph > 0.55) {
        // Nổ khi pít-tông còn đang đi lên: máy giật ngược
        this.v *= 0.9;
        this.fx('float', 480, 300, { text: 'Nổ sớm, máy giật!', tone: 'bad', size: 26 });
        this.fx('shake', 0, 0, { n: 7 });
        this.sfx('boom', 1.5);
      } else this.fx('float', 480, 300, { text: 'Lửa lạc nhịp', tone: 'bad', size: 24 });
      this.combo = 0;
      return;
    }
    this.fired = true;
    this.fire = 1;
    const power = Math.min(1.35, I / 0.86);
    const nice = Math.abs(e) <= this.zone;
    this.fireOk = nice;
    const push = (nice ? 1.75 : 0.72) * power * (1 + this.mult * 0.035);
    this.v += push;
    if (nice) {
      this.good += 1;
      this.combo += 1;
      const pts = 10 * this.mult;
      this.addScore(pts);
      this.last = 'chuẩn';
      if (this.combo % 2 === 1 || this.mult > 3) this.fx('float', 480, 300, { text: `Nổ giòn! +${pts}`, tone: 'gold', size: 26 });
      this.sfx('boom', 1.7 + this.mult * 0.05);
    } else {
      this.last = e < 0 ? 'hơi sớm' : 'hơi muộn';
      this.addScore(4);
      this.fx('float', 480, 300, { text: e < 0 ? 'Hơi sớm' : 'Hơi muộn', tone: 'info', size: 22 });
      this.sfx('boom', 1.2);
    }
  }

  private checkpoint(): void {
    this.leg += 1;
    this.legFrom = this.legTo;
    const len = 460 + this.leg * 95;
    this.legTo += len;
    const more = len / (19 + Math.min(34, this.leg * 3.6));
    this.time = Math.min(40, this.time + more);
    this.addScore(100 + this.leg * 30);
    this.fx('float', 480, 150, { text: `Trạm ${this.leg}! Thêm ${Math.round(more)} giây`, tone: 'gold', size: 34 });
    this.sfx('win');
    if (this.leg % 2 === 0) this.ask(`Trạm sửa xe số ${this.leg}`, 'Chọn một món lắp vào máy', [
      { icon: '🔋', title: 'Ắc quy khoẻ', desc: 'Dòng cực đại lớn hơn, tia lửa mạnh hơn' },
      { icon: '🧵', title: 'Cuộn dây nhanh', desc: 'L nhỏ hơn nên dòng lên nhanh hơn' },
      { icon: '⚡', title: 'Bugi tốt', desc: 'Vùng nổ giòn rộng hơn' },
    ], (i) => {
      if (i === 0) this.Imax = Math.min(1.5, this.Imax + 0.14);
      else if (i === 1) this.tau = Math.max(0.07, this.tau * 0.78);
      else this.win = Math.min(0.09, this.win + 0.009);
      this.hold0 = false;
      this.I = 0;
    });
  }

  debug(): Record<string, unknown> {
    return { leg: this.leg, v: +this.v.toFixed(1), gear: this.gear + 1, time: Math.round(this.time), combo: this.combo, dist: Math.round(this.dist) };
  }
}
