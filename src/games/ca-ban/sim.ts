import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

/** Mặt nước và chiều sâu mắt cá. */
export const WY = 344;
export const DEEP = 108;
export const N = 1.33;
export type BugKind = 'ruoi' | 'buom' | 'chuon' | 'vang' | 'ong';
export interface Bug { kind: BugKind; x: number; y: number; bx: number; by: number; vx: number; ph: number; life: number; r: number }
export interface Jet { x: number; y: number; vx: number; vy: number; x0: number; hit: boolean }
const SPEC: Record<BugKind, { pts: number; food: number; r: number }> = {
  ruoi: { pts: 10, food: 15, r: 19 }, buom: { pts: 20, food: 18, r: 23 }, chuon: { pts: 40, food: 24, r: 21 }, vang: { pts: 100, food: 40, r: 20 }, ong: { pts: 0, food: 0, r: 20 },
};
export const JET = 980;

/** Cá Bắn Bọ: nhìn từ dưới nước thì con bọ không nằm ở chỗ mắt thấy, vì tia sáng bị khúc xạ. */
export class CaBanSim extends Sim {
  x = 480;
  bugs: Bug[] = [];
  jets: Jet[] = [];
  food = 100;
  hearts = 3;
  ammo = 5;
  ammoMax = 5;
  eaten = 0;
  combo = 0;
  level = 1;
  aim = { x: 480, y: 200 };
  /** Kính lặn: thấy được chỗ thật trong vài giây. */
  goggles = 9;
  swim = 150;
  bird: { x: number; t: number; hit: boolean } | null = null;
  /** Tia sáng của con bọ vừa bắn, để xem lại đường đi thật. */
  replay: { bx: number; by: number; px: number; ex: number; life: number } | null = null;
  face = 1;
  private load = 0;
  private cool = 0;
  private spawn = 0;
  private birdT = 16;

  protected init(): void {
    this.x = 480;
    this.bugs = [];
    this.jets = [];
    this.food = 100;
    this.hearts = 3;
    this.ammo = this.ammoMax = 5;
    this.eaten = this.combo = 0;
    this.level = 1;
    this.aim = { x: 480, y: 200 };
    this.goggles = 9;
    this.swim = 150;
    this.bird = null;
    this.replay = null;
    this.load = this.cool = 0;
    this.spawn = 0.2;
    this.birdT = 16;
    this.hud('hearts', '♥♥♥');
    this.hud('eaten', 0);
    this.hud('combo', 'x1');
  }

  get eye(): { x: number; y: number } { return { x: this.x, y: WY + DEEP }; }

  /** Điểm trên mặt nước mà tia sáng từ con bọ đi qua để tới mắt cá, theo sin i = n·sin r. */
  crossing(bx: number, by: number, ex = this.x): number {
    const D = Math.abs(bx - ex); const h = WY - by; const s = Math.sign(bx - ex) || 1;
    let lo = 0; let hi = D;
    for (let k = 0; k < 26; k++) {
      const u = (lo + hi) / 2;
      const f = (D - u) / Math.hypot(D - u, h) - (N * u) / Math.hypot(u, DEEP);
      if (f > 0) lo = u; else hi = u;
    }
    return ex + s * lo;
  }
  /** Chỗ cá nhìn thấy con bọ: kéo dài thẳng tia sáng tới mắt, ở cùng độ cao. */
  seen(b: { x: number; y: number }): { x: number; y: number } {
    const p = this.crossing(b.x, b.y);
    return { x: this.x + ((p - this.x) / DEEP) * (DEEP + WY - b.y), y: b.y };
  }
  get mult(): number { return 1 + Math.min(4, Math.floor(this.combo / 3)); }

  private add(): void {
    const r = this.rng.next();
    const lv = this.level;
    const kind: BugKind = r < 0.05 + lv * 0.004 ? 'vang' : lv >= 2 && r < 0.17 ? 'ong' : lv >= 2 && r < 0.45 ? 'chuon' : r < 0.7 ? 'buom' : 'ruoi';
    const left = this.rng.next() < 0.5;
    const y = this.rng.range(96, 258);
    this.bugs.push({ kind, x: left ? -20 : 980, y, bx: left ? -20 : 980, by: y, vx: (left ? 1 : -1) * this.rng.range(34, 56 + lv * 5) * (kind === 'chuon' ? 1.6 : 1), ph: this.rng.range(0, 6), life: 0, r: SPEC[kind].r });
  }

