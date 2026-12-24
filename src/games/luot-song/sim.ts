import { Sim } from '../../core/sim';
import { clamp, type Input, lerp, vn } from '../../core/types';

export const HEAD = 230;
export const CY = 285;
export const FMIN = 240;
export const FMAX = 520;
export const AMAX = 185;
/** Bước sóng trên màn hình = K / f, nên âm cao thì sóng dày lại. */
const K = 84000;
const STEP = 5;
const GAP = 130;
const BEAT = 262;
/** Bảng 10.2, SGK Vật lí 11: tần số các nốt cơ bản. */
export const NOTES: Record<string, { f: number; name: string }> = {
  C: { f: 262, name: 'Đô' }, D: { f: 294, name: 'Rê' }, E: { f: 330, name: 'Mi' }, F: { f: 349, name: 'Pha' },
  G: { f: 392, name: 'Son' }, A: { f: 440, name: 'La' }, B: { f: 494, name: 'Si' },
};
const SONGS: { name: string; v: number; notes: string }[] = [
  { name: 'Kìa con bướm vàng', v: 225, notes: 'C D E C C D E C E F G2 E F G2 G A G F E C G A G F E C C G C2' },
  { name: 'Lấp lánh ngôi sao', v: 255, notes: 'C C G G A A G2 F F E E D D C2 G G F F E E D2 C C G G A A G2 F E D C2' },
  { name: 'Khúc hoan ca', v: 285, notes: 'E E F G G F E D C C D E E D D2 E E F G G F E D C C D E D C C2' },
];
export interface Seg { x0: number; x1: number; f: number; a: number; note: string }
export interface Dot { x: number; y: number; state: 0 | 1 | 2 }

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** Lái tần số và biên độ của tín hiệu sao cho sóng của bạn trùng với giai điệu. */
export class LuotSongSim extends Sim {
  song = 0;
  segs: Seg[] = [];
  dots: Dot[] = [];
  x = 0;
  v = 225;
  f = 300;
  a = 60;
  ph = 0;
  hp = 100;
  combo = 0;
  maxCombo = 0;
  hits = 0;
  total = 0;
  locked = false;
  trail: number[] = [];
  length = 0;
  stars: number[] = [];
  private fTab: number[] = [];
  private aTab: number[] = [];
  private pTab: number[] = [];
  private di = 0;
  private songHits = 0;
  private noteHits = 0;
  private noteAll = 0;
  private noteEnd = 0;
  perfects = 0;
  private intro = 0;

  get songName(): string { return SONGS[this.song].name; }

  protected init(): void {
    this.song = 0;
    this.hp = 100;
    this.combo = this.maxCombo = this.hits = this.total = this.perfects = 0;
    this.stars = [];
    this.f = 300;
    this.a = 60;
    this.ph = 0;
    this.loadSong();
  }

  private loadSong(): void {
    const s = SONGS[this.song];
    this.v = s.v;
    this.x = 0;
    this.di = 0;
    this.songHits = 0;
    this.noteHits = this.noteAll = this.noteEnd = 0;
    this.trail = [];
    this.segs = [];
    this.intro = 2.6;
    let x = HEAD + 620;
    let amp = 90;
    let prev = '';
    for (const token of s.notes.split(' ')) {
      const note = token[0];
      const beats = token.length > 1 ? 1.7 : 1;
      // Nốt lặp lại thì đổi biên độ, để tay luôn có việc và nghe thành to nhỏ.
      const roll = this.rng.range(45, 100 + this.song * 32);
      amp = note === prev ? (amp > 95 ? roll * 0.65 : roll + 55) : roll + 15;
      prev = note;
      const len = beats * BEAT;
      this.segs.push({ x0: x, x1: x + len - GAP * 0.35, f: NOTES[note].f, a: clamp(amp, 34, AMAX - 8), note });
      x += len + GAP * 0.65;
    }
    this.length = x + 200;
    this.bake();
    this.hud('song', `${this.song + 1}/3`);
  }

