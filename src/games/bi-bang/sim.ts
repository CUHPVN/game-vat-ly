import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const HOUSE = { x: 772, y: 290, r: [112, 74, 38] };
export const RINK = { x0: 30, x1: 936, y0: 150, y1: 430 };
export const START = { x: 96, y: 290 };
export const HOG = 430;
export const R = 17;
/** Gia tốc hãm trên băng thường, tính bằng px/s². Lực ma sát trượt không phụ thuộc tốc độ. */
export const BRAKE = 124;
export const VMIN = 220;
export const VMAX = 700;
export interface Stone { x: number; y: number; vx: number; vy: number; who: 0 | 1; spin: number; m: number; on: boolean }
/** Vùng băng khác thường: mu < 1 là băng bóng, mu > 1 là băng nhám. */
export interface Patch { x: number; y: number; w: number; h: number; mu: number }

/** Bi Đá Băng: ném bi lên băng, quét băng để giảm ma sát cho bi trượt xa hơn. */
export class BiBangSim extends Sim {
  stones: Stone[] = [];
  patches: Patch[] = [];
  mode: 'ngam' | 'truot' | 'may' | 'dem' = 'ngam';
  hearts = 3;
  round = 1;
  wins = 0;
  streak = 0;
  turn = 0;
  first: 0 | 1 = 1;
  ang = 0;
  power = 0;
  charging = false;
  spin = 1;
  clock = 12;
  breath = 100;
  breathMax = 100;
  heavy = 1;
  sweeping = false;
  wait = 0;
  cy = 290;
  outcome: { who: number; n: number; d: number } | null = null;
  /** Quãng đường bi đi thêm được nhờ quét. */
  extra = 0;
  private up = 1;
  private bumpT = 0;

  protected init(): void {
    this.hearts = 3;
    this.round = 1;
    this.wins = this.streak = 0;
    this.first = 1;
    this.breathMax = 100;
    this.heavy = 1;
    this.spin = 1;
    this.cy = 290;
    this.hud('hearts', '♥♥♥');
    this.newEnd();
  }

  get each(): number { return this.round >= 6 ? 4 : 3; }
  get who(): 0 | 1 { return (this.turn + this.first) % 2 === 0 ? 0 : 1; }
  get cur(): Stone | null { return this.stones[this.stones.length - 1] ?? null; }
  left(who: number): number { let n = 0; for (let i = this.turn; i < this.each * 2; i++) if ((i + this.first) % 2 === who) n += 1; return n; }

  private newEnd(): void {
    this.stones = [];
    this.turn = 0;
    this.outcome = null;
    this.patches = [];
    const n = this.round < 2 ? 0 : Math.min(3, 1 + Math.floor(this.round / 3));
    for (let i = 0; i < n; i++) this.patches.push({ x: 200 + i * 130 + this.rng.range(0, 50), y: this.rng.range(168, 300), w: this.rng.range(80, 120), h: this.rng.range(80, 116), mu: this.rng.next() < 0.5 ? 0.45 : 2.1 });
    this.hud('round', this.round);
    this.begin();
  }

  private begin(): void {
    this.hud('left', '●'.repeat(this.left(0)) || '–');
    this.power = 0;
    this.up = 1;
    this.charging = false;
    this.breath = this.breathMax;
    this.sweeping = false;
    if (this.turn >= this.each * 2) { this.count(); return; }
    this.mode = this.who === 0 ? 'ngam' : 'may';
    this.clock = 12;
    this.wait = 0.35;
  }

  muAt(x: number, y: number): number { return this.patches.find((p) => x > p.x && x < p.x + p.w && y > p.y && y < p.y + p.h)?.mu ?? 1; }
  speedOf(power: number): number { return VMIN + (VMAX - VMIN) * power; }
  /** Bi sẽ dừng ở đâu trên băng thường nếu không ai quét: s = v² / 2a. */
  get reach(): number { return this.speedOf(this.power) ** 2 / (2 * BRAKE); }

