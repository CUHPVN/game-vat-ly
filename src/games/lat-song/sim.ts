import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const PX = 270;
export const AXIS = 300;
export const AMP = 128;
/** Một nửa chu kì của sóng tới. */
export interface Half { x0: number; w: number; sign: 1 | -1 | 0; h: number; shape: 'sin' | 'vuong' | 'tam'; good: number; n: number; judged: boolean; star: boolean; taken: boolean }

/** Chỉnh lưu bằng tay: giữ nút để lật nửa chu kì âm lên dương. Mua đủ bốn điốt thì máy tự lật. */
export class LatSongSim extends Sim {
  x = 0;
  speed = 230;
  halves: Half[] = [];
  charge = 60;
  flip = false;
  /** Ngõ ra −1..1. */
  out = 0;
  trail: { x: number; v: number }[] = [];
  combo = 0;
  diodes = 0;
  stage = 1;
  part: 'lat' | 'tu' = 'lat';
  /** Điện áp trên tụ khi làm phẳng. */
  vc = 0;
  gateX = 0;
  mult = 1;
  tank = 1;
  perfect = 0;
  private hurtT = 0;

  protected init(): void {
    this.x = 0;
    this.speed = 225;
    this.halves = [];
    this.trail = [];
    this.charge = 60;
    this.combo = this.diodes = this.perfect = this.hurtT = this.vc = 0;
    this.stage = this.mult = this.tank = 1;
    this.part = 'lat';
    this.gateX = 4300;
    this.halves.push({ x0: -300, w: 720, sign: 0, h: 0, shape: 'sin', good: 0, n: 0, judged: true, star: false, taken: false });
    this.grow();
    this.hud('diodes', '0/4');
    this.hud('combo', 0);
  }

  private grow(): void {
    const lvl = Math.min(1, this.x / 30000);
    for (let last = this.halves[this.halves.length - 1]; last.x0 + last.w < this.x + 1500; last = this.halves[this.halves.length - 1]) {
      const x0 = last.x0 + last.w;
      const prev = this.halves.slice().reverse().find((h) => h.sign)?.sign ?? -1;
      const rest = last.sign !== 0 && this.rng.next() < 0.06 + lvl * 0.05;
      // Tần số trồi sụt theo cụm, càng về sau càng dồn
      const base = 172 - lvl * 34 + 46 * Math.sin(x0 / 900);
      const r = this.rng.next();
      this.halves.push({
        x0, w: rest ? 110 : Math.max(96, base * this.rng.range(0.88, 1.12)), sign: rest ? 0 : prev === 1 ? -1 : 1, h: rest ? 0 : this.rng.range(0.72, 1),
        shape: this.stage > 1 && r < 0.2 ? 'vuong' : this.stage > 1 && r < 0.38 ? 'tam' : 'sin', good: 0, n: 0, judged: rest, star: !rest && this.rng.next() < 0.35, taken: false,
      });
    }
    while (this.halves.length > 4 && this.halves[1].x0 < this.x - 700) this.halves.shift();
  }

  halfAt(x: number): Half { return this.halves.find((h) => x < h.x0 + h.w) ?? this.halves[this.halves.length - 1]; }
  /** Điện áp vào tại x. */
  wave(x: number): number {
    const h = this.halfAt(x);
    if (!h.sign) return 0;
    const u = clamp((x - h.x0) / h.w, 0, 1);
    const k = h.shape === 'sin' ? Math.sin(u * Math.PI) : h.shape === 'tam' ? 1 - Math.abs(u * 2 - 1) : Math.min(1, u * 9, (1 - u) * 9);
    return h.sign * h.h * k;
  }

  protected step(dt: number, input: Input): void {
    this.hurtT = Math.max(0, this.hurtT - dt);
    this.x += this.speed * dt;
    this.grow();
    const v = this.wave(this.x);
    this.flip = input.btnDown;
    const h = this.halfAt(this.x);
    if (this.part === 'lat') this.rectify(v, h, dt);
    else this.smooth(v, h, dt);
    this.trail.push({ x: this.x, v: this.out });
    if (this.trail.length > 90) this.trail.shift();
    this.tone(this.out > 0.05 ? 110 + this.out * 160 : 70, 0.05 + Math.abs(this.out) * 0.05);
    this.charge = clamp(this.charge, 0, 100);
    this.hud('charge', `${Math.ceil(this.charge)}%`);
    if (this.charge <= 0) {
      this.end('Pin cạn sạch', [`Tới chặng ${this.stage}, lật chuẩn ${this.perfect} nửa sóng`, 'Mẹo: nhìn chỗ sóng cắt vạch giữa, đó là lúc cần đổi tay'], this.stage >= 4);
      return;
    }
    if (this.x > this.gateX) this.gate();
  }

  private rectify(v: number, h: Half, dt: number): void {
    const raw = this.flip ? -v : v;
    // Mỗi điốt chặn bớt một phần dòng ngược
    this.out = raw < 0 ? raw * (1 - this.diodes * 0.22) : raw;
    this.charge += (this.out > 0 ? this.out * 10.5 : this.out * 24) * dt - (4 + this.stage * 0.42) * dt;
    if (h.sign) {
      h.n += 1;
      if (raw > 0 || Math.abs(v) < 0.12) h.good += 1;
      if (h.star && !h.taken && this.out > h.h * 0.8) {
        h.taken = true;
        this.addScore(15 * this.mult);
        this.fx('float', PX, AXIS - this.out * AMP - 34, { text: `+${15 * this.mult}`, tone: 'gold', size: 21 });
        this.sfx('coin', 1.1);
      }
    }
    if (this.out < -0.45 && this.hurtT <= 0) {
      this.hurtT = 0.7;
      this.fx('burst', PX, AXIS - this.out * AMP, { tone: 'bad', n: 10 });
      this.sfx('error', 0.8);
    }
    this.judge();
  }

