import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

export const DAY = 40;
export const HOUSES = 40;
export const CRANK = { x: 92, y: 452, r: 56 };
export const ROW = { x: 640, y: 62, w: 304, h: 70 };
export type Item = 'nuoc' | 'gio' | 'nang' | 'binh' | 'tram' | 'nha';
export const ITEMS: { id: Item; name: string; icon: string; base: number; grow: number }[] = [
  { id: 'nha', name: 'Thắp thêm một nhà', icon: '🏠', base: 10, grow: 1.155 },
  { id: 'nuoc', name: 'Guồng nước', icon: '💧', base: 14, grow: 1.26 },
  { id: 'gio', name: 'Cối xay gió', icon: '🌀', base: 55, grow: 1.28 },
  { id: 'nang', name: 'Pin mặt trời', icon: '☀️', base: 150, grow: 1.3 },
  { id: 'binh', name: 'Bình trữ điện', icon: '🔋', base: 45, grow: 1.95 },
  { id: 'tram', name: 'Trạm tăng áp', icon: '⚡', base: 80, grow: 2.3 },
];
const LOSS = [0.4, 0.28, 0.19, 0.12, 0.07, 0.04];
export type Boost = 'nuoc' | 'gio' | 'nang';

/** Làng Sáng Đèn: quay tay lấy điện, xây máy phát, giảm hao phí, thắp sáng cả làng trước Tết. */
export class LangSangSim extends Sim {
  e = 0;
  has: Record<Item, number> = { nha: 0, nuoc: 0, gio: 0, nang: 0, binh: 0, tram: 0 };
  time = 200;
  clock = 0;
  wind = 1;
  spin = 0;
  /** Bong bóng thời tiết đang bay: bấm vào thì nguồn đó mạnh gấp ba một lúc. */
  bub: { kind: Boost; x: number; y: number; life: number } | null = null;
  boost: { kind: Boost; t: number } | null = null;
  nextBub = 9;
  hand = 1;
  led = 1;
  bubLong = 7;
  waste = 0;
  made = 0;
  sel = 0;

  protected init(): void {
    this.e = 0;
    this.has = { nha: 0, nuoc: 0, gio: 0, nang: 0, binh: 0, tram: 0 };
    this.time = 200;
    this.clock = DAY * 0.12;
    this.wind = 1;
    this.spin = this.waste = this.made = this.sel = 0;
    this.bub = null;
    this.boost = null;
    this.nextBub = 9;
    this.hand = this.led = 1;
    this.bubLong = 7;
    this.show();
  }

  /** Nắng: 1 lúc giữa trưa, 0 vào ban đêm. */
  get sun(): number { return Math.max(0, Math.sin((this.clock / DAY) * Math.PI * 2)); }
  get loss(): number { return LOSS[Math.min(LOSS.length - 1, this.has.tram)]; }
  get cap(): number { return Math.round(90 * 2.1 ** this.has.binh); }
  private up(k: Boost): number { return this.boost?.kind === k ? 3 : 1; }
  raw(k: Boost): number {
    if (k === 'nuoc') return this.has.nuoc * 1.3 * this.up(k);
    if (k === 'gio') return this.has.gio * 4.2 * this.wind * this.up(k);
    return this.has.nang * 17 * this.sun * this.up(k);
  }
  /** Điện các máy phát ra mỗi giây, chưa trừ hao phí. */
  get gross(): number { return this.raw('nuoc') + this.raw('gio') + this.raw('nang'); }
  get net(): number { return this.gross * (1 - this.loss); }
  get turn(): number { return this.hand * (1 + this.has.nha * 0.12 + this.has.nuoc * 0.15); }
  cost(i: number): number { const q = ITEMS[i]; return Math.round(q.base * q.grow ** this.has[q.id] * (q.id === 'nha' ? this.led : 1)); }
  full(i: number): boolean { const q = ITEMS[i]; return (q.id === 'nha' && this.has.nha >= HOUSES) || (q.id === 'tram' && this.has.tram >= LOSS.length - 1) || (q.id === 'binh' && this.has.binh >= 7); }

  private show(): void {
    this.hud('time', `${Math.max(0, Math.ceil(this.time))} giây`);
    this.hud('houses', `${this.has.nha}/${HOUSES}`);
    this.hud('loss', `${Math.round(this.loss * 100)}%`);
  }

  protected step(dt: number, input: Input): void {
    this.time -= dt;
    this.clock += dt;
    this.wind = Math.max(0, 1 + 0.75 * Math.sin(this.clock * 0.47) + 0.45 * Math.sin(this.clock * 1.13 + 1));
    this.spin *= 1 - Math.min(1, dt * 2.2);
    if (this.boost) { this.boost.t -= dt; if (this.boost.t <= 0) this.boost = null; }
    this.gain(this.net * dt);
    this.made += this.gross * dt;
    this.waste += this.gross * this.loss * dt;
    this.bubble(dt);
    for (const k of input.keys) { if (k === 'ArrowDown') this.sel = (this.sel + 1) % ITEMS.length; if (k === 'ArrowUp') this.sel = (this.sel + ITEMS.length - 1) % ITEMS.length; }
    if (input.altPressed) this.buy(this.sel);
    if (input.btnPressed) this.press(input);
    if (this.phase === 'playing' && !this.choice) this.show();
    if (this.time <= 0 && this.phase === 'playing') this.over(false);
  }

  private gain(q: number): void { this.e = Math.min(Math.max(this.e, this.cap), this.e + q); }

