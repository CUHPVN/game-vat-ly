import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

export const COLS = 8;
export const ROWS = 6;
export const CELL = 68;
export const OX = 24;
export const OY = 66;
export type Pole = 'N' | 'S';
export const DIRS: readonly [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];

export interface Bot { id: number; x: number; y: number; pole: Pole; hp: number; big: boolean; dir: number; px: number; py: number }
export interface Car { x: number; y: number; pole: Pole; moved: boolean; shot: boolean; stun: boolean; px: number; py: number }
export interface House { x: number; y: number; on: boolean }
export interface Board { bots: Bot[]; cars: Car[]; houses: House[]; holes: { x: number; y: number }[]; rocks: { x: number; y: number }[] }
export interface Note { x: number; y: number; text: string; tone: 'good' | 'bad' | 'gold' | 'info' }
export interface Move { car: number; x: number; y: number; bot: number }

const inside = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const copy = (b: Board): Board => structuredClone(b);

/** Ai đang đứng ở ô này. */
export function at(b: Board, x: number, y: number): Bot | Car | House | { x: number; y: number } | undefined {
  return b.bots.find((q) => q.hp > 0 && q.x === x && q.y === y) ?? b.cars.find((q) => q.x === x && q.y === y) ?? b.houses.find((q) => q.x === x && q.y === y) ?? b.rocks.find((q) => q.x === x && q.y === y);
}
const hole = (b: Board, x: number, y: number): boolean => b.holes.some((q) => q.x === x && q.y === y);

/** Những ô xe tới được trong tầm đi, không đi xuyên vật cản. */
export function reach(b: Board, car: Car, range: number): { x: number; y: number }[] {
  const seen = new Map([[`${car.x},${car.y}`, 0]]);
  const list = [{ x: car.x, y: car.y }];
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    const d = seen.get(`${p.x},${p.y}`) ?? 0;
    if (d >= range) continue;
    for (const [dx, dy] of DIRS) {
      const x = p.x + dx;
      const y = p.y + dy;
      if (!inside(x, y) || seen.has(`${x},${y}`) || hole(b, x, y) || at(b, x, y)) continue;
      seen.set(`${x},${y}`, d + 1);
      list.push({ x, y });
    }
  }
  return list;
}

/** Robot đầu tiên nằm thẳng hàng với xe, không bị che. */
export function targets(b: Board, car: { x: number; y: number }, range: number): Bot[] {
  const out: Bot[] = [];
  for (const [dx, dy] of DIRS) for (let k = 1; k <= range; k++) {
    const x = car.x + dx * k;
    const y = car.y + dy * k;
    if (!inside(x, y)) break;
    const q = at(b, x, y);
    if (!q) continue;
    if ('hp' in q) out.push(q);
    break;
  }
  return out;
}

/** Hướng robot bị xô: cùng cực thì đẩy ra xa xe, khác cực thì hút về phía xe. */
export function push(car: { x: number; y: number; pole: Pole }, bot: Bot): [number, number] {
  const s = car.pole === bot.pole ? 1 : -1;
  return [Math.sign(bot.x - car.x) * s, Math.sign(bot.y - car.y) * s];
}

function hurtBot(q: Bot, n: number, notes: Note[], self = false): void {
  q.hp -= n;
  notes.push({ x: q.x, y: q.y, text: q.hp <= 0 ? (self ? 'Tự hạ nhau!' : 'Hạ!') : `−${n}`, tone: q.hp <= 0 ? 'gold' : 'good' });
}

/** Bắn từ trường: xô robot `force` ô. Va vào gì thì cả hai cùng sứt mẻ, rơi hố là mất. */
export function zap(b: Board, car: Car, bot: Bot, force: number, notes: Note[]): void {
  const [dx, dy] = push(car, bot);
  for (let i = 0; i < force; i++) {
    const x = bot.x + dx;
    const y = bot.y + dy;
    if (!inside(x, y)) { hurtBot(bot, 1, notes); return; }
    const q = at(b, x, y);
    if (q === car && i > 0) return;
    if (q) {
      hurtBot(bot, 1, notes);
      if ('hp' in q) hurtBot(q, 1, notes);
      else if ('on' in q) { if (q.on) { q.on = false; notes.push({ x, y, text: 'Tắt đèn!', tone: 'bad' }); } } else if ('stun' in q && q !== car) { q.stun = true; notes.push({ x, y, text: 'Choáng', tone: 'bad' }); }
      return;
    }
    bot.x = x;
    bot.y = y;
    if (hole(b, x, y)) { bot.hp = 0; notes.push({ x, y, text: 'Rơi hố!', tone: 'gold' }); return; }
  }
}

