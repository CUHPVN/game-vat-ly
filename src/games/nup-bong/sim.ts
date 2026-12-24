import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

/** Hình chữ nhật, x và y là tâm. */
export interface Crate { x: number; y: number; w: number; h: number }
/** Đèn đi lại giữa a và b. `wide` > 0 là đèn ống: nguồn sáng rộng nên bóng không nét. */
export interface Lamp { x: number; y: number; ax: number; ay: number; bx: number; by: number; k: number; way: 1 | -1; v: number; wide: number; r: number }
export interface Fish { x: number; y: number; got: boolean }
export const ROOM = { x0: 52, x1: 908, y0: 66, y1: 506 };
export const HOME = { x: 84, y: 285 };
export const DOOR = { x: 890, y: 285 };
const COLS = [215, 370, 525, 680, 812];
const ROWS = [152, 285, 418];
const LANE_Y = [90, 218, 352, 484];
const LANE_X = [292, 447, 602, 750];

/** Mèo Núp Bóng: ánh sáng đi thẳng, nên sau vật chắn luôn có vùng tối để nấp. */
export class NupBongSim extends Sim {
  crates: Crate[] = [];
  lamps: Lamp[] = [];
  fish: Fish[] = [];
  x = HOME.x;
  y = HOME.y;
  vx = 0;
  vy = 0;
  hearts = 3;
  room = 0;
  alarm = 0;
  lit = 0;
  cover = 1;
  hidden = false;
  left = 40;
  clean = true;
  streak = 0;
  speed = 172;
  calm = 1;
  private beat = 0;

  protected init(): void {
    this.hearts = 3;
    this.room = this.streak = 0;
    this.speed = 172;
    this.calm = 1;
    this.cover = 1;
    this.hud('hearts', '♥♥♥');
    this.next();
  }

  get open(): boolean { return this.fish.every((f) => f.got); }
  get mult(): number { return 1 + Math.min(4, this.streak); }

  private next(): void {
    this.room += 1;
    this.build();
    this.x = HOME.x; this.y = HOME.y;
    this.vx = this.vy = 0;
    this.alarm = this.lit = 0;
    this.clean = true;
    this.left = Math.max(26, 44 - this.room);
    this.hud('room', this.room);
    this.hud('combo', `x${this.mult}`);
    this.fishHud();
  }

  private build(): void {
    const n = this.room;
    this.crates = [];
    for (const x of COLS) for (const y of ROWS) if (this.rng.next() < 0.84) this.crates.push({ x, y, w: this.rng.range(58, 94), h: this.rng.range(50, 84) });
    const lanes: [boolean, number][] = [];
    for (const y of LANE_Y) lanes.push([true, y]);
    for (const x of LANE_X) lanes.push([false, x]);
    this.lamps = [];
    const count = Math.min(5, 1 + Math.floor(n / 2));
    for (let i = 0; i < count; i++) {
      const [flat, at] = lanes.splice(this.rng.int(0, lanes.length), 1)[0];
      const a = flat ? this.rng.range(190, 330) : 92;
      const b = flat ? this.rng.range(640, 840) : 482;
      this.lamps.push({
        x: 0, y: 0, ax: flat ? a : at, ay: flat ? at : a, bx: flat ? b : at, by: flat ? at : b,
        k: this.rng.range(0.25, 1), way: this.rng.next() < 0.5 ? 1 : -1, v: this.rng.range(56, 78) + Math.min(50, n * 4),
        wide: n >= 3 && this.rng.next() < 0.4 ? 30 : 0, r: this.rng.range(225, 265) + Math.min(40, n * 3),
      });
    }
    for (const l of this.lamps) this.moveLamp(l, 0);
    this.fish = [];
    const spots: Fish[] = [];
    for (const x of [140, ...LANE_X, 860]) for (const y of LANE_Y) spots.push({ x, y, got: false });
    for (let i = 0; i < Math.min(5, 2 + Math.floor(n / 3)); i++) {
      const far = spots.filter((p) => p.x > 260 && this.fish.every((f) => Math.hypot(f.x - p.x, f.y - p.y) > 170));
      if (far.length) this.fish.push({ ...far[this.rng.int(0, far.length)] });
    }
  }