  private press(input: Input): void {
    const { x, y } = input;
    if (input.usingPointer) {
      if (this.bub && Math.hypot(x - this.bub.x, y - this.bub.y) < 46) { this.pop(); return; }
      if (x > ROW.x) { const i = Math.floor((y - ROW.y) / ROW.h); if (i >= 0 && i < ITEMS.length) { this.sel = i; this.buy(i); } return; }
      if (Math.hypot(x - CRANK.x, y - CRANK.y) > CRANK.r + 26) return;
    } else if (this.bub && this.bub.life < 2.5) { this.pop(); return; }
    const q = this.turn;
    this.gain(q);
    this.spin = Math.min(16, this.spin + 4);
    this.addScore(1);
    this.fx('float', CRANK.x + this.rng.range(-26, 26), CRANK.y - 62, { text: `+${q < 10 ? q.toFixed(1).replace('.', ',') : Math.round(q)}`, tone: 'gold', size: 19 });
    this.sfx('tick', 0.8 + this.spin * 0.05);
  }

  buy(i: number): boolean {
    const q = ITEMS[i];
    const p = this.cost(i);
    if (this.full(i)) return false;
    if (this.e < p) {
      this.sfx('error');
      this.fx('float', ROW.x - 60, ROW.y + i * ROW.h + 36, { text: p > this.cap ? 'Bình chứa nhỏ quá!' : `Còn thiếu ${Math.ceil(p - this.e)}`, tone: 'info', size: 20 });
      return false;
    }
    this.e -= p;
    this.has[q.id] += 1;
    this.fx('burst', ROW.x + 36, ROW.y + i * ROW.h + 34, { tone: 'gold', n: 10 });
    if (q.id !== 'nha') { this.addScore(15); this.sfx('power', 0.9 + i * 0.05); this.show(); return true; }
    const n = this.has.nha;
    this.addScore(20 + n * 2);
    this.sfx('coin', 0.8 + n * 0.015);
    const h = home(n - 1);
    this.fx('burst', h.x, h.y, { tone: 'gold', n: 16 });
    this.fx('float', h.x, h.y - 26, { text: `Nhà thứ ${n}`, tone: 'good', size: 19 });
    this.show();
    if (n >= HOUSES) { this.over(true); return true; }
    if (n % 10 === 0) this.gift(n);
    return true;
  }

  private gift(n: number): void {
    this.ask(`${n} nhà đã sáng`, 'Cả làng góp sức, chọn một việc', [
      { icon: '💡', title: 'Đổi sang đèn LED', desc: 'Thắp mỗi nhà rẻ hơn 20%', disabled: this.led < 0.6 },
      { icon: '💪', title: 'Hội trai làng', desc: 'Mỗi vòng quay tay được gấp ba' },
      { icon: '🎈', title: 'Đài khí tượng', desc: 'Nắng to, gió lớn, nước lũ kéo dài thêm 5 giây' },
    ], (i) => {
      if (i === 0) this.led *= 0.8;
      else if (i === 1) this.hand *= 3;
      else this.bubLong += 5;
    });
  }

  private bubble(dt: number): void {
    if (this.bub) {
      this.bub.life -= dt;
      this.bub.x += 34 * dt;
      if (this.bub.life <= 0) this.bub = null;
      return;
    }
    this.nextBub -= dt;
    if (this.nextBub > 0) return;
    const own = (['nuoc', 'gio', 'nang'] as const).filter((k) => this.has[k] > 0 && (k !== 'nang' || this.sun > 0.2));
    this.nextBub = this.rng.range(10, 16);
    if (!own.length) return;
    this.bub = { kind: own[this.rng.int(0, own.length)], x: this.rng.range(180, 420), y: this.rng.range(110, 190), life: 6 };
    this.sfx('pickup', 1.4);
  }

  private pop(): void {
    if (!this.bub) return;
    const k = this.bub.kind;
    this.boost = { kind: k, t: this.bubLong };
    this.addScore(25);
    this.fx('float', this.bub.x, this.bub.y, { text: `${k === 'nuoc' ? 'Nước về!' : k === 'gio' ? 'Gió lớn!' : 'Nắng to!'} x3`, tone: 'gold', size: 28 });
    this.fx('burst', this.bub.x, this.bub.y, { tone: 'gold', n: 20 });
    this.sfx('perfect');
    this.bub = null;
  }

  private over(win: boolean): void {
    if (win) this.addScore(Math.round(this.time) * 15 + 500);
    const share = this.made ? Math.round((this.waste / this.made) * 100) : 0;
    this.end(win ? 'Cả làng sáng đèn!' : 'Tết tới rồi', [
      `Thắp được ${this.has.nha} trên ${HOUSES} nhà${win ? `, còn dư ${Math.round(this.time)} giây` : ''}`,
      `Phát ra ${Math.round(this.made)} kWh, mất trên đường dây ${share}%`,
      'Mẹo: pin mặt trời mạnh nhất nhưng đêm thì nghỉ, nhớ có guồng nước và bình trữ đi kèm',
    ], win);
  }

  debug(): Record<string, unknown> {
    return { houses: this.has.nha, e: Math.round(this.e), net: +this.net.toFixed(1), time: Math.round(this.time), has: Object.values(this.has).join('/') };
  }
}

/** Chỗ của từng ngôi nhà trong làng, năm dãy tám nhà. */
export function home(i: number): { x: number; y: number } {
  const r = Math.floor(i / 8);
  const c = i % 8;
  return { x: 208 + c * 52 + (r % 2) * 20, y: 300 + r * 48 };
}
