import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

export const N = 420;
export const E0 = 9;
export const LANES = [-27, -9, 9, 27];
export interface Car { s: number; v: number; lane: number; out: number; name: string; col: string; pace: number; done: number; wob: number }
export interface Pt { x: number; y: number; nx: number; ny: number; k: number }
const NAMES = [['Chớp', '#3673D6'], ['Bọ Rùa', '#38A169'], ['Mướp', '#9B5DE5']] as const;

/** Xe đường ray chạy pin: U = ℰ − I·r. Bóp ga là rút dòng, pin nóng thì r tăng và xe ì. */
export class DuaPinSim extends Sim {
  track: Pt[] = [];
  len = 2000;
  me: Car = { s: 0, v: 0, lane: 2, out: 0, name: 'Bạn', col: '#E8503A', pace: 0, done: 0, wob: 0 };
  cars: Car[] = [];
  round = 1;
  laps = 2;
  count = 3;
  heat = 0;
  cut = 0;
  I = 0;
  U = E0;
  slip = 0;
  r0 = 0.9;
  grip = 640;
  cool = 1;
  power = 175;
  after = 0;
  crashes = 0;
  /** Tỉ số tốc độ cao nhất so với tốc độ văng trong khúc cua đang đi, 0 là đang ở đoạn thẳng. */
  edge = 0;
  private lastTick = 4;

  protected init(): void {
    this.round = 1;
    this.r0 = 0.9;
    this.grip = 640;
    this.cool = 1;
    this.power = 175;
    this.crashes = 0;
    this.newRace();
  }

  private newRace(): void {
    this.build();
    this.me = { ...this.me, s: 0, v: 0, out: 0, done: 0, lane: 2 };
    const base = 158 + this.round * 13;
    this.cars = NAMES.map(([name, col], i) => ({ s: 0, v: 0, lane: i < 2 ? i : 3, out: 0, name, col, pace: base + (i - 1) * 16 + this.rng.range(-5, 5), done: 0, wob: this.rng.range(0, 6) }));
    this.count = 3;
    this.lastTick = 4;
    this.heat = this.cut = this.I = this.slip = this.after = this.edge = 0;
    this.U = E0;
    this.laps = this.round < 3 ? 2 : 3;
    this.report();
  }

  /** Đường đua khép kín sinh từ vài sóng cộng lại quanh một hình bầu dục. */
  private build(): void {
    const lvl = Math.min(1, (this.round - 1) / 7);
    const h = [2, 3, 4, 5].map((n) => ({ n, a: this.rng.range(0.07, 0.13 + lvl * 0.05) * (n > 3 ? 0.42 : 1), p: this.rng.range(0, 6.28) }));
    const raw: [number, number][] = [];
    for (let i = 0; i < 1200; i++) {
      const a = (i / 1200) * Math.PI * 2;
      const r = 1 + h.reduce((q, w) => q + w.a * Math.sin(w.n * a + w.p), 0);
      raw.push([Math.cos(a) * r * 1.0, Math.sin(a) * r * 0.62]);
    }
    const xs = raw.map((p) => p[0]);
    const ys = raw.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const pts = raw.map(([x, y]) => [92 + ((x - x0) / (x1 - x0)) * 776, 112 + ((y - y0) / (y1 - y0)) * 360]);
    const acc = [0];
    for (let i = 1; i <= pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i % pts.length];
      acc.push(acc[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    this.len = acc[pts.length];
    this.track = [];
    let j = 0;
    for (let i = 0; i < N; i++) {
      const s = (i / N) * this.len;
      while (acc[j + 1] < s) j += 1;
      const u = (s - acc[j]) / (acc[j + 1] - acc[j] || 1);
      const a = pts[j];
      const b = pts[(j + 1) % pts.length];
      this.track.push({ x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, nx: 0, ny: 0, k: 0 });
    }
    const ds = this.len / N;
    for (let i = 0; i < N; i++) {
      const a = this.track[(i + N - 4) % N];
      const p = this.track[i];
      const b = this.track[(i + 4) % N];
      const tx = b.x - a.x;
      const ty = b.y - a.y;
      const t = Math.hypot(tx, ty) || 1;
      p.nx = -ty / t;
      p.ny = tx / t;
      const a1 = Math.atan2(p.y - a.y, p.x - a.x);
      const a2 = Math.atan2(b.y - p.y, b.x - p.x);
      p.k = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1)) / (ds * 4);
    }
  }

