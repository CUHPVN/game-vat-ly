import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const CX = 480;
export const CY = 296;
export const REACH = 520;
export type GhostKind = 'nho' | 'to' | 'doi' | 'suong';
export interface Ghost { a: number; d: number; hp: number; max: number; v: number; kind: GhostKind; ph: number; hot: number; spat: boolean }
export interface Lamp { a: number; w: number }
const SPEC: Record<GhostKind, { hp: number; v: number; pts: number; r: number }> = {
  nho: { hp: 0.42, v: 36, pts: 10, r: 20 },
  to: { hp: 1.5, v: 23, pts: 30, r: 32 },
  doi: { hp: 0.24, v: 78, pts: 20, r: 16 },
  suong: { hp: 0.7, v: 30, pts: 25, r: 23 },
};
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** Gương Trừ Ma: xoay gương để tia sáng đom đóm hắt vào lũ ma, góc phản xạ bằng góc tới. */
export class GuongMaSim extends Sim {
  ghosts: Ghost[] = [];
  lamps: Lamp[] = [];
  /** Hướng pháp tuyến của gương. */
  n = -1;
  fog = 0;
  wiping = false;
  hearts = 4;
  wave = 1;
  toSpawn = 0;
  killed = 0;
  combo = 0;
  power = 1;
  wide = 7;
  private comboT = 0;
  private spawn = 0;
  private rest = 0;
  private hum = 0;

  protected init(): void {
    this.ghosts = [];
    this.lamps = [{ a: -2.3, w: 0.16 }];
    this.n = -1;
    this.fog = 0;
    this.wiping = false;
    this.hearts = 4;
    this.wave = 1;
    this.killed = this.combo = this.comboT = this.rest = this.hum = 0;
    this.power = 1;
    this.wide = 7;
    this.toSpawn = 7;
    this.spawn = 0.6;
    this.hud('hearts', '♥♥♥♥');
    this.hud('wave', 1);
    this.hud('combo', 'x1');
  }

  radius(g: Ghost): number { return SPEC[g.kind].r; }
  pos(g: Ghost): { x: number; y: number } { return { x: CX + Math.cos(g.a) * g.d, y: CY + Math.sin(g.a) * g.d }; }
  /** Hướng tia phản xạ: r = 2(n·s)n − s, tức là góc phản xạ bằng góc tới. null nếu đèn ở sau lưng gương. */
  bounce(lamp: number, n = this.n): number | null {
    const i = wrap(lamp - n);
    return Math.abs(i) > Math.PI / 2 - 0.03 ? null : n - i;
  }
  /** Các tia đang hắt ra. Gương mờ thì tia toả ra nhiều hướng, mỗi hướng yếu đi. */
  rays(): { a: number; k: number }[] {
    if (this.wiping) return [];
    const out: { a: number; k: number }[] = [];
    for (const q of this.lamps) {
      const r = this.bounce(q.a);
      if (r === null) continue;
      if (this.fog < 0.15) out.push({ a: r, k: 1 }); else for (let i = -3; i <= 3; i++) out.push({ a: r + i * 0.24 * (0.4 + this.fog), k: 0.13 });
    }
    return out;
  }

  private birth(): void {
    const lv = this.wave;
    const r = this.rng.next();
    const kind: GhostKind = lv >= 4 && r < 0.18 ? 'suong' : lv >= 3 && r < 0.45 ? 'doi' : lv >= 2 && r < 0.62 ? 'to' : 'nho';
    const q = SPEC[kind];
    const a = this.rng.range(-Math.PI, Math.PI);
    // Xuất phát ngay ngoài mép màn hình
    const d = Math.min(530 / Math.max(0.001, Math.abs(Math.cos(a))), 280 / Math.max(0.001, Math.abs(Math.sin(a))));
    this.ghosts.push({ a, d, hp: q.hp, max: q.hp, v: q.v * (1 + lv * 0.075), kind, ph: this.rng.range(0, 6), hot: 0, spat: false });
  }

  protected step(dt: number, input: Input): void {
    if (input.usingPointer) { if (Math.hypot(input.x - CX, input.y - CY) > 14) this.n = Math.atan2(input.y - CY, input.x - CX); } else this.n = wrap(this.n + input.moveX * 2.6 * dt);
    this.wiping = input.btnDown && this.fog > 0;
    if (this.wiping) { this.fog = Math.max(0, this.fog - dt * 1.7); if (this.tick % 9 === 0) this.sfx('tick', 1.5); if (this.fog === 0) { this.fx('float', CX, CY - 50, { text: 'Gương sáng rồi', tone: 'good', size: 22 }); this.sfx('good', 1.3); } }
    for (const q of this.lamps) q.a = wrap(q.a + q.w * dt);
    this.comboT -= dt;
    if (this.comboT <= 0 && this.combo) { this.combo = 0; this.hud('combo', 'x1'); }
    this.burn(dt);
    this.walk(dt);
    if (this.phase !== 'playing') return;
    this.spawn -= dt;
    if (this.toSpawn > 0 && this.spawn <= 0) { this.birth(); this.toSpawn -= 1; this.spawn = Math.max(0.3, 1.9 - this.wave * 0.17) * this.rng.range(0.6, 1.3); }
    if (this.toSpawn <= 0 && !this.ghosts.length) { this.rest += dt; if (this.rest > 0.7) this.next(); }
  }

