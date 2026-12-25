import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

/** Bài hát không còn bản quyền, ghi theo bậc nửa cung tính từ Đồ. Số thứ hai là độ dài nốt. */
export const SONGS: { name: string; notes: [number, number][] }[] = [
  { name: 'Kìa con bướm vàng', notes: [[0, 1], [2, 1], [4, 1], [0, 1], [0, 1], [2, 1], [4, 1], [0, 1]] },
  { name: 'Ngôi sao nhỏ', notes: [[0, 1], [0, 1], [7, 1], [7, 1], [9, 1], [9, 1], [7, 2]] },
  { name: 'Khúc hoan ca', notes: [[4, 1], [4, 1], [5, 1], [7, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 1]] },
  { name: 'Chuông ngân vang', notes: [[4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2], [4, 1], [7, 1], [0, 1], [2, 1], [4, 2]] },
  { name: 'Chú cừu nhỏ', notes: [[4, 1], [2, 1], [0, 1], [2, 1], [4, 1], [4, 1], [4, 2], [2, 1], [2, 1], [2, 2]] },
];
export const DEG: Record<number, string> = { 0: 'Đồ', 2: 'Rê', 4: 'Mi', 5: 'Pha', 7: 'Sol', 9: 'La', 11: 'Si' };
export const BOT = 440;
export const HMAX = 300;
/** Cột khí ứng với nốt Đồ. */
const AIR0 = 236;
export interface Bottle { semi: number; len: number; shape: number; goal: number; h: number; got: 'cho' | 'chuan' | 'duoc' | 'hong' }

/** Cột khí còn trống càng ngắn thì âm càng cao: f tỉ lệ nghịch với chiều dài cột khí. */
export const airOf = (semi: number): number => AIR0 * 2 ** (-semi / 12);
export const freqOf = (air: number): number => 262 * (AIR0 / Math.max(20, air));

export class ChaiHatSim extends Sim {
  song = 0;
  bottles: Bottle[] = [];
  i = 0;
  pouring = false;
  fill = 0;
  hearts = 4;
  combo = 0;
  /** Chờ băng chuyền đưa chai kế tới. */
  slide = 0;
  /** Đang phát lại cả bài. */
  playing = -1;
  playT = 0;
  loop = 0;
  shown = 1;
  private cue = 0;

  protected init(): void {
    this.song = 0;
    this.loop = 0;
    this.hearts = 4;
    this.combo = 0;
    this.playing = -1;
    this.playT = 0;
    this.shown = 1;
    this.hud('hearts', '♥♥♥♥');
    this.hud('combo', 'x1');
    this.load();
  }

  get tune(): (typeof SONGS)[number] { return SONGS[this.song % SONGS.length]; }
  get cur(): Bottle | undefined { return this.bottles[this.i]; }
  get air(): number { return HMAX - this.fill; }
  get freq(): number { return freqOf(this.air); }
  get tol(): number { return Math.max(5.5, 13 - this.loop * 0.8); }
  get mult(): number { return Math.min(5, 1 + Math.floor(this.combo / 4)); }

  private load(): void {
    // Từ vòng hai trở đi đổi giọng cao thấp để mực nước không bị học thuộc
    const key = this.loop === 0 ? 0 : [2, 0, 4, 1, 3][this.loop % 5];
    this.bottles = this.tune.notes.map(([s, len]) => ({ semi: s, len, shape: this.rng.int(0, this.loop < 1 ? 2 : 4), goal: HMAX - airOf(s + key) , h: 0, got: 'cho' }));
    this.i = 0;
    this.fill = 0;
    this.pouring = false;
    this.slide = 0.7;
    this.cue = 0.5;
    this.hud('song', `${this.loop + 1}`);
  }

  /** Bình thắt chỗ nào thì nước dâng nhanh ở chỗ đó. */
  width(shape: number, h: number): number {
    const u = h / HMAX;
    if (shape === 0) return 1;
    if (shape === 1) return u < 0.62 ? 1.12 : 0.72;
    if (shape === 2) return 0.86 + 0.4 * Math.sin(u * Math.PI);
    return 0.78 + 0.5 * Math.abs(Math.sin(u * Math.PI * 2));
  }

