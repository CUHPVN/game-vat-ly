import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

/** Mặt nước ở y = 0, càng sâu y càng lớn. */
export const TIP = { x: 480, y: -96 };
/** Cần câu là lò xo: kéo thêm 1 đơn vị thì lực tăng thêm K niutơn. 5 đơn vị vẽ là 1 cm. */
export const K = 0.5;
export const PX_CM = 5;
export interface Kind { name: string; from: number; to: number; w: number; calm: number; rage: number; pay: number; col: string; v: number }
export const KINDS: Kind[] = [
  { name: 'Cá rô', from: 60, to: 330, w: 34, calm: 7, rage: 17, pay: 20, col: '#F2A53A', v: 40 },
  { name: 'Cá chép', from: 200, to: 560, w: 48, calm: 10, rage: 25, pay: 45, col: '#E8604C', v: 50 },
  { name: 'Cá trê', from: 420, to: 820, w: 60, calm: 13, rage: 32, pay: 80, col: '#6D6A86', v: 42 },
  { name: 'Cá mú', from: 640, to: 1100, w: 76, calm: 16, rage: 39, pay: 140, col: '#3F9E86', v: 55 },
  { name: 'Cá kiếm', from: 900, to: 1500, w: 100, calm: 19, rage: 48, pay: 240, col: '#3C74C8', v: 90 },
  { name: 'Cá thần', from: 1250, to: 1800, w: 120, calm: 23, rage: 58, pay: 420, col: '#D9B23A', v: 60 },
];
export interface Fish { k: number; x: number; y: number; dir: number; ph: number }

/** Cần Câu Lò Xo: lực căng tỉ lệ với độ giãn. Cá vùng thì nhả, cá mệt thì cuộn. */
export class CauCaSim extends Sim {
  phase2: 'tha' | 'keo' | 'len' = 'tha';
  x = 480;
  y = 0;
  /** Chiều dài dây đã nhả ra. */
  L = 60;
  vy = 0;
  vx = 0;
  /** Lực căng dây, tính bằng niutơn. */
  F = 0;
  limit = 34;
  depth = 520;
  reel = 185;
  fish: Fish[] = [];
  hooked: Fish | null = null;
  rage = false;
  mood = 0;
  slack = 0;
  strain = 0;
  time = 75;
  lines = 3;
  caught = 0;
  wait = 0;
  combo = 0;

  protected init(): void {
    this.phase2 = 'tha';
    this.x = 480;
    this.y = 0;
    this.L = 60;
    this.vy = this.vx = this.F = 0;
    this.limit = 34;
    this.depth = 520;
    this.reel = 185;
    this.fish = [];
    this.hooked = null;
    this.rage = false;
    this.mood = this.slack = this.strain = this.wait = 0;
    this.time = 75;
    this.lines = 3;
    this.caught = this.combo = 0;
    for (let i = 0; i < 34; i++) this.stock(true);
    this.show();
  }

  get mult(): number { return Math.min(4, 1 + Math.floor(this.combo / 3)); }
  /** Độ giãn của cần, tính bằng cm. */
  get stretch(): number { return this.F / K / PX_CM; }

  private show(): void {
    this.hud('time', `${Math.max(0, Math.ceil(this.time))} giây`);
    this.hud('lines', '♥'.repeat(Math.max(0, this.lines)));
    this.hud('caught', this.caught);
    this.hud('combo', `x${this.mult}`);
  }

  private stock(any = false): void {
    const reach = this.depth + 260;
    const pool = KINDS.map((_, i) => i).filter((i) => KINDS[i].from < reach);
    const k = pool[this.rng.int(0, pool.length)];
    const q = KINDS[k];
    const dir = this.rng.next() < 0.5 ? 1 : -1;
    this.fish.push({ k, x: any ? this.rng.range(80, 880) : dir > 0 ? -90 : 1050, y: this.rng.range(q.from, Math.min(q.to, reach)), dir, ph: this.rng.range(0, 6) });
  }

  protected step(dt: number, input: Input): void {
    this.time -= dt;
    for (const f of this.fish) {
      f.ph += dt;
      if (f === this.hooked) continue;
      f.x += f.dir * KINDS[f.k].v * dt;
      if (f.x < 40 && f.dir < 0) f.dir = 1;
      if (f.x > 920 && f.dir > 0) f.dir = -1;
    }
    while (this.fish.length < 34) this.stock();
    if (this.phase2 === 'tha') this.sink(dt, input);
    else if (this.phase2 === 'keo') this.fight(dt, input);
    else {
      this.wait -= dt;
      this.y += (0 - this.y) * Math.min(1, dt * 5);
      this.F *= 1 - Math.min(1, dt * 6);
      if (this.wait <= 0) { this.phase2 = 'tha'; this.y = 0; this.L = 60; this.vy = this.vx = this.F = 0; this.x = 480; }
    }
    this.show();
    if (this.time <= 0 && this.phase === 'playing') this.finish('Trời tối rồi');
  }

