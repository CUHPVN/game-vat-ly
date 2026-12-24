import { TAU, View } from '../../shell/view';
import { BR, FX0, FX1, FY0, FY1, type GonSim, type Shot } from './sim';

const INK = '#20302A';
const POS = '#E8503A';
const NEG = '#3673D6';

export class GonView extends View<GonSim> {
  private tail: number[] = [];

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    c.fillStyle = '#3E7D53';
    c.fillRect(-20, -20, 1000, 580);
    this.box(FX0 - 14, FY0 - 14, FX1 - FX0 + 28, FY1 - FY0 + 28, 26, '#8C5E3C', INK, 5);
    this.box(FX0, FY0, FX1 - FX0, FY1 - FY0, 16, '#79C46B', INK, 4);
    c.save();
    c.beginPath();
    c.roundRect(FX0 + 2, FY0 + 2, FX1 - FX0 - 4, FY1 - FY0 - 4, 14);
    c.clip();
    for (let i = 0; i < 12; i += 2) {
      c.fillStyle = '#84CD75';
      c.fillRect(FX0 + i * 74, FY0, 74, FY1 - FY0);
    }
    this.fieldLines();
    c.restore();
    this.disc(s.cup.x, s.cup.y, s.cupR + 5, '#5FA853');
    this.disc(s.cup.x, s.cup.y, s.cupR, INK);
    if (s.sink <= 0) {
      this.line([s.cup.x, s.cup.y, s.cup.x, s.cup.y - 70], '#fff', 5);
      this.poly([s.cup.x + 2, s.cup.y - 70, s.cup.x + 40 + Math.sin(this.time * 5) * 4, s.cup.y - 58, s.cup.x + 2, s.cup.y - 44], POS);
      this.text(String(s.hole), s.cup.x + 14, s.cup.y - 57, 17, '#fff', 'center', 800);
    }
    for (const b of s.walls) {
      this.box(b.x + 4, b.y + 6, b.w, b.h, 7, 'rgba(32,48,42,.25)');
      this.box(b.x, b.y, b.w, b.h, 7, '#B77B4C', INK, 4);
      for (let y = b.y + 16; y < b.y + b.h - 4; y += 18) this.line([b.x + 3, y, b.x + b.w - 3, y], '#9A6339', 3);
    }
    for (const q of s.coins) if (!q.got) {
      const k = Math.abs(Math.cos(this.time * 3 + q.x));
      c.beginPath();
      c.ellipse(q.x, q.y, 10 * k + 2, 11, 0, 0, TAU);
      c.fillStyle = '#FFD84D';
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 2.5;
      c.stroke();
    }
    for (const p of s.posts) {
      const r = 20 + Math.abs(p.q) * 5;
      this.disc(p.x, p.y, r + 9 + Math.sin(this.time * 4 + p.x) * 3, p.q > 0 ? 'rgba(232,80,58,.25)' : 'rgba(54,115,214,.25)');
      this.disc(p.x, p.y, 22, p.q > 0 ? POS : NEG, INK, 4);
      this.text(p.q > 0 ? '+' : '−', p.x, p.y + 1, 30, '#fff', 'center', 800);
    }
    this.preview();
    this.ball(dt);
    if (s.hole === 1 && s.used === 0 && s.tick > 0 && !s.aim) this.text('Kéo ngược từ quả bóng rồi thả tay để đánh', 480, 100, 26, '#fff', 'center', 800, INK);
    else if (s.moving && !s.flipped && s.hole < 4) this.text('Bấm để đổi dấu bóng (một lần mỗi cú)', 480, 100, 22, '#fff', 'center', 800, INK);
  }

  /** Vạch nhỏ chỉ hướng lực lên quả bóng ở từng chỗ trên sân. */
  private fieldLines(): void {
    const s = this.sim;
    for (let x = FX0 + 34; x < FX1; x += 52) for (let y = FY0 + 30; y < FY1; y += 52) {
      let ax = 0;
      let ay = 0;
      for (const p of s.posts) {
        const dx = x - p.x;
        const dy = y - p.y;
        const d2 = dx * dx + dy * dy + 400;
        ax += (dx / Math.sqrt(d2)) * ((p.q * s.ball.sign) / d2);
        ay += (dy / Math.sqrt(d2)) * ((p.q * s.ball.sign) / d2);
      }
      const f = Math.hypot(ax, ay) * 12000;
      if (f < 0.12) continue;
      const k = Math.min(17, 4 + f * 9);
      const a = Math.atan2(ay, ax);
      const ex = x + Math.cos(a) * k;
      const ey = y + Math.sin(a) * k;
      this.c.globalAlpha = Math.min(0.5, 0.12 + f * 0.3);
      this.line([x - Math.cos(a) * k, y - Math.sin(a) * k, ex, ey], '#fff', 3);
      this.line([ex - Math.cos(a - 0.6) * 7, ey - Math.sin(a - 0.6) * 7, ex, ey, ex - Math.cos(a + 0.6) * 7, ey - Math.sin(a + 0.6) * 7], '#fff', 3);
    }
    this.c.globalAlpha = 1;
  }

  private preview(): void {
    const s = this.sim;
    if (!s.aim) return;
    const p = s.power(s.aim.x, s.aim.y);
    const q: Shot = { ...s.ball, vx: p.vx, vy: p.vy };
    this.line([s.ball.x, s.ball.y, s.aim.x, s.aim.y], 'rgba(255,255,255,.55)', 4);
    const n = s.hole < 4 ? 75 : 46;
    for (let i = 0; i < n; i++) {
      const h = s.move(q, 1 / 60);
      if (i % 5 === 4) this.disc(q.x, q.y, 5 - i * (2.8 / n), '#fff', INK, 1.5);
      if (h === 'cup') break;
    }
    const f = p.v / 690;
    this.bar(s.ball.x - 34, s.ball.y + 26, 68, 11, f, f > 0.8 ? POS : '#FFD84D', 'rgba(32,48,42,.6)');
  }

  private ball(dt: number): void {
    const s = this.sim;
    const b = s.ball;
    const col = b.sign > 0 ? POS : NEG;
    if (s.moving && dt > 0) this.tail.push(b.x, b.y);
    if (!s.moving && this.tail.length && !s.aim) this.tail.splice(0, 4);
    if (this.tail.length > 70) this.tail.splice(0, 2);
    if (this.tail.length > 3) {
      this.c.globalAlpha = 0.5;
      this.line(this.tail, '#fff', 6);
      this.c.globalAlpha = 1;
    }
    const k = s.sink > 0 ? Math.max(0, s.sink / 0.9 - 0.3) : 1;
    const x = s.sink > 0 ? s.cup.x : b.x;
    const y = s.sink > 0 ? s.cup.y : b.y;
    this.disc(x + 3, y + 5, BR * k, 'rgba(32,48,42,.3)');
    this.disc(x, y, BR * k + 1, '#fff', INK, 3);
    this.disc(x, y, BR * k * 0.72, col);
    if (k > 0.6) this.text(b.sign > 0 ? '+' : '−', x, y + 0.5, 17, '#fff', 'center', 800);
    if (!s.moving && s.sink <= 0 && !s.aim) {
      this.c.beginPath();
      this.c.arc(x, y, 20 + Math.sin(this.time * 5) * 3, 0, TAU);
      this.c.strokeStyle = '#fff';
      this.c.lineWidth = 3;
      this.c.stroke();
    }
  }
}
