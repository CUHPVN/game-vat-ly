import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const X0 = 110;
export const X1 = 880;
export const SY = 318;
export const LEN = X1 - X0;
/** sau: sâu cắn dây. sung: sâu sừng bám chắc, phải trúng gần đỉnh bụng sóng. rua: bọ rùa, đừng hất. vang: sâu vàng. */
export type Kind = 'sau' | 'sung' | 'rua' | 'vang';
export interface Bug { x: number; v: number; kind: Kind; age: number; bite: number; hp: number; out: boolean; vy: number; vx: number; y: number; rot: number; shook: number }

/** Dây đàn hai đầu cố định: gảy và chạm ở L/n thì trên dây có n bụng sóng. */
export class DanBauSim extends Sim {
  n = 2;
  amp = 0;
  /** Số bụng của lần gảy đang rung. */
  ring = 2;
  bugs: Bug[] = [];
  string = 100;
  cool = 0;
  combo = 0;
  flung = 0;
  maxN = 4;
  verse = 1;
  private spawnT = 0;
  private verseT = 0;

  protected init(): void {
    this.n = 2;
    this.ring = 2;
    this.amp = 0;
    this.bugs = [];
    this.string = 100;
    this.cool = this.combo = this.flung = 0;
    this.maxN = 4;
    this.verse = 1;
    this.spawnT = 0.2;
    this.verseT = 28;
    this.hud('string', '100%');
    this.hud('n', 2);
    this.hud('combo', 'x1');
  }

  /** Biên độ sóng dừng tại x, 0 ở nút, 1 ở bụng. */
  wave(x: number, n = this.ring): number { return Math.abs(Math.sin((n * Math.PI * (x - X0)) / LEN)); }
  /** Điểm chạm trên dây để có n bụng. n = 1 là dây buông. Chạm nút ở 1/n hay (n−1)/n đều ra cùng một bồi âm, nên số chẵn đặt bên phải cho thoáng tay. */
  touch(n: number): number { return n === 1 ? X1 - 24 : n % 2 || n === 2 ? X0 + LEN / n : X1 - LEN / n; }

  private spawn(): void {
    const lvl = Math.min(1, this.t / 140);
    const r = this.rng.next();
    const kind: Kind = r < 0.1 ? 'vang' : r < 0.1 + 0.2 + lvl * 0.16 ? 'rua' : r < 0.48 + lvl * 0.24 && this.t > 25 ? 'sung' : 'sau';
    for (let q = 0; q < 12; q++) {
      const x = this.rng.range(X0 + 50, X1 - 50);
      if (this.bugs.some((b) => !b.out && Math.abs(b.x - x) < 46)) continue;
      const v = kind === 'rua' ? 0 : this.rng.range(-8, 8) * (1 + lvl);
      this.bugs.push({ x, v, kind, age: 0, bite: 0, hp: kind === 'sung' ? 2 : 1, out: false, vx: 0, vy: 0, y: 0, rot: 0, shook: 0 });
      return;
    }
  }

  private pluck(): void {
    this.ring = this.n;
    this.amp = 1;
    this.cool = 0.42;
    this.sfx('zap', 0.5 + this.n * 0.16);
    this.tone(110 * this.n, 0.3);
    let hit = 0;
    let gain = 0;
    let bad = 0;
    for (const b of this.bugs) {
      if (b.out || b.age < 0.35) continue;
      const a = this.wave(b.x);
      if (b.kind === 'rua') {
        if (a > 0.52) {
          bad += 1;
          this.toss(b, a);
          this.fx('float', b.x, SY - 60, { text: 'Ối, bọ rùa!', tone: 'bad', size: 24 });
        } else if (a < 0.3) {
          gain += 5;
          this.fx('burst', b.x, SY, { tone: 'info', n: 5 });
        }
        continue;
      }
      const need = b.kind === 'sung' ? 0.8 : 0.6;
      if (a < need) {
        b.shook = 0.4;
        continue;
      }
      hit += 1;
      this.toss(b, a);
      gain += b.kind === 'vang' ? 60 : b.kind === 'sung' ? 30 : 15;
    }
    if (bad) {
      this.combo = 0;
      this.hurt(9 * bad);
      this.sfx('error');
    } else if (hit) {
      this.combo += 1;
      this.flung += hit;
      const pts = gain * hit * Math.min(6, 1 + Math.floor(this.combo / 4));
      this.addScore(pts);
      this.fx('float', 495, SY - 130, { text: hit > 1 ? `Hất ${hit} con! +${pts}` : `+${pts}`, tone: hit > 2 ? 'gold' : 'good', size: 24 + hit * 5 });
      this.sfx(hit > 2 ? 'perfect' : 'good', 0.8 + this.n * 0.08);
      if (hit > 2) this.fx('shake', 0, 0, { n: 6 + hit * 2 });
      this.string = Math.min(100, this.string + hit * 2);
    } else this.combo = 0;
    this.hud('combo', `x${Math.min(6, 1 + Math.floor(this.combo / 4))}`);
  }

