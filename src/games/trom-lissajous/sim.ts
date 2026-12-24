import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

export type Part = 'R' | 'C' | 'L';
/** knob: R0 = vặn hộp điện trở mẫu, f = vặn tần số máy phát. */
export interface Lock { part: Part; knob: 'R0' | 'f'; z: number; r0: number; f: number; open: boolean }
const NIGHTS = 3;
const LOOT = ['Nhẫn vàng', 'Tranh cổ', 'Bình gốm quý', 'Vương miện', 'Viên kim cương xanh', 'Bản đồ kho báu'];

/** Chế độ X–Y: X là điện áp trên R0, Y là điện áp trên linh kiện bí ẩn. Cân bằng khi Zx = R0. */
export class LissajousSim extends Sim {
  night = 1;
  safe = 1;
  locks: Lock[] = [];
  li = 0;
  dial = 0;
  spin = 0;
  hold = 0;
  suspicion = 0;
  /** Số giây tới lúc trời sáng: núp mãi thì cũng hết đêm. */
  dawn = 90;
  bag = 0;
  bagItems = 0;
  guardX = -0.4;
  guardV = 0.2;
  on = false;
  lastRead = '';
  readT = 0;
  busted = 0;
  opened = 0;
  private lastX = 0;
  private tickAcc = 0;
  private guardWait = 0;

  protected init(): void {
    this.night = 1;
    this.opened = 0;
    this.startNight();
  }

  private startNight(): void {
    this.safe = 1;
    this.bag = this.bagItems = 0;
    this.suspicion = 0;
    this.dawn = 100 - this.night * 10;
    this.busted = 0;
    this.guardX = -0.5;
    this.guardWait = 0;
    this.newSafe();
    this.hud('night', `${this.night}/${NIGHTS}`);
    this.hud('bag', '0');
  }

  private newSafe(): void {
    const level = this.safe + (this.night - 1);
    const n = Math.min(4, 1 + Math.ceil(this.safe / 2) + (this.night > 1 ? 1 : 0));
    this.locks = [];
    for (let i = 0; i < n; i++) {
      const part: Part = i === 0 && level === 1 ? 'R' : (['R', 'C', 'L'] as const)[this.rng.int(0, 3)];
      const knob = level >= 3 && part !== 'R' && this.rng.next() < 0.5 ? 'f' : 'R0';
      const z = Math.round(this.rng.range(25, 95));
      let start = this.rng.range(0.05, 0.95);
      const goal = this.goalFor(part, knob, z);
      if (Math.abs(start - goal) < 0.25) start = goal > 0.5 ? goal - 0.4 : goal + 0.4;
      this.locks.push({ part, knob, z, r0: knob === 'f' ? 50 : 0, f: 1000, open: false });
      if (i === 0) this.dial = clamp(start, 0, 1);
    }
    this.li = 0;
    this.hold = this.spin = 0;
    this.applyDial();
    this.hud('safe', this.safe);
  }

  private goalFor(part: Part, knob: Lock['knob'], z: number): number {
    if (knob === 'R0') return Math.log(z / 10) / Math.log(12);
    const ratio = part === 'C' ? z / 50 : 50 / z;
    return clamp(Math.log(ratio * 2.5) / Math.log(6.25), 0, 1);
  }

  get lock(): Lock { return this.locks[this.li]; }
  /** Trở kháng hiện tại: tụ giảm khi f tăng, cuộn dây tăng khi f tăng. */
  get zNow(): number {
    const k = this.lock;
    return k.part === 'R' ? k.z : k.part === 'C' ? (k.z * 1000) / k.f : (k.z * k.f) / 1000;
  }
  /** Nửa bề rộng và nửa chiều cao của hình trên màn dao động kí (0…1). */
  get shape(): { x: number; y: number } {
    const { r0 } = this.lock;
    const z = this.zNow;
    // R nối tiếp R cộng thẳng, còn C hoặc L thì lệch pha 90° nên cộng kiểu Pythagore.
    const total = this.lock.part === 'R' ? r0 + z : Math.hypot(r0, z);
    return { x: r0 / total, y: z / total };
  }
  get error(): number { return Math.abs(Math.log(this.zNow / this.lock.r0)); }
  get tol(): number { return Math.max(0.04, 0.1 - (this.safe + this.night) * 0.01); }
  /** 0…1: bảo vệ đang gần cửa tới mức nào. */
  get danger(): number { return clamp(1.25 - Math.abs(this.guardX - 0.5) / 0.2, 0, 1); }
  get need(): number { return 0.7; }

