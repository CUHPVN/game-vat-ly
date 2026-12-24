import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

export const AX = 24;
export const AY = 62;
export const BXX = 936;
export const BYY = 516;
export const U = 12;
export type FoodKind = 'den' | 'dong' | 'bac' | 'set' | 'kim';
export interface Food { x: number; y: number; kind: FoodKind; ttl: number; age: number }
export interface Mouse { x: number; y: number; vx: number; vy: number; bite: number; flee: number }
/** Bước giữa hai điểm lưu của thân rắn. */
const GAP = 6;

/** Rắn là sợi dây nối nguồn 12 V với đèn ở đuôi. R = ρ·l/S quyết định đèn sáng hay tắt. */
export class RanSim extends Sim {
  x = 480;
  y = 290;
  a = 0;
  /** Vết đi của đầu, điểm mới nhất ở cuối. */
  trail: number[] = [];
  len = 150;
  /** Tiết diện, so với dây ban đầu. */
  S = 1;
  rust = 0;
  silver = 0;
  fuses = 3;
  safe = 0;
  dark = 0;
  eaten = 0;
  foods: Food[] = [];
  mice: Mouse[] = [];
  spin = 0;
  private travel = 0;
  private miceT = 0;

  protected init(): void {
    this.x = 300;
    this.y = 290;
    this.a = 0;
    this.trail = [];
    for (let i = 80; i >= 0; i--) this.trail.push(this.x - i * GAP, this.y);
    this.len = 150;
    this.S = 1;
    this.rust = this.silver = this.dark = this.eaten = this.travel = this.safe = 0;
    this.fuses = 3;
    this.foods = [];
    this.mice = [];
    this.miceT = 16;
    for (let i = 0; i < 4; i++) this.addFood('den');
    this.addFood('dong');
    this.hud('fuses', '♥♥♥');
    this.report();
  }

  get rho(): number { return this.silver > 0 ? 0.6 : this.rust > 0 ? 2 : 1; }
  /** Điện trở dây, ôm. */
  get R(): number { return (this.rho * this.len) / 60 / this.S; }
  /** Dòng điện: nguồn 12 V, dây nối tiếp với đèn 4 Ω. */
  get I(): number { return U / (4 + this.R); }
  /** Độ sáng 0..1 so với lúc dây ngắn nhất. */
  get glow(): number { return clamp((this.I - 0.75) / 1.45, 0, 1); }
  get width(): number { return 9 + Math.sqrt(this.S) * 7; }
  get count(): number { return Math.min(Math.floor(this.len / GAP), this.trail.length / 2 - 1); }

  /** Điểm thứ i tính từ đầu rắn. */
  at(i: number): [number, number] {
    const k = this.trail.length - 2 - i * 2;
    return [this.trail[k], this.trail[k + 1]];
  }

  private report(): void {
    this.hud('R', `${vn(this.R, 1)} Ω`);
    this.hud('I', `${vn(this.I, 2)} A`);
  }

  private addFood(kind: FoodKind): void {
    for (let q = 0; q < 20; q++) {
      const x = this.rng.range(AX + 36, BXX - 36);
      const y = this.rng.range(AY + 36, BYY - 36);
      if (Math.hypot(x - this.x, y - this.y) < 110 || this.foods.some((f) => Math.hypot(f.x - x, f.y - y) < 60)) continue;
      this.foods.push({ x, y, kind, ttl: kind === 'den' ? 99 : 14, age: 0 });
      return;
    }
  }

  private lose(text: string): void {
    this.fuses -= 1;
    this.safe = 2.2;
    this.hud('fuses', '♥'.repeat(Math.max(0, this.fuses)));
    this.fx('boom', this.x, this.y, { tone: 'bad', n: 24 });
    this.fx('float', this.x, this.y - 34, { text, tone: 'bad', size: 30 });
    this.sfx('zap', 0.6);
    this.sfx('hit');
    this.hitStop(7);
    if (this.fuses <= 0) this.finish('Nổ hết cầu chì');
  }

  private finish(title: string): void {
    this.end(title, [`Ăn ${this.eaten} bóng đèn, dây dài ${vn(this.len / 100, 1)} m`, `Cuối ván: R = ${vn(this.R, 1)} Ω, I = ${vn(this.I, 2)} A`], this.eaten >= 25);
  }

