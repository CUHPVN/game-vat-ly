import { clamp } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type CoSim, type Item, KINDS, type Metal, RH, RW } from './sim';

const INK = '#3A2438';
const RUGS = ['#D9576B', '#3E8E8A', '#E09A3C', '#7A68B5', '#4F8F4A', '#C76A9C'];

export class CoView extends View<CoSim> {
  private roll = 0;

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    this.camX = clamp(s.x - 480, -30, RW - 930);
    this.camY = clamp(s.y - 280, -60, RH - 510);
    this.roll += (s.vx * dt) / 60;
    c.fillStyle = '#5A3A4C';
    c.fillRect(-20, -20, 1000, 580);
    c.save();
    c.translate(-this.camX, -this.camY);
    c.fillStyle = '#E6C79C';
    c.fillRect(0, 0, RW, RH);
    c.strokeStyle = '#D6B485';
    c.lineWidth = 3;
    for (let y = 0; y < RH; y += 60) {
      if (y < this.camY - 60 || y > this.camY + 600) continue;
      this.line([0, y, RW, y], '#D6B485', 3);
      for (let x = (y % 120) * 2; x < RW; x += 240) this.line([x, y, x, y + 60], '#D6B485', 3);
    }
    for (const g of s.rugs) {
      this.box(g.x, g.y, g.w, g.h, 16, RUGS[g.hue], INK, 4);
      this.box(g.x + 16, g.y + 16, g.w - 32, g.h - 32, 10, 'rgba(255,255,255,.13)');
      for (let x = g.x + 12; x < g.x + g.w - 6; x += 16) {
        this.line([x, g.y - 9, x, g.y], RUGS[g.hue], 5);
        this.line([x, g.y + g.h, x, g.y + g.h + 9], RUGS[g.hue], 5);
      }
    }
    for (const m of s.metals) this.metal(m);
    for (const i of s.items) if (!i.stuck && Math.abs(i.x - this.camX - 480) < 540 && Math.abs(i.y - this.camY - 270) < 340) this.item(i, i.x, i.y, i.rot, s.r >= KINDS[i.kind].need);
    this.ball();
    c.restore();
    // Thước điện tích
    const f = s.charge / 100;
    this.box(20, 486, 268, 40, 14, 'rgba(58,36,56,.88)');
    this.text('Điện tích', 34, 507, 18, '#FFF3E0', 'left', 700);
    this.bar(120, 497, 154, 18, f, f > 0.8 ? '#FF6B4A' : '#FFD84D', 'rgba(255,255,255,.18)');
    if (s.t < 6 && s.tick > 0) this.text('Lăn trên thảm len để tích điện, rồi đi hút đồ', 480, 130, 28, '#fff', 'center', 800, INK);
    else if (f > 0.82) this.text('Sắp phóng tia lửa, rời thảm ngay!', 480, 130, 26, '#FFD84D', 'center', 800, INK);
    else if (f < 0.06) this.text('Hết điện rồi, tìm thảm len', 480, 130, 26, '#fff', 'center', 800, INK);
  }

  private item(i: Pick<Item, 'kind' | 'r'>, x: number, y: number, rot: number, ok: boolean): void {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalAlpha = ok ? 1 : 0.62;
    const r = i.r;
    if (i.kind === 'giay') this.box(-7, -6, 14, 12, 2, '#fff', INK, 2);
    else if (i.kind === 'toc') {
      c.beginPath();
      c.arc(0, 4, 9, Math.PI, TAU);
      c.strokeStyle = '#4A3326';
      c.lineWidth = 3;
      c.stroke();
    } else if (i.kind === 'long') {
      this.disc(0, 0, 9, '#F7F0FF', '#C9B8DA', 2);
      this.disc(5, -4, 6, '#F7F0FF');
    } else if (i.kind === 'tat') {
      this.poly([-7, -15, 5, -15, 5, 2, 15, 7, 13, 15, -5, 14, -8, 5], '#5BB6D9');
      this.line([-7, -15, 5, -15, 5, 2, 15, 7, 13, 15, -5, 14, -8, 5], INK, 2.5, true);
      this.line([-7, -9, 5, -9], '#fff', 4);
    } else if (i.kind === 'banh') {
      this.disc(0, 0, r, '#F26D5B', INK, 3);
      this.line([-r + 3, 0, r - 3, 0], '#fff', 5);
    } else if (i.kind === 'sach') {
      this.box(-20, -26, 40, 52, 4, '#4C8C5C', INK, 3);
      this.box(-13, -17, 26, 11, 2, '#FFF3D6');
    } else if (i.kind === 'goi') {
      this.box(-34, -25, 68, 50, 17, '#F4D5E1', INK, 3);
      this.disc(0, 0, 5, '#D98AA8');
    } else if (i.kind === 'ghe') {
      this.box(-46, -40, 92, 62, 20, '#3F8E86', INK, 4);
      this.box(-34, -8, 68, 40, 12, '#58B5AB', INK, 4);
      this.box(-54, -14, 22, 50, 10, '#3F8E86', INK, 4);
      this.box(32, -14, 22, 50, 10, '#3F8E86', INK, 4);
    } else {
      this.disc(-19, -28, 11, '#A86F45', INK, 3);
      this.disc(19, -28, 11, '#A86F45', INK, 3);
      this.disc(0, 14, 27, '#A86F45', INK, 3);
      this.disc(0, -14, 23, '#B87C50', INK, 3);
      this.disc(-8, -18, 3, INK);
      this.disc(8, -18, 3, INK);
      this.disc(0, -9, 6, '#E8C9A0');
    }
    c.restore();
  }

  private metal(m: Metal): void {
    if (m.kind === 'muong') {
      this.disc(m.x, m.y - 6, 13, '#C9D3DC', INK, 3);
      this.line([m.x, m.y + 7, m.x, m.y + 34], INK, 10);
      this.line([m.x, m.y + 7, m.x, m.y + 33], '#C9D3DC', 5);
    } else if (m.kind === 'xoong') {
      this.line([m.x + 26, m.y, m.x + 62, m.y + 8], INK, 13);
      this.line([m.x + 28, m.y, m.x + 60, m.y + 8], '#5E6A74', 7);
      this.disc(m.x, m.y, 32, '#AEBBC6', INK, 4);
      this.disc(m.x, m.y, 23, '#8996A2');
    } else {
      this.disc(m.x, m.y, 40, '#DCE4EA', INK, 4);
      for (let i = 0; i < 3; i++) {
        const a = this.time * 7 + (i * TAU) / 3;
        this.line([m.x, m.y, m.x + Math.cos(a) * 28, m.y + Math.sin(a) * 28], '#8FA3B3', 13);
      }
      this.disc(m.x, m.y, 8, INK);
    }
  }

  private ball(): void {
    const s = this.sim;
    const c = this.c;
    const { x, y, r } = s;
    if (s.charge > 5) {
      c.setLineDash([4, 12]);
      c.lineDashOffset = -this.time * 40;
      c.beginPath();
      c.arc(x, y, s.reach, 0, TAU);
      c.strokeStyle = `rgba(80,60,160,${0.3 + s.level * 0.5})`;
      c.lineWidth = 3;
      c.stroke();
      c.setLineDash([]);
    }
    this.disc(x + 5, y + 8, r, 'rgba(58,36,56,.25)');
    const held = s.items.filter((i) => i.stuck).slice(-46);
    for (const i of held) {
      const a = i.a + this.roll;
      this.item(i, x + Math.cos(a) * r * i.d, y + Math.sin(a) * r * i.d, a, true);
    }
    c.globalAlpha = 0.9;
    this.disc(x, y, r * 0.8, '#FF8FB0', INK, 4);
    c.globalAlpha = 1;
    this.disc(x - r * 0.3, y - r * 0.32, r * 0.17, 'rgba(255,255,255,.75)');
    const e = r * 0.24;
    const lx = clamp(s.vx / 330, -1, 1) * r * 0.1;
    const ly = clamp(s.vy / 330, -1, 1) * r * 0.1;
    for (const d of [-1, 1]) {
      this.disc(x + d * e + lx, y - r * 0.05 + ly, r * 0.13, '#fff');
      this.disc(x + d * e + lx * 1.6, y - r * 0.05 + ly * 1.6, r * 0.07, INK);
    }
    // Tóc dựng đứng khi nhiều điện
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.17;
      const h = r * (0.12 + s.level * 0.42);
      this.line([x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, x + Math.cos(a) * (r * 0.78 + h), y + Math.sin(a) * (r * 0.78 + h)], INK, 3);
    }
    if (s.level > 0.55 && Math.random() < 0.5) {
      const a = Math.random() * TAU;
      const q = r + 6 + Math.random() * 20;
      this.line([x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + 0.12) * (r + 8), y + Math.sin(a + 0.12) * (r + 8), x + Math.cos(a) * q, y + Math.sin(a) * q], '#FFE75A', 3);
    }
  }
}