  private applyDial(): void {
    const k = this.lock;
    // Núm chia theo tỉ lệ (10–120 Ω) để khoá trở nhỏ không khó canh hơn khoá trở lớn
    if (k.knob === 'R0') k.r0 = 10 * 12 ** this.dial;
    else k.f = 400 * 6.25 ** this.dial;
  }

  protected step(dt: number, input: Input): void {
    this.readT = Math.max(0, this.readT - dt);
    if (this.busted > 0) {
      this.busted -= dt;
      if (this.busted <= 0) this.nightOver(false);
      return;
    }
    this.dawn -= dt;
    this.hud('dawn', `${Math.max(0, Math.ceil(this.dawn))} s`);
    if (this.dawn < 10 && Math.floor(this.dawn) !== Math.floor(this.dawn + dt)) this.sfx('tick', 0.7);
    if (this.dawn <= 0) {
      this.caught('Trời sáng mất rồi!');
      return;
    }
    this.moveGuard(dt);
    const wasOn = this.on;
    this.on = input.btnDown || input.moveX !== 0;
    if (this.on && !wasOn) {
      this.lastX = input.x;
      this.sfx('click', 1.4);
    }
    let d = 0;
    if (input.ptrDown && !input.ptrPressed) d = (input.x - this.lastX) * 0.00125;
    this.lastX = input.x;
    d += input.moveX * 0.24 * dt * (input.altDown ? 0.25 : 1);
    if (d !== 0) {
      this.dial = clamp(this.dial + d, 0, 1);
      this.applyDial();
      this.tickAcc += Math.abs(d);
      if (this.tickAcc > 0.02) {
        this.tickAcc = 0;
        this.sfx('tick', 0.8 + this.dial * 0.5);
      }
    }
    this.spin += (Math.abs(d) / dt - this.spin) * Math.min(1, dt * 12);
    this.watch(dt);
    if (this.busted > 0) return;
    if (this.on && this.error < this.tol && this.spin < 0.3) {
      this.hold += dt;
      this.tone(300 + (this.hold / this.need) * 300, 0.35);
      if (this.hold >= this.need) this.unlock();
    } else {
      if (this.hold > 0) this.tone(0, 0);
      this.hold = Math.max(0, this.hold - dt * 1.6);
    }
  }

  private moveGuard(dt: number): void {
    if (this.guardWait > 0) {
      this.guardWait -= dt;
      if (this.guardWait <= 0) this.sfx('tick', 0.5);
      return;
    }
    const speed = 0.2 + this.night * 0.035 + this.safe * 0.012;
    this.guardX += Math.sign(this.guardV) * speed * dt;
    if (this.guardX > 1.3 || this.guardX < -0.3) {
      this.guardX = clamp(this.guardX, -0.3, 1.3);
      this.guardV = -this.guardV;
      this.guardWait = this.rng.range(0.6, Math.max(1.4, 4.4 - this.safe * 0.35 - this.night * 0.3));
    } else if (this.safe + this.night > 4 && this.rng.next() < dt * 0.14) this.guardV = -this.guardV;
  }

  private watch(dt: number): void {
    const lit = this.on ? this.danger : 0;
    this.suspicion = clamp(this.suspicion + (lit > 0.15 ? lit * (78 + this.safe * 6) : -5) * dt, 0, 100);
    if (this.suspicion >= 100) this.caught('Bị phát hiện!');
  }

  private caught(text: string): void {
    this.busted = 1.6;
    this.hold = 0;
    this.tone(0, 0);
    this.on = false;
    this.fx('flash', 0, 0, { tone: 'bad' });
    this.fx('shake', 0, 0, { n: 16 });
    this.fx('float', 480, 200, { text, tone: 'bad', size: 54 });
    this.sfx('boom');
    this.sfx('error');
  }

