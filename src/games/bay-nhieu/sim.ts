import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type WK = 'R' | 'L' | 'C' | 'pin' | 'nam' | 'day' | 'diot';
export const GEAR: Record<WK, { icon: string; name: string; max: number; desc: (lv: number) => string }> = {
  R: { icon: '🔥', name: 'Điện trở R', max: 6, desc: (n) => (n ? 'Vùng nóng rộng và mạnh hơn' : 'Toả nhiệt quanh người, đốt mọi thứ tới gần') },
  L: { icon: '🌀', name: 'Cuộn dây L', max: 6, desc: (n) => (n ? 'Thêm vòng dây quay quanh người' : 'Vòng dây quay quanh người, nặng nên hất văng địch') },
  C: { icon: '⚡', name: 'Tụ điện C', max: 6, desc: (n) => (n ? 'Phóng xa hơn, nhảy qua thêm một con' : 'Tích đầy rồi phóng vào con gần nhất') },
  pin: { icon: '🔋', name: 'Pin', max: 5, desc: () => 'Mọi vũ khí mạnh thêm 18%' },
  nam: { icon: '🧲', name: 'Nam châm', max: 4, desc: () => 'Hút hạt sáng từ xa hơn' },
  day: { icon: '👟', name: 'Dây bạc', max: 4, desc: () => 'Chạy nhanh thêm 10%' },
  diot: { icon: '🛡️', name: 'Điốt', max: 4, desc: () => 'Bớt sát thương, hồi 25 máu' },
};
export type MK = 'nho' | 'nhanh' | 'to' | 'trum' | 'vang';
export interface Mob { k: MK; x: number; y: number; hp: number; max: number; v: number; r: number; dmg: number; kx: number; ky: number; flash: number; hit: number; burn: number; ph: number; go?: { x: number; y: number; left: number }; life?: number }
export interface Wave { x: number; y: number; r: number; to: number; dmg: number; seen: Set<Mob> }
const MOB: Record<MK, { hp: number; v: number; r: number; dmg: number; xp: number }> = {
  nho: { hp: 14, v: 62, r: 14, dmg: 7, xp: 1 }, nhanh: { hp: 10, v: 112, r: 11, dmg: 6, xp: 1 },
  to: { hp: 70, v: 44, r: 24, dmg: 14, xp: 4 }, trum: { hp: 1100, v: 52, r: 46, dmg: 24, xp: 40 },
  vang: { hp: 42, v: 122, r: 17, dmg: 0, xp: 15 },
};
export const GOAL = 300;
/** Cảnh xen kẽ: nhặt tụ sét, tường nhiễu quét ngang, nhiễu vàng bỏ chạy, vòng vây có một kẽ hở. */
export type Scene = 'tu' | 'tuong' | 'vang' | 'vay';
const SCENES: Scene[] = ['tu', 'tuong', 'vang', 'vay'];
/** Báo trước cho người chơi kịp né (giây). */
const WARN = 1.8;
export const RING = 320;

/** Sinh tồn giữa bầy nhiễu: R đốt, C phóng, L quay. Có cả L lẫn C thì mạch tự dao động, bắn sóng với chu kì 2π√(LC). */
export class BayNhieuSim extends Sim {
  x = 0;
  y = 0;
  face = 1;
  hp = 100;
  lv = 1;
  xp = 0;
  gear: Record<WK, number> = { R: 0, L: 0, C: 1, pin: 0, nam: 0, day: 0, diot: 0 };
  mobs: Mob[] = [];
  gems: { x: number; y: number; n: number; pull: boolean }[] = [];
  waves: Wave[] = [];
  bolts: { pts: number[]; life: number }[] = [];
  spin = 0;
  charge = 0;
  beat = 0;
  kills = 0;
  hurt = 0;
  bosses = 0;
  /** Cảnh đang báo trước: hướng `a` là hướng tường tràn tới, hoặc hướng kẽ hở của vòng vây. */
  cue: { kind: 'tuong' | 'vay'; a: number; left: number } | null = null;
  /** Tụ sét nằm trên sân, nhặt là phóng điện quanh người. */
  drop: { x: number; y: number; left: number } | null = null;
  scenes = 0;
  private nextScene = 9;
  private bag: Scene[] = [];
  private sweep = 0;
  private sweepT = 0;
  private spawnT = 0;