/** Từng robot đánh vào ô ngay trước mặt nó, trúng ai người ấy chịu. */
export function strike(b: Board, bot: Bot, notes: Note[]): void {
  if (bot.hp <= 0 || bot.dir < 0) return;
  const [dx, dy] = DIRS[bot.dir];
  const q = at(b, bot.x + dx, bot.y + dy);
  if (!q) return;
  if ('hp' in q) hurtBot(q, bot.big ? 2 : 1, notes, true);
  else if ('on' in q) { if (q.on) { q.on = false; notes.push({ x: q.x, y: q.y, text: 'Tắt đèn!', tone: 'bad' }); } } else if ('stun' in q) { q.stun = true; notes.push({ x: q.x, y: q.y, text: 'Xe choáng!', tone: 'bad' }); }
}

/** Chấm một thế cờ sau khi robot đánh: càng cao càng có lợi cho người chơi. */
export function rate(b0: Board): number {
  const b = copy(b0);
  for (const q of b.bots) strike(b, q, []);
  let v = 0;
  for (const h of b.houses) v += h.on ? 100 : 0;
  for (const q of b.bots) if (q.hp > 0) v -= 26 + q.hp * 9;
  for (const q of b.cars) v -= q.stun ? 28 : 0;
  // Đứng giữa bàn thì lượt sau dễ xoay xở
  for (const q of b.cars) v -= (Math.abs(q.x - 3.5) + Math.abs(q.y - 2.5)) * 0.4;
  return v;
}

/** Cờ Nam Châm: hai xe nam châm, robot báo trước nước đánh, xô cho chúng đánh trật hoặc đánh nhau. */
export class CoNamChamSim extends Sim {
  board: Board = { bots: [], cars: [], houses: [], holes: [], rocks: [] };
  round = 1;
  turn = 1;
  turns = 4;
  lives = 5;
  range = 4;
  force = 1;
  walk = 3;
  sel = 0;
  cx = 3;
  cy = 2;
  kb = false;
  kills = 0;
  hints = 3;
  tip: Move | null = null;
  /** Hàng đợi diễn hoạt lượt của robot. */
  acting = 0;
  who = -1;
  stage: 'ban' | 'danh' | 'di' = 'ban';
  shot: { x0: number; y0: number; x1: number; y1: number; push: boolean; t: number } | null = null;
  private ids = 0;
  private undo: { car: number; x: number; y: number } | null = null;

  protected init(): void {
    this.round = 1;
    this.lives = 5;
    this.range = 4;
    this.force = 1;
    this.walk = 3;
    this.kills = 0;
    this.hints = 3;
    this.kb = false;
    this.ids = 0;
    this.load();
  }

  private free(x0: number, x1: number): { x: number; y: number } {
    for (let i = 0; i < 200; i++) {
      const x = this.rng.int(x0, x1);
      const y = this.rng.int(0, ROWS);
      if (!at(this.board, x, y) && !hole(this.board, x, y)) return { x, y };
    }
    return { x: 7, y: 5 };
  }

  private load(): void {
    this.board = { bots: [], cars: [], houses: [], holes: [], rocks: [] };
    const b = this.board;
    this.turn = 1;
    this.turns = this.round < 3 ? 3 : 4;
    this.stage = 'ban';
    this.acting = 0;
    this.shot = null;
    this.tip = null;
    this.undo = null;
    const n = Math.min(5, 3 + Math.floor(this.round / 3));
    for (let i = 0; i < n; i++) b.houses.push({ ...this.free(0, 3), on: true });
    for (let i = 0; i < 2 + (this.round % 3); i++) b.holes.push(this.free(2, 7));
    for (let i = 0; i < 1 + (this.round % 2); i++) b.rocks.push(this.free(2, 7));
    for (const pole of ['N', 'S'] as const) { const p = this.free(2, 5); b.cars.push({ ...p, pole, moved: false, shot: false, stun: false, px: p.x, py: p.y }); }
    this.enter(2 + Math.min(2, Math.floor((this.round - 1) / 3)));
    this.aimAll();
    this.sel = 0;
    this.show();
  }

