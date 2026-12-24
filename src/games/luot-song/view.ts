import { View } from '../../shell/view';
import { AMAX, CY, FMAX, FMIN, HEAD, type LuotSongSim, NOTES } from './sim';

const GLOW = '#7DFFB0';
const DIM = '#2F6B4C';

export class LuotSongView extends View<LuotSongSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    this.camX = s.x;
    c.fillStyle = '#3A4246';
    c.fillRect(-20, -20, 1000, 580);
    this.box(16, 52, 928, 430, 26, '#0D2119', '#20272A', 8);
    c.save();
    c.beginPath();
    c.roundRect(20, 56, 920, 422, 22);
    c.clip();
    for (let i = 0; i <= 12; i++) {
      const x = 20 + ((i * 80 - s.x) % 960 + 960) % 960;
      this.line([x, 56, x, 478], 'rgba(125,255,176,.09)', 1.5);
    }
    for (let i = -2; i <= 2; i++) this.line([20, CY + i * 80, 940, CY + i * 80], i ? 'rgba(125,255,176,.09)' : 'rgba(125,255,176,.28)', 1.5);
    this.segments();
    this.dots();
    this.beam();
    c.restore();
    this.knobs();
  }

  private segments(): void {
    const s = this.sim;
    const c = this.c;
    for (const g of s.segs) {
      const x0 = g.x0 - s.x;
      const x1 = g.x1 - s.x;
      if (x1 < 0 || x0 > 960) continue;
      const active = x0 <= HEAD && x1 >= HEAD;
      c.fillStyle = active ? 'rgba(125,255,176,.10)' : 'rgba(125,255,176,.045)';
      c.fillRect(x0, 56, x1 - x0, 422);
      const n = NOTES[g.note];
      this.text(n.name, (x0 + x1) / 2, 88, 30, active ? '#FFE28A' : '#8FD9B0', 'center', 800);
      this.text(`${n.f} Hz`, (x0 + x1) / 2, 116, 18, active ? '#FFE28A' : '#6FB08C', 'center', 700);
    }
  }

  private dots(): void {
    const s = this.sim;
    for (const d of s.dots) {
      const x = d.x - s.x;
      if (x < 10 || x > 950) continue;
      if (d.state === 1) continue;
      this.disc(x, d.y, d.state === 2 ? 4 : 7, d.state === 2 ? '#7A3A3A' : '#FFD255');
    }
  }

  private beam(): void {
    const s = this.sim;
    const c = this.c;
    const dx = s.v / 60;
    const past: number[] = [];
    s.trail.forEach((y, i) => past.push(HEAD - (s.trail.length - 1 - i) * dx, y));
    if (past.length > 4) {
      this.line(past, 'rgba(125,255,176,.22)', 14);
      this.line(past, GLOW, 4);
    }
    c.setLineDash([3, 9]);
    const g = s.seg;
    // Nét đứt: sóng hiện tại kéo dài hết nốt này, rồi áp thử lên hai nốt kế tiếp
    const end = g && s.headX > g.x0 ? g.x1 - s.headX : 0;
    const now: number[] = [];
    for (let d = 0; d <= end; d += 8) now.push(HEAD + d, s.futureY(d));
    if (now.length > 2) this.line(now, s.locked ? GLOW : '#E8FFF2', 3);
    s.segs.filter((q) => q.x0 >= s.headX).slice(0, 2).forEach((q, i) => {
      const pts: number[] = [];
      for (let x = q.x0; x <= q.x1; x += 8) pts.push(x - s.x, s.ghostY(q, x));
      const fit = Math.abs(s.f - q.f) / q.f < 0.03 && Math.abs(s.a - q.a) < 22;
      c.globalAlpha = i ? 0.3 : 0.95;
      this.line(pts, fit ? GLOW : '#E8FFF2', 3);
      c.globalAlpha = 1;
    });
    c.setLineDash([]);
    this.disc(HEAD, s.y, 22, 'rgba(125,255,176,.25)');
    this.disc(HEAD, s.y, 10, '#EFFFF6');
    if (s.locked) this.text('Khoá nhịp', HEAD, s.y - 34, 17, GLOW, 'center', 800);
    if (s.headX < s.segs[0].x0 - 60) {
      this.text(s.songName, 500, 200, 40, '#EFFFF6', 'center', 800);
      this.text('Chỉnh cho nét đứt trùng các chấm vàng', 500, 372, 22, '#BFEFD3', 'center', 600);
    }
  }

  private knobs(): void {
    const s = this.sim;
    const g = s.seg;
    // Thanh tần số: tam giác là tần số nốt sắp tới
    const x0 = 300;
    const w = 620;
    const y = 508;
    this.box(x0, y - 6, w, 12, 6, '#20272A');
    const fx = (f: number): number => x0 + ((f - FMIN) / (FMAX - FMIN)) * w;
    for (const n of Object.values(NOTES)) this.text(n.name, fx(n.f), y + 20, 14, '#A9B5B0', 'center', 600);
    if (g) this.poly([fx(g.f) - 9, y - 22, fx(g.f) + 9, y - 22, fx(g.f), y - 8], '#FFD255');
    this.disc(fx(s.f), y, 10, s.locked ? GLOW : '#fff', '#20272A', 3);
    this.text('Tần số', x0 - 14, y, 17, '#E6EEEA', 'right', 700);
    // Thanh biên độ bên trái
    this.box(34, CY - AMAX, 10, AMAX * 2, 5, 'rgba(125,255,176,.12)');
    this.box(34, CY - s.a, 10, s.a * 2, 5, DIM);
    if (g) for (const k of [-1, 1]) this.poly([50, CY + k * g.a, 62, CY + k * g.a - 8, 62, CY + k * g.a + 8], '#FFD255');
    this.text('Tín hiệu', 24, 500, 16, '#E6EEEA', 'left', 700);
    this.bar(24, 512, 170, 14, s.hp / 100, s.hp < 30 ? '#FF6B5E' : GLOW, '#20272A');
  }
}
