import { TAU, View } from '../../shell/view';
import { type Ball, cap, DROP_Y, FLOOR, L, LINE, RT, type ThaTuSim } from './sim';

const INK = '#33203B';
const COL = ['#FF7F6E', '#FFB13D', '#FFE05A', '#A5DB5C', '#4FC9A5', '#4FB4E8', '#7B8CF0', '#B57BEA', '#F07BC0'];

export class ThaTuView extends View<ThaTuSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#F6D9C3';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) this.disc(40 + i * 110 + (j % 2) * 55, 40 + j * 100, 15, '#F1CDB3');
    // Hộp đựng linh kiện
    this.box(L - 16, LINE - 26, RT - L + 32, FLOOR - LINE + 44, 18, '#FFF5E8', INK, 6);
    c.fillStyle = '#FFE9D3';
    c.fillRect(L, FLOOR - 40, RT - L, 40);
    const danger = s.balls.some((b) => b.over > 0.4);
    c.setLineDash([12, 10]);
    this.line([L, LINE, RT, LINE], danger ? '#E8402F' : '#E3A88A', danger ? 5 : 3);
    c.setLineDash([]);
    for (const b of s.balls) this.cap(b.x, b.y, b.k, b.r, b.rot, b.over > 0.6);
    if (s.blast) this.bolt(s.blast.x, s.blast.y, s.blast.r, s.blast.t);
    // Tay cầm và đường ngắm
    if (s.phase !== 'over') {
      c.globalAlpha = 0.35;
      this.line([s.x, DROP_Y, s.x, FLOOR], INK, 2);
      c.globalAlpha = 1;
      if (s.cool <= 0.25) this.cap(s.x, DROP_Y, s.hold, s.radius(s.hold), 0, false);
      this.box(s.x - 26, 52, 52, 16, 8, '#8C6B9C', INK, 4);
    }
    this.side();
  }

  private cap(x: number, y: number, k: number, r: number, rot: number, warn: boolean): void {
    const c = this.c;
    c.save();
    c.translate(x, y);
    if (k < 0) {
      c.rotate(rot);
      this.disc(0, 0, r, '#fff', INK, 3.5);
      this.line([-11, 0, -3, 0], INK, 3.5);
      this.line([3, 0, 11, 0], INK, 3.5);
      this.line([-3, -9, -3, 9], '#4FB4E8', 4);
      this.line([3, -9, 3, 9], '#4FB4E8', 4);
      c.restore();
      return;
    }
    c.rotate(rot * 0.6);
    this.disc(0, 0, r, COL[k], INK, Math.max(3, r * 0.07));
    // Dải nhôm sáng như vỏ tụ hoá
    c.save();
    c.beginPath();
    c.arc(0, 0, r * 0.94, 0, TAU);
    c.clip();
    c.fillStyle = 'rgba(255,255,255,.32)';
    c.fillRect(-r, -r, r * 0.42, r * 2);
    c.restore();
    c.rotate(-rot * 0.6 + Math.sin(rot) * 0.25);
    const e = r * 0.3;
    if (warn) for (const d of [-1, 1]) this.line([d * e - r * 0.1, -r * 0.3, d * e + r * 0.1, -r * 0.14], INK, r * 0.08);
    else for (const d of [-1, 1]) this.disc(d * e, -r * 0.2, r * 0.09, INK);
    const m = r * 0.12;
    this.line([-m, -r * 0.05, 0, r * 0.01, m, -r * 0.05], INK, Math.max(2, r * 0.06));
    this.text(String(cap(k)), 0, r * 0.42, Math.max(14, r * (k > 5 ? 0.42 : 0.54)), INK, 'center', 800);
    c.restore();
  }

  private bolt(x: number, y: number, r: number, t: number): void {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + t * 3;
      const p = [x, y];
      for (let q = 1; q <= 4; q++) p.push(x + Math.cos(a + (Math.random() - 0.5) * 0.5) * r * q * 0.27, y + Math.sin(a + (Math.random() - 0.5) * 0.5) * r * q * 0.27);
      this.line(p, '#FFF36B', 7 * t + 2);
      this.line(p, '#fff', 3 * t + 1);
    }
  }

  private side(): void {
    const s = this.sim;
    this.box(34, 96, 216, 128, 18, '#FFF5E8', INK, 4);
    this.text('Kế tiếp', 142, 120, 20, INK, 'center', 800);
    this.cap(142, 176, s.next, Math.min(34, s.radius(s.next)), 0, false);
    this.box(34, 244, 216, 268, 18, '#FFF5E8', INK, 4);
    this.text('Ghép song song', 142, 268, 20, INK, 'center', 800);
    // Chuỗi ghép đi vòng để biết tụ nào thành tụ nào
    for (let k = 0; k < 9; k++) {
      const row = Math.floor(k / 3);
      const x = 78 + (row % 2 ? 2 - (k % 3) : k % 3) * 64;
      const y = 312 + row * 70;
      if (k < 8) {
        const r2 = Math.floor((k + 1) / 3);
        const x2 = 78 + (r2 % 2 ? 2 - ((k + 1) % 3) : (k + 1) % 3) * 64;
        this.line([x, y, x2, 312 + r2 * 70], '#E3A88A', 5);
      }
      this.c.globalAlpha = k <= s.top ? 1 : 0.4;
      this.cap(x, y, k, 15 + k * 1.5, 0, false);
      this.c.globalAlpha = 1;
    }
    // Nút phóng điện
    const f = s.charge / 100;
    const full = f >= 1;
    const p = full ? 1 + Math.sin(this.time * 8) * 0.03 : 1;
    this.box(710, 96, 216, 236, 18, '#FFF5E8', INK, 4);
    this.text('Phóng điện', 818, 122, 22, INK, 'center', 800);
    this.box(818 - 38 * p, 144, 76 * p, 130, 14, '#EBD7C6', INK, 4);
    this.box(818 - 32 * p, 150 + 118 * (1 - f), 64 * p, 118 * f + 0.01, 9, full ? '#FFD84D' : '#F2A25C');
    this.poly([826, 170, 800, 214, 816, 214, 808, 250, 838, 202, 820, 202], full ? '#fff' : '#D8BBA3');
    this.line([826, 170, 800, 214, 816, 214, 808, 250, 838, 202, 820, 202], INK, 3, true);
    this.text(full ? 'Bấm E hoặc nút' : 'Ghép tụ để nạp', 818, 296, 18, INK, 'center', 700);
    this.text(full ? 'Phóng!' : `${Math.round(s.charge)}%`, 818, 317, 18, full ? '#C8331F' : INK, 'center', 800);
    if (s.next < 0 || s.hold < 0) {
      this.box(710, 350, 216, 92, 18, '#E4F3FC', INK, 4);
      this.text('Kẹp nối tiếp', 818, 374, 20, INK, 'center', 800);
      this.text('Chạm tụ nào thì', 818, 398, 17, INK, 'center', 700);
      this.text('tụ đó còn một nửa', 818, 419, 17, INK, 'center', 700);
    }
  }
}

export type { Ball };
