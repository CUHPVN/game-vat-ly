import { Sim } from '../../core/sim';
import { type Input, vn } from '../../core/types';

export const LAYER = 34;
export const BASE_Y = 470;
export interface Layer { x: number; w: number; hue: number; deco: number }
export interface Chunk { x: number; y: number; w: number; vx: number; vy: number; rot: number; hue: number }

/** Tầng bánh dao động điều hoà x = A·cos(ωt + φ). Bấm để thả, phần lệch bị cắt bỏ. */
export class ThapBanhSim extends Sim {
  layers: Layer[] = [];
  chunks: Chunk[] = [];
  A = 300;
  T = 2.6;
  ph = 0;
  damp = 0;
  tau = 0;
  w = 240;
  fall = -1;
  fx0 = 0;
  vx0 = 0;
  combo = 0;
  sway = 0;
  hue = 0;
  bestCombo = 0;
  perfects = 0;
  spare = 3;

  protected init(): void {
    this.layers = [{ x: 480, w: 260, hue: 0, deco: 0 }];
    this.chunks = [];
    this.w = 240;
    this.combo = this.bestCombo = this.perfects = this.sway = 0;
    this.spare = 3;
    this.hud('spare', '♥♥♥');
    this.newLayer();
    this.hud('floors', 0);
    this.hud('combo', '0');
  }

  get om(): number { return (2 * Math.PI) / this.T; }
  /** Biên độ hiện tại, giảm dần nếu tầng này tắt dần. */
  get amp(): number { return Math.max(26, this.A * Math.exp(-this.damp * this.tau)); }
  get pos(): number { return 480 + this.amp * Math.cos(this.om * this.tau + this.ph); }
  get vel(): number { return -this.amp * this.om * Math.sin(this.om * this.tau + this.ph); }
  /** Tháp cao thì đung đưa quanh gốc. */
  get lean(): number { return this.sway * Math.sin(this.t * 1.7); }
  get topY(): number { return BASE_Y - this.layers.length * LAYER; }
  /** Chỗ bánh sẽ chạm nếu thả ngay: bánh rơi 0,12 giây và vẫn trôi theo quán tính. */
  get shadow(): number { return this.pos + this.vel * 0.12; }

  private newLayer(): void {
    const n = this.layers.length;
    const lvl = Math.min(1, n / 45);
    this.A = this.rng.range(190, 300);
    this.T = this.rng.range(3.2, 3.8) + Math.max(0, 8 - n) * 0.1 - lvl * 1.65;
    this.ph = this.rng.next() < 0.5 ? 0 : Math.PI;
    // Thỉnh thoảng có tầng tắt dần: chờ lâu thì dễ nhưng mất điểm thưởng nhanh tay
    this.damp = n > 6 && this.rng.next() < 0.22 ? 0.22 : 0;
    this.tau = 0;
    this.fall = -1;
    this.hue = n % 6;
    this.sway = n < 12 ? 0 : Math.min(26, (n - 11) * 1.3);
    this.hud('period', `${vn(this.T, 1)} s`);
    this.hud('amp', this.damp ? 'tắt dần' : `${Math.round(this.A / 10)} cm`);
  }

