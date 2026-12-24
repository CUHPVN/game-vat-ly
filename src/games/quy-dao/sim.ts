import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

export type NodeKind = 'thuong' | 'nho' | 'nut' | 'troi';
export interface Post { x: number; y: number; r: number; kind: NodeKind; y0: number; ph: number; crack: number; seen: boolean }
export interface Star { x: number; y: number; got: boolean }

/** Nhảy Quỹ Đạo: đang quay tròn mà buông tay thì bay thẳng theo tiếp tuyến. */
export class QuyDaoSim extends Sim {
  posts: Post[] = [];
  stars: Star[] = [];
  at = 0;
  flying = false;
  a = 0;
  dir = 1;
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  v = 200;
  turned = 0;
  hearts = 3;
  hops = 0;
  combo = 0;
  storm = -420;
  aimLen = 150;
  grab = 8;
  air = 0;
  trail: number[] = [];
  private level = 1;

  protected init(): void {
    this.posts = [{ x: 180, y: 290, r: 74, kind: 'thuong', y0: 290, ph: 0, crack: 0, seen: true }];
    this.stars = [];
    this.at = 0;
    this.flying = false;
    this.a = Math.PI / 2;
    this.dir = -1;
    this.v = 195;
    this.turned = 0;
    this.hearts = 3;
    this.hops = this.combo = this.air = 0;
    this.storm = -420;
    this.aimLen = 150;
    this.grab = 8;
    this.level = 1;
    this.trail = [];
    this.grow();
    this.place();
    this.hud('hearts', '♥♥♥');
    this.hud('hops', 0);
    this.hud('combo', 'x1');
  }

  get post(): Post { return this.posts[this.at]; }
  /** Tốc độ góc: v = ω·r nên vòng nhỏ quay nhanh hơn. */
  get omega(): number { return this.v / this.post.r; }

  private grow(): void {
    while (this.posts.length < this.at + 7) {
      const p = this.posts[this.posts.length - 1];
      const n = this.posts.length;
      const lv = Math.min(1, n / 60);
      const r0 = this.rng.next();
      const kind: NodeKind = n < 5 ? 'thuong' : r0 < 0.18 ? 'nho' : r0 < 0.34 + lv * 0.1 ? 'nut' : r0 < 0.5 + lv * 0.18 ? 'troi' : 'thuong';
      const r = kind === 'nho' ? this.rng.range(34, 42) : this.rng.range(62, 84) - lv * 14;
      const gap = this.rng.range(62, 104) + lv * 34;
      const y = clamp(p.y0 + this.rng.range(-150, 150), 150, 400);
      const D = p.r + r + gap;
      const x = p.x + Math.sqrt(Math.max(90 ** 2, D * D - (y - p.y0) ** 2));
      this.posts.push({ x, y, r, kind, y0: y, ph: this.rng.range(0, 6), crack: 0, seen: false });
      if (this.rng.next() < 0.6) this.stars.push({ x: (p.x + x) / 2, y: (p.y0 + y) / 2 + this.rng.range(-34, 34), got: false });
    }
  }

  private place(): void {
    const p = this.post;
    this.x = p.x + Math.cos(this.a) * p.r;
    this.y = p.y + Math.sin(this.a) * p.r;
    this.vx = -Math.sin(this.a) * this.dir * this.v;
    this.vy = Math.cos(this.a) * this.dir * this.v;
  }

  /** Nếu buông lúc này thì chạm được vòng nào phía trước. */
  target(): number {
    const L = Math.hypot(this.vx, this.vy) || 1;
    const ux = this.vx / L; const uy = this.vy / L;
    let best = -1; let near = 1e9;
    for (let i = this.at + 1; i < Math.min(this.posts.length, this.at + 4); i++) {
      const p = this.posts[i];
      const k = (p.x - this.x) * ux + (p.y - this.y) * uy;
      if (k <= 0) continue;
      const off = Math.abs((p.x - this.x) * uy - (p.y - this.y) * ux);
      const at = k - Math.sqrt(Math.max(0, p.r ** 2 - off ** 2));
      if (off < p.r + this.grab && at < near && at < this.v * 2.1 && this.inside(this.y + uy * at)) { near = at; best = i; }
    }
    return best;
  }
  private inside(y: number): boolean { return y > 40 && y < 520; }

  protected step(dt: number, input: Input): void {
    for (const p of this.posts) if (p.kind === 'troi') p.y = p.y0 + Math.sin(this.t * 1.5 + p.ph) * 42;
    this.storm += (26 + Math.min(62, this.hops * 1.15)) * dt;
    // Bão không để người chơi bỏ quá xa
    this.storm = Math.max(this.storm, this.x - 640);
    if (this.flying) this.fly(dt); else this.spin(dt, input);
    if (this.phase !== 'playing' || this.choice) return;
    for (const s of this.stars) if (!s.got && Math.hypot(s.x - this.x, s.y - this.y) < 26) {
      s.got = true;
      this.addScore(15 * this.mult);
      this.fx('float', s.x, s.y - 12, { text: `+${15 * this.mult}`, tone: 'gold', size: 20 });
      this.sfx('coin', 1.2);
    }
    this.trail.push(this.x, this.y);
    if (this.trail.length > 44) this.trail.splice(0, 2);
    if (this.storm > this.x - 14) this.end('Bão cát nuốt mất rồi', this.lines(), this.hops >= 30);
  }

