import { Sim } from '../../core/sim';
import type { SafeStorage } from '../../core/storage';
import { clamp, type Input, vn } from '../../core/types';
import type { BigSim } from '../mount';
import { LEVELS, META, type Measure } from './levels';
import { axes, type Circuit, DOT, GAIN, gate, kept, type Room, shown, SPARK, spot, touches, TURN, U_MIN } from './physics';
import { ROOMS } from './rooms';

export const ROOM_NAMES = ['Làm quen', 'Then chốt', 'Làm chủ', 'Đo'];
/** Sai trong khoảng này thì chốt được, và trong khoảng này thì được sao. */
export const OK_ERR = 0.05;
export const STAR_ERR = 0.02;
export const FREE_HITS = 5;

const ohm = (v: number): string => (v >= 1000 ? `${vn(v / 1000, 2)} kΩ` : `${vn(v, 0)} Ω`);
const hz = (v: number): string => (v >= 1000 ? `${vn(v / 1000, 2)} kHz` : `${vn(v, 0)} Hz`);
const farad = (v: number): string => `${vn(v * 1e6, 3)} µF`;
const henry = (v: number): string => `${vn(v * 1e3, 1)} mH`;
/** Trị số của núm khi hình đúng chuẩn: R₀ = Rx, R₀ = ZC, R₀ = ZL, hoặc f = f₀. */
export const target = (m: Measure): number => (m.part === 'C' ? 1 / (2 * Math.PI * (m.fix as number) * m.real) : m.part === 'L' ? 2 * Math.PI * (m.fix as number) * m.real : m.real);
/** Từ số đọc trên núm tính ra linh kiện, đúng công thức của Bài 4. */
export function reckon(m: Measure, dial: number): { value: string; line: string } {
  const w = 2 * Math.PI * (m.fix ?? 1);
  if (m.part === 'R') return { value: ohm(dial), line: `Vạch nghiêng 45° khi Rx = R₀ = ${ohm(dial)}.` };
  if (m.part === 'C') return { value: farad(1 / (w * dial)), line: `Hình tròn khi 1/(2πfC) = R₀. R₀ = ${ohm(dial)}, f = ${hz(m.fix as number)} nên C = ${farad(1 / (w * dial))}.` };
  if (m.part === 'L') return { value: henry(dial / w), line: `Hình tròn khi 2πfL = R₀. R₀ = ${ohm(dial)}, f = ${hz(m.fix as number)} nên L = ${henry(dial / w)}.` };
  return { value: hz(dial), line: `${m.part === 'nt' ? 'Nối tiếp: vạch nằm ngang' : 'Song song: vạch dựng đứng'} khi f = f₀ = ${hz(dial)}.` };
}
export const ASK: Record<Measure['part'], string> = {
  R: 'Vặn R₀ cho vạch nghiêng đúng 45°', C: 'Vặn R₀ cho hình thành đường tròn', L: 'Vặn R₀ cho hình thành đường tròn',
  nt: 'Vặn tần số cho hình bẹp thành vạch ngang', ss: 'Vặn tần số cho hình dựng thành vạch đứng',
};
const SHORT: Record<Measure['part'], string> = { R: 'Đo điện trở Rx', C: 'Đo điện dung Cx', L: 'Đo độ tự cảm Lx', nt: 'Tìm tần số cộng hưởng, mạch nối tiếp', ss: 'Tìm tần số cộng hưởng, mạch song song' };

export class VetSangSim extends Sim implements BigSim {
  level = 0;
  stars = 0;
  /** 0, 1, 2 là ba phòng; 3 là phép đo; 4 là đoạn kết của level cuối. */
  part = 0;
  room!: Room;
  knob = 0;
  amp = U_MIN;
  inv = false;
  /** Đồng hồ của phòng, tính bằng nhịp 1/60 giây. Bộ giải cũng tính đúng như vậy. */
  clock = 0;
  x = 0;
  y = 0;
  got = 0;
  hits = 0;
  tries = 0;
  /** Chờ trước khi chạy, để kịp nhìn phòng. */
  wait = 0;
  dead = 0;
  clear = 0;
  flip = 0;
  m!: Measure;
  /** Vị trí núm đo, 0 là đúng chuẩn. */
  off = 0;
  err = 1;
  fixed = 0;
  wrong = 0;
  say = '';
  sayT = 0;
  song = 0;
  /** Lần cuối đốm ở hẳn bên nào của từng van. */
  private sides: number[] = [];
  private told = false;
  private speed = 0;
  private slow = 0;
  private from: { x: number; y: number } | null = null;
  private note = -1;

  constructor(storage: SafeStorage, seed = 1) { super({ ...META, stage: 0, how: [], lesson: '', lessonRef: '', scoreLabel: '' }, storage, seed); }

