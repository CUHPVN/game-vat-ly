import { Sim } from '../../core/sim';
import { type ChoiceOption, clamp, type Input } from '../../core/types';

export const TX = 480;
export const TY = 282;
/** Vòng tần số quanh ăng-ten: con trỏ càng xa thì f càng lớn. */
export const RING0 = 56;
export const RING1 = 206;
const F0 = 200;
const F1 = 850;
export const BANDS = [0.08, 0.29, 0.5, 0.71, 0.92];
/** vang: pha lê vàng bay vòng quanh, tần số riêng trôi dần, phá được thì tháp phát ra mọi hướng một lúc. */
export type CrysKind = 'thuong' | 'cao-su' | 'phat-song' | 'trum' | 'vang';
export interface Crystal { id: number; kind: CrysKind; band: number; u: number; x: number; y: number; v: number; r: number; hp: number; vib: number; q: number; shot: number; resp: number; dead: boolean; a: number; life: number }
export interface Wave { x: number; y: number; vx: number; vy: number; u: number; band: number; done: boolean }

export const toHz = (u: number): number => F0 + (F1 - F0) * u;

/** Phát đúng tần số riêng thì pha lê rung mạnh dần rồi vỡ; lệch tần số thì gần như vô hại. */
export class CongHuongSim extends Sim {
  crystals: Crystal[] = [];
  waves: Wave[] = [];
  u = 0.5;
  angle = 0;
  shield = false;
  hp = 6;
  wave = 0;
  q = 7;
  power = 1;
  chain = 105;
  cone = 0.24;
  /** Tầm phủ sóng của ăng-ten. */
  range = 300;
  autotune = 0;
  /** Còn phát ra mọi hướng được bao lâu. */
  omni = 0;
  target: Crystal | null = null;
  kills = 0;
  blocked = 0;
  bestCombo = 0;
  combo = 0;
  private comboT = 0;
  private queue: { at: number; kind: CrysKind; band: number; a: number }[] = [];
  private waveT = 0;
  private nextId = 1;
  private pops: { c: Crystal; at: number }[] = [];

  protected init(): void {
    this.crystals = [];
    this.waves = [];
    this.pops = [];
    this.hp = 6;
    this.wave = this.kills = this.blocked = this.combo = this.bestCombo = 0;
    this.q = 7;
    this.power = 1;
    this.chain = 105;
    this.cone = 0.24;
    this.range = 300;
    this.autotune = this.omni = 0;
    this.u = 0.5;
    this.angle = 0;
    this.nextId = 1;
    this.nextWave();
  }

  /** I/Imax của mạch RLC nối tiếp; Q càng lớn (R càng nhỏ) thì đỉnh càng nhọn. */
  static response(u: number, u0: number, q: number): number {
    const k = toHz(u) / toHz(u0);
    return 1 / Math.sqrt(1 + (q * (k - 1 / k)) ** 2);
  }