  /** Một nhịp trượt của một viên. */
  private slide(q: Stone, dt: number, swept: boolean): void {
    const v = Math.hypot(q.vx, q.vy);
    if (v <= 0) return;
    const a = BRAKE * this.muAt(q.x, q.y) * (swept ? 0.5 : 1);
    const nv = Math.max(0, v - a * dt);
    const ux = q.vx / v;
    const uy = q.vy / v;
    const curl = v > 20 ? q.spin * 8 * (swept ? 0.35 : 1) * dt : 0;
    q.vx = ux * nv - uy * curl;
    q.vy = uy * nv + ux * curl;
    if (nv === 0) q.vx = q.vy = 0;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
  }

  /** Chạy thử một cú ném khi sân trống, để biết bi dừng ở đâu hoặc qua mốc x ở độ cao nào. */
  trial(v: number, ang: number, spin: number, stopX = 1e9): { x: number; y: number; v: number } {
    const q: Stone = { x: START.x, y: START.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, who: 0, spin, m: 1, on: true };
    for (let i = 0; i < 700 && (q.vx || q.vy) && q.x < stopX; i++) this.slide(q, 1 / 60, false);
    return { x: q.x, y: q.y, v: Math.hypot(q.vx, q.vy) };
  }

  /** Tính cú ném hợp lí cho một bên: gần tâm nhất là bi đối thủ thì đánh bật, không thì đặt vào tâm. */
  plan(who: 0 | 1, spin: number): { v: number; ang: number } {
    const inside = this.stones.filter((q) => q.on && Math.hypot(q.x - HOUSE.x, q.y - HOUSE.y) < HOUSE.r[0] + R).sort((a, b) => Math.hypot(a.x - HOUSE.x, a.y - HOUSE.y) - Math.hypot(b.x - HOUSE.x, b.y - HOUSE.y));
    const foe = inside[0] && inside[0].who !== who ? inside[0] : null;
    const tx = foe ? foe.x : HOUSE.x;
    const ty = foe ? foe.y : HOUSE.y + (inside.length && inside[0].who === who ? (inside[0].y > HOUSE.y ? -40 : 40) : 0);
    let ang = Math.atan2(ty - START.y, tx - START.x);
    let v = Math.sqrt(2 * BRAKE * Math.hypot(tx - START.x, ty - START.y));
    for (let i = 0; i < 6; i++) {
      const r = this.trial(v, ang, spin);
      v *= Math.sqrt(clamp((tx - START.x) / Math.max(60, r.x - START.x), 0.5, 1.8));
      ang += Math.atan2(ty - this.trial(v, ang, spin, tx - 4).y, tx - START.x);
    }
    if (foe) {
      v = Math.min(VMAX, v + 120);
      for (let i = 0; i < 3; i++) ang += Math.atan2(ty - this.trial(v, ang, spin, tx - 4).y, tx - START.x);
    }
    return { v: clamp(v, VMIN, VMAX), ang: clamp(ang, -0.3, 0.3) };
  }

  private launch(who: 0 | 1, v: number, ang: number, spin: number): void {
    this.stones.push({ x: START.x, y: START.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, who, spin, m: who === 0 ? this.heavy : 1, on: true });
    this.mode = 'truot';
    this.wait = 0.4;
    this.extra = 0;
    this.sfx('whoosh', who ? 0.8 : 1);
  }

  protected step(dt: number, input: Input): void {
    this.bumpT = Math.max(0, this.bumpT - dt);
    if (input.usingPointer) this.cy = input.y; else this.cy = clamp(this.cy + input.moveY * 130 * dt, 150, 430);
    if (this.mode === 'ngam') this.aim(dt, input);
    else if (this.mode === 'may') {
      this.wait -= dt;
      if (this.wait <= 0) {
        const p = this.plan(1, this.rng.next() < 0.5 ? 1 : -1);
        const lv = Math.min(1, this.round / 9);
        const n = (): number => this.rng.range(-1, 1) + this.rng.range(-1, 1);
        this.launch(1, p.v * (1 + n() * (0.075 - lv * 0.055)), p.ang + n() * (0.045 - lv * 0.034), this.rng.next() < 0.5 ? 1 : -1);
      }
    } else if (this.mode === 'truot') this.run(dt, input);
    else {
      this.wait -= dt;
      if (this.wait <= 0) this.after();
    }
  }

