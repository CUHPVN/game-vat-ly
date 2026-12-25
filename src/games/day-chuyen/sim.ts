import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

/** fert: U-238, phải nuốt một neutron rồi mới thành hạt tách được. gold: hạt giàu. xe: sau khi tách để lại xenon nuốt neutron. */
export interface Core { x: number; y: number; vx: number; vy: number; dead: boolean; a: number; t: number; fert?: boolean; gold?: boolean; xe?: number }
/** Thông số một ca trong chế độ nhà máy. */
export interface Plant {
  secs: number; cores: number; feed: number; value: number; gold: number; slow: number; third: number; bounce: number; chain: number;
  reach: number; trap: number; regen: number; cool: number; auto: number; seeds: number; xenon: number; fert: number; fast: number; flow: number; rods: number;
}
export interface Rod { x: number; y: number; vx: number; vy: number; r: number }
export interface Neutron { x: number; y: number; vx: number; vy: number; life: number; gen: number; hop?: number }
export const BOX = { l: 40, r: 920, t: 72, b: 458 };
const NR = 12;

/** Nổ Dây Chuyền: gom hạt nhân lại rồi thả neutron. Dày thì phản ứng tự chạy, thưa thì tắt dần. */
export class DayChuyenSim extends Sim {
  x = 480; y = 265;
  cores: Core[] = [];
  rods: Rod[] = [];
  neutrons: Neutron[] = [];
  mode: 'gom' | 'no' = 'gom';
  /** Năng lượng của bẫy gom, tính bằng giây. */
  trap = 2.8;
  trapMax = 2.8;
  reach = 200;
  pulling = false;
  slow = 1;
  split = 0;
  need = 8;
  round = 1;
  left = 14;
  hearts = 4;
  streak = 0;
  total = 0;
  /** Số phân hạch của từng thế hệ. */
  gens: number[] = [];
  /** Chế độ nhà máy: hạt được nạp liên tục, phản ứng gối nhau, không có thua, chỉ có hết ca. */
  plant: Plant | null = null;
  energy = 0;
  /** Nhiệt độ lò, tới 1 thì lò tự dập một lúc. */
  heat = 0;
  scram = 0;
  deepest = 0;
  private feedT = 0;
  private autoT = 0;
  private wait = 0;
  private pause = 0;
  private armed = false;

  protected init(): void {
    this.x = 480; this.y = 265;
    this.trapMax = 2.8; this.reach = 200; this.slow = 1; this.seed0 = 5;
    this.round = 1; this.hearts = 4;
    this.streak = this.total = this.pause = 0;
    if (this.plant) { this.openShift(this.plant); return; }
    this.deal();
    this.hud('hearts', '♥♥♥♥'); this.hud('combo', 'x1'); this.hud('round', 1);
  }
  /** Mỗi lần bấm thả ra mấy neutron mồi. */
  seed0 = 5;

  get mult(): number { return 1 + Math.min(4, Math.floor(this.streak / 2)); }
  get catchR(): number { return NR + 2 + (this.slow - 1) * 12; }
  /** Hệ số nhân neutron k: trung bình mỗi phân hạch gây ra mấy phân hạch kế tiếp. */
  get k(): number {
    let a = 0; let b = 0;
    for (let i = 1; i < this.gens.length; i++) { a += this.gens[i] ?? 0; b += this.gens[i - 1] ?? 0; }
    return b ? a / b : 0;
  }