  /** Lập bảng tần số, biên độ, pha của đường mẫu theo từng 5 px. */
  private bake(): void {
    const n = Math.ceil((this.length + 1200) / STEP);
    this.fTab = new Array(n);
    this.aTab = new Array(n);
    this.pTab = new Array(n);
    this.dots = [];
    let ph = 0;
    let si = 0;
    for (let i = 0; i < n; i++) {
      const x = i * STEP;
      while (si < this.segs.length - 1 && x > this.segs[si].x1 && x >= this.segs[si + 1].x0) si++;
      const cur = this.segs[si];
      const nxt = this.segs[Math.min(si + 1, this.segs.length - 1)];
      let f = cur.f;
      let a = cur.a;
      let solid = x >= cur.x0 && x <= cur.x1;
      if (x > cur.x1 && nxt !== cur) {
        const t = clamp((x - cur.x1) / (nxt.x0 - cur.x1), 0, 1);
        const k = t * t * (3 - 2 * t);
        f = lerp(cur.f, nxt.f, k);
        a = lerp(cur.a, nxt.a, k);
        solid = false;
      }
      ph += (Math.PI * 2 * STEP * f) / K;
      this.fTab[i] = f;
      this.aTab[i] = a;
      this.pTab[i] = ph;
      if (solid && i % 5 === 0) this.dots.push({ x, y: CY - a * Math.sin(ph), state: 0 });
    }
  }

  private at(tab: number[], x: number): number {
    const i = clamp(x / STEP, 0, tab.length - 1.001);
    const k = Math.floor(i);
    return lerp(tab[k], tab[k + 1], i - k);
  }
  /** Toạ độ thế giới của đầu tia. */
  get headX(): number { return this.x + HEAD; }
  get y(): number { return CY - this.a * Math.sin(this.ph); }
  targetY(x: number): number { return CY - this.at(this.aTab, x) * Math.sin(this.at(this.pTab, x)); }
  /** Sóng sẽ vẽ ra nếu giữ nguyên f và A hiện tại. */
  futureY(ahead: number): number { return CY - this.a * Math.sin(this.ph + (Math.PI * 2 * ahead * this.f) / K); }
  /** Sóng của bạn khi áp lên đoạn nhạc `g`: trùng f và A thì trùng khít các chấm. */
  ghostY(g: Seg, x: number): number {
    return CY - this.a * Math.sin(this.at(this.pTab, g.x0) + (Math.PI * 2 * (x - g.x0) * this.f) / K);
  }
  get seg(): Seg | null {
    return this.segs.find((s) => s.x1 >= this.headX - 20) ?? null;
  }

  protected step(dt: number, input: Input): void {
    if (input.usingPointer) {
      const f = lerp(FMIN, FMAX, clamp((input.x - 300) / 620, 0, 1));
      const a = clamp(Math.abs(input.y - CY), 16, AMAX);
      this.f += (f - this.f) * Math.min(1, dt * 14);
      this.a += (a - this.a) * Math.min(1, dt * 14);
    } else {
      this.f = clamp(this.f + input.moveX * 170 * dt, FMIN, FMAX);
      this.a = clamp(this.a - input.moveY * 210 * dt, 16, AMAX);
    }
    this.intro = Math.max(0, this.intro - dt);
    const dx = this.v * dt;
    this.x += dx;
    this.ph += (Math.PI * 2 * dx * this.f) / K;
    // Mạch TRIGGER: khi tần số đã gần đúng thì tự khoá pha giúp người chơi.
    const ft = this.at(this.fTab, this.headX);
    const off = Math.abs(this.f - ft) / ft;
    this.locked = off < 0.075;
    if (this.locked) this.ph += wrap(this.at(this.pTab, this.headX) - this.ph) * Math.min(1, dt * 7);
    this.trail.push(this.y);
    if (this.trail.length > 80) this.trail.shift();
    this.tone(this.f, 0.35 + 0.45 * (this.a / AMAX));
    this.collect();
    this.judge();
    if (this.phase !== 'playing') return;
    this.hud('freq', `${Math.round(this.f)} Hz`);
    this.hud('period', `${vn(1000 / this.f, 2)} ms`);
    this.hud('combo', `x${this.mult}`);
    if (this.x > this.length) this.songDone();
  }

