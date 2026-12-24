import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type Mini = 'dinh' | 'tu' | 'khop' | 'chon' | 'dem' | 'du' | 'bat' | 'cong' | 'can' | 'nhieu';
/** Lệnh hét lên đầu mỗi thí nghiệm. Tên linh kiện hay hình cần tìm thay vào dấu *. */
export const SHOUT: Record<Mini, string> = {
  dinh: 'Dừng ở ĐỈNH!', tu: 'Sạc ĐẦY, đừng NỔ!', khop: 'Chỉnh cho KHỚP!', chon: 'Bấm vào *!', dem: 'Đếm CHU KÌ!',
  du: 'Đẩy ĐÚNG NHỊP!', bat: 'Hứng ELECTRON!', cong: 'Dò CỘNG HƯỞNG!', can: 'Giữ kim Ở GIỮA!', nhieu: 'Đập NHIỄU!',
};
export const PARTS = ['điện trở', 'tụ điện', 'cuộn dây', 'bóng đèn', 'nguồn điện'] as const;
const ALL: Mini[] = ['dinh', 'tu', 'khop', 'chon', 'dem', 'du', 'bat', 'cong', 'can', 'nhieu'];

/** Thí Nghiệm 5 Giây: loạt thử thách tí hon về dao động kí và mạch RLC, mỗi trò vài giây. */
export class NamGiaySim extends Sim {
  mini: Mini = 'dinh';
  stage: 'hô' | 'làm' | 'xong' = 'hô';
  left = 0;
  span = 5;
  wait = 0;
  ok = false;
  n = 0;
  hearts = 4;
  streak = 0;
  slow = 0;
  cx = 480;
  cy = 280;
  /** Các biến dùng chung cho mọi trò con, nghĩa của chúng tuỳ trò. */
  a = 0;
  b = 0;
  v = 0;
  k = 0;
  goal = 0;
  list: { x: number; y: number; i: number; on: boolean }[] = [];
  clock = 0;
  private bag: Mini[] = [];

  protected init(): void {
    this.n = this.streak = this.slow = 0;
    this.hearts = 4;
    this.bag = [];
    this.cx = 480;
    this.cy = 280;
    this.next();
    this.show();
  }

  /** Nhịp chơi nhanh dần. */
  get pace(): number { return Math.max(0.4, 0.965 ** this.n + this.slow); }
  get mult(): number { return Math.min(5, 1 + Math.floor(this.streak / 5)); }
  get name(): string { return SHOUT[this.mini].replace('*', (PARTS[this.goal] ?? '').toUpperCase()); }

  private show(): void {
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.hud('n', this.n);
    this.hud('combo', `x${this.mult}`);
  }

  private next(): void {
    if (!this.bag.length) {
      this.bag = [...ALL];
      for (let i = this.bag.length - 1; i > 0; i--) { const j = this.rng.int(0, i + 1); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; }
      if (this.bag[this.bag.length - 1] === this.mini) this.bag.unshift(this.bag.pop() as Mini);
    }
    this.mini = this.bag.pop() as Mini;
    this.stage = 'hô';
    this.wait = 0.45 + 0.6 * this.pace;
    this.ok = false;
    this.clock = 0;
    this.setup();
    this.sfx('tick', 1.3);
  }

  private setup(): void {
    const r = this.rng;
    const hard = Math.min(1, this.n / 30);
    this.a = this.b = this.v = this.k = this.goal = 0;
    this.list = [];
    let base = 5;
    switch (this.mini) {
      case 'dinh': this.a = r.range(0, 6); this.b = 3.2 + hard * 2.4; break;
      case 'tu': this.goal = r.range(0.62, 0.8); this.b = 0.13 - hard * 0.05; this.v = r.range(0.42, 0.6) + hard * 0.25; break;
      case 'khop': this.goal = r.range(1.4, 4.6); this.a = this.goal > 3 ? 1.1 : 5; this.b = 0.34 - hard * 0.12; break;
      case 'chon': {
        const ids = [0, 1, 2, 3, 4].sort(() => r.next() - 0.5).slice(0, hard > 0.4 ? 5 : 4);
        this.goal = ids[r.int(0, ids.length)];
        ids.forEach((i, k) => this.list.push({ x: 480 + (k - (ids.length - 1) / 2) * 160, y: 280, i, on: false }));
        break;
      }
      case 'dem': {
        this.goal = r.int(2, 6 + Math.round(hard * 2));
        const lo = Math.max(1, this.goal - r.int(0, 4));
        for (let k = 0; k < 4; k++) this.list.push({ x: 240 + k * 160, y: 430, i: lo + k, on: false });
        this.a = r.range(0, 6);
        break;
      }
      case 'du': this.a = 0.24; this.b = 3.4 + hard * 1.2; this.goal = 3; base = 6.4; break;
      case 'bat': for (let k = 0, x = 480; k < 5; k++) { x = clamp(x + r.range(90, 190) * (x < 330 ? 1 : x > 630 || r.next() < 0.5 ? -1 : 1), 200, 760); this.list.push({ x, y: 90 - k * 112, i: r.next() < 0.3 && k > 0 ? 1 : 0, on: false }); } this.v = 205 + hard * 60; this.a = 480; base = 5.2; break;
      case 'cong': this.goal = r.range(230, 730); this.a = this.goal > 480 ? 170 : 790; this.b = 26 - hard * 8; base = 5.6; break;
      case 'can': this.v = r.next() < 0.5 ? -0.2 : 0.2; this.b = 1; base = 4.4; break;
      case 'nhieu': for (let k = 0; k < 4 + Math.round(hard * 2); k++) this.list.push({ x: 210 + r.range(0, 540), y: 150 + r.range(0, 230), i: k, on: true }); break;
    }
    for (let g = 0; g < 200 && this.mini === 'nhieu'; g++) for (const p of this.list) for (const q of this.list) if (p !== q && Math.hypot(p.x - q.x, p.y - q.y) < 84) { p.x = 210 + r.range(0, 540); p.y = 150 + r.range(0, 230); }
    this.span = this.left = base * this.pace + 0.6;
  }

