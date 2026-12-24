import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const BASE = 496;
export const STEP = 8;
/** Đầu ray được vẽ cách tàu bao xa. */
export const AHEAD = 330;
export const GRAV = 400;
/** 10 px là 1 m, và tốc độ hiện trên bảng là px/s chia cho hệ số này. */
export const MS = 12;
export type Kind = 'nui' | 'dam' | 'cong' | 'sao' | 'pin';
export interface Feature { kind: Kind; x: number; h: number; w: number; done: boolean; need: number }

/** Thợ Đường Ray: vẽ đường ray ngay trước mũi tàu. Tốc độ tính từ bảo toàn cơ năng: v² = 2g(E − h). */
export class TauLuonSim extends Sim {
  track: number[] = [];
  feats: Feature[] = [];
  x = 0;
  /** Cơ năng quy ra độ cao: tàu không thể lên cao hơn mức này. */
  energy = 330;
  v = 0;
  hearts = 5;
  station = 1;
  pen = 220;
  slope = 0;
  loss = 0.045;
  boost = 60;
  safe = 0;
  combo = 0;
  crest = 0;
  /** Đang được xích kéo lên sau khi hết đà. */
  tow = 0;
  private nextX = 0;
  private nextStop = 3600;
  private lastKind: Kind = 'sao';

  protected init(): void {
    this.track = [];
    for (let i = 0; i * STEP <= AHEAD; i++) this.track.push(250 - Math.min(90, i * STEP * 0.35));
    this.feats = [];
    this.x = 0;
    this.energy = 330;
    this.hearts = 5;
    this.station = 1;
    this.pen = 200;
    this.slope = 0;
    this.loss = 0.045;
    this.boost = 60;
    this.safe = this.combo = this.tow = 0;
    this.crest = 250;
    this.nextX = 760;
    this.nextStop = 3600;
    this.lastKind = 'sao';
    this.v = 280;
    this.hud('hearts', '♥♥♥♥♥');
    this.hud('combo', 'x1');
  }

  heightAt(x: number): number {
    const i = clamp(x / STEP, 0, this.track.length - 1.001);
    const k = Math.floor(i);
    return this.track[k] + (this.track[Math.min(k + 1, this.track.length - 1)] - this.track[k]) * (i - k);
  }
  get h(): number { return this.heightAt(this.x); }
  get front(): number { return (this.track.length - 1) * STEP; }
  speedAt(h: number): number { return Math.sqrt(Math.max(0, 2 * GRAV * (this.energy - h))); }
  /** Cơ năng còn lại khi tới x, sau khi ma sát lấy bớt. */
  energyAt(x: number): number { return this.energy - Math.max(0, x - this.x) * this.loss * 1.12; }

  private build(): void {
    const lv = Math.min(1, (this.station - 1) / 6);
    while (this.nextX < this.x + 1000) {
      const e = this.energyAt(this.nextX);
      const r = this.rng.next();
      let kind: Kind = r < 0.2 + lv * 0.08 ? 'nui' : r < 0.36 + lv * 0.14 ? 'dam' : r < 0.54 + lv * 0.18 ? 'cong' : 'sao';
      if (kind === this.lastKind && kind !== 'sao') kind = 'sao';
      this.lastKind = kind;
      const top = clamp(e - 85, 110, 330);
      if (kind === 'nui') this.feats.push({ kind, x: this.nextX, h: this.rng.range(top * 0.38, top * (0.55 + lv * 0.36)), w: this.rng.range(80, 120), done: false, need: 0 });
      else if (kind === 'dam') this.feats.push({ kind, x: this.nextX, h: this.rng.range(160 - lv * 50, 250 - lv * 80), w: 46, done: false, need: 0 });
      else if (kind === 'cong') {
        const lim = clamp(e - this.rng.range(80 + lv * 60, 120 + lv * 120), 45, 200);
        this.feats.push({ kind, x: this.nextX, h: lim, w: 20, done: false, need: Math.round(Math.sqrt(2 * GRAV * Math.max(40, e - lim)) / MS) });
      } else {
        const a = this.rng.range(50, top); const b = clamp(a + this.rng.range(-90, 90), 40, top);
        for (let i = 0; i < 5; i++) this.feats.push({ kind: 'sao', x: this.nextX - 80 + i * 40, h: a + ((b - a) * i) / 4, w: 0, done: false, need: 0 });
      }
      // Ắc quy tăng cơ năng: càng thiếu đà càng hay gặp
      if (e < 300 || this.rng.next() < 0.22) this.feats.push({ kind: 'pin', x: this.nextX + 175, h: this.rng.range(60, clamp(e - 100, 80, 240)), w: 0, done: false, need: 0 });
      this.nextX += this.rng.range(470, 560) - lv * 170;
    }
    this.feats = this.feats.filter((f) => f.x > this.x - 300);
  }

  protected step(dt: number, input: Input): void {
    this.safe = Math.max(0, this.safe - dt);
    if (input.usingPointer) this.pen = clamp(BASE - input.y, 14, 420); else this.pen = clamp(this.pen - input.moveY * 320 * dt, 14, 420);
    this.build();
    const h0 = this.h;
    if (this.tow > 0) { this.tow -= dt; this.energy += 150 * dt; this.v = Math.max(170, this.speedAt(h0)); } else this.v = this.speedAt(h0);
    const g = (this.heightAt(this.x + 6) - this.heightAt(this.x - 6)) / 12;
    const ds = Math.max(this.v, 60) * dt;
    this.x += ds / Math.hypot(1, g);
    this.energy -= ds * this.loss;
    while (this.front < this.x + AHEAD) this.lay();
    this.thrill(h0);
    this.meet();
    if (this.phase !== 'playing') return;
    if (this.energy - this.h < 13 && this.tow <= 0) {
      this.tow = 1.1;
      this.hurt('Hết đà! Gọi xích kéo');
      if (this.phase !== 'playing') return;
    }
    this.tone(70 + this.v * 0.28, 0.05);
    this.hud('v', `${Math.round(this.v / MS)} m/s`);
    this.hud('h', `${Math.round(this.h / 10)} m`);
    if (this.x > this.nextStop) this.stop();
  }

