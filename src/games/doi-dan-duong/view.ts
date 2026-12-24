import { TAU, View } from '../../shell/view';
import { BAT_X, CW, type DoiSim } from './sim';

const DARK = '#07080F';

export class DoiView extends View<DoiSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    this.camX = s.x;
    c.fillStyle = DARK;
    c.fillRect(-20, -20, 1000, 580);
    c.save();
    c.translate(-s.x, 0);
    const bx = s.x + BAT_X;
    const g = c.createRadialGradient(bx, s.y, 10, bx, s.y, 150);
    g.addColorStop(0, 'rgba(120,150,220,.28)');
    g.addColorStop(1, 'rgba(120,150,220,0)');
    c.fillStyle = g;
    c.fillRect(bx - 160, s.y - 160, 320, 320);
    const a = Math.max(1, Math.floor(s.x / CW) - 1);
    const b = Math.min(s.cols.length - 1, a + 41);
    for (let i = a; i < b; i++) {
      const k = s.cols[i];
      const p = s.cols[i - 1];
      const x = i * CW;
      const near = Math.max(0, 1 - Math.abs(x - bx) / 130) * 0.5;
      this.wall(x, p.top, k.top, -1, Math.max(k.lt, near), k.moss, i);
      this.wall(x, p.bot, k.bot, 1, Math.max(k.lb, near), k.moss, i);
    }
    for (const p of s.pulses) {
      c.globalAlpha = Math.max(0, 0.6 - p.r / 1100);
      c.lineWidth = 3;
      c.strokeStyle = '#8FE3FF';
      for (let q = 0; q < 3; q++) {
        c.beginPath();
        c.arc(p.x, p.y, Math.max(1, p.r - q * 14), 0, TAU);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    for (const m of s.moths) if (!m.eaten) this.moth(m.x, m.y, m.lit, m.gold);
    for (const o of s.owls) this.owl(o.x, o.y, o.mode === 'ngu' ? o.lit : 1, o.mode !== 'ngu', o.wake);
    if (!(s.safe > 0 && Math.floor(this.time * 12) % 2)) this.bat(bx, s.y);
    c.restore();
    this.bar(360, 512, 240, 14, s.food / 100, s.food < 30 ? '#FF7A5C' : '#F2C14E', 'rgba(255,255,255,.14)');
    this.text('No bụng', 350, 519, 17, '#D9DDF0', 'right', 700);
    if (s.chirps === 0) {
      this.text('Tối quá! Bấm để kêu, nghe tiếng dội mà bay', 520, 170, 28, '#fff', 'center', 800, DARK);
      this.text('Rê chuột lên xuống để lượn', 520, 206, 21, '#B9C6EE', 'center', 700, DARK);
    }
  }

  private wall(x: number, y0: number, y1: number, far: number, lit: number, moss: boolean, i: number): void {
    if (lit < 0.02) return;
    const c = this.c;
    // Âm chỉ cho thấy bề mặt, nên vách mờ dần vào trong
    for (let q = 0; q < 3; q++) {
      c.globalAlpha = lit * (0.9 - q * 0.3);
      const a = far * q * 20;
      const b = far * (q + 1) * 20;
      this.poly([x - CW, y0 + a, x, y1 + a, x, y1 + b, x - CW, y0 + b], moss ? '#1B3A26' : '#232E55');
    }
    c.globalAlpha = lit;
    this.line([x - CW, y0, x, y1], moss ? '#5FBF7A' : '#A9C6FF', 4);
    const d = far;
    if (moss) for (let q = 0; q < 3; q++) this.line([x - 20 + q * 8, (y0 + y1) / 2, x - 22 + q * 8, (y0 + y1) / 2 - d * (8 + ((i * 7 + q * 5) % 9))], '#5FBF7A', 3);
    else if (i % 3 === 0) this.line([x - 14, (y0 + y1) / 2 + d * 16, x - 4, (y0 + y1) / 2 + d * 26], '#5D78B8', 3);
    c.globalAlpha = 1;
  }

  private moth(x: number, y: number, lit: number, gold: boolean): void {
    const c = this.c;
    c.globalAlpha = Math.max(0.06, lit);
    const f = Math.abs(Math.sin(this.time * 16 + x)) * 9 + 4;
    const col = gold ? '#FFD34F' : '#E7DBC5';
    this.poly([x, y, x - f, y - 11, x - f - 2, y + 7], col);
    this.poly([x, y, x + f, y - 11, x + f + 2, y + 7], col);
    this.line([x, y - 6, x, y + 7], '#6B5137', 4);
    c.globalAlpha = 1;
  }

  private owl(x: number, y: number, lit: number, awake: boolean, wake: number): void {
    const c = this.c;
    c.globalAlpha = Math.max(0.25, lit);
    if (awake) {
      const f = Math.sin(this.time * 11) * 18;
      this.poly([x - 14, y, x - 58, y - 14 + f, x - 40, y + 16], '#6E4B33');
      this.poly([x + 14, y, x + 58, y - 14 + f, x + 40, y + 16], '#6E4B33');
    }
    this.box(x - 20, y - 24, 40, 48, 18, '#8A5E3F');
    this.poly([x - 19, y - 16, x - 15, y - 34, x - 5, y - 23], '#8A5E3F');
    this.poly([x + 19, y - 16, x + 15, y - 34, x + 5, y - 23], '#8A5E3F');
    c.globalAlpha = 1;
    const open = awake ? 1 : wake * 0.35;
    for (const d of [-9, 9]) {
      this.disc(x + d, y - 8, 8.5, open > 0 ? '#FFD34F' : '#5C3D28');
      if (open > 0) this.disc(x + d, y - 8, 3 + open * 2, '#1B1208');
      if (open < 1) this.line([x + d - 8, y - 8, x + d + 8, y - 8], '#5C3D28', 5 * (1 - open) + 1);
    }
    this.poly([x - 4, y, x + 4, y, x, y + 8], '#F2A33C');
  }

  private bat(x: number, y: number): void {
    const s = this.sim;
    const c = this.c;
    const f = Math.sin(this.time * 15) * 13;
    c.save();
    c.translate(x, y);
    c.rotate(Math.max(-0.45, Math.min(0.45, s.vy / 700)));
    for (const d of [-1, 1]) this.poly([0, -4, d * 20, -16 + f * 0.6, d * 42, -6 + f, d * 31, 4 + f * 0.6, d * 20, 5, d * 9, 9], '#7D6BB8');
    this.disc(0, 0, 14, '#A08DE0');
    this.poly([-11, -8, -12, -25, -2, -13], '#A08DE0');
    this.poly([11, -8, 12, -25, 2, -13], '#A08DE0');
    this.disc(-5, -2, 3.4, '#fff');
    this.disc(6, -2, 3.4, '#fff');
    this.disc(-4, -2, 1.8, DARK);
    this.disc(7, -2, 1.8, DARK);
    if (s.cool > 0.2) this.disc(3, 6, 4, DARK);
    c.restore();
  }
}
