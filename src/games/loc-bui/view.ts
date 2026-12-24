import { View } from '../../shell/view';
import { BINY, type LocBuiSim, PL, PR, TOPY } from './sim';

const INK = '#272B3B';
const POS = '#EE5A45';
const NEG = '#3B7BE0';

export class LocBuiView extends View<LocBuiSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#D9C9A8';
    c.fillRect(-20, -20, 1000, 580);
    // Tường gạch của xưởng và ống khói
    for (let y = 60, r = 0; y < 540; y += 34, r++) for (let x = r % 2 ? -40 : 0; x < 960; x += 80) if (x < PL - 40 || x > PR) this.box(x + 2, y + 2, 76, 30, 4, '#CDBA94');
    this.box(PL - 6, TOPY - 40, PR - PL + 12, BINY - TOPY + 40, 14, '#F6F1E4', INK, 5);
    this.pipe();
    this.field();
    this.plates();
    for (const b of s.bins) this.bin(b.x, b.w, b.q);
    for (const d of s.dust) this.mote(d.x, d.y, d.q, d.m, d.gold, d.done, d.ph);
    // Khói bụi phủ dần khi lọc hỏng
    if (s.smog > 0) {
      c.globalAlpha = Math.min(0.5, s.smog / 170);
      for (let i = 0; i < 12; i++) this.disc(((i * 131 + this.time * 22) % 1150) - 90, 70 + ((i * 83) % 420), 90 + (i % 4) * 22, '#8C8478');
      c.globalAlpha = 1;
    }
    this.lever();
    if (s.t < 9 && s.tick > 0) {
      this.text('Rê ngang để đổi điện áp giữa hai bản', 480, 200, 26, '#fff', 'center', 800, INK);
      this.text('Hạt đỏ (+) bị kéo về bản xanh, hạt xanh (−) về bản đỏ', 480, 234, 19, '#fff', 'center', 700, INK);
    }
  }

  private pipe(): void {
    this.box(400, 38, 160, 44, 10, '#8A93A6', INK, 5);
    this.box(420, 66, 120, 26, 8, '#6E778A', INK, 4);
  }

  private field(): void {
    const s = this.sim;
    const k = Math.abs(s.U);
    if (k < 0.05) return;
    const dir = Math.sign(s.U);
    this.c.globalAlpha = 0.18 + k * 0.4;
    for (let i = 0; i < 6; i++) {
      const y = TOPY + 44 + i * 56;
      this.line([PL + 26, y, PR - 26, y], '#E8B64A', 2 + k * 2);
      for (let q = 0; q < 4; q++) {
        const u = (((q + this.time * dir * 0.6 * k) % 4) + 4) % 4;
        const x = PL + 60 + u * ((PR - PL - 100) / 4);
        this.line([x - dir * 9, y - 7, x, y, x - dir * 9, y + 7], '#D8932A', 3);
      }
    }
    this.c.globalAlpha = 1;
  }

  private plates(): void {
    const u = this.sim.U;
    // U dương: bản trái là cực dương, đường sức chạy từ trái sang phải
    const l = u > 0.05 ? POS : u < -0.05 ? NEG : '#A9AFBD';
    const r = u > 0.05 ? NEG : u < -0.05 ? POS : '#A9AFBD';
    for (const [x, col, sign] of [[PL - 22, l, u > 0.05 ? '+' : u < -0.05 ? '−' : ''], [PR - 6, r, u > 0.05 ? '−' : u < -0.05 ? '+' : '']] as const) {
      this.box(x, TOPY - 6, 28, BINY - TOPY - 8, 8, col, INK, 5);
      for (let i = 0; i < 6; i++) this.text(sign, x + 14, TOPY + 28 + i * 58, 27, '#fff', 'center', 800);
    }
  }

  private bin(x: number, w: number, q: number): void {
    const col = q > 0 ? POS : NEG;
    this.poly([x - w / 2, BINY - 4, x + w / 2, BINY - 4, x + w / 2 - 12, BINY + 58, x - w / 2 + 12, BINY + 58], col);
    this.line([x - w / 2, BINY - 4, x + w / 2, BINY - 4, x + w / 2 - 12, BINY + 58, x - w / 2 + 12, BINY + 58], INK, 5, true);
    this.box(x - w / 2 - 6, BINY - 12, w + 12, 14, 7, q > 0 ? '#FF8A76' : '#7AA8F2', INK, 4);
    this.text(q > 0 ? '+' : '−', x, BINY + 30, 44, '#fff', 'center', 800);
  }

  private mote(x: number, y: number, q: number, m: number, gold: boolean, done: number, ph: number): void {
    const c = this.c;
    if (done > 0) {
      c.globalAlpha = Math.max(0, 1 - done * 2.6);
      y += done * 60;
    }
    const r = m > 1 ? 21 : 15;
    const col = q > 0 ? POS : NEG;
    for (let i = 0; i < 8; i++) {
      const a = ph + this.time * 1.4 + (i / 8) * 6.283;
      this.disc(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.42, gold ? '#F2B92E' : col, INK, 2.5);
    }
    this.disc(x, y, r * 0.95, gold ? '#FFD84D' : col);
    this.disc(x - 4, y - 5, 2.6, '#fff');
    this.disc(x + 5, y - 5, 2.6, '#fff');
    this.text(q > 0 ? '+' : '−', x, y + 6, m > 1 ? 25 : 20, gold ? col : '#fff', 'center', 800);
    c.globalAlpha = 1;
  }

  private lever(): void {
    const s = this.sim;
    this.box(776, 118, 160, 176, 16, '#F6F1E4', INK, 5);
    this.text('Điện áp U', 856, 142, 20, INK, 'center', 800);
    this.text(`${Math.round(s.U * 100) * 10} V`.replace('-', '−'), 856, 170, 26, s.U > 0.05 ? POS : s.U < -0.05 ? NEG : INK, 'center', 800);
    const a = -Math.PI / 2 + s.U * 0.9;
    this.box(806, 262, 100, 18, 9, '#8A93A6', INK, 4);
    this.line([856, 262, 856 + Math.cos(a) * 62, 262 + Math.sin(a) * 62], INK, 13);
    this.line([856, 262, 856 + Math.cos(a) * 62, 262 + Math.sin(a) * 62], '#B9C0CE', 6);
    this.disc(856 + Math.cos(a) * 64, 262 + Math.sin(a) * 64, 13, '#F2B92E', INK, 4);
    this.box(24, 118, 160, 176, 16, '#F6F1E4', INK, 5);
    this.text('Khói bụi', 104, 142, 20, INK, 'center', 800);
    this.box(80, 160, 48, 116, 10, '#E2D8C0', INK, 4);
    const h = (108 * s.smog) / 100;
    if (h > 1) this.box(84, 272 - h, 40, h, 7, s.smog > 70 ? POS : '#8C8478');
  }
}
