import { clamp } from '../../core/types';
import { View } from '../../shell/view';
import { type Mat, NAME, type PhanhTuSim, PPM, WL, WR } from './sim';

const INK = '#241B2F';
const WALL: Record<Mat, [string, string]> = { da: ['#5B5470', '#6A6282'], dong: ['#C8743C', '#E3935A'], nhom: ['#A9B6C6', '#C5D0DD'] };

export class PhanhTuView extends View<PhanhTuSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    this.camY = s.y - 175 - Math.min(70, s.v * 0.08) * -1;
    c.fillStyle = '#2B2238';
    c.fillRect(-20, -20, 1000, 580);
    c.save();
    c.translate(0, -this.camY);
    const y0 = this.camY - 20;
    const y1 = this.camY + 570;
    for (let i = Math.floor(y0 / 90); i < y1 / 90; i++) {
      this.disc(330 + ((i * 137) % 300), i * 90 + 30, 3, '#3D3150');
      this.disc(290 + ((i * 211) % 380), i * 90 + 74, 5, '#352A47');
    }
    for (const q of s.segs) if (q.y1 > y0 && q.y0 < y1) this.wall(Math.max(q.y0, y0), Math.min(q.y1, y1), q.mat, q.y0);
    for (const g of s.gems) if (!g.got && g.y > y0 && g.y < y1) this.gem(g.x, g.y + Math.sin(this.time * 4 + g.x) * 4, g.big);
    for (const r of s.rocks) if (r.y > y0 - 40 && r.y < y1 + 40) this.rock(r.x0 + r.drift * Math.sin(s.t * 1.6 + r.ph), r.x1 + r.drift * Math.sin(s.t * 1.6 + r.ph), r.y, r.hit);
    this.pad();
    this.eddies();
    this.pod();
    c.restore();
    this.gauge();
    if (s.station === 0 && s.t < 9 && s.tick > 0) {
      this.text('Rê ngang để lách, giữ để phanh', 480, 440, 27, '#fff', 'center', 800, INK);
      this.text('Phanh chỉ ăn ở vách đồng, vách nhôm', 480, 472, 20, '#FFD9A8', 'center', 700, INK);
    }
  }

  private wall(a: number, b: number, m: Mat, from: number): void {
    const [col, hi] = WALL[m];
    const c = this.c;
    for (const [x, w] of [[WL - 90, 90], [WR, 90]]) {
      c.fillStyle = col;
      c.fillRect(x, a, w, b - a);
    }
    c.fillStyle = hi;
    c.fillRect(WL - 14, a, 14, b - a);
    c.fillRect(WR, a, 14, b - a);
    for (let y = Math.floor(a / 46) * 46; y < b; y += 46) {
      if (y < from) continue;
      if (m === 'da') { this.line([WL - 70 + ((y * 7) % 40), y, WL - 34, y + 10], INK, 3); this.line([WR + 30, y + 16, WR + 66 - ((y * 5) % 30), y + 8], INK, 3); } else {
        this.line([WL - 90, y, WL - 2, y], 'rgba(36,27,47,.4)', 4);
        this.line([WR + 2, y, WR + 90, y], 'rgba(36,27,47,.4)', 4);
      }
    }
    this.line([WL, a, WL, b], INK, 5);
    this.line([WR, a, WR, b], INK, 5);
    const ly = clamp(this.camY + 280, from + 40, Math.max(from + 40, b - 30));
    this.text(NAME[m], WL - 50, ly, 21, '#fff', 'center', 800, INK);
    this.text(NAME[m], WR + 50, ly, 21, '#fff', 'center', 800, INK);
  }

  private rock(x0: number, x1: number, y: number, hit: boolean): void {
    this.c.globalAlpha = hit ? 0.35 : 1;
    const n = Math.max(2, Math.round((x1 - x0) / 34));
    const p: number[] = [x0, y - 13];
    for (let i = 1; i < n; i++) p.push(x0 + ((x1 - x0) * i) / n, y - 13 - ((i * 7) % 9));
    p.push(x1, y - 9, x1, y + 9);
    for (let i = n - 1; i > 0; i--) p.push(x0 + ((x1 - x0) * i) / n, y + 14 + ((i * 11) % 13));
    p.push(x0, y + 12);
    this.poly(p, '#8A7FA8');
    this.line(p, '#3A3050', 5, true);
    this.line([x0 + 14, y - 8, x1 - 14, y - 8], '#B3A9CF', 4);
    this.c.globalAlpha = 1;
  }

  private gem(x: number, y: number, big: boolean): void {
    const r = big ? 16 : 10;
    const p = [x, y - r, x + r * 0.8, y, x, y + r, x - r * 0.8, y];
    this.poly(p, big ? '#FF8FB8' : '#6FE0E8');
    this.line(p, INK, 3, true);
    this.line([x - r * 0.3, y - r * 0.2, x, y - r * 0.6], '#fff', 3);
  }

  private pad(): void {
    const s = this.sim;
    const y = s.floor;
    this.box(WL - 90, y, WR - WL + 180, 42, 0, '#4A4060', INK, 5);
    for (let i = 0; i < 12; i++) this.poly([WL + i * 39, y + 4, WL + i * 39 + 20, y + 4, WL + i * 39 + 6, y + 20, WL + i * 39 - 14, y + 20], '#FFD23F');
    this.text(`Trạm ${s.station + (s.landed > 0 ? 0 : 1)}`, 480, y + 31, 17, '#fff', 'center', 800);
  }

  /** Vòng dòng Foucault sáng lên trên vách kim loại, càng nhanh càng sáng. */
  private eddies(): void {
    const s = this.sim;
    const k = Math.min(1, s.eddy / 1900);
    if (k < 0.03) return;
    const c = this.c;
    for (const x of [WL - 34, WR + 34]) for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.ellipse(x, s.y + i * 27, 24, 10, 0, 0, 7);
      c.strokeStyle = `rgba(255,240,150,${k * (1 - Math.abs(i) * 0.25)})`;
      c.lineWidth = 4 + k * 4;
      c.stroke();
    }
    for (const d of [-1, 1]) this.line([s.x + d * 28, s.y, d < 0 ? WL : WR, s.y], `rgba(255,240,150,${k * 0.4})`, 3 + k * 8);
  }

  private pod(): void {
    const s = this.sim;
    const c = this.c;
    if (s.inv > 0 && Math.sin(this.time * 40) > 0) return;
    c.save();
    c.translate(s.x, s.y);
    if (s.v > 380) for (let i = 0; i < 4; i++) this.line([-18 + i * 12, -34, -18 + i * 12, -34 - s.v * 0.07 - (i % 2) * 14], 'rgba(255,255,255,.4)', 3);
    this.box(-24, -24, 48, 48, 15, '#F4F1FA', INK, 5);
    c.save();
    c.beginPath();
    c.rect(-24, 4, 48, 24);
    c.clip();
    this.box(-24, -24, 48, 48, 15, s.braking ? '#FFD23F' : '#E8503A', INK, 5);
    c.restore();
    this.disc(0, -5, 12, '#7FD4EE', INK, 3.5);
    for (const d of [-4, 4]) this.disc(d, -5, s.v > 420 ? 3 : 2, INK);
    this.text('S', -13, 15, 14, '#fff', 'center', 800);
    this.text('N', 13, 15, 14, '#fff', 'center', 800);
    c.restore();
  }

  private gauge(): void {
    const s = this.sim;
    const v = s.v;
    this.box(28, 118, 118, 300, 16, 'rgba(244,241,250,.95)', INK, 5);
    this.text('Tốc độ', 87, 142, 18, INK, 'center', 800);
    this.text(`${Math.round(v / PPM)}`, 87, 172, 36, v > 430 ? '#D8402C' : v > 235 ? '#C77A12' : '#23814E', 'center', 800);
    const h = 190;
    const y = 398;
    this.box(66, y - h, 42, h, 8, '#DAD3E6', INK, 4);
    const at = (q: number): number => Math.min(1, q / 1000) * h;
    this.box(69, y - at(235), 36, at(235) - 2, 4, '#8FDCA8');
    this.box(69, y - at(430), 36, at(430) - at(235), 0, '#F5CE6E');
    this.box(69, y - h + 3, 36, h - at(430) - 3, 4, '#F3948A');
    this.poly([116, y - at(v), 134, y - at(v) - 9, 134, y - at(v) + 9], INK);
    this.line([62, y - at(v), 112, y - at(v)], INK, 5);
    this.box(814, 118, 118, 150, 16, 'rgba(244,241,250,.95)', INK, 5);
    this.text('Pin phanh', 873, 142, 18, INK, 'center', 800);
    this.box(850, 160, 46, 92, 8, '#DAD3E6', INK, 4);
    const j = (84 * s.juice) / 100;
    if (j > 1) this.box(854, 248 - j, 38, j, 5, s.juice < 25 ? '#E8503A' : '#FFD23F');
    // Bản đồ nhỏ của giếng: thấy trước vách nào là kim loại
    this.box(850, 290, 46, 210, 8, '#3D3150', INK, 4);
    const L = s.floor - s.top;
    for (const q of s.segs) {
      const a = clamp((q.y0 - s.top) / L, 0, 1) * 204;
      const b = clamp((q.y1 - s.top) / L, 0, 1) * 204;
      this.c.fillStyle = WALL[q.mat][0];
      this.c.fillRect(853, 293 + a, 40, b - a);
    }
    this.poly([842, 293 + clamp((s.y - s.top) / L, 0, 1) * 204, 828, 285 + clamp((s.y - s.top) / L, 0, 1) * 204, 828, 301 + clamp((s.y - s.top) / L, 0, 1) * 204], '#FFD23F');
  }
}