  protected init(): void {
    this.x = this.y = 0;
    this.face = 1;
    this.hp = 100;
    this.lv = 1;
    this.xp = 0;
    this.gear = { R: 0, L: 0, C: 1, pin: 0, nam: 0, day: 0, diot: 0 };
    this.mobs = [];
    this.gems = [];
    this.waves = [];
    this.bolts = [];
    this.spin = this.charge = this.beat = 0;
    this.kills = this.hurt = this.bosses = 0;
    this.spawnT = this.sweep = this.sweepT = this.scenes = 0;
    this.cue = this.drop = null;
    this.nextScene = 9;
    this.bag = [];
    this.hud('lv', 1);
    this.hud('kills', 0);
  }

  get power(): number { return 1 + this.gear.pin * 0.18; }
  get need(): number { return 4 + this.lv * 5 + Math.max(0, this.lv - 8) * 7; }
  /** Có đủ L và C thì mạch dao động. Chu kì T = 2π√(LC), thu nhỏ cho vừa nhịp chơi. */
  get osc(): boolean { return this.gear.L > 0 && this.gear.C > 0; }
  get T(): number { return 2 * Math.PI * Math.sqrt((0.16 + this.gear.L * 0.03) * (0.2 + this.gear.C * 0.03)) * 1.5; }
  get aura(): number { return this.gear.R ? 58 + this.gear.R * 15 : 0; }
  get orbits(): number { return this.gear.L ? 1 + this.gear.L : 0; }
  orbit(i: number): { x: number; y: number } {
    const a = this.spin + (i * Math.PI * 2) / Math.max(1, this.orbits);
    const r = 92 + this.gear.L * 9;
    return { x: this.x + Math.cos(a) * r, y: this.y + Math.sin(a) * r };
  }

  private spawn(k: MK, px?: number, py?: number): Mob {
    const a = this.rng.range(0, Math.PI * 2);
    const m = MOB[k];
    const grow = 1 + this.t / 55 + Math.max(0, this.t - 90) / 30 + Math.max(0, this.t - 190) / 26;
    const hp = m.hp * (k === 'trum' ? 0.4 + this.t / 110 : grow);
    const q: Mob = { k, x: px ?? this.x + Math.cos(a) * 560, y: py ?? this.y + Math.sin(a) * 400, hp, max: hp, v: m.v * this.rng.range(0.85, 1.15) * (1 + this.t / 520), r: m.r, dmg: m.dmg * (1 + this.t / 320), kx: 0, ky: 0, flash: 0, hit: 0, burn: 0, ph: this.rng.range(0, 6) };
    this.mobs.push(q);
    return q;
  }

  private damage(m: Mob, d: number): void {
    if (m.hp <= 0) return;
    m.hp -= d;
    m.flash = 0.1;
    if (m.hp > 0) return;
    this.kills += 1;
    this.sweep += 1;
    this.sweepT = 0.45;
    this.hud('kills', this.kills);
    this.addScore(MOB[m.k].xp * 10);
    this.fx('burst', m.x, m.y, { tone: m.k === 'trum' || m.k === 'vang' ? 'gold' : 'info', n: m.k === 'trum' ? 50 : m.k === 'vang' ? 26 : 6 });
    if (m.k === 'vang') {
      // Rơi ra đủ gần nửa cấp
      for (let i = 0; i < 6; i++) this.gems.push({ x: m.x + this.rng.range(-40, 40), y: m.y + this.rng.range(-40, 40), n: Math.max(2, Math.ceil(this.need * 0.08)), pull: false });
      this.hp = Math.min(100, this.hp + 25);
      this.fx('float', m.x, m.y - 20, { text: 'Tóm được nhiễu vàng! +150, hồi 25 máu', tone: 'gold', size: 26 });
      this.sfx('perfect');
      return;
    }
    if (m.k === 'trum') { this.fx('float', m.x, m.y, { text: 'Hạ trùm nhiễu!', tone: 'gold', size: 36 }); this.sfx('win'); for (let i = 0; i < 10; i++) this.gems.push({ x: m.x + this.rng.range(-50, 50), y: m.y + this.rng.range(-50, 50), n: 4, pull: false }); } else this.gems.push({ x: m.x, y: m.y, n: MOB[m.k].xp, pull: false });
    if (this.kills % 4 === 0) this.sfx('tick', 1.3);
  }