  private nextWave(): void {
    this.wave += 1;
    this.waveT = 0;
    const w = this.wave;
    this.queue = [];
    // Kẻ phát sóng tăng dần từng con, để đợt 2 chỉ là buổi tập dùng bẫy
    let shooters = Math.max(w === 2 ? 1 : 0, w - 2);
    const groups = 4 + w;
    const nBands = Math.min(5, 2 + Math.floor((w + 1) / 2));
    const pool = [0, 4, 2, 1, 3].slice(0, nBands);
    for (let g = 0; g < groups; g++) {
      // Mỗi cụm cùng một tần số riêng, để mồi nổ dây chuyền.
      const band = pool[this.rng.int(0, pool.length)];
      const a = this.rng.range(0, Math.PI * 2);
      const n = this.rng.int(2, 4 + Math.min(3, Math.floor(w / 2)));
      const at = 0.6 + g * Math.max(1.5, 2.9 - w * 0.11);
      for (let i = 0; i < n; i++) {
        const r = this.rng.next();
        const kind: CrysKind = shooters > 0 && r < (w === 2 ? 0.5 : 0.2) ? 'phat-song' : w >= 4 && r < 0.36 ? 'cao-su' : 'thuong';
        if (kind === 'phat-song') shooters -= 1;
        this.queue.push({ at: at + i * 0.16, kind, band, a: a + this.rng.range(-0.26, 0.26) });
      }
    }
    if (w % 5 === 0) this.queue.push({ at: 4, kind: 'trum', band: 2, a: this.rng.range(0, 6) });
    // Mỗi đợt có một viên vàng bay ngang, khi đợt đã vào guồng
    this.queue.push({ at: w === 1 ? 5.5 : this.rng.range(4, 8), kind: 'vang', band: pool[this.rng.int(0, pool.length)], a: this.rng.range(0, Math.PI * 2) });
    this.queue.sort((p, q) => p.at - q.at);
    this.hud('wave', w);
    this.syncHp();
    this.fx('float', TX, 150, { text: w % 5 === 0 ? 'Trùm pha lê!' : `Đợt ${w}`, tone: 'info', size: 44 });
    if (w === 2) this.fx('float', TX, 420, { text: 'Có kẻ phát sóng: giữ chuột để bật bẫy LC', tone: 'info', size: 24 });
  }

  private syncHp(): void {
    this.hud('hp', '♥'.repeat(Math.max(0, this.hp)));
  }

  protected step(dt: number, input: Input): void {
    this.aim(dt, input);
    this.waveT += dt;
    this.omni = Math.max(0, this.omni - dt);
    // Sân đã sạch thì cụm kế tiếp tới luôn, khỏi đứng chờ
    const next = this.queue[0];
    if (next && next.at - this.waveT > 0.4 && !this.crystals.some((c) => !c.dead && c.kind !== 'vang')) this.waveT = next.at - 0.4;
    while (this.queue.length && this.queue[0].at <= this.waveT) this.spawn();
    this.resonate(dt);
    this.pop();
    this.moveCrystals(dt);
    if (this.phase !== 'playing') return;
    this.moveWaves(dt);
    if (this.phase !== 'playing') return;
    this.comboT -= dt;
    if (this.comboT <= 0) this.combo = 0;
    if (!this.queue.length && !this.crystals.length && !this.waves.length && !this.pops.length) this.upgrade();
  }

  private aim(dt: number, input: Input): void {
    if (input.usingPointer) {
      const dx = input.x - TX;
      const dy = input.y - TY;
      const d = Math.hypot(dx, dy);
      if (d > 8) this.angle = Math.atan2(dy, dx);
      this.u = clamp((d - RING0) / (RING1 - RING0), 0, 1);
    } else {
      this.angle += input.moveX * 3.2 * dt;
      this.u = clamp(this.u - input.moveY * 0.75 * dt, 0, 1);
    }
    this.shield = input.btnDown || input.altDown;
    this.tone(toHz(this.u) * 0.5, this.shield ? 0.14 : 0.1 + (this.target ? this.target.resp * 0.4 : 0));
  }

  /** Sóng địch chậm ở mấy đợt đầu để kịp tập bẫy. */
  get packetV(): number { return Math.min(125, 46 + this.wave * 8); }
  /** Gói sóng gần tháp nhất: lớp vẽ làm sáng vòng tần số cần chỉnh tới. */
  get threat(): Wave | null {
    let best: Wave | null = null;
    for (const w of this.waves) if (!best || Math.hypot(w.x - TX, w.y - TY) < Math.hypot(best.x - TX, best.y - TY)) best = w;
    return best;
  }

