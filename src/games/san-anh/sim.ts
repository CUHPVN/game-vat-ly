import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type Animal = 'te' | 'ho' | 'tho' | 'chim';
export const ANIMALS: Record<Animal, { name: string; pts: number }> = {
  te: { name: 'Tê giác', pts: 30 }, ho: { name: 'Hổ', pts: 40 }, tho: { name: 'Thỏ', pts: 25 }, chim: { name: 'Chim quý', pts: 70 },
};
export interface Subject { kind: Animal; x: number; x0: number; d: number; v: number; ph: number; life: number; gone: number; dash: boolean }
/** Tiêu cự ống kính, mét. */
export const F = 0.05;
export const NEAR = 1.1;
export const FAR = 12;
/** Khoảng cách từ thấu kính tới ảnh rõ nét, milimét: 1/f = 1/d + 1/d'. */
export const imageDist = (d: number): number => ((F * d) / (d - F)) * 1000;
export const FILM_MIN = 50.1;
export const FILM_MAX = 52.5;
export const FILM_Y0 = 112;
export const FILM_Y1 = 476;
export const filmAt = (y: number): number => FILM_MIN + (clamp((y - FILM_Y0) / (FILM_Y1 - FILM_Y0), 0, 1)) * (FILM_MAX - FILM_MIN);
export const yOfFilm = (mm: number): number => FILM_Y0 + ((mm - FILM_MIN) / (FILM_MAX - FILM_MIN)) * (FILM_Y1 - FILM_Y0);

/** Thợ Săn Ảnh: thú càng tới gần, phim càng phải lùi xa thấu kính thì ảnh mới nét. */
export class SanAnhSim extends Sim {
  subjects: Subject[] = [];
  x = 480;
  film = 50.4;
  /** Lệch bao nhiêu milimét thì ảnh bắt đầu nhoè. */
  depth = 0.17;
  reload = 0;
  reloadMax = 0.5;
  hearts = 3;
  photos = 0;
  level = 1;
  streak = 0;
  snap = 0;
  album: { kind: Animal; s: number }[] = [];
  private wait = 0;
  private nextAt = 7;

  protected init(): void {
    this.subjects = [];
    this.album = [];
    this.x = 480;
    this.film = 50.4;
    this.depth = 0.17;
    this.reload = this.snap = 0;
    this.reloadMax = 0.5;
    this.hearts = 3;
    this.photos = this.streak = 0;
    this.level = 1;
    this.nextAt = 7;
    this.wait = 0;
    this.hud('hearts', '♥♥♥');
    this.hud('photos', 0);
    this.hud('combo', 'x1');
  }

  get mult(): number { return 1 + Math.min(4, Math.floor(this.streak / 3)); }
  /** Độ nét từ 0 tới 1, tuỳ phim lệch khỏi chỗ ảnh rõ bao nhiêu. */
  sharp(q: Subject): number { return Math.exp(-0.5 * ((imageDist(q.d) - this.film) / this.depth) ** 2); }
  aimed(): Subject | null {
    const near = this.subjects.filter((q) => !q.gone && Math.abs(q.x - this.x) < 74);
    return near.sort((a, b) => this.sharp(b) - this.sharp(a))[0] ?? null;
  }

  private spawn(): void {
    const r = this.rng.next();
    const lv = this.level;
    const kind: Animal = this.photos < 2 ? 'te' : r < 0.2 ? 'chim' : lv >= 2 && r < 0.45 ? 'tho' : lv >= 3 && r < 0.68 ? 'ho' : 'te';
    let x = 0;
    for (let i = 0; i < 20; i++) { x = this.rng.range(110, 850); if (this.subjects.every((q) => Math.abs(q.x - x) > 120)) break; }
    const pace = this.photos < 3 ? 0.72 : 1 + Math.min(1.1, lv * 0.1);
    const v = kind === 'te' ? 0.95 * pace : kind === 'ho' ? 0.7 * pace : kind === 'tho' ? 1.15 * pace : 0;
    this.subjects.push({ kind, x, x0: x, d: kind === 'chim' ? this.rng.range(2, 8) : kind === 'ho' ? 7 : this.rng.range(7, 10), v, ph: this.rng.range(0, 6), life: kind === 'chim' ? 6.5 : 99, gone: 0, dash: false });
  }

  protected step(dt: number, input: Input): void {
    if (input.usingPointer) { this.x += clamp(input.x - this.x, -1500 * dt, 1500 * dt); this.film = filmAt(input.y); }
    if (input.moveX) this.x = clamp(this.x + input.moveX * 520 * dt, 40, 920);
    if (input.moveY) this.film = clamp(this.film + input.moveY * 1.5 * dt, FILM_MIN, FILM_MAX);
    this.reload = Math.max(0, this.reload - dt);
    this.snap = Math.max(0, this.snap - dt);
    this.wait -= dt;
    const live = this.subjects.filter((q) => !q.gone).length;
    if (this.wait <= 0 && live < Math.min(5, 1 + Math.ceil(this.level / 2))) { this.spawn(); this.wait = Math.max(1.1, 3.2 - this.level * 0.2); }
    if (!live) this.wait = Math.min(this.wait, 0.4);
    for (const q of this.subjects) this.move(q, dt);
    this.subjects = this.subjects.filter((q) => q.gone < 1.2 && q.life > 0);
    if (this.phase !== 'playing') return;
    if (input.btnPressed) this.shoot();
  }

