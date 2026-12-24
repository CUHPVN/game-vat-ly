import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const FX0 = 110;
export const FX1 = 850;
export const F0 = 88;
export const F1 = 108;
const WORDS = ['GIO LANH', 'TAU DEN BEN', 'MUA SAO BANG', 'CA VOI HAT', 'DEN BIEN SANG', 'BANH MI NONG', 'TRANG LEN ROI', 'CHIM DI CU', 'HOP LUC NUA DEM', 'MAY BAY GIAY', 'BAO SAP TOI', 'KHO BAU DUOI CAU'];
const SHOW = ['GIÓ LẠNH', 'TÀU ĐẾN BẾN', 'MƯA SAO BĂNG', 'CÁ VOI HÁT', 'ĐÈN BIỂN SÁNG', 'BÁNH MÌ NÓNG', 'TRĂNG LÊN RỒI', 'CHIM DI CƯ', 'HỌP LÚC NỬA ĐÊM', 'MÁY BAY GIẤY', 'BÃO SẮP TỚI', 'KHO BÁU DƯỚI CẦU'];
export interface Jam { f: number; v: number; ph: number }

/** Mạch LC cộng hưởng: thu mạnh nhất khi f₀ = 1/(2π√LC) trùng tần số đài. Q lớn thì vạch hẹp mà cao. */
export class DoSongSim extends Sim {
  /** Tần số riêng của mạch, MHz. */
  f = 98;
  /** Bề rộng nửa vạch, MHz. Nhỏ là mạch nhọn. */
  width = 1.5;
  sharp = false;
  sig = 95;
  sv = 0;
  mode: 'troi' | 'nhay' | 'luon' = 'troi';
  jams: Jam[] = [];
  got = 0;
  /** Mức bị dò ra vị trí, 100 là lộ. */
  trace = 0;
  level = 1;
  msg = 0;
  letters: number[] = [];
  bank = 0;
  gain = 0;
  noise = 0;
  combo = 0;
  calm = 1;
  trim = 1;
  wide = 1;
  private hopT = 0;
  private aim = 95;
  private pop = 0;

  protected init(): void {
    this.f = 98;
    this.width = 1.5;
    this.level = 1;
    this.trace = this.bank = this.combo = this.pop = 0;
    this.calm = this.trim = this.wide = 1;
    this.newMessage();
    this.hud('trace', '0%');
  }

  get text(): string { return SHOW[this.msg]; }
  get open(): number { return Math.floor(this.got * this.letters.length); }

  private newMessage(): void {
    this.msg = (this.level - 1 + (this.seed % WORDS.length)) % WORDS.length;
    this.letters = [...SHOW[this.msg]].map((ch, i) => (ch === ' ' ? -1 : i)).filter((i) => i >= 0);
    this.got = 0;
    this.sig = this.aim = this.rng.range(F0 + 2, F1 - 2);
    this.sv = 0;
    this.hopT = 3;
    this.mode = this.level % 4 === 0 ? 'nhay' : this.level % 3 === 0 ? 'luon' : 'troi';
    const n = this.level < 2 ? 0 : this.level < 5 ? 1 : 2;
    this.jams = Array.from({ length: n }, () => ({ f: this.rng.range(F0 + 1, F1 - 1), v: this.rng.range(0.5, 1) * (this.rng.next() < 0.5 ? 1 : -1) * (0.7 + this.level * 0.09), ph: this.rng.range(0, 6) }));
    this.hud('msg', this.level);
  }

  /** Độ đáp ứng của mạch ở tần số q, 0..1. */
  resp(q: number): number { const d = (q - this.f) / this.width; return 1 / Math.sqrt(1 + d * d * 4); }

  private drift(dt: number): void {
    const lvl = Math.min(1, this.level / 10);
    this.hopT -= dt;
    if (this.mode === 'nhay') {
      if (this.hopT <= 0) {
        this.hopT = 3.4 - lvl * 1.1;
        this.sig = this.aim = clamp(this.sig + (this.rng.next() < 0.5 ? -1 : 1) * this.rng.range(3, 7), F0 + 1, F1 - 1);
        if (this.sig < F0 + 1.5 || this.sig > F1 - 1.5) this.sig = this.rng.range(F0 + 4, F1 - 4);
        this.fx('float', this.px(this.sig), 260, { text: 'Đài nhảy tần!', tone: 'info', size: 22 });
        this.sfx('zap', 1.4);
      }
      return;
    }
    if (this.hopT <= 0) {
      this.hopT = this.rng.range(1.3, 2.8) - lvl * 0.6;
      this.aim = clamp(this.sig + this.rng.range(-6, 6), F0 + 1, F1 - 1);
    }
    const vmax = (this.mode === 'luon' ? 2.3 : 1.7) + lvl * 2.1;
    this.sv += clamp((this.aim - this.sig) * 2 - this.sv, -5 * dt, 5 * dt);
    this.sv = clamp(this.sv, -vmax, vmax);
    this.sig = clamp(this.sig + this.sv * dt + (this.mode === 'luon' ? Math.sin(this.t * 3.1) * 2.6 * dt : 0), F0 + 0.6, F1 - 0.6);
  }