  private burn(dt: number): void {
    const rays = this.rays();
    let hit = 0;
    for (const g of [...this.ghosts]) {
      g.hot = Math.max(0, g.hot - dt * 4);
      let k = 0;
      for (const r of rays) { const d = wrap(g.a - r.a); if (Math.abs(d) < 1.4 && Math.abs(Math.sin(d)) * g.d < this.radius(g) + this.wide) k += r.k; }
      if (!k) continue;
      hit += k;
      g.hot = 1;
      g.hp -= k * this.power * dt;
      if (g.hp <= 0) this.kill(g);
    }
    if (hit > 0 !== this.hum > 0) this.tone(hit > 0 ? 330 : 0, hit > 0 ? 0.13 : 0);
    this.hum = hit;
  }

  private kill(g: Ghost): void {
    this.ghosts.splice(this.ghosts.indexOf(g), 1);
    this.killed += 1;
    this.combo += 1;
    this.comboT = 2.4;
    const mult = 1 + Math.min(4, Math.floor(this.combo / 4));
    const p = this.pos(g);
    const pts = SPEC[g.kind].pts * mult;
    this.addScore(pts);
    this.hud('combo', `x${mult}`);
    this.fx('burst', p.x, p.y, { tone: 'gold', n: g.kind === 'to' ? 26 : 14 });
    this.fx('float', p.x, p.y - 14, { text: `+${pts}`, tone: 'gold', size: 20 + mult * 2 });
    this.sfx('zap', 0.8 + Math.min(1, this.combo * 0.06));
  }

  private walk(dt: number): void {
    for (const g of [...this.ghosts]) {
      g.d -= g.v * dt * (g.hot > 0.5 ? 0.45 : 1);
      if (g.kind === 'doi') g.a += Math.sin(this.t * 5 + g.ph) * dt * 1.1;
      if (g.kind === 'suong' && !g.spat && g.d < 190) {
        g.spat = true;
        this.fog = 1;
        this.fx('float', CX, CY - 56, { text: 'Gương mờ rồi! Giữ chuột để lau', tone: 'bad', size: 23 });
        this.sfx('error', 0.7);
      }
      if (g.d > 40) continue;
      this.ghosts.splice(this.ghosts.indexOf(g), 1);
      this.hearts -= 1;
      this.combo = 0;
      this.hud('combo', 'x1');
      this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
      this.fx('boom', CX, CY, { tone: 'bad', n: 24, size: 90 });
      this.fx('float', CX, CY - 60, { text: 'Bị ma chạm!', tone: 'bad', size: 28 });
      this.sfx('hit');
      this.hitStop(5);
      if (this.hearts <= 0) { this.end('Đêm tối quá rồi', [`Trừ được ${this.killed} con ma, tới đêm thứ ${this.wave}`, 'Mẹo: đừng chĩa gương vào con ma. Chĩa vào chính giữa đom đóm và con ma'], this.wave >= 7); return; }
    }
  }

  private next(): void {
    this.rest = 0;
    this.wave += 1;
    this.toSpawn = 6 + this.wave * 4;
    this.spawn = 0.8;
    this.addScore(this.wave * 25);
    this.hud('wave', this.wave);
    this.sfx('win');
    this.ask(`Đêm thứ ${this.wave}`, 'Chọn một món để mang theo', [
      this.lamps.length < 3 ? { icon: '✨', title: 'Thêm đom đóm', desc: 'Thêm một nguồn sáng, thêm một tia hắt ra' } : { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 },
      { icon: '🔆', title: 'Sáng hơn', desc: 'Tia sáng đốt mạnh hơn 25%' },
      { icon: '🪞', title: 'Gương to', desc: 'Tia sáng rộng ra, và được thêm một mạng' },
    ], (i) => {
      if (i === 0 && this.lamps.length < 3) this.lamps.push({ a: wrap(this.lamps[0].a + 2), w: -0.12 - this.lamps.length * 0.05 });
      else if (i === 1) this.power *= 1.25;
      else { if (i === 2) this.wide += 5; this.hearts = Math.min(6, this.hearts + 1); this.hud('hearts', '♥'.repeat(this.hearts)); }
    });
  }

  /** Hướng gương cần xoay để hắt tia từ đèn tới hướng cho trước: đường phân giác. */
  aimFor(lamp: number, to: number): number { return wrap(lamp + clamp(wrap(to - lamp), -Math.PI, Math.PI) / 2); }

  debug(): Record<string, unknown> {
    return { wave: this.wave, killed: this.killed, hearts: this.hearts, ghosts: this.ghosts.length, fog: +this.fog.toFixed(2) };
  }
}
