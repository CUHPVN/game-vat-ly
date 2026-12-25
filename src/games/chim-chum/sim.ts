import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export interface Bird { T: number; egg: number; ph: number; x: number; y: number }
export interface Cell { q: number; r: number; x: number; y: number; bird: Bird | null; back: number; next: (number)[] }
export const R = 54;
export const CX = 480;
export const CY = 292;
/** Thân nhiệt khoẻ mạnh ở giữa hai mốc này. Dưới 30 độ thì đông cứng, trên 42 độ thì bỏ đi. */
export const COLD = 30;
export const HOT = 42;
const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
/** Nhiệt cơ thể tự sinh ra, và mức dẫn nhiệt giữa hai con đứng sát nhau. */
const BODY = 0.52;
const TOUCH = 0.032;
/** Con nào ấm quá thì cơ thể tự bớt sinh nhiệt. */
const metabolism = (T: number): number => BODY * clamp(1 - (T - 37) * 0.13, 0.35, 1);

/** Cánh Cụt Chụm Lại: con ở rìa mất nhiệt vì gió, con ở giữa thì nóng. Đổi chỗ cho đều. */
export class ChimChumSim extends Sim {
  cells: Cell[] = [];
  air = -30;
  /** Hướng gió thổi tới (rad), hướng sắp đổi, còn bao lâu thì đổi. */
  wind = 0;
  nextWind = 0;
  turnIn = 12;
  gust = 0;
  loss = 0.0046;
  hearts = 5;
  streak = 0;
  swaps = 0;
  hatched = 0;
  level = 1;
  pick = -1;
  hover = -1;
  busy = 0;
  private levelIn = 28;
  private eggIn = 0;
  private lastSwap = 0;

  protected init(): void {
    this.cells = [];
    this.air = -30; this.loss = 0.0046;
    this.wind = Math.PI; this.nextWind = Math.PI; this.turnIn = 12; this.gust = 0;
    this.hearts = 5;
    this.streak = this.swaps = this.hatched = this.busy = this.lastSwap = 0;
    this.level = 1; this.pick = this.hover = -1;
    this.levelIn = 28; this.eggIn = 3;
    this.build(2);
    this.hud('hearts', '♥♥♥♥♥'); this.hud('swaps', 0); this.hud('hatched', 0); this.hud('air', '−30 °C'); this.hud('combo', 'x1');
  }

  get mult(): number { return 1 + Math.min(4, Math.floor(this.streak / 4)); }

