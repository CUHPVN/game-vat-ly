import { View } from '../../shell/view';
import { D, type EchSongSim, LONG, SEA } from './sim';

const INK = '#1E3A36';

export class EchSongView extends View<EchSongSim> {
  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const k = s.air ? Math.min(1, s.airT) : 1;
    const fi = s.air ? s.from + (s.at - s.from) * k : s.at;
    const want = fi * D - 340;
    this.camX += (want - this.camX) * (dt ? Math.min(1, dt * 6) : 1);
    if (Math.abs(want - this.camX) > 900) this.camX = want;
    this.camY = 0;
    c.fillStyle = '#BFE8D8';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 6; i++) { const x = ((i * 230 - this.camX * 0.2) % 1300 + 1300) % 1300 - 130; this.poly([x - 150, 250, x, 110 + (i % 3) * 30, x + 150, 250], i % 2 ? '#9FD6BE' : '#ABDDC8'); }
    c.save();
    c.translate(-this.camX, 0);
    const a = Math.floor(this.camX / D) - 2;
    const b = a + 18;
    // Mặt nước là một đường sin liền, lá nằm đúng trên đường đó
    const p: number[] = [];
    const y = (x: number): number => { const i = x / D; const j = Math.round(i); const z = s.zone(j); if (z.A === 0) return SEA + 26; return SEA + 14 - Math.sin(2 * Math.PI * (z.f * (s.t - z.t0) - (i - z.from) / z.n)) * z.A; };
    for (let x = a * D; x <= b * D; x += 12) p.push(x, y(x));
    this.poly([...p, b * D, 580, a * D, 580], '#3E9DB0');
    this.line(p, '#E2FBFF', 5);
    this.poly([...p.map((v, i) => (i % 2 ? v + 70 : v)), b * D, 580, a * D, 580], '#2F8499');
    for (let i = a; i <= b; i++) this.pad(i);
    this.ruler(a, b);
    this.heron();
    this.frog(fi, k);
    c.restore();
    if (s.far < 14) this.text(s.far < 4 ? 'Bấm để nhảy một lá, theo ngọn sóng mà đi' : 'Giữ rồi nhả: nhảy xa đúng một bước sóng, đáp xuống lá cùng pha', 480, 516, 22, '#fff', 'center', 800, INK);
    const z = s.here;
    if (z.A && s.far >= 14) this.text(`v = λ·f = ${z.n} × ${z.f.toFixed(2).replace('.', ',')} = ${(z.n * z.f).toFixed(1).replace('.', ',')} lá mỗi giây`, 480, 516, 19, '#fff', 'center', 800, INK);
  }

  private pad(i: number): void {
    const s = this.sim;
    const x = i * D;
    const q = s.pad(i);
    if (s.rock(i)) {
      this.poly([x - 40, SEA + 60, x - 34, SEA - 8, x - 10, SEA - 20, x + 22, SEA - 18, x + 38, SEA + 6, x + 42, SEA + 60], '#8C9A94');
      this.line([x - 40, SEA + 60, x - 34, SEA - 8, x - 10, SEA - 20, x + 22, SEA - 18, x + 38, SEA + 6, x + 42, SEA + 60], INK, 4);
      if (q.heart) this.text('♥', x, SEA - 44 + Math.sin(this.time * 4) * 4, 34, '#FF5F7A', 'center', 800, INK);
      return;
    }
    if (q.gone) return;
    const u = s.u(i);
    const y = s.h(i) + 6;
    const sink = u < -0.42;
    const c = this.c;
    c.globalAlpha = sink ? 0.42 : 1;
    this.line([x, y + 6, x + 4, y + 60], '#2E6B45', 5);
    c.beginPath();
    c.ellipse(x, y, 31, 10, 0, 0, Math.PI * 2);
    c.fillStyle = u > 0.72 ? '#A6E05A' : u < -0.1 ? '#5E9E4C' : '#7CC552';
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 4;
    c.stroke();
    this.line([x + 4, y, x + 26, y - 4], INK, 3);
    c.globalAlpha = 1;
    if (q.fly) { const fx = x + Math.cos(this.time * 5 + i) * 9; const fy = y - 42 + Math.sin(this.time * 7 + i) * 6; this.disc(fx - 5, fy - 5, 5, 'rgba(255,255,255,.8)', INK, 2); this.disc(fx + 5, fy - 5, 5, 'rgba(255,255,255,.8)', INK, 2); this.disc(fx, fy, 5, INK); }
  }

  /** Thước đo bước sóng nối con ếch với lá cùng pha phía trước. */
  private ruler(a: number, b: number): void {
    const s = this.sim;
    const z = s.here;
    if (!z.A || s.air || s.at + z.n > b || s.at < a) return;
    const j = s.at + z.n;
    if (s.zone(j) !== z) return;
    const x0 = s.at * D;
    const x1 = j * D;
    const on = s.hold > LONG;
    const y = 128;
    const col = on ? '#FF7A3C' : 'rgba(30,58,54,.4)';
    this.line([x0, y + 12, x0, y, x1, y, x1, y + 12], col, on ? 6 : 4);
    this.text(s.pad(j).gone ? 'λ, nhưng thiếu lá!' : 'λ', (x0 + x1) / 2, y - 18, on ? 26 : 20, on ? '#C94A12' : INK, 'center', 800);
    if (on && !s.pad(j).gone) this.disc(x1, s.h(j), 40, 'rgba(0,0,0,0)', '#FF7A3C', 5);
  }

  private heron(): void {
    const s = this.sim;
    const x = s.heron * D;
    if (x < this.camX - 90) return;
    const y = 210 + Math.sin(this.time * 6) * 9;
    const f = Math.sin(this.time * 9) * 34;
    this.poly([x - 34, y, x - 10, y - 10 - f, x + 22, y], '#D9E2EA');
    this.line([x - 34, y, x - 10, y - 10 - f, x + 22, y], INK, 4, true);
    this.box(x - 40, y - 12, 72, 26, 13, '#fff', INK, 4);
    this.line([x + 26, y - 2, x + 44, y - 26, x + 52, y - 24], INK, 13);
    this.line([x + 26, y - 2, x + 44, y - 26, x + 52, y - 24], '#fff', 6);
    this.poly([x + 54, y - 32, x + 92, y - 16, x + 54, y - 18], '#F2A02E');
    this.line([x + 54, y - 32, x + 92, y - 16, x + 54, y - 18], INK, 3, true);
    this.disc(x + 50, y - 26, 3, INK);
  }

  private frog(fi: number, k: number): void {
    const s = this.sim;
    const c = this.c;
    if (s.safe > 1 && Math.floor(this.time * 16) % 2) return;
    const x = fi * D;
    const y0 = s.air ? s.h(s.from) + (s.h(s.at) - s.h(s.from)) * k - Math.sin(k * Math.PI) * (s.air > 1 ? 150 : 52) : s.h(s.at);
    const sq = s.hold > 0 ? Math.min(1, s.hold / 0.24) : 0;
    c.save();
    c.translate(x, y0 - 4 + (s.wet > 0 ? s.wet * 16 : 0));
    if (s.air > 1) c.rotate(-0.4 + k * 0.8);
    c.scale(1 + sq * 0.18, 1 - sq * 0.25);
    this.line([-16, -2, -26, -8, -18, 2], INK, 10);
    this.line([-16, -2, -26, -8, -18, 2], '#4FA84A', 5);
    this.box(-23, -30, 46, 30, 15, s.wet > 0.4 ? '#8FC3A0' : '#6CC24A', INK, 4);
    this.disc(-10, -32, 9, '#6CC24A', INK, 4);
    this.disc(12, -32, 9, '#6CC24A', INK, 4);
    this.disc(-8, -33, 4, INK);
    this.disc(14, -33, 4, INK);
    c.beginPath(); c.arc(4, -18, 9, 0.2, Math.PI - 0.2); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.restore();
    if (s.wet > 0.05) this.bar(x - 24, y0 - 66, 48, 8, 1 - s.wet, '#FF7A5C', INK);
    if (sq > 0.1) this.bar(x - 24, y0 - 62, 48, 8, s.hold / LONG, s.hold > LONG ? '#FF7A3C' : '#fff', INK);
  }
}
