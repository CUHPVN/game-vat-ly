import { clamp } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { CX, HINT, LABEL, type XeTrungSim } from './sim';

const INK = '#2E2A26';
const GY = 408;

export class XeTrungView extends View<XeTrungSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    this.camX = s.x - CX;
    const g = c.createLinearGradient(0, 0, 0, 420);
    g.addColorStop(0, '#8FD0E8');
    g.addColorStop(1, '#FBEBC2');
    c.fillStyle = g;
    c.fillRect(-20, -20, 1000, 580);
    this.disc(800, 112, 40, '#FFF3B5');
    this.hills(0.15, 330, 46, '#A7CFA0', 0.006);
    this.hills(0.35, 366, 30, '#86B873', 0.011);
    c.save();
    c.translate(-this.camX, 0);
    for (let i = Math.floor(this.camX / 260); i < this.camX / 260 + 5; i++) this.tree(i * 260 + ((i * 91) % 120), i);
    this.ground();
    this.market(s.marketX);
    this.signs();
    this.cart();
    c.restore();
    this.dial();
    if (s.t < 8 && s.tick > 0) this.text('Rê ngang để chỉnh giảm xóc: gợn dày thì mềm, gợn thưa thì cứng', 480, 92, 25, '#fff', 'center', 800, INK);
  }

  private hills(k: number, base: number, amp: number, col: string, f: number): void {
    const c = this.c;
    c.beginPath();
    c.moveTo(-20, 560);
    for (let x = -20; x <= 980; x += 24) c.lineTo(x, base + Math.sin((x + this.camX * k) * f) * amp + Math.sin((x + this.camX * k) * f * 2.3) * amp * 0.3);
    c.lineTo(980, 560);
    c.fillStyle = col;
    c.fill();
  }

  private tree(x: number, i: number): void {
    this.line([x, 400, x, 340], '#7A5537', 9);
    this.disc(x, 320 - (i % 3) * 6, 32, i % 2 ? '#5E9E56' : '#74B061');
    this.disc(x + 20, 334, 22, i % 2 ? '#5E9E56' : '#74B061');
  }

  private ground(): void {
    const c = this.c;
    const s = this.sim;
    const a = this.camX - 20;
    c.beginPath();
    c.moveTo(a, 580);
    for (let x = a; x < a + 1000; x += 5) c.lineTo(x, GY - s.road(x));
    c.lineTo(a + 1000, 580);
    c.closePath();
    c.fillStyle = '#C98F55';
    c.fill();
    c.beginPath();
    for (let x = a; x < a + 1000; x += 5) {
      if (x === a) c.moveTo(x, GY - s.road(x));
      else c.lineTo(x, GY - s.road(x));
    }
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.stroke();
    for (let i = Math.floor(a / 70); i < a / 70 + 15; i++) {
      const x = i * 70 + ((i * 37) % 40);
      this.disc(x, 470 + ((i * 53) % 50), 4 + (i % 3) * 2, '#B27B45');
    }
  }

  private signs(): void {
    for (const p of this.sim.parts) {
      if (p.kind === 'phang') continue;
      const x = p.x0 - 20;
      this.line([x, GY, x, GY - 74], INK, 7);
      const hard = HINT[p.kind];
      this.box(x - 52, GY - 130, 104, 58, 10, hard === 'cứng' ? '#F2B632' : hard === 'mềm' ? '#7EC8E3' : '#FFF7E3', INK, 4);
      this.text(LABEL[p.kind], x, GY - 114, 18, INK, 'center', 800);
      this.text(`giảm xóc ${hard}`, x, GY - 90, 14, INK, 'center', 700);
    }
  }

  private market(x: number): void {
    if (x - this.camX > 1200) return;
    for (let i = 0; i < 6; i++) this.box(x + i * 26, GY - 142, 26, 34, 6, i % 2 ? '#fff' : '#E8503A', INK, 3);
    this.line([x + 6, GY, x + 6, GY - 110], INK, 7);
    this.line([x + 150, GY, x + 150, GY - 110], INK, 7);
    this.box(x + 2, GY - 48, 152, 48, 6, '#D9A25C', INK, 4);
    this.text('CHỢ', x + 78, GY - 24, 28, INK, 'center', 800);
  }

  private cart(): void {
    const s = this.sim;
    const c = this.c;
    const roll = (s.x / 26) % TAU;
    const wheels = [-54, 54].map((d) => ({ x: s.x + d, y: GY - s.road(s.x + d) - 26 }));
    const bodyY = GY - 96 - s.y;
    // Lò xo và giảm chấn nối bánh với thân
    for (const w of wheels) {
      const top = bodyY + 26;
      const p: number[] = [];
      for (let q = 0; q <= 8; q++) p.push(w.x - 11 + (q === 0 || q === 8 ? 0 : q % 2 ? 9 : -9), w.y - 8 + ((top - w.y + 8) * q) / 8);
      this.line(p, INK, 4);
      this.line([w.x + 11, w.y - 6, w.x + 11, (w.y + top) / 2], '#7A8791', 5);
      this.box(w.x + 5, top - 2, 13, Math.max(4, (w.y - top) * 0.55), 4, `hsl(${200 - clamp(s.zeta, 0, 2) * 95},75%,55%)`, INK, 2.5);
    }
    for (const w of wheels) {
      this.disc(w.x, w.y, 26, '#5B4A3C', INK, 5);
      this.disc(w.x, w.y, 17, '#E9D3A8', INK, 3);
      for (let i = 0; i < 3; i++) this.line([w.x - Math.cos(roll + (i * TAU) / 6) * 16, w.y - Math.sin(roll + (i * TAU) / 6) * 16, w.x + Math.cos(roll + (i * TAU) / 6) * 16, w.y + Math.sin(roll + (i * TAU) / 6) * 16], INK, 3);
    }
    // Trứng nằm trên khay rơm
    for (const e of s.eggs) if (!e.lost) this.egg(s.x + e.ox, bodyY - 12 - e.h * 1.15, e.hp, e.rot, e.h);
    this.box(s.x - 100, bodyY - 4, 200, 34, 10, '#D9503E', INK, 5);
    for (let i = 0; i < 24; i++) this.line([s.x - 92 + i * 8, bodyY - 2, s.x - 95 + i * 8 + ((i * 5) % 9), bodyY - 13 - ((i * 3) % 6)], '#F2C654', 4);
    this.box(s.x - 100, bodyY + 4, 200, 26, 9, '#D9503E', INK, 5);
    this.text('TRỨNG TƯƠI', s.x - 8, bodyY + 18, 18, '#FFF3D0', 'center', 800);
    // Gà mẹ ngồi đầu xe, lo lắng theo độ xóc
    const hx = s.x + 116;
    const hy = bodyY - 18;
    this.line([s.x + 96, bodyY + 18, hx + 14, bodyY + 18], INK, 8);
    this.disc(hx, hy, 24, '#fff', INK, 4);
    this.poly([hx - 20, hy - 4, hx - 38, hy - 18, hx - 32, hy + 6], '#fff');
    this.disc(hx + 9, hy - 25, 14, '#fff', INK, 4);
    for (const d of [-4, 2, 8]) this.disc(hx + 5 + d, hy - 40, 5, '#E8402F');
    this.poly([hx + 21, hy - 27, hx + 34, hy - 22, hx + 21, hy - 18], '#F2A02C');
    const worry = s.eggs.some((e) => !e.lost && e.h > 12);
    this.disc(hx + 13, hy - 28, worry ? 5 : 3, INK);
    if (worry) this.disc(hx + 14, hy - 29, 2, '#fff');
    c.globalAlpha = 1;
  }

  private egg(x: number, y: number, hp: number, rot: number, h: number): void {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.beginPath();
    c.ellipse(0, 0, 11, 14, 0, 0, TAU);
    c.fillStyle = '#F6CFA2';
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.stroke();
    if (hp < 75) this.line([-9, -3, -4, 1, 0, -4, 4, 1], INK, 2);
    if (hp < 40) this.line([-3, 8, 2, 4, 5, 9, 9, 5], INK, 2);
    this.disc(-4, -6, 3, 'rgba(255,255,255,.65)');
    for (const d of [-7, 7]) this.disc(d, 4, 2.2, '#EF9A86');
    for (const d of [-4, 4]) this.disc(d, 0, 1.7, INK);
    if (h > 8) this.disc(0, 5.5, 2.4, '#C2452F');
    else this.line([-2.5, 5, 0, 6.5, 2.5, 5], INK, 2);
    c.restore();
  }

  private dial(): void {
    const s = this.sim;
    const x = 180;
    this.box(x - 80, 476, 760, 48, 16, 'rgba(255,250,236,.94)', INK, 4);
    this.text('Mềm', x - 42, 500, 20, INK, 'center', 800);
    this.text('Cứng', x + 642, 500, 20, INK, 'center', 800);
    const at = (z: number): number => x + 600 * clamp((z - 0.06) / 1.9, 0, 1) ** (1 / 1.6);
    this.box(x, 492, 600, 16, 8, '#E5D7B8', INK, 3);
    // Vùng quanh tới hạn: hết rung nhanh nhất
    this.box(at(0.55), 492, at(1.1) - at(0.55), 16, 0, '#A5D48A');
    this.text('tới hạn', (at(0.55) + at(1.1)) / 2, 500, 13, INK, 'center', 700);
    this.disc(at(s.zeta), 500, 17, '#D9503E', INK, 4);
    const p = s.partAt(s.x + 130);
    if (p.kind !== 'phang') this.text(`${LABEL[p.kind]}: cần ${HINT[p.kind]}`, 480, 458, 22, '#fff', 'center', 800, INK);
  }
}