  private openShift(p: Plant): void {
    this.reach = p.reach; this.trapMax = this.trap = p.trap; this.slow = p.slow; this.seed0 = p.seeds;
    this.cores = []; this.rods = []; this.neutrons = []; this.gens = [];
    this.mode = 'gom'; this.split = 0; this.need = 1; this.left = p.secs;
    this.energy = this.heat = this.scram = this.deepest = this.feedT = this.wait = 0; this.autoT = p.auto;
    this.pulling = this.armed = false;
    for (let i = 0; i < p.cores * 0.7; i++) this.feed(p);
    for (let i = 0; i < p.rods; i++) { const a = this.rng.range(0, 6.28); this.rods.push({ x: this.rng.range(BOX.l + 60, BOX.r - 60), y: this.rng.range(BOX.t + 60, BOX.b - 60), vx: Math.cos(a) * 24, vy: Math.sin(a) * 24, r: 15 }); }
    this.hud('energy', 0); this.hud('left', `${Math.ceil(p.secs)} s`); this.hud('chain', 0);
  }
  private feed(p: Plant): void {
    const a = this.rng.range(0, 6.28); const v = this.rng.range(16, 36);
    this.cores.push({ x: this.rng.range(BOX.l + 20, BOX.r - 20), y: this.rng.range(BOX.t + 20, BOX.b - 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v, dead: false, a: this.rng.range(0, 3), t: 0, fert: this.rng.next() < p.fert, gold: this.rng.next() < p.gold });
  }
  /** Chỗ đông hạt nhất, cho máy tự mồi. */
  private crowd(): { x: number; y: number } {
    let best = { x: 480, y: 265 }; let top = -1;
    for (const c of this.cores) { if (c.dead) continue; let k = 0; for (const o of this.cores) if (!o.dead && Math.hypot(o.x - c.x, o.y - c.y) < 90) k += 1; if (k > top) { top = k; best = c; } }
    return best;
  }
  private plantStep(p: Plant, dt: number, input: Input): void {
    this.left -= dt;
    this.hud('left', `${Math.max(0, Math.ceil(this.left))} s`);
    if (this.left <= 0) { this.setScore(this.energy); this.end('Hết ca trực', [`Tách ${this.total} hạt nhân, chuỗi dài nhất ${this.deepest} đời`]); return; }
    this.heat = Math.max(0, this.heat - p.cool * dt);
    this.wait = Math.max(0, this.wait - dt);
    if (this.scram > 0) { this.scram -= dt; if (this.scram <= 0) this.sfx('power'); }
    this.cores = this.cores.filter((c) => !c.dead || c.t < (c.xe ? 3.2 : 1.2));
    this.feedT += p.feed * dt;
    while (this.feedT >= 1) { this.feedT -= 1; if (this.cores.filter((c) => !c.dead).length < p.cores) this.feed(p); }
    this.pulling = input.btnDown && this.trap > 0 && this.scram <= 0;
    if (this.pulling) this.trap = Math.max(0, this.trap - dt); else this.trap = Math.min(this.trapMax, this.trap + p.regen * dt);
    this.drift(dt);
    if (p.flow) for (const c of this.cores) if (!c.dead) c.vx += Math.sin(this.t * 0.7) * p.flow * dt;
    if (input.btnPressed) this.armed = true;
    if (this.armed && this.scram <= 0 && (!input.btnDown || this.trap <= 0)) { this.armed = false; if (this.wait <= 0) this.fire(this.x, this.y); }
    if (p.auto > 0 && this.scram <= 0) { this.autoT -= dt; if (this.autoT <= 0) { this.autoT = p.auto; const q = this.crowd(); this.fire(q.x, q.y); } }
    this.react(dt);
    this.hud('energy', this.energy < 1e6 ? Math.round(this.energy).toLocaleString('vi-VN') : `${vn(this.energy / 1e6, 2)} tr`);
  }
  private fire(x: number, y: number): void {
    this.wait = 0.5;
    const a0 = this.rng.range(0, 6.28);
    for (let i = 0; i < this.seed0; i++) this.emit(x, y, a0 + (i / this.seed0) * 6.283, 0);
    this.fx('ring', x, y, { n: 70, tone: 'gold' });
    this.sfx('zap', 0.9);
  }

  private deal(): void {
    const n = Math.min(64, 24 + this.round * 2);
    this.cores = []; this.rods = []; this.neutrons = [];
    for (let i = 0; i < n; i++) {
      const a = this.rng.range(0, 6.28); const v = this.rng.range(14, 30 + this.round);
      this.cores.push({ x: this.rng.range(BOX.l + 20, BOX.r - 20), y: this.rng.range(BOX.t + 20, BOX.b - 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v, dead: false, a: this.rng.range(0, 3), t: 0 });
    }
    const m = this.round < 3 ? 0 : Math.min(7, Math.floor((this.round - 1) / 2) + 1);
    for (let i = 0; i < m; i++) { const a = this.rng.range(0, 6.28); this.rods.push({ x: this.rng.range(BOX.l + 60, BOX.r - 60), y: this.rng.range(BOX.t + 60, BOX.b - 60), vx: Math.cos(a) * 24, vy: Math.sin(a) * 24, r: 15 }); }
    this.need = Math.round(n * Math.min(0.62, 0.27 + this.round * 0.024));
    this.mode = 'gom'; this.split = 0; this.gens = []; this.trap = this.trapMax; this.left = 14; this.pulling = this.armed = false;
    this.hud('split', `0/${this.need}`); this.hud('k', '–');
  }

  private aimAt(dt: number, input: Input): void {
    if (input.moveX || input.moveY) { this.x += input.moveX * 420 * dt; this.y += input.moveY * 420 * dt; } else if (input.usingPointer) { this.x = input.x; this.y = input.y; }
    this.x = clamp(this.x, BOX.l, BOX.r); this.y = clamp(this.y, BOX.t, BOX.b);
  }

  protected step(dt: number, input: Input): void {
    if (this.plant) { this.aimAt(dt, input); this.plantStep(this.plant, dt, input); return; }
    if (this.pause > 0) { this.pause -= dt; this.drift(dt); if (this.pause <= 0) this.judge(); return; }
    this.aimAt(dt, input);
    this.pulling = input.btnDown && this.trap > 0;
    if (this.pulling) this.trap = Math.max(0, this.trap - dt);
    this.drift(dt);
    if (this.mode === 'gom') {
      this.left -= dt;
      if (input.btnPressed) this.armed = true;
      if ((this.armed && !input.btnDown) || (this.armed && this.trap <= 0)) this.ignite();
      else if (this.left <= 0) { this.lose('Hết giờ!'); if (this.phase === 'playing') this.deal(); }
      return;
    }
    this.react(dt);
    if (!this.neutrons.length) { this.pause = 0.85; this.pulling = false; }
  }

  private ignite(): void {
    this.mode = 'no'; this.armed = false;
    const a0 = this.rng.range(0, 6.28);
    for (let i = 0; i < this.seed0; i++) this.emit(this.x, this.y, a0 + (i / this.seed0) * 6.283, 0);
    this.fx('ring', this.x, this.y, { n: 70, tone: 'gold' }); this.fx('shake', 0, 0, { n: 4 });
    this.sfx('zap', 0.9);
  }

  private emit(x: number, y: number, a: number, gen: number): void {
    const v = (330 * (this.plant?.fast ?? 1)) / this.slow;
    if (this.neutrons.length > 900) return;
    this.neutrons.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.78 * this.slow, gen, hop: this.plant?.bounce ?? 0 });
  }

