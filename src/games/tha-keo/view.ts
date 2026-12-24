import { TAU, View } from '../../shell/view';
import { FLOOR, type ThaKeoSim } from './sim';

const INK = '#3A2145';

export class ThaKeoView extends View<ThaKeoSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#9ED8E8';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 6; i++) { const x = ((i * 200 + this.time * 7) % 1200) - 120; const y = 110 + (i % 3) * 70; for (const [q, r] of [[0, 26], [28, 34], [62, 24]]) this.disc(x + q, y, r, 'rgba(255,255,255,.5)'); }
    this.poly([-20, 420, 160, 380, 380, 425, 620, 385, 830, 428, 980, 396, 980, 560, -20, 560], '#8BCB7A');
    this.box(-20, FLOOR + 8, 1000, 100, 0, '#C98A5E', INK, 5);
    for (let i = 0; i < 13; i++) this.disc(i * 80 + 20, FLOOR + 34 + (i % 2) * 14, 8, '#B47548');
    this.box(-20, 46, 1000, 18, 0, '#8A5A40', INK, 5);
    this.monster();
    for (const q of s.bars) { this.box(q.x - q.w / 2, q.y - 9, q.w, 18, 7, '#A9683E', INK, 4); for (let i = 0; i < q.w / 22 - 1; i++) this.poly([q.x - q.w / 2 + 10 + i * 22, q.y - 8, q.x - q.w / 2 + 20 + i * 22, q.y - 23, q.x - q.w / 2 + 30 + i * 22, q.y - 8], '#E9EDF2'); }
    for (const q of s.stars) if (!q.got) this.star(q.x, q.y, 17 + Math.sin(this.time * 5 + q.x) * 1.5);
    this.preview();
    s.pends.forEach((p, i) => {
      const own = s.candy && !s.candy.free && !s.candy.gone && s.candy.p === i;
      const b = s.bob(p, s.t);
      const cut = !own;
      const L = cut ? 0.32 : 1;
      const x = p.x + (b.x - p.x) * L;
      const y = p.y + (b.y - p.y) * L;
      this.line([p.x, p.y, x, y], INK, 7);
      this.line([p.x, p.y, x, y], '#FBE6C2', 3.5);
      this.disc(p.x, p.y - 4, 10, '#F0C24B', INK, 4);
      // Cung mờ chỉ hai biên của dao động
      if (own) { c.beginPath(); c.arc(p.x, p.y, p.L, Math.PI / 2 - p.A, Math.PI / 2 + p.A); c.strokeStyle = 'rgba(58,33,69,.22)'; c.lineWidth = 4; c.stroke(); }
    });
    if (s.candy && !s.candy.gone) this.candy(s.candy.x, s.candy.y, s.candy.free ? this.time * 9 : 0);
    if (s.fed < 3 && s.phase === 'playing') this.text('Bấm để cắt dây. Kẹo bay tiếp theo vận tốc lúc bị cắt', 480, 512, 23, '#fff', 'center', 800, INK);
    else if (s.candy && !s.candy.free) { const p = s.pends[s.candy.p]; this.text(`T = ${(TAU / s.om(p)).toFixed(1).replace('.', ',')} s`, 480, 514, 19, '#fff', 'center', 800, INK); }
  }

  private preview(): void {
    const s = this.sim;
    const q = s.candy;
    if (!q || q.free || q.gone || s.phase !== 'playing') return;
    const path = s.drop(s.pends[q.p], s.t);
    const share = s.fed < 3 ? 1 : Math.max(0.12, 0.62 - s.fed * 0.04) + (s.sight - 1) * 0.25;
    const n = (path.pts.length / 2) * Math.min(1, share);
    for (let i = 3; i < n; i += 5) this.disc(path.pts[i * 2], path.pts[i * 2 + 1], 4.5 - (i / n) * 2, `rgba(58,33,69,${0.6 * (1 - (i / n) * 0.6)})`);
  }

  private star(x: number, y: number, r: number): void {
    const p: number[] = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const q = i % 2 ? r * 0.5 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    this.poly(p, '#FFD93A');
    this.line(p, INK, 4, true);
  }

  private candy(x: number, y: number, a: number): void {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    for (const d of [-1, 1]) { this.poly([d * 14, 0, d * 30, -11, d * 27, 0, d * 30, 11], '#FF8FB0'); this.line([d * 14, 0, d * 30, -11, d * 27, 0, d * 30, 11], INK, 3.5, true); }
    this.disc(0, 0, 17, '#F0445F', INK, 4);
    c.beginPath(); c.arc(0, 0, 10, 0.4, 2.7); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
    c.restore();
  }

  /** Bé quái há miệng to dần khi kẹo tới gần. */
  private monster(): void {
    const s = this.sim;
    const c = this.c;
    const x = s.mouthAt(s.t);
    const y = FLOOR + 6;
    const q = s.candy;
    const near = q?.free && !q.gone ? Math.max(0, Math.min(1, (q.y - 200) / 200)) : 0;
    const w = s.mouth.half + 22;
    const chew = s.chew > 0 ? Math.abs(Math.sin(s.chew * 16)) : 0;
    c.beginPath(); c.ellipse(x, y - 34, w, 44 + chew * 4, 0, Math.PI, 0); c.lineTo(x + w, y); c.lineTo(x - w, y); c.closePath();
    c.fillStyle = s.sad > 0 ? '#8FA3C8' : '#9A6BD8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
    for (const d of [-1, 1]) this.poly([x + d * w * 0.62, y - 68, x + d * w * 0.86, y - 100, x + d * w * 0.9, y - 56], '#F0C24B');
    const h = s.chew > 0 ? 4 + chew * 10 : 14 + near * 16;
    c.beginPath(); c.ellipse(x, y - 34, s.mouth.half * 0.92, h, 0, 0, TAU); c.fillStyle = '#4A1E3A'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    if (h > 12) for (const d of [-0.5, 0, 0.5]) this.poly([x + d * s.mouth.half - 6, y - 34 - h * 0.86, x + d * s.mouth.half + 6, y - 34 - h * 0.86, x + d * s.mouth.half, y - 34 - h * 0.2], '#fff');
    const look = q ? Math.max(-4, Math.min(4, (q.x - x) / 60)) : 0;
    for (const d of [-16, 16]) { this.disc(x + d, y - 82, 13, '#fff', INK, 4); this.disc(x + d + look, y - 84, 5.5, INK); }
    if (s.mouth.B) this.line([x - w + 6, y + 2, x + w - 6, y + 2], INK, 6);
    if (q && !q.free) this.bar(x - 34, y - 122, 68, 10, s.hunger, s.hunger < 0.3 ? '#F0445F' : '#6BCB6E', INK);
  }
}