  private eat(f: Food): void {
    if (f.kind === 'den') {
      this.eaten += 1;
      this.len += 34;
      const bright = 1 + Math.round(this.glow * 4);
      const pts = 10 * bright;
      this.addScore(pts);
      this.fx('float', f.x, f.y - 20, { text: `+${pts}${bright === 5 ? ' sáng rực!' : ''}`, tone: bright > 3 ? 'gold' : 'good', size: 18 + bright * 2 });
      this.fx('burst', f.x, f.y, { tone: 'gold', n: 10 });
      this.sfx('coin', 0.8 + this.glow * 0.6);
      this.addFood('den');
      if (this.eaten % 3 === 0) this.addFood('dong');
      if (this.eaten % 7 === 0) this.addFood('bac');
      if (this.eaten % 8 === 0) this.addFood('kim');
      if (this.eaten % 15 === 0 && this.fuses < 3) {
        this.fuses += 1;
        this.hud('fuses', '♥'.repeat(this.fuses));
        this.fx('float', this.x, this.y - 60, { text: 'Thay cầu chì mới', tone: 'good', size: 26 });
      }
      if (this.eaten > 5 && this.eaten % 4 === 0) this.addFood('set');
    } else if (f.kind === 'dong') {
      this.S += 0.27;
      this.addScore(15);
      this.fx('float', f.x, f.y - 20, { text: 'Dây to ra, R giảm', tone: 'gold', size: 24 });
      this.sfx('power', 1.1);
    } else if (f.kind === 'bac') {
      this.silver = 9;
      this.rust = 0;
      this.addScore(30);
      this.fx('float', f.x, f.y - 20, { text: 'Bạc dẫn điện tốt hơn!', tone: 'info', size: 24 });
      this.sfx('perfect');
    } else if (f.kind === 'set') {
      this.rust = 7;
      this.silver = 0;
      this.fx('float', f.x, f.y - 20, { text: 'Gỉ sét! Điện trở gấp đôi', tone: 'bad', size: 24 });
      this.sfx('error');
    } else {
      // Kìm: cắt bớt dây, dài bao nhiêu mất bấy nhiêu điểm thưởng tương lai nhưng R giảm hẳn
      this.len = Math.max(120, this.len * 0.6);
      this.addScore(20);
      this.fx('float', f.x, f.y - 20, { text: 'Cắt bớt dây', tone: 'info', size: 24 });
      this.sfx('clank');
    }
    f.ttl = 0;
  }

  protected step(dt: number, input: Input): void {
    this.safe = Math.max(0, this.safe - dt);
    this.rust = Math.max(0, this.rust - dt);
    this.silver = Math.max(0, this.silver - dt);
    let want = this.a;
    if (input.usingPointer) {
      if (Math.hypot(input.x - this.x, input.y - this.y) > 14) want = Math.atan2(input.y - this.y, input.x - this.x);
    } else if (input.moveX || input.moveY) want = Math.atan2(input.moveY, input.moveX);
    const diff = Math.atan2(Math.sin(want - this.a), Math.cos(want - this.a));
    this.spin = clamp(diff * 10, -6, 6);
    this.a += this.spin * dt;
    const speed = Math.min(235, 122 + this.eaten * 2.2);
    this.x += Math.cos(this.a) * speed * dt;
    this.y += Math.sin(this.a) * speed * dt;
    const w = this.width / 2 + 3;
    const cx = clamp(this.x, AX + w, BXX - w);
    const cy = clamp(this.y, AY + w, BYY - w);
    // Chạm mép bảng mạch thì trượt dọc theo mép
    this.x = cx;
    this.y = cy;
    this.travel += speed * dt;
    while (this.travel >= GAP) {
      this.travel -= GAP;
      this.trail.push(this.x, this.y);
    }
    const keep = (Math.ceil(this.len / GAP) + 12) * 2;
    if (this.trail.length > keep + 200) this.trail.splice(0, this.trail.length - keep);
    // Chạm vào thân mình: dòng đi tắt, gọi là đoản mạch
    if (this.safe <= 0) {
      const from = Math.ceil((this.width * 1.6) / GAP) + 11;
      for (let i = from; i < this.count; i++) {
        const [px, py] = this.at(i);
        if (Math.hypot(px - this.x, py - this.y) > this.width * 0.5) continue;
        this.len = Math.max(120, i * GAP);
        this.lose('Đoản mạch!');
        if (this.phase !== 'playing') return;
        break;
      }
    }
    for (const f of this.foods) {
      f.ttl -= dt;
      f.age += dt;
      if (f.ttl > 0 && Math.hypot(f.x - this.x, f.y - this.y) < 21 + this.width / 2) this.eat(f);
    }
    this.foods = this.foods.filter((f) => f.ttl > 0);
    if (!this.foods.some((f) => f.kind === 'dong') && this.R > 3 && Math.floor(this.t) % 5 === 0 && Math.floor(this.t) !== Math.floor(this.t - dt)) this.addFood('dong');
    this.stepMice(dt);
    this.report();
    if (this.I < 0.86) {
      if (this.dark === 0) this.fx('float', this.x, this.y - 40, { text: 'Đèn sắp tắt, tìm đồng hoặc kìm!', tone: 'bad', size: 26 });
      this.dark += dt;
      if (Math.floor(this.dark * 3) !== Math.floor((this.dark - dt) * 3)) this.sfx('error', 0.7);
      if (this.dark > 7) this.finish('Dây dài quá, đèn tắt ngóm');
    } else this.dark = 0;
  }