  private unlock(): void {
    const k = this.lock;
    k.open = true;
    this.hold = 0;
    this.opened += 1;
    this.tone(0, 0);
    const w = 2 * Math.PI * k.f;
    const z = this.zNow;
    this.lastRead = k.part === 'R' ? `Rx = R₀ = ${Math.round(k.r0)} Ω` : k.part === 'C' ? `Zc = R₀ = ${Math.round(k.r0)} Ω, vậy C = ${vn(1e6 / (w * z), 2)} µF` : `ZL = R₀ = ${Math.round(k.r0)} Ω, vậy L = ${vn((z / w) * 1000, 1)} mH`;
    this.readT = 3.2;
    this.fx('burst', 330, 250, { tone: 'good', n: 26 });
    this.addScore(10 + this.li * 5);
    this.fx('float', 330, 150, { text: `Tách! +${10 + this.li * 5}`, tone: 'good', size: 40 });
    this.sfx('clank', 0.7);
    this.hitStop(4);
    this.fx('shake', 0, 0, { n: 5 });
    this.sfx('good', 1 + this.li * 0.12);
    if (this.li < this.locks.length - 1) {
      this.li += 1;
      const goal = this.goalFor(this.lock.part, this.lock.knob, this.lock.z);
      if (Math.abs(this.dial - goal) < 0.18) this.dial = goal > 0.5 ? goal - 0.35 : goal + 0.35;
      this.applyDial();
      return;
    }
    const value = Math.round((100 + this.safe * 60) * (1 + (this.night - 1) * 0.4));
    this.bag += value;
    this.bagItems += 1;
    this.hud('bag', this.bag);
    this.sfx('win');
    const next = Math.round((100 + (this.safe + 1) * 60) * (1 + (this.night - 1) * 0.4));
    this.ask(`Lấy được ${LOOT[(this.safe - 1) % LOOT.length]}: +${value}`, `Túi có ${this.bag}, còn ${Math.ceil(this.dawn)} giây tới sáng. Bị bắt hoặc trời sáng là mất sạch túi.`, [
      { icon: 'két', title: 'Mở két tiếp theo', desc: `Trị giá ${next}, nhưng bảo vệ đi nhanh hơn.` },
      { icon: 'về', title: 'Chuồn ngay', desc: `Mang ${this.bag} về cất an toàn.` },
    ], (i) => {
      if (i === 0) {
        this.safe += 1;
        this.suspicion = Math.max(0, this.suspicion - 35);
        this.newSafe();
      } else this.nightOver(true);
    });
  }

  private nightOver(safeHome: boolean): void {
    if (safeHome) this.addScore(this.bag);
    const lost = this.bag;
    if (this.night >= NIGHTS) {
      this.end(safeHome ? 'Về nhà an toàn' : 'Đêm cuối bị tóm', [`Phá ${this.opened} ổ khoá trong ${NIGHTS} đêm`, safeHome ? `Đêm cuối mang về ${lost}` : `Đêm cuối mất ${lost}`], this.score >= 1500);
      return;
    }
    this.night += 1;
    this.ask(safeHome ? `Đêm ${this.night - 1}: cất được ${lost}` : `Đêm ${this.night - 1}: mất trắng ${lost}`, `Tổng tài sản: ${this.score}. Đêm ${this.night} đồ quý hơn, bảo vệ cũng tỉnh hơn.`, [
      { icon: '→', title: `Vào đêm ${this.night}`, desc: 'Két mới, mã mới.' },
    ], () => this.startNight());
  }

  debug(): Record<string, unknown> {
    return { night: this.night, safe: this.safe, li: this.li, locks: this.locks.length, part: this.lock?.part, knob: this.lock?.knob, dial: +this.dial.toFixed(4), err: +Math.log(this.zNow / this.lock.r0).toFixed(4), hold: +this.hold.toFixed(2), sus: Math.round(this.suspicion), danger: +this.danger.toFixed(2), bag: this.bag, dawn: Math.ceil(this.dawn) };
  }
}