  protected init(): void {
    this.hits = 0;
    this.stars = 0;
    this.err = 1;
    this.fixed = 0;
    this.song = 0;
    this.m = LEVELS[this.level].m;
    this.hud('level', `${this.level + 1}. ${LEVELS[this.level].name}`);
    this.hud('hit', 0);
    this.open(0);
  }
  /** Vào một phòng (0–2) hoặc phép đo (3). */
  open(part: number): void {
    this.part = part;
    this.tries = 0;
    this.slow = 0;
    this.hud('room', ROOM_NAMES[Math.min(3, part)]);
    if (part < 3) { this.room = ROOMS[this.level][part]; this.got = 0; this.reset(); this.wait = part ? 1 : 1.4; this.hud('alt', this.room.inv ? 'Đảo kênh' : ''); return; }
    this.off = this.level % 2 ? -0.62 : 0.55;
    this.speed = 0;
    this.wrong = 0;
    this.clock = 0;
    this.clear = 0;
    this.inv = false;
    this.hud('left', '–');
    this.hud('alt', 'Chốt số');
    this.tell(this.m.help >= 2 ? ASK[this.m.part] : this.m.help === 1 ? SHORT[this.m.part] : 'Phép đo cuối cùng', 5);
  }
  private tell(s: string, secs = 3): void { this.say = s; this.sayT = secs; }
  private reset(): void {
    const r = this.room;
    this.knob = r.t0 ?? 0;
    this.amp = r.u0 ?? U_MIN;
    this.inv = false;
    this.clock = 0;
    this.got = kept(r, this.got);
    this.dead = 0;
    this.clear = 0;
    this.wait = 0.55;
    this.from = null;
    [this.x, this.y] = spot(r.circuit, this.knob, this.amp, false, 0);
    this.sides = (r.valves ?? []).map((v) => gate(v, 0, this.x, this.y, this.x, this.y).side);
    this.left();
  }
  private left(): void { this.hud('left', `${this.room.stars.filter((_, i) => (this.got >> i) & 1).length}/${this.room.stars.length}`); }
  command(id: string): void {
    if (this.phase !== 'playing' || id !== 'again') return;
    if (this.part < 3 && !this.clear) { this.reset(); this.sfx('whoosh', 0.8); }
  }

  /** Mạch của phép đo: chung cách vẽ với ba phòng chơi. */
  get scope(): Circuit { return this.part < 3 ? this.room.circuit : { part: this.m.part, q: this.m.part === 'nt' || this.m.part === 'ss' ? 3 : 1 }; }
  get dial(): number { return target(this.m) * 2 ** (1.5 * this.off); }
  /** Hai biên độ đang có, để vẽ đường đi sắp tới. */
  shape(): [number, number] {
    if (this.part < 3) return axes(this.room.circuit, this.knob, this.amp);
    // Khi đo C và L, núm là R₀: R₀ tăng thì hình bẹt ngang ra
    if (this.m.part === 'C') return [3.4 * Math.cos(Math.atan(2 ** (-1.5 * this.off))), -3.4 * Math.sin(Math.atan(2 ** (-1.5 * this.off)))];
    if (this.m.part === 'L') return [3.4 * Math.cos(Math.atan(2 ** (-1.5 * this.off))), 3.4 * Math.sin(Math.atan(2 ** (-1.5 * this.off)))];
    return axes(this.scope, this.off, this.m.part === 'R' ? 1 : 0.9);
  }
  get straight(): boolean { return this.scope.part === 'R'; }