  at(s: number, lane: number): { x: number; y: number; a: number } {
    const f = (((s / this.len) % 1) + 1) % 1 * N;
    const i = Math.floor(f);
    const p = this.track[i % N];
    const q = this.track[(i + 1) % N];
    const u = f - i;
    const o = LANES[lane];
    return { x: p.x + (q.x - p.x) * u + p.nx * o, y: p.y + (q.y - p.y) * u + p.ny * o, a: Math.atan2(q.y - p.y, q.x - p.x) };
  }
  curve(s: number): number { return Math.abs(this.track[Math.floor((((s / this.len) % 1) + 1) % 1 * N) % N].k); }
  /** Tốc độ cao nhất còn bám đường ở chỗ này. */
  safe(s: number): number { return Math.sqrt(this.grip / Math.max(0.0006, this.curve(s))); }
  get r(): number { return this.r0 * (1 + 2.6 * this.heat); }
  get rank(): number { return 1 + this.cars.filter((c) => (c.done && !this.me.done) || (!this.me.done && c.s > this.me.s) || (c.done && this.me.done && c.done < this.me.done)).length; }

  private report(): void {
    this.hud('race', this.round);
    this.hud('lap', `${Math.min(this.laps, 1 + Math.floor(Math.max(0, this.me.s) / this.len))}/${this.laps}`);
    this.hud('rank', `${this.rank}/4`);
  }

  protected step(dt: number, input: Input): void {
    if (this.count > 0) {
      this.count -= dt * 1.25;
      const n = Math.ceil(this.count);
      if (n !== this.lastTick) {
        this.lastTick = n;
        this.sfx(n > 0 ? 'tick' : 'power', n > 0 ? 1 : 1.3);
        if (n <= 0) this.fx('float', 480, 240, { text: 'CHẠY!', tone: 'good', size: 60 });
      }
      return;
    }
    const total = this.len * this.laps;
    for (const c of this.cars) {
      if (c.done) { c.v *= 0.97; c.s += c.v * dt; continue; }
      // Đối thủ giữ nhịp đều, có chậm lại ở khúc cua
      const want = Math.min(c.pace * (1.22 + 0.06 * Math.sin(this.t * 0.7 + c.wob)), this.safe(c.s + 26) * 0.93);
      c.v += clamp(want - c.v, -520 * dt, 260 * dt);
      c.s += c.v * dt;
      if (c.s >= total) c.done = this.t;
    }
    this.drive(dt, input.btnDown);
    this.report();
    // Cả ba đối thủ đã về đích từ lâu thì khép chặng
    if (!this.me.done && this.cars.every((c) => c.done && this.t - c.done > 7)) this.me.done = this.t;
    if (this.me.done) {
      this.after += dt;
      if (this.after > 1.1) this.finish();
    }
  }

