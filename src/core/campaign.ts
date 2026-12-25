import type { Sim } from './sim';
import type { SafeStorage } from './storage';

export type Direction = 'puzzle' | 'roguelike' | 'roguelite' | 'idle' | 'simulator';
export const DIRECTIONS: Record<Direction, string> = {
  puzzle: 'Giải đố', roguelike: 'Roguelike', roguelite: 'Roguelite', idle: 'Idle', simulator: 'Mô phỏng',
};

export interface Stage {
  id: string;
  name: string;
  /** Một câu: màn này có gì mới. */
  note: string;
  /** Chương trên bản đồ. */
  group: string;
  /** Mở khi đã xong một trong các màn này. Kẹt một màn thì vẫn còn lối khác. */
  need?: string[];
  /** Mở khi có đủ từng này sao. */
  gate?: number;
}
export interface Upgrade {
  id: string;
  icon: string;
  name: string;
  group: string;
  max: number;
  desc: (lv: number) => string;
  cost: (lv: number) => number;
  /** Cần mua trước các món này. */
  need?: string[];
}
export interface Payout { money: number; stars: number; lines: string[] }
export interface Save {
  money: number;
  total: number;
  up: Record<string, number>;
  stars: Record<string, number>;
  best: Record<string, number>;
  flags: Record<string, number>;
  runs: number;
  /** Tổng số giây đã chơi trong chế độ này. */
  secs: number;
  last: number;
  /** Chuyến đi đang dở, để tắt máy rồi chơi tiếp được. */
  run: unknown;
}
const blank = (): Save => ({ money: 0, total: 0, up: {}, stars: {}, best: {}, flags: {}, runs: 0, secs: 0, last: 0, run: null });

/**
 * Chế độ chơi dài của một game: giữ tiến trình, mở màn, mua nâng cấp.
 * Không đụng tới chế độ cơ bản: kỉ lục và huy chương của chế độ cơ bản không đổi.
 */
export abstract class Campaign<S extends Sim = Sim> {
  abstract readonly dir: Direction;
  abstract readonly title: string;
  abstract readonly pitch: string;
  abstract readonly how: readonly string[];
  readonly coin: { icon: string; name: string } = { icon: '★', name: 'sao' };
  get playLabel(): string { return 'Chơi'; }
  readonly stagesLabel: string = 'Bản đồ';
  readonly upgradesLabel: string = 'Nâng cấp';
  readonly hud?: { key: string; label: string }[];
  readonly altButton?: string;
  abstract readonly stages: readonly Stage[];
  readonly upgrades: readonly Upgrade[] = [];
  save: Save;
  now: Stage | null = null;
  private paid = true;

  constructor(readonly sim: S, protected readonly storage: SafeStorage) {
    this.save = { ...blank(), ...storage.getJson<Partial<Save>>(this.key, {}) };
  }

  private get key(): string { return `rlc_${this.sim.meta.slug}_ext`; }
  store(): void { this.storage.setJson(this.key, this.save); }
  reset(): void { this.save = blank(); this.now = null; this.store(); }

  lv(id: string): number { return this.save.up[id] ?? 0; }
  starsOf(id: string): number { return this.save.stars[id] ?? 0; }
  get allStars(): number { return Object.values(this.save.stars).reduce((a, b) => a + b, 0); }
  get cleared(): number { return this.stages.filter((s) => this.starsOf(s.id) > 0).length; }
  get done(): boolean { return this.cleared === this.stages.length; }

  open(s: Stage): boolean {
    return (!s.need || s.need.some((n) => this.starsOf(n) > 0)) && this.allStars >= (s.gate ?? 0);
  }
  /** Màn nên chơi tiếp: màn mở đầu tiên chưa xong, hết thì màn chưa đủ ba sao. */
  next(): Stage {
    return this.stages.find((s) => this.open(s) && !this.starsOf(s.id)) ?? this.stages.find((s) => this.open(s) && this.starsOf(s.id) < 3) ?? this.stages[this.stages.length - 1];
  }

  shown(u: Upgrade): boolean { return !u.need || u.need.every((n) => this.lv(n) > 0); }
  price(u: Upgrade): number { return Math.round(u.cost(this.lv(u.id))); }
  canBuy(u: Upgrade): boolean { return this.shown(u) && this.lv(u.id) < u.max && this.save.money >= this.price(u); }
  buy(u: Upgrade): boolean {
    if (!this.canBuy(u)) return false;
    this.save.money -= this.price(u);
    this.save.up[u.id] = this.lv(u.id) + 1;
    this.store();
    return true;
  }

  /** Đặt luật cho mô phỏng trước khi vào màn. */
  protected abstract arm(stage: Stage): void;
  /** Kết quả của ván vừa xong, hoặc của ván bỏ dở (quit). */
  protected abstract pay(stage: Stage, quit: boolean): Payout;
  /** Trả sim về chế độ cơ bản. */
  protected abstract disarm(): void;
  /** Câu nhắc mục tiêu gần nhất trên đầu màn hình. */
  goal(): string { return this.done ? 'Đã qua hết. Còn sao nào chưa lấy thì lấy nốt.' : `${this.next().name}: ${this.next().note}`; }
  /** Vài dòng thành tích riêng của game này. */
  facts(): string[] { return []; }
  /** Đồng tiền kiếm được trong lúc vắng mặt (chỉ game idle dùng). */
  away(_secs: number): number { return 0; }

  /** Gọi khi mở màn hình chế độ dài. Trả về số tiền kiếm được lúc đi vắng. */
  enter(now = Date.now()): number {
    const gone = this.save.last ? Math.max(0, (now - this.save.last) / 1000) : 0;
    const got = Math.round(this.away(gone));
    this.save.money += got;
    this.save.total += got;
    this.save.last = now;
    this.store();
    return got;
  }

  play(stage: Stage): void {
    if (!this.paid) this.settle(true);
    this.now = stage;
    this.paid = false;
    this.sim.extended = true;
    this.arm(stage);
    this.sim.start();
  }

  /** Tính công một ván. Bỏ dở vẫn được nhận phần đã kiếm. */
  settle(quit = false): Payout {
    const s = this.now;
    if (!s || this.paid) return { money: 0, stars: 0, lines: [] };
    this.paid = true;
    const p = this.pay(s, quit);
    this.save.runs += 1;
    this.save.secs += this.sim.t;
    this.save.money += p.money;
    this.save.total += p.money;
    if (p.stars > this.starsOf(s.id)) this.save.stars[s.id] = p.stars;
    this.save.best[s.id] = Math.max(this.save.best[s.id] ?? 0, this.sim.score);
    this.save.last = Date.now();
    this.store();
    return p;
  }

  leave(): void {
    if (!this.paid) this.settle(true);
    this.now = null;
    this.sim.extended = false;
    this.disarm();
  }
}
