import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

/** side: +1 bên phải (LED đỏ, đẩy nam châm vào), −1 bên trái (LED vàng, rút ra). */
export type FoeKind = 'ma' | 'lon' | 'nhanh' | 'giap';
export interface Foe { id: number; kind: FoeKind; side: 1 | -1; d: number; y: number; hp: number; max: number; v: number; r: number; hit: number }
export interface Boat { side: 1 | -1; d: number; y: number; dazzle: number }
export const TOWER = { x: 480, y: 170 };
export const RAILX = [330, 630] as const;
export const RAILY = 470;
const KINDS: Record<FoeKind, { hp: number; v: number; r: number }> = {
  ma: { hp: 1, v: 54, r: 20 },
  lon: { hp: 3, v: 34, r: 32 },
  nhanh: { hp: 0.55, v: 82, r: 15 },
  giap: { hp: 1.2, v: 34, r: 23 },
};
export const DAZZLE = 0.62;

/** Cảm ứng điện từ: nam châm phải chuyển động so với cuộn dây thì mới có điện. */
export class HaiDangSim extends Sim {
  s = 0;
  vs = 0;
  emf = 0;
  light = 0;
  heat = 0;
  burnt = 0;
  N = 1;
  B = 1;
  S = 1;
  tough = 1;
  lives = 5;
  wave = 0;
  foes: Foe[] = [];
  boats: Boat[] = [];
  killed = 0;
  saved = 0;
  trace: number[] = [];
  private queue: { at: number; kind: FoeKind | 'boat'; side: 1 | -1 }[] = [];
  private waveT = 0;
  private combo = 0;
  private comboT = 0;
  private nextId = 1;

  protected init(): void {
    this.s = this.vs = this.emf = this.light = this.heat = this.burnt = 0;
    this.N = this.B = this.S = this.tough = 1;
    this.lives = 5;
    this.wave = 0;
    this.foes = [];
    this.boats = [];
    this.trace = [];
    this.killed = this.saved = this.combo = 0;
    this.nextId = 1;
    this.nextWave();
  }

  /** Độ biến thiên từ thông theo vị trí: mạnh nhất khi cực nam châm đi qua miệng cuộn dây. */
  static dPhi(s: number): number {
    return 0.55 + 0.75 * Math.exp(-(((s - 0.6) / 0.34) ** 2));
  }