  private drive(dt: number, gas: boolean): void {
    const m = this.me;
    this.cut = Math.max(0, this.cut - dt);
    const on = gas && this.cut <= 0 && m.out <= 0 && !m.done;
    const kv = E0 / 600;
    this.I = on ? Math.max(0, (E0 - kv * m.v) / (this.r + 1.5)) : 0;
    this.U = E0 - this.I * this.r;
    this.heat = clamp(this.heat + (this.I * this.I * this.r * 0.042 + (on ? 0.055 : 0) - this.heat * 0.2 * this.cool * (on ? 0.6 : 1.7)) * dt, 0, 1.02);
    if (this.heat >= 1) {
      this.cut = 1.8;
      this.heat = 0.82;
      this.fx('float', 480, 250, { text: 'Pin quá nóng, tự ngắt!', tone: 'bad', size: 34 });
      this.sfx('error');
    }
    this.tone(on ? 90 + m.v * 0.5 : m.v > 30 ? 60 + m.v * 0.35 : 0, on ? 0.09 : 0.04);
    if (m.out > 0) {
      m.out -= dt;
      m.v = 0;
      if (m.out <= 0) this.sfx('click');
      return;
    }
    m.v = Math.max(0, m.v + (this.I * this.power - m.v * 0.55 - 26 - (on ? 0 : 70)) * dt);
    const lim = this.safe(m.s);
    const over = (m.v / lim) ** 2 - 1;
    this.slip = clamp(this.slip + (over > 0 ? over * 5.5 + 0.8 : -3.2) * dt, 0, 1);
    if (over > 0 && this.tick % 5 === 0) {
      const p = this.at(m.s, m.lane);
      this.fx('burst', p.x, p.y, { tone: 'info', n: 2 });
      if (this.tick % 15 === 0) this.sfx('whoosh', 1.7);
    }
    this.corner(m, lim);
    m.s += m.v * dt;
    if (this.slip >= 1 && !m.done) {
      this.slip = 0;
      m.out = 1;
      this.edge = 0;
      this.crashes += 1;
      const p = this.at(m.s, m.lane);
      this.fx('boom', p.x, p.y, { tone: 'bad', n: 26, size: 70 });
      this.fx('float', p.x, p.y - 30, { text: 'Văng khỏi ray!', tone: 'bad', size: 28 });
      this.sfx('hit');
      return;
    }
    if (!m.done && m.s >= this.len * this.laps) {
      m.done = this.t;
      this.fx('float', 480, 240, { text: `Về thứ ${this.rank}!`, tone: this.rank <= this.quota ? 'gold' : 'bad', size: 54 });
      this.sfx(this.rank <= this.quota ? 'win' : 'over');
    }
  }

  /** Ra khỏi khúc cua mà không văng thì được điểm, càng sát tốc độ giới hạn càng nhiều. */
  private corner(m: Car, lim: number): void {
    if (lim < 320) { this.edge = Math.max(this.edge, m.v / lim, 0.01); return; }
    if (this.edge > 0.3 && !m.done) {
      const hot = this.edge > 0.93;
      const p = hot ? 25 : 10;
      const at = this.at(m.s, m.lane);
      this.addScore(p);
      this.fx('float', at.x, at.y - 36, { text: hot ? `Sát ván! +${p}` : `Êm +${p}`, tone: hot ? 'gold' : 'good', size: hot ? 25 : 19 });
      this.sfx(hot ? 'good' : 'pickup');
    }
    this.edge = 0;
  }

  /** Hai chặng đầu cho qua ba xe, về sau chỉ hai. */
  get quota(): number { return this.round < 3 ? 3 : 2; }

  private finish(): void {
    const k = this.rank;
    if (k > this.quota) {
      this.end(`Về thứ ${k}, cần nhóm ${this.quota} xe đầu`, [`Vượt qua ${this.round - 1} chặng, văng khỏi ray ${this.crashes} lần`, 'Mẹo: nhả ga trước cua, pin nguội lại nên ra cua vọt mạnh hơn'], this.round > 5);
      return;
    }
    const pts = (k === 1 ? 300 : k === 2 ? 150 : 60) + this.round * 50;
    this.addScore(pts);
    this.after = 0;
    this.me.done = 0;
    this.round += 1;
    const pool = [
      { icon: '🔋', title: 'Pin xịn hơn', desc: `Điện trở trong r từ ${vn(this.r0, 2)} xuống ${vn(this.r0 * 0.78, 2)} Ω`, run: () => { this.r0 *= 0.78; } },
      { icon: '❄️', title: 'Tản nhiệt', desc: 'Pin nguội nhanh hơn 30%', run: () => { this.cool *= 1.3; } },
      { icon: '🛞', title: 'Lốp bám đường', desc: 'Vào cua nhanh hơn mà không văng', run: () => { this.grip *= 1.16; } },
      { icon: '⚙️', title: 'Động cơ khoẻ', desc: 'Tăng tốc mạnh hơn 10%', run: () => { this.power *= 1.1; } },
    ];
    pool.splice(this.rng.int(0, 4), 1);
    this.ask(`Về thứ ${k}: +${pts} điểm`, `Chặng ${this.round} khó hơn, chọn một món lắp vào xe`, pool.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => {
      pool[i].run();
      this.newRace();
    });
  }

  debug(): Record<string, unknown> {
    return { round: this.round, rank: this.rank, v: Math.round(this.me.v), heat: +this.heat.toFixed(2), crashes: this.crashes, len: Math.round(this.len) };
  }
}
