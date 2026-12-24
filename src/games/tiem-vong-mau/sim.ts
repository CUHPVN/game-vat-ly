import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

/** Mã vòng màu: vị trí trong mảng chính là chữ số. */
export const COLORS: { name: string; hex: string; ink: string }[] = [
  { name: 'đen', hex: '#2B2B30', ink: '#fff' }, { name: 'nâu', hex: '#8A4F2A', ink: '#fff' },
  { name: 'đỏ', hex: '#E03A2F', ink: '#fff' }, { name: 'cam', hex: '#F58A1F', ink: '#2B2B30' },
  { name: 'vàng', hex: '#FFD92E', ink: '#2B2B30' }, { name: 'lục', hex: '#2F9E4F', ink: '#fff' },
  { name: 'lam', hex: '#2F6FE0', ink: '#fff' }, { name: 'tím', hex: '#8A4FD0', ink: '#fff' },
  { name: 'xám', hex: '#9AA0A8', ink: '#2B2B30' }, { name: 'trắng', hex: '#FFFFFF', ink: '#2B2B30' },
];
/** Dãy trị số chuẩn hay gặp trong hộp linh kiện. */
export const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
export interface Guest { id: number; seat: number; kind: 'son' | 'doc' | 'noi'; bands: [number, number, number]; ohm: number; wait: number; max: number; gone: number; ok: boolean; opts: number[]; look: number; part: number; bad: number }
export const SEATS = [150, 370, 590, 810];
export const JAR_Y = 484;
export const jarX = (i: number): number => 69 + i * 91.4;
export const OPT = (seat: number, i: number): { x: number; y: number } => ({ x: SEATS[seat] + (i - 1) * 66, y: 268 });

export const value = (b: readonly number[]): number => (b[0] * 10 + b[1]) * 10 ** b[2];
export const show = (v: number): string => {
  const f = (x: number): string => String(Math.round(x * 100) / 100).replace('.', ',');
  return v >= 1e6 ? `${f(v / 1e6)} MΩ` : v >= 1000 ? `${f(v / 1000)} kΩ` : `${f(v)} Ω`;
};

/** Tiệm sơn điện trở: đọc số khách cần rồi chấm ba lọ màu, hoặc nhìn màu đọc ra số. */
export class TiemVongMauSim extends Sim {
  guests: Guest[] = [];
  paint: number[] = [];
  hearts = 5;
  served = 0;
  combo = 0;
  /** Nhãn số trên lọ nào còn. Càng làm giỏi nhãn càng bong. */
  label: boolean[] = [];
  flash = 0;
  cursor = 0;
  sent: { seat: number; bands: number[]; t: number } | null = null;
  patience = 1;
  tip = 1;
  private spawnT = 0;
  private ids = 0;

  protected init(): void {
    this.guests = [];
    this.paint = [];
    this.hearts = 5;
    this.served = this.combo = 0;
    this.label = Array.from({ length: 10 }, () => true);
    this.flash = 0;
    this.cursor = 0;
    this.sent = null;
    this.patience = this.tip = 1;
    this.spawnT = 0.3;
    this.ids = 0;
    this.hud('hearts', '♥♥♥♥♥');
    this.hud('served', 0);
    this.hud('combo', 'x1');
  }

  private bandsOf(): [number, number, number] {
    const v = this.served < 4 ? [10, 12, 22, 33, 47][this.rng.int(0, 5)] : E12[this.rng.int(0, 12)];
    return [Math.floor(v / 10), v % 10, this.rng.int(this.served < 2 ? 1 : 0, this.served < 5 ? 3 : this.served < 14 ? 4 : 5)];
  }

