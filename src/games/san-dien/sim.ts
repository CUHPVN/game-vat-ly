import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

export const UMAX = 12;
export interface Cap { C: number; U: number; shown: number; x: number; w: number }
export interface Move { a: number; b: number; flip: boolean }
/** Màn thiết kế tay. fix: ổ pin hoặc đất, mức không bao giờ đổi. wires: chỉ những cặp này nối được. */
export interface Puzzle { C: number[]; U: number[]; goals: [number, number][]; fix?: number[]; wires?: [number, number][]; flip?: boolean; par: number; path: Move[] }
export interface Level { C: number[]; U: number[]; goal: number; want: number; par: number; path: Move[]; flip: boolean }
export const BASE = 402;
export const TOP = 118;
export const level = (u: number): number => BASE - (u / UMAX) * (BASE - TOP);
export const UNDO = { x: 78, y: 503 };
export const FLIP = { x: 230, y: 503 };
export const HINT = { x: 882, y: 503 };

/** Nối hai tụ: điện tích gom lại rồi chia đều theo điện dung. Nối ngược cực thì điện tích trừ nhau. */
export const join = (C: readonly number[], U: readonly number[], m: Move, fix: readonly number[] = []): number[] => {
  if (fix.includes(m.a) || fix.includes(m.b)) { const [s, d] = fix.includes(m.a) ? [m.a, m.b] : [m.b, m.a]; return U.map((v, i) => (i === d ? U[s] : v)); }
  const q = Math.abs(C[m.a] * U[m.a] + (m.flip ? -1 : 1) * C[m.b] * U[m.b]);
  const u = q / (C[m.a] + C[m.b]);
  return U.map((v, i) => (i === m.a || i === m.b ? u : v));
};

/** Câu đố san điện: nối các tụ với nhau sao cho một tụ đạt đúng mức vạch. */
export class SanDienSim extends Sim {
  caps: Cap[] = [];
  lv: Level = { C: [], U: [], goal: 0, want: 0, par: 1, path: [], flip: false };
  n = 0;
  used = 0;
  hearts = 5;
  hints = 3;
  sel = -1;
  flip = false;
  cursor = 0;
  /** Đang chơi bằng bàn phím thì vẽ mũi tên chỉ tụ. */
  kb = false;
  /** Màn thiết kế tay đang chơi (chế độ dài). null là câu đố ngẫu nhiên như thường. */
  puzzle: Puzzle | null = null;
  solved = false;
  /** Số lần bày lại màn này vì hết lượt. */
  again = 0;
  asked = 0;
  spark: { a: number; b: number; t: number; heat: number; flip: boolean } | null = null;
  win = 0;
  tip: Move | null = null;
  history: { U: number[]; used: number }[] = [];

  protected init(): void {
    this.n = 0;
    this.hearts = 5;
    this.hints = 3;
    this.solved = false;
    this.again = this.asked = 0;
    this.hud('hearts', '♥♥♥♥♥');
    const p = this.puzzle;
    if (p) { this.n = 9; this.lv = { C: p.C, U: p.U, goal: p.goals[0][0], want: p.goals[0][1], par: p.par, path: p.path, flip: !!p.flip }; this.hud('par', p.par); this.load(); return; }
    this.next();
  }

  /** Các vạch đích, thường chỉ có một. */
  get goals(): [number, number][] { return this.puzzle ? this.puzzle.goals : [[this.lv.goal, this.lv.want]]; }
  get fix(): number[] { return this.puzzle?.fix ?? []; }
  linked(a: number, b: number): boolean { const w = this.puzzle?.wires; return !(this.fix.includes(a) && this.fix.includes(b)) && (!w || w.some(([p, q]) => (p === a && q === b) || (p === b && q === a))); }

  /** Dò theo chiều rộng: mọi trạng thái tới được và số lần nối ít nhất. */
  explore(C: number[], U0: number[], depth: number, flip: boolean): { U: number[]; d: number; path: Move[] }[] {
    const key = (u: number[]): string => u.map((v) => v.toFixed(3)).join();
    const seen = new Set([key(U0)]);
    const all: { U: number[]; d: number; path: Move[] }[] = [{ U: U0, d: 0, path: [] }];
    for (let i = 0; i < all.length && all.length < 4000; i++) {
      const s = all[i];
      if (s.d >= depth) continue;
      for (let a = 0; a < C.length; a++) for (let b = a + 1; b < C.length; b++) for (const f of flip ? [false, true] : [false]) {
        if (!this.linked(a, b) || (f && this.fix.length && (this.fix.includes(a) || this.fix.includes(b)))) continue;
        if (f && s.U[a] * s.U[b] === 0) continue;
        const U = join(C, s.U, { a, b, flip: f }, this.fix);
        const k = key(U);
        if (seen.has(k)) continue;
        seen.add(k);
        all.push({ U, d: s.d + 1, path: [...s.path, { a, b, flip: f }] });
      }
    }
    return all;
  }