  protected step(dt: number, input: Input): void {
    if (input.usingPointer) { this.aim.x = input.x; this.aim.y = Math.min(input.y, WY + 40); } else {
      this.aim.x = clamp(this.aim.x + input.moveX * 420 * dt, 20, 940);
      this.aim.y = clamp(this.aim.y + input.moveY * 420 * dt, 70, WY);
    }
    // Cá bơi dần về phía con trỏ: càng ở ngay dưới con bọ thì hình càng đúng chỗ
    const d = this.aim.x - this.x;
    if (Math.abs(d) > 30) { this.x = clamp(this.x + Math.sign(d) * Math.min(this.swim * dt, Math.abs(d)), 40, 920); this.face = Math.sign(d); }
    this.goggles = Math.max(0, this.goggles - dt);
    if (this.replay) { this.replay.life -= dt; if (this.replay.life <= 0) this.replay = null; }
    this.food -= (2.7 + this.level * 0.85) * dt;
    this.hud('food', `${Math.max(0, Math.round(this.food))}%`);
    if (this.food <= 0) { this.finish('Cá đói lả rồi'); return; }
    this.fire(dt, input);
    this.fly(dt);
    this.shots(dt);
    if (this.phase !== 'playing' || this.choice) return;
    this.heron(dt);
  }

  private finish(title: string): void { this.end(title, [`Ăn được ${this.eaten} con bọ`, 'Mẹo: ngắm xa hơn hình một chút, về phía xa mình. Bơi tới ngay bên dưới thì ngắm thẳng là trúng'], this.eaten >= 40); }

  private fire(dt: number, input: Input): void {
    this.cool -= dt;
    this.load += dt;
    if (this.ammo < this.ammoMax && this.load > 0.75) { this.load = 0; this.ammo += 1; }
    if (this.ammo >= this.ammoMax) this.load = 0;
    if (!input.btnPressed || this.cool > 0) return;
    if (this.ammo <= 0) { this.sfx('error', 1.2); this.fx('float', this.x, WY + 60, { text: 'Chờ ngậm nước', tone: 'info', size: 18 }); return; }
    this.ammo -= 1;
    this.cool = 0.2;
    const e = this.eye;
    const a = Math.atan2(Math.min(-20, this.aim.y - e.y), this.aim.x - e.x);
    this.jets.push({ x: e.x, y: e.y, vx: Math.cos(a) * JET, vy: Math.sin(a) * JET, x0: e.x, hit: false });
    this.sfx('whoosh', 1.4);
  }

  private fly(dt: number): void {
    this.spawn -= dt;
    if (this.spawn <= 0 && this.bugs.length < 4 + Math.min(4, this.level)) { this.add(); this.spawn = Math.max(0.7, 1.7 - this.level * 0.08); }
    for (const b of this.bugs) {
      b.life += dt;
      // Chuồn chuồn bay giật cục, đứng yên một lúc rồi lao đi
      const go = b.kind === 'chuon' ? (Math.sin(b.life * 2.1 + b.ph) > 0.1 ? 1.9 : 0.05) : 1;
      b.bx += b.vx * go * dt;
      b.x = b.bx;
      b.y = b.by + (b.kind === 'buom' ? Math.sin(b.life * 2.6 + b.ph) * 26 : b.kind === 'ruoi' ? Math.sin(b.life * 5 + b.ph) * 7 : Math.sin(b.life * 1.7 + b.ph) * 12);
      if (b.life < 16 && ((b.bx > 880 && b.vx > 0) || (b.bx < 80 && b.vx < 0))) b.vx = -b.vx;
    }
    this.bugs = this.bugs.filter((b) => b.bx > -60 && b.bx < 1020);
  }

