import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

/** Khung đồ thị: trục đứng là quãng đường, trục ngang là thời gian tính từ lúc này. */
export const G = { x0: 214, x1: 944, y0: 88, y1: 463, sec: 18 };
export const PPS = (G.x1 - G.x0) / G.sec;
const NAMES = ['Bến Tre', 'Cầu Đá', 'Đồi Chè', 'Hồ Xanh', 'Lò Gạch', 'Mỏ Than', 'Núi Voi', 'Phố Cổ'];
/** Đường ray: tim đường chính, khoảng cách giữa hai đường trong ga, nửa đoạn chạy song song, chiều dài một đoàn tàu. */
export const RAIL = 148;
export const LANE = 18;
export const HALF = 18;
export const LEN = 27;
/** Mỗi đoàn ba toa, hai toa liền nhau cách nhau chừng này dọc theo ray. */
export const CARS = 3;
export const PITCH = LEN / CARS;
/** Đoạn thật sự dùng để tránh nhau: chừa hai đầu một chút, vì toa đang quẹo ở chỗ ghi thì góc toa thò ra. */
export const SAFE = HALF - 1;
/** Chỗ cắt nhau được lệch khỏi giữa ga chừng này mà hai đoàn tàu vẫn qua mặt nhau trọn trong đoạn đó. */
export const TOL = SAFE - LEN / 2;
/** Mỗi ga có ba đường: chính giữa là 0, hai bên là -1 và 1. lane ghi tàu nào đang đi đường nào. */
export interface Station { y: number; name: string; lane: Map<number, number>; closed?: boolean }
/** least: phải đỗ ít nhất từng này ở mỗi ga. lock: tàu tốc hành, không ai được bắt chờ. due: phải về ga cuối trước lúc này. */
export interface Train { id: number; dir: 1 | -1; v: number; t0: number; wait: number[]; kind: number; warn: number; lock?: boolean; least?: number[]; due?: number }
/** Một màn sa bàn. st: vị trí các ga, tính theo sáu đoạn. closed: ga đang sửa, chỉ còn một đường. */
export interface Board {
  st: readonly number[];
  closed?: readonly number[];
  trains: readonly { k: number; dir: 1 | -1; at: number; lock?: boolean; stop?: readonly [number, number]; due?: number }[];
  par: number;
  /** Một cách xếp tốt nhất: thời gian chờ của từng tàu ở từng ga. Dùng để gợi ý. */
  sol?: readonly (readonly number[])[];
}
export interface Node { y: number; at: number; go: number }
export const KIND = [{ name: 'tàu chợ', v: 36 }, { name: 'tàu khách', v: 47 }, { name: 'tàu nhanh', v: 66 }];

/** Chạy Tàu Đường Đơn: sửa đồ thị quãng đường – thời gian để các tàu chỉ gặp nhau ở ga. */
export class ChayTauSim extends Sim {
  stations: Station[] = [];
  trains: Train[] = [];
  /** Tàu đã về ga cuối, đang chạy nốt vào hầm. */
  leaving: Train[] = [];
  /** Các chỗ hai tàu sẽ chạm nhau ngoài ga. */
  clash: { t: number; y: number; a: number; b: number }[] = [];
  hearts = 4;
  arrived = 0;
  level = 1;
  streak = 0;
  hold: { id: number; k: number; w0: number; x0: number } | null = null;
  /** Đường đang kéo đã bám vào chỗ tránh được nhau. */
  stuck = false;
  hover: { id: number; k: number } | null = null;
  cx = 480;
  cy = 270;
  wreck: { y: number; life: number; cars: { q: Train; y: number }[] } | null = null;
  /** Chế độ sa bàn: giờ đứng yên trong lúc xếp lịch, bấm chạy thì tàu mới lăn bánh. */
  board: Board | null = null;
  plan = false;
  tries = 0;
  /** Đang xem lại cú đâm trước khi quay về bàn xếp lịch. */
  private redo = 0;
  private late = '';
  private kept: Train[] = [];
  private nextT = 0;
  private ids = 0;
  private lastDir = 1;
  private names: string[] = [];

