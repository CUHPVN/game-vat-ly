import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type CK = 'R' | 'L' | 'C';
export interface Card { id: number; k: CK; v: number; x: number; y: number }
export interface Score { X: number; Y: number; len: number; name: string; mult: number; pts: number; kind: Hand }
export type Hand = 'le' | 'thang' | 'vuong' | 'dep' | 'cong';
export const HANDS: Record<Hand, { name: string; mult: number; how: string }> = {
  cong: { name: 'Cộng hưởng', mult: 4, how: 'L bằng C, chỉ còn lại R' },
  dep: { name: 'Bộ ba đẹp', mult: 3, how: 'độ dài tròn số: 3, 4, 5' },
  thang: { name: 'Thẳng hàng', mult: 2, how: 'tất cả cùng một loại' },
  vuong: { name: 'Vuông góc', mult: 1.5, how: 'có R và có L hoặc C' },
  le: { name: 'Ngược chiều', mult: 1, how: 'chỉ có L và C, trừ nhau' },
};
export interface Joker { id: string; icon: string; name: string; desc: string }
export const JOKERS: Joker[] = [
  { id: 'loi', icon: '🧲', name: 'Lõi sắt', desc: 'Mỗi lá L được cộng 2' },
  { id: 'tu', icon: '🔋', name: 'Tụ hoá to', desc: 'Mỗi lá C được cộng 2' },
  { id: 'cao', icon: '🎵', name: 'Tần số cao', desc: 'L gấp đôi, C còn một nửa' },
  { id: 'thap', icon: '🥁', name: 'Tần số thấp', desc: 'C gấp đôi, L còn một nửa' },
  { id: 'q', icon: '🔔', name: 'Hệ số Q', desc: 'Cộng hưởng nhân thêm 2' },
  { id: 'pyt', icon: '📐', name: 'Thước Pytago', desc: 'Bộ ba đẹp nhân thêm 2' },
  { id: 'may', icon: '🔥', name: 'Dây mayso', desc: 'Mỗi lá R được cộng 2' },
  { id: 'pha', icon: '🎯', name: 'Cùng pha', desc: 'Thẳng hàng nhân thêm 1,5' },
  { id: 'danh', icon: '🃏', name: 'Tay dài', desc: 'Mỗi vòng được đánh thêm 1 lượt' },
  { id: 'doi', icon: '♻️', name: 'Kho linh kiện', desc: 'Mỗi vòng được đổi thêm 2 lần' },
  { id: 'dau', icon: '⚡', name: 'Đóng mạch', desc: 'Lượt đánh đầu mỗi vòng nhân đôi' },
  { id: 'nam', icon: '🖐️', name: 'Đủ bộ năm', desc: 'Đánh đúng 5 lá thì nhân thêm 1' },
  { id: 'to', icon: '🌳', name: 'Tay rộng', desc: 'Cầm thêm 1 lá trên tay' },
];
export const cardX = (i: number, n: number): number => 480 + (i - (n - 1) / 2) * Math.min(104, 760 / n);
export const CARD_Y = 452;
export const BTN = { play: { x: 838, y: 262, w: 170, h: 62 }, swap: { x: 838, y: 334, w: 170, h: 48 } };
const inBox = (p: { x: number; y: number }, b: { x: number; y: number; w: number; h: number }): boolean => Math.abs(p.x - b.x) < b.w / 2 && Math.abs(p.y - b.y) < b.h / 2;

/** Đấu bài mũi tên: lá R chỉ sang phải, L chỉ lên, C chỉ xuống. Điểm là độ dài mũi tên tổng nhân với kiểu bài. */
export class BaiVectoSim extends Sim {
  deck: Card[] = [];
  hand: Card[] = [];
  picked: number[] = [];
  round = 1;
  goal = 0;
  got = 0;
  plays = 0;
  swaps = 0;
  first = true;
  owned: Joker[] = [];
  last: Score | null = null;
  shown: Card[] = [];
  /** Đang diễn cảnh cộng điểm. */
  busy = 0;
  cursor = 0;
  private waste: Card[] = [];

