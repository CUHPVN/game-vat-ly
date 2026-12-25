import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type Cell, type ChimChumSim, CX, CY, HOT } from './sim';

const INK = '#1B2A44';
/** Màu theo thân nhiệt: xanh là lạnh, trắng là vừa, đỏ là nóng. */
export const warm = (T: number): string => {
  const mix = (a: number[], b: number[], k: number): string => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, k)))).join(',')})`;
  return T < 36 ? mix([70, 140, 235], [250, 250, 250], (T - 30) / 6) : mix([250, 250, 250], [240, 90, 60], (T - 37.5) / 4.5);
};

export class ChimChumView extends View<ChimChumSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const bg = c.createLinearGradient(0, 0, 0, 540); bg.addColorStop(0, '#7FA7D6'); bg.addColorStop(0.35, '#C9DDF0'); bg.addColorStop(1, '#EEF5FB');
    c.fillStyle = bg; c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 6; i++) this.poly([i * 200 - 90, 150, i * 200 + 20, 84 + (i % 3) * 16, i * 200 + 130, 150], '#A9C5E3');
    c.beginPath(); c.ellipse(CX, CY + 24, 330, 215, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
    this.gale();
    const order = s.cells.map((q, i) => ({ q, i })).sort((a, b) => (a.q.bird?.y ?? a.q.y) - (b.q.bird?.y ?? b.q.y));
    for (const { q } of order) if (!q.bird) this.disc(q.x, q.y + 14, 19, 'rgba(90,130,180,.25)', 'rgba(27,42,68,.35)', 2.5);
    for (const { q, i } of order) if (q.bird) this.penguin(q, i);
    this.side();
    if (s.phase === 'playing' && s.level === 1) this.text(s.swaps < 3 ? 'Bấm một con lạnh (xanh), rồi bấm một con nóng (đỏ) để đổi chỗ' : 'Con đón gió lạnh nhanh nhất. Con ở giữa thì nóng dần lên', 480, 524, 20, '#fff', 'center', 800, INK);
  }

  private gale(): void {
    const s = this.sim; const ux = Math.cos(s.wind); const uy = Math.sin(s.wind); const n = s.gust > 0 ? 90 : 46;
    // Gió thổi theo hướng (cos, sin) của phía đón gió đi vào giữa đàn
    for (let i = 0; i < n; i++) {
      const k = ((i * 0.137 + this.time * (s.gust > 0 ? 0.75 : 0.45)) % 1) * 1300 - 650; const o = ((i * 211) % 1100) - 550;
      const x = CX - ux * k - uy * o; const y = CY - uy * k + ux * o; const l = s.gust > 0 ? 46 : 28;
      this.line([x, y, x - ux * l, y - uy * l], i % 3 ? 'rgba(255,255,255,.75)' : 'rgba(110,150,205,.5)', 3);
    }
    this.arrow(s.wind, '#2F63C9', 1);
    if (s.nextWind !== s.wind) this.arrow(s.nextWind, `rgba(232,86,60,${0.5 + Math.sin(this.time * 12) * 0.4})`, 0.9);
  }
  private arrow(a: number, col: string, z: number): void {
    const ux = Math.cos(a); const uy = Math.sin(a); const d = 258; const x = CX + ux * d; const y = CY + uy * d * 0.78;
    this.line([x + ux * 40 * z, y + uy * 40 * z, x, y], INK, 16); this.line([x + ux * 40 * z, y + uy * 40 * z, x, y], col, 10);
    this.poly([x - ux * 24, y - uy * 24, x - uy * 17, y + ux * 17, x + uy * 17, y - ux * 17], col); this.line([x - ux * 24, y - uy * 24, x - uy * 17, y + ux * 17, x + uy * 17, y - ux * 17], INK, 3, true);
  }

  private penguin(q: Cell, i: number): void {
    const b = q.bird; if (!b) return;
    const s = this.sim; const c = this.c; const sel = s.pick === i; const danger = b.T < 32.2 || b.T > 40.3;
    const shiver = b.T < 32.5 ? Math.sin(this.time * 45 + i) * 1.8 : 0; const hop = sel ? -9 - Math.abs(Math.sin(this.time * 9)) * 5 : 0;
    const x = b.x + shiver; const y = b.y + hop;
    this.disc(b.x, b.y + 22, 17, 'rgba(27,42,68,.2)');
    if (sel || (s.hover === i && !sel)) this.disc(b.x, b.y + 4, 31, sel ? 'rgba(255,201,60,.75)' : 'rgba(255,255,255,.5)', sel ? INK : undefined, 3);
    this.disc(x - 8, y + 23, 6, '#F2A03B', INK, 2.5); this.disc(x + 8, y + 23, 6, '#F2A03B', INK, 2.5);
    const flap = Math.sin(this.time * (b.T > 40 ? 16 : 3) + i) * (b.T > 40 ? 8 : 2);
    this.line([x - 17, y - 2, x - 23, y + 10 - flap], INK, 8); this.line([x + 17, y - 2, x + 23, y + 10 - flap], INK, 8);
    c.beginPath(); c.ellipse(x, y, 20, 26, 0, 0, TAU); c.fillStyle = '#26365A'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.ellipse(x, y + 6, 14.5, 18, 0, 0, TAU); c.fillStyle = warm(b.T); c.fill();
    this.disc(x - 6, y - 13, 6, '#fff'); this.disc(x + 6, y - 13, 6, '#fff');
    if (b.T < 31.5) { this.line([x - 9, y - 13, x - 3, y - 13], INK, 2.5); this.line([x + 3, y - 13, x + 9, y - 13], INK, 2.5); } else { this.disc(x - 5, y - 13, 2.4, INK); this.disc(x + 5, y - 13, 2.4, INK); }
    this.poly([x - 5, y - 8, x + 5, y - 8, x, y - 1], '#F2A03B');
    if (b.T > 40) { const k = (this.time * 1.6 + i * 0.3) % 1; this.disc(x + 15, y - 22 - k * 12, 4 * (1 - k) + 1, '#7FD0F7'); }
    this.text(vn(b.T, 0), x, y + 11, 15, INK, 'center', 800);
    if (b.egg >= 0) { c.beginPath(); c.ellipse(x, y + 25, 9, 11, 0, 0, TAU); c.fillStyle = '#FFF4DA'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.arc(x, y + 25, 15, -Math.PI / 2, -Math.PI / 2 + TAU * b.egg); c.strokeStyle = '#FFB52E'; c.lineWidth = 4.5; c.stroke(); }
    if (danger) { const p = Math.sin(this.time * 14) > 0; this.text('!', x + 22, y - 24, p ? 30 : 25, b.T > 37 ? '#FF5A3C' : '#2F7BEF', 'center', 800, '#fff'); }
  }

  /** Bảng nhiệt: vì sao con đang chỉ vào nóng lên hay lạnh đi. */
  private side(): void {
    const s = this.sim; const c = this.c;
    this.box(30, 128, 34, 300, 12, '#fff', INK, 4);
    const g = c.createLinearGradient(0, 428, 0, 128); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, warm(30 + i * 2));
    c.fillStyle = g; c.fillRect(35, 134, 24, 288);
    for (const T of [30, 33, 36, 39, HOT]) { const y = 422 - ((T - 30) / 12) * 288; this.line([64, y, 74, y], INK, 3); this.text(`${T}°`, 80, y, 17, INK, 'left', 800); }
    this.text('bỏ đi', 47, 112, 16, '#D9432A', 'center', 800, '#fff'); this.text('đông cứng', 58, 446, 16, '#2F63C9', 'center', 800, '#fff');
    const i = s.hover >= 0 && s.cells[s.hover]?.bird ? s.hover : s.pick;
    if (i < 0 || !s.cells[i]?.bird) return;
    const r = s.rate(i); const x = 770; const y = 88;
    this.box(x, y, 176, 142, 14, 'rgba(255,255,255,.93)', INK, 4);
    const rows: [string, number][] = [['tự sinh nhiệt', r.body], ['bạn đứng cạnh', r.touch], ['gió lấy đi', r.wind]];
    rows.forEach(([n, v], k) => { this.text(n, x + 12, y + 22 + k * 27, 16, '#4A5C7A', 'left', 700); this.text(`${v >= 0 ? '+' : '−'}${vn(Math.abs(v), 1)}`, x + 164, y + 22 + k * 27, 18, v >= 0 ? '#D9432A' : '#2F63C9', 'right', 800); });
    const sum = r.body + r.touch + r.wind; this.line([x + 12, y + 98, x + 164, y + 98], INK, 2);
    this.text('mỗi giây', x + 12, y + 119, 16, INK, 'left', 800); this.text(`${sum >= 0 ? '+' : '−'}${vn(Math.abs(sum), 1)}°`, x + 164, y + 119, 22, sum >= 0 ? '#D9432A' : '#2F63C9', 'right', 800);
  }
}
