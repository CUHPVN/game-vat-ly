import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import type { LissajousSim } from './sim';

const CREAM = '#EFE3CB';
const RED = '#D23B34';
const CRT = '#63F2E4';

export class LissajousView extends View<LissajousSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#17151B';
    c.fillRect(-20, -20, 1000, 580);
    this.corridor();
    c.fillStyle = '#221F28';
    c.fillRect(-20, 138, 1000, 420);
    c.fillStyle = '#3A3440';
    c.fillRect(-20, 134, 1000, 6);
    if (!s.locks.length) return;
    this.safeDoor();
    this.scope();
    this.info();
  }

  /** Hành lang phía trên: bóng bảo vệ và luồng đèn pin. */
  private corridor(): void {
    const s = this.sim;
    const c = this.c;
    c.fillStyle = '#2B2631';
    c.fillRect(-20, 40, 1000, 96);
    for (let i = 0; i < 6; i++) this.box(40 + i * 160, 54, 70, 82, 3, '#1D1A22');
    this.box(405, 48, 150, 90, 4, s.danger > 0.15 ? '#5A2523' : '#33495A');
    this.text('Phòng két', 480, 62, 16, CREAM, 'center', 700);
    const gx = s.guardX * 960;
    const dir = Math.sign(s.guardV);
    c.globalAlpha = 0.32;
    this.poly([gx + dir * 14, 92, gx + dir * 190, 52, gx + dir * 190, 136], '#FFE7A0');
    c.globalAlpha = 1;
    const w = Math.sin(this.time * 9) * 7;
    this.line([gx - 4, 116, gx - 6 - w, 135], '#0E0D11', 7);
    this.line([gx + 4, 116, gx + 6 + w, 135], '#0E0D11', 7);
    this.box(gx - 13, 82, 26, 38, 9, '#0E0D11');
    this.disc(gx, 72, 11, '#0E0D11');
    this.box(gx - 14, 60, 28, 7, 3, '#0E0D11');
    this.disc(gx + dir * 14, 92, 5, '#FFE7A0');
    if (s.danger > 0.15 && Math.sin(this.time * 16) > -0.3) this.text(s.on ? 'NHẢ RA!' : 'Im lặng…', 480, 112, 30, s.on ? '#FF6B5E' : '#FFE7A0', 'center', 800, '#17151B');
  }

  private safeDoor(): void {
    const s = this.sim;
    const c = this.c;
    // Màn dao động kí nằm bên trái, két và núm vặn bên phải
    this.box(620, 160, 312, 318, 22, '#4A4450', '#0E0D11', 5);
    this.box(638, 178, 276, 282, 14, '#5B5463');
    const cx = 776;
    const cy = 316;
    this.disc(cx, cy, 104, '#38333D', '#0E0D11', 4);
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * 0.75 + (i / 40) * Math.PI * 1.5;
      const r = i % 5 ? 92 : 86;
      this.line([cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * 98, cy + Math.sin(a) * 98], CREAM, i % 5 ? 2 : 4);
    }
    const a = Math.PI * 0.75 + s.dial * Math.PI * 1.5;
    c.save();
    c.translate(cx, cy);
    c.rotate(a);
    this.disc(0, 0, 70, '#8D8694', '#0E0D11', 4);
    for (let i = 0; i < 12; i++) this.disc(Math.cos((i / 12) * TAU) * 62, Math.sin((i / 12) * TAU) * 62, 5, '#5B5463');
    this.box(28, -5, 38, 10, 5, RED);
    c.restore();
    const k = s.lock;
    this.text(k.knob === 'R0' ? 'R₀' : 'f', cx, cy - 13, 25, '#17151B', 'center', 800);
    this.text(k.knob === 'R0' ? `${Math.round(k.r0)} Ω` : `${Math.round(k.f)} Hz`, cx, cy + 15, 23, '#17151B', 'center', 800);
    s.locks.forEach((q, i) => {
      const x = cx + (i - (s.locks.length - 1) / 2) * 52;
      this.box(x - 21, 186, 42, 24, 8, q.open ? '#3FBF7F' : i === s.li ? '#FFE7A0' : '#38333D');
      this.text(q.open ? 'mở' : q.part, x, 199, 17, q.open || i === s.li ? '#17151B' : '#8D8694', 'center', 800);
    });
    this.text('Giữ chuột và kéo ngang', cx, 444, 17, CREAM, 'center', 600);
  }

  private scope(): void {
    const s = this.sim;
    const c = this.c;
    const cx = 330;
    const cy = 316;
    this.box(150, 156, 360, 326, 24, '#6A6459', '#0E0D11', 5);
    this.box(172, 176, 316, 280, 26, s.on ? '#0B2B2E' : '#0A1516');
    c.save();
    c.beginPath();
    c.roundRect(172, 176, 316, 280, 26);
    c.clip();
    for (let i = -4; i <= 4; i++) {
      this.line([cx + i * 35, 176, cx + i * 35, 456], 'rgba(99,242,228,.10)', 1.5);
      this.line([172, cy + i * 35, 488, cy + i * 35], 'rgba(99,242,228,.10)', 1.5);
    }
    if (s.on) {
      const { x, y } = s.shape;
      const sc = s.lock.part === 'R' ? 190 : 134;
      const near = s.error < s.tol;
      const col = near ? '#B9FF8A' : CRT;
      // Hình mẫu cần đạt: đoạn thẳng nghiêng 45° hoặc đường tròn
      c.setLineDash([5, 9]);
      c.globalAlpha = 0.5;
      if (s.lock.part === 'R') this.line([cx - 95, cy - 95, cx + 95, cy + 95], '#FFE7A0', 2.5);
      else {
        c.beginPath();
        c.arc(cx, cy, 134 / Math.SQRT2, 0, TAU);
        c.strokeStyle = '#FFE7A0';
        c.lineWidth = 2.5;
        c.stroke();
      }
      c.setLineDash([]);
      c.globalAlpha = 1;
      const pts: number[] = [];
      const jit = s.suspicion > 50 ? (s.suspicion - 50) * 0.05 : 0.6;
      const phase = s.lock.part === 'R' ? 0 : s.lock.part === 'C' ? Math.PI / 2 : -Math.PI / 2;
      for (let i = 0; i <= 72; i++) {
        const w = (i / 72) * TAU;
        pts.push(cx + Math.sin(w) * x * sc + (Math.random() - 0.5) * jit, cy + Math.sin(w + phase) * y * sc + (Math.random() - 0.5) * jit);
      }
      this.line(pts, near ? 'rgba(185,255,138,.22)' : 'rgba(99,242,228,.22)', 13);
      this.line(pts, col, 4);
      const w = this.time * 5;
      this.disc(cx + Math.sin(w) * x * sc, cy + Math.sin(w + phase) * y * sc, 7, '#fff');
      if (s.hold > 0) {
        c.beginPath();
        c.arc(cx, cy, 24, -Math.PI / 2, -Math.PI / 2 + (s.hold / s.need) * TAU);
        c.strokeStyle = '#B9FF8A';
        c.lineWidth = 7;
        c.stroke();
      }
    } else {
      this.text('Màn đang tắt', cx, cy - 12, 22, 'rgba(99,242,228,.6)', 'center', 700);
      this.text('Giữ chuột để bật', cx, cy + 16, 19, 'rgba(99,242,228,.45)', 'center', 600);
    }
    c.restore();
    this.text('X: điện áp trên R₀', 330, 470, 15, '#17151B', 'center', 700);
  }

  private info(): void {
    const s = this.sim;
    const k = s.lock;
    const names = { R: 'điện trở', C: 'tụ điện', L: 'cuộn dây' } as const;
    const goal = k.part === 'R' ? 'Vặn tới khi vạch sáng nghiêng đúng 45°' : 'Vặn tới khi hình bầu dục thành hình tròn';
    const msg = s.readT > 0 ? s.lastRead : `Khoá ${names[k.part]}: ${goal}`;
    this.text(msg, 480, 508, 22, s.readT > 0 ? '#B9FF8A' : CREAM, 'center', 700);
    // Thanh nghi ngờ
    const c = this.c;
    this.box(60, 170, 26, 290, 13, '#17151B', '#4A4450', 3);
    const h = 284 * (s.suspicion / 100);
    if (h > 4) this.box(63, 457 - h, 20, h, 10, s.suspicion > 65 ? RED : '#E0A030');
    c.save();
    c.translate(112, 316);
    c.rotate(-Math.PI / 2);
    this.text(`Nghi ngờ ${vn(s.suspicion)}%`, 0, 0, 18, s.suspicion > 65 ? '#FF8C82' : CREAM, 'center', 700);
    c.restore();
  }
}
