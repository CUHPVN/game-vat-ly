import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

/** Khung đồ thị: trục đứng là quãng đường, trục ngang là thời gian tính từ lúc này. */
export const G = { x0: 214, x1: 944, y0: 98, y1: 452, sec: 18 };
export const PPS = (G.x1 - G.x0) / G.sec;
const NAMES = ['Bến Tre', 'Cầu Đá', 'Đồi Chè', 'Hồ Xanh', 'Lò Gạch', 'Mỏ Than', 'Núi Voi', 'Phố Cổ'];
export interface Station { y: number; name: string }
export interface Train { id: number; dir: 1 | -1; v: number; t0: number; wait: number[]; kind: number; warn: number }
export interface Node { y: number; at: number; go: number }
export const KIND = [{ name: 'tàu chợ', v: 36 }, { name: 'tàu khách', v: 47 }, { name: 'tàu nhanh', v: 66 }];

/** Chạy Tàu Đường Đơn: sửa đồ thị quãng đường – thời gian để các tàu chỉ gặp nhau ở ga. */
export class ChayTauSim extends Sim {
  stations: Station[] = [];
  trains: Train[] = [];
  /** Các chỗ hai đường sẽ cắt nhau ngoài ga. */
  clash: { t: number; y: number; a: number; b: number }[] = [];
  hearts = 4;
  arrived = 0;
  level = 1;
  streak = 0;
  hold: { id: number; k: number; w0: number; x0: number } | null = null;
  hover: { id: number; k: number } | null = null;
  cx = 480;
  cy = 270;
  wreck: { y: number; life: number } | null = null;
  private nextT = 0;
  private ids = 0;
  private lastDir = 1;
  private names: string[] = [];

  protected init(): void {
    this.trains = [];
    this.clash = [];
    this.hearts = 4;
    this.arrived = this.streak = this.ids = 0;
    this.level = 1;
    this.hold = this.hover = this.wreck = null;
    this.cx = 480; this.cy = 270;
    this.names = [...NAMES];
    this.stations = [0, 0.3, 0.52, 0.76, 1].map((f) => ({ y: G.y0 + f * (G.y1 - G.y0), name: this.names.splice(this.rng.int(0, this.names.length), 1)[0] }));
    this.nextT = 1;
    this.lastDir = 1;
    while (this.nextT < G.sec) this.schedule();
    this.hud('hearts', '♥♥♥♥');
    this.hud('arrived', 0);
    this.hud('streak', 0);
    this.check();
  }

  private get gap(): number { return Math.max(3.1, 6.6 - this.level * 0.42); }
  private schedule(): void {
    const kind = this.level < 2 ? 1 : [1, 1, 0, 2, 2][this.rng.int(0, this.level < 3 ? 3 : 5)];
    // Hai chuyến đầu chạy cùng chiều cho người mới kịp nhìn đồ thị
    const dir = this.ids < 2 ? 1 : ((this.rng.next() < 0.72 ? -this.lastDir : this.lastDir) as 1 | -1);
    this.lastDir = dir;
    this.trains.push({ id: ++this.ids, dir, v: KIND[kind].v, t0: this.nextT, wait: this.stations.map(() => 0), kind, warn: 0 });
    this.nextT += this.gap * this.rng.range(0.75, 1.25);
  }

  /** Các mốc của một chuyến: tới ga lúc nào, rời ga lúc nào. Đi đều nên giữa hai ga là đoạn thẳng. */
  nodes(q: Train, wait: readonly number[] = q.wait): Node[] {
    const list = q.dir > 0 ? this.stations : [...this.stations].reverse();
    const out: Node[] = [];
    let t = q.t0;
    list.forEach((s, i) => {
      if (i) t += Math.abs(s.y - list[i - 1].y) / q.v;
      out.push({ y: s.y, at: t, go: t + wait[i] });
      t += wait[i];
    });
    return out;
  }

  /** Vị trí tại thời điểm t, hoặc null nếu chưa chạy hay đã tới nơi. */
  static place(n: readonly Node[], t: number): number | null {
    if (t < n[0].at || t > n[n.length - 1].at) return null;
    for (let i = 0; i < n.length; i++) {
      if (t <= n[i].go) return n[i].y;
      if (i + 1 < n.length && t < n[i + 1].at) return n[i].y + ((n[i + 1].y - n[i].y) * (t - n[i].go)) / (n[i + 1].at - n[i].go);
    }
    return n[n.length - 1].y;
  }
  atStation(y: number): boolean { return this.stations.some((s) => Math.abs(s.y - y) < 13); }