  protected init(): void {
    this.deck = [];
    let id = 0;
    for (const k of ['R', 'L', 'C'] as CK[]) for (const v of [1, 2, 3, 3, 4, 4, 5, 5, 6, 8]) this.deck.push({ id: id++, k, v, x: 900, y: 420 });
    this.waste = [];
    this.hand = [];
    this.owned = [];
    this.round = 0;
    this.last = null;
    this.shown = [];
    this.busy = 0;
    this.cursor = 0;
    this.nextRound();
  }

  has(id: string): boolean { return this.owned.some((j) => j.id === id); }
  get size(): number { return 7 + (this.has('to') ? 1 : 0); }
  /** Giá trị lá bài sau khi tính linh kiện đang gắn. */
  val(c: Card): number {
    let v = c.v;
    if (c.k === 'L') { if (this.has('loi')) v += 2; if (this.has('cao')) v *= 2; if (this.has('thap')) v /= 2; }
    if (c.k === 'C') { if (this.has('tu')) v += 2; if (this.has('thap')) v *= 2; if (this.has('cao')) v /= 2; }
    if (c.k === 'R' && this.has('may')) v += 2;
    return v;
  }

  evaluate(cards: readonly Card[]): Score | null {
    if (!cards.length) return null;
    const sum = (k: CK): number => cards.filter((c) => c.k === k).reduce((q, c) => q + this.val(c), 0);
    const R = sum('R');
    const L = sum('L');
    const C = sum('C');
    const X = R;
    const Y = L - C;
    const len = Math.hypot(X, Y);
    const kinds = new Set(cards.map((c) => c.k)).size;
    let kind: Hand = 'le';
    if (R > 0 && L > 0 && C > 0 && Math.abs(Y) < 1e-6) kind = 'cong';
    else if (R > 0 && Y !== 0 && Math.abs(len - Math.round(len)) < 1e-6) kind = 'dep';
    else if (kinds === 1) kind = 'thang';
    else if (R > 0) kind = 'vuong';
    let mult = HANDS[kind].mult;
    if (kind === 'cong' && this.has('q')) mult += 2;
    if (kind === 'dep' && this.has('pyt')) mult += 2;
    if (kind === 'thang' && this.has('pha')) mult += 1.5;
    if (cards.length === 5 && this.has('nam')) mult += 1;
    if (this.first && this.has('dau')) mult *= 2;
    return { X, Y, len, name: HANDS[kind].name, mult, pts: Math.round(len * mult), kind };
  }

  get chosen(): Card[] { return this.picked.map((id) => this.hand.find((c) => c.id === id)).filter((c): c is Card => Boolean(c)); }