  private stepMice(dt: number): void {
    this.miceT -= dt;
    if (this.miceT <= 0) {
      this.miceT = Math.max(7, 16 - this.eaten * 0.2);
      if (this.mice.length < 3) {
        const left = this.rng.next() < 0.5;
        this.mice.push({ x: left ? AX - 20 : BXX + 20, y: this.rng.range(AY + 40, BYY - 40), vx: 0, vy: 0, bite: 0, flee: 0 });
        this.fx('float', left ? AX + 60 : BXX - 60, 120, { text: 'Chuột gặm dây!', tone: 'bad', size: 24 });
      }
    }
    for (const m of this.mice) {
      // Đầu rắn hù thì chuột chạy và rơi điểm
      if (Math.hypot(m.x - this.x, m.y - this.y) < 26 + this.width / 2) {
        this.addScore(40);
        this.fx('float', m.x, m.y - 20, { text: 'Bắt được chuột! +40', tone: 'good', size: 24 });
        this.fx('burst', m.x, m.y, { tone: 'good', n: 14 });
        this.sfx('good');
        m.bite = -99;
        continue;
      }
      let bx = this.x;
      let by = this.y;
      let best = 1e9;
      let bi = 0;
      for (let i = 14; i < this.count; i += 4) {
        const [px, py] = this.at(i);
        const d = Math.hypot(px - m.x, py - m.y);
        if (d < best) { best = d; bx = px; by = py; bi = i; }
      }
      const d = Math.hypot(bx - m.x, by - m.y) || 1;
      m.vx += (((bx - m.x) / d) * 92 - m.vx) * dt * 3;
      m.vy += (((by - m.y) / d) * 92 - m.vy) * dt * 3;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (best < this.width / 2 + 12) {
        m.bite += dt;
        if (m.bite > 0.9) {
          m.bite = -99;
          const cut = Math.max(120, bi * GAP);
          const lost = Math.round((this.len - cut) / 3);
          this.len = cut;
          this.setScore(Math.max(0, this.score - lost));
          this.fx('float', m.x, m.y - 20, { text: `Chuột cắn đứt dây −${lost}`, tone: 'bad', size: 26 });
          this.fx('burst', bx, by, { tone: 'bad', n: 18 });
          this.sfx('hit');
        }
      } else m.bite = Math.max(0, m.bite - dt);
    }
    this.mice = this.mice.filter((m) => m.bite > -50);
  }

  debug(): Record<string, unknown> {
    return { x: Math.round(this.x), y: Math.round(this.y), len: Math.round(this.len), S: +this.S.toFixed(2), I: +this.I.toFixed(2), fuses: this.fuses, eaten: this.eaten };
  }
}
