import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export interface Shot { x: number; y: number; vx: number; vy: number; m: number; r: number; life: number; dmg: number }
export interface Foe { kind: 'nhay' | 'da' | 'phun'; x: number; y: number; vx: number; vy: number; m: number; r: number; hp: number; max: number; ph: number; wait: number; dead: boolean }
export interface Orb { x: number; y: number; vx: number; vy: number }
export interface Cell { x: number; y: number; vx: number; vy: number; left: number }
export const BOX = { l: 26, r: 934, t: 66, b: 514 };
/** Tốc độ đạn. Độ giật: V = m·v : M. */
export const MUZZLE = 640;

/** Súng Giật Ngoài Vũ Trụ: không có gì để đạp, muốn đi hướng này thì bắn về hướng kia. */
export class SungGiatSim extends Sim {
  x = 480; y = 290; vx = 0; vy = 0;
  M = 70;
  /** Khối lượng một viên đạn thường. */
  m = 8;
  aim = 0;
  charge = 0;
  ammo = 8;
  max = 8;
  load = 2.3;
  spread = 1;
  shots: Shot[] = [];
  foes: Foe[] = [];
  orbs: Orb[] = [];
  cells: Cell[] = [];
  hearts = 4;
  got = 0;
  kills = 0;
  streak = 0;
  level = 1;
  safe = 0;
  kick = 0;
  private nextAt = 12;
  private foeIn = 0;
  private reload = 0;

  protected init(): void {
    this.x = 480; this.y = 290; this.vx = 20; this.vy = -12;
    this.M = 70; this.m = 8; this.aim = 0; this.charge = 0;
    this.ammo = this.max = 8; this.load = 2.3; this.spread = 1;
    this.shots = []; this.foes = []; this.orbs = []; this.cells = [];
    this.hearts = 4;
    this.got = this.kills = this.streak = this.kick = this.reload = 0;
    this.safe = 1.5; this.level = 1; this.nextAt = 12;
    this.foeIn = 2.2;
    for (const [x, y] of [[250, 200], [720, 380], [700, 170]]) this.cells.push({ x, y, vx: 0, vy: 0, left: 40 });
    this.hud('hearts', '♥♥♥♥'); this.hud('ammo', 8); this.hud('got', 0); this.hud('combo', 'x1');
  }

  get mult(): number { return 1 + Math.min(5, Math.floor(this.streak / 5)); }
  /** Bắn một phát thì người lùi lại nhanh bao nhiêu. */
  recoil(m = this.m): number { return (m * MUZZLE) / this.M; }

  protected step(dt: number, input: Input): void {
    this.safe = Math.max(0, this.safe - dt); this.kick = Math.max(0, this.kick - dt);
    if (input.moveX || input.moveY) this.aim = Math.atan2(input.moveY, input.moveX); else if (input.usingPointer) this.aim = Math.atan2(input.y - this.y, input.x - this.x);
    if (this.ammo < this.max) { this.reload += dt * this.load; if (this.reload >= 1) { this.reload = 0; this.ammo += 1; this.hud('ammo', this.ammo); } }
    if (input.btnPressed) this.fire(1);
    if (input.btnDown) this.charge = Math.min(1, this.charge + dt * 1.25);
    else { if (this.charge > 0.45 && this.ammo >= 2) this.fire(1 + this.charge * 2.2); this.charge = 0; }
    this.x += this.vx * dt; this.y += this.vy * dt;
    // Ngoài vũ trụ không có ma sát, chỉ dội vào vách trạm
    if (this.x < BOX.l + 18 || this.x > BOX.r - 18) { this.x = clamp(this.x, BOX.l + 18, BOX.r - 18); this.vx *= -0.75; this.sfx('land', 1.3); }
    if (this.y < BOX.t + 18 || this.y > BOX.b - 18) { this.y = clamp(this.y, BOX.t + 18, BOX.b - 18); this.vy *= -0.75; this.sfx('land', 1.3); }
    this.fly(dt);
    this.collect(dt);
    this.spawn(dt);
    for (const f of this.foes) this.act(f, dt);
    this.foes = this.foes.filter((f) => !f.dead);
    if (this.phase === 'playing' && this.kills >= this.nextAt) this.levelUp();
  }

