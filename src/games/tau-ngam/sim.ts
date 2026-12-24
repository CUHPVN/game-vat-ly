import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type LootKind = 'so' | 'ngoc' | 'binh' | 'vang' | 'ruong' | 'khi';
export const LOOT: Record<LootKind, { name: string; kg: number; worth: number }> = {
  so: { name: 'Vỏ sò', kg: 1, worth: 10 }, ngoc: { name: 'Ngọc trai', kg: 1, worth: 35 }, binh: { name: 'Bình cổ', kg: 3, worth: 50 },
  vang: { name: 'Thỏi vàng', kg: 6, worth: 130 }, ruong: { name: 'Rương báu', kg: 9, worth: 260 }, khi: { name: 'Bọt khí', kg: 0, worth: 0 },
};
export interface Loot { kind: LootKind; x: number; y: number; got: boolean }
export interface Foe { kind: 'sua' | 'min' | 'ca'; x: number; y: number; x0: number; y0: number; ph: number; vx: number; dead: boolean }
/** Độ sâu tính bằng điểm ảnh, mười điểm là một mét. */
export const BED = 1700;
export const SALT = 950;
const GRAV = 1000;
const HULL = 0.72;
const TANK = 0.52;
const VMAX = 235;
const KG = 0.0125;

/** Tàu Ngầm Ham Ngọc: nổi hay chìm là do lực đẩy Archimedes so với trọng lượng. */
export class TauNgamSim extends Sim {
  x = 480;
  y = 0;
  vx = 0;
  vy = 0;
  tank = 0;
  vol = 1;
  cargo: LootKind[] = [];
  loot: Loot[] = [];
  foes: Foe[] = [];
  air = 34;
  airMax = 34;
  motor = 175;
  hearts = 3;
  trip = 1;
  safe = 0;
  deep = 0;
  blowing = false;
  private hiss = 0;

  protected init(): void {
    this.x = 480; this.y = 0;
    this.vx = this.vy = 0;
    this.tank = 0;
    this.vol = 1;
    this.cargo = [];
    this.airMax = this.air = 34;
    this.motor = 175;
    this.hearts = 3;
    this.trip = 1;
    this.safe = this.deep = 0;
    this.stock();
    this.hud('hearts', '♥♥♥');
    this.weightHud();
  }

  get kg(): number { return this.cargo.reduce((a, k) => a + LOOT[k].kg, 0); }
  /** Trọng lượng: vỏ tàu, nước trong khoang, đồ đã nhặt. */
  get weight(): number { return HULL + TANK * this.tank + this.kg * KG; }
  /** Trọng lượng riêng của nước: dưới sâu là nước mặn, nặng hơn. */
  dens(y = this.y): number { return y > SALT ? 1.1 : 1; }
  /** Lực đẩy Archimedes = trọng lượng riêng của nước nhân thể tích phần chìm. */
  get lift(): number { return this.dens() * this.vol * clamp((this.y + 24) / 48, 0, 1); }
  /** Chở được bao nhiêu cân mà xả hết nước vẫn nổi lên khá nhanh trong nước ngọt. */
  get cap(): number { return Math.floor((this.vol - HULL - 0.1) / KG); }

  private stock(): void {
    this.loot = [];
    this.foes = [];
    const n = this.trip;
    const put = (kind: LootKind, count: number, a: number, b: number): void => {
      for (let i = 0; i < count; i++) this.loot.push({ kind, x: this.rng.range(50, 910), y: this.rng.range(a, b), got: false });
    };
    put('so', 6, 150, 650); put('ngoc', 7, 300, 1300); put('binh', 5, 500, 1450); put('vang', 4, 850, BED - 40); put('ruong', 2, 1300, BED - 30); put('khi', 3, 500, 1500);
    const foe = (kind: Foe['kind'], count: number, a: number, b: number): void => {
      for (let i = 0; i < count; i++) {
        const x = this.rng.range(60, 900); const y = this.rng.range(a, b);
        this.foes.push({ kind, x, y, x0: x, y0: y, ph: this.rng.range(0, 6), vx: this.rng.next() < 0.5 ? 60 : -60, dead: false });
      }
    };
    foe('sua', Math.min(12, 1 + n), 320, 1500);
    foe('min', Math.min(9, n - 1), 700, BED - 80);
    foe('ca', Math.min(5, n - 2), 500, 1500);
  }