  private fishHud(): void { this.hud('fish', `${this.fish.filter((f) => f.got).length}/${this.fish.length}`); }

  private moveLamp(l: Lamp, dt: number): void {
    const len = Math.hypot(l.bx - l.ax, l.by - l.ay) || 1;
    l.k += (l.way * l.v * dt) / len;
    if (l.k > 1) { l.k = 1; l.way = -1; } else if (l.k < 0) { l.k = 0; l.way = 1; }
    l.x = l.ax + (l.bx - l.ax) * l.k;
    l.y = l.ay + (l.by - l.ay) * l.k;
  }

  /** Các điểm phát sáng của một đèn: đèn nhỏ có một điểm, đèn ống có năm điểm. */
  points(l: Lamp): [number, number][] {
    if (!l.wide) return [[l.x, l.y]];
    const flat = l.ay === l.by;
    return [-1, -0.5, 0, 0.5, 1].map((k) => [l.x + (flat ? k * l.wide : 0), l.y + (flat ? 0 : k * l.wide)]);
  }

  /** Đoạn thẳng từ đèn tới mắt có bị thùng nào chắn không. */
  clear(ax: number, ay: number, bx: number, by: number): boolean {
    for (const q of this.crates) {
      let lo = 0; let hi = 1;
      const dx = bx - ax; const dy = by - ay;
      for (const [p, d, c, h] of [[ax, dx, q.x, q.w / 2], [ay, dy, q.y, q.h / 2]]) {
        if (Math.abs(d) < 1e-6) { if (Math.abs(p - c) > h) { lo = 2; break; } continue; }
        const t1 = (c - h - p) / d; const t2 = (c + h - p) / d;
        lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
      }
      if (lo < hi && lo < 1) return false;
    }
    return true;
  }

  /** Độ sáng tại một chỗ, từ 0 (vùng tối) tới 1. Nấp nửa vời sau đèn ống thì sáng một phần. */
  lightAt(x: number, y: number): number {
    let sum = 0;
    for (const l of this.lamps) {
      const d = Math.hypot(l.x - x, l.y - y);
      if (d > l.r) continue;
      const pts = this.points(l);
      sum += (pts.filter(([a, b]) => this.clear(a, b, x, y)).length / pts.length) * (1 - (d / l.r) * 0.6);
    }
    return Math.min(1, sum);
  }

  free(x: number, y: number, r = 14): boolean {
    if (x < ROOM.x0 + r || x > ROOM.x1 - r || y < ROOM.y0 + r || y > ROOM.y1 - r) return false;
    return !this.crates.some((q) => Math.hypot(Math.max(0, Math.abs(x - q.x) - q.w / 2), Math.max(0, Math.abs(y - q.y) - q.h / 2)) < r);
  }

  protected step(dt: number, input: Input): void {
    for (const l of this.lamps) this.moveLamp(l, dt);
    this.hidden = input.btnDown && this.cover > 0.02;
    this.cover = clamp(this.cover + (this.hidden ? -dt / 2.2 : dt / 8), 0, 1);
    this.walk(dt, input);
    this.lit = this.hidden ? 0 : this.lightAt(this.x, this.y);
    if (this.lit > 0.04) {
      this.alarm += this.lit * dt * (0.8 + this.room * 0.03) * this.calm;
      if (this.alarm > 0.12) this.clean = false;
    } else this.alarm = Math.max(0, this.alarm - dt * 0.5);
    this.beat -= dt;
    if (this.alarm > 0.2 && this.beat <= 0) { this.sfx('tick', 0.7 + this.alarm); this.beat = 0.55 - this.alarm * 0.4; }
    if (this.alarm >= 1) { this.caught('Bị soi thấy rồi!'); return; }
    for (const f of this.fish) if (!f.got && Math.hypot(f.x - this.x, f.y - this.y) < 26) {
      f.got = true;
      const pts = 40 * this.mult;
      this.addScore(pts);
      this.fishHud();
      this.fx('float', f.x, f.y - 16, { text: `Cá! +${pts}`, tone: 'gold', size: 24 });
      this.fx('burst', f.x, f.y, { tone: 'gold', n: 12 });
      this.sfx(this.open ? 'power' : 'coin');
      if (this.open) this.fx('float', DOOR.x - 60, DOOR.y - 60, { text: 'Cửa mở!', tone: 'good', size: 24 });
    }
    if (this.open && this.x > DOOR.x - 24 && Math.abs(this.y - DOOR.y) < 40) { this.leave(); return; }
    this.left -= dt;
    this.hud('left', `${Math.ceil(this.left)} s`);
    if (this.left <= 0) { this.left = 24; this.caught('Trời sáng, chủ nhà dậy!'); }
  }