  protected init(): void {
    this.trains = [];
    this.leaving = [];
    this.stuck = false;
    this.clash = [];
    this.hearts = 4;
    this.arrived = this.streak = this.ids = 0;
    this.level = 1;
    this.hold = this.hover = this.wreck = null;
    this.cx = 480; this.cy = 270;
    this.names = [...NAMES];
    this.stations = [0, 2, 3, 5, 6].map((f) => ({ y: G.y0 + (f / 6) * (G.y1 - G.y0), name: this.names.splice(this.rng.int(0, this.names.length), 1)[0], lane: new Map<number, number>() }));
    if (this.board) { this.lay(this.board); return; }
    this.nextT = 1;
    this.lastDir = 1;
    while (this.nextT < G.sec) this.schedule();
    this.hud('hearts', '♥♥♥♥');
    this.hud('arrived', 0);
    this.hud('streak', 0);
    this.check();
  }

  /** Bày một màn sa bàn. */
  private lay(b: Board): void {
    this.stations = b.st.map((f, i) => ({ y: G.y0 + (f / 6) * (G.y1 - G.y0), name: NAMES[(i * 3 + b.st.length) % NAMES.length], lane: new Map<number, number>(), closed: b.closed?.includes(i) }));
    this.nextT = Infinity;
    this.trains = b.trains.map((q) => {
      this.ids += 1;
      // stop ghi theo thứ tự ga từ trên xuống, wait ghi theo thứ tự tàu đi qua
      const least = b.st.map((_, i) => (q.stop && q.stop[0] === (q.dir > 0 ? i : b.st.length - 1 - i) ? q.stop[1] : 0));
      return { id: this.ids, dir: q.dir, v: KIND[q.k].v, t0: q.at, wait: [...least], kind: q.k, warn: 0, lock: q.lock, least, due: q.due };
    });
    this.plan = true;
    this.tries = 0;
    this.redo = 0;
    this.late = '';
    this.check();
    this.tell();
  }
  /** Chạy hụt vài lần thì mách một chỗ chờ trong lời giải mà người chơi chưa dùng. */
  get hint(): string {
    const sol = this.board?.sol;
    if (!sol || this.tries < 3) return '';
    for (let j = 0; j < this.trains.length; j++) {
      const q = this.trains[j];
      const k = q.wait.findIndex((w, i) => (sol[j]?.[i] ?? 0) - w > 0.6);
      if (k < 0) continue;
      const st = this.stations[q.dir > 0 ? k : this.stations.length - 1 - k];
      return `Gợi ý: cho ${KIND[q.kind].name} xuất phát ${q.dir > 0 ? 'từ trên' : 'từ dưới'} lúc phút ${vn(q.t0, 0)} chờ ở ${st.name}`;
    }
    return '';
  }
  /** Tổng số phút bắt tàu chờ thêm, không tính phần đỗ bắt buộc. */
  get cost(): number { return [...this.trains, ...this.leaving].reduce((a, q) => a + q.wait.reduce((x, y) => x + y, 0) - (q.least ?? []).reduce((x, y) => x + y, 0), 0); }
  private tell(): void {
    this.hud('wait', `${vn(this.cost, 1)} phút`);
    this.hud('par', `≤ ${vn((this.board?.par ?? 0) + 0.5, 1)}`);
    this.hud('tries', this.tries);
  }
  /** Quay lại bàn xếp lịch, giữ nguyên lịch vừa xếp. */
  private replan(): void {
    this.trains = this.kept;
    this.leaving = [];
    this.wreck = null;
    for (const s of this.stations) s.lane.clear();
    this.t = 0;
    this.redo = 0;
    this.late = '';
    this.plan = true;
    this.check();
    this.tell();
  }
  /** Một nhịp của chế độ sa bàn. Trả về true nếu phần còn lại của nhịp không cần chạy. */
  private boardStep(dt: number, input: Input): boolean {
    if (this.plan) {
      this.t = 0;
      this.hands(input);
      this.tell();
      if ((input.altPressed || input.keys.includes('Enter')) && !this.hold) {
        this.plan = false;
        this.tries += 1;
        this.kept = this.trains.map((q) => ({ ...q, wait: [...q.wait] }));
        this.sfx('whoosh', 0.8);
        this.fx('float', 575, 270, { text: 'Tàu chạy!', tone: 'good', size: 34 });
        this.tell();
      }
      return true;
    }
    if (this.redo > 0) {
      this.redo -= dt;
      this.t -= dt;
      if (this.redo <= 0) this.replan();
      return true;
    }
    this.t += dt * 1.7;
    return false;
  }
  private boardDone(): void {
    if (this.late) { this.redo = 1.5; this.fx('float', 480, 270, { text: this.late, tone: 'bad', size: 30 }); this.sfx('error'); return; }
    const cost = this.cost;
    this.setScore(Math.max(10, Math.round(1000 - cost * 20)));
    this.end('Thông tuyến!', [`Tổng thời gian chờ ${vn(cost, 1)} phút, mốc ba sao là ${vn((this.board?.par ?? 0) + 0.5, 1)}`, `${this.tries} lần cho tàu chạy thử`], true);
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
  /** Ga gần điểm y nhất. */
  near(y: number): number {
    let k = 0;
    for (let i = 1; i < this.stations.length; i++) if (Math.abs(this.stations[i].y - y) < Math.abs(this.stations[k].y - y)) k = i;
    return k;
  }
  /** Từ giữa ga k tới chỗ ghi, nơi ba đường nhập làm một. Phía ngoài hai ga cuối thì cả ba đường chạy thẳng vào hầm. */
  reach(k: number, side: number): number {
    const o = this.stations[k + side];
    return o ? Math.min(HALF + 26, Math.abs(o.y - this.stations[k].y) / 2 - 0.5) : Infinity;
  }
  /** Đường ray số lane của ga k nằm ở đâu khi tàu ở độ cao y. */
  laneX(k: number, lane: number, y: number): number {
    const d = y - this.stations[k].y;
    const r = this.reach(k, d < 0 ? -1 : 1);
    const u = r === Infinity ? 0 : clamp((Math.abs(d) - HALF) / (r - HALF), 0, 1);
    return RAIL + lane * LANE * (1 - u * u * (3 - 2 * u));
  }
  /** Chỗ của một toa tàu trên ray. */
  railX(id: number, y: number): number { const k = this.near(y); return this.laneX(k, this.stations[k].lane.get(id) ?? 0, y); }

  /** Từng toa, tính từ đầu máy: nằm trên ray và xoay theo ray. Toa sau cách toa trước một khoảng đo dọc đường ray. */
  cars(q: Train, mid: number): { x: number; y: number; a: number }[] {
    const out: { x: number; y: number; a: number }[] = [];
    let y = mid + q.dir * PITCH;
    for (let i = 0; i < CARS; i++) {
      const x = this.railX(q.id, y);
      out.push({ x, y, a: Math.atan2(this.railX(q.id, y - 2) - this.railX(q.id, y + 2), 4) });
      for (let run = 0, px = x; run < PITCH;) { y -= q.dir * 0.5; const nx = this.railX(q.id, y); run += Math.hypot(nx - px, 0.5); px = nx; }
    }
    return out;
  }

  /** Giữa đoàn tàu đang ở đâu, kể cả đoạn chui ra và chui vào hầm ở hai đầu tuyến. */
  where(q: Train, t = this.t, n = this.nodes(q)): number | null {
    const last = n[n.length - 1];
    if (t < n[0].at) { const d = (n[0].at - t) * q.v; return d > 60 ? null : n[0].y - q.dir * d; }
    return t > last.at ? last.y + q.dir * (t - last.at) * q.v : ChayTauSim.place(n, t);
  }
  /** Từ giờ tới lúc tàu q rời ga, đoàn o có lúc nào nằm ngang đoàn q không? Có thì hai tàu không đi chung một đường được. */
  private beside(q: Train, o: Train, st: Station): boolean {
    const a = this.nodes(q);
    const b = this.nodes(o);
    for (let t = this.t; t < this.t + 20; t += 0.1) {
      const y = this.where(q, t, a);
      if (y === null || (y - st.y) * q.dir > HALF + LEN) return false;
      const z = this.where(o, t, b);
      if (z !== null && Math.abs(y - z) < LEN + 2) return true;
    }
    return false;
  }
  live(): { q: Train; y: number }[] {
    const out: { q: Train; y: number }[] = [];
    for (const q of [...this.leaving, ...this.trains]) { const y = this.where(q); if (y !== null) out.push({ q, y }); }
    return out;
  }

  /** Bẻ ghi: tàu sắp vào ga thì nhận một đường còn trống và giữ tới khi toa cuối ra hẳn. */
  private points(): void {
    const all = this.live();
    this.stations.forEach((st, k) => {
      const inside = all.filter((p) => p.y + LEN / 2 > st.y - this.reach(k, -1) && p.y - LEN / 2 < st.y + this.reach(k, 1));
      for (const id of [...st.lane.keys()]) if (!inside.some((p) => p.q.id === id)) st.lane.delete(id);
      for (const p of inside) {
        if (st.lane.has(p.q.id)) continue;
        const i = p.q.dir > 0 ? k : this.stations.length - 1 - k;
        const side = p.q.dir;
        if (st.closed) { st.lane.set(p.q.id, 0); continue; }
        const wish = p.q.wait[i] > 0.05 ? [side, -side, 0] : [0, side, -side];
        // Ưu tiên đường trống, rồi tới đường có tàu sắp đi khỏi. Hết cách thì chọn đường có tàu ở xa mình nhất
        const room = (l: number): number => { const on = inside.filter((o) => o !== p && st.lane.get(o.q.id) === l); return !on.length ? 999 : on.some((o) => this.beside(p.q, o.q, st)) ? Math.min(...on.map((o) => Math.abs(o.y - p.y))) / 100 : 500; };
        st.lane.set(p.q.id, wish.reduce((best, l) => (room(l) > room(best) ? l : best)));
      }
    });
  }

  /** Hai đoàn tàu (tính theo điểm giữa) có phần nằm ngang nhau ở ngoài đoạn song song của ga không? */
  bump(a: number, b: number, slack = 0): boolean {
    const w = (LEN - slack - Math.abs(a - b)) / 2;
    if (w < -1e-6) return false;
    const m = (a + b) / 2;
    const k = this.near(m);
    const y = this.stations[k].y;
    // Ga đang sửa thì chỉ có một đường, không tránh nhau được
    if (this.stations[k].closed) return true;
    return (k > 0 && m - w < y - SAFE - slack - 1e-6) || (k < this.stations.length - 1 && m + w > y + SAFE + slack + 1e-6);
  }

  /** Lần chạm nhau đầu tiên của hai chuyến. Giữa hai mốc thì tàu đi đều, nên chỉ cần xét ở các mốc, lúc chạm mũi, lúc ngang nhau và lúc rời đuôi. */
  meet(p: readonly Node[], q: readonly Node[], from: number): { t: number; y: number } | null {
    const lo = Math.max(from, p[0].at, q[0].at);
    const hi = Math.min(from + G.sec + 4, p[p.length - 1].at, q[q.length - 1].at);
    if (lo >= hi) return null;
    const marks = [lo, hi, ...[...p, ...q].flatMap((n) => [n.at, n.go]).filter((t) => t > lo && t < hi)].sort((x, y) => x - y);
    const cuts: { t: number; a: number; b: number }[] = [];
    const add = (t: number): void => { cuts.push({ t, a: ChayTauSim.place(p, t) ?? 0, b: ChayTauSim.place(q, t) ?? 0 }); };
    marks.forEach((t, i) => {
      add(t);
      if (i + 1 >= marks.length || marks[i + 1] - t < 1e-6) return;
      const d1 = cuts[cuts.length - 1].a - cuts[cuts.length - 1].b;
      const d2 = (ChayTauSim.place(p, marks[i + 1]) ?? 0) - (ChayTauSim.place(q, marks[i + 1]) ?? 0);
      [-LEN, 0, LEN].map((d) => (d - d1) / (d2 - d1)).filter((u) => u > 0 && u < 1).sort((x, y) => x - y).forEach((u) => add(t + u * (marks[i + 1] - t)));
    });
    const over = (c: { a: number; b: number }): boolean => Math.abs(c.a - c.b) < LEN + 1e-6;
    let hit = cuts.findIndex((c, i) => this.bump(c.a, c.b)
      // Bám đuôi nhau từ ga này sang ga khác
      || (i > 0 && over(c) && over(cuts[i - 1]) && this.near((c.a + c.b) / 2) !== this.near((cuts[i - 1].a + cuts[i - 1].b) / 2)));
    if (hit < 0) return null;
    // Đánh dấu ngay chỗ hai đường trên giấy cắt nhau, nếu có
    for (let i = hit; i < cuts.length && (i === hit || over(cuts[i])); i++) if (Math.abs(cuts[i].a - cuts[i].b) < 1e-6) { hit = i; break; }
    return { t: cuts[hit].t, y: (cuts[hit].a + cuts[hit].b) / 2 };
  }

  /** Tìm mọi chỗ chạm nhau từ giờ tới hết khung đồ thị. */
  crossings(list: readonly Node[][], from: number, ids: readonly number[]): { t: number; y: number; a: number; b: number }[] {
    const out: { t: number; y: number; a: number; b: number }[] = [];
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const m = this.meet(list[i], list[j], from);
      if (m) out.push({ ...m, a: ids[i], b: ids[j] });
    }
    return out.sort((p, q) => p.t - q.t);
  }
  /** Ga chỉ có ba đường: tìm lúc tàu thứ tư chạy vào. */
  crowded(): { t: number; y: number; a: number; b: number }[] {
    const stay = this.trains.flatMap((q) => this.nodes(q).map((n) => ({ id: q.id, y: n.y, in: n.at - LEN / q.v, out: n.go + LEN / q.v })));
    return stay.flatMap((p) => {
      const with4 = p.out > this.t && p.in < this.t + G.sec ? stay.filter((o) => o.y === p.y && o !== p && o.in <= p.in && o.out > p.in) : [];
      return with4.length >= 3 ? [{ t: Math.max(this.t, p.in), y: p.y, a: p.id, b: with4[0].id }] : [];
    });
  }
  /** Tàu về ga cuối sau giờ hẹn. */
  private overdue(): { t: number; y: number; a: number; b: number }[] {
    return this.trains.flatMap((q) => { const n = this.nodes(q); const e = n[n.length - 1]; return q.due !== undefined && e.at > q.due + 0.05 ? [{ t: e.at, y: e.y, a: q.id, b: q.id }] : []; });
  }
  private check(): void { this.clash = [...this.crossings(this.trains.map((q) => this.nodes(q)), this.t, this.trains.map((q) => q.id)), ...this.crowded(), ...this.overdue()].sort((p, q) => p.t - q.t); }

