import { View } from '../../shell/view';
import { type BiDienSim, PIV, R, TOP, WALLS, X0, X1 } from './sim';

const INK = '#1B1B3A';
const RED = '#FF5D5D';
const BLUE = '#4CA8FF';

export class BiDienView extends View<BiDienSim> {
  private map: HTMLCanvasElement | null = null;
  private mapOf: unknown = null;

  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#3B2A6B';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 16; i++) { const on = (Math.floor(this.time * 4) + i) % 3 === 0; for (const x of [246, 714]) this.disc(x, 72 + i * 30, 6, on ? '#FFE27A' : '#6B4FA8', INK, 3); }
    this.box(X0 - 8, TOP - 8, X1 - X0 + 16, 520, 26, '#241B52', INK, 6);
    c.save();
    c.beginPath(); c.roundRect(X0, TOP, X1 - X0, 520, 20); c.clip();
    c.imageSmoothingEnabled = true;
    c.drawImage(this.field(), X0, TOP, X1 - X0, 490);
    c.restore();
    for (const w of WALLS) { this.line(w, INK, 14); this.line(w, '#F2C14E', 8); }
    this.poly([X0, 398, X0, 560, 372, 560, 372, 466], '#4A3788');
    this.poly([X1, 398, X1, 560, 588, 560, 588, 466], '#4A3788');
    for (const l of s.lamps) {
      const r = 15 + l.pop * 8;
      if (l.on) this.disc(l.x, l.y, r + 9, 'rgba(255,226,122,.25)');
      this.disc(l.x, l.y, r, l.on ? '#FFE27A' : '#5C5790', INK, 4);
      this.box(l.x - 6, l.y + 11, 12, 8, 2, '#B9BEDA', INK, 3);
    }
    for (const o of s.bumps) {
      const r = o.r + o.pop * 5;
      this.disc(o.x, o.y, r + 6, o.q > 0 ? 'rgba(255,93,93,.35)' : 'rgba(76,168,255,.35)');
      this.disc(o.x, o.y, r, o.q > 0 ? RED : BLUE, INK, 5);
      this.disc(o.x, o.y, r * 0.62, '#fff', INK, 3);
      this.text(o.q > 0 ? '+' : '−', o.x, o.y + 1, 30, o.q > 0 ? '#D42C2C' : '#1F6FC4', 'center', 800);
    }
    PIV.forEach((p, i) => {
      const e = s.tipOf(i);
      this.line([p.x, p.y, e.x, e.y], INK, 25);
      this.line([p.x, p.y, e.x, e.y], s.held[i] ? '#FFE27A' : '#FF8A3D', 16);
      this.disc(p.x, p.y, 6, INK);
    });
    if (s.save > 0 && s.ready <= 0) this.text('đang được trả bi', 480, 524, 15, '#FFE27A', 'center', 700, INK);
    this.ball();
    this.panel();
  }

  /** Bản đồ điện thế: đỏ là cao, xanh là thấp. Chỉ dựng lại khi đổi bàn. */
  private field(): HTMLCanvasElement {
    const s = this.sim;
    if (this.map && this.mapOf === s.bumps) return this.map;
    const W = 109;
    const H = 122;
    const m = document.createElement('canvas');
    m.width = W;
    m.height = H;
    const g = m.getContext('2d');
    if (!g) return m;
    const d = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = s.volt(X0 + (x + 0.5) * 4, TOP + (y + 0.5) * 4.02) / 150;
      const u = Math.max(-1, Math.min(1, v));
      const step = Math.round(u * 7) / 7;
      const a = Math.abs(step);
      const base = [36, 27, 82];
      const top = step > 0 ? [214, 60, 96] : [32, 116, 214];
      const i = (y * W + x) * 4;
      for (let k = 0; k < 3; k++) d.data[i + k] = base[k] + (top[k] - base[k]) * a * 0.75;
      d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    this.map = m;
    this.mapOf = s.bumps;
    return m;
  }

  private ball(): void {
    const s = this.sim;
    const col = s.sign > 0 ? RED : BLUE;
    for (let i = 0; i < s.trail.length; i += 2) { this.c.globalAlpha = (i / s.trail.length) * 0.4; this.disc(s.trail[i], s.trail[i + 1], R * (0.4 + (i / s.trail.length) * 0.6), col); }
    this.c.globalAlpha = 1;
    this.disc(s.ball.x, s.ball.y, R + 1, col, '#fff', 3);
    this.text(s.sign > 0 ? '+' : '−', s.ball.x, s.ball.y + 1, 20, '#fff', 'center', 800);
    if (s.ready > 0 && s.phase === 'playing') this.text('Bấm để thả bi', 480, 116, 22, '#fff', 'center', 800, INK);
  }

  /** Bảng năng lượng: động năng và thế năng đổi qua lại. */
  private panel(): void {
    const s = this.sim;
    this.box(20, 74, 200, 300, 16, '#FFF6E3', INK, 5);
    this.text('Năng lượng của bi', 120, 100, 18, INK, 'center', 800);
    const live = s.ready <= 0;
    const K = live ? Math.min(1, (s.speed / 820) ** 2 * 1.6) : 0;
    const W = live ? Math.max(-1, Math.min(1, s.W / 220)) : 0;
    const y = 250;
    this.box(44, 122, 44, 200, 8, '#E9DFCB', INK, 4);
    this.box(47, 319 - 194 * K, 38, 194 * K, 5, '#FFB52E');
    this.text('động năng', 66, 340, 14, INK, 'center', 700);
    this.box(148, 122, 44, 200, 8, '#E9DFCB', INK, 4);
    const mid = 222;
    if (W > 0) this.box(151, mid - 97 * W, 38, 97 * W, 4, RED); else this.box(151, mid, 38, -97 * W, 4, BLUE);
    this.line([144, mid, 196, mid], INK, 3);
    this.text('0', 204, mid, 14, INK, 'left', 700);
    this.text('thế năng', 170, 340, 14, INK, 'center', 700);
    this.text('W = q·V', 120, 360, 16, INK, 'center', 800);
    void y;
    this.box(740, 74, 200, 300, 16, '#FFF6E3', INK, 5);
    this.text('Bi đang mang', 840, 100, 18, INK, 'center', 800);
    this.disc(840, 160, 38, s.sign > 0 ? RED : BLUE, INK, 5);
    this.text(s.sign > 0 ? '+' : '−', 840, 162, 56, '#fff', 'center', 800);
    this.bar(780, 214, 120, 14, 1 - s.cool / s.coolMax, s.cool > 0 ? '#B9AEC9' : '#59C36A', INK);
    this.text(s.cool > 0 ? 'đang nạp' : 'E: đổi dấu', 840, 246, 17, INK, 'center', 800);
    this.disc(772, 284, 11, s.sign > 0 ? RED : BLUE, INK, 3);
    this.text('trụ này đẩy', 792, 285, 16, INK, 'left', 700);
    this.disc(772, 318, 11, s.sign > 0 ? BLUE : RED, INK, 3);
    this.text('trụ này hút', 792, 319, 16, INK, 'left', 700);
    this.disc(772, 350, 9, '#5C5790', INK, 3);
    this.text('đèn cần thắp', 792, 351, 16, INK, 'left', 700);
    if (s.lit < 4) { this.text('Bấm nửa trái hoặc', 120, 410, 17, '#fff', 'center', 700, INK); this.text('nửa phải để gạt', 120, 432, 17, '#fff', 'center', 700, INK); this.text('← → cũng được', 120, 454, 17, '#fff', 'center', 700, INK); }
  }
}
