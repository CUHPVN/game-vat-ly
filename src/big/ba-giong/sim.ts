import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';
import type { SafeStorage } from '../../core/storage';
import type { BigSim } from '../mount';
import { LEVELS, META, PAR } from './levels';
import { type Air, begin, boxAt, done, DX, DY, type Level, listen, move, parse, solve, type State } from './rules';

/** Giữ phím thì bước đều, nhịp đầu chậm hơn để không trượt quá tay. */
const FIRST = 0.22;
const NEXT = 0.11;
export const NOTE = [0.75, 1, 1.5];

export class BaGiongSim extends Sim implements BigSim {
  level = 0;
  lv!: Level;
  s!: State;
  air!: Air;
  pushes = 0;
  asked = false;
  won = 0;
  /** Hướng mặt và ô vừa rời đi, để lớp vẽ cho nhân vật trượt giữa hai ô. */
  face = 1;
  from = 0;
  stepT = 1;
  /** Hộp vừa bị đẩy và ô cũ của nó. */
  slid = -1;
  slidFrom = 0;
  bump = 0;
  hint: { box: number; dir: number; left: number } | null = null;
  say = '';
  sayT = 0;
  stars = 0;
  private past: { s: State; pushes: number }[] = [];
  private held = -1;
  private wait = 0;
  private route: number[] = [];
  private press: { x: number; y: number } | null = null;

  constructor(storage: SafeStorage, seed = 1) {
    super({ ...META, stage: 0, how: [], lesson: '', lessonRef: '', scoreLabel: '' }, storage, seed);
  }

  get par(): number { return PAR[this.level]; }
  /** Góc trên trái của sân và cỡ ô trên khung 960×540. */
  get cell(): number { return Math.min(62, Math.floor(900 / this.lv.w), Math.floor(462 / this.lv.h)); }
  get ox(): number { return Math.round((960 - this.lv.w * this.cell) / 2); }
  get oy(): number { return Math.round(58 + (476 - this.lv.h * this.cell) / 2); }

  protected init(): void {
    this.lv = parse(LEVELS[this.level].raw);
    this.past = [];
    this.asked = false;
    this.won = 0;
    this.stars = 0;
    this.route = [];
    this.say = '';
    this.load(begin(this.lv), 0);
    this.face = 1;
    this.hud('level', `${this.level + 1}. ${LEVELS[this.level].name}`);
    this.hud('par', this.par);
  }

  private load(s: State, pushes: number): void {
    this.s = s;
    this.pushes = pushes;
    this.from = s.me;
    this.stepT = 1;
    this.slid = -1;
    this.hint = null;
    this.air = listen(this.lv, s.at, s.open);
    this.hud('push', pushes);
    this.hud('lit', `${this.air.lit.filter(Boolean).length}/${this.air.lit.length}`);
  }

  command(id: string): void {
    if (this.phase !== 'playing' || this.won) return;
    this.route = [];
    if (id === 'undo') {
      const p = this.past.pop();
      if (!p) return;
      this.load(p.s, p.pushes);
      this.sfx('tick', 0.8);
    } else if (id === 'reset') {
      if (!this.past.length) return;
      this.past.push({ s: this.s, pushes: this.pushes });
      this.load(begin(this.lv), 0);
      this.sfx('whoosh', 0.8);
    } else if (id === 'hint') this.help();
  }

  /** Gợi ý cú đẩy kế tiếp, tính từ thế đang có. Kẹt thì nói thẳng là kẹt. */
  private help(): void {
    this.asked = true;
    const now: Level = { ...this.lv, start: this.s.me, boxes: this.lv.boxes.map((b, i) => ({ kind: b.kind, cell: this.s.at[i] })) };
    const r = solve(now, {}, 120_000);
    if (r.pushes < 0) { this.note(r.full ? 'Thế này kẹt rồi. Bấm Lùi lại vài bước nhé.' : 'Còn xa quá, thử Lùi lại rồi hỏi lại.'); this.sfx('error'); return; }
    let s: State = { ...this.s };
    for (const d of (r as { path: number[] }).path) {
      const n = move(this.lv, s, d);
      if (!n) return;
      if (n.pushed >= 0) { this.hint = { box: n.pushed, dir: d, left: 5 }; this.note(r.pushes === 1 ? 'Một lần đẩy nữa thôi.' : `Đẩy hộp đang sáng theo mũi tên. Còn ${r.pushes} lần đẩy.`); this.sfx('pickup'); return; }
      s = n;
    }
  }
  private note(text: string): void { this.say = text; this.sayT = 4; }

  protected step(dt: number, i: Input): void {
    this.stepT = Math.min(1, this.stepT + dt / 0.1);
    this.bump = Math.max(0, this.bump - dt * 6);
    this.sayT = Math.max(0, this.sayT - dt);
    if (this.hint && (this.hint.left -= dt) <= 0) this.hint = null;
    if (this.won) {
      this.won += dt;
      if (this.won > 1.7) this.finish();
      return;
    }
    if (i.ptrPressed) this.press = { x: i.x, y: i.y };
    if (this.press && i.ptrReleased) { this.touch(this.press.x, this.press.y, i.x, i.y); this.press = null; }
    const dir = i.moveX > 0 ? 0 : i.moveY > 0 ? 1 : i.moveX < 0 ? 2 : i.moveY < 0 ? 3 : -1;
    // Phím vừa nhấn được ưu tiên hơn phím đang giữ, để rẽ là rẽ ngay
    const fresh = i.keys.map((k) => ({ ArrowRight: 0, KeyD: 0, ArrowDown: 1, KeyS: 1, ArrowLeft: 2, KeyA: 2, ArrowUp: 3, KeyW: 3 })[k] ?? -1).filter((d) => d >= 0);
    if (fresh.length) { this.route = []; for (const d of fresh) this.go(d); this.held = fresh[fresh.length - 1]; this.wait = FIRST; return; }
    if (dir >= 0) {
      if (dir !== this.held) { this.held = dir; this.wait = FIRST; }
      this.wait -= dt;
      if (this.wait <= 0) { this.go(dir); this.wait = NEXT; }
      return;
    }
    this.held = -1;
    if (this.route.length && this.stepT >= 1) this.go(this.route.shift() as number);
  }

