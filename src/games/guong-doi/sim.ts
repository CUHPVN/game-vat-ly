import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

/** Toạ độ theo gương: u dọc theo mặt gương, v là khoảng cách tới gương (v > 0 là phía thật). */
export interface Spot { u: number; v: number }
export type GhostKind = 'bay' | 'duoi' | 'vo';
export interface Ghost extends Spot { kind: GhostKind; vu: number; vv: number; wait: number; show: number }
export interface Gem extends Spot { life: number; big: boolean }
export const C = { x: 480, y: 292 };
export const RAD = 222;

/** Thế Giới Trong Gương: ma và ngọc chỉ hiện trong gương, phải tự suy ra chỗ thật. */
export class GuongDoiSim extends Sim {
  /** Hướng pháp tuyến của gương, chỉ về phía thật. */
  ang = Math.PI;
  goalAng = Math.PI;
  spin = 0;
  me: Spot = { u: 0, v: 110 };
  ghosts: Ghost[] = [];
  gems: Gem[] = [];
  hearts = 4;
  got = 0;
  level = 1;
  combo = 0;
  eyes = 2;
  reveal = 0;
  safe = 0;
  sense = 0;
  speed = 230;
  private last = -9;
  private wait = 0;

  protected init(): void {
    this.ang = this.goalAng = Math.PI;
    this.spin = 0;
    this.me = { u: 0, v: 110 };
    this.ghosts = [];
    this.gems = [];
    this.hearts = 4;
    this.got = this.combo = this.sense = 0;
    this.level = 1;
    this.eyes = 2;
    this.reveal = this.safe = 0;
    this.speed = 230;
    this.last = 0;
    this.wait = 0;
    this.addGem(); this.addGem();
    this.addGhost('bay');
    this.hud('hearts', '♥♥♥♥');
    this.hud('got', 0);
    this.hud('combo', 'x1');
    this.hud('eyes', 2);
  }

  get mult(): number { return 1 + Math.min(4, Math.floor(this.combo / 4)); }

  /** Từ toạ độ theo gương ra màn hình. Đổi dấu v thì được ảnh: đối xứng qua mặt gương. */
  world(p: Spot, image = false): { x: number; y: number } {
    const v = image ? -p.v : p.v;
    const cx = Math.cos(this.ang); const sy = Math.sin(this.ang);
    return { x: C.x + v * cx - p.u * sy, y: C.y + v * sy + p.u * cx };
  }
  local(x: number, y: number): Spot {
    const cx = Math.cos(this.ang); const sy = Math.sin(this.ang);
    return { u: -(x - C.x) * sy + (y - C.y) * cx, v: (x - C.x) * cx + (y - C.y) * sy };
  }

  private fit(p: Spot, r: number): boolean {
    let hit = false;
    if (p.v < r) { p.v = r; hit = true; }
    const d = Math.hypot(p.u, p.v);
    if (d > RAD - r) { p.u *= (RAD - r) / d; p.v = Math.max(r, (p.v * (RAD - r)) / d); hit = true; }
    return hit;
  }

  private spot(away: number): Spot {
    for (let i = 0; i < 40; i++) {
      const p = { u: this.rng.range(-RAD, RAD), v: this.rng.range(26, RAD) };
      if (Math.hypot(p.u, p.v) < RAD - 26 && Math.hypot(p.u - this.me.u, p.v - this.me.v) > away) return p;
    }
    return { u: this.me.u > 0 ? -120 : 120, v: 90 };
  }

  private addGem(): void {
    const big = this.level > 1 && this.rng.next() < 0.2;
    this.gems.push({ ...this.spot(90), life: big ? 6 : 12, big });
  }
  private addGhost(kind: GhostKind): void {
    const a = this.rng.range(0, Math.PI * 2);
    const v = 42 + Math.min(70, this.level * 6);
    this.ghosts.push({ ...this.spot(150), kind, vu: Math.cos(a) * v, vv: Math.sin(a) * v, wait: 1.5, show: 1 });
  }

  protected step(dt: number, input: Input): void {
    this.turnMirror(dt);
    this.reveal = Math.max(0, this.reveal - dt);
    this.safe = Math.max(0, this.safe - dt);
    if (input.btnPressed && this.eyes > 0 && this.reveal <= 0) {
      this.eyes -= 1;
      this.reveal = 1.6;
      this.hud('eyes', this.eyes);
      this.sfx('power', 1.3);
      this.fx('flash', 0, 0, { tone: 'info' });
    }
    this.walk(dt, input);
    for (const g of this.ghosts) this.haunt(g, dt);
    for (const g of this.gems) g.life -= dt;
    const gone = this.gems.filter((g) => g.life <= 0).length;
    this.gems = this.gems.filter((g) => g.life > 0 && !this.pick(g));
    if (this.phase !== 'playing' || this.choice) return;
    if (gone && this.t - this.last > 5) this.dropCombo();
    // Đứng ì lâu quá thì ma đánh hơi được
    if (this.t - this.last > 13) { this.last = this.t; this.addGhost('duoi'); this.fx('float', C.x, 120, { text: 'Chậm quá, có ma đuổi tới!', tone: 'bad', size: 24 }); this.sfx('error'); }
    this.wait -= dt;
    if (this.gems.length < 2 + (this.level > 3 ? 1 : 0) && this.wait <= 0) { this.addGem(); this.wait = 0.35; }
  }

  private dropCombo(): void { this.combo = 0; this.hud('combo', 'x1'); }

  private turnMirror(dt: number): void {
    this.goalAng += this.spin * dt;
    const d = this.goalAng - this.ang;
    this.ang += clamp(d, -1.1 * dt, 1.1 * dt);
  }