  private move(q: Subject, dt: number): void {
    q.ph += dt;
    if (q.gone) { q.gone += dt; q.d += dt * 9; return; }
    q.life -= dt;
    if (q.kind === 'tho') q.x = q.x0 + Math.sin(q.ph * 1.7) * 90;
    if (q.kind === 'ho' && !q.dash && q.d < 3.6) { q.dash = true; this.sfx('power', 0.5); this.fx('float', q.x, 200, { text: 'Hổ vồ!', tone: 'bad', size: 24 }); }
    // Hổ rình từng bước rồi vồ
    const v = q.kind === 'ho' ? (q.dash ? q.v * 1.9 : Math.sin(q.ph * 2) > -0.2 ? q.v : 0) : q.v;
    q.d -= v * dt * (0.55 + q.d * 0.075);
    if (q.kind === 'chim' || q.d > NEAR) return;
    q.gone = 0.01;
    this.hearts -= 1;
    this.streak = 0;
    this.hud('combo', 'x1');
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', q.x, 300, { text: `${ANIMALS[q.kind].name} húc đổ máy!`, tone: 'bad', size: 28 });
    this.fx('boom', q.x, 380, { tone: 'bad', n: 26, size: 150 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Máy ảnh hỏng rồi', [`Chụp được ${this.photos} tấm nét`, 'Mẹo: thú càng gần thì phải kéo con trỏ xuống càng nhanh'], this.photos >= 25);
  }

  private shoot(): void {
    if (this.reload > 0) return;
    this.reload = this.reloadMax;
    this.snap = 0.16;
    this.sfx('click', 1.6);
    const seen = this.subjects.filter((q) => !q.gone && Math.abs(q.x - this.x) < 74);
    if (!seen.length) { this.fx('float', this.x, 250, { text: 'Trống trơn', tone: 'info', size: 20 }); return; }
    const good = seen.filter((q) => this.sharp(q) > 0.55);
    if (!good.length) {
      this.streak = 0;
      this.hud('combo', 'x1');
      const far = imageDist(seen[0].d) < this.film;
      this.fx('float', this.x, 240, { text: far ? 'Mờ! Đưa lên' : 'Mờ! Kéo xuống', tone: 'bad', size: 24 });
      this.sfx('error');
      return;
    }
    for (const q of good) this.develop(q, good.length);
    if (this.photos >= this.nextAt) this.levelUp();
  }

  private develop(q: Subject, n: number): void {
    const s = this.sharp(q);
    const near = clamp(2.4 / q.d, 0.3, 2);
    this.photos += 1;
    this.streak += 1;
    const top = s > 0.9;
    const pts = Math.round((ANIMALS[q.kind].pts * near * (0.6 + s * 0.6) + (top ? 15 : 0)) * n * this.mult);
    this.addScore(pts);
    q.gone = 0.01;
    this.album.push({ kind: q.kind, s });
    if (this.album.length > 6) this.album.shift();
    this.hud('photos', this.photos);
    this.hud('combo', `x${this.mult}`);
    this.fx('float', q.x, 230, { text: n > 1 ? `Ảnh đôi! +${pts}` : q.d < 1.7 ? `Cận mặt! +${pts}` : top ? `Nét căng! +${pts}` : `Được! +${pts}`, tone: top || n > 1 ? 'gold' : 'good', size: top || n > 1 ? 28 : 22 });
    this.fx('ring', q.x, 300, { tone: 'gold', n: 80 });
    this.sfx(top ? 'perfect' : 'good', 0.9 + Math.min(0.7, this.streak * 0.04));
  }

  private levelUp(): void {
    this.level += 1;
    this.nextAt += 6 + this.level * 2;
    this.sfx('win');
    this.ask(`${this.photos} tấm nét`, 'Thú kéo tới đông hơn. Lấy một món', [
      { icon: '🔘', title: 'Khẩu độ nhỏ', desc: 'Lệch một chút vẫn nét, dễ hơn 20%' },
      { icon: '⚡', title: 'Đèn chớp nhanh', desc: 'Chụp liên tiếp nhanh hơn 25%' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa năm mạng', disabled: this.hearts >= 5 },
    ], (i) => { if (i === 0) this.depth *= 1.2; else if (i === 1) this.reloadMax *= 0.75; else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); } });
  }

  debug(): Record<string, unknown> {
    return { photos: this.photos, level: this.level, hearts: this.hearts, film: +this.film.toFixed(2), n: this.subjects.length };
  }
}