  private nextRound(): void {
    this.round += 1;
    this.goal = Math.round(50 * 1.32 ** (this.round - 1) / 5) * 5 + (this.round - 1) * 15;
    this.got = 0;
    this.plays = 4 + (this.has('danh') ? 1 : 0);
    this.swaps = 3 + (this.has('doi') ? 2 : 0);
    this.first = true;
    this.deck.push(...this.waste, ...this.hand);
    this.waste = [];
    this.hand = [];
    this.picked = [];
    this.shown = [];
    this.last = null;
    for (let i = this.deck.length - 1; i > 0; i--) { const j = this.rng.int(0, i + 1); [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]]; }
    this.draw();
    this.hud('round', this.round);
    this.sync();
  }

  private draw(): void {
    while (this.hand.length < this.size) {
      if (!this.deck.length) { this.deck = this.waste; this.waste = []; if (!this.deck.length) break; }
      const c = this.deck.pop() as Card;
      c.x = 930;
      c.y = 460;
      this.hand.push(c);
    }
    const order = { R: 0, L: 1, C: 2 };
    this.hand.sort((a, b) => order[a.k] - order[b.k] || a.v - b.v);
  }

  private sync(): void {
    this.hud('plays', this.plays);
    this.hud('swaps', this.swaps);
  }

  private toggle(i: number): void {
    const c = this.hand[i];
    if (!c) return;
    if (this.picked.includes(c.id)) this.picked = this.picked.filter((q) => q !== c.id);
    else if (this.picked.length < 5) this.picked.push(c.id);
    else { this.sfx('error'); return; }
    this.sfx('click', 1 + this.picked.length * 0.06);
  }

  private play(): void {
    const cards = this.chosen;
    const r = this.evaluate(cards);
    if (!r) { this.sfx('error'); return; }
    this.last = r;
    this.shown = cards;
    this.got += r.pts;
    this.plays -= 1;
    this.first = false;
    this.busy = 1.25;
    this.hand = this.hand.filter((c) => !this.picked.includes(c.id));
    this.waste.push(...cards);
    this.picked = [];
    this.addScore(r.pts);
    this.fx('float', 480, 402, { text: `${r.name}! +${r.pts}`, tone: r.mult >= 3 ? 'gold' : 'good', size: r.mult >= 3 ? 40 : 30 });
    if (r.mult >= 3) this.fx('burst', 420, 220, { tone: 'gold', n: 30 });
    this.sfx(r.mult >= 3 ? 'perfect' : 'good', 0.9 + r.mult * 0.05);
    this.sync();
  }

  private swap(): void {
    if (!this.picked.length || this.swaps <= 0) { this.sfx('error'); return; }
    this.swaps -= 1;
    this.waste.push(...this.chosen);
    this.hand = this.hand.filter((c) => !this.picked.includes(c.id));
    this.picked = [];
    this.draw();
    this.sfx('whoosh');
    this.sync();
  }

  private settle(): void {
    if (this.got >= this.goal) {
      this.addScore(this.round * 20 + this.plays * 15);
      this.sfx('win', 1.1);
      const pool = JOKERS.filter((j) => !this.has(j.id) && !(j.id === 'cao' && this.has('thap')) && !(j.id === 'thap' && this.has('cao')));
      const opts: Joker[] = [];
      while (opts.length < 3 && pool.length) opts.push(pool.splice(this.rng.int(0, pool.length), 1)[0]);
      if (!opts.length) { this.nextRound(); return; }
      this.ask(`Qua vòng ${this.round}`, 'Chọn một linh kiện gắn vào mạch', opts.map((j) => ({ icon: j.icon, title: j.name, desc: j.desc })), (i) => {
        this.owned.push(opts[i]);
        this.nextRound();
      });
      return;
    }
    if (this.plays <= 0) {
      this.end(`Dừng ở vòng ${this.round}`, [`Được ${this.got} trên ${this.goal}`, 'Mẹo: L bằng C thì triệt tiêu, tổng chỉ còn R nhưng được nhân 4'], this.round > 8);
      return;
    }
    this.draw();
  }

  protected step(dt: number, input: Input): void {
    this.hand.forEach((c, i) => {
      const k = 1 - Math.exp(-12 * dt);
      c.x += (cardX(i, this.hand.length) - c.x) * k;
      c.y += (CARD_Y - (this.picked.includes(c.id) ? 26 : 0) - c.y) * k;
    });
    if (this.busy > 0) {
      this.busy -= dt;
      if (this.busy <= 0) this.settle();
      return;
    }
    if (input.usingPointer) {
      const n = this.hand.length;
      const over = Math.abs(input.y - (CARD_Y - 10)) < 82 ? this.hand.findIndex((_, i) => Math.abs(cardX(i, n) - input.x) < Math.min(104, 760 / n) / 2) : -1;
      if (over >= 0) this.cursor = over;
      if (input.ptrPressed || input.btnPressed) {
        if (inBox(input, BTN.play)) this.play();
        else if (inBox(input, BTN.swap)) this.swap();
        else if (over >= 0) this.toggle(over);
      }
    } else {
      for (const k of input.keys) {
        if (k === 'ArrowLeft') this.cursor = clamp(this.cursor - 1, 0, this.hand.length - 1);
        if (k === 'ArrowRight') this.cursor = clamp(this.cursor + 1, 0, this.hand.length - 1);
        if (k === 'ArrowUp' || k === 'ArrowDown') this.toggle(this.cursor);
      }
      if (input.btnPressed) this.play();
    }
    for (const k of input.keys) { const i = Number(k.replace('Digit', '')) - 1; if (k.startsWith('Digit') && this.hand[i]) this.toggle(i); }
    if (input.altPressed) this.swap();
  }

  debug(): Record<string, unknown> {
    return { round: this.round, got: this.got, goal: this.goal, plays: this.plays, swaps: this.swaps, jokers: this.owned.map((j) => j.id).join(',') };
  }
}