  private toss(b: Bug, a: number): void {
    b.out = true;
    b.vy = -520 - a * 260;
    b.vx = this.rng.range(-170, 170);
  }

  private hurt(n: number): void {
    this.string -= n;
    this.hud('string', `${Math.max(0, Math.ceil(this.string))}%`);
    if (this.string <= 0) this.end('Đứt dây đàn', [`Hất văng ${this.flung} con sâu, tới khổ nhạc ${this.verse}`, 'Mẹo: chạm ở 1/2 dây có 2 bụng, ở 1/3 dây có 3 bụng'], this.verse >= 5);
  }

  protected step(dt: number, input: Input): void {
    this.cool = Math.max(0, this.cool - dt);
    this.amp = Math.max(0, this.amp - dt * 1.7);
    if (this.amp <= 0.02) this.tone(0, 0);
    else this.tone(110 * this.ring, 0.3 * this.amp);
    if (input.usingPointer) {
      let best = 1e9;
      for (let n = 1; n <= this.maxN; n++) {
        const d = Math.abs(input.x - this.touch(n));
        if (d < best) { best = d; this.n = n; }
      }
    }
    for (const k of input.keys) {
      const m = /^Digit([1-9])$/.exec(k);
      if (m) this.n = clamp(Number(m[1]), 1, this.maxN);
      if (k === 'ArrowLeft') this.n = clamp(this.n + 1, 1, this.maxN);
      if (k === 'ArrowRight') this.n = clamp(this.n - 1, 1, this.maxN);
    }
    this.hud('n', this.n);
    if (input.btnPressed && this.cool <= 0) this.pluck();
    if (this.phase !== 'playing') return;
    this.spawnT -= dt;
    const live = this.bugs.filter((b) => !b.out).length;
    if (this.spawnT <= 0 && live < 8) {
      this.spawn();
      this.spawnT = Math.max(0.62, 2 - this.t * 0.0075) * this.rng.range(0.7, 1.3);
    }
    this.verseT -= dt;
    if (this.verseT <= 0) {
      this.verseT = 28;
      this.verse += 1;
      this.maxN = Math.min(7, 3 + this.verse);
      this.string = Math.min(100, this.string + 25);
      this.addScore(150);
      this.hud('string', `${Math.ceil(this.string)}%`);
      this.fx('float', 495, 120, { text: this.verse <= 4 ? `Khổ ${this.verse}: có thêm chỗ chạm ${this.maxN} bụng` : `Khổ ${this.verse}! +150`, tone: 'good', size: 32 });
      this.sfx('win');
    }
    for (const b of this.bugs) {
      b.age += dt;
      b.shook = Math.max(0, b.shook - dt);
      if (b.out) {
        b.vy += 1500 * dt;
        b.y += b.vy * dt;
        b.x += b.vx * dt;
        b.rot += b.vx * 0.05 * dt;
        continue;
      }
      if (b.shook <= 0) b.x += b.v * dt;
      if (b.x < X0 + 30 || b.x > X1 - 30) b.v *= -1;
      b.x = clamp(b.x, X0 + 30, X1 - 30);
      if (b.kind === 'rua') {
        if (b.age > 13) b.out = true;
        continue;
      }
      b.bite += dt;
      if (b.bite > 7.5) {
        b.bite = 4.6;
        this.hurt(b.kind === 'sung' ? 5 : 3.5);
        this.fx('float', b.x, SY - 40, { text: 'Gặm dây!', tone: 'bad', size: 20 });
        this.sfx('tick', 0.5);
        if (this.phase !== 'playing') return;
      }
    }
    this.bugs = this.bugs.filter((b) => b.y < 400);
    this.hud('string', `${Math.max(0, Math.ceil(this.string))}%`);
  }

  debug(): Record<string, unknown> {
    return { n: this.n, string: Math.round(this.string), flung: this.flung, verse: this.verse, bugs: this.bugs.length };
  }
}
