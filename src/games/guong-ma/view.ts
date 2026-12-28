import { TAU, View } from '../../shell/view';
import { CX, CY, type Ghost, type GuongMaSim } from './sim';

const INK = '#140F26';
/** Tia vẽ dài hơn đường chéo màn hình, để hướng nào cũng chạy hẳn ra ngoài mép. */
const FAR = 1200;

export class GuongMaView extends View<GuongMaSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const bg = c.createRadialGradient(CX, CY, 60, CX, CY, 560);
    bg.addColorStop(0, '#4A3B78'); bg.addColorStop(1, '#1D1636');
    c.fillStyle = bg;
    c.fillRect(-20, -20, 1000, 600);
    this.yard();
    for (const q of s.lamps) {
      const x = CX + Math.cos(q.a) * 212; const y = CY + Math.sin(q.a) * 212;
      const ok = s.bounce(q.a) !== null && !s.wiping;
      this.half(Math.cos(q.a - s.n) > 0 ? 1 : -1, () => this.beam(x, y, CX, CY, ok ? 1 : 0.35, 9));
    }
    this.half(1, () => { for (const r of s.rays()) this.beam(CX, CY, CX + Math.cos(r.a) * FAR, CY + Math.sin(r.a) * FAR, r.k > 0.5 ? 1 : 0.3, r.k > 0.5 ? s.wide * 2 : 22); });
    if (s.wave <= 3) this.angles();
    for (const g of s.ghosts) this.ghost(g);
    this.hero();
    for (const q of s.lamps) this.firefly(CX + Math.cos(q.a) * 212, CY + Math.sin(q.a) * 212);
    if (s.wave === 1 && s.phase === 'playing') this.cue(s.killed < 2 ? 'Chĩa gương vào giữa đom đóm và con ma' : 'Góc phản xạ luôn bằng góc tới', 480, 512, 22, '#fff', 'center', 800, INK);
    if (s.fog > 0.15 && s.phase === 'playing') this.cue('Gương mờ: tia sáng toả lung tung. Giữ chuột để lau', 480, 512, 22, '#FFD25A', 'center', 800, INK);
  }

  private yard(): void {
    const c = this.c;
    c.beginPath(); c.ellipse(CX, CY, 212, 212, 0, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 3; c.setLineDash([6, 14]); c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + 0.2; const x = CX + Math.cos(a) * (330 + (i % 3) * 50); const y = CY + Math.sin(a) * (215 + (i % 2) * 24);
      this.box(x - 13, y - 18, 26, 32, 11, '#5B5284', INK, 3);
      this.box(x - 19, y + 12, 38, 8, 3, '#463D6B', INK, 3);
    }
    this.disc(CX, CY + 6, 74, '#6A5B9C', INK, 4);
    this.disc(CX, CY + 6, 60, '#7D6DB3');
  }

  /** Chỉ vẽ ở một phía của mặt gương: 1 là trước mặt kính, -1 là sau lưng. Nhờ vậy tia sáng dừng đúng ở gương. */
  private half(side: number, f: () => void): void {
    const c = this.c; const nx = Math.cos(this.sim.n) * side; const ny = Math.sin(this.sim.n) * side; const R = 1400;
    c.save();
    c.beginPath(); c.moveTo(CX - ny * R, CY + nx * R); c.lineTo(CX - ny * R + nx * R, CY + nx * R + ny * R); c.lineTo(CX + ny * R + nx * R, CY - nx * R + ny * R); c.lineTo(CX + ny * R, CY - nx * R); c.clip();
    f();
    c.restore();
  }

  private beam(x1: number, y1: number, x2: number, y2: number, k: number, w: number): void {
    const c = this.c;
    c.globalAlpha = 0.28 * k; this.line([x1, y1, x2, y2], '#FFE680', w + 12);
    c.globalAlpha = 0.6 * k; this.line([x1, y1, x2, y2], '#FFE680', w);
    c.globalAlpha = k; this.line([x1, y1, x2, y2], '#FFFBE0', Math.max(2, w * 0.35));
    c.globalAlpha = 1;
  }

  /** Hai cung góc bằng nhau hai bên pháp tuyến. */
  private angles(): void {
    const s = this.sim;
    const q = s.lamps[0];
    const r = s.bounce(q.a);
    if (r === null || s.wiping) return;
    const c = this.c;
    const i = Math.abs(r - s.n);
    c.setLineDash([7, 8]); this.line([CX, CY, CX + Math.cos(s.n) * 128, CY + Math.sin(s.n) * 128], '#9CC8FF', 3); c.setLineDash([]);
    for (const [from, to] of [[s.n - i, s.n], [s.n, s.n + i]]) { c.beginPath(); c.arc(CX, CY, 88, from, to); c.strokeStyle = '#9CC8FF'; c.lineWidth = 4; c.stroke(); const m = (from + to) / 2; if (i > 0.2) this.text(`${Math.round((i * 180) / Math.PI)}°`, CX + Math.cos(m) * 110, CY + Math.sin(m) * 110, 17, '#CFE4FF', 'center', 800, INK); }
  }

  /** Mặt kính đi qua đúng tâm sân, chỗ tia tới gặp tia phản xạ. Chú tiểu đứng sau lưng gương mà cầm. */
  private hero(): void {
    const s = this.sim;
    const c = this.c;
    const nx = Math.cos(s.n); const ny = Math.sin(s.n);
    const back = 13 + Math.hypot(nx * 19, ny * (ny < 0 ? 33 : 29));
    const x = CX - nx * back; const y = CY - ny * back;
    this.box(x - 17, y - 2, 34, 30, 12, '#E0862F', INK, 4);
    this.disc(x, y - 14, 18, '#F6CDA3', INK, 4);
    this.disc(x - 6 + nx * 4, y - 14 + ny * 3, 2.6, INK); this.disc(x + 6 + nx * 4, y - 14 + ny * 3, 2.6, INK);
    const h = Math.min(48, 32 + (s.wide - 7) * 0.8);
    c.save();
    c.translate(CX, CY);
    c.rotate(s.n);
    this.box(-13, -h, 13, h * 2, 6, '#C98A2E', INK, 4);
    this.box(-6, 4 - h, 6, h * 2 - 8, 3, s.fog > 0.15 ? '#8E95A8' : '#E4F6FF');
    for (const k of [-1, 1]) this.disc(-14, k * 15, 5.5, '#F6CDA3', INK, 3);
    if (s.fog > 0.15) for (let i = 0; i < 6; i++) this.disc(-1, (i / 2.5 - 1) * (h - 8), 7 * s.fog, 'rgba(190,196,214,.8)');
    if (s.wiping) this.box(-5, Math.sin(this.time * 30) * 22 - 8, 12, 16, 5, '#F0677A', INK, 3);
    c.restore();
    // Đốm sáng ngay chỗ tia chạm mặt kính
    if (s.rays().length) this.half(1, () => this.disc(CX, CY, 9, s.fog > 0.15 ? 'rgba(255,251,224,.45)' : '#FFFBE0'));
  }

  private firefly(x: number, y: number): void {
    const f = Math.sin(this.time * 40) * 8;
    this.disc(x, y, 34 + Math.sin(this.time * 5) * 3, 'rgba(255,230,128,.22)');
    this.poly([x - 3, y - 6, x - 17, y - 18 + f, x - 8, y - 2], 'rgba(255,255,255,.75)');
    this.poly([x + 3, y - 6, x + 17, y - 18 + f, x + 8, y - 2], 'rgba(255,255,255,.75)');
    this.disc(x, y + 7, 11, '#FFE14D', INK, 3);
    this.disc(x, y - 6, 8, '#4B3B32', INK, 3);
  }

  private ghost(g: Ghost): void {
    const s = this.sim;
    const c = this.c;
    const p = s.pos(g);
    const r = s.radius(g);
    const y = p.y + Math.sin(this.time * 4 + g.ph) * 4;
    const jx = g.hot > 0.5 ? Math.sin(this.time * 60) * 2.5 : 0;
    const x = p.x + jx;
    if (g.kind === 'doi') {
      const f = Math.sin(this.time * 18 + g.ph) * 10;
      this.poly([x - 6, y, x - 30, y - 8 + f, x - 20, y + 9, x - 8, y + 8], '#8A4BB8');
      this.poly([x + 6, y, x + 30, y - 8 + f, x + 20, y + 9, x + 8, y + 8], '#8A4BB8');
      this.disc(x, y, 12, '#6C35A0', INK, 3);
    } else {
      const col = g.hot > 0.5 ? '#FFD9B0' : g.kind === 'to' ? '#F2A0B5' : g.kind === 'suong' ? '#B9C6D8' : '#E9F1FF';
      c.beginPath();
      c.arc(x, y - r * 0.2, r, Math.PI, 0);
      c.lineTo(x + r, y + r * 0.8);
      for (let i = 0; i < 4; i++) c.lineTo(x + r - (i + 0.5) * (r / 2), y + r * (i % 2 ? 0.8 : 0.5) + (i % 2 ? 0 : r * 0.12)), c.lineTo(x + r - (i + 1) * (r / 2), y + r * 0.8);
      c.closePath();
      c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
      if (g.kind === 'suong') for (let i = 0; i < 3; i++) this.disc(x - r + i * r, y + r * 0.9 + Math.sin(this.time * 5 + i) * 3, r * 0.42, 'rgba(200,210,226,.55)');
    }
    const e = r * 0.33;
    if (g.hot > 0.5) { this.line([x - e - 4, y - 9, x - e + 4, y - 3], INK, 3); this.line([x + e + 4, y - 9, x + e - 4, y - 3], INK, 3); } else { this.disc(x - e, y - r * 0.25, r * 0.15 + 1, g.kind === 'doi' ? '#FFD25A' : INK); this.disc(x + e, y - r * 0.25, r * 0.15 + 1, g.kind === 'doi' ? '#FFD25A' : INK); }
    if (g.hp < g.max) this.bar(x - r, y - r - 14, r * 2, 7, g.hp / g.max, '#FFD25A', 'rgba(20,15,38,.7)');
  }
}