  private show(): void {
    this.hud('lives', '♥'.repeat(Math.max(0, this.lives)));
    this.hud('round', this.round);
    this.hud('turn', `${Math.min(this.turn, this.turns)}/${this.turns}`);
  }

  private enter(n: number): void {
    for (let i = 0; i < n; i++) {
      const p = this.free(5, COLS);
      const big = this.round > 3 && this.rng.next() < Math.min(0.45, this.round * 0.05);
      this.board.bots.push({ id: ++this.ids, ...p, pole: this.rng.next() < 0.5 ? 'N' : 'S', hp: big ? 3 : 2 - (this.round < 2 ? 1 : 0), big, dir: -1, px: p.x + 1, py: p.y });
    }
  }

  /** Robot đi về nhà còn sáng gần nhất rồi giơ tay báo hướng sẽ đánh. */
  private aimAll(): void {
    const b = this.board;
    for (const q of b.bots) {
      if (q.hp <= 0) continue;
      const goals = b.houses.filter((h) => h.on);
      const spots = reach(b, { x: q.x, y: q.y } as Car, q.big ? 2 : 3);
      let best = { v: -1e9, x: q.x, y: q.y, dir: 2 };
      for (const p of spots) for (let d = 0; d < 4; d++) {
        const x = p.x + DIRS[d][0];
        const y = p.y + DIRS[d][1];
        const hit = b.houses.find((h) => h.on && h.x === x && h.y === y);
        const car = b.cars.find((h) => h.x === x && h.y === y);
        const near = Math.min(...goals.map((h) => Math.abs(h.x - p.x) + Math.abs(h.y - p.y)), 20);
        const taken = hit && b.bots.some((o) => o !== q && o.hp > 0 && o.dir >= 0 && o.x + DIRS[o.dir][0] === x && o.y + DIRS[o.dir][1] === y);
        const v = (hit ? (taken ? 14 : 30) : car ? 12 : inside(x, y) ? 0 : -5) - near + this.rng.next() * 2;
        if (v > best.v) best = { v, x: p.x, y: p.y, dir: d };
      }
      q.x = best.x;
      q.y = best.y;
      q.dir = best.dir;
    }
  }

  private say(notes: Note[]): void {
    for (const e of notes) {
      const x = OX + (e.x + 0.5) * CELL;
      const y = OY + (e.y + 0.4) * CELL;
      this.fx('float', x, y, { text: e.text, tone: e.tone, size: e.tone === 'gold' ? 25 : 22 });
      if (e.tone === 'gold') { this.kills += 1; this.addScore(e.text === 'Tự hạ nhau!' ? 60 : e.text === 'Rơi hố!' ? 50 : 40); this.fx('burst', x, y, { tone: 'gold', n: 16 }); this.sfx('boom', 1.2); }
      if (e.text === 'Tắt đèn!') { this.lives -= 1; this.fx('shake', 0, 0, { n: 8 }); this.sfx('hit'); this.show(); }
    }
    this.board.bots = this.board.bots.filter((q) => q.hp > 0);
  }

  /** Đi xe đang chọn tới một ô. */
  go(x: number, y: number): boolean {
    const car = this.board.cars[this.sel];
    if (!car || car.moved || car.shot || car.stun || (x === car.x && y === car.y)) return false;
    if (!reach(this.board, car, this.walk).some((p) => p.x === x && p.y === y)) return false;
    this.undo = { car: this.sel, x: car.x, y: car.y };
    car.x = x;
    car.y = y;
    car.moved = true;
    this.tip = null;
    this.sfx('whoosh', 1.2);
    return true;
  }