  /** Tìm mọi chỗ cắt nhau từ giờ tới hết khung đồ thị. */
  crossings(list: readonly Node[][], from: number, ids: readonly number[]): { t: number; y: number; a: number; b: number }[] {
    const out: { t: number; y: number; a: number; b: number }[] = [];
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      let prev: number | null = null;
      const lo = Math.max(from, list[i][0].at, list[j][0].at);
      const hi = Math.min(from + G.sec + 4, list[i][list[i].length - 1].at, list[j][list[j].length - 1].at);
      for (let t = lo; t < hi; t += 0.1) {
        const a = ChayTauSim.place(list[i], t);
        const b = ChayTauSim.place(list[j], t);
        if (a === null || b === null) { prev = null; continue; }
        const d = a - b;
        if (((prev !== null && prev * d < 0) || Math.abs(d) < 1.5) && !this.atStation((a + b) / 2)) { out.push({ t, y: (a + b) / 2, a: ids[i], b: ids[j] }); break; }
        prev = d;
      }
    }
    return out.sort((p, q) => p.t - q.t);
  }
  private check(): void { this.clash = this.crossings(this.trains.map((q) => this.nodes(q)), this.t, this.trains.map((q) => q.id)); }

  xOf(t: number): number { return G.x0 + (t - this.t) * PPS; }

  protected step(dt: number, input: Input): void {
    if (input.usingPointer) { this.cx = input.x; this.cy = input.y; } else {
      this.cx = clamp(this.cx + input.moveX * 380 * dt, 20, 944);
      this.cy = clamp(this.cy + input.moveY * 380 * dt, 60, 500);
    }
    if (this.wreck) { this.wreck.life -= dt; if (this.wreck.life <= 0) this.wreck = null; }
    while (this.nextT < this.t + G.sec) this.schedule();
    this.hands(input);
    if (this.tick % 5 === 0) this.check();
    this.crash();
    if (this.phase !== 'playing') return;
    this.arrive();
  }

  /** Ga tiếp theo mà tàu còn kịp chờ, nhìn từ một điểm trên đồ thị. */
  private pick(): { id: number; k: number } | null {
    const t = this.t + (Math.max(this.cx, G.x0) - G.x0) / PPS;
    let top: { id: number; k: number } | null = null;
    let best = 30;
    for (const q of this.trains) {
      const n = this.nodes(q);
      // Đo khoảng cách tới từng đoạn của đường, kể cả đoạn nằm ngang
      for (let i = 0; i < n.length - 1; i++) {
        for (const [t1, y1, t2, y2, k] of [[n[i].at, n[i].y, n[i].go, n[i].y, i], [n[i].go, n[i].y, n[i + 1].at, n[i + 1].y, i]] as const) {
          const ax = this.xOf(t1); const bx = this.xOf(t2);
          const L = (bx - ax) ** 2 + (y2 - y1) ** 2;
          const u = L ? clamp(((this.cx - ax) * (bx - ax) + (this.cy - y1) * (y2 - y1)) / L, 0, 1) : 0;
          const d = Math.hypot(this.cx - ax - (bx - ax) * u, this.cy - y1 - (y2 - y1) * u);
          let m: number = k;
          while (m < n.length - 1 && n[m].go < this.t) m += 1;
          if (d < best && m < n.length - 1 && t > this.t - 1) { best = d; top = { id: q.id, k: m }; }
        }
      }
    }
    return top;
  }

  private hands(input: Input): void {
    if (this.hold) {
      const h = this.hold;
      const q = this.trains.find((z) => z.id === h.id);
      if (!q || !input.btnDown) { this.hold = null; if (q) this.sfx('land', 1.2); return; }
      const n = this.nodes(q);
      if (n[h.k].go < this.t) { this.hold = null; return; }
      const w = Math.max(0, h.w0 + (this.cx - h.x0) / PPS, this.t - n[h.k].at);
      if (Math.floor(w * 2) !== Math.floor(q.wait[h.k] * 2)) this.sfx('tick', 0.8 + Math.min(1, w * 0.08));
      q.wait[h.k] = Math.min(w, 14);
      this.check();
      return;
    }
    this.hover = this.pick();
    if (!input.btnPressed || !this.hover) return;
    const q = this.trains.find((z) => z.id === this.hover?.id);
    if (!q) return;
    this.hold = { ...this.hover, w0: q.wait[this.hover.k], x0: this.cx };
    this.sfx('click');
  }

  private crash(): void {
    const at = this.trains.map((q) => ({ q, y: ChayTauSim.place(this.nodes(q), this.t) }));
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
      const a = at[i]; const b = at[j];
      if (a.y === null || b.y === null || Math.abs(a.y - b.y) > 9 || this.atStation((a.y + b.y) / 2)) continue;
      const y = (a.y + b.y) / 2;
      this.trains = this.trains.filter((q) => q !== a.q && q !== b.q);
      if (this.hold && (this.hold.id === a.q.id || this.hold.id === b.q.id)) this.hold = null;
      this.wreck = { y, life: 1.4 };
      this.hearts -= 1;
      this.streak = 0;
      this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
      this.hud('streak', 0);
      this.fx('boom', 122, y, { tone: 'bad', n: 34, size: 100 });
      this.fx('float', 220, y - 34, { text: a.q.dir === b.q.dir ? 'Tông đuôi!' : 'Đâm đầu vào nhau!', tone: 'bad', size: 30 });
      this.sfx('boom');
      this.hitStop(6);
      this.check();
      if (this.hearts <= 0) this.end('Đường tắc rồi', [`Đưa được ${this.arrived} chuyến về ga cuối`, 'Mẹo: hai đường được cắt nhau ở ga. Kéo dài đoạn nằm ngang của một tàu là đủ'], this.arrived >= 40);
      return;
    }
  }

  private arrive(): void {
    for (const q of [...this.trains]) {
      const n = this.nodes(q);
      const last = n[n.length - 1];
      if (last.at > this.t) continue;
      this.trains.splice(this.trains.indexOf(q), 1);
      const late = q.wait.reduce((a, b) => a + b, 0);
      this.arrived += 1;
      this.streak = late < 4 ? this.streak + 1 : 0;
      const pts = Math.max(20, 100 - Math.round(late * 7)) + Math.min(10, this.streak) * 5;
      this.addScore(pts);
      this.hud('arrived', this.arrived);
      this.hud('streak', this.streak);
      this.fx('float', 190, last.y + (q.dir > 0 ? -26 : 34), { text: late < 0.3 ? `Đúng giờ! +${pts}` : `Trễ ${Math.round(late)} phút +${pts}`, tone: late < 4 ? 'gold' : 'good', size: 23 });
      this.sfx(late < 4 ? 'perfect' : 'coin', 1);
      if (this.arrived % 9 === 0) { this.levelUp(); return; }
    }
  }

  private levelUp(): void {
    this.level += 1;
    this.hold = null;
    this.ask(`Ca trực ${this.level}`, 'Tàu sẽ chạy dày hơn. Xin cấp trên một món', [
      { icon: '🚉', title: 'Thêm ga tránh', desc: 'Xây một ga ở quãng dài nhất', disabled: this.stations.length >= 8 },
      { icon: '🗓️', title: 'Giãn lịch', desc: 'Bỏ bớt hai chuyến sắp tới' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 },
    ], (i) => {
      if (i === 0) this.addStation(); else if (i === 1) {
        const later = this.trains.filter((q) => q.t0 > this.t).slice(0, 2);
        this.trains = this.trains.filter((q) => !later.includes(q));
      } else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
      this.check();
    });
  }

  private addStation(): void {
    let k = 1;
    for (let i = 1; i < this.stations.length; i++) if (this.stations[i].y - this.stations[i - 1].y > this.stations[k].y - this.stations[k - 1].y) k = i;
    const y = (this.stations[k].y + this.stations[k - 1].y) / 2;
    const n = this.stations.length;
    this.stations.splice(k, 0, { y, name: this.names.pop() ?? 'Ga Mới' });
    for (const q of this.trains) q.wait.splice(q.dir > 0 ? k : n - k, 0, 0);
  }

  debug(): Record<string, unknown> {
    return { arrived: this.arrived, hearts: this.hearts, level: this.level, trains: this.trains.length, clash: this.clash.length };
  }
}