  /** Thả lưỡi câu: rê ngang để lái, giữ thì lưỡi câu nhích lên, nhả thì chìm xuống. */
  private sink(dt: number, input: Input): void {
    const want = input.usingPointer ? input.x : this.x + input.moveX * 200;
    this.x += clamp(want - this.x, -300 * dt, 300 * dt);
    this.x = clamp(this.x, 50, 910);
    this.y = input.btnDown ? Math.max(0, this.y - 150 * dt) : Math.min(this.depth, this.y + 290 * dt);
    this.L = Math.hypot(this.x - TIP.x, this.y - TIP.y);
    for (const f of this.fish) {
      const q = KINDS[f.k];
      if (Math.abs(f.x + f.dir * q.w * 0.35 - this.x) > q.w * 0.42 + 9 || Math.abs(f.y - this.y) > q.w * 0.3 + 11) continue;
      this.hooked = f;
      this.phase2 = 'keo';
      this.rage = true;
      this.mood = 0.8;
      this.slack = this.strain = 0;
      this.x = f.x;
      this.y = f.y;
      this.vx = this.vy = 0;
      this.L = Math.hypot(this.x - TIP.x, this.y - TIP.y) - 10;
      this.fx('float', f.x, f.y - 50, { text: `${q.name} cắn câu!`, tone: 'info', size: 26 });
      this.fx('burst', f.x, f.y, { tone: 'info', n: 14 });
      this.sfx('pickup');
      return;
    }
  }

  private fight(dt: number, input: Input): void {
    const f = this.hooked;
    if (!f) return;
    const q = KINDS[f.k];
    this.mood -= dt;
    if (this.mood <= 0) {
      this.rage = !this.rage;
      this.mood = this.rage ? this.rng.range(0.6, 1.1) : this.rng.range(1.2, 2.2);
      if (this.rage) this.sfx('whoosh', 0.7);
    }
    // Cá nặng nên đáp lại chậm, dây lại co giãn được: vừa kéo vừa nhún như vật treo lò xo
    const n = 4;
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const dx = this.x - TIP.x;
      const dy = this.y - TIP.y;
      const d = Math.hypot(dx, dy) || 1;
      this.F = Math.max(0, d - this.L) * K;
      const pull = this.rage ? q.rage : q.calm;
      const m = 0.016 + q.w * 0.00012;
      const ay = (pull * 0.92 - (this.F * dy) / d - 0.075 * this.vy) / m;
      const ax = (Math.sin(f.ph * 1.3) * pull * 0.45 - (this.F * dx) / d - 0.075 * this.vx) / m;
      this.vy += ay * h;
      this.vx += ax * h;
      this.y += this.vy * h;
      this.x = clamp(this.x + this.vx * h, 50, 910);
      if (input.btnDown) this.L -= this.reel * (1 - 0.55 * Math.min(1, this.F / this.limit)) * h;
      else if (this.F > this.limit * 0.35) this.L += (this.F - this.limit * 0.35) * 9 * h;
      this.L = Math.max(40, this.L);
    }
    f.x = this.x;
    f.y = this.y;
    f.dir = this.vx > 0 ? 1 : -1;
    this.tone(90 + this.F * 9, input.btnDown ? 0.03 : 0.012);
    if (this.F > this.limit) {
      this.strain += dt / 0.28;
      if (this.tick % 5 === 0) this.sfx('tick', 1.8);
      if (this.strain >= 1) { this.miss('Đứt dây!', true); return; }
    } else this.strain = Math.max(0, this.strain - dt * 1.6);
    if (this.F < 3) { this.slack += dt; if (this.slack > 1.1) { this.miss('Dây chùng, cá tuột!', false); return; } } else this.slack = Math.max(0, this.slack - dt * 2);
    if (this.y > this.depth + 380) { this.miss('Cá lặn mất!', false); return; }
    if (this.y < 26) this.land(f);
  }

  private land(f: Fish): void {
    const q = KINDS[f.k];
    this.combo += 1;
    this.caught += 1;
    const pts = q.pay * this.mult;
    this.addScore(pts);
    this.time = Math.min(90, this.time + 6 + f.k * 1.5);
    this.fx('float', this.x, -30, { text: `${q.name}! +${pts}`, tone: 'gold', size: 32 });
    this.fx('burst', this.x, 0, { tone: 'gold', n: 24 });
    this.sfx('win');
    this.tone(0, 0);
    this.fish = this.fish.filter((o) => o !== f);
    this.away(0.8);
    if (this.caught % 3 === 0) this.ask('Ghé tiệm đồ câu', `Đã câu ${this.caught} con`, [
      { icon: '🎣', title: 'Cần cứng', desc: `Chịu tới ${this.limit + 8} N mới đứt dây` },
      { icon: '🧵', title: 'Dây dài', desc: 'Thả sâu thêm 26 m, có cá to hơn', disabled: this.depth >= 1700 },
      { icon: '⚙️', title: 'Tay quay nhanh', desc: 'Cuộn dây nhanh hơn 18%' },
    ], (i) => {
      if (i === 0) this.limit += 8;
      else if (i === 1) this.depth = Math.min(1700, this.depth + 260);
      else this.reel *= 1.18;
    });
  }

  private away(t: number): void {
    this.hooked = null;
    this.phase2 = 'len';
    this.wait = t;
  }

  private miss(text: string, snap: boolean): void {
    this.combo = 0;
    this.fx('float', this.x, this.y - 40, { text, tone: 'bad', size: 28 });
    this.fx('shake', 0, 0, { n: snap ? 9 : 4 });
    this.sfx(snap ? 'boom' : 'error');
    this.tone(0, 0);
    this.away(0.9);
    if (!snap) return;
    this.lines -= 1;
    this.show();
    if (this.lines <= 0) this.finish('Hết dây câu');
  }

  private finish(why: string): void {
    this.end(why, [`Câu được ${this.caught} con cá`, 'Mẹo: cá vùng thì nhả tay cho cần duỗi ra, cá mệt thì cuộn thật nhanh'], this.caught >= 12);
  }

  debug(): Record<string, unknown> {
    return { caught: this.caught, lines: this.lines, time: Math.round(this.time), F: +this.F.toFixed(1), limit: this.limit, mode: this.phase2, y: Math.round(this.y) };
  }
}