  shoot(bot: Bot): boolean {
    const car = this.board.cars[this.sel];
    if (!car || car.shot || car.stun || !targets(this.board, car, this.range).includes(bot)) return false;
    const notes: Note[] = [];
    this.shot = { x0: car.x, y0: car.y, x1: bot.x, y1: bot.y, push: car.pole === bot.pole, t: 0.35 };
    zap(this.board, car, bot, this.force, notes);
    car.shot = car.moved = true;
    this.undo = null;
    this.tip = null;
    this.sfx('zap', car.pole === 'N' ? 1 : 1.25);
    this.say(notes);
    const next = this.board.cars.findIndex((q) => !q.shot && !q.stun);
    if (next >= 0) this.sel = next;
    if (this.lives <= 0) this.lost();
    return true;
  }

  /** Nước tốt nhất tìm được cho một xe còn lượt, thử hết mọi ô và mọi mục tiêu. */
  think(): Move | null {
    let best: Move | null = null;
    let top = rate(this.board) + 0.5;
    this.board.cars.forEach((car, i) => {
      if (car.shot || car.stun) return;
      const cells = car.moved ? [{ x: car.x, y: car.y }] : reach(this.board, car, this.walk);
      for (const p of cells) {
        const ghost = { ...car, ...p };
        const list = targets({ ...this.board, cars: this.board.cars.map((q, j) => (j === i ? ghost : q)) }, ghost, this.range);
        for (const t of [null, ...list]) {
          const b = copy(this.board);
          const c = b.cars[i];
          c.x = p.x;
          c.y = p.y;
          if (t) zap(b, c, b.bots.find((q) => q.id === t.id) as Bot, this.force, []);
          const lost = b.houses.filter((h) => !h.on).length;
          const v = rate(b) - lost * 5;
          if (v > top) { top = v; best = { car: i, x: p.x, y: p.y, bot: t ? t.id : -1 }; }
        }
      }
    });
    return best;
  }

  private click(x: number, y: number): void {
    const b = this.board;
    const i = b.cars.findIndex((q) => q.x === x && q.y === y);
    if (i >= 0) {
      // Bấm lại xe vừa đi để lùi về chỗ cũ
      if (i === this.sel && this.undo?.car === i && !b.cars[i].shot) { b.cars[i].x = this.undo.x; b.cars[i].y = this.undo.y; b.cars[i].moved = false; this.undo = null; this.sfx('tick', 0.8); return; }
      this.sel = i;
      this.sfx('click');
      return;
    }
    const bot = b.bots.find((q) => q.x === x && q.y === y);
    if (bot) {
      if (this.shoot(bot)) return;
      // Xe kia bắn được thì tự chuyển sang xe kia
      const j = b.cars.findIndex((c, k) => k !== this.sel && !c.shot && !c.stun && targets(b, c, this.range).includes(bot));
      if (j >= 0) { this.sel = j; this.shoot(bot); return; }
      this.fx('float', OX + (x + 0.5) * CELL, OY + y * CELL, { text: 'Chưa thẳng hàng', tone: 'info', size: 20 });
      this.sfx('error');
      return;
    }
    if (!this.go(x, y)) this.sfx('tick', 0.6);
  }

  private hint(): void {
    if (this.hints <= 0 || this.tip) return;
    this.tip = this.think();
    if (!this.tip) { this.fx('float', 770, 300, { text: 'Kết thúc lượt là ổn', tone: 'info', size: 20 }); return; }
    this.hints -= 1;
    this.sel = this.tip.car;
    this.sfx('good');
  }

  pass(): void {
    if (this.stage !== 'ban') return;
    this.stage = 'danh';
    this.who = 0;
    this.acting = 0.35;
    this.undo = null;
    this.tip = null;
    this.sfx('click', 0.7);
  }

