import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

export const HX = 480;
export const HY = 500;
/** Mỗi vòng cách nhau đúng 340 m: âm đi mất một giây. */
export const RING = 68;
export const V = 340;
export interface Storm {
  id: number; a: number; r: number; hp: number; state: 'cho' | 'im' | 'ngam' | 'xong';
  t: number; hue: number; guess: { x: number; y: number; r: number } | null; wait: number; heard: boolean; shown: number;
}

/** Thấy chớp ngay lập tức, tiếng sấm đi 340 m mỗi giây. Đếm giây để biết sét ở vòng nào. */
export class SanSamSim extends Sim {
  storms: Storm[] = [];
  lives = 4;
  caught = 0;
  streak = 0;
  flash = 0;
  helper = true;
  night = 1;
  private id = 0;
  private spawnT = 0;
  private lastErr = 0;

  protected init(): void {
    this.storms = [];
    this.lives = 4;
    this.caught = this.streak = this.flash = this.id = this.lastErr = 0;
    this.helper = true;
    this.night = 1;
    this.spawnT = 0.6;
    this.hud('lives', '♥♥♥♥');
    this.hud('caught', 0);
    this.hud('err', '–');
  }

  pos(s: Pick<Storm, 'a' | 'r'>): { x: number; y: number } {
    return { x: HX + Math.cos(s.a) * s.r * RING, y: HY + Math.sin(s.a) * s.r * RING };
  }

  private spawn(): void {
    for (let q = 0; q < 20; q++) {
      const a = -Math.PI * this.rng.range(0.12, 0.88);
      if (this.storms.some((s) => Math.abs(s.a - a) < 0.5)) continue;
      const far = Math.min(6.4, (HX - 40) / RING / Math.max(0.2, Math.abs(Math.cos(a))));
      this.storms.push({ id: ++this.id, a, r: this.rng.range(Math.min(3.2, far - 0.4), far), hp: this.caught < 6 ? 1 : this.caught < 20 ? 2 : 3, state: 'cho', t: 0.5, hue: this.id % 3, guess: null, wait: 0, heard: false, shown: 0 });
      return;
    }
  }

  private strike(s: Storm): void {
    s.state = 'im';
    s.t = 0;
    s.guess = null;
    s.heard = false;
    s.shown = 0;
    this.flash = 0.32;
    this.sfx('zap', 1.7);
  }

  /** Sai số cho phép, tính bằng vòng: càng về sau càng phải đếm kĩ. */
  get slack(): number { return Math.max(0.46, 0.8 - this.caught * 0.011); }

  /** Người chơi cắm cột thu lôi: chỉ tính khoảng cách, hướng đã thấy từ ánh chớp. */
  private plant(s: Storm, r: number): void {
    const err = Math.abs(r - s.r);
    const p = this.pos({ a: s.a, r });
    s.guess = { ...p, r };
    s.shown = 0.01;
    s.state = 'xong';
    this.lastErr = Math.round(err * V);
    this.hud('err', `${this.lastErr} m`);
    const at = this.pos(s);
    if (err < this.slack) {
      const exact = err < this.slack * 0.38;
      this.streak += 1;
      s.hp -= exact ? 2 : 1;
      const pts = Math.round((exact ? 150 : 60 + (this.slack - err) * 60) * Math.min(5, this.streak));
      this.addScore(pts);
      this.fx('float', p.x, p.y - 34, { text: exact ? `Trúng tim! +${pts}` : `Bắt được! +${pts}`, tone: exact ? 'gold' : 'good', size: exact ? 32 : 26 });
      this.fx('boom', at.x, at.y, { tone: 'gold', n: 24, size: 80 });
      this.sfx(exact ? 'perfect' : 'good');
      this.sfx('zap', 0.8);
      if (s.hp <= 0) {
        this.caught += 1;
        this.hud('caught', this.caught);
        if (this.caught % 8 === 0) {
          this.night += 1;
          this.addScore(300);
          this.fx('float', 480, 190, { text: `Đêm ${this.night}! +300`, tone: 'good', size: 38 });
          this.sfx('win');
          if (this.lives < 4) {
            this.lives += 1;
            this.hud('lives', '♥'.repeat(this.lives));
          }
        }
      }
    } else {
      this.streak = 0;
      this.fx('float', p.x, p.y - 34, { text: r > s.r ? 'Xa quá, sét ở gần hơn' : 'Gần quá, sét ở xa hơn', tone: 'bad', size: 24 });
      this.sfx('error');
    }
  }