  private nextWave(): void {
    this.wave += 1;
    this.waveT = 0;
    this.queue = [];
    const w = this.wave;
    const n = 7 + w * 2;
    let side: 1 | -1 = this.rng.next() < 0.5 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      if (this.rng.next() < 0.45) side = -side as 1 | -1;
      const r = this.rng.next();
      const kind: FoeKind = w >= 4 && r < 0.18 ? 'giap' : w >= 2 && r < 0.36 ? 'lon' : r < 0.62 ? 'nhanh' : 'ma';
      this.queue.push({ at: 1 + (i * (12 + w * 0.9)) / n + this.rng.range(0, 0.8), kind, side });
    }
    if (w >= 2) {
      for (let i = 0; i < Math.min(5, 1 + Math.floor(w / 2)); i++) {
        this.queue.push({ at: this.rng.range(3, 13), kind: 'boat', side: this.rng.next() < 0.5 ? 1 : -1 });
      }
    }
    this.queue.sort((a, b) => a.at - b.at);
    this.hud('wave', w);
    this.hud('lives', '♥'.repeat(this.lives));
    this.fx('float', 480, 230, { text: `Đợt ${w}`, tone: 'gold', size: 44 });
    if (w === 2) this.fx('float', 480, 290, { text: 'Có thuyền chài! Rọi nhẹ tay kẻo chói', tone: 'info', size: 24 });
  }

  protected step(dt: number, input: Input): void {
    this.moveMagnet(dt, input);
    this.waveT += dt;
    while (this.queue.length && this.queue[0].at <= this.waveT) this.spawn();
    this.moveFoes(dt);
    this.moveBoats(dt);
    if (this.phase !== 'playing') return;
    this.comboT -= dt;
    if (this.comboT <= 0) this.combo = 0;
    if (!this.queue.length && !this.foes.length && !this.boats.length) this.upgrade();
  }

  private moveMagnet(dt: number, input: Input): void {
    let target = input.usingPointer ? clamp((input.x - RAILX[0]) / (RAILX[1] - RAILX[0]), 0, 1) : this.s + input.moveX * 0.32;
    target = clamp(target, 0, 1);
    const prev = this.s;
    this.s = clamp(this.s + clamp((target - this.s) * 16, -5, 5) * dt, 0, 1);
    this.vs = (this.s - prev) / dt;
    // e = N · B · S · (dΦ/ds) · (ds/dt)
    const raw = this.N * this.B * HaiDangSim.dPhi(this.s) * this.vs * 0.46;
    this.emf += (raw - this.emf) * Math.min(1, dt * 14);
    this.trace.push(this.emf);
    if (this.trace.length > 150) this.trace.shift();
    if (this.burnt > 0) {
      this.burnt -= dt;
      this.light = 0;
      if (this.burnt <= 0) this.sfx('power');
      this.tone(0, 0);
      return;
    }
    this.light = clamp(this.emf, -1.35, 1.35);
    const over = Math.abs(this.emf) - this.tough;
    this.heat = clamp(this.heat + (over > 0 ? over * 1.7 : -0.32) * dt, 0, 1);
    if (this.heat >= 1) {
      this.burnt = 2.2;
      this.heat = 0;
      this.fx('boom', TOWER.x, TOWER.y, { tone: 'bad', n: 24 });
      this.fx('float', TOWER.x, TOWER.y - 60, { text: 'Lắc mạnh quá, cháy bóng!', tone: 'bad', size: 30 });
      this.sfx('boom');
    }
    this.tone(70 + Math.abs(this.light) * 110, Math.abs(this.light) * 0.5);
  }

  /** Đèn càng sáng, tia rọi càng xa. */
  reach(): number {
    return 110 + Math.abs(this.light) * 330 * (0.85 + this.S * 0.15);
  }

  private spawn(): void {
    const q = this.queue.shift();
    if (!q) return;
    const y = this.rng.range(150, 385);
    if (q.kind === 'boat') {
      this.boats.push({ side: q.side, d: 520, y: this.rng.range(372, 396), dazzle: 0 });
      return;
    }
    const k = KINDS[q.kind];
    const hp = k.hp * (1 + (this.wave - 1) * 0.07);
    this.foes.push({ id: this.nextId++, kind: q.kind, side: q.side, d: 520, y, hp, max: hp, v: k.v * (1 + this.wave * 0.03), r: k.r, hit: 0 });
  }

  private lit(side: number, d: number): number {
    if (Math.sign(this.light) !== side || d > this.reach()) return 0;
    return Math.max(0, Math.abs(this.light) - 0.22);
  }

  private moveFoes(dt: number): void {
    for (const f of this.foes) {
      const power = this.lit(f.side, f.d);
      const ok = f.kind !== 'giap' || Math.abs(this.light) > 0.85;
      f.hit = Math.max(0, f.hit - dt * 5);
      if (power > 0 && ok) {
        f.hp -= power * 3.3 * (0.8 + this.S * 0.2) * dt;
        f.hit = 1;
      }
      f.d -= f.v * (power > 0 && ok ? 0.35 : 1) * dt;
    }
    for (const f of this.foes) {
      const x = TOWER.x + f.side * f.d;
      if (f.hp <= 0) {
        this.killed += 1;
        this.combo += 1;
        this.comboT = 0.7;
        const pts = (f.kind === 'lon' ? 30 : f.kind === 'giap' ? 25 : 10) * this.combo;
        this.addScore(pts);
        this.fx('burst', x, f.y, { tone: f.side > 0 ? 'bad' : 'gold', n: 14 });
        this.fx('float', x, f.y - 20, { text: this.combo > 1 ? `+${pts} x${this.combo}` : `+${pts}`, tone: 'gold', size: 18 + this.combo * 2 });
        this.sfx('pickup', 0.8 + Math.min(1, this.combo * 0.08));
      } else if (f.d < 34) {
        f.hp = 0;
        this.loseLife('Ma chạm vào đèn!');
      }
    }
    this.foes = this.foes.filter((f) => f.hp > 0);
  }

  private moveBoats(dt: number): void {
    for (const b of this.boats) {
      b.d -= 46 * dt;
      const glare = Math.sign(this.light) === b.side && b.d < this.reach() && Math.abs(this.light) > DAZZLE;
      b.dazzle = clamp(b.dazzle + (glare ? 2.1 : -0.7) * dt, 0, 1);
      const x = TOWER.x + b.side * b.d;
      if (b.dazzle >= 1) {
        b.d = -1;
        this.fx('burst', x, b.y, { tone: 'info', n: 18 });
        this.loseLife('Rọi chói mắt thuyền chài!');
      } else if (b.d < 70) {
        b.d = -1;
        this.saved += 1;
        this.addScore(80);
        this.fx('float', x, b.y - 40, { text: 'Thuyền cập bến +80', tone: 'good' });
        this.sfx('good');
      }
    }
    this.boats = this.boats.filter((b) => b.d > 0);
  }

  private loseLife(why: string): void {
    this.lives -= 1;
    this.hud('lives', '♥'.repeat(Math.max(0, this.lives)));
    this.fx('float', 480, 260, { text: why, tone: 'bad', size: 30 });
    this.fx('flash', 0, 0, { tone: 'bad' });
    this.fx('shake', 0, 0, { n: 12 });
    this.sfx('hit');
    if (this.lives <= 0) this.end('Hải đăng đã tắt', [`Trụ tới đợt ${this.wave}`, `Xua ${this.killed} con ma, đón ${this.saved} thuyền`], this.wave >= 8);
  }

  private upgrade(): void {
    this.addScore(50 * this.wave);
    this.ask(`Xong đợt ${this.wave}`, 'Suất điện động E₀ = N·B·S·ω. Tay bạn lo phần ω, giờ chọn phần còn lại:', [
      { icon: 'N', title: 'Quấn thêm vòng dây', desc: 'Lắc cùng tốc độ mà đèn sáng hơn 18%.' },
      { icon: 'B', title: 'Nam châm mạnh hơn', desc: 'Sáng hơn 10% và bóng đèn chịu tải tốt hơn một chút.' },
      { icon: 'S', title: 'Cuộn dây rộng hơn', desc: 'Tia đèn rọi xa hơn và xua ma nhanh hơn.' },
      this.lives < 5
        ? { icon: '♥', title: 'Sửa hải đăng', desc: 'Hồi 2 mạng.' }
        : { icon: 'LED', title: 'Bóng LED xịn', desc: 'Lắc mạnh hơn mà không cháy bóng.' },
    ], (i) => {
      if (i === 0) this.N *= 1.18;
      else if (i === 1) { this.B *= 1.1; this.tough += 0.08; }
      else if (i === 2) this.S += 1;
      else if (this.lives < 5) this.lives = Math.min(5, this.lives + 2);
      else this.tough += 0.22;
      this.heat = 0;
      this.nextWave();
    });
  }

  debug(): Record<string, unknown> {
    return { wave: this.wave, lives: this.lives, light: +this.light.toFixed(2), heat: +this.heat.toFixed(2), foes: this.foes.map((f) => [f.side, Math.round(f.d)]), boats: this.boats.map((b) => [b.side, Math.round(b.d)]), info: vn(this.reach()) };
  }
}