  protected step(dt: number, input: Input): void {
    if (input.usingPointer) { this.cx = input.x; this.cy = input.y; } else { this.cx = clamp(this.cx + input.moveX * 560 * dt, 60, 900); this.cy = clamp(this.cy + input.moveY * 560 * dt, 70, 500); }
    this.wait -= dt;
    if (this.stage === 'hô') { if (this.wait <= 0) { this.stage = 'làm'; this.sfx('click'); } return; }
    if (this.stage === 'xong') { if (this.wait <= 0) this.after(); return; }
    this.left -= dt;
    this.clock += dt;
    if (this.left < 1.2 && Math.floor(this.left * 5) !== Math.floor((this.left + dt) * 5)) this.sfx('tick', 1.8);
    this.play(dt, input);
    if (this.stage === 'làm' && this.left <= 0) this.done(this.mini === 'can', this.mini === 'can' ? '' : 'Hết giờ!');
  }

  /** Trị số của điểm sáng trong trò dừng ở đỉnh, từ −1 tới 1. */
  spot(): number { return Math.sin(this.a + this.clock * this.b); }
  /** Trị số của mạch khi núm đang ở x, đỉnh cao nhất đúng chỗ cộng hưởng. */
  peak(x: number): number { return 1 / Math.sqrt(1 + ((x - this.goal) / 46) ** 2); }