  protected step(dt: number, input: Input): void {
    const b = this.board;
    if (this.shot) { this.shot.t -= dt; if (this.shot.t <= 0) this.shot = null; }
    for (const q of [...b.bots, ...b.cars]) { q.px += (q.x - q.px) * Math.min(1, dt * 14); q.py += (q.y - q.py) * Math.min(1, dt * 14); }
    if (this.stage !== 'ban') { this.enemy(dt); return; }
    this.kb = !input.usingPointer;
    for (const k of input.keys) {
      if (k === 'ArrowLeft') this.cx = Math.max(0, this.cx - 1);
      if (k === 'ArrowRight') this.cx = Math.min(COLS - 1, this.cx + 1);
      if (k === 'ArrowUp') this.cy = Math.max(0, this.cy - 1);
      if (k === 'ArrowDown') this.cy = Math.min(ROWS - 1, this.cy + 1);
      if (k === 'KeyH') this.hint();
    }
    if (input.usingPointer) {
      const x = Math.floor((input.x - OX) / CELL);
      const y = Math.floor((input.y - OY) / CELL);
      if (inside(x, y)) { this.cx = x; this.cy = y; }
      if (input.ptrPressed) {
        if (inside(x, y)) this.click(x, y);
        else if (input.x > 600 && input.y > 400 && input.y < 466) this.pass();
        else if (input.x > 600 && input.y > 336 && input.y < 390) this.hint();
      }
    } else if (input.btnPressed) this.click(this.cx, this.cy);
    if (input.altPressed) this.pass();
    if (this.phase === 'playing' && this.stage === 'ban' && b.cars.every((c) => c.shot || c.stun)) this.pass();
  }

  private enemy(dt: number): void {
    this.acting -= dt;
    if (this.acting > 0) return;
    const b = this.board;
    if (this.stage === 'danh') {
      const q = b.bots[this.who];
      if (q) {
        const n = b.bots.length;
        const notes: Note[] = [];
        strike(b, q, notes);
        this.shot = { x0: q.x, y0: q.y, x1: q.x + DIRS[q.dir][0], y1: q.y + DIRS[q.dir][1], push: false, t: 0.2 };
        if (notes.length) this.sfx('clank'); else this.sfx('whoosh', 0.8);
        this.say(notes);
        if (this.lives <= 0) { this.lost(); return; }
        // Robot đứng trước bị hạ thì chỉ số lùi lại
        const idx = b.bots.indexOf(q);
        this.who = b.bots.length < n ? (idx < 0 ? this.who : idx + 1) : this.who + 1;
        this.acting = 0.3;
        return;
      }
      if (this.turn >= this.turns || !b.bots.length) { this.cleared(); return; }
      this.stage = 'di';
      this.acting = 0.25;
      return;
    }
    this.turn += 1;
    for (const c of b.cars) { c.moved = c.shot = c.stun; c.stun = false; }
    if (this.turn < this.turns) this.enter(this.round > 5 && this.turn === 2 ? 2 : 1);
    this.aimAll();
    this.stage = 'ban';
    const first = b.cars.findIndex((c) => !c.shot);
    this.sel = Math.max(0, first);
    this.show();
    if (first < 0) this.pass();
  }

  private cleared(): void {
    const on = this.board.houses.filter((h) => h.on).length;
    const pts = on * 20 + this.round * 20 + (this.board.bots.length ? 0 : 40);
    this.addScore(pts);
    this.sfx('win');
    this.round += 1;
    this.ask(`Giữ được khu ${this.round - 1}!`, `${on} nhà còn sáng đèn, thưởng ${pts} điểm`, [
      { icon: '🧲', title: 'Từ trường mạnh', desc: this.force < 2 ? 'Xô robot đi 2 ô' : 'Bắn xa thêm 1 ô', },
      { icon: '🛞', title: 'Bánh xe lớn', desc: 'Xe đi thêm 1 ô mỗi lượt', disabled: this.walk >= 5 },
      { icon: '♥', title: 'Sửa đường dây', desc: 'Thêm một mạng và một gợi ý', disabled: this.lives >= 6 },
    ], (i) => {
      if (i === 0) { if (this.force < 2) this.force = 2; else this.range += 1; } else if (i === 1) this.walk += 1;
      else { this.lives += 1; this.hints += 1; }
      this.load();
    });
  }

  private lost(): void {
    this.end('Cả khu tối om', [`Giữ được ${this.round - 1} khu, hạ ${this.kills} robot`, 'Mẹo: không cần hạ hết. Xô robot lệch một ô là cú đánh của nó trúng chỗ khác'], this.round > 5);
  }

  debug(): Record<string, unknown> {
    return { round: this.round, turn: this.turn, lives: this.lives, bots: this.board.bots.length, kills: this.kills, stage: this.stage };
  }
}