  px(f: number): number { return FX0 + ((f - F0) / (F1 - F0)) * (FX1 - FX0); }

  protected step(dt: number, input: Input): void {
    this.sharp = input.btnDown;
    const want = (this.sharp ? 0.42 * this.trim : 1.7 * this.wide);
    this.width += (want - this.width) * Math.min(1, dt * 9);
    if (input.usingPointer) {
      const to = F0 + ((clamp(input.x, FX0, FX1) - FX0) / (FX1 - FX0)) * (F1 - F0);
      // Tụ xoay có quán tính nhẹ
      this.f += (to - this.f) * Math.min(1, dt * 11);
    } else this.f = clamp(this.f + input.moveX * dt * (this.sharp ? 4 : 9), F0, F1);
    this.drift(dt);
    for (const j of this.jams) {
      j.f += j.v * dt * (1 + 0.5 * Math.sin(this.t + j.ph));
      if (j.f < F0 + 0.5 || j.f > F1 - 0.5) j.v *= -1;
      j.f = clamp(j.f, F0 + 0.5, F1 - 0.5);
    }
    const on = this.resp(this.sig);
    this.noise = this.jams.reduce((m, j) => Math.max(m, this.resp(j.f)), 0);
    // Mạch nhọn cho tín hiệu cao gấp mấy lần mạch tù
    const peak = 0.42 / this.width;
    this.gain = on > 0.55 ? (on - 0.35) * (0.05 + peak * 0.13) : 0;
    const bad = this.noise > 0.55 ? this.noise : 0;
    this.got = clamp(this.got + (this.gain * (bad ? 0.35 : 1) - (on < 0.4 ? 0.012 : 0)) * dt, 0, 1);
    this.trace += (0.95 + this.level * 0.17 + bad * 7 - (on > 0.8 && this.sharp && !bad ? 1.7 : 0)) * this.calm * dt;
    this.trace = Math.max(0, this.trace);
    this.pop -= dt;
    if (this.gain > 0 && !bad) {
      this.combo += dt;
      this.bank += this.gain * dt * 900 * Math.min(3, 1 + this.combo * 0.12);
      if (this.pop <= 0 && this.bank >= 5) {
        const p = Math.round(this.bank);
        this.bank = 0;
        this.pop = 0.9;
        this.addScore(p);
        this.fx('float', this.px(this.sig), 236, { text: `+${p}`, tone: this.sharp ? 'gold' : 'good', size: this.sharp ? 27 : 20 });
        this.sfx('pickup', 0.8 + Math.min(1, this.combo * 0.08));
      }
    } else this.combo = Math.max(0, this.combo - dt * 3);
    if (bad && this.tick % 40 === 0) {
      this.fx('float', this.px(this.f), 300, { text: 'Đài phá sóng!', tone: 'bad', size: 22 });
      this.sfx('error', 0.7);
    }
    this.tone(180 + on * 420, bad ? 0.02 : 0.02 + on * 0.1);
    this.hud('trace', `${Math.min(100, Math.floor(this.trace))}%`);
    this.hud('freq', `${this.f.toFixed(1).replace('.', ',')} MHz`);
    this.hud('q', this.sharp ? 'nhọn' : 'tù');
    if (this.trace >= 100) {
      this.end('Bị dò ra vị trí', [`Giải được ${this.level - 1} bản tin`, 'Mẹo: tìm đài bằng mạch tù, bám được rồi thì giữ nút cho vạch nhọn lại'], this.level > 5);
      return;
    }
    if (this.got >= 1) this.done();
  }

  private done(): void {
    const pts = 200 + this.level * 40 + Math.round(100 - this.trace);
    this.addScore(pts);
    this.fx('float', 480, 200, { text: `"${this.text}" +${pts}`, tone: 'gold', size: 38 });
    this.sfx('win');
    this.level += 1;
    this.trace = Math.max(0, this.trace - 45);
    if (this.level % 2 === 0) { this.newMessage(); return; }
    const pool = [
      { icon: '🎚️', title: 'Cuộn dây to', desc: 'Mạch nhọn rộng thêm một chút, dễ bám hơn', run: () => { this.trim *= 1.22; } },
      { icon: '📡', title: 'Ăng ten dài', desc: 'Mạch tù nghe rộng hơn, tìm đài nhanh hơn', run: () => { this.wide *= 1.18; } },
      { icon: '🕶️', title: 'Đổi chỗ trốn', desc: 'Bị dò chậm hơn 15%', run: () => { this.calm *= 0.85; } },
    ];
    this.ask(`Bản tin: ${this.text}`, 'Nâng cấp máy thu trước khi dò đài mới', pool.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => { pool[i].run(); this.newMessage(); });
  }

  debug(): Record<string, unknown> {
    return { level: this.level, got: +this.got.toFixed(2), trace: Math.round(this.trace), f: +this.f.toFixed(1), sig: +this.sig.toFixed(1), jams: this.jams.length };
  }
}
