import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

export interface Rock { x: number; y: number; r: number }
export type HouseKind = 'nha' | 'vien';
export interface House { x: number; y: number; kind: HouseKind; left: number; max: number; state: 'cho' | 'noi'; sig: number }
export interface Cable { pts: number[]; leak: number[]; sig: number; life: number; to: House }
export interface Digger { x: number; y: number; x0: number; x1: number; v: number }
export const BASE = { x: 82, y: 292 };
/** Bán kính lõi sợi quang và chiết suất lõi. */
const CORE = 4.2;
export const N1 = 1.5;
const STEP = 10;
export const NEED: Record<HouseKind, number> = { nha: 0.55, vien: 0.85 };

/** Kéo Cáp Quang: bẻ cong gắt quá thì góc tới nhỏ hơn góc tới hạn, ánh sáng lọt ra ngoài. */
export class CapQuangSim extends Sim {
  rocks: Rock[] = [];
  houses: House[] = [];
  cables: Cable[] = [];
  diggers: Digger[] = [];
  /** Dây đang kéo. */
  pts: number[] = [];
  leak: number[] = [];
  sig = 1;
  from: House | null = null;
  drawing = false;
  reel = 1150;
  used = 0;
  n2 = 1.26;
  hearts = 4;
  linked = 0;
  level = 1;
  streak = 0;
  slack = 0;
  private wait = 0;
  private nextAt = 5;

  protected init(): void {
    this.rocks = [];
    this.houses = [];
    this.cables = [];
    this.diggers = [];
    this.stop();
    this.reel = 1150;
    this.n2 = 1.26;
    this.hearts = 4;
    this.linked = this.streak = this.slack = 0;
    this.level = 1;
    this.nextAt = 5;
    this.wait = 0;
    this.map();
    this.spawn();
    this.hud('hearts', '♥♥♥♥');
    this.hud('linked', 0);
    this.hud('combo', 'x1');
    this.hud('sig', '–');
  }

  get mult(): number { return 1 + Math.min(4, Math.floor(this.streak / 2)); }
  /** Góc tới hạn: sin i_th = n2 / n1. */
  get critical(): number { return Math.asin(this.n2 / N1); }
  /** Bán kính cong nhỏ nhất mà tia sáng sát mép trong vẫn phản xạ toàn phần: (R − a)/(R + a) = n2/n1. */
  get minR(): number { return (CORE * (N1 + this.n2)) / (N1 - this.n2); }