  /** Đặt thêm một đoạn ray, độ dốc đổi từ từ để đường luôn trơn. */
  private lay(): void {
    const h = this.track[this.track.length - 1];
    const want = clamp((this.pen - h) / 55, -1.25, 1.05);
    this.slope += clamp(want - this.slope, -0.13, 0.13);
    const nh = clamp(h + this.slope * STEP, 12, 424);
    if (nh === 12 || nh === 424) this.slope = 0;
    this.track.push(nh);
  }

  private thrill(h0: number): void {
    const h = this.h;
    if (h > h0) { if (this.crest - h0 > 110) { const m = Math.round((this.crest - h0) / 10); this.gain(m, `Dốc ${m} m! Hú!`, 'info', 21); this.sfx('whoosh', 1.2); } this.crest = h; }
    else this.crest = Math.max(this.crest, h);
  }

  private get mult(): number { return 1 + Math.min(4, Math.floor(this.combo / 4)); }
  private gain(n: number, text: string, tone: 'gold' | 'good' | 'info', size: number, y = this.h + 60): void {
    this.addScore(n * this.mult);
    this.fx('float', this.x, BASE - y, { text, tone, size });
  }
  private hurt(text: string): void {
    if (this.safe > 0) return;
    this.safe = 1.5;
    this.combo = 0;
    this.hud('combo', 'x1');
    this.hearts -= 1;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', this.x + 30, BASE - this.h - 70, { text, tone: 'bad', size: 28 });
    this.fx('shake', 0, 0, { n: 14 });
    this.fx('burst', this.x, BASE - this.h, { tone: 'bad', n: 22 });
    this.sfx('hit');
    this.hitStop(5);
    if (this.hearts <= 0) this.end('Đường ray sập rồi', [`Chạy được ${Math.round(this.x / 10)} m, qua ${this.station - 1} trạm`, 'Mẹo: xuống thấp thì nhanh, lên cao thì chậm. Đừng vẽ vượt quá vạch cơ năng'], this.station >= 5);
  }
  private ok(): void { this.combo += 1; this.hud('combo', `x${this.mult}`); }

  private meet(): void {
    const h = this.h;
    for (const f of this.feats) {
      if (f.done) continue;
      const dx = this.x - f.x;
      if (f.kind === 'sao' || f.kind === 'pin') {
        const r = f.kind === 'pin' ? 40 : 34;
        if (Math.abs(dx) < 20 && Math.abs(h + 20 - f.h) < r) {
          f.done = true;
          if (f.kind === 'sao') { this.ok(); this.gain(10, `+${10 * this.mult}`, 'gold', 18, f.h); this.sfx('coin', 1 + (this.combo % 8) * 0.05); } else { this.energy = Math.min(425, this.energy + this.boost); this.gain(15, `Cơ năng +${Math.round(this.boost / 10)} m`, 'good', 23, f.h + 20); this.fx('ring', this.x, BASE - h, { tone: 'good', n: 90 }); this.sfx('power'); }
        }
        continue;
      }
      if (f.kind === 'nui') {
        // Núi hình tam giác: ray phải đi trên sườn
        const top = f.h * (1 - Math.abs(dx) / f.w);
        if (Math.abs(dx) < f.w && h < top - 6) { f.done = true; this.hurt('Đâm vào núi!'); } else if (dx > f.w) { f.done = true; this.ok(); this.gain(20, `Qua núi +${20 * this.mult}`, 'good', 21); this.sfx('good'); }
      } else if (f.kind === 'dam') {
        if (Math.abs(dx) < f.w && h + 34 > f.h) { f.done = true; this.hurt('Đụng dầm cầu!'); } else if (dx > f.w) { f.done = true; this.ok(); this.gain(20, `Chui lọt +${20 * this.mult}`, 'good', 21); this.sfx('good'); }
      } else if (dx > 0) {
        f.done = true;
        if (Math.round(this.v / MS) >= f.need) { this.ok(); this.gain(40, `${Math.round(this.v / MS)} m/s, đủ nhanh! +${40 * this.mult}`, 'gold', 24); this.sfx('perfect'); } else this.hurt(`Chậm quá, cần ${f.need} m/s`);
      }
      if (this.phase !== 'playing') return;
    }
  }

  private stop(): void {
    this.station += 1;
    this.nextStop += 3600 + this.station * 200;
    this.addScore(this.station * 50);
    this.sfx('win');
    this.tone(0, 0);
    this.energy = Math.max(this.energy, 300);
    this.ask(`Trạm số ${this.station}`, 'Tàu được kéo lên lấy lại cơ năng. Nâng cấp một thứ', [
      { icon: '🛢️', title: 'Tra dầu', desc: 'Ma sát ăn mất ít cơ năng hơn 25%' },
      { icon: '🔋', title: 'Ắc quy to', desc: 'Mỗi ắc quy cho thêm 2,5 m cơ năng' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 },
    ], (i) => { if (i === 0) this.loss *= 0.75; else if (i === 1) this.boost += 25; else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); } });
  }

  debug(): Record<string, unknown> {
    return { station: this.station, x: Math.round(this.x), h: Math.round(this.h), v: Math.round(this.v), E: Math.round(this.energy), hearts: this.hearts };
  }
}