  private aim(dt: number, input: Input): void {
    this.clock -= dt;
    this.wait = Math.max(0, this.wait - dt);
    const px = input.usingPointer ? Math.max(input.x, START.x + 160) : HOUSE.x;
    this.ang = clamp(Math.atan2(this.cy - START.y, px - START.x), -0.3, 0.3);
    if (input.altPressed) { this.spin = -this.spin; this.sfx('click', this.spin > 0 ? 1.2 : 0.9); }
    if (input.btnPressed && this.wait <= 0) this.charging = true;
    if (this.charging) {
      this.power += this.up * dt * 0.62;
      if (this.power >= 1) { this.power = 1; this.up = -1; }
      if (this.power <= 0) { this.power = 0; this.up = 1; }
      this.tone(160 + this.power * 320, 0.14);
      if (!input.btnDown) { this.tone(0, 0); this.launch(0, this.speedOf(this.power), this.ang, this.spin); return; }
    }
    if (this.clock <= 0) { this.fx('float', START.x + 60, 250, { text: 'Hết giờ, tuột tay!', tone: 'bad', size: 22 }); this.tone(0, 0); this.launch(0, VMIN, this.ang, this.spin); }
  }

  private run(dt: number, input: Input): void {
    const me = this.cur;
    this.wait = Math.max(0, this.wait - dt);
    // Phải nhả tay ra rồi bấm lại mới tính là quét
    this.sweeping = Boolean(me && me.on && me.who === 0 && this.wait <= 0 && input.btnDown && this.breath > 0 && Math.hypot(me.vx, me.vy) > 8);
    if (this.sweeping) {
      this.breath = Math.max(0, this.breath - 52 * dt);
      if (me) this.extra += (Math.hypot(me.vx, me.vy) * dt) / 2;
      if (this.tick % 7 === 0) this.sfx('tick', 1.6);
    }
    for (const q of this.stones) if (q.on) this.slide(q, dt, this.sweeping && q === me);
    this.collide();
    for (const q of this.stones) {
      if (!q.on) continue;
      if (q.y < RINK.y0 + R || q.y > RINK.y1 - R || q.x > RINK.x1 - R) { q.on = false; this.fx('burst', q.x, q.y, { tone: 'info', n: 10 }); this.sfx('land', 0.7); }
    }
    if (this.stones.some((q) => q.on && (q.vx || q.vy))) return;
    for (const q of this.stones) if (q.on && q.x < HOG) { q.on = false; this.fx('float', q.x, q.y - 26, { text: 'Chưa qua vạch, bỏ', tone: q.who ? 'info' : 'bad', size: 20 }); }
    if (me && me.on && me.who === 0 && this.extra > 25) this.fx('float', me.x - 60, me.y + 40, { text: `Quét thêm ${Math.round(this.extra / 10)} dm`, tone: 'info', size: 19 });
    if (me && me.on && me.who === 0) {
      const d = Math.hypot(me.x - HOUSE.x, me.y - HOUSE.y);
      if (d < HOUSE.r[2]) { this.addScore(30); this.fx('float', me.x, me.y - 30, { text: 'Trúng tâm! +30', tone: 'gold', size: 26 }); this.fx('ring', me.x, me.y, { tone: 'gold', n: 80 }); this.sfx('perfect'); } else if (d < HOUSE.r[0] + R) { this.addScore(10); this.fx('float', me.x, me.y - 30, { text: '+10', tone: 'good', size: 22 }); this.sfx('good'); }
    }
    if (me && me.on && me.who === 1 && Math.hypot(me.x - HOUSE.x, me.y - HOUSE.y) < HOUSE.r[1]) this.fx('float', me.x, me.y - 30, { text: 'Đội vàng vào vòng', tone: 'info', size: 20 });
    this.turn += 1;
    this.begin();
  }