  private lines(): string[] { return [`Nhảy qua ${this.hops} vòng`, 'Mẹo: vòng nhỏ quay nhanh hơn, nên đếm nhịp một vòng rồi mới buông']; }
  get mult(): number { return 1 + Math.min(4, Math.floor(this.combo / 3)); }

  private spin(dt: number, input: Input): void {
    const p = this.post;
    const w = this.omega;
    this.a += this.dir * w * dt;
    this.turned += w * dt;
    this.place();
    this.hud('omega', `${vn(w, 1)} rad/s`);
    if (p.kind === 'nut') {
      p.crack = Math.min(1, this.turned / (Math.PI * 4));
      if (p.crack >= 1) { this.fx('burst', p.x, p.y, { tone: 'bad', n: 24 }); this.fx('float', p.x, p.y, { text: 'Cọc gãy!', tone: 'bad', size: 26 }); this.sfx('boom'); this.leave(); return; }
    }
    if (input.btnPressed) { this.sfx('jump', 0.9 + Math.min(0.5, this.combo * 0.03)); this.leave(); }
  }

  private leave(): void { this.flying = true; this.air = 0; }

  private fly(dt: number): void {
    this.air += dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    for (let i = 0; i < this.posts.length; i++) {
      if (i === this.at) continue;
      const p = this.posts[i];
      const d = Math.hypot(this.x - p.x, this.y - p.y);
      if (d > p.r + this.grab || i < this.at - 1) continue;
      this.catch(i);
      return;
    }
    if (this.air > 2.2 || this.y < -30 || this.y > 570 || this.x < this.posts[this.at].x - 420) this.miss();
  }

  private catch(i: number): void {
    const p = this.posts[i];
    const jump = i - this.at;
    this.a = Math.atan2(this.y - p.y, this.x - p.x);
    // Quay tiếp theo đúng chiều đang bay tới
    const cross = (this.x - p.x) * this.vy - (this.y - p.y) * this.vx;
    this.dir = cross >= 0 ? 1 : -1;
    this.flying = false;
    const quick = this.turned < Math.PI * 2;
    this.at = i;
    this.turned = 0;
    this.grow();
    this.place();
    if (jump <= 0) { this.combo = 0; this.hud('combo', 'x1'); this.sfx('land', 0.8); return; }
    this.hops += jump;
    this.combo = quick ? this.combo + jump : 0;
    this.v = Math.min(400, this.v + 2.2 * jump);
    const base = (p.kind === 'nho' ? 40 : p.kind === 'thuong' ? 20 : 30) + (jump - 1) * 50;
    const pts = base * this.mult;
    this.addScore(pts);
    this.hud('hops', this.hops);
    this.hud('combo', `x${this.mult}`);
    this.fx('ring', p.x, p.y, { tone: quick ? 'gold' : 'good', n: p.r + 34 });
    this.fx('float', p.x, p.y - p.r - 14, { text: jump > 1 ? `Nhảy cóc! +${pts}` : quick ? `Nhanh! +${pts}` : `+${pts}`, tone: quick ? 'gold' : 'good', size: jump > 1 ? 30 : 22 });
    this.sfx(quick ? 'perfect' : 'good', 0.8 + Math.min(0.9, this.combo * 0.05));
    if (this.hops >= this.level * 12) this.levelUp();
  }

  private miss(): void {
    this.hearts -= 1;
    this.combo = 0;
    this.hud('combo', 'x1');
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('shake', 0, 0, { n: 12 });
    this.sfx('hit');
    if (this.hearts <= 0) { this.end('Bay mất hút rồi', this.lines(), this.hops >= 30); return; }
    const p = this.post;
    p.crack = 0;
    if (p.kind === 'nut') p.kind = 'thuong';
    this.flying = false;
    this.turned = 0;
    this.a = Math.PI / 2;
    this.trail = [];
    this.place();
    this.storm = Math.min(this.storm, this.x - 330);
    this.fx('float', p.x, p.y - p.r - 20, { text: 'Trượt! Quay lại cọc cũ', tone: 'bad', size: 24 });
  }

  private levelUp(): void {
    this.level += 1;
    this.sfx('win');
    this.storm = Math.min(this.storm, this.x - 400);
    this.ask(`Qua ${this.hops} vòng`, 'Càng đi càng nhanh. Lấy một món', [
      { icon: '📏', title: 'Thước ngắm', desc: 'Vạch tiếp tuyến dài hơn' },
      { icon: '🪝', title: 'Móc dài', desc: 'Bắt được vòng từ xa hơn 6 px' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa năm mạng', disabled: this.hearts >= 5 },
    ], (i) => { if (i === 0) this.aimLen += 110; else if (i === 1) this.grab += 6; else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); } });
  }

  debug(): Record<string, unknown> {
    return { hops: this.hops, hearts: this.hearts, v: Math.round(this.v), storm: Math.round(this.x - this.storm), flying: this.flying };
  }
}