  private spawn(): void {
    const free = SEATS.map((_, i) => i).filter((i) => !this.guests.some((g) => g.seat === i));
    if (!free.length) return;
    const seat = free[this.rng.int(0, free.length)];
    let bands = this.bandsOf();
    for (let i = 0; i < 8 && this.guests.some((g) => value(g.bands) === value(bands)); i++) bands = this.bandsOf();
    const u = this.rng.next();
    const kind = this.served < 3 ? 'son' : u < 0.3 ? 'doc' : u < 0.45 && this.served >= 10 ? 'noi' : 'son';
    const ohm = value(bands);
    const max = (kind === 'noi' ? 40 : 28) * Math.max(0.5, 1 - this.served * 0.012) * this.patience;
    const opts = [ohm];
    // Hai phương án nhiễu: nhầm hệ số nhân, nhầm thứ tự hai vòng đầu
    const swap = value([bands[1], bands[0], bands[2]]);
    for (const w of [ohm * 10, swap === ohm || bands[1] === 0 ? ohm / 10 : swap, ohm * 100]) if (opts.length < 3 && !opts.includes(w) && w >= 1) opts.push(w);
    for (let i = 2; i > 0; i--) { const j = this.rng.int(0, i + 1); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    this.guests.push({ id: this.ids++, seat, kind, bands, ohm: kind === 'noi' ? ohm * 2 : ohm, wait: max, max, gone: 0, ok: false, opts, look: this.rng.int(0, 6), part: 0, bad: 0 });
    this.sfx('pickup', 0.9);
  }

  private dab(i: number): void {
    if (this.sent) return;
    this.cursor = i;
    this.paint.push(i);
    this.sfx('click', 0.8 + i * 0.07);
    if (this.paint.length < 3) return;
    const v = value(this.paint);
    const need = this.guests.filter((g) => !g.gone && g.kind !== 'doc' && (g.kind === 'noi' ? g.ohm / 2 === v : g.ohm === v)).sort((a, b) => a.wait - b.wait)[0];
    if (!need) {
      this.miss(480, 372, `${show(v)}: không ai cần`);
      this.paint = [];
      return;
    }
    this.sent = { seat: need.seat, bands: this.paint, t: 0 };
    this.paint = [];
    if (need.kind === 'noi' && need.part === 0) {
      need.part = 1;
      need.wait = Math.min(need.max, need.wait + 6);
      this.fx('float', SEATS[need.seat], 150, { text: 'Thêm một con nữa', tone: 'info', size: 22 });
      this.sfx('good', 0.9);
      return;
    }
    this.serve(need);
  }

  private miss(x: number, y: number, text: string): void {
    this.combo = 0;
    this.hud('combo', 'x1');
    this.flash = 0.35;
    for (const g of this.guests) if (!g.gone) g.wait -= 2;
    this.fx('float', x, y, { text, tone: 'bad', size: 24 });
    this.fx('shake', 0, 0, { n: 5 });
    this.sfx('error');
  }

  private serve(g: Guest): void {
    g.gone = 0.01;
    g.ok = true;
    this.served += 1;
    this.combo += 1;
    const k = Math.min(5, 1 + Math.floor(this.combo / 3));
    const pts = Math.round(((g.kind === 'noi' ? 90 : g.kind === 'doc' ? 40 : 50) + 40 * (g.wait / g.max)) * k * this.tip);
    this.addScore(pts);
    this.hud('served', this.served);
    this.hud('combo', `x${k}`);
    this.fx('float', SEATS[g.seat], 138, { text: `+${pts}`, tone: 'gold', size: 28 });
    this.fx('burst', SEATS[g.seat], 190, { tone: 'gold', n: 14 });
    this.sfx('good', 0.9 + Math.min(0.8, this.combo * 0.06));
    // Từ khách thứ 8, cứ hai khách lại bong một nhãn; nhớ được màu nào thì khỏi cần nhãn
    if (this.served >= 8 && this.served % 2 === 0) {
      const left = this.label.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
      if (left.length > 2) {
        const i = left[this.rng.int(0, left.length)];
        this.label[i] = false;
        this.fx('float', jarX(i), 430, { text: 'Bong nhãn!', tone: 'info', size: 18 });
      }
    }
    if (this.served % 9 === 0) this.upgrade();
  }

  private upgrade(): void {
    const opts = [
      { icon: '🏷️', title: 'Dán lại nhãn', desc: 'Ba lọ được dán lại số', run: () => { for (let k = 0; k < 3; k++) { const off = this.label.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); if (off.length) this.label[off[this.rng.int(0, off.length)]] = true; } } },
      { icon: '🍵', title: 'Mời trà', desc: 'Khách mới chờ lâu hơn 18%', run: () => { this.patience *= 1.18; } },
      { icon: '💰', title: 'Bảng hiệu', desc: 'Điểm mỗi khách tăng 25%', run: () => { this.tip *= 1.25; } },
      { icon: '♥', title: 'Nghỉ tay', desc: 'Hồi hai tim', run: () => { this.hearts = Math.min(5, this.hearts + 2); this.hud('hearts', '♥'.repeat(this.hearts)); } },
    ];
    opts.splice(this.hearts > 3 ? 3 : this.rng.int(1, 3), 1);
    this.ask(`Đã phục vụ ${this.served} khách`, 'Sắm gì cho tiệm?', opts.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => opts[i].run());
  }