  private walk(dt: number, input: Input): void {
    let dx = input.moveX; let dy = input.moveY;
    if (!dx && !dy && input.usingPointer) {
      dx = input.x - this.x; dy = input.y - this.y;
      if (Math.hypot(dx, dy) < 8) dx = dy = 0;
    }
    const d = Math.hypot(dx, dy);
    const v = d && !this.hidden ? this.speed : 0;
    this.vx = d ? (dx / d) * v : 0;
    this.vy = d ? (dy / d) * v : 0;
    this.x = clamp(this.x + this.vx * dt, ROOM.x0 + 14, ROOM.x1 - 14);
    this.y = clamp(this.y + this.vy * dt, ROOM.y0 + 14, ROOM.y1 - 14);
    for (const q of this.crates) {
      const ex = q.w / 2 + 13; const ey = q.h / 2 + 13;
      const ox = this.x - q.x; const oy = this.y - q.y;
      if (Math.abs(ox) >= ex || Math.abs(oy) >= ey) continue;
      if (ex - Math.abs(ox) < ey - Math.abs(oy)) this.x = q.x + Math.sign(ox || 1) * ex;
      else this.y = q.y + Math.sign(oy || 1) * ey;
    }
  }

  private caught(why: string): void {
    this.hearts -= 1;
    this.streak = 0;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.hud('combo', 'x1');
    this.fx('flash', 0, 0, { tone: 'bad' });
    this.fx('float', this.x, this.y - 30, { text: why, tone: 'bad', size: 26 });
    this.fx('shake', 0, 0, { n: 12 });
    this.sfx('hit');
    if (this.hearts <= 0) { this.end('Mèo bị tóm', [`Trộm được ${this.room - 1} nhà`, 'Mẹo: đi sát mép thùng ở phía xa đèn, chỗ đó luôn là vùng tối'], this.room > 7); return; }
    this.x = HOME.x; this.y = HOME.y;
    this.alarm = 0;
    this.cover = 1;
    this.clean = false;
    this.left = Math.max(this.left, 20);
  }

  private leave(): void {
    const bonus = Math.round(this.left) * 3 + (this.clean ? 150 : 40);
    this.streak = this.clean ? this.streak + 1 : 0;
    this.addScore(bonus);
    this.fx('float', DOOR.x - 90, DOOR.y - 40, { text: this.clean ? `Không ai thấy! +${bonus}` : `Thoát! +${bonus}`, tone: this.clean ? 'gold' : 'good', size: 28 });
    this.sfx(this.clean ? 'perfect' : 'win');
    if (this.room % 3) { this.next(); return; }
    this.ask(`Xong ${this.room} nhà`, 'Nhà sau nhiều đèn hơn. Lấy một món', [
      { icon: '🐾', title: 'Đệm thịt êm', desc: 'Chạy nhanh hơn 12%' },
      { icon: '🌚', title: 'Lông màu tối', desc: 'Bị soi chậm lộ hơn 20%' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa năm mạng', disabled: this.hearts >= 5 },
    ], (i) => { if (i === 0) this.speed *= 1.12; else if (i === 1) this.calm *= 0.8; else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); } this.next(); });
  }

  debug(): Record<string, unknown> {
    return { room: this.room, hearts: this.hearts, alarm: +this.alarm.toFixed(2), lamps: this.lamps.length, left: Math.round(this.left) };
  }
}