  private weightHud(): void {
    this.hud('kg', `${this.kg}/${this.cap} kg`);
    this.hud('trip', this.trip);
  }

  protected step(dt: number, input: Input): void {
    this.safe = Math.max(0, this.safe - dt);
    this.blowing = input.btnDown;
    this.tank = clamp(this.tank + (this.blowing ? -1.25 : 0.85) * dt, 0, 1);
    this.hiss -= dt;
    if (this.blowing && this.tank > 0 && this.hiss <= 0) { this.sfx('whoosh', 1.6); this.hiss = 0.35; }
    if (input.altPressed) this.dump();
    const want = input.moveX ? input.moveX * this.motor : input.usingPointer ? clamp((input.x - this.x) * 2.4, -this.motor, this.motor) : 0;
    this.vx += (want - this.vx) * Math.min(1, dt * 3.4);
    // F = P − F_A, chia cho khối lượng ra gia tốc
    this.vy += ((this.weight - this.lift) / this.weight) * GRAV * dt;
    this.vy = clamp(this.vy - this.vy * 0.95 * dt, -VMAX, VMAX);
    this.x = clamp(this.x + this.vx * dt, 34, 926);
    this.y += this.vy * dt;
    if (this.y > BED - 20) { this.y = BED - 20; this.vy = Math.min(0, this.vy); }
    if (this.y < -26) { this.y = -26; this.vy = Math.max(0, this.vy); }
    this.deep = Math.max(this.deep, this.y);
    this.breathe(dt);
    if (this.phase !== 'playing' || this.choice) return;
    for (const q of this.loot) if (!q.got && Math.hypot(q.x - this.x, q.y - this.y) < 38) this.grab(q);
    for (const f of this.foes) this.move(f, dt);
  }

  private breathe(dt: number): void {
    if (this.y < 26) {
      this.air = Math.min(this.airMax, this.air + dt * 40);
      if (this.cargo.length && Math.abs(this.vy) < 90) this.sell();
    } else this.air -= dt;
    this.hud('air', `${Math.max(0, Math.ceil(this.air))} s`);
    if (this.air < 8 && this.y > 26 && Math.floor(this.air * 2) !== Math.floor((this.air + dt) * 2)) this.sfx('tick', 1.4);
    if (this.air > 0) return;
    this.hurt('Hết dưỡng khí!');
    if (this.phase !== 'playing') return;
    this.cargo = [];
    this.y = 0; this.vy = 0; this.tank = 0;
    this.air = this.airMax;
    this.weightHud();
  }

  private grab(q: Loot): void {
    q.got = true;
    if (q.kind === 'khi') {
      this.air = Math.min(this.airMax, this.air + 9);
      this.fx('float', q.x, q.y - 20, { text: 'Dưỡng khí +9 s', tone: 'info', size: 22 });
      this.sfx('power');
      return;
    }
    const it = LOOT[q.kind];
    this.cargo.push(q.kind);
    this.weightHud();
    this.fx('float', q.x, q.y - 20, { text: `${it.name} ${it.kg} kg`, tone: 'gold', size: 22 });
    this.sfx('pickup', 1.2 - it.kg * 0.05);
    if (this.kg > this.cap) { this.fx('float', q.x, q.y - 48, { text: 'Nặng quá, coi chừng không nổi được!', tone: 'bad', size: 21 }); this.sfx('error'); }
  }