  private fire(k: number): void {
    const cost = k > 1 ? 2 : 1;
    if (this.ammo < cost) { this.sfx('error', 1.4); this.fx('float', this.x, this.y - 34, { text: 'Hết đạn!', tone: 'bad', size: 18 }); return; }
    this.ammo -= cost; this.hud('ammo', this.ammo);
    const m = this.m * k; const n = this.spread;
    // Cả chùm đạn rời nòng cùng lúc, nên đều cộng với vận tốc của người trước khi bắn
    const { vx, vy } = this;
    for (let i = 0; i < n; i++) {
      const a = this.aim + (i - (n - 1) / 2) * 0.17;
      const ux = Math.cos(a); const uy = Math.sin(a); const mi = m / n;
      this.shots.push({ x: this.x + ux * 24, y: this.y + uy * 24, vx: vx + ux * MUZZLE, vy: vy + uy * MUZZLE, m: mi, r: 5 + k * 2.4, life: 1.5, dmg: k > 1 ? 3 : 1 });
      // Bảo toàn động lượng: đạn được bao nhiêu thì người mất bấy nhiêu
      this.vx -= (mi * MUZZLE * ux) / this.M; this.vy -= (mi * MUZZLE * uy) / this.M;
    }
    const v = Math.hypot(this.vx, this.vy);
    if (v > 430) { this.vx *= 430 / v; this.vy *= 430 / v; }
    this.kick = 0.16;
    if (k > 1) this.fx('shake', 0, 0, { n: 7 });
    this.sfx(k > 1 ? 'boom' : 'zap', k > 1 ? 1.3 : 1.1);
  }

