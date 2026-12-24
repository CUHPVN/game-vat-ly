import { lerp, vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { ANGLE, NhayTuSim, type Pad, RATED, U0 } from './sim';

const INK = '#1D1B2E';
const ROOF: Record<number, string> = { 0.7: '#4FB0AE', 1: '#E08A4A', 1.5: '#C0567E' };

export class NhayTuView extends View<NhayTuSim> {
  private rain = Array.from({ length: 60 }, (_, i) => [(i * 97) % 1000, (i * 53) % 560, 0.7 + (i % 4) * 0.2]);
  private bolt = 0;

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const k = dt === 0 ? 0 : Math.min(1, dt * 5);
    this.camX = s.tick < 2 ? s.x - 230 : lerp(this.camX, s.x - 230, k);
    this.camY = -330;
    this.bolt -= dt;
    if (this.bolt < -5) this.bolt = 0.22;
    const g = c.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, this.bolt > 0 ? '#8C86B8' : '#4A4674');
    g.addColorStop(1, '#C98B8B');
    c.fillStyle = g;
    c.fillRect(-20, -20, 1000, 580);
    this.city(0.12, 330, '#6B5C86', 90);
    this.city(0.28, 400, '#54486F', 70);
    if (this.bolt > 0) this.line([700, 0, 672, 90, 704, 100, 660, 210], '#FFF6C9', 5);
    c.save();
    c.translate(-this.camX, -this.camY);
    s.pads.forEach((p, i) => { if (Math.abs(p.x - s.x) < 1100) this.pad(p, i); });
    for (const i of s.ions) {
      if (i.used || Math.abs(i.x - s.x) > 1000) continue;
      const y = i.y + Math.sin(this.time * 4 + i.x) * 4;
      this.disc(i.x, y, 13, '#FFE28A', INK, 2.5);
      this.poly([i.x + 2, y - 9, i.x - 6, y + 2, i.x, y + 2, i.x - 2, y + 9, i.x + 6, y - 2, i.x, y - 2], INK);
    }
    if (s.charging) this.arc();
    if (s.mode !== 'dead') this.robot();
    c.restore();
    c.globalAlpha = 0.35;
    for (const r of this.rain) {
      const y = (r[1] + this.time * 640 * r[2]) % 580;
      const x = (((r[0] - this.camX * 0.4 - y * 0.2) % 1000) + 1000) % 1000;
      this.line([x, y - 20, x - 4, y - 4], '#E6E3F5', 1.5);
    }
    c.globalAlpha = 1;
    this.gauge();
  }

  private city(par: number, y: number, color: string, w: number): void {
    const c = this.c;
    const start = Math.floor((this.camX * par) / w) - 1;
    c.fillStyle = color;
    for (let i = start; i < start + 1100 / w + 2; i++) {
      const h = 60 + (((i * 7919) % 100) + 100) % 100;
      c.fillRect(i * w - this.camX * par, y - h, w - 10, 560);
    }
  }

  private pad(p: Pad, i: number): void {
    const s = this.sim;
    const c = this.c;
    const soon = i === s.cur && p.age > s.holdLimit - 1.6 && s.mode === 'stand';
    const x = p.x + (soon ? Math.sin(this.time * 50) * 2.5 : 0);
    const y = p.y + p.fallen ** 2 * 500 + p.hit * 5;
    const h = 560;
    this.box(x - p.w / 2 + 6, y + 10, p.w - 12, h, 4, '#3A3354', INK, 3);
    const cols = Math.max(1, Math.floor((p.w - 24) / 24));
    for (let r = 0; r < 5; r++) for (let q = 0; q < cols; q++) {
      const on = (p.id * 13 + r * 7 + q * 5) % 3 === 0;
      this.box(x - (cols * 24) / 2 + q * 24 + 5, y + 50 + r * 34, 13, 17, 2, on ? '#FFD98A' : '#4E456E');
    }
    this.box(x - p.w / 2 - 4, y, p.w + 8, 15, 5, ROOF[p.C], INK, 3);
    c.fillStyle = '#FFF6E0';
    c.fillRect(x - 7, y + 3, 14, 6);
    // Kí hiệu tụ điện: hai bản cực, càng to thì C càng lớn
    const q = 7 + p.C * 7;
    this.line([x - 5, y + 32 - q / 2, x - 5, y + 32 + q / 2], '#FFF6E0', 4);
    this.line([x + 5, y + 32 - q / 2, x + 5, y + 32 + q / 2], '#FFF6E0', 4);
    this.line([x - 17, y + 32, x - 5, y + 32], '#FFF6E0', 3);
    this.line([x + 5, y + 32, x + 17, y + 32], '#FFF6E0', 3);
    if (i === s.cur && s.cur > 0 && s.mode === 'stand') {
      this.bar(x - 30, y - 74, 60, 6, 1 - p.age / s.holdLimit, soon ? '#FF6B5E' : '#fff', 'rgba(29,27,46,.4)');
    }
  }

  private arc(): void {
    const s = this.sim;
    const v = NhayTuSim.speed(s.u, s.pad.C);
    // Đường ngắm ngắn dần theo số cú nhảy, để tay quen rồi mới phải tự ước lượng
    const n = Math.round(Math.max(9, 28 - Math.max(0, s.jumps - 5) * 0.9));
    for (let i = 2; i < n; i++) {
      const t = i * 0.045;
      const x = s.x + v * Math.cos(ANGLE) * t;
      const y = s.y - 24 - v * Math.sin(ANGLE) * t + 700 * t * t;
      if (y > s.y + 130) break;
      this.c.globalAlpha = 1 - i / (n + 4);
      this.disc(x, y, 5, '#FFF6E0');
    }
    this.c.globalAlpha = 1;
  }

  private robot(): void {
    const s = this.sim;
    const c = this.c;
    const f = s.u / RATED;
    c.save();
    c.translate(s.x + (s.charging && f > 0.86 ? Math.sin(this.time * 80) * 2 : 0), s.y);
    const squash = s.charging ? 1 - f * 0.24 : 1;
    if (s.mode === 'air') {
      c.translate(0, -26);
      c.rotate(s.spin);
      c.translate(0, 26);
    }
    c.scale(1 + (1 - squash) * 0.7, squash);
    this.line([-9, -10, -11, 0], INK, 6);
    this.line([9, -10, 11, 0], INK, 6);
    this.box(-19, -46, 38, 38, 9, '#EDEAF7', INK, 3);
    // Mức điện dâng trong thân robot
    const h = 30 * Math.min(1, f);
    this.box(-15, -12 - h, 30, h, 4, f > 0.86 ? '#FF6B5E' : '#FFD255');
    this.disc(-7, -32, 4.5, INK);
    this.disc(8, -32, 4.5, INK);
    this.line([-7, -46, -9, -58], INK, 3);
    this.line([7, -46, 9, -58], INK, 3);
    this.disc(-9, -60, 4, '#FFD255', INK, 2);
    this.disc(9, -60, 4, '#FFD255', INK, 2);
    c.restore();
    if (s.charging) for (let i = 0; i < 3; i++) {
      const a = this.time * 9 + (i * TAU) / 3;
      this.disc(s.x + Math.cos(a) * (38 - f * 10), s.y - 26 + Math.sin(a) * (34 - f * 10), 3, '#FFE28A');
    }
  }

  private gauge(): void {
    const s = this.sim;
    const c = this.c;
    const x = 706;
    const y = 54;
    this.box(x, y, 236, 108, 14, 'rgba(29,27,46,.86)');
    // Đường cong nạp tụ U(t) đang vẽ dần
    const C = s.pad.C;
    const tw = 1.5;
    const px = (t: number): number => x + 14 + (t / tw) * 150;
    const py = (u: number): number => y + 92 - (u / U0) * 78;
    this.line([px(0), py(RATED), px(tw), py(RATED)], '#FF6B5E', 2.5);
    const full: number[] = [];
    for (let t = 0; t <= tw; t += 0.05) full.push(px(t), py(U0 * (1 - Math.exp(-t / (0.5 * C)))));
    this.line(full, 'rgba(255,255,255,.25)', 3);
    const now = NhayTuSim.timeTo(Math.min(s.u, U0 * 0.95), C);
    const done: number[] = [px(0), py(0)];
    for (let t = 0; t <= Math.min(tw, now); t += 0.03) done.push(px(t), py(U0 * (1 - Math.exp(-t / (0.5 * C)))));
    this.line(done, '#FFD255', 5);
    this.text(`${vn(s.u, 1)} V`, x + 222, y + 28, 24, s.u > RATED * 0.86 ? '#FF8C82' : '#fff', 'right', 800);
    this.text(C < 1 ? 'Tụ nhỏ' : C > 1 ? 'Tụ lớn' : 'Tụ vừa', x + 222, y + 58, 16, ROOF[C], 'right', 800);
    this.text(C < 1 ? 'nạp nhanh' : C > 1 ? 'nạp chậm' : 'bình thường', x + 222, y + 80, 15, '#CFCBE6', 'right', 600);
    if (s.jumps === 0 && !s.charging && s.mode === 'stand') {
      c.globalAlpha = 0.75 + Math.sin(this.time * 6) * 0.25;
      this.text('Giữ để nạp, nhả để nhảy', 400, 190, 32, '#fff', 'center', 800, INK);
      c.globalAlpha = 1;
    }
  }
}