  private build(n: number): Level {
    const flip = n >= 7 && n % 2 === 1;
    const caps = n < 3 ? 2 + (n > 1 ? 1 : 0) : n < 9 ? 3 : 4;
    const depth = n < 3 ? 1 : n < 7 ? 2 : n < 14 ? (n % 3 === 0 ? 3 : 2) : n % 2 ? 3 : 4;
    for (let tries = 0; tries < 400; tries++) {
      const C = Array.from({ length: caps }, () => [1, 1, 2, 2, 3, 4][this.rng.int(0, n < 2 ? 2 : 6)]);
      const U = Array.from({ length: caps }, () => (this.rng.next() < 0.4 ? 0 : this.rng.int(1, 7) * 2));
      if (U.filter((v) => v > 0).length === 0 || new Set(U).size < 2) continue;
      const all = this.explore(C, U, depth, flip);
      // Mỗi (tụ, mức) chỉ tính lần tới sớm nhất để số bước là ngắn nhất thật
      const best = new Map<string, { goal: number; want: number; d: number; path: Move[] }>();
      for (const s of all) s.U.forEach((u, i) => { const k = `${i}:${u.toFixed(2)}`; const o = best.get(k); if (!o || o.d > s.d) best.set(k, { goal: i, want: u, d: s.d, path: s.path }); });
      const good = [...best.values()].filter((o) => o.d === depth && o.want > 0.9 && Math.abs(o.want * 2 - Math.round(o.want * 2)) < 1e-6 && Math.abs(o.want - U[o.goal]) > 0.9
        && (!flip || o.path.some((m) => m.flip)));
      // Không chọn đích quá sát một mức khác tới được dễ hơn
      const clear = good.filter((o) => [...best.values()].every((q) => q.goal !== o.goal || q.d >= depth || Math.abs(q.want - o.want) > 0.4));
      if (!clear.length) continue;
      const o = clear[this.rng.int(0, clear.length)];
      return { C, U, goal: o.goal, want: o.want, par: depth, path: o.path, flip };
    }
    return { C: [1, 1], U: [8, 0], goal: 1, want: 4, par: 1, path: [{ a: 0, b: 1, flip: false }], flip: false };
  }

  private next(): void {
    this.n += 1;
    this.lv = this.build(this.n);
    this.hud('level', this.n);
    this.load();
  }

  private load(): void {
    const w = this.lv.C.map((v) => 40 + v * 24);
    const gap = 88;
    const total = w.reduce((a, b) => a + b, 0) + gap * (w.length - 1);
    let x = 480 - total / 2;
    this.caps = this.lv.C.map((C, i) => { const o = { C, U: this.lv.U[i], shown: this.lv.U[i], x: x + w[i] / 2, w: w[i] }; x += w[i] + gap; return o; });
    this.used = 0;
    this.sel = -1;
    this.flip = false;
    this.win = 0;
    this.spark = null;
    this.tip = null;
    this.history = [];
    this.cursor = 0;
    this.hud('moves', `${this.left}`);
  }

  get left(): number { if (this.puzzle) return this.lv.par + 3 - this.used; return this.lv.par + (this.n < 4 ? 1 : 2) - this.used; }

  private connect(a: number, b: number): void {
    const C = this.caps.map((c) => c.C);
    const U = this.caps.map((c) => c.U);
    const en = (u: number[]): number => u.reduce((q, v, i) => q + 0.5 * C[i] * v * v, 0);
    if (!this.linked(a, b)) { this.fx('float', (this.caps[a].x + this.caps[b].x) / 2, 90, { text: 'Không có dây giữa hai tụ này', tone: 'info', size: 20 }); this.sfx('error'); return; }
    if (this.fix.includes(a) || this.fix.includes(b)) this.flip = false;
    const V = join(C, U, { a, b, flip: this.flip }, this.fix);
    if (Math.abs(U[a] - U[b]) < 1e-6 && !this.flip) { this.fx('float', (this.caps[a].x + this.caps[b].x) / 2, 90, { text: 'Bằng nhau rồi, điện không chạy', tone: 'info', size: 20 }); this.sfx('error'); return; }
    this.history.push({ U, used: this.used });
    this.spark = { a, b, t: 0, heat: this.fix.length ? 0 : en(U) - en(V), flip: this.flip };
    this.caps.forEach((c, i) => { c.U = V[i]; });
    this.used += 1;
    this.tip = null;
    this.hud('moves', `${this.left}`);
    this.sfx(this.flip ? 'boom' : 'zap', this.flip ? 1.4 : 1);
    this.fx('burst', (this.caps[a].x + this.caps[b].x) / 2, 92, { tone: this.flip ? 'bad' : 'gold', n: 12 });
    this.flip = false;
  }