  /** Vứt món nặng nhất cho nhẹ tàu. */
  private dump(): void {
    if (!this.cargo.length) { this.sfx('error'); return; }
    let i = 0;
    this.cargo.forEach((k, j) => { if (LOOT[k].kg > LOOT[this.cargo[i]].kg) i = j; });
    const [k] = this.cargo.splice(i, 1);
    this.weightHud();
    this.fx('float', this.x, this.y + 40, { text: `Vứt ${LOOT[k].name.toLowerCase()}`, tone: 'info', size: 21 });
    this.sfx('clank');
  }

  private sell(): void {
    const sum = this.cargo.reduce((a, k) => a + LOOT[k].worth, 0);
    const mult = 1 + Math.min(1.5, (this.cargo.length - 1) * 0.12);
    const pts = Math.round(sum * mult);
    this.addScore(pts);
    this.fx('float', this.x, this.y - 46, { text: `Bán được +${pts}`, tone: 'gold', size: 32 });
    this.fx('burst', this.x, this.y - 10, { tone: 'gold', n: 26 });
    this.sfx('win');
    this.cargo = [];
    this.trip += 1;
    this.air = this.airMax;
    this.vy = 0; this.tank = 0;
    this.stock();
    this.weightHud();
    this.ask('Về tới mặt nước', `Chuyến ${this.trip} nhiều sứa và mìn hơn. Nâng cấp một món`, [
      { icon: '🎈', title: 'Vỏ tàu to hơn', desc: 'Chiếm chỗ nhiều nước hơn, chở thêm được 6 kg' },
      { icon: '🫧', title: 'Bình dưỡng khí', desc: 'Lặn lâu thêm 9 giây' },
      { icon: '⚙️', title: 'Chân vịt', desc: 'Chạy ngang nhanh hơn 20%' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa năm mạng', disabled: this.hearts >= 5 },
    ], (i) => {
      if (i === 0) this.vol += 0.075; else if (i === 1) { this.airMax += 9; this.air = this.airMax; } else if (i === 2) this.motor *= 1.2;
      else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
      this.weightHud();
    });
  }

  private move(f: Foe, dt: number): void {
    if (f.dead) return;
    f.ph += dt;
    if (f.kind === 'sua') { f.y = f.y0 + Math.sin(f.ph * 0.9) * 70; f.x = f.x0 + Math.sin(f.ph * 0.4) * 24; }
    if (f.kind === 'ca') {
      const near = Math.hypot(f.x - this.x, f.y - this.y) < 210 && this.safe <= 0;
      if (near) { f.vx += Math.sign(this.x - f.x) * 170 * dt; f.y += Math.sign(this.y - f.y) * 46 * dt; }
      f.vx = clamp(f.vx, -130, 130);
      f.x += f.vx * dt;
      if (f.x < 40) f.vx = Math.abs(f.vx); else if (f.x > 920) f.vx = -Math.abs(f.vx);
    }
    if (this.safe > 0 || this.y < 40 || Math.hypot(f.x - this.x, f.y - this.y) > (f.kind === 'ca' ? 42 : 40)) return;
    if (f.kind === 'min') { f.dead = true; this.fx('boom', f.x, f.y, { tone: 'bad', n: 34, size: 130 }); this.sfx('boom'); }
    this.vx += Math.sign(this.x - f.x) * 170;
    this.hurt(f.kind === 'sua' ? 'Sứa chích!' : f.kind === 'min' ? 'Trúng mìn!' : 'Cá mập cắn!');
  }

  private hurt(why: string): void {
    this.hearts -= 1;
    this.safe = 2;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', this.x, this.y - 40, { text: why, tone: 'bad', size: 26 });
    this.fx('shake', 0, 0, { n: 12 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Tàu nằm lại dưới đáy', [`${this.trip - 1} chuyến về bến, lặn sâu nhất ${Math.round(this.deep / 10)} m`, 'Mẹo: chở nặng thì nổi chậm, nhớ về sớm hơn'], this.trip > 5);
  }

  debug(): Record<string, unknown> {
    return { trip: this.trip, hearts: this.hearts, y: Math.round(this.y), kg: this.kg, air: Math.round(this.air), vol: +this.vol.toFixed(2) };
  }
}