  private shots(dt: number): void {
    for (const j of this.jets) {
      for (let k = 0; k < 2; k++) {
        j.x += (j.vx * dt) / 2; j.y += (j.vy * dt) / 2;
        const b = this.bugs.find((q) => Math.hypot(q.x - j.x, q.y - j.y) < q.r + 5);
        if (b && !j.hit) { j.hit = true; this.hit(b, j); if (this.phase !== 'playing' || this.choice) return; }
      }
    }
    const miss = this.jets.filter((j) => !j.hit && (j.y < 40 || j.x < -20 || j.x > 980));
    if (miss.length) {
      this.combo = 0;
      this.hud('combo', 'x1');
      const j = miss[0];
      // Bắn hụt thì cho xem con gần nhất thật ra ở đâu
      const near = this.bugs.map((b) => ({ b, d: Math.abs(Math.atan2(b.x - j.x0, WY + DEEP - b.y) - Math.atan2(j.vx, -j.vy)) })).sort((p, q) => p.d - q.d)[0];
      if (near && near.d < 0.35) this.replay = { bx: near.b.x, by: near.b.y, px: this.crossing(near.b.x, near.b.y), ex: this.x, life: 1.1 };
    }
    this.jets = this.jets.filter((j) => !j.hit && !miss.includes(j));
  }

  private hit(b: Bug, j: Jet): void {
    this.bugs.splice(this.bugs.indexOf(b), 1);
    if (b.kind === 'ong') { this.hurt('Ong đốt!', b.x, b.y); return; }
    const q = SPEC[b.kind];
    const far = Math.abs(b.x - j.x0) > 170;
    this.combo += 1;
    this.eaten += 1;
    this.food = Math.min(100, this.food + q.food);
    const pts = q.pts * this.mult * (far ? 2 : 1);
    this.addScore(pts);
    this.replay = { bx: b.x, by: b.y, px: this.crossing(b.x, b.y, j.x0), ex: j.x0, life: 0.8 };
    this.hud('eaten', this.eaten);
    this.hud('combo', `x${this.mult}`);
    this.fx('burst', b.x, b.y, { tone: 'info', n: 16 });
    this.fx('float', b.x, b.y - 16, { text: far ? `Bắn xa! +${pts}` : `+${pts}`, tone: 'gold', size: far ? 28 : 23 });
    this.sfx(far ? 'perfect' : 'good', 0.9 + Math.min(0.8, this.combo * 0.05));
    this.hitStop(2);
    if (this.eaten % 12 === 0) this.levelUp();
  }

  private hurt(text: string, x: number, y: number): void {
    this.hearts -= 1;
    this.combo = 0;
    this.hud('combo', 'x1');
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', x, y - 20, { text, tone: 'bad', size: 28 });
    this.fx('shake', 0, 0, { n: 12 });
    this.sfx('hit');
    this.hitStop(4);
    if (this.hearts <= 0) this.finish(text === 'Ong đốt!' ? 'Sưng cả miệng rồi' : 'Vào bụng cò mất rồi');
  }

  private heron(dt: number): void {
    if (!this.bird) {
      this.birdT -= dt;
      if (this.birdT <= 0) { this.bird = { x: this.x, t: 1.5, hit: false }; this.sfx('error', 0.6); }
      return;
    }
    const b = this.bird;
    b.t -= dt;
    if (b.t <= 0 && !b.hit) {
      b.hit = true;
      this.fx('burst', b.x, WY, { tone: 'info', n: 26 });
      if (Math.abs(this.x - b.x) < 52) this.hurt('Cò mổ trúng!', this.x, WY + 50); else { this.addScore(15); this.fx('float', b.x, WY + 40, { text: 'Né được! +15', tone: 'good', size: 22 }); this.sfx('jump'); }
    }
    if (b.t < -0.5) { this.bird = null; this.birdT = Math.max(6, 15 - this.level) * this.rng.range(0.8, 1.2); }
  }

  private levelUp(): void {
    this.level += 1;
    this.sfx('win');
    this.ask(`Đã ăn ${this.eaten} con`, 'Cá lớn thêm một chút, và cũng mau đói hơn', [
      { icon: '🥽', title: 'Kính lặn', desc: 'Thấy chỗ thật của lũ bọ trong 25 giây' },
      { icon: '💧', title: 'Má phồng', desc: 'Ngậm thêm hai ngụm nước' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa năm mạng', disabled: this.hearts >= 5 },
    ], (i) => { if (i === 0) this.goggles += 25; else if (i === 1) { this.ammoMax += 2; this.ammo = this.ammoMax; } else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); } });
  }

  debug(): Record<string, unknown> {
    return { eaten: this.eaten, hearts: this.hearts, food: Math.round(this.food), level: this.level, bugs: this.bugs.length };
  }
}