  private build(n: number): void {
    const old = new Map(this.cells.map((c) => [`${c.q},${c.r}`, c.bird]));
    this.cells = [];
    for (let q = -n; q <= n; q++) for (let r = Math.max(-n, -q - n); r <= Math.min(n, -q + n); r++) {
      const x = CX + R * (q + r / 2); const y = CY + R * 0.866 * r;
      const keep = old.get(`${q},${r}`);
      const edge = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) === n;
      this.cells.push({ q, r, x, y, bird: keep ?? { T: this.rng.range(edge ? 34 : 37, edge ? 37 : 39), egg: -1, ph: this.rng.range(0, 6), x, y }, back: 0, next: [] });
    }
    const at = new Map(this.cells.map((c, i) => [`${c.q},${c.r}`, i]));
    for (const c of this.cells) c.next = DIRS.map(([a, b]) => at.get(`${c.q + a},${c.r + b}`) ?? -1);
  }

  /** Mỗi hướng hở ra ngoài mất nhiệt theo chênh lệch với không khí; phía đón gió mất nhiều hơn. */
  windOn(dir: number): number {
    const [q, r] = DIRS[dir];
    const a = Math.atan2(0.866 * r, q + r / 2);
    const k = Math.cos(a - this.wind);
    return (1 + 0.85 * k) * (this.gust > 0 ? 1.5 : 1);
  }
  /** Tốc độ đổi nhiệt độ của một con (độ mỗi giây), chia theo ba phần. */
  rate(i: number): { body: number; touch: number; wind: number } {
    const c = this.cells[i]; const T = c.bird?.T ?? 0;
    let touch = 0; let wind = 0;
    c.next.forEach((j, d) => {
      const n = j >= 0 ? this.cells[j].bird : null;
      if (n) touch += TOUCH * (n.T - T); else wind -= this.loss * this.windOn(d) * (T - this.air);
    });
    return { body: metabolism(T), touch, wind };
  }

  protected step(dt: number, input: Input): void {
    this.busy = Math.max(0, this.busy - dt);
    this.gust = Math.max(0, this.gust - dt);
    this.turnIn -= dt;
    if (this.turnIn <= 2.6 && this.nextWind === this.wind) { this.nextWind = this.wind + this.rng.range(1.2, 3) * (this.rng.next() < 0.5 ? -1 : 1); this.fx('float', CX, 96, { text: 'Gió sắp đổi hướng', tone: 'info', size: 22 }); this.sfx('tick', 0.6); }
    if (this.turnIn <= 0) { this.wind = this.nextWind; this.turnIn = Math.max(6.5, 12 - this.level * 0.6); if (this.level > 2) this.gust = 3; this.sfx('whoosh', 0.6); }
    const rates = this.cells.map((c, i) => { if (!c.bird) return 0; const k = this.rate(i); return k.body + k.touch + k.wind; });
    this.cells.forEach((c, i) => this.live(c, rates[i], dt));
    if (this.phase !== 'playing') return;
    this.eggIn -= dt;
    if (this.eggIn <= 0) this.giveEgg();
    this.touch(input);
    if (this.t - this.lastSwap > 7 && this.streak) { this.streak = 0; this.hud('combo', 'x1'); }
    this.levelIn -= dt;
    if (this.levelIn <= 0) this.levelUp();
  }

  private live(c: Cell, rate: number, dt: number): void {
    const b = c.bird;
    if (!b) { c.back -= dt; if (c.back <= 0) { c.bird = { T: 36, egg: -1, ph: 0, x: c.x + (c.x - CX) * 2.4, y: c.y + (c.y - CY) * 2.4 }; } return; }
    b.x += (c.x - b.x) * Math.min(1, dt * 11); b.y += (c.y - b.y) * Math.min(1, dt * 11); b.ph += dt;
    b.T += rate * dt;
    if (b.egg >= 0 && b.T > 32.5 && b.T < 41) {
      b.egg += dt / 13;
      if (b.egg >= 1) {
        b.egg = -1; this.hatched += 1; this.streak += 1;
        const pts = 120 * this.mult;
        this.addScore(pts); this.hud('hatched', this.hatched);
        this.fx('float', b.x, b.y - 34, { text: `Trứng nở! +${pts}`, tone: 'gold', size: 28 }); this.fx('burst', b.x, b.y, { tone: 'gold', n: 24 });
        this.sfx('win');
      }
    }
    if (b.T > COLD && b.T < HOT) return;
    const cold = b.T <= COLD;
    c.bird = null; c.back = 2.6;
    if (this.pick >= 0 && this.cells[this.pick] === c) this.pick = -1;
    this.hearts -= 1; this.streak = 0;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts))); this.hud('combo', 'x1');
    this.fx('float', b.x, b.y - 30, { text: cold ? 'Lạnh cóng rồi!' : 'Nóng quá, bỏ ra ngoài!', tone: 'bad', size: 24 });
    this.fx('boom', b.x, b.y, { tone: cold ? 'info' : 'bad', n: 16, size: 70 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Đàn tan rồi', [`Đổi chỗ ${this.swaps} lần, nở ${this.hatched} quả trứng`, 'Mẹo: đổi con nóng nhất với con lạnh nhất, một công đôi việc'], this.hatched >= 5);
  }

  private giveEgg(): void {
    const free = this.cells.filter((c) => c.bird && c.bird.egg < 0);
    if (this.cells.filter((c) => c.bird && c.bird.egg >= 0).length >= 2 + Math.floor(this.level / 3) || !free.length) { this.eggIn = 2; return; }
    this.eggIn = 5;
    const b = free[this.rng.int(0, free.length)].bird;
    if (!b) return;
    b.egg = 0;
    this.fx('float', b.x, b.y - 30, { text: 'Có trứng!', tone: 'info', size: 20 });
  }

  private touch(input: Input): void {
    let at = -1; let best = R * 0.62;
    this.cells.forEach((c, i) => { const d = Math.hypot(c.x - input.x, c.y - input.y); if (d < best) { best = d; at = i; } });
    this.hover = at;
    if (this.busy > 0) return;
    if (input.btnPressed) {
      if (at < 0 || !this.cells[at].bird) { this.pick = -1; return; }
      if (this.pick >= 0 && this.pick !== at) { this.swap(this.pick, at); return; }
      this.pick = this.pick === at ? -1 : at;
      this.sfx('click');
    } else if (input.btnReleased && this.pick >= 0 && at >= 0 && at !== this.pick && this.cells[at].bird) this.swap(this.pick, at);
  }

  private swap(i: number, j: number): void {
    const a = this.cells[i]; const b = this.cells[j];
    this.pick = -1;
    if (!a.bird || !b.bird) return;
    [a.bird, b.bird] = [b.bird, a.bird];
    this.busy = 0.12; this.swaps += 1; this.lastSwap = this.t;
    this.hud('swaps', this.swaps);
    const d = Math.abs(a.bird.T - b.bird.T);
    const low = Math.min(a.bird.T, b.bird.T); const high = Math.max(a.bird.T, b.bird.T);
    const save = (low < 32 ? 1 : 0) + (high > 40.5 ? 1 : 0);
    const x = (a.x + b.x) / 2; const y = (a.y + b.y) / 2;
    if (d < 1.5) { this.streak = 0; this.hud('combo', 'x1'); this.fx('float', x, y - 30, { text: 'Hai con ấm như nhau', tone: 'info', size: 18 }); this.sfx('whoosh'); return; }
    this.streak += 1;
    const pts = (Math.round(d * 4) + save * 20) * this.mult;
    this.addScore(pts);
    this.hud('combo', `x${this.mult}`);
    this.fx('float', x, y - 30, { text: save ? `Cứu kịp! +${pts}` : `Lệch ${d.toFixed(0)} độ +${pts}`, tone: save ? 'gold' : 'good', size: save ? 27 : 21 });
    this.sfx(save ? 'perfect' : 'good', 0.85 + Math.min(0.7, this.streak * 0.04));
  }

  private levelUp(): void {
    this.level += 1;
    this.levelIn = 28;
    this.air -= 4; this.loss *= 1.14;
    this.hud('air', `−${-this.air} °C`);
    if (this.level === 5) this.build(3);
    this.addScore(50 * this.level);
    this.sfx('win');
    this.ask(`Qua cơn bão thứ ${this.level - 1}`, `Trời xuống −${-this.air} độ. Lấy một món`, [
      { icon: '🧥', title: 'Lớp mỡ dày', desc: 'Cả đàn mất nhiệt chậm hơn 14%' },
      { icon: '🔥', title: 'Nghỉ lấy sức', desc: 'Đưa cả đàn về đúng 37 độ' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa bảy mạng', disabled: this.hearts >= 7 },
    ], (i) => {
      if (i === 0) this.loss *= 0.86; else if (i === 1) { for (const c of this.cells) if (c.bird) c.bird.T = 37; } else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
    });
  }

  debug(): Record<string, unknown> {
    const T = this.cells.flatMap((c) => (c.bird ? [c.bird.T] : []));
    return { swaps: this.swaps, hatched: this.hatched, level: this.level, hearts: this.hearts, low: +Math.min(...T).toFixed(1), high: +Math.max(...T).toFixed(1) };
  }
}