  protected step(dt: number, input: Input): void {
    this.flash = Math.max(0, this.flash - dt);
    if (this.sent) { this.sent.t += dt * 4.5; if (this.sent.t >= 1) this.sent = null; }
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawn();
      this.spawnT = this.served < 2 ? 5 : Math.max(2.6, 6.6 - this.served * 0.11);
    }
    if (input.ptrPressed || (input.btnPressed && input.usingPointer)) {
      if (input.y > 432) {
        const i = Math.round((input.x - 69) / 91.4);
        if (i >= 0 && i < 10) this.dab(i);
      } else if (Math.hypot(input.x - 668, input.y - 366) < 34 && this.paint.length) { this.paint.pop(); this.sfx('whoosh'); } else {
        for (const g of this.guests) if (!g.gone && g.kind === 'doc') for (let i = 0; i < 3; i++) {
          const p = OPT(g.seat, i);
          if (Math.abs(p.x - input.x) < 33 && Math.abs(p.y - input.y) < 24) { this.answer(g, i); break; }
        }
      }
    }
    for (const k of input.keys) {
      if (k === 'ArrowLeft') this.cursor = (this.cursor + 9) % 10;
      if (k === 'ArrowRight') this.cursor = (this.cursor + 1) % 10;
      if (/^Digit\d$/.test(k)) this.dab(Number(k.slice(5)));
      if (k === 'Backspace' && this.paint.length) this.paint.pop();
    }
    if (input.btnPressed && !input.usingPointer) this.dab(this.cursor);
    for (const g of this.guests) {
      g.bad = Math.max(0, g.bad - dt);
      if (g.gone) { g.gone += dt; continue; }
      g.wait -= dt;
      if (g.wait <= 0) this.leave(g);
      if (this.phase !== 'playing') return;
    }
    this.guests = this.guests.filter((g) => g.gone < 0.7);
  }

  private answer(g: Guest, i: number): void {
    if (g.opts[i] === g.ohm) { this.serve(g); return; }
    g.bad = 0.5;
    g.wait -= g.max * 0.3;
    this.miss(SEATS[g.seat], 150, 'Đọc nhầm rồi');
  }

  private leave(g: Guest): void {
    g.gone = 0.01;
    this.combo = 0;
    this.hearts -= 1;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.hud('combo', 'x1');
    this.fx('float', SEATS[g.seat], 138, { text: 'Bỏ về mất', tone: 'bad', size: 26 });
    this.sfx('error');
    if (this.hearts <= 0) this.end('Hết khách', [`Phục vụ ${this.served} người, nhớ được ${this.label.filter((v) => !v).length} màu không cần nhãn`, 'Mẹo: hai vòng đầu là hai chữ số, vòng thứ ba là số chữ số 0 thêm vào sau'], this.served >= 25);
  }

  debug(): Record<string, unknown> {
    return { hearts: this.hearts, served: this.served, combo: this.combo, guests: this.guests.length, labels: this.label.filter(Boolean).length };
  }
}