  protected step(dt: number, input: Input): void {
    if (this.playing >= 0) { this.replay(dt); return; }
    if (this.slide > 0) {
      this.slide -= dt;
      if (this.slide <= 0) this.cue = 0.42;
      return;
    }
    const b = this.cur;
    if (!b) return;
    if (this.cue > 0) {
      // Cho nghe trước nốt cần đạt
      this.cue -= dt;
      this.tone(freqOf(HMAX - b.goal), this.cue > 0.05 ? 0.07 : 0);
    }
    if (input.btnPressed && !this.pouring) { this.pouring = true; this.cue = 0; }
    if (this.pouring) {
      const v = (92 + this.loop * 13 + this.fill * 0.22) / this.width(b.shape, this.fill);
      this.fill += v * dt;
      this.tone(this.freq, 0.075);
      if (this.fill > b.goal + 46) { this.judge(b); return; }
      if (!input.btnDown) this.judge(b);
    } else if (this.cue <= 0) {
      this.tone(0, 0);
      this.shown += dt;
      // Đứng chờ lâu thì khách bỏ đi
      if (this.shown > 14) { this.fill = 0; this.judge(b); }
    }
  }

  private judge(b: Bottle): void {
    const e = this.fill - b.goal;
    this.pouring = false;
    this.shown = 0;
    b.h = this.fill;
    this.tone(0, 0);
    const y = BOT - this.fill;
    if (Math.abs(e) < this.tol * 0.45) {
      b.got = 'chuan';
      this.combo += 1;
      const pts = 50 * this.mult;
      this.addScore(pts);
      this.fx('float', 480, y - 40, { text: `Chuẩn nốt! +${pts}`, tone: 'gold', size: 32 });
      this.fx('burst', 480, y, { tone: 'gold', n: 20 });
      this.sfx('perfect', 0.9 + this.mult * 0.05);
    } else if (Math.abs(e) < this.tol) {
      b.got = 'duoc';
      this.combo += 1;
      this.addScore(20 * this.mult);
      this.fx('float', 480, y - 40, { text: `Được +${20 * this.mult}`, tone: 'good', size: 26 });
      this.sfx('good');
    } else {
      b.got = 'hong';
      this.combo = 0;
      this.hearts -= 1;
      this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
      this.fx('float', 480, Math.max(150, y - 40), { text: e > 0 ? 'Nhiều nước quá, cao giọng' : 'Thiếu nước, trầm giọng', tone: 'bad', size: 27 });
      this.fx('shake', 0, 0, { n: 6 });
      this.sfx('error');
      if (this.hearts <= 0) { this.end('Dàn chai lạc giọng', [`Hát xong ${this.loop} bài`, 'Mẹo: nước dâng thì cột khí ngắn lại, tiếng cao dần. Nghe nốt mẫu rồi nhả khi trùng'], this.loop >= 5); return; }
    }
    this.hud('combo', `x${this.mult}`);
    this.i += 1;
    this.fill = 0;
    if (this.i >= this.bottles.length) { this.playing = 0; this.playT = -0.7; this.slide = 0; } else this.slide = Math.max(0.3, 0.55 - this.loop * 0.03);
  }

  private replay(dt: number): void {
    const b = this.bottles[this.playing];
    const was = this.playT;
    this.playT += dt;
    if (this.playT < 0) return;
    const len = 0.32 * b.len;
    this.tone(freqOf(HMAX - b.h), this.playT < len * 0.82 ? 0.09 : 0);
    if (was < 0.02 && this.playT >= 0) this.fx('burst', 480 + (this.playing - (this.bottles.length - 1) / 2) * 74, 250, { tone: b.got === 'chuan' ? 'gold' : b.got === 'duoc' ? 'good' : 'bad', n: 6 });
    if (this.playT < len) return;
    this.playT = 0;
    this.playing += 1;
    if (this.playing < this.bottles.length) return;
    this.tone(0, 0);
    this.playing = -1;
    const good = this.bottles.filter((q) => q.got === 'chuan').length;
    const all = this.bottles.every((q) => q.got !== 'hong');
    const pts = good * 15 + (all ? 80 : 0);
    this.addScore(pts);
    this.fx('float', 480, 150, { text: all ? `${this.tune.name}: trọn bài! +${pts}` : `${this.tune.name}: xong! +${pts}`, tone: 'gold', size: 32 });
    this.sfx('win');
    if (all && this.hearts < 4) { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
    this.loop += 1;
    this.song += 1;
    this.load();
  }

  debug(): Record<string, unknown> {
    return { song: this.loop, i: this.i, fill: Math.round(this.fill), hearts: this.hearts, combo: this.combo };
  }
}