  private spawn(): void {
    const s = this.queue.shift();
    if (!s) return;
    const boss = s.kind === 'trum';
    const gold = s.kind === 'vang';
    if (gold) { this.fx('float', TX, 120, { text: 'Pha lê vàng! Tần số của nó cứ trôi, dò theo nó', tone: 'gold', size: 24 }); this.sfx('coin', 0.7); }
    const w = this.wave;
    // Cụm đầu tiên xuất hiện gần hơn, để vào ván là có việc ngay
    const dist = this.wave === 1 && this.waveT < 2 ? 400 : 520;
    this.crystals.push({
      id: this.nextId++, kind: s.kind, band: s.band, u: BANDS[s.band],
      x: TX + Math.cos(s.a) * dist * 1.05, y: TY + Math.sin(s.a) * dist * 0.72,
      v: (boss ? 9 : s.kind === 'cao-su' ? 25 : 33) * (0.5 + w * 0.085),
      // f₀ thấp thì to và nặng, f₀ cao thì nhỏ
      r: boss ? 46 : gold ? 19 : 25 - BANDS[s.band] * 9,
      hp: (boss ? 4 : s.kind === 'cao-su' ? 1.5 : gold ? 0.9 : 1) * (1 + w * 0.07 + w * w * 0.004),
      vib: 0, q: s.kind === 'cao-su' ? 2.2 : boss || gold ? 5 : this.q, shot: this.rng.range(1.2, 2.6), resp: 0, dead: false, a: s.a, life: gold ? 13 : 0,
    });
  }

  private resonate(dt: number): void {
    this.target = null;
    let nearest = Infinity;
    for (const c of this.crystals) {
      c.resp = 0;
      if (c.dead) continue;
      const a = Math.atan2(c.y - TY, c.x - TX);
      const da = Math.abs(Math.atan2(Math.sin(a - this.angle), Math.cos(a - this.angle)));
      const d = Math.hypot(c.x - TX, c.y - TY);
      const seen = d < this.range + c.r;
      const inCone = seen && (this.omni > 0 || da < this.cone + c.r / Math.max(60, d));
      if (inCone && !this.shield) {
        let u = this.u;
        if (this.autotune) u += clamp(c.u - u, -0.035 * this.autotune, 0.035 * this.autotune);
        c.resp = CongHuongSim.response(u, c.u, c.q);
        c.vib += c.resp ** 2 * 1.55 * this.power * (c.kind === 'cao-su' ? 0.75 : 1) * dt;
        if (d < nearest) {
          nearest = d;
          this.target = c;
        }
      }
      // Không được cấp năng lượng đúng nhịp thì dao động tắt dần.
      c.vib = Math.max(0, c.vib - (c.kind === 'trum' ? 0.05 : 0.13) * dt);
      if (c.vib >= c.hp) this.kill(c, 0);
    }
  }

  private kill(c: Crystal, delay: number): void {
    if (c.dead) return;
    c.dead = true;
    this.pops.push({ c, at: this.t + delay });
  }

  private pop(): void {
    for (const p of [...this.pops]) {
      if (p.at > this.t) continue;
      this.pops.splice(this.pops.indexOf(p), 1);
      const { c } = p;
      this.kills += 1;
      this.combo += 1;
      this.comboT = 0.8;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const pts = (c.kind === 'trum' ? 500 : c.kind === 'vang' ? 100 : 10) * this.combo;
      this.addScore(pts);
      this.fx(`vo${c.band}`, c.x, c.y, { n: c.kind === 'trum' ? 60 : 16, size: this.chain, text: this.combo > 1 ? `x${this.combo}  +${pts}` : `+${pts}`, tone: 'gold' });
      this.sfx(this.combo > 3 ? 'perfect' : 'clank', 0.8 + c.u * 0.7 + Math.min(0.6, this.combo * 0.04));
      if (c.kind === 'vang') { this.omni = 5; this.fx('float', TX, TY - 96, { text: 'Phát ra mọi hướng!', tone: 'gold', size: 32 }); this.fx('ring', TX, TY, { tone: 'gold', n: this.range }); this.sfx('power', 1.2); }
      if (c.kind === 'trum' || this.combo === 5) this.hitStop(c.kind === 'trum' ? 9 : 4);
      if (this.combo >= 5) this.fx('shake', 0, 0, { n: Math.min(12, this.combo) });
      for (const o of this.crystals) {
        if (o.dead || o === c || Math.hypot(o.x - c.x, o.y - c.y) > this.chain + o.r) continue;
        const r = CongHuongSim.response(c.u, o.u, o.q);
        o.vib += r ** 2 * (o.kind === 'trum' ? 0.6 : 0.95);
        if (o.vib >= o.hp * 0.93) this.kill(o, 0.09);
      }
    }
    this.crystals = this.crystals.filter((c) => !c.dead || this.pops.some((p) => p.c === c));
  }