  protected step(dt: number, i: Input): void {
    this.sayT = Math.max(0, this.sayT - dt);
    this.flip = Math.max(0, this.flip - dt * 4);
    let mx = i.moveX;
    let my = i.moveY;
    if (i.ptrPressed) this.from = { x: i.x, y: i.y };
    if (!i.ptrDown) this.from = null;
    if (this.from) {
      // Cần gạt ảo: kéo quá một đoạn ngắn thì tính là vặn
      const dx = i.x - this.from.x; const dy = i.y - this.from.y;
      if (Math.abs(dx) > 16) mx = Math.sign(dx);
      if (Math.abs(dy) > 16) my = Math.sign(dy);
      this.from.x = clamp(this.from.x, i.x - 52, i.x + 52);
      this.from.y = clamp(this.from.y, i.y - 52, i.y + 52);
    }
    const press = i.keys.includes('Space') || i.altPressed;
    if (this.part === 4) { this.sing(dt); return; }
    if (this.part === 3) { this.measure(dt, mx, press); return; }
    if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) this.reset(); return; }
    if (this.clear > 0) { this.clear -= dt; if (this.clear <= 0) this.open(this.part + 1); return; }
    if (this.wait > 0) { this.wait -= dt; return; }
    // Chạm nhiễu nhiều lần thì đốm chạy chậm lại, khỏi phải chỉnh gì
    this.slow += this.tries >= 9 ? 0.65 : this.tries >= 5 ? 0.8 : 1;
    if (this.slow < 1) return;
    this.slow -= 1;
    this.tick60(mx, my, press && !!this.room.inv);
  }

  private tick60(mx: number, my: number, press: boolean): void {
    const r = this.room;
    if (press) { this.inv = !this.inv; this.flip = 1; this.sfx('jump', 1.1); }
    const [px, py] = spot(r.circuit, this.knob, this.amp, this.inv, this.clock / 60);
    this.knob = clamp(this.knob + (mx * TURN) / 60, -1, 1);
    this.amp = clamp(this.amp - (my * GAIN) / 60, U_MIN, 1);
    this.clock += 1;
    const time = this.clock / 60;
    [this.x, this.y] = spot(r.circuit, this.knob, this.amp, this.inv, time);
    let blocked = false;
    (r.valves ?? []).forEach((v, k) => { const g = gate(v, this.sides[k], px, py, this.x, this.y); this.sides[k] = g.side; blocked ||= g.hit; });
    if (blocked || r.noise.some((h) => touches(h, this.x, this.y, time, DOT))) { this.crash(); return; }
    r.stars.forEach((s, k) => {
      if ((this.got >> k) & 1 || !shown(r, k, this.got) || Math.hypot(this.x - s.x, this.y - s.y) >= SPARK) return;
      this.got |= 1 << k;
      this.left();
      const n = r.stars.filter((_, j) => (this.got >> j) & 1).length;
      this.sfx('pickup', 0.8 + n * 0.08);
      this.fx('spark', s.x, s.y);
    });
    if (this.got === (1 << r.stars.length) - 1) { this.clear = 1; this.sfx('good', 1 + this.part * 0.12); this.fx('clear', this.x, this.y); }
  }
  private crash(): void {
    this.hits += 1;
    this.tries += 1;
    this.dead = 0.5;
    this.hud('hit', this.hits);
    this.sfx('zap', 0.8);
    this.fx('crash', this.x, this.y);
    if (this.tries === 5) this.tell('Đốm chạy chậm lại một chút nhé.');
    else if (kept(this.room, this.got) && !this.told) { this.told = true; this.tell('Lượt tia đầu vẫn còn, làm lại từ lượt sau.'); }
  }

  private measure(dt: number, mx: number, press: boolean): void {
    this.clock += 1;
    if (this.fixed > 0) { this.fixed += dt; if (this.fixed > 2.6) this.finish(); return; }
    // Chạm nhẹ thì nhích từng chút, giữ lâu thì vặn nhanh dần
    this.speed = mx ? Math.min(0.8, Math.max(0.06, this.speed * 1.045)) : 0;
    const was = Math.round(this.off * 25);
    this.off = clamp(this.off + mx * this.speed * dt, -1, 1);
    if (Math.round(this.off * 25) !== was) this.sfx('tick', 0.9);
    if (!press) return;
    this.err = Math.abs(2 ** (1.5 * this.off) - 1);
    if (this.err > OK_ERR) {
      this.wrong += 1;
      this.sfx('error');
      this.tell(this.wrong > 1 || this.m.help > 1 ? `Chưa khớp. ${ASK[this.m.part]}.` : 'Chưa khớp, vặn thêm chút nữa.');
      return;
    }
    this.fixed = 0.001;
    this.hud('alt', '');
    this.sfx('perfect');
    this.fx('clear', 0, 0);
  }

  private finish(): void {
    if (this.level === LEVELS.length - 1 && this.part === 3) { this.part = 4; this.song = 0; this.note = -1; return; }
    this.stars = 1 + (this.hits <= FREE_HITS ? 1 : 0) + (this.err <= STAR_ERR ? 1 : 0);
    const r = reckon(this.m, this.dial);
    const lines = [`${r.line} Đây là ${this.m.what}.`, `Sai số ${vn(this.err * 100, 1)}%, chạm nhiễu ${this.hits} lần.`];
    if (this.hits > FREE_HITS) lines.push(`Chạm nhiễu không quá ${FREE_HITS} lần thì thêm một sao.`);
    if (this.err > STAR_ERR) lines.push('Đo sai không quá 2% thì thêm một sao.');
    this.end(this.level === LEVELS.length - 1 ? 'Cái đài hát rồi!' : 'Đọc được rồi!', lines, true);
  }
  /** Đoạn kết: lần đầu màn hình quét ngang, vẽ ra tiếng hát. */
  private sing(dt: number): void {
    this.song += dt;
    const n = Math.floor(this.song / 0.42);
    if (n !== this.note && n < TUNE.length) { this.note = n; this.tone(TUNE[n], TUNE[n] ? 0.16 : 0); }
    if (this.song > TUNE.length * 0.42 + 0.8) { this.tone(0, 0); this.finish(); }
  }
  get singing(): number { const n = Math.floor(this.song / 0.42); return this.part === 4 && n < TUNE.length ? TUNE[n] : 0; }

  debug(): Record<string, unknown> { return { level: this.level + 1, part: this.part, got: this.got, hits: this.hits, knob: this.knob, amp: this.amp, inv: this.inv, off: this.off, clock: this.clock, x: this.x, y: this.y }; }
}
/** Câu hát ngũ cung ngắn, tự đặt. */
const TUNE = [294, 330, 392, 392, 440, 392, 330, 0, 294, 330, 294, 247, 220, 220, 0, 247, 294, 330, 392, 440, 494, 440, 392, 330, 392, 392, 392, 0];