  xOf(t: number): number { return G.x0 + (t - this.t) * PPS; }

  protected step(dt: number, input: Input): void {
    if (input.usingPointer) { this.cx = input.x; this.cy = input.y; } else {
      this.cx = clamp(this.cx + input.moveX * 380 * dt, 20, 944);
      this.cy = clamp(this.cy + input.moveY * 380 * dt, 60, 500);
    }
    if (this.wreck) { this.wreck.life -= dt; if (this.wreck.life <= 0) this.wreck = null; }
    if (this.board && this.boardStep(dt, input)) return;
    while (this.nextT < this.t + G.sec) this.schedule();
    if (!this.board) this.hands(input);
    if (this.tick % 5 === 0) this.check();
    this.crash();
    if (this.phase !== 'playing') return;
    this.arrive();
    this.leaving = this.leaving.filter((q) => { const y = this.where(q); return y !== null && y > G.y0 - 60 && y < G.y1 + 60; });
    this.points();
    if (this.board && !this.trains.length && !this.leaving.length && !this.redo) { this.leaving = this.kept; this.boardDone(); if (this.phase === 'playing') this.leaving = []; }
  }

  /** Ga tiếp theo mà tàu còn kịp chờ, nhìn từ một điểm trên đồ thị. */
  private pick(): { id: number; k: number } | null {
    const t = this.t + (Math.max(this.cx, G.x0) - G.x0) / PPS;
    let top: { id: number; k: number } | null = null;
    let best = 30;
    for (const q of this.trains) {
      if (q.lock) continue;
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
      const w = this.cling(q, h.k, Math.min(14, Math.max(q.least?.[h.k] ?? 0, h.w0 + (this.cx - h.x0) / PPS, this.t - n[h.k].at)), Math.max(q.least?.[h.k] ?? 0, this.t - n[h.k].at));
      if (Math.floor(w * 2) !== Math.floor(q.wait[h.k] * 2)) this.sfx('tick', 0.8 + Math.min(1, w * 0.08));
      q.wait[h.k] = w;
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

  /** Kéo gần đúng thì đường tự bám vào chỗ tránh được nhau, khỏi phải canh từng điểm ảnh. */
  private cling(q: Train, k: number, w: number, least: number): number {
    const others = this.trains.filter((o) => o !== q).map((o) => this.nodes(o));
    const first = (x: number): number => {
      const wait = [...q.wait];
      wait[k] = x;
      const mine = this.nodes(q, wait);
      return Math.min(...others.map((o) => this.meet(mine, o, this.t)?.t ?? Infinity));
    };
    const now = first(w);
    this.stuck = false;
    if (now === Infinity) return w;
    for (let d = 0.08; d < 0.75; d += 0.08) for (const x of [w + d, w - d]) if (x >= least && x <= 14 && first(x) > now + 1.5) { this.stuck = true; return x; }
    return w;
  }

  private crash(): void {
    const at = this.trains.map((q) => ({ q, y: ChayTauSim.place(this.nodes(q), this.t) }));
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
      const a = at[i]; const b = at[j];
      if (a.y === null || b.y === null) continue;
      const lane = this.stations[this.near((a.y + b.y) / 2)].lane;
      const same = Math.abs(a.y - b.y) < LEN - 0.6 && lane.has(a.q.id) && lane.get(a.q.id) === lane.get(b.q.id);
      if (!same && !this.bump(a.y, b.y, 0.6)) continue;
      const y = (a.y + b.y) / 2;
      this.trains = this.trains.filter((q) => q !== a.q && q !== b.q);
      if (this.hold && (this.hold.id === a.q.id || this.hold.id === b.q.id)) this.hold = null;
      if (this.board) this.redo = 1.5; else this.hearts -= 1;
      this.wreck = { y, life: 1.6, cars: [{ q: a.q, y: a.y }, { q: b.q, y: b.y }] };
      this.streak = 0;
      this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
      this.hud('streak', 0);
      this.fx('boom', RAIL, y, { tone: 'bad', n: 34, size: 100 });
      this.fx('float', 220, y - 34, { text: same ? 'Ga hết đường trống!' : a.q.dir === b.q.dir ? 'Tông đuôi!' : 'Đâm đầu vào nhau!', tone: 'bad', size: 30 });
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
      this.leaving.push(q);
      if (this.board) {
        const over = q.due !== undefined && last.at > q.due + 0.05;
        if (over) this.late = `Trễ ${vn(last.at - (q.due ?? 0), 1)} phút!`;
        this.fx('float', 190, last.y + (q.dir > 0 ? -26 : 34), { text: over ? 'Trễ hẹn!' : 'Về tới!', tone: over ? 'bad' : 'good', size: 22 });
        this.sfx(over ? 'error' : 'coin', 1);
        continue;
      }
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
      { icon: '🚉', title: 'Thêm ga tránh', desc: 'Xây một ga ở quãng dài nhất', disabled: this.stations.length >= 7 },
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
    this.stations.splice(k, 0, { y, name: this.names.pop() ?? 'Ga Mới', lane: new Map() });
    for (const q of [...this.trains, ...this.leaving]) q.wait.splice(q.dir > 0 ? k : n - k, 0, 0);
    this.points();
  }

  debug(): Record<string, unknown> {
    return { arrived: this.arrived, hearts: this.hearts, level: this.level, trains: this.trains.length, clash: this.clash.length };
  }
}
