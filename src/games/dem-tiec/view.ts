import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type DemTiecSim, DEVICES } from './sim';

const INK = '#2B1B3D';
const WALLS = ['#F2C6A0', '#A9D3C5', '#F3B3BE', '#B5C8EC', '#F5DB8E', '#C9B6E4', '#BFE0A4', '#F4C08C'];
const SKIN = ['#F6CFA3', '#E3AE7C', '#FADDC0', '#C98A5C', '#F0BE93'];
const HAIR = ['#3B2A24', '#7A3F2A', '#1F1B28', '#B6762F', '#5C5C6E'];

export class DemTiecView extends View<DemTiecSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#1B1440';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 40; i++) this.disc((i * 173) % 960, (i * 97) % 540, 1 + (i % 3) * 0.7, 'rgba(255,240,200,.5)');
    this.box(34, 58, 892, 394, 10, '#6B3E2E', INK, 5);
    DEVICES.forEach((d, i) => this.room(i, d.x - 104, d.y - 92));
    this.panel();
    if (s.dark > 0) {
      c.fillStyle = 'rgba(8,5,24,.8)';
      c.fillRect(-20, -20, 1000, 580);
      for (const [i, w] of s.wants.entries()) if (w) for (const d of [-8, 8]) this.disc(DEVICES[i].x + 62 + d, DEVICES[i].y + 6, 5, '#fff');
      this.text(`Mất điện! Đóng lại cầu dao sau ${Math.ceil(s.dark)} giây`, 480, 260, 32, '#FFE27A', 'center', 800, INK);
    }
  }

  private room(i: number, x: number, y: number): void {
    const s = this.sim;
    const c = this.c;
    const d = DEVICES[i];
    const on = s.on[i];
    const w = s.wants[i];
    this.box(x, y, 208, 184, 6, WALLS[i], INK, 4);
    c.fillStyle = 'rgba(60,30,40,.16)';
    c.fillRect(x + 2, y + 138, 204, 44);
    if (!on) {
      c.fillStyle = 'rgba(38,22,70,.3)';
      c.fillRect(x + 2, y + 2, 204, 180);
    } else {
      const g = c.createRadialGradient(x + 78, y + 86, 10, x + 78, y + 86, 130);
      g.addColorStop(0, 'rgba(255,245,180,.75)');
      g.addColorStop(1, 'rgba(255,245,180,0)');
      c.fillStyle = g;
      c.fillRect(x + 2, y + 2, 204, 180);
    }
    c.save();
    c.translate(x + 78, y + 92);
    this.device(d.id, on);
    c.restore();
    // Nhãn công suất như ngoài đời
    const heavy = s.watt[i] >= 900;
    this.box(x + 8, y + 150, 192, 27, 8, on ? '#FFE27A' : '#FFF8EA', INK, 2.5);
    this.text(d.name, x + 16, y + 164.5, 16, INK, 'left', 700);
    this.text(`${s.watt[i].toLocaleString('vi-VN')} W`, x + 192, y + 164.5, 17, heavy ? '#C6312B' : INK, 'right', 800);
    if (!w) return;
    const mood = w.wait / w.max;
    const shake = mood < 0.3 && !on ? Math.sin(this.time * 30) * 2.5 : 0;
    const gx = x + 166 + shake;
    const gy = y + 98;
    this.box(gx - 21, gy + 18, 42, 36, 13, ['#E8503A', '#3E8ED0', '#4F9E5A', '#C65BA0', '#E09A2C'][w.face], INK, 3);
    this.disc(gx, gy, 23, SKIN[w.face], INK, 3);
    c.beginPath();
    c.arc(gx, gy, 23, Math.PI * 1.02, Math.PI * 1.98);
    c.fillStyle = HAIR[w.face];
    c.fill();
    for (const q of [-8, 8]) this.disc(gx + q, gy + 4, 3.2, INK);
    if (on || mood > 0.55) { c.beginPath(); c.arc(gx, gy + 9, 6, 0, Math.PI); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
    else this.line([gx - 6, gy + 14, gx, gy + (mood < 0.3 ? 10 : 13), gx + 6, gy + 14], INK, 3);
    // Vòng chờ: xanh là đang chạy, vàng đỏ là đang sốt ruột
    const frac = on ? 1 - w.need / w.total : mood;
    c.beginPath();
    c.arc(gx, gy - 46, 15, 0, TAU);
    c.fillStyle = '#FFF8EA';
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.stroke();
    c.beginPath();
    c.moveTo(gx, gy - 46);
    c.arc(gx, gy - 46, 12, -Math.PI / 2, -Math.PI / 2 + TAU * frac);
    c.fillStyle = on ? '#3FAE6B' : mood < 0.3 ? '#E8402F' : '#F2A02C';
    c.fill();
  }

  private device(id: string, on: boolean): void {
    const t = this.time;
    const c = this.c;
    if (id === 'den') {
      this.line([0, -90, 0, -46], INK, 4);
      this.line([-34, -34, 34, -34], INK, 7);
      for (const d of [-34, -12, 12, 34]) this.disc(d, -24, 11, on ? '#FFE45C' : '#EDE6D6', INK, 3);
    } else if (id === 'tv') {
      this.box(-52, -38, 104, 66, 8, INK);
      this.box(-46, -32, 92, 54, 4, on ? '#6FD0F0' : '#3D3A52');
      if (on) { this.disc(-14 + Math.sin(t * 4) * 18, -2, 9, '#fff', INK, 2.5); this.line([-46, 14, 46, 14], '#4FA85A', 14); }
      this.line([-20, 36, 20, 36], INK, 7);
    } else if (id === 'say') {
      this.box(-8, -6, 22, 46, 8, '#D9506E', INK, 4);
      this.box(-34, -34, 64, 32, 15, '#F07C92', INK, 4);
      if (on) for (let i = 0; i < 3; i++) { const q = (t * 70 + i * 13) % 34; this.line([-44 - q, -28 + i * 10, -52 - q, -28 + i * 10], '#fff', 5); }
    } else if (id === 'lanh') {
      this.box(-56, -58, 112, 40, 10, '#F7FAFC', INK, 4);
      this.line([-42, -28, 42, -28], INK, 4);
      if (on) for (let i = 0; i < 4; i++) { const q = (t * 40 + i * 11) % 44; this.line([-36 + i * 24, -12 + q * 0.7, -42 + i * 24, -2 + q * 0.7], '#5FB4E8', 4); }
    } else if (id === 'loa') {
      for (const d of [-30, 30]) {
        this.box(d - 24, -40, 48, 80, 8, '#3B3450', INK, 4);
        const k = on ? 1 + Math.abs(Math.sin(t * 9)) * 0.25 : 1;
        this.disc(d, -20, 10 * k, '#8C82A8', INK, 2);
        this.disc(d, 13, 16 * k, '#8C82A8', INK, 2);
      }
      if (on) this.text('♪', Math.sin(t * 3) * 14, -58 - ((t * 20) % 16), 30, '#C6312B', 'center', 800);
    } else if (id === 'am') {
      this.poly([-26, -22, 22, -22, 34, 34, -34, 34], '#C9D6DE');
      this.line([-26, -22, 22, -22, 34, 34, -34, 34], INK, 4, true);
      this.line([24, -14, 46, -10, 42, 18, 30, 18], INK, 7);
      this.disc(-2, -26, 6, INK);
      if (on) for (let i = 0; i < 3; i++) { const q = (t * 32 + i * 15) % 46; c.globalAlpha = 1 - q / 46; this.disc(-34 + Math.sin(t * 3 + i) * 5, -26 - q, 7 + q * 0.16, '#fff'); c.globalAlpha = 1; }
    } else if (id === 'com') {
      this.box(-42, -16, 84, 54, 18, '#F4EFE6', INK, 4);
      this.box(-42, on ? -30 + Math.sin(t * 24) * 2 : -28, 84, 20, 10, '#D8453B', INK, 4);
      this.disc(0, 18, 7, on ? '#FF9C3A' : '#8A8494', INK, 2.5);
    } else {
      this.box(-54, -30, 108, 64, 8, '#E3E7EC', INK, 4);
      this.box(-46, -22, 68, 48, 5, on ? '#FFD86A' : '#4A4660', INK, 3);
      if (on) this.disc(-12 + Math.cos(t * 4) * 9, 8, 10, '#C9743F', INK, 2.5);
      for (const q of [-12, 2, 16]) this.disc(38, q, 5, INK);
    }
  }

  private panel(): void {
    const s = this.sim;
    const over = s.load > s.limit;
    const j = over ? Math.sin(this.time * 50) * 2 : 0;
    this.box(34 + j, 460, 892, 70, 16, '#FFF4DC', INK, 4);
    const x = 194;
    const w = 440;
    const max = s.limit * 1.35;
    this.text('Tổng công suất', 50, 482, 18, INK, 'left', 700);
    this.text(`${s.load.toLocaleString('vi-VN')} W`, 50, 508, 26, over ? '#D8302A' : INK, 'left', 800);
    this.box(x, 480, w, 30, 8, '#E3D3B4', INK, 3);
    const f = Math.min(1, s.load / max);
    // Mỗi món đang chạy là một khúc trên thanh, nhìn là biết ai ngốn điện
    let at = 0;
    const parts = [...s.on.flatMap((v, i) => (v ? [[s.watt[i], WALLS[i]] as [number, string]] : [])), ...(s.fridge ? [[s.fridge, '#fff'] as [number, string]] : [])];
    for (const [p, col] of parts) {
      const pw = (p / max) * w;
      const cut = Math.min(pw, w - at);
      if (cut > 1) this.box(x + at, 482, cut, 26, 5, col, INK, 2);
      at += pw;
    }
    const lx = x + (s.limit / max) * w;
    this.line([lx, 470, lx, 520], '#D8302A', 5);
    this.text(`${s.sag > 0 ? 'điện yếu, chỉ còn' : 'cầu dao'} ${s.limit.toLocaleString('vi-VN')} W`, lx - 8, 472, 15, '#D8302A', 'right', 800);
    this.text(`I = P/U = ${vn(s.load / 220, 1)} A`, 650, 484, 18, INK, 'left', 700);
    this.text(f > 0.99 && over ? 'Tắt bớt ngay!' : `Giờ này còn ${Math.ceil(s.left)} giây`, 650, 508, 18, over ? '#D8302A' : INK, 'left', 700);
    // Cầu dao nóng dần
    this.box(842, 468, 70, 54, 10, '#F7FAFC', INK, 4);
    this.box(850, 476, 54, 38, 6, `rgb(${120 + 135 * s.heat},${150 - 90 * s.heat},${160 - 120 * s.heat})`, INK, 2);
    this.box(866, s.dark > 0 ? 495 : 478, 22, 17, 4, '#2B1B3D');
  }
}
