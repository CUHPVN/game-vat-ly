import { View } from '../../shell/view';
import { BASE_Y, LAYER, type ThapBanhSim } from './sim';

const INK = '#4A2333';
const CAKE = ['#F49AB0', '#F7C873', '#A9D88E', '#8FCBE8', '#C5A3E6', '#F2A07B'];
const CREAM = ['#FFE3EA', '#FFF1CF', '#E8F7DC', '#E1F3FB', '#F0E5FB', '#FFE6D9'];

export class ThapBanhView extends View<ThapBanhSim> {
  private cam = 0;
  private trace: number[] = [];

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const want = Math.min(0, s.topY - 300);
    this.cam += (want - this.cam) * Math.min(1, dt * 5);
    this.camY = this.cam;
    const h = Math.min(1, -this.cam / 1600);
    const g = c.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, `rgb(${110 - 70 * h},${190 - 110 * h},${225 - 90 * h})`);
    g.addColorStop(1, `rgb(${255 - 130 * h},${225 - 90 * h},${205 - 20 * h})`);
    c.fillStyle = g;
    c.fillRect(-20, -20, 1000, 580);
    if (h > 0.4) for (let i = 0; i < 50; i++) this.disc((i * 173) % 960, (i * 89) % 540, 1.5 + (i % 3) * 0.7, `rgba(255,250,220,${(h - 0.4) * 1.4})`);
    for (let i = 0; i < 7; i++) {
      const y = 120 + i * 240 + this.cam * -0.5 - 1200;
      this.cloud(((i * 367 + this.time * 9) % 1200) - 100, y, 1 + (i % 3) * 0.3);
    }
    c.save();
    c.translate(0, -this.cam);
    this.table();
    const n = s.layers.length;
    s.layers.forEach((l, i) => {
      const y = BASE_Y - (i + 1) * LAYER;
      if (y > this.cam + 600) return;
      // Tầng càng cao càng lắc nhiều
      const dx = s.lean * (i / Math.max(1, n - 1));
      this.cake(l.x + dx, y, l.w, l.hue, l.deco);
    });
    for (const q of s.chunks) {
      c.save();
      c.translate(q.x, q.y + LAYER / 2);
      c.rotate(q.rot);
      this.cake(0, -LAYER / 2, q.w, q.hue, 0);
      c.restore();
    }
    if (s.phase !== 'over') this.mover();
    c.restore();
    this.graph(dt);
    if (n === 1 && s.tick > 0) {
      this.text('Bấm khi bóng bánh nằm đúng giữa tháp', 480, 96, 28, '#fff', 'center', 800, INK);
    } else if (s.damp) this.text('Bánh tắt dần: chờ là dễ hơn', 480, 96, 22, '#fff', 'center', 800, INK);
  }

  private mover(): void {
    const s = this.sim;
    const c = this.c;
    const y0 = s.topY - 130;
    const f = s.fall >= 0 ? s.fall / 0.12 : 0;
    const x = s.fall >= 0 ? s.fx0 + s.vx0 * s.fall : s.pos;
    const y = y0 + (s.topY - y0) * f * f;
    // Đường ray, vạch biên và vạch cân bằng
    this.line([480 - s.A - s.w / 2, y0 - 16, 480 + s.A + s.w / 2, y0 - 16], INK, 5);
    for (const d of [-1, 0, 1]) this.line([480 + d * s.amp, y0 - 25, 480 + d * s.amp, y0 - 7], d ? '#fff' : '#E8503A', 5);
    if (s.fall < 0) {
      this.line([x, y0 - 16, x, y0], INK, 6);
      this.box(x - 18, y0 - 24, 36, 14, 7, '#E8503A', INK, 3);
      const top = s.layers[s.layers.length - 1];
      const sx = s.shadow;
      const ok = Math.abs(sx - s.lean - top.x) < 9;
      c.globalAlpha = 0.5;
      this.box(sx - s.w / 2, s.topY + LAYER - 7, s.w, 7, 3, ok ? '#FFE14D' : INK);
      c.globalAlpha = 1;
    }
    this.cake(x, y, s.w, s.hue, 0);
  }

  private cake(x: number, y: number, w: number, hue: number, deco: number): void {
    const c = this.c;
    if (w < 1) return;
    this.box(x - w / 2, y, w, LAYER, Math.min(9, w / 2), CAKE[hue], INK, 4);
    c.save();
    c.beginPath();
    c.roundRect(x - w / 2 + 2, y + 2, Math.max(0, w - 4), LAYER - 4, Math.min(7, w / 2));
    c.clip();
    c.fillStyle = CREAM[hue];
    c.fillRect(x - w / 2, y, w, 10);
    // Kem chảy xuống
    for (let q = x - w / 2 + 8; q < x + w / 2 + 8; q += 17) this.disc(q, y + 9, 7 + Math.sin(q * 0.3 + hue) * 2, CREAM[hue]);
    c.restore();
    if (deco > 0) for (let i = 0; i < Math.min(9, deco + 1); i++) {
      const q = x + (i - Math.min(8, deco) / 2) * Math.min(22, w / 10);
      if (Math.abs(q - x) < w / 2 - 6) this.disc(q, y + LAYER - 10, 3.5, '#FFE14D', INK, 1.5);
    }
  }

  private table(): void {
    this.box(300, BASE_Y, 360, 18, 9, '#fff', INK, 5);
    this.poly([440, BASE_Y + 18, 520, BASE_Y + 18, 540, BASE_Y + 60, 420, BASE_Y + 60], '#F4E4EA');
    this.line([440, BASE_Y + 18, 420, BASE_Y + 60, 540, BASE_Y + 60, 520, BASE_Y + 18], INK, 5);
    this.c.fillStyle = '#C97A8C';
    this.c.fillRect(-20, BASE_Y + 60, 1000, 400);
    this.c.fillStyle = INK;
    this.c.fillRect(-20, BASE_Y + 60, 1000, 5);
  }

  private cloud(x: number, y: number, k: number): void {
    const c = this.c;
    c.globalAlpha = 0.75;
    for (const [dx, dy, r] of [[0, 0, 26], [28, 6, 20], [-28, 7, 19], [8, -14, 20]]) this.disc(x + dx * k, y + dy * k, r * k, '#fff');
    c.globalAlpha = 1;
  }

  /** Đồ thị li độ theo thời gian, vẽ dọc bên trái cho khớp với chuyển động ngang. */
  private graph(dt: number): void {
    const s = this.sim;
    if (dt > 0 && s.fall < 0 && s.phase === 'playing') {
      this.trace.push((s.pos - 480) / 330);
      if (this.trace.length > 190) this.trace.shift();
    }
    this.box(18, 296, 190, 228, 14, 'rgba(255,250,244,.92)', INK, 4);
    this.line([113, 312, 113, 508], '#E8503A', 2);
    this.line([32, 318, 194, 318], INK, 2);
    this.text('x', 192, 332, 17, INK, 'center', 800);
    this.text('t', 124, 502, 17, INK, 'center', 800);
    const p: number[] = [];
    this.trace.forEach((v, i) => p.push(113 + v * 74, 318 + (this.trace.length - i)));
    if (p.length > 3) this.line(p, '#2F7FC4', 3.5);
    const v = this.trace[this.trace.length - 1] ?? 0;
    this.disc(113 + v * 74, 318, 6, '#2F7FC4', INK, 2.5);
  }
}