  private walk(dt: number, input: Input): void {
    let du = 0; let dv = 0; let far = 99;
    if (input.moveX || input.moveY) {
      const a = this.world(this.me);
      const p = this.local(a.x + input.moveX * 50, a.y + input.moveY * 50);
      du = p.u - this.me.u; dv = p.v - this.me.v;
    } else if (input.usingPointer) {
      const p = this.local(input.x, input.y);
      // Trỏ nhầm sang phía ảnh thì nhân vật đi sát gương, không xuyên qua được
      p.v = Math.max(12, p.v);
      du = p.u - this.me.u; dv = p.v - this.me.v;
      far = Math.hypot(du, dv);
    }
    const d = Math.hypot(du, dv);
    if (d < 3) return;
    const go = Math.min(this.speed * dt, far);
    this.me.u += (du / d) * go;
    this.me.v += (dv / d) * go;
    this.fit(this.me, 12);
  }

  private haunt(g: Ghost, dt: number): void {
    const du = this.me.u - g.u; const dv = this.me.v - g.v;
    const d = Math.hypot(du, dv) || 1;
    g.wait -= dt;
    if (g.kind === 'duoi') {
      const v = 24 + Math.min(76, this.level * 8);
      g.vu = (du / d) * v; g.vv = (dv / d) * v;
    } else if (g.kind === 'vo') {
      // Rình rồi vồ: đứng run một lúc rồi lao thẳng tới chỗ bạn vừa đứng
      if (g.wait <= 0 && g.wait > -dt * 1.5) { g.vu = (du / d) * 215; g.vv = (dv / d) * 215; this.sfx('whoosh', 0.8); }
      if (g.wait > 0) g.vu = g.vv = 0;
      if (g.wait < -0.75) g.wait = 2.3;
    }
    g.u += g.vu * dt;
    g.v += g.vv * dt;
    if (g.v < 15 && g.vv < 0) g.vv *= -1;
    const r = Math.hypot(g.u, g.v);
    if (r > RAD - 15) {
      const nu = g.u / r; const nv = g.v / r;
      const k = g.vu * nu + g.vv * nv;
      if (k > 0) { g.vu -= 2 * k * nu; g.vv -= 2 * k * nv; }
    }
    this.fit(g, 14);
    if (d < 21 && this.safe <= 0 && g.show <= 0) this.bitten(g);
    g.show = Math.max(0, g.show - dt);
  }

  private bitten(g: Ghost): void {
    this.hearts -= 1;
    this.safe = 3.2;
    this.reveal = Math.max(this.reveal, 1.2);
    this.dropCombo();
    const p = this.world(this.me);
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', p.x, p.y - 24, { text: 'Đụng ma!', tone: 'bad', size: 26 });
    this.fx('boom', p.x, p.y, { tone: 'bad', n: 18, size: 70 });
    this.sfx('hit');
    // Mấy con đang ở gần cũng dạt ra, để không bị đụng dồn dập
    for (const q of this.ghosts) if (q === g || Math.hypot(q.u - this.me.u, q.v - this.me.v) < 110) { Object.assign(q, this.spot(140)); q.wait = 2; q.show = 1; }
    if (this.hearts <= 0) this.end('Bị kéo vào trong gương', [`Nhặt được ${this.got} viên ngọc`, 'Mẹo: vật thật cách gương đúng bằng ảnh của nó'], this.got >= 40);
  }

  private pick(g: Gem): boolean {
    if (Math.hypot(g.u - this.me.u, g.v - this.me.v) > (g.big ? 30 : 26)) return false;
    this.combo += 1;
    this.last = this.t;
    this.got += 1;
    const pts = (g.big ? 50 : 15) * this.mult;
    const p = this.world(g);
    this.addScore(pts);
    this.hud('got', this.got);
    this.hud('combo', `x${this.mult}`);
    this.fx('float', p.x, p.y - 18, { text: `+${pts}`, tone: 'gold', size: g.big ? 28 : 21 });
    this.fx('burst', p.x, p.y, { tone: g.big ? 'gold' : 'info', n: 12 });
    this.sfx(g.big ? 'perfect' : 'coin', 0.9 + Math.min(0.8, this.combo * 0.04));
    if (this.got % 7 === 0 && this.eyes < 4) { this.eyes += 1; this.hud('eyes', this.eyes); }
    if (this.got >= this.level * 13 - 3) this.levelUp();
    return true;
  }

  private levelUp(): void {
    this.level += 1;
    const lv = this.level;
    this.addGhost(lv % 3 === 0 ? 'duoi' : lv % 3 === 1 ? 'vo' : 'bay');
    this.sfx('win');
    this.ask(`Đủ ${this.got} viên ngọc`, lv < 5 ? 'Gương sắp đổi hướng. Lấy một món' : 'Gương bắt đầu tự quay. Lấy một món', [
      { icon: '✨', title: 'Linh cảm', desc: 'Ma ở gần thì thấy mờ mờ ở phía thật' },
      { icon: '👁️', title: 'Mắt thần', desc: 'Thêm hai lần soi thấy hết' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa năm mạng', disabled: this.hearts >= 5 },
    ], (i) => {
      if (i === 0) this.sense += 34; else if (i === 1) { this.eyes += 2; this.hud('eyes', this.eyes); } else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
      this.goalAng += [Math.PI / 2, -Math.PI * 0.75, Math.PI / 3, Math.PI * 0.6][lv % 4];
      this.spin = lv < 5 ? 0 : (lv % 2 ? 1 : -1) * Math.min(0.32, 0.1 + lv * 0.015);
      this.safe = Math.max(this.safe, 2);
    });
  }

  debug(): Record<string, unknown> {
    return { got: this.got, level: this.level, hearts: this.hearts, ghosts: this.ghosts.length, eyes: this.eyes, ang: +this.ang.toFixed(2) };
  }
}