  private check(): void {
    const g = this.caps[this.lv.goal];
    if (this.puzzle && this.goals.every(([i, u]) => Math.abs(this.caps[i].U - u) < 0.02)) {
      this.win = 1.1;
      this.solved = true;
      this.addScore(100);
      for (const [i, u] of this.goals) this.fx('burst', this.caps[i].x, level(u), { tone: 'gold', n: 30 });
      this.fx('float', 480, 200, { text: this.used <= this.lv.par ? 'Gọn nhất có thể!' : 'Đúng vạch!', tone: 'gold', size: 38 });
      this.sfx('perfect');
      return;
    }
    if (!this.puzzle && Math.abs(g.U - this.lv.want) < 0.02) {
      const extra = this.used - this.lv.par;
      const pts = 60 + this.lv.par * 40 + (extra <= 0 ? 60 : 0);
      this.win = 1.3;
      this.addScore(pts);
      this.fx('float', g.x, level(this.lv.want) - 26, { text: extra <= 0 ? `Gọn nhất! +${pts}` : `Đúng vạch! +${pts}`, tone: 'gold', size: 32 });
      this.fx('burst', g.x, level(this.lv.want), { tone: 'gold', n: 30 });
      this.sfx('perfect');
      return;
    }
    if (this.left > 0) return;
    if (this.puzzle) { this.again += 1; this.fx('float', 480, 200, { text: 'Hết lượt nối, bày lại từ đầu', tone: 'info', size: 28 }); this.sfx('error'); this.load(); return; }
    this.hearts -= 1;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.sfx('error');
    this.fx('float', 480, 200, { text: 'Hết lượt nối, làm lại nhé', tone: 'bad', size: 30 });
    if (this.hearts <= 0) { this.end('Hết cầu chì dự phòng', [`Qua ${this.n - 1} câu`, 'Mẹo: tụ to ít bị đổi mức, tụ nhỏ bị kéo theo tụ to'], this.n > 10); return; }
    this.load();
  }

  private pick(i: number): void {
    if (this.sel < 0) { this.sel = i; this.sfx('click'); return; }
    if (this.sel === i) { this.sel = -1; this.sfx('click', 0.8); return; }
    const a = this.sel;
    this.sel = -1;
    this.connect(a, i);
  }

  private undo(): void {
    const h = this.history.pop();
    if (!h) return;
    this.caps.forEach((c, i) => { c.U = h.U[i]; });
    this.used = h.used;
    this.sel = -1;
    this.hud('moves', `${this.left}`);
    this.sfx('whoosh');
  }

  private hint(): void {
    if (this.tip || this.hints <= 0) { this.sfx('error'); return; }
    const C = this.caps.map((c) => c.C);
    const found = this.explore(C, this.caps.map((c) => c.U), Math.min(this.puzzle ? 6 : 4, this.left), this.lv.flip).find((s) => this.goals.every(([i, u]) => Math.abs(s.U[i] - u) < 0.02));
    this.hints -= 1;
    this.asked += 1;
    if (found?.path[0]) this.tip = found.path[0];
    else this.fx('float', 480, 200, { text: 'Hướng này không tới được, lùi lại đi', tone: 'info', size: 24 });
    this.sfx('power');
  }

  protected step(dt: number, input: Input): void {
    for (const c of this.caps) c.shown += (c.U - c.shown) * Math.min(1, dt * 5);
    if (this.spark) {
      this.spark.t += dt;
      if (this.spark.t > 0.75) { this.spark = null; this.check(); if (this.phase !== 'playing') return; }
      return;
    }
    if (this.win > 0) {
      this.win -= dt;
      if (this.win <= 0 && this.puzzle) { this.end(this.used <= this.lv.par ? 'Gọn nhất!' : 'Xong!', [`${this.used} lần nối, gọn nhất là ${this.lv.par}`], true); return; }
      if (this.win <= 0) { if (this.n % 6 === 0) { this.hints += 1; this.fx('float', HINT.x - 40, 430, { text: '+1 gợi ý', tone: 'info', size: 22 }); } this.next(); }
      return;
    }
    this.kb = !input.usingPointer;
    if (input.ptrPressed || (input.btnPressed && input.usingPointer)) {
      const near = (p: { x: number; y: number }): boolean => Math.abs(p.x - input.x) < 70 && Math.abs(p.y - input.y) < 32;
      if (near(UNDO)) this.undo();
      else if (near(FLIP) && this.lv.flip) { this.flip = !this.flip; this.sfx('click', 1.2); } else if (near(HINT)) this.hint();
      else { const i = this.caps.findIndex((c) => Math.abs(c.x - input.x) < c.w / 2 + 14 && input.y > 70 && input.y < 446); if (i >= 0) this.pick(i); }
    }
    for (const k of input.keys) {
      if (k === 'ArrowLeft') this.cursor = Math.max(0, this.cursor - 1);
      if (k === 'ArrowRight') this.cursor = Math.min(this.caps.length - 1, this.cursor + 1);
      if (k === 'KeyZ') this.undo();
      if (k === 'KeyH') this.hint();
      const i = Number(k.replace('Digit', '')) - 1;
      if (k.startsWith('Digit') && this.caps[i]) this.pick(i);
    }
    if (input.btnPressed && !input.usingPointer) this.pick(this.cursor);
    if (input.altPressed && this.lv.flip) { this.flip = !this.flip; this.sfx('click', 1.2); }
  }

  debug(): Record<string, unknown> {
    return { n: this.n, hearts: this.hearts, left: this.left, U: this.caps.map((c) => +c.U.toFixed(2)).join(), want: this.lv.want, goal: this.lv.goal };
  }
}
