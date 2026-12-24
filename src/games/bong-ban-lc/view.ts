import { lerp } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type Ball, BOT, type BongBanSim, type Mob, PL, PR, TOP } from './sim';

const INK = '#1C1A33';

export class BongBanView extends View<BongBanSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#F3EFE4';
    c.fillRect(-20, -20, 1000, 580);
    // Hai nửa bàn: bên tụ vàng, bên cuộn dây xanh, sáng theo chỗ năng lượng đang nằm
    const b = s.balls[0];
    const q = b ? s.share(b) : 0.5;
    const g = c.createLinearGradient(PL, 0, PR, 0);
    g.addColorStop(0, `rgb(255,${Math.round(lerp(232, 206, q))},${Math.round(lerp(190, 92, q))})`);
    g.addColorStop(0.5, '#F7F1DF');
    g.addColorStop(1, `rgb(${Math.round(lerp(96, 186, q))},${Math.round(lerp(184, 220, q))},240)`);
    c.beginPath();
    c.roundRect(24, TOP - 14, 912, BOT - TOP + 28, 26);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.stroke();
    c.setLineDash([14, 14]);
    this.line([480, TOP, 480, BOT], 'rgba(28,26,51,.22)', 4);
    c.setLineDash([]);
    this.text('C', 190, 290, 190, 'rgba(28,26,51,.06)', 'center', 800);
    this.text('L', 770, 290, 190, 'rgba(28,26,51,.06)', 'center', 800);
    for (const m of s.mobs) this.mob(m);
    this.capacitor();
    this.coil();
    for (const k of s.balls) this.ball(k);
    this.energy(q);
    if (s.wave === 1 && s.t < 9 && s.tick > 0) {
      this.text('Rê lên xuống: hai vợt cùng chạy theo tay bạn', 480, 116, 24, '#fff', 'center', 800, INK);
      this.text('Bấm ngay trước khi bóng chạm vợt để bơm năng lượng', 480, 146, 19, '#FFE27A', 'center', 700, INK);
    }
  }

  private capacitor(): void {
    const s = this.sim;
    const y = s.y;
    const h = s.half;
    const k = s.swing > 0 ? 8 : 0;
    this.box(PL - 34, y - h, 11, h * 2, 4, '#8A7A4C', INK, 4);
    this.box(PL - 14 + k, y - h, 15, h * 2, 6, s.swing > 0 ? '#FFF3B0' : '#FFC93C', INK, 5);
    for (let i = -1; i <= 1; i++) this.text('+', PL - 6 + k, y + i * h * 0.6, 15, INK, 'center', 800);
  }

  private coil(): void {
    const s = this.sim;
    const c = this.c;
    const y = s.y;
    const h = s.half;
    const k = s.swing > 0 ? 8 : 0;
    this.box(PR - 1 - k, y - h, 15, h * 2, 7, s.swing > 0 ? '#D6F1FF' : '#4FA9E8', INK, 5);
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.ellipse(PR + 24, y - h + (h / 6) * (1 + i * 2), 12, h / 6.4, 0, 0, TAU);
      c.strokeStyle = INK;
      c.lineWidth = 8;
      c.stroke();
      c.strokeStyle = '#E8804A';
      c.lineWidth = 4;
      c.stroke();
    }
  }

  private ball(b: Ball): void {
    const s = this.sim;
    const q = s.share(b);
    const col = `rgb(${Math.round(lerp(63, 255, q))},${Math.round(lerp(150, 190, q))},${Math.round(lerp(235, 40, q))})`;
    if (b.tail.length > 3) {
      this.c.globalAlpha = 0.35;
      this.line(b.tail, col, 14);
      this.c.globalAlpha = 1;
    }
    const r = 11 + s.E * 0.05;
    this.disc(b.x, b.y, r + 7 + Math.sin(this.time * 14) * 2, `rgba(255,255,255,.45)`);
    this.disc(b.x, b.y, r, col, INK, 4);
    this.text(q > 0.5 ? 'U' : 'I', b.x, b.y + 1, 17, INK, 'center', 800);
  }

  private mob(m: Mob): void {
    const y = m.y + Math.sin(this.time * 3 + m.x) * 3;
    const k = m.hit > 0 ? 1.18 : 1;
    if (m.kind === 'dien') {
      this.box(m.x - 17 * k, y - 25 * k, 34 * k, 50 * k, 7, '#5BD08C', INK, 4);
      this.box(m.x - 8, y - 32 * k, 16, 9, 3, '#5BD08C', INK, 3);
      this.text('+', m.x, y + 2, 30, INK, 'center', 800);
      return;
    }
    if (m.kind === 'tach') {
      this.disc(m.x, y, 25 * k, '#B48CF2', INK, 4);
      this.text('×2', m.x, y + 2, 23, INK, 'center', 800);
      return;
    }
    // Con điện trở nóng tính: thân có vạch màu
    this.line([m.x - 38, y, m.x + 38, y], INK, 6);
    this.box(m.x - 27 * k, y - 21 * k, 54 * k, 42 * k, 14, m.max > 2 ? '#C2452F' : m.max > 1 ? '#E07A4A' : '#EBC08C', INK, 4);
    for (let i = 0; i < m.hp; i++) this.box(m.x - 21 + i * 9, y - 19 * k, 6, 38 * k, 0, ['#6B3FA0', '#2F7D4F', '#D43D3D'][i]);
    for (const d of [4, 17]) this.disc(m.x + d, y - 2, 4.2, INK);
    this.line([m.x - 1, y - 12, m.x + 7, y - 8], INK, 3);
    this.line([m.x + 23, y - 12, m.x + 14, y - 8], INK, 3);
    this.line([m.x + 5, y + 10, m.x + 10, y + 7, m.x + 16, y + 10], INK, 3);
  }

  private energy(q: number): void {
    const s = this.sim;
    // Hai cột: điện và từ, tổng luôn là E
    const x = 480;
    const w = 420;
    const e = Math.max(0, s.E) / 100;
    this.box(x - w / 2 - 5, BOT + 22, w + 10, 26, 13, '#fff', INK, 4);
    const total = w * e;
    if (total > 4) {
      this.box(x - w / 2, BOT + 27, Math.max(3, total * q), 16, 5, '#FFC93C');
      this.box(x - w / 2 + total * q, BOT + 27, Math.max(3, total * (1 - q)), 16, 5, '#4FA9E8');
    }
    this.text('½CU²', x - w / 2 - 40, BOT + 36, 21, INK, 'center', 800);
    this.text('½LI²', x + w / 2 + 38, BOT + 36, 21, INK, 'center', 800);
  }
}