  private fly(dt: number): void {
    for (const s of this.shots) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
      for (const f of this.foes) {
        if (f.dead || s.life <= 0 || Math.hypot(f.x - s.x, f.y - s.y) > f.r + s.r) continue;
        // Đạn ghim vào: va chạm mềm, vận tốc chung = tổng động lượng : tổng khối lượng
        f.vx = (f.m * f.vx + s.m * s.vx) / (f.m + s.m); f.vy = (f.m * f.vy + s.m * s.vy) / (f.m + s.m);
        s.life = 0; f.hp -= s.dmg;
        this.fx('burst', s.x, s.y, { tone: 'gold', n: 8 });
        if (f.hp <= 0) this.kill(f); else this.sfx('hit', 1.5);
      }
      if (s.x < BOX.l || s.x > BOX.r || s.y < BOX.t || s.y > BOX.b) s.life = 0;
    }
    this.shots = this.shots.filter((s) => s.life > 0);
    for (const o of this.orbs) {
      o.x += o.vx * dt; o.y += o.vy * dt;
      if (this.safe <= 0 && Math.hypot(o.x - this.x, o.y - this.y) < 24) { o.x = -999; this.vx += o.vx * 0.3; this.vy += o.vy * 0.3; this.hurt('Trúng đạn!'); }
    }
    this.orbs = this.orbs.filter((o) => o.x > 0 && o.x < 960 && o.y > 40 && o.y < 540);
  }

  private kill(f: Foe): void {
    f.dead = true;
    this.kills += 1;
    const pts = (f.kind === 'nhay' ? 10 : f.kind === 'phun' ? 25 : 15) * this.mult;
    this.addScore(pts);
    this.fx('float', f.x, f.y - f.r - 8, { text: `+${pts}`, tone: 'good', size: 20 });
    this.fx('burst', f.x, f.y, { tone: 'good', n: 16 });
    this.sfx('good', 0.9 + this.rng.next() * 0.3);
    if (f.kind === 'da' && f.r > 26) {
      // Đá vỡ đôi: hai mảnh bay ngược nhau, tổng động lượng vẫn y nguyên
      const a = this.rng.range(0, 6.28);
      for (const k of [1, -1]) this.foes.push(this.make('da', f.x + Math.cos(a) * 16 * k, f.y + Math.sin(a) * 16 * k, f.vx + Math.cos(a) * 85 * k, f.vy + Math.sin(a) * 85 * k, 18));
      return;
    }
    if (this.rng.next() < 0.75) this.cells.push({ x: f.x, y: f.y, vx: f.vx * 0.25, vy: f.vy * 0.25, left: 12 });
  }

  private make(kind: Foe['kind'], x: number, y: number, vx: number, vy: number, r: number): Foe {
    const hp = kind === 'nhay' ? 1 : kind === 'phun' ? 2 : r > 26 ? 2 : 1;
    return { kind, x, y, vx, vy, m: kind === 'da' ? r * r * 0.22 : 45, r, hp, max: hp, ph: this.rng.range(0, 6), wait: this.rng.range(1.6, 2.6), dead: false };
  }

  private spawn(dt: number): void {
    this.foeIn -= dt;
    if (this.foeIn > 0 || this.foes.length > 6 + this.level) return;
    const lv = this.level;
    this.foeIn = Math.max(0.75, 2.5 - lv * 0.17);
    const side = this.rng.int(0, 4);
    const x = side === 0 ? BOX.l + 20 : side === 1 ? BOX.r - 20 : this.rng.range(80, 880);
    const y = side === 2 ? BOX.t + 20 : side === 3 ? BOX.b - 20 : this.rng.range(110, 470);
    if (Math.hypot(x - this.x, y - this.y) < 210) { this.foeIn = 0.1; return; }
    const r = this.rng.next();
    const a = Math.atan2(this.y - y, this.x - x) + this.rng.range(-0.5, 0.5);
    if (lv >= 2 && r < 0.26) this.foes.push(this.make('da', x, y, Math.cos(a) * 62, Math.sin(a) * 62, 32));
    else if (lv >= 3 && r > 0.8) this.foes.push(this.make('phun', x, y, 0, 0, 19));
    else this.foes.push(this.make('nhay', x, y, 0, 0, 17));
    this.fx('ring', x, y, { n: 40, tone: 'bad' });
  }

  private act(f: Foe, dt: number): void {
    if (f.dead) return;
    f.ph += dt;
    const dx = this.x - f.x; const dy = this.y - f.y; const d = Math.hypot(dx, dy) || 1;
    if (f.kind === 'nhay') {
      const v = 38 + this.level * 7;
      f.vx += clamp((dx / d) * v - f.vx, -130, 130) * 1.4 * dt; f.vy += clamp((dy / d) * v - f.vy, -130, 130) * 1.4 * dt;
    } else if (f.kind === 'phun') {
      const v = d > 260 ? 50 : -40;
      f.vx += ((dx / d) * v - f.vx) * 1.2 * dt; f.vy += ((dy / d) * v - f.vy) * 1.2 * dt;
      f.wait -= dt;
      if (f.wait <= 0) { f.wait = Math.max(1.5, 3 - this.level * 0.1); this.orbs.push({ x: f.x, y: f.y, vx: (dx / d) * 190, vy: (dy / d) * 190 }); f.vx -= (dx / d) * 60; f.vy -= (dy / d) * 60; this.sfx('zap', 0.6); }
    }
    f.x += f.vx * dt; f.y += f.vy * dt;
    if (f.x < BOX.l + f.r || f.x > BOX.r - f.r) { f.x = clamp(f.x, BOX.l + f.r, BOX.r - f.r); f.vx *= -0.9; }
    if (f.y < BOX.t + f.r || f.y > BOX.b - f.r) { f.y = clamp(f.y, BOX.t + f.r, BOX.b - f.r); f.vy *= -0.9; }
    if (d > f.r + 15 || this.safe > 0) return;
    // Va chạm: hai bên trao động lượng cho nhau rồi văng ra
    const nx = dx / d; const ny = dy / d;
    const rel = (this.vx - f.vx) * nx + (this.vy - f.vy) * ny;
    const J = (Math.max(70, -rel * 1.8) * (this.M * f.m)) / (this.M + f.m);
    this.vx += (J / this.M) * nx; this.vy += (J / this.M) * ny; f.vx -= (J / f.m) * nx; f.vy -= (J / f.m) * ny;
    this.hurt(f.kind === 'da' ? 'Đá đập trúng!' : 'Bị cắn!');
  }

  private collect(dt: number): void {
    for (const c of this.cells) {
      c.left -= dt; c.x = clamp(c.x + c.vx * dt, BOX.l + 14, BOX.r - 14); c.y = clamp(c.y + c.vy * dt, BOX.t + 14, BOX.b - 14);
      if (Math.hypot(c.x - this.x, c.y - this.y) > 46) continue;
      c.left = 0;
      this.got += 1; this.streak += 1; this.ammo = Math.min(this.max, this.ammo + 2);
      const pts = 20 * this.mult;
      this.addScore(pts);
      this.hud('got', this.got); this.hud('ammo', this.ammo); this.hud('combo', `x${this.mult}`);
      this.fx('float', c.x, c.y - 20, { text: `Pin! +${pts}`, tone: 'gold', size: 21 });
      this.sfx('coin', 0.9 + Math.min(0.8, this.streak * 0.04));
    }
    this.cells = this.cells.filter((c) => c.left > 0);
  }

  private hurt(why: string): void {
    if (this.safe > 0 || this.phase !== 'playing') return;
    this.hearts -= 1; this.streak = 0; this.safe = 2;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts))); this.hud('combo', 'x1');
    this.fx('float', this.x, this.y - 36, { text: why, tone: 'bad', size: 25 });
    this.fx('boom', this.x, this.y, { tone: 'bad', n: 18, size: 80 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Mất liên lạc với phi hành gia', [`Hạ ${this.kills} quái, nhặt ${this.got} viên pin`, 'Mẹo: muốn tới viên pin thì quay lưng lại mà bắn'], this.kills >= 40);
  }

  private levelUp(): void {
    this.level += 1;
    this.nextAt += 10 + this.level * 3;
    this.sfx('win');
    this.ask(`Hạ ${this.kills} quái`, 'Quái đông hơn. Lấy một món', [
      { icon: '🔫', title: 'Nòng ba', desc: 'Mỗi phát toả thành thêm một tia, sát thương từng tia giữ nguyên', disabled: this.spread >= 4 },
      { icon: '⚡', title: 'Nạp nhanh', desc: 'Băng đạn thêm 2 viên, nạp nhanh hơn 35%' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 },
    ], (i) => {
      if (i === 0) this.spread += 1; else if (i === 1) { this.max += 2; this.load *= 1.35; } else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
      this.ammo = this.max; this.hud('ammo', this.ammo); this.safe = Math.max(this.safe, 1.2);
    });
  }

  debug(): Record<string, unknown> {
    return { kills: this.kills, got: this.got, level: this.level, hearts: this.hearts, ammo: this.ammo, v: Math.round(Math.hypot(this.vx, this.vy)) };
  }
}