  private moveCrystals(dt: number): void {
    for (const c of this.crystals) {
      if (c.dead) continue;
      if (c.kind === 'vang') {
        // Bay vòng quanh tháp, tần số riêng trôi lên trôi xuống; sân chỉ còn mình nó thì bay đi sớm
        if (!this.queue.length && c.life > 5 && this.crystals.every((q) => q.dead || q === c)) c.life = 5;
        c.life -= dt; c.a += 0.42 * dt;
        c.u = clamp(BANDS[c.band] + Math.sin(this.t * 0.8 + c.id) * 0.16, 0.02, 0.98);
        const far = 1 + Math.max(0, 1.4 - c.life) * 1.2 + Math.max(0, c.life - 12) * 0.9;
        c.x = TX + Math.cos(c.a) * 262 * far; c.y = TY + Math.sin(c.a) * 196 * far;
        if (c.life <= 0) c.dead = true;
        continue;
      }
      const dx = TX - c.x;
      const dy = TY - c.y;
      const d = Math.hypot(dx, dy) || 1;
      // Ngoài tầm sóng thì lao vào nhanh, tới nơi mới chậm lại
      const stop = c.kind === 'phat-song' && d < 250 ? 0.18 : d > this.range + 10 ? 3 : 1;
      c.x += (dx / d) * c.v * stop * dt;
      c.y += (dy / d) * c.v * stop * dt;
      if (c.kind === 'trum') c.u = clamp(0.5 + Math.sin(this.t * 0.55) * 0.42, 0, 1);
      if (c.kind === 'phat-song' || c.kind === 'trum') {
        c.shot -= dt;
        if (c.shot <= 0 && d < 430) {
          c.shot = c.kind === 'trum' ? 4.2 : 5.4;
          const band = c.kind === 'trum' ? this.rng.int(0, 5) : c.band;
          this.waves.push({ x: c.x, y: c.y, vx: (dx / d) * this.packetV, vy: (dy / d) * this.packetV, u: BANDS[band], band, done: false });
          this.sfx('whoosh', 0.8 + BANDS[band]);
        }
      }
      if (d < 34 + c.r * 0.6) {
        c.dead = true;
        this.damage(c.kind === 'trum' ? 3 : 1, 'Pha lê đâm vào tháp!');
        this.fx(`vo${c.band}`, c.x, c.y, { n: 20, size: 60 });
        if (this.phase !== 'playing') return;
      }
    }
    this.crystals = this.crystals.filter((c) => !c.dead || this.pops.some((p) => p.c === c));
  }

  private moveWaves(dt: number): void {
    for (const w of this.waves) {
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      const d = Math.hypot(w.x - TX, w.y - TY);
      if (d > 48) continue;
      w.done = true;
      // LC song song cộng hưởng: trở kháng cực lớn, dòng đúng tần số đó không qua được.
      const pass = 1 - CongHuongSim.response(this.u, w.u, Math.min(4.2, 2.6 + this.wave * 0.25));
      if (this.shield && pass < 0.45) {
        this.blocked += 1;
        this.addScore(25);
        this.fx('ring', TX, TY, { tone: 'good', n: 90 });
        this.fx('float', TX, TY - 70, { text: 'Dội sóng lại! +25', tone: 'good' });
        this.sfx('good', 1.2);
        this.hitStop(3);
        // Chặn đúng thì sóng dội ngược lại, làm rung mọi pha lê cùng tần số trong tầm
        for (const c of this.crystals) {
          if (c.dead || c.kind === 'trum' || c.kind === 'vang' || Math.abs(c.u - w.u) > 0.04 || Math.hypot(c.x - TX, c.y - TY) > this.range * 1.2) continue;
          c.vib += c.hp * 0.75;
          if (c.vib >= c.hp) this.kill(c, 0.12);
        }
      } else this.damage(1, this.shield ? 'Bẫy sai tần số!' : 'Trúng sóng!');
      if (this.phase !== 'playing') return;
    }
    this.waves = this.waves.filter((w) => !w.done);
  }