  private map(): void {
    this.rocks = [];
    const want = Math.min(8, 3 + this.level);
    for (let i = 0; i < 200 && this.rocks.length < want; i++) {
      const q = { x: this.rng.range(210, 850), y: this.rng.range(110, 470), r: this.rng.range(30, 52) };
      if (this.rocks.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > o.r + q.r + 74) && this.houses.every((h) => Math.hypot(h.x - q.x, h.y - q.y) > q.r + 58)) this.rocks.push(q);
    }
    this.diggers = [];
    for (let i = 0; i < Math.min(2, Math.floor((this.level - 1) / 2)); i++) this.diggers.push({ x: 260 + i * 260, y: i ? 480 : 96, x0: 180, x1: 900, v: 64 + this.level * 4 });
  }

  private spawn(): void {
    for (let i = 0; i < 120; i++) {
      const x = this.rng.range(this.linked < 2 ? 300 : 250, this.linked < 2 ? 620 : 900); const y = this.rng.range(104, 484);
      if (this.rocks.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 50) || this.houses.some((h) => Math.hypot(h.x - x, h.y - y) < 96)) continue;
      const kind: HouseKind = this.linked > 5 && this.rng.next() < 0.28 ? 'vien' : 'nha';
      const max = Math.max(9, 26 - this.level * 1.4) + this.slack;
      this.houses.push({ x, y, kind, left: max, max, state: 'cho', sig: 0 });
      this.fx('ring', x, y, { tone: 'info', n: 50 });
      this.sfx('pickup', 0.8);
      return;
    }
  }

  protected step(dt: number, input: Input): void {
    for (const d of this.diggers) { d.x += d.v * dt; if (d.x > d.x1) d.v = -Math.abs(d.v); else if (d.x < d.x0) d.v = Math.abs(d.v); }
    for (const c of this.cables) c.life -= dt;
    this.cables = this.cables.filter((c) => c.life > 0);
    for (const h of this.houses) h.left -= dt;
    for (const h of [...this.houses]) if (h.left <= 0) {
      if (h === this.from) this.stop();
      this.houses.splice(this.houses.indexOf(h), 1);
      if (h.state === 'cho') { this.lost(h); if (this.phase !== 'playing') return; }
    }
    this.wait -= dt;
    const open = this.houses.filter((h) => h.state === 'cho').length;
    if (this.wait <= 0 && open < Math.min(5, 1 + Math.ceil(this.level / 2))) { this.spawn(); this.wait = Math.max(1.3, 6.4 - this.level * 0.55); }
    if (!open) this.wait = Math.min(this.wait, 0.6);
    if (!this.drawing) { if (input.btnDown) this.begin(input.x, input.y, input.btnPressed); return; }
    if (!input.btnDown) { this.sfx('click', 0.7); this.stop(); return; }
    this.pull(input.x, input.y, dt);
  }

  /** Đang giữ chuột mà lướt qua trạm phát thì cũng tự bắt được dây. */
  private begin(x: number, y: number, fresh: boolean): void {
    const near = (p: { x: number; y: number }): boolean => Math.hypot(p.x - x, p.y - y) < 52;
    const h = fresh ? this.houses.find((q) => q.state === 'noi' && near(q)) : undefined;
    if (!h && !near(BASE)) return;
    const o = h ?? BASE;
    this.from = h ?? null;
    this.drawing = true;
    this.pts = [o.x, o.y];
    this.leak = [0];
    this.used = 0;
    this.sig = h ? h.sig : 1;
    this.sfx('click', 1.2);
  }

  private stop(): void { this.drawing = false; this.pts = []; this.leak = []; this.used = 0; this.sig = 1; this.from = null; this.hud('sig', '–'); }

  /** Đầu dây bị kéo theo con trỏ bằng một sợi dây mềm, nhờ vậy nét vẽ không bị gai. */
  private pull(x: number, y: number, dt: number): void {
    let room = 560 * dt;
    while (room > 0) {
      const n = this.pts.length;
      const hx = this.pts[n - 2]; const hy = this.pts[n - 1];
      const d = Math.hypot(x - hx, y - hy);
      if (d < 30) break;
      const go = Math.min(STEP, d - 24, 12);
      const nx = hx + ((x - hx) / d) * go; const ny = hy + ((y - hy) / d) * go;
      room -= go;
      this.used += go;
      this.pts.push(nx, ny);
      this.leak.push(0);
      this.bend();
      if (this.used > this.reel) { this.snap(nx, ny, 'Hết dây!'); return; }
      if (this.rocks.some((q) => Math.hypot(q.x - nx, q.y - ny) < q.r + 5) || nx < 14 || nx > 946 || ny < 62 || ny > 530) { this.snap(nx, ny, 'Vướng rồi!'); return; }
      if (this.arrive(nx, ny)) return;
    }
    for (const m of this.diggers) for (let i = 4; i < this.pts.length; i += 2) if (Math.hypot(this.pts[i] - m.x, this.pts[i + 1] - m.y) < 26) { this.snap(m.x, m.y, 'Máy xúc cắt dây!'); return; }
    this.hud('sig', `${Math.round(this.sig * 100)}%`);
  }

  /** Đo độ cong ở gần đầu dây rồi tính phần ánh sáng lọt ra. */
  private bend(): void {
    const n = this.leak.length;
    if (n < 7) return;
    const i = n - 4;
    const P = this.pts;
    const at = (k: number): [number, number] => [P[k * 2], P[k * 2 + 1]];
    const [ax, ay] = at(i - 3); const [bx, by] = at(i); const [cx, cy] = at(i + 3);
    const a = Math.atan2(by - ay, bx - ax); const b = Math.atan2(cy - by, cx - bx);
    const turn = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
    const R = (Math.hypot(bx - ax, by - ay) + Math.hypot(cx - bx, cy - by)) / 2 / Math.max(1e-4, turn);
    if (R >= this.minR) return;
    const k = 1 - R / this.minR;
    this.leak[i] = k;
    this.sig *= 1 - k * 0.2;
    if (this.tick % 3 === 0) { this.fx('burst', bx, by, { tone: 'bad', n: 3 }); this.sfx('zap', 1.5); }
  }

  private arrive(x: number, y: number): boolean {
    const h = this.houses.find((q) => q !== this.from && q.state === 'cho' && Math.hypot(q.x - x, q.y - y) < 32);
    if (!h) return false;
    if (this.sig < NEED[h.kind]) { this.snap(h.x, h.y - 30, `Chỉ còn ${Math.round(this.sig * 100)}% ánh sáng`); return true; }
    const clean = this.sig >= 0.97;
    this.streak = clean ? this.streak + 1 : 0;
    const quick = h.left / h.max;
    const pts = Math.round((30 + this.sig * 40 + quick * 30) * (h.kind === 'vien' ? 2 : 1) * this.mult);
    this.linked += 1;
    this.addScore(pts);
    this.pts.push(h.x, h.y);
    this.leak.push(0);
    h.state = 'noi';
    h.sig = this.sig;
    h.left = h.max = 11;
    this.cables.push({ pts: this.pts, leak: this.leak, sig: this.sig, life: 11, to: h });
    this.hud('linked', this.linked);
    this.hud('combo', `x${this.mult}`);
    this.fx('float', h.x, h.y - 36, { text: clean ? `Không rò tí nào! +${pts}` : `Có mạng! +${pts}`, tone: clean ? 'gold' : 'good', size: clean ? 27 : 23 });
    this.fx('burst', h.x, h.y, { tone: clean ? 'gold' : 'good', n: 18 });
    this.sfx(clean ? 'perfect' : 'good', 0.9 + Math.min(0.6, this.streak * 0.05));
    this.stop();
    if (this.linked >= this.nextAt) this.levelUp();
    return true;
  }

  private snap(x: number, y: number, why: string): void {
    this.fx('float', x, y - 14, { text: why, tone: 'bad', size: 23 });
    this.fx('burst', x, y, { tone: 'bad', n: 10 });
    this.sfx('error');
    this.stop();
  }

  private lost(h: House): void {
    this.hearts -= 1;
    this.streak = 0;
    this.hud('combo', 'x1');
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', h.x, h.y - 30, { text: 'Khách bỏ đi!', tone: 'bad', size: 24 });
    this.fx('shake', 0, 0, { n: 8 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Hết khách rồi', [`Nối mạng cho ${this.linked} nhà`, 'Mẹo: lượn vòng rộng quanh ao, thà dài một chút còn hơn gãy góc'], this.linked >= 15);
  }

  private levelUp(): void {
    this.level += 1;
    this.nextAt += 4 + this.level * 2;
    this.sfx('win');
    this.ask(`Nối được ${this.linked} nhà`, 'Chuyển sang khu khác, nhiều ao hơn', [
      { icon: '🧵', title: 'Vỏ sợi tốt hơn', desc: `Chiết suất vỏ ${(this.n2 - 0.06).toFixed(2).replace('.', ',')}: bẻ được khúc gắt hơn`, disabled: this.n2 < 1.05 },
      { icon: '⏳', title: 'Tổng đài', desc: 'Khách chịu chờ thêm 4 giây' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 },
    ], (i) => {
      if (i === 0) this.n2 -= 0.06; else if (i === 1) this.slack += 4; else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
      this.houses = []; this.cables = [];
      this.map(); this.spawn();
      this.wait = 3;
    });
  }

  debug(): Record<string, unknown> {
    return { linked: this.linked, level: this.level, hearts: this.hearts, minR: Math.round(this.minR), used: Math.round(this.used), houses: this.houses.length };
  }
}