  private judge(): void {
    for (const h of this.halves) {
      if (h.judged || h.x0 + h.w > this.x) continue;
      h.judged = true;
      const k = h.good / Math.max(1, h.n);
      if (k > 0.86) {
        this.combo += 1;
        this.perfect += 1;
        const p = (10 + Math.min(20, this.combo)) * this.mult;
        this.addScore(p);
        if (this.combo % 5 === 0) {
          this.fx('float', PX, AXIS - 176, { text: `${this.combo} liền! +${p}`, tone: 'gold', size: 30 });
          this.sfx('perfect', 0.9 + Math.min(0.8, this.combo * 0.02));
          this.charge = Math.min(100, this.charge + 3);
        } else {
          this.fx('float', PX, AXIS - 168, { text: h.sign < 0 ? 'Lật đẹp!' : 'Chuẩn', tone: 'good', size: 20 });
          this.sfx('good', 0.9 + (this.combo % 5) * 0.08);
        }
      } else {
        if (k < 0.6) this.fx('float', PX, AXIS + 150, { text: 'Dòng chạy ngược!', tone: 'bad', size: 24 });
        this.combo = k < 0.6 ? 0 : Math.floor(this.combo / 2);
      }
      this.hud('combo', this.combo);
    }
  }

  /** Đủ bốn điốt: ngõ ra là |v|. Giữ nút để tụ C đỡ lúc sóng tụt, thả ra để nạp lại. */
  private smooth(v: number, h: Half, dt: number): void {
    const a = Math.abs(v);
    if (this.flip) this.vc = Math.max(0, this.vc - (0.32 / this.tank) * dt);
    else this.vc = Math.max(this.vc - 0.02 * dt, Math.min(1, this.vc + Math.max(0, a - this.vc) * 14 * dt));
    this.out = this.flip ? Math.max(this.vc, a * 0.98) : a;
    const ok = this.out > 0.55;
    // Tụ đang mắc thì phải nạp lại nên giữ mãi cũng cạn
    this.charge += (ok ? 7.5 : -17) * dt - (2.6 + this.stage * 0.36) * dt;
    if (ok) {
      this.combo += dt * 4;
      if (this.tick % 45 === 0) {
        const p = Math.round((8 + Math.min(24, this.combo)) * this.mult);
        this.addScore(p);
        this.fx('float', PX, AXIS - 168, { text: `Phẳng +${p}`, tone: 'good', size: 20 });
        this.sfx('tick', 1.3);
      }
    } else {
      this.combo = 0;
      if (this.hurtT <= 0) {
        this.hurtT = 0.7;
        this.fx('float', PX, AXIS + 60, { text: 'Sụt áp!', tone: 'bad', size: 22 });
        this.sfx('error', 0.8);
      }
    }
    h.judged = true;
    this.hud('combo', Math.floor(this.combo));
  }

  private gate(): void {
    this.addScore(150 * this.mult);
    this.sfx('win');
    this.stage += 1;
    this.speed = Math.min(400, this.speed + 13);
    this.gateX = this.x + 4100 + this.stage * 240;
    this.fx('float', 480, 130, { text: `Chặng ${this.stage}! +${150 * this.mult}`, tone: 'good', size: 38 });
    if (this.part === 'tu') {
      // Máy phát mới: bốn điốt nằm lại máy cũ, điểm nhân tăng
      this.part = 'lat';
      this.diodes = 0;
      this.mult += 1;
      this.charge = Math.min(100, this.charge + 30);
      this.hud('diodes', '0/4');
      this.fx('float', 480, 176, { text: `Máy phát mới, điểm nhân ${this.mult}`, tone: 'gold', size: 28 });
      return;
    }
    const opts = [
      { icon: '🔺', title: 'Thêm một điốt', desc: `Chặn bớt dòng ngược, đang có ${this.diodes}/4`, run: () => { this.diodes += 1; } },
      { icon: '🔋', title: 'Sạc nhanh', desc: 'Pin đầy ngay thêm 45%', run: () => { this.charge = Math.min(100, this.charge + 45); } },
      { icon: '🛢️', title: 'Tụ to hơn', desc: 'Lúc làm phẳng, tụ xả chậm hơn', run: () => { this.tank *= 1.4; } },
    ];
    this.ask(`Hết chặng ${this.stage - 1}`, 'Đủ bốn điốt thì máy tự lật, bạn chuyển sang giữ tụ', opts.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => {
      opts[i].run();
      this.hud('diodes', `${this.diodes}/4`);
      if (this.diodes >= 4) {
        this.part = 'tu';
        this.vc = 0.6;
        this.combo = 0;
        this.fx('float', 480, 150, { text: 'Cầu điốt! Giờ giữ nút khi sóng tụt', tone: 'gold', size: 32 });
      }
    });
  }

  debug(): Record<string, unknown> {
    return { stage: this.stage, charge: Math.round(this.charge), diodes: this.diodes, part: this.part, combo: Math.floor(this.combo), x: Math.round(this.x) };
  }
}