  private land(): void {
    const top = this.layers[this.layers.length - 1];
    const x = this.fx0 + this.vx0 * 0.12 - this.lean;
    const off = x - top.x;
    const y = this.topY;
    if (Math.abs(off) < (this.layers.length < 10 ? 16 : 11)) {
      this.combo += 1;
      this.perfects += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      // Từ cú chuẩn thứ ba trở đi bánh nở rộng lại
      if (this.combo >= 3) this.w = Math.min(260, this.w + 18);
      this.layers.push({ x: top.x, w: this.w, hue: this.hue, deco: this.combo });
      const pts = 20 + this.combo * 10;
      this.addScore(pts);
      this.fx('float', 480, y - 34, { text: this.combo > 1 ? `Chuẩn x${this.combo}! +${pts}` : `Chuẩn! +${pts}`, tone: 'gold', size: 26 + Math.min(16, this.combo * 2) });
      this.fx('ring', top.x + this.lean, y + LAYER / 2, { tone: 'gold', n: 90 + this.combo * 12 });
      this.fx('burst', top.x + this.lean, y + LAYER / 2, { tone: 'gold', n: 14 });
      this.sfx('perfect', 0.8 + Math.min(1.2, this.combo * 0.1));
      this.hitStop(3);
    } else {
      const left = Math.max(top.x - top.w / 2, x - this.w / 2);
      const right = Math.min(top.x + top.w / 2, x + this.w / 2);
      const keep = right - left;
      this.combo = 0;
      if (keep < 10) {
        this.chunks.push({ x: x + this.lean, y, w: this.w, vx: this.vx0 * 0.4, vy: 0, rot: 0, hue: this.hue });
        this.sfx('error');
        this.fx('shake', 0, 0, { n: 14 });
        if (this.spare > 0) {
          // Còn đế dự phòng: đặt một đế rộng lên đỉnh rồi làm tiếp
          this.spare -= 1;
          this.hud('spare', '♥'.repeat(this.spare) || '–');
          this.w = Math.max(this.w, 170);
          top.w = Math.max(top.w, 190);
          this.fx('float', 480, y - 50, { text: this.spare ? `Rơi rồi! Còn ${this.spare} đế dự phòng` : 'Rơi rồi! Đế cuối cùng', tone: 'bad', size: 28 });
          this.hud('combo', '0');
          this.newLayer();
          return;
        }
        const n = this.layers.length - 1;
        this.end('Rơi mất bánh rồi', [`Tháp cao ${n} tầng, ${this.perfects} lần đặt chuẩn`, 'Mẹo: bánh qua giữa nhanh nhất, nên nhìn bóng của nó trên tháp mà bấm'], n >= 25);
        return;
      }
      const cut = this.w - keep;
      const side = Math.sign(off);
      this.chunks.push({ x: (side > 0 ? right + cut / 2 : left - cut / 2) + this.lean, y, w: cut, vx: side * 90, vy: -60, rot: 0, hue: this.hue });
      this.w = keep;
      this.layers.push({ x: (left + right) / 2, w: keep, hue: this.hue, deco: 0 });
      this.addScore(10);
      this.fx('burst', (side > 0 ? right : left) + this.lean, y + LAYER / 2, { tone: 'info', n: 8 });
      this.fx('float', (side > 0 ? right : left) + this.lean, y - 10, { text: side > 0 ? 'Lệch phải' : 'Lệch trái', tone: 'info', size: 20 });
      this.sfx('land', 0.9);
    }
    this.hud('floors', this.layers.length - 1);
    this.hud('combo', String(this.combo));
    if ((this.layers.length - 1) % 10 === 0) {
      this.addScore(100);
      this.fx('float', 480, this.topY - 90, { text: `${this.layers.length - 1} tầng! +100`, tone: 'good', size: 38 });
      this.sfx('win');
    }
    this.newLayer();
  }

  protected step(dt: number, input: Input): void {
    for (const q of this.chunks) {
      q.vy += 900 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.rot += q.vx * 0.012 * dt;
    }
    this.chunks = this.chunks.filter((q) => q.y < this.topY + 900);
    if (this.fall >= 0) {
      this.fall += dt;
      if (this.fall >= 0.12) this.land();
      return;
    }
    this.tau += dt;
    if (input.btnPressed && this.tau > 0.15) {
      this.fall = 0;
      this.fx0 = this.pos;
      this.vx0 = this.vel;
      this.sfx('whoosh');
    }
    if (this.tau > 14) {
      // Để nguội quá lâu thì bánh tự rơi
      this.fall = 0;
      this.fx0 = this.pos;
      this.vx0 = this.vel;
    }
  }

  debug(): Record<string, unknown> {
    return { floors: this.layers.length - 1, w: Math.round(this.w), T: +this.T.toFixed(2), combo: this.combo };
  }
}