  private damage(n: number, why: string): void {
    this.hp -= n;
    this.syncHp();
    this.fx('flash', 0, 0, { tone: 'bad' });
    this.fx('shake', 0, 0, { n: 12 });
    this.fx('float', TX, TY - 90, { text: why, tone: 'bad', size: 28 });
    this.sfx('hit');
    if (this.hp <= 0) this.end('Tháp sóng sụp đổ', [`Trụ tới đợt ${this.wave}`, `Phá ${this.kills} pha lê, chuỗi dài nhất ${this.bestCombo}`, `Chặn ${this.blocked} đợt sóng`], this.wave >= 10);
  }

  private upgrade(): void {
    this.addScore(40 * this.wave);
    const pool: { o: ChoiceOption; f: () => void }[] = [
      { o: { icon: 'U', title: 'Tăng điện áp nguồn', desc: 'Phát mạnh hơn 25% so với lúc đầu, ở mọi tần số.' }, f: () => { this.power += 0.25; } },
      { o: { icon: 'R↓', title: 'Giảm điện trở', desc: 'Đỉnh cộng hưởng cao và nhọn: mạnh hơn 45% nhưng phải chỉnh chuẩn hơn.' }, f: () => { this.power += 0.45; this.q += 3; } },
      { o: { icon: 'R↑', title: 'Tăng điện trở', desc: 'Đỉnh cộng hưởng bè ra: chỉnh lệch một chút vẫn phá được.' }, f: () => { this.q = Math.max(3, this.q - 2); } },
      { o: { icon: '))) ', title: 'Mảnh vỡ ngân xa', desc: 'Nổ dây chuyền lan rộng thêm một vòng.' }, f: () => { this.chain += 22; } },
      { o: { icon: '∠', title: 'Ăng-ten lớn', desc: 'Chùm sóng toả rộng hơn và vươn xa hơn.' }, f: () => { this.cone += 0.06; this.range += 35; } },
      { o: { icon: 'AFC', title: 'Tự dò sóng', desc: 'Tần số tự nhích về phía mục tiêu.', disabled: this.autotune >= 3 }, f: () => { this.autotune += 1; } },
    ];
    if (this.hp < 6) pool.push({ o: { icon: '♥', title: 'Sửa tháp', desc: 'Hồi 2 mạng.' }, f: () => { this.hp = Math.min(6, this.hp + 2); } });
    const picks: typeof pool = [];
    while (picks.length < 3) picks.push(...pool.splice(this.rng.int(0, pool.length), 1));
    this.ask(`Sạch bóng đợt ${this.wave}`, 'Chọn một thay đổi cho mạch phát', picks.map((p) => p.o), (i) => {
      picks[i].f();
      this.nextWave();
    });
  }

  debug(): Record<string, unknown> {
    return { wave: this.wave, hp: this.hp, u: +this.u.toFixed(3), angle: +this.angle.toFixed(2), shield: this.shield, crystals: this.crystals.map((c) => ({ x: Math.round(c.x), y: Math.round(c.y), u: +c.u.toFixed(2), vib: +(c.vib / c.hp).toFixed(2) })), waves: this.waves.map((w) => ({ u: w.u, d: Math.round(Math.hypot(w.x - TX, w.y - TY)) })), kills: this.kills };
  }
}