  private hit(): void {
    this.lives -= 1;
    this.streak = 0;
    this.hud('lives', '♥'.repeat(Math.max(0, this.lives)));
    this.fx('boom', HX, HY - 20, { tone: 'bad', n: 40 });
    this.fx('float', HX, HY - 90, { text: 'Sét đánh trúng chòi!', tone: 'bad', size: 34 });
    this.sfx('boom');
    this.hitStop(8);
    if (this.lives <= 0) this.end('Chòi cháy rụi', [`Bắt được ${this.caught} cơn dông`, 'Mẹo: đếm "một nghìn lẻ một, một nghìn lẻ hai..." cho đúng nhịp giây'], this.caught >= 12);
  }

  protected step(dt: number, input: Input): void {
    this.flash = Math.max(0, this.flash - dt);
    this.helper = this.caught < 4;
    this.spawnT -= dt;
    const live = this.storms.filter((s) => s.hp > 0).length;
    const cap = this.caught < 5 ? 1 : this.caught < 13 ? 2 : this.caught < 26 ? 3 : 4;
    if (this.spawnT <= 0 && live < cap) {
      this.spawn();
      this.spawnT = this.rng.range(1.4, 2.6) * Math.max(0.5, 1 - this.caught * 0.015);
    }
    for (const s of this.storms) {
      s.t += dt;
      if (s.state === 'cho') {
        if (s.t > 1.1) this.strike(s);
      } else if (s.state === 'im') {
        // Đếm nhịp giúp người mới: mỗi giây một tiếng tích
        if (this.helper && Math.floor(s.t) !== Math.floor(s.t - dt)) this.sfx('tick', 1.2);
        if (s.t >= s.r) {
          s.state = 'ngam';
          s.heard = true;
          s.wait = 0;
          this.fx('float', HX, HY - 74, { text: s.r < 2.2 ? 'ĐOÀNG!' : 'ẦM...', tone: 'info', size: 44 - s.r * 3 });
          this.fx('shake', 0, 0, { n: 14 - s.r * 1.6 });
          this.sfx('boom', 1.25 - s.r * 0.12);
        }
      } else if (s.state === 'ngam') {
        s.wait += dt;
        if (s.wait > Math.max(2.4, 5 - this.caught * 0.09)) {
          this.fx('float', this.pos(s).x, this.pos(s).y, { text: 'Chậm quá', tone: 'bad', size: 24 });
          this.streak = 0;
          s.state = 'xong';
          s.shown = 0.01;
        }
      } else {
        s.shown += dt;
        if (s.shown > 1.3 && s.hp > 0) {
          // Chưa tan thì dông tiến lại gần chòi một đoạn rồi đánh tiếp
          s.r -= this.rng.range(0.9, 1.5);
          if (s.r < 0.8) {
            s.hp = 0;
            this.hit();
            if (this.phase !== 'playing') return;
          } else {
            s.state = 'cho';
            s.t = 0;
          }
        }
      }
    }
    this.storms = this.storms.filter((s) => !(s.hp <= 0 && s.shown > 1.1));
    if (input.btnPressed || input.ptrPressed) {
      const dx = input.x - HX;
      const dy = input.y - HY;
      const a = Math.atan2(dy, dx);
      const r = Math.hypot(dx, dy) / RING;
      const s = this.storms.filter((q) => (q.state === 'im' && q.t > 0.4) || q.state === 'ngam').sort((p, q) => Math.abs(p.a - a) - Math.abs(q.a - a))[0];
      if (s && r > 0.4 && Math.abs(s.a - a) < 0.5) this.plant(s, clamp(r, 0.5, 7));
    }
  }

  debug(): Record<string, unknown> {
    return { lives: this.lives, caught: this.caught, storms: this.storms.map((s) => `${s.state}:${vn(s.r, 1)}`).join(' ') };
  }
}