  get mult(): number { return Math.min(8, 1 + Math.floor(this.combo / 12)); }

  private collect(): void {
    while (this.di < this.dots.length && this.dots[this.di].x <= this.headX) {
      const d = this.dots[this.di++];
      this.total += 1;
      this.noteAll += 1;
      if (Math.abs(d.y - this.y) < 30) {
        d.state = 1;
        this.hits += 1;
        this.songHits += 1;
        this.noteHits += 1;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.hp = Math.min(100, this.hp + 0.9);
        this.addScore(5 * this.mult);
        if (this.combo % 12 === 0 && this.combo <= 84) {
          this.fx('float', this.headX, this.y - 50, { text: `Nhân ${this.mult}!`, tone: 'gold' });
          this.sfx('good', 0.8 + this.mult * 0.07);
        }
        this.fx('burst', this.headX, d.y, { tone: 'good', n: 3 });
      } else {
        d.state = 2;
        if (this.combo > 20) this.fx('float', this.headX, this.y - 40, { text: 'Lạc sóng', tone: 'bad', size: 22 });
        this.combo = 0;
        this.hp -= 2.1;
        if (this.hp <= 0) {
          this.hp = 0;
          this.end('Mất tín hiệu', [`Dừng ở bài ${this.song + 1}: ${this.songName}`, `Bắt trúng ${this.accuracy()}% điểm sóng`, `Chuỗi dài nhất: ${this.maxCombo}`]);
          return;
        }
      }
    }
  }

  /** Hết mỗi nốt thì chấm ngay, để tay biết mình vừa chỉnh tốt hay chưa. */
  private judge(): void {
    const g = this.segs[this.noteEnd];
    if (!g || this.headX < g.x1 + 4) return;
    this.noteEnd += 1;
    const r = this.noteHits / Math.max(1, this.noteAll);
    this.noteHits = this.noteAll = 0;
    if (r > 0.95) {
      this.perfects += 1;
      this.addScore(40);
      this.fx('float', this.headX + 40, 160, { text: 'Chuẩn!', tone: 'gold', size: 28 });
      this.fx('ring', this.headX, this.y, { tone: 'good', n: 60 });
    } else if (r > 0.6) this.fx('float', this.headX + 40, 160, { text: 'Ổn', tone: 'good', size: 22 });
  }

  private accuracy(): number { return Math.round((this.hits / Math.max(1, this.total)) * 100); }

  private songDone(): void {
    const r = this.songHits / this.dots.length;
    const st = r > 0.9 ? 3 : r > 0.75 ? 2 : r > 0.5 ? 1 : 0;
    this.stars.push(st);
    this.addScore(st * 300);
    this.sfx('win');
    if (this.song >= SONGS.length - 1) {
      this.end('Trọn vẹn ba khúc nhạc!', [...this.stars.map((s, i) => `${SONGS[i].name}: ${'★'.repeat(s)}${'☆'.repeat(3 - s)}`), `Bắt trúng ${this.accuracy()}% điểm sóng, ${this.perfects} nốt chuẩn`], true);
      return;
    }
    this.fx('float', this.headX + 250, 200, { text: `${this.songName} ${'★'.repeat(st)}`, tone: 'gold', size: 40 });
    this.song += 1;
    this.hp = Math.min(100, this.hp + 40);
    this.loadSong();
  }

  debug(): Record<string, unknown> {
    const s = this.seg;
    return { song: this.song, x: Math.round(this.x), length: this.length, f: Math.round(this.f), a: Math.round(this.a), hp: +this.hp.toFixed(1), combo: this.combo, target: s && { f: s.f, a: Math.round(s.a), ahead: Math.round(s.x0 - this.headX) }, locked: this.locked, acc: this.accuracy() };
  }
}