  /** Vuốt thì bước một ô theo hướng vuốt. Chạm thì tự đi tới ô đó, chạm hộp sát bên thì đẩy. */
  private touch(x0: number, y0: number, x1: number, y1: number): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    if (Math.hypot(dx, dy) > 26) { this.route = []; this.go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3); return; }
    const cx = Math.floor((x1 - this.ox) / this.cell);
    const cy = Math.floor((y1 - this.oy) / this.cell);
    if (cx < 0 || cy < 0 || cx >= this.lv.w || cy >= this.lv.h) return;
    const to = cy * this.lv.w + cx;
    for (let d = 0; d < 4; d++) if (this.s.me + DX[d] + DY[d] * this.lv.w === to) { this.route = []; this.go(d); return; }
    const seen = new Map<number, [number, number]>([[this.s.me, [-1, -1]]]);
    const q = [this.s.me];
    for (let k = 0; k < q.length && !seen.has(to); k++) for (let d = 0; d < 4; d++) {
      const j = q[k] + DX[d] + DY[d] * this.lv.w;
      if (seen.has(j) || this.lv.solid[j] || boxAt(this.s.at, j) >= 0 || (this.lv.doorAt[j] && !((this.s.open >> (this.lv.doorAt[j] - 1)) & 1))) continue;
      seen.set(j, [q[k], d]);
      q.push(j);
    }
    if (!seen.has(to)) { this.bump = 1; this.sfx('error', 0.7); return; }
    this.route = [];
    for (let c = to; c !== this.s.me;) { const [p, d] = seen.get(c) as [number, number]; this.route.unshift(d); c = p; }
  }

  private go(dir: number): void {
    if (this.won) return;
    this.face = dir;
    const n = move(this.lv, this.s, dir);
    if (!n) { this.bump = 1; this.route = []; return; }
    this.past.push({ s: this.s, pushes: this.pushes });
    const before = this.air;
    const doors = this.s.open;
    this.from = this.s.me;
    this.slidFrom = n.pushed >= 0 ? this.s.at[n.pushed] : 0;
    const { pushed, ...s } = n;
    this.s = s;
    this.slid = pushed;
    this.stepT = 0;
    if (pushed < 0) { this.air = listen(this.lv, s.at, s.open); this.sfx('tick', 0.6 + (this.past.length % 2) * 0.08); return; }
    this.pushes += 1;
    this.hint = null;
    this.air = listen(this.lv, s.at, s.open);
    this.hud('push', this.pushes);
    this.hud('lit', `${this.air.lit.filter(Boolean).length}/${this.air.lit.length}`);
    this.sfx('clank', 0.55);
    this.lv.speakers.forEach((sp, k) => {
      if (this.air.lit[k] === before.lit[k]) return;
      const [x, y] = this.at(sp.cell);
      if (this.air.lit[k]) { this.sfx('good', NOTE[k % 3]); this.fx('ring', x, y, { n: 70, tone: 'gold' }); } else this.sfx('error', 0.6);
    });
    if (this.air.tank.length && !before.tank.length) this.fx('ring', ...this.at(s.at[this.air.tank[0]]), { n: 60, tone: 'info' });
    if (doors !== s.open) this.sfx('power', 0.8);
    if (done(this.air)) {
      this.won = 0.001;
      this.sfx('perfect');
      for (const sp of this.lv.speakers) { const [x, y] = this.at(sp.cell); this.fx('burst', x, y, { n: 26, tone: 'gold' }); }
    }
  }
  at(cell: number): [number, number] { return [this.ox + ((cell % this.lv.w) + 0.5) * this.cell, this.oy + (((cell / this.lv.w) | 0) + 0.5) * this.cell]; }

  private finish(): void {
    this.stars = 1 + (this.pushes <= Math.ceil(this.par * 1.5) ? 1 : 0) + (this.pushes <= this.par && !this.asked ? 1 : 0);
    const lines = [`Bạn đẩy ${this.pushes} lần, gọn nhất là ${this.par} lần.`];
    if (this.stars < 3) lines.push(this.pushes <= this.par ? 'Làm lại mà không xem gợi ý thì đủ ba sao.' : this.pushes <= Math.ceil(this.par * 1.5) ? `Bớt ${this.pushes - this.par} lần đẩy nữa là ba sao.` : `Đẩy trong ${Math.ceil(this.par * 1.5)} lần thì được hai sao.`);
    this.end('Nghe rõ rồi!', lines, true);
  }

  debug(): Record<string, unknown> { return { level: this.level + 1, pushes: this.pushes, lit: this.air.lit, me: this.s.me, at: this.s.at, open: this.s.open, won: this.won > 0 }; }
}