  private collide(): void {
    const s = this.stones;
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) {
      const a = s[i]; const b = s[j];
      if (!a.on || !b.on) continue;
      const dx = b.x - a.x; const dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1;
      if (d >= R * 2) continue;
      const nx = dx / d; const ny = dy / d;
      const push = R * 2 - d;
      const w = a.m + b.m;
      a.x -= nx * push * (b.m / w); a.y -= ny * push * (b.m / w); b.x += nx * push * (a.m / w); b.y += ny * push * (a.m / w);
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel <= 0) continue;
      const J = (1.92 * rel) / (1 / a.m + 1 / b.m);
      a.vx -= (J / a.m) * nx; a.vy -= (J / a.m) * ny; b.vx += (J / b.m) * nx; b.vy += (J / b.m) * ny;
      if (rel > 30 && this.bumpT <= 0) { this.bumpT = 0.08; this.sfx('clank', 1.2); this.fx('burst', a.x + nx * R, a.y + ny * R, { tone: 'info', n: 8 }); this.fx('shake', 0, 0, { n: Math.min(8, rel / 40) }); }
    }
  }

  /** Luật bi đá: chỉ bên có viên gần tâm nhất ăn điểm, mỗi viên gần hơn viên tốt nhất của bên kia được tính. */
  tally(): { who: number; n: number; d: number } {
    const list = this.stones.filter((q) => q.on).map((q) => ({ who: q.who, d: Math.hypot(q.x - HOUSE.x, q.y - HOUSE.y) })).filter((q) => q.d < HOUSE.r[0] + R).sort((a, b) => a.d - b.d);
    if (!list.length) return { who: -1, n: 0, d: 0 };
    let n = 0;
    while (n < list.length && list[n].who === list[0].who) n += 1;
    return { who: list[0].who, n, d: list[n - 1].d };
  }

  private count(): void {
    this.mode = 'dem';
    this.wait = 1.9;
    const r = this.tally();
    this.outcome = r;
    if (r.who === 0) {
      this.wins += 1;
      this.streak += 1;
      const pts = Math.round(r.n * 100 * (1 + (this.streak - 1) * 0.25));
      this.addScore(pts);
      this.fx('float', HOUSE.x - 60, 210, { text: `Thắng ${r.n} viên! +${pts}`, tone: 'gold', size: 36 });
      this.sfx('win');
      this.first = 0;
    } else if (r.who === 1) {
      this.streak = 0;
      this.hearts -= 1;
      this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
      this.fx('float', HOUSE.x - 60, 210, { text: `Đội vàng ăn ${r.n} viên`, tone: 'bad', size: 32 });
      this.fx('shake', 0, 0, { n: 8 });
      this.sfx('hit');
      this.first = 1;
    } else this.fx('float', HOUSE.x - 60, 210, { text: 'Hoà, ném lại', tone: 'info', size: 28 });
  }

  private after(): void {
    const won = this.outcome?.who === 0;
    if (this.hearts <= 0) {
      this.end('Đội vàng thắng rồi', [`Thắng ${this.wins} ván`, 'Mẹo: ném hơi thiếu một chút rồi quét cho tới. Quá tay thì không có cách nào hãm lại'], this.wins >= 6);
      return;
    }
    this.round += 1;
    if (!won) { this.newEnd(); return; }
    this.ask(`Thắng ${this.wins} ván`, 'Ai thắng thì ván sau phải ném trước. Chọn một món', [
      { icon: '🧹', title: 'Chổi bền', desc: 'Quét được lâu hơn 40%' },
      { icon: '🪨', title: 'Bi nặng', desc: 'Bi của bạn nặng thêm 30%, đẩy bi kia văng xa hơn' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa năm mạng', disabled: this.hearts >= 5 },
    ], (i) => {
      if (i === 0) this.breathMax += 40; else if (i === 1) this.heavy += 0.3; else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
      this.newEnd();
    });
  }

  debug(): Record<string, unknown> {
    return { round: this.round, wins: this.wins, hearts: this.hearts, mode: this.mode, turn: this.turn };
  }
}
