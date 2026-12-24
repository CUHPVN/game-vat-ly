import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { BOT, type DoanElectronSim, type Gate, PX, TOP } from './sim';

const INK = '#2B2140';

export class DoanElectronView extends View<DoanElectronSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#6E5BB8';
    c.fillRect(-20, -20, 1000, 580);
    // Vỏ nhựa và ruột đồng của sợi dây
    this.box(-40, TOP - 26, 1040, BOT - TOP + 52, 0, '#4C3D8F', INK, 5);
    this.box(-40, TOP, 1040, BOT - TOP, 0, '#F0A868', INK, 5);
    const off = s.x % 120;
    for (let i = -1; i < 10; i++) for (let j = 0; j < 4; j++) this.disc(i * 120 - off + (j % 2) * 60, TOP + 48 + j * 97, 17, '#E89A56');
    for (const q of s.necks) {
      const x0 = q.x0 - s.x + PX;
      const x1 = q.x1 - s.x + PX;
      if (x1 < -60 || x0 > 1020) continue;
      this.poly([x0 - 46, TOP - 2, x0, q.lo, x1, q.lo, x1 + 46, TOP - 2], '#4C3D8F');
      this.line([x0 - 46, TOP, x0, q.lo, x1, q.lo, x1 + 46, TOP], INK, 5);
      this.poly([x0 - 46, BOT + 2, x0, q.hi, x1, q.hi, x1 + 46, BOT + 2], '#4C3D8F');
      this.line([x0 - 46, BOT, x0, q.hi, x1, q.hi, x1 + 46, BOT], INK, 5);
      if (q.lo > TOP + 36) this.text('dây nhỏ, chạy nhanh', (x0 + x1) / 2, q.lo - 20, 17, '#D9CFFF', 'center', 700);
    }
    for (const g of s.gates) this.gate(g);
    for (const q of s.ions) this.ion(q.x - s.x + PX, q.y, q.r, q.ph);
    for (const f of s.foes) if (f.alive > 0) this.holes(f.x - s.x + PX, f.y, f.alive);
    this.lamp();
    for (const d of s.dots) { this.disc(d.x, d.y, 8, '#4FD0F5', INK, 2.5); this.line([d.x - 3.5, d.y, d.x + 3.5, d.y], INK, 2.5); }
    if (!s.ending && s.n > 0) { this.box(PX - 30, s.y - 34 - Math.sqrt(s.n) * 10, 60, 30, 10, INK); this.text(String(s.n), PX, s.y - 18 - Math.sqrt(s.n) * 10, 22, '#fff', 'center', 800); }
    this.box(14, 492, 300, 38, 10, INK);
    this.text(`I = ${vn(s.I, 1)}`, 28, 512, 21, '#FFD84D', 'left', 800);
    this.text('hạt qua mỗi giây', 124, 512, 16, '#D9CFFF', 'left', 700);
    this.bar(334, 504, 610, 14, s.x / s.lampX, '#4FD0F5', INK);
    if (s.level === 1 && s.x < 520) this.text('Rê lên xuống để dẫn cả đoàn qua cổng có lợi', 560, 128, 24, '#fff', 'center', 800, INK);
  }

  private gate(g: Gate): void {
    const x = g.x - this.sim.x + PX;
    if (x < -70 || x > 1030) return;
    const good = g.op === '+' || g.op === '×';
    const c = this.c;
    c.globalAlpha = g.used ? 0.25 : 1;
    this.box(x - 43, g.y0, 86, g.y1 - g.y0, 12, good ? 'rgba(70,190,120,.82)' : 'rgba(226,80,70,.82)', INK, 5);
    const y = (g.y0 + g.y1) / 2;
    this.text(`${g.op}${g.n}`, x, y - 8, 34, '#fff', 'center', 800, INK);
    this.text(g.name, x, y + 24, 15, '#fff', 'center', 800, INK);
    c.globalAlpha = 1;
  }

  private ion(x: number, y: number, r: number, ph: number): void {
    if (x < -80 || x > 1040) return;
    const p: number[] = [];
    for (let i = 0; i < 20; i++) { const a = ph + (i * TAU) / 20; const q = r * (i % 2 ? 0.86 : 1.08); p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    this.poly(p, '#E2503F');
    this.line(p, INK, 4, true);
    this.disc(x, y, r * 0.6, '#F58A6C', INK, 3);
    this.text('+', x, y + 2, r * 0.95, INK, 'center', 800);
  }

  private holes(x: number, y: number, n: number): void {
    if (x < -120 || x > 1080) return;
    for (let i = 0; i < n; i++) { const r = 9.5 * Math.sqrt(i + 0.3); const a = i * 2.39996; this.disc(x + Math.cos(a) * r, y + Math.sin(a) * r, 8, '#FFE6EC', '#D6335C', 3.5); }
    this.box(x - 26, y - 34 - Math.sqrt(n) * 10, 52, 27, 9, '#D6335C', INK, 3);
    this.text(String(n), x, y - 20 - Math.sqrt(n) * 10, 19, '#fff', 'center', 800);
  }

  private lamp(): void {
    const s = this.sim;
    const x = s.lampX - s.x + PX + 70;
    if (x > 1200) return;
    const k = Math.min(1.3, s.lit);
    if (k > 0.02) { this.disc(x, 260, 120 + k * 130, `rgba(255,232,130,${0.3 * k})`); this.disc(x, 260, 90 + k * 60, `rgba(255,240,170,${0.45 * Math.min(1, k)})`); }
    this.box(x - 34, 326, 68, 58, 8, '#8C97A6', INK, 5);
    for (let i = 0; i < 3; i++) this.line([x - 32, 340 + i * 14, x + 32, 336 + i * 14], INK, 3);
    this.disc(x, 256, 78, k > 0.95 ? '#FFF2A8' : k > 0.4 ? '#F5DE90' : '#D8D2E6', INK, 6);
    this.line([x - 26, 322, x - 18, 262, x - 6, 282, x + 6, 262, x + 18, 282, x + 26, 322], k > 0.4 ? '#F0862A' : '#7A7090', 6);
    this.box(x - 60, 140, 120, 34, 10, INK);
    this.text(s.ending ? `${s.through} / ${s.goal}` : `cần ${s.goal}`, x, 158, 21, s.through >= s.goal ? '#8FE36B' : '#fff', 'center', 800);
  }
}