  protected step(dt: number, input: Input): void {
    // Rê chuột thì chạy về phía con trỏ, bàn phím thì đi theo hướng
    let dx = input.moveX;
    let dy = input.moveY;
    if (input.usingPointer) { dx = input.x - 480; dy = input.y - 285; const d = Math.hypot(dx, dy); if (d < 26) { dx = dy = 0; } else { const k = Math.min(1, d / 90) / d; dx *= k; dy *= k; } } else { const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; } }
    const v = 150 * (1 + this.gear.day * 0.1);
    this.x += dx * v * dt;
    this.y += dy * v * dt;
    if (Math.abs(dx) > 0.1) this.face = Math.sign(dx);
    this.hurt = Math.max(0, this.hurt - dt);
    this.waveSpawn(dt);
    this.direct(dt);
    this.weapons(dt);
    if (this.phase !== 'playing') return;
    this.crowd(dt);
    if (this.phase !== 'playing') return;
    this.collect(dt);
    this.hud('hp', Math.ceil(this.hp));
    const left = Math.max(0, GOAL - this.t);
    this.hud('time', `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`);
    if (this.t >= GOAL) { this.addScore(2000); this.end('Lọc sạch nhiễu!', [`Hạ ${this.kills} con, lên cấp ${this.lv}`, `Mạch cuối: R${this.gear.R} L${this.gear.L} C${this.gear.C}`], true); }
  }

  private waveSpawn(dt: number): void {
    this.spawnT -= dt;
    const cap = 150;
    if (this.spawnT <= 0) {
      const wave = 0.55 + 0.45 * Math.sin(this.t * 0.16);
      this.spawnT = Math.max(0.22, 0.95 - this.t * 0.0036) * (1.35 - wave * 0.6);
      const n = 1 + Math.floor(this.t / 70);
      for (let i = 0; i < n && this.mobs.length < cap; i++) {
        const u = this.rng.next();
        this.spawn(this.t > 45 && u < 0.1 + this.t / 2600 ? 'to' : this.t > 22 && u < 0.38 ? 'nhanh' : 'nho');
      }
    }
    if (this.t > 75 * (this.bosses + 1)) {
      this.bosses += 1;
      this.spawn('trum');
      this.fx('float', this.x, this.y - 170, { text: 'Trùm nhiễu tới!', tone: 'bad', size: 36 });
      this.sfx('boom', 0.7);
    }
  }

  /** Người dựng cảnh: cứ chừng 14 giây lại có một việc khác để làm, xen giữa các đợt quái thường. */
  private direct(dt: number): void {
    if (this.sweepT > 0) {
      this.sweepT -= dt;
      if (this.sweepT <= 0) {
        if (this.sweep >= 7) { const p = this.sweep * 5; this.addScore(p); this.fx('float', this.x, this.y - 78, { text: `Quét ${this.sweep} con! +${p}`, tone: 'gold', size: Math.min(34, 20 + this.sweep * 0.6) }); this.sfx('good', 1.2); }
        this.sweep = 0;
      }
    }
    if (this.t >= this.nextScene) {
      this.nextScene = this.t + 12.5 + this.rng.range(0, 3);
      this.scenes += 1;
      if (!this.bag.length) { this.bag = [...SCENES]; if (this.scenes > 1) for (let i = 3; i > 0; i--) { const j = this.rng.int(0, i + 1); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } }
      this.open(this.bag.shift() ?? 'tu');
    }
    if (this.cue) { this.cue.left -= dt; if (this.cue.left <= 0) { const q = this.cue; this.cue = null; this.rush(q.kind, q.a); } }
    if (this.drop) {
      this.drop.left -= dt;
      if (Math.hypot(this.drop.x - this.x, this.drop.y - this.y) < 34) { this.drop = null; this.strike(); } else if (this.drop.left <= 0) this.drop = null;
    }
  }

  private open(k: Scene): void {
    const a = this.rng.range(0, Math.PI * 2);
    if (k === 'tu') {
      this.drop = { x: this.x + Math.cos(a) * 330, y: this.y + Math.sin(a) * 210, left: 15 };
      this.fx('float', this.x, this.y - 120, { text: 'Có tụ sét, chạy tới nhặt!', tone: 'info', size: 26 });
      this.sfx('power', 0.8);
    } else if (k === 'vang') {
      const q = this.spawn('vang', this.x + Math.cos(a) * 340, this.y + Math.sin(a) * 215);
      q.life = 12;
      this.fx('float', this.x, this.y - 120, { text: 'Nhiễu vàng! Đuổi theo!', tone: 'gold', size: 28 });
      this.sfx('coin', 0.7);
    } else {
      // Tường chỉ tràn từ bốn phía chính cho dễ đọc
      const side = k === 'tuong' ? this.rng.int(0, 4) : 0;
      this.cue = { kind: k, a: k === 'tuong' ? (side * Math.PI) / 2 : a, left: WARN };
      this.fx('float', this.x, this.y - 120, { text: k === 'vay' ? 'Sắp bị vây, chạy ra kẽ hở!' : `Tường nhiễu ${['bên phải', 'bên dưới', 'bên trái', 'bên trên'][side]}!`, tone: 'bad', size: 28 });
      this.sfx('error', 0.7);
    }
  }

  /** Hết giờ báo trước thì bầy tràn ra. */
  private rush(kind: 'tuong' | 'vay', a: number): void {
    const n = Math.min(kind === 'vay' ? 26 : 17, (kind === 'vay' ? 15 : 9) + Math.floor(this.t / 25));
    const ux = Math.cos(a); const uy = Math.sin(a);
    if (kind === 'vay') {
      // Kẽ hở rộng một phần năm vòng, quay về hướng a
      for (let i = 0; i < n; i++) { const q = a + Math.PI * 0.2 + ((i + 0.5) / n) * Math.PI * 1.6; this.spawn('nho', this.x + Math.cos(q) * RING, this.y + Math.sin(q) * RING * 0.75); }
    } else {
      // Tường đi thẳng, thủng một lỗ đủ chui
      const flat = Math.abs(ux) < 0.5; const gap = this.rng.int(2, n - 3); const far = flat ? 330 : 520;
      for (let i = 0; i < n; i++) {
        if (i === gap || i === gap + 1) continue;
        const o = (i - (n - 1) / 2) * 46;
        const q = this.spawn('nhanh', this.x + ux * far - uy * o, this.y + uy * far + ux * o);
        q.go = { x: -ux, y: -uy, left: flat ? 3.2 : 4.6 };
      }
    }
    // Bầy vừa tràn ra thì quái thường nghỉ một nhịp
    this.spawnT += 2.4;
    this.fx('shake', 0, 0, { n: 5 });
    this.sfx('boom', 1.4);
  }

  /** Tụ sét: phóng vào mọi con trong tầm. */
  private strike(): void {
    const hit = this.mobs.filter((m) => m.hp > 0 && Math.hypot(m.x - this.x, m.y - this.y) < 330);
    this.fx('flash', 0, 0, { tone: 'info' });
    this.fx('ring', this.x, this.y, { tone: 'gold', n: 330 });
    this.hp = Math.min(100, this.hp + 15);
    this.fx('float', this.x, this.y - 90, { text: 'Tụ sét phóng điện! Hồi 15 máu', tone: 'gold', size: 30 });
    this.sfx('boom', 1.1);
    this.hitStop(4);
    for (const m of hit) {
      if (this.bolts.length < 14) this.bolts.push({ pts: [this.x, this.y, m.x, m.y], life: 0.32 });
      const d = Math.hypot(m.x - this.x, m.y - this.y) || 1;
      if (m.k !== 'trum') { m.kx = ((m.x - this.x) / d) * 260; m.ky = ((m.y - this.y) / d) * 260; }
      this.damage(m, (45 + this.t * 0.9) * this.power);
    }
  }

  private weapons(dt: number): void {
    const P = this.power;
    // R: công suất toả nhiệt đốt đều đặn
    if (this.gear.R) for (const m of this.mobs) if (Math.hypot(m.x - this.x, m.y - this.y) < this.aura + m.r) { m.burn += dt; if (m.burn > 0.3) { m.burn = 0; this.damage(m, (3.4 + this.gear.R * 2.3) * P); } }
    // L: vòng dây có quán tính, quay đều
    if (this.gear.L) {
      this.spin += dt * (2.5 + this.gear.L * 0.12);
      for (let i = 0; i < this.orbits; i++) { const o = this.orbit(i); for (const m of this.mobs) if (m.hit <= 0 && Math.hypot(m.x - o.x, m.y - o.y) < m.r + 17) { m.hit = 0.45; const d = Math.hypot(m.x - this.x, m.y - this.y) || 1; const k = m.k === 'trum' ? 20 : 210; m.kx = ((m.x - this.x) / d) * k; m.ky = ((m.y - this.y) / d) * k; this.damage(m, (9 + this.gear.L * 3.4) * P); } }
    }
    // C: nạp đầy rồi phóng, nhảy chuyền qua nhiều con
    if (this.gear.C) {
      this.charge += dt / Math.max(0.55, 1.15 - this.gear.C * 0.07);
      if (this.charge >= 1) {
        const near = this.mobs.filter((m) => m.hp > 0 && Math.hypot(m.x - this.x, m.y - this.y) < 250 + this.gear.C * 22).sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y));
        if (near.length) {
          this.charge = 0;
          let from = { x: this.x, y: this.y };
          let to: Mob | undefined = near[0];
          const seen = new Set<Mob>();
          const pts = [this.x, this.y];
          for (let i = 0; i < this.gear.C + 1 && to; i++) {
            seen.add(to);
            pts.push(to.x, to.y);
            from = to;
            this.damage(to, (12 + this.gear.C * 4) * P);
            to = this.mobs.filter((m) => m.hp > 0 && !seen.has(m) && Math.hypot(m.x - from.x, m.y - from.y) < 150).sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y))[0];
          }
          this.bolts.push({ pts, life: 0.18 });
          this.sfx('zap', 1.2 + this.rng.next() * 0.3);
        } else this.charge = 1;
      }
    }
    // L và C cùng có: cứ mỗi chu kì phát ra một vòng sóng
    if (this.osc) {
      this.beat += dt / this.T;
      if (this.beat >= 1) { this.beat -= 1; this.waves.push({ x: this.x, y: this.y, r: 20, to: 190 + this.gear.L * 16, dmg: (10 + this.gear.C * 5.5) * P, seen: new Set() }); this.sfx('whoosh', 0.8); }
    }
    for (const w of this.waves) {
      w.r += dt * 300;
      for (const m of this.mobs) if (!w.seen.has(m) && Math.abs(Math.hypot(m.x - w.x, m.y - w.y) - w.r) < m.r + 12) { w.seen.add(m); this.damage(m, w.dmg); }
    }
    this.waves = this.waves.filter((w) => w.r < w.to);
    for (const b of this.bolts) b.life -= dt;
    this.bolts = this.bolts.filter((b) => b.life > 0);
  }

  private crowd(dt: number): void {
    this.mobs = this.mobs.filter((m) => m.hp > 0);
    const grid = new Map<number, Mob[]>();
    const key = (x: number, y: number): number => Math.floor(x / 60) * 4099 + Math.floor(y / 60);
    for (const m of this.mobs) { const k = key(m.x, m.y); const g = grid.get(k); if (g) g.push(m); else grid.set(k, [m]); }
    for (const m of this.mobs) {
      m.flash = Math.max(0, m.flash - dt);
      m.hit = Math.max(0, m.hit - dt);
      m.ph += dt * 5;
      let dx = this.x - m.x;
      let dy = this.y - m.y;
      const d = Math.hypot(dx, dy) || 1;
      if (m.life !== undefined) {
        // Nhiễu vàng lượn quanh, thấy người tới gần thì né ra
        m.life -= dt;
        if (m.life <= 0) { m.hp = 0; this.fx('float', m.x, m.y - 20, { text: 'Trốn mất rồi', tone: 'info', size: 20 }); continue; }
        const out = clamp((300 - d) / 120, -1, 1); const s = Math.sin(m.ph * 0.23) > -0.3 ? 1 : -1;
        const vx = (-dx / d) * out * 0.9 - (dy / d) * s * 0.75; const vy = (-dy / d) * out * 0.9 + (dx / d) * s * 0.75; const l = Math.hypot(vx, vy) || 1;
        m.x += ((vx / l) * m.v + m.kx) * dt; m.y += ((vy / l) * m.v + m.ky) * dt;
        m.kx *= 1 - Math.min(1, dt * 5); m.ky *= 1 - Math.min(1, dt * 5);
        continue;
      }
      if (m.go) { m.go.left -= dt; if (m.go.left <= 0) m.go = undefined; }
      // Bị bỏ xa quá thì hiện lại phía trước mặt
      if (d > 820) { m.x = this.x + dx * 0.68; m.y = this.y + dy * 0.62; continue; }
      dx /= d;
      dy /= d;
      if (m.go) { dx = m.go.x * 1.2; dy = m.go.y * 1.2; }
      m.x += (dx * m.v + m.kx) * dt;
      m.y += (dy * m.v + m.ky) * dt;
      m.kx *= 1 - Math.min(1, dt * 5);
      m.ky *= 1 - Math.min(1, dt * 5);
      for (const o of grid.get(key(m.x, m.y)) ?? []) if (o !== m) { const ex = m.x - o.x; const ey = m.y - o.y; const e = Math.hypot(ex, ey); const r = (m.r + o.r) * 0.85; if (e < r && e > 0.01) { m.x += (ex / e) * (r - e) * 0.25; m.y += (ey / e) * (r - e) * 0.25; } }
      if (d < m.r + 15 && this.hurt <= 0) {
        this.hp -= m.dmg * (1 - this.gear.diot * 0.13);
        this.hurt = 0.5;
        this.fx('float', this.x, this.y - 40, { text: `−${Math.round(m.dmg * (1 - this.gear.diot * 0.13))}`, tone: 'bad', size: 24 });
        this.fx('shake', 0, 0, { n: 7 });
        this.sfx('hit');
        if (this.hp <= 0) { this.hp = 0; this.hud('hp', 0); this.end('Chìm trong nhiễu', [`Trụ được ${Math.floor(this.t)} giây, hạ ${this.kills} con`, 'Mẹo: có cả L lẫn C thì mạch dao động, cứ mỗi chu kì toả ra một vòng sóng'], false); return; }
      }
    }
  }

  private collect(dt: number): void {
    const range = 74 + this.gear.nam * 42;
    for (const g of this.gems) {
      const d = Math.hypot(g.x - this.x, g.y - this.y);
      if (d < range) g.pull = true;
      if (g.pull) { const v = 420 * dt; g.x += ((this.x - g.x) / (d || 1)) * Math.min(d, v); g.y += ((this.y - g.y) / (d || 1)) * Math.min(d, v); }
      if (d < 20) { this.xp += g.n; g.n = 0; if (this.tick % 2 === 0) this.sfx('coin', 1.1 + (this.xp / this.need) * 0.5); }
    }
    this.gems = this.gems.filter((g) => g.n > 0);
    if (this.gems.length > 220) this.gems.splice(0, this.gems.length - 220);
    if (this.xp >= this.need) { this.xp -= this.need; this.lv += 1; this.hud('lv', this.lv); this.levelUp(); }
  }

  private levelUp(): void {
    const pool = (Object.keys(GEAR) as WK[]).filter((k) => this.gear[k] < GEAR[k].max);
    const opts: WK[] = [];
    // Lần lên cấp đầu luôn có L để thấy mạch dao động sớm
    if (this.lv === 2) { opts.push('L'); pool.splice(pool.indexOf('L'), 1); }
    while (opts.length < 3 && pool.length) opts.push(pool.splice(this.rng.int(0, pool.length), 1)[0]);
    if (!opts.length) { this.hp = Math.min(100, this.hp + 30); return; }
    this.fx('ring', this.x, this.y, { tone: 'gold', n: 160 });
    this.ask(`Lên cấp ${this.lv}`, this.osc ? `Mạch LC đang dao động, chu kì ${this.T.toFixed(1).replace('.', ',')} giây` : 'Có cả L và C thì mạch sẽ dao động', opts.map((k) => ({ icon: GEAR[k].icon, title: `${GEAR[k].name}${this.gear[k] ? ` cấp ${this.gear[k] + 1}` : ''}`, desc: GEAR[k].desc(this.gear[k]) })), (i) => {
      const k = opts[i];
      const was = this.osc;
      this.gear[k] += 1;
      if (k === 'diot') this.hp = Math.min(100, this.hp + 25);
      if (!was && this.osc) { this.beat = 0.9; this.fx('float', this.x, this.y - 90, { text: 'Mạch LC dao động!', tone: 'gold', size: 36 }); this.sfx('win', 1.2); }
    });
  }

  debug(): Record<string, unknown> {
    return { hp: Math.ceil(clamp(this.hp, 0, 100)), lv: this.lv, kills: this.kills, mobs: this.mobs.length, gear: `R${this.gear.R}L${this.gear.L}C${this.gear.C}p${this.gear.pin}` };
  }
}