  private drift(dt: number): void {
    const go = (q: { x: number; y: number; vx: number; vy: number }, pull: number, r: number): void => {
      if (this.pulling) {
        const dx = this.x - q.x; const dy = this.y - q.y; const d = Math.hypot(dx, dy) || 1;
        if (d < this.reach) { const f = pull * (0.35 + 0.65 * (1 - d / this.reach)); q.vx += (dx / d) * f * dt; q.vy += (dy / d) * f * dt; q.vx *= 1 - 1.9 * dt; q.vy *= 1 - 1.9 * dt; }
      }
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.x < BOX.l + r || q.x > BOX.r - r) { q.x = clamp(q.x, BOX.l + r, BOX.r - r); q.vx *= -1; }
      if (q.y < BOX.t + r || q.y > BOX.b - r) { q.y = clamp(q.y, BOX.t + r, BOX.b - r); q.vy *= -1; }
    };
    for (const c of this.cores) if (!c.dead) go(c, 820, NR); else c.t += dt;
    for (const r of this.rods) go(r, 70, r.r);
    // Hạt nhân không chồng lên nhau được
    const live = this.cores.filter((c) => !c.dead);
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i]; const b = live[j]; const dx = b.x - a.x; const dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; const o = NR * 2.5 - d;
      if (o <= 0) continue;
      const k = (o / d) * 0.5; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k;
      const s = (o / d) * 1.6; a.vx -= dx * s; a.vy -= dy * s; b.vx += dx * s; b.vy += dy * s;
    }
  }

  private react(dt: number): void {
    const born: [number, number, number][] = [];
    for (const n of this.neutrons) {
      n.x += n.vx * dt; n.y += n.vy * dt; n.life -= dt;
      if (n.x < BOX.l || n.x > BOX.r || n.y < BOX.t || n.y > BOX.b) {
        // Vỏ phản xạ hắt neutron trở lại lò
        if (n.hop) { n.hop -= 1; n.life += 0.25; if (n.x < BOX.l || n.x > BOX.r) n.vx *= -1; else n.vy *= -1; n.x = clamp(n.x, BOX.l + 1, BOX.r - 1); n.y = clamp(n.y, BOX.t + 1, BOX.b - 1); } else n.life = 0;
      }
      if (this.plant?.xenon) { const xe = this.cores.find((q) => q.dead && q.xe && q.t > 0.25 && Math.hypot(q.x - n.x, q.y - n.y) < 13); if (xe) { n.life = 0; xe.xe = 0; xe.t = 9; continue; } }
      if (this.rods.some((r) => Math.hypot(r.x - n.x, r.y - n.y) < r.r + 3)) { n.life = 0; this.fx('burst', n.x, n.y, { tone: 'info', n: 3 }); continue; }
      const c = this.cores.find((q) => !q.dead && Math.hypot(q.x - n.x, q.y - n.y) < this.catchR);
      if (!c || n.life <= 0) continue;
      if (c.fert) { n.life = 0; c.fert = false; this.fx('burst', c.x, c.y, { tone: 'info', n: 4 }); this.sfx('tick', 1.4); continue; }
      n.life = 0; c.dead = true; c.t = 0; c.a = Math.atan2(n.vy, n.vx);
      this.split += 1; this.total += 1;
      this.gens[n.gen] = (this.gens[n.gen] ?? 0) + 1;
      if (this.plant) {
        const p = this.plant;
        const e = p.value * (1 + n.gen * p.chain) * (c.gold ? 10 : 1);
        this.energy += e; this.deepest = Math.max(this.deepest, n.gen + 1); this.hud('chain', this.deepest);
        if (this.rng.next() < p.xenon) c.xe = 1;
        this.heat += 0.011;
        this.fx('burst', c.x, c.y, { tone: c.gold ? 'gold' : 'good', n: c.gold ? 14 : 5 });
        if (c.gold) this.fx('float', c.x, c.y - 18, { text: 'Hạt giàu ×10', tone: 'gold', size: 19 });
        this.sfx('coin', 0.7 + Math.min(1.2, n.gen * 0.1));
        if (this.heat >= 1 && this.scram <= 0) { this.scram = 3; this.heat = 0.6; this.neutrons = []; this.fx('float', 480, 230, { text: 'Quá nóng! Lò tự dập 3 giây', tone: 'bad', size: 30 }); this.fx('shake', 0, 0, { n: 9 }); this.sfx('error', 0.6); return; }
        born.push([c.x, c.y, n.gen + 1]);
        continue;
      }
      const pts = (3 + n.gen) * this.mult;
      this.addScore(pts);
      this.hud('split', `${this.split}/${this.need}`);
      this.hud('k', this.k.toFixed(1).replace('.', ','));
      this.fx('burst', c.x, c.y, { tone: 'gold', n: 9 });
      if (this.split === this.need) { this.fx('float', c.x, c.y - 24, { text: 'Đủ điện rồi!', tone: 'good', size: 28 }); this.sfx('perfect'); } else this.sfx('coin', 0.7 + Math.min(1.2, n.gen * 0.12));
      if (n.gen % 3 === 2) this.fx('float', c.x, c.y - 18, { text: `đời ${n.gen + 1}`, tone: 'info', size: 16 });
      born.push([c.x, c.y, n.gen + 1]);
    }
    this.neutrons = this.neutrons.filter((n) => n.life > 0);
    // Mỗi phân hạch bắn ra 2 tới 3 neutron mới
    for (const [x, y, g] of born) { const m = this.rng.next() < (this.plant ? 1 - this.plant.third : 0.5) ? 2 : 3; const a = this.rng.range(0, 6.28); for (let i = 0; i < m; i++) this.emit(x, y, a + (i / m) * 6.283, g); }
  }

  private judge(): void {
    if (this.split >= this.need) {
      const over = this.split - this.need;
      const clean = this.split >= this.cores.length * 0.85;
      const pts = (30 + over * 8 + (clean ? 100 : 0)) * this.mult;
      this.streak += 1;
      this.addScore(pts);
      this.hud('combo', `x${this.mult}`);
      this.fx('float', 480, 230, { text: `${clean ? 'Sạch bách!' : 'Sáng cả thành phố!'} +${pts}`, tone: 'gold', size: 32 });
      this.sfx('win');
      this.round += 1;
      this.hud('round', this.round);
      if (this.round % 3 === 1) { this.levelUp(); return; }
      this.deal();
      return;
    }
    this.lose(`Thiếu ${this.need - this.split} hạt, phản ứng tắt dần`);
    if (this.phase === 'playing') this.deal();
  }

  private lose(why: string): void {
    this.hearts -= 1; this.streak = 0;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts))); this.hud('combo', 'x1');
    this.fx('float', 480, 230, { text: why, tone: 'bad', size: 28 }); this.fx('shake', 0, 0, { n: 8 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Thành phố mất điện', [`Qua ${this.round - 1} lượt, tách ${this.total} hạt nhân`, 'Mẹo: giữ chuột ở chỗ đông hạt, chờ chúng dồn lại rồi mới thả'], this.round > 8);
  }

  private levelUp(): void {
    this.ask(`Qua ${this.round - 1} lượt`, 'Lần tới cần nhiều điện hơn. Lấy một món', [
      { icon: '💧', title: 'Nước làm chậm', desc: 'Neutron bay chậm lại, dễ bị hạt nhân bắt hơn' },
      { icon: '🧲', title: 'Bẫy mạnh', desc: 'Gom rộng hơn và lâu hơn' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 },
    ], (i) => { if (i === 0) this.slow += 0.16; else if (i === 1) { this.reach += 34; this.trapMax += 0.4; } else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); } this.deal(); });
  }

  debug(): Record<string, unknown> {
    return { round: this.round, hearts: this.hearts, total: this.total, split: this.split, need: this.need, k: +this.k.toFixed(2) };
  }
}