  private play(dt: number, input: Input): void {
    const tap = input.btnPressed;
    const at = this.list.find((p) => Math.hypot(p.x - this.cx, p.y - this.cy) < (this.mini === 'nhieu' ? 44 : 66));
    switch (this.mini) {
      case 'dinh': if (tap) this.done(this.spot() > 0.86, this.spot() > 0.5 ? 'Suýt tới đỉnh!' : 'Lệch pha rồi!'); break;
      case 'tu':
        if (input.btnDown) { this.k = 1; this.a += this.v * dt; this.tone(180 + this.a * 420, 0.04); }
        if (this.a > this.goal + this.b) { this.fx('boom', 480, 280, { tone: 'bad', n: 30, size: 130 }); this.done(false, 'Nổ tụ!'); } else if (this.k && !input.btnDown) this.done(this.a >= this.goal, 'Còn non!');
        break;
      case 'khop':
        this.a = clamp(input.usingPointer ? 0.6 + ((this.cx - 200) / 560) * 4.8 : this.a + input.moveX * 2.2 * dt, 0.6, 5.4);
        this.k = Math.abs(this.a - this.goal) < this.b ? this.k + dt : 0;
        if (this.k > 0.45) this.done(true);
        break;
      case 'chon': case 'dem': if (tap && at) this.done(at.i === this.goal, this.mini === 'chon' ? `Đó là ${PARTS[at.i]}!` : `Có ${this.goal} chu kì!`); break;
      case 'du': {
        const was = Math.cos(this.clock * this.b - dt * this.b);
        const now = Math.cos(this.clock * this.b);
        if (tap) {
          // Chỉ đẩy khi du ở biên trái, sắp quay lại
          const good = now < -0.72;
          this.a = clamp(this.a + (good ? 0.25 : -0.14), 0.12, 1);
          this.fx('float', 480 + now * 160, 190, { text: good ? 'Đúng nhịp!' : 'Lệch nhịp', tone: good ? 'good' : 'info', size: 24 });
          this.sfx(good ? 'good' : 'error', 0.9 + this.k * 0.1);
          if (good) this.k += 1;
          if (this.k >= this.goal) this.done(true);
        }
        if (was > 0 && now <= 0) this.sfx('whoosh', 0.6);
        break;
      }
      case 'bat':
        this.a += clamp(this.cx - this.a, -900 * dt, 900 * dt);
        for (const p of this.list) {
          p.y += (this.v * dt) / Math.max(0.6, this.pace);
          if (p.on || p.y < 418 || p.y > 452 || Math.abs(p.x - this.a) > 62) continue;
          p.on = true;
          if (p.i) { this.done(false, 'Đó là hạt dương!'); return; }
          this.fx('burst', p.x, 420, { tone: 'info', n: 8 });
          this.sfx('coin');
        }
        if (this.list.some((p) => !p.i && !p.on && p.y > 500)) this.done(false, 'Rơi mất electron!');
        else if (this.list.every((p) => p.i || p.on)) this.done(true);
        break;
      case 'cong':
        this.a = input.usingPointer ? clamp(this.cx, 170, 790) : clamp(this.a + input.moveX * 340 * dt, 170, 790);
        this.tone(200 + this.peak(this.a) * 500, 0.03 * this.peak(this.a));
        this.k = Math.abs(this.a - this.goal) < this.b ? this.k + dt : 0;
        if (this.k > 0.4) this.done(true);
        break;
      case 'can': {
        const push = input.usingPointer ? clamp((this.cx - 480) / 240, -1, 1) : input.moveX;
        const wind = Math.sin(this.clock * 2.7 + this.n) * 0.9 + Math.sin(this.clock * 4.3 + this.n * 2) * 0.6;
        this.v += (this.a * 2.6 + wind + push * 4.4 - this.v * 1.2) * dt / this.pace ** 0.5;
        this.a += this.v * dt;
        if (Math.abs(this.a) > 1) this.done(false, 'Kim văng!');
        break;
      }
      case 'nhieu':
        if (tap) { const p = this.list.find((q) => q === at && q.on) ?? this.list.find((q) => q.on && Math.hypot(q.x - this.cx, q.y - this.cy) < 44); if (p) { p.on = false; this.fx('burst', p.x, p.y, { tone: 'gold', n: 12 }); this.sfx('zap', 1 + p.i * 0.1); } }
        if (this.list.every((p) => !p.on)) this.done(true);
        break;
    }
  }

  private done(ok: boolean, why = ''): void {
    if (this.stage !== 'làm') return;
    this.ok = ok;
    this.stage = 'xong';
    this.wait = ok ? 0.55 : 1.05;
    this.tone(0, 0);
    if (ok) {
      this.streak += 1;
      const pts = Math.round((20 + (Math.max(0, this.left) / this.span) * 30) * this.mult);
      this.addScore(pts);
      this.n += 1;
      this.fx('float', 480, 236, { text: `Được! +${pts}`, tone: 'gold', size: 40 });
      this.fx('burst', 480, 270, { tone: 'gold', n: 26 });
      this.sfx('perfect', 0.9 + this.mult * 0.05);
    } else {
      this.streak = 0;
      this.hearts -= 1;
      this.fx('float', 480, 236, { text: why || 'Hỏng!', tone: 'bad', size: 38 });
      this.fx('shake', 0, 0, { n: 8 });
      this.sfx('error');
    }
    this.show();
  }

  private after(): void {
    if (this.hearts <= 0) { this.end('Hết giờ thực hành', [`Xong ${this.n} thí nghiệm`, 'Mẹo: đọc chữ to lúc hô, tay đặt sẵn ở giữa màn hình'], this.n >= 30); return; }
    if (this.ok && this.n % 10 === 0) {
      this.ask('Giải lao', `Đã xong ${this.n} thí nghiệm. Từ giờ sẽ nhanh hơn`, [
        { icon: '♥', title: 'Thêm mạng', desc: 'Được phép hỏng thêm một lần', disabled: this.hearts >= 5 },
        { icon: '⏱️', title: 'Thở một chút', desc: 'Nhịp chơi chậm lại một ít' },
        { icon: '★', title: 'Thử sức', desc: 'Nhận ngay điểm thưởng, không được giúp gì' },
      ], (i) => {
        if (i === 0) this.hearts += 1;
        else if (i === 1) this.slow += 0.08;
        else this.addScore(200);
        this.show();
        this.next();
      });
      return;
    }
    this.next();
  }

  debug(): Record<string, unknown> {
    return { n: this.n, hearts: this.hearts, mini: this.mini, stage: this.stage, streak: this.streak };
  }
}
