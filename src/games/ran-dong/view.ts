import { TAU, View } from '../../shell/view';
import { AX, AY, BXX, BYY, type Food, type RanSim } from './sim';

const INK = '#2A1C14';

export class RanView extends View<RanSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const g = s.glow;
    c.fillStyle = '#3A2A22';
    c.fillRect(-20, -20, 1000, 580);
    this.box(AX - 8, AY - 8, BXX - AX + 16, BYY - AY + 16, 20, '#1E4A3C', INK, 6);
    // Bảng mạch in: đường mạch và lỗ hàn
    for (let i = 0; i < 13; i++) {
      const x = AX + 40 + i * 70;
      this.line([x, AY + 6, x, AY + 60 + ((i * 53) % 160), x + 34, AY + 94 + ((i * 53) % 160)], '#265B4A', 7);
      this.line([x + 20, BYY - 6, x + 20, BYY - 50 - ((i * 37) % 130)], '#265B4A', 7);
      this.disc(x + 34, AY + 94 + ((i * 53) % 160), 7, '#2F6C58');
      this.disc(x + 20, BYY - 50 - ((i * 37) % 130), 7, '#2F6C58');
    }
    for (const f of s.foods) this.food(f);
    this.body(g);
    for (const m of s.mice) this.mouse(m.x, m.y, m.vx, m.bite);
    // Đồng hồ ampe nhỏ góc dưới
    this.box(AX + 8, BYY - 46, 236, 38, 12, 'rgba(20,12,8,.72)');
    this.text('Đèn đuôi', AX + 22, BYY - 26, 17, '#FBEBD0', 'left', 700);
    this.bar(AX + 104, BYY - 35, 128, 16, g, g > 0.5 ? '#FFD84D' : g > 0.2 ? '#F29A3C' : '#F0533A', 'rgba(255,255,255,.18)');
    if (s.t < 5 && s.tick > 0) this.text('Rê chuột để lái. Ăn đèn thì dài ra, nhặt đồng thì dây to ra', 480, 110, 25, '#fff', 'center', 800, INK);
    if (s.dark > 0) this.text(`Đèn tắt sau ${Math.max(0, Math.ceil(7 - s.dark))} giây`, 480, 110, 30, '#FF8A6B', 'center', 800, INK);
  }

  private body(g: number): void {
    const s = this.sim;
    const c = this.c;
    const w = s.width;
    const n = s.count;
    if (n < 2) return;
    const col = s.silver > 0 ? '#DDE6EE' : s.rust > 0 ? '#9A5B3A' : '#E08A3E';
    const path = (color: string, lw: number, from = 0): void => {
      c.beginPath();
      const [hx, hy] = s.at(from);
      c.moveTo(hx, hy);
      for (let i = from + 1; i <= n; i++) {
        const [px, py] = s.at(i);
        c.lineTo(px, py);
      }
      c.strokeStyle = color;
      c.lineWidth = lw;
      c.stroke();
    };
    const [tx, ty] = s.at(n);
    // Quầng sáng của đèn đuôi mạnh yếu theo dòng điện
    if (g > 0) {
      const gr = c.createRadialGradient(tx, ty, 4, tx, ty, 40 + g * 120);
      gr.addColorStop(0, `rgba(255,225,110,${0.25 + g * 0.6})`);
      gr.addColorStop(1, 'rgba(255,225,110,0)');
      c.fillStyle = gr;
      c.fillRect(tx - 170, ty - 170, 340, 340);
    }
    path('rgba(0,0,0,.28)', w + 8);
    path(INK, w + 6);
    path(col, w);
    path('rgba(255,255,255,.35)', w * 0.22);
    // Electron chạy dọc dây, dòng càng lớn chạy càng nhanh
    const step = 9;
    const off = Math.floor((this.time * (6 + s.I * 22)) % step);
    for (let i = off; i < n; i += step) {
      const [px, py] = s.at(i);
      this.disc(px, py, Math.min(4, w * 0.18), '#FFF4B8');
    }
    this.disc(tx, ty, 17, g > 0.05 ? `rgb(${200 + 55 * g},${180 + 50 * g},${110 - 40 * g})` : '#6E6A60', INK, 4);
    this.line([tx - 6, ty + 4, tx - 2, ty - 5, tx + 2, ty + 4, tx + 6, ty - 5], g > 0.3 ? '#E8503A' : '#4A453C', 2.5);
    if (s.safe > 0 && Math.floor(this.time * 12) % 2) return;
    c.save();
    c.translate(s.x, s.y);
    c.rotate(s.a);
    const r = w * 0.72 + 4;
    this.disc(0, 0, r, col, INK, 4);
    if (Math.sin(this.time * 5) > 0.4) {
      this.line([r, 0, r + 12, 0, r + 18, -5], '#E8503A', 3);
      this.line([r + 12, 0, r + 18, 5], '#E8503A', 3);
    }
    for (const d of [-1, 1]) {
      this.disc(r * 0.35, d * r * 0.52, r * 0.36, '#fff', INK, 2.5);
      this.disc(r * 0.48, d * r * 0.52 + s.spin * 0.3, r * 0.18, INK);
    }
    c.restore();
  }

  private food(f: Food): void {
    const c = this.c;
    if (f.ttl < 3 && Math.floor(this.time * 8) % 2) return;
    const k = Math.min(1, f.age * 5);
    const y = f.y + Math.sin(this.time * 3 + f.x) * 3;
    c.save();
    c.translate(f.x, y);
    c.scale(k, k);
    if (f.kind === 'den') {
      this.disc(0, 0, 22, 'rgba(255,235,150,.22)');
      this.box(-6, 7, 12, 11, 3, '#8C98A0', INK, 2.5);
      this.disc(0, -2, 12, '#FFF1A8', INK, 3);
    } else if (f.kind === 'dong') {
      this.poly([-19, 10, -12, -10, 12, -10, 19, 10], '#E08A3E');
      this.line([-19, 10, -12, -10, 12, -10, 19, 10], INK, 3.5, true);
      this.text('Cu', 0, 1, 16, INK, 'center', 800);
    } else if (f.kind === 'bac') {
      this.poly([-19, 10, -12, -10, 12, -10, 19, 10], '#E6EEF4');
      this.line([-19, 10, -12, -10, 12, -10, 19, 10], INK, 3.5, true);
      this.text('Ag', 0, 1, 16, INK, 'center', 800);
    } else if (f.kind === 'set') {
      this.disc(0, 0, 15, '#8A4B2C', INK, 3.5);
      this.disc(-5, -4, 4, '#6B361D');
      this.disc(5, 3, 5, '#6B361D');
      this.text('gỉ', 0, 27, 15, '#FFD9C2', 'center', 800, INK);
    } else {
      this.line([-10, 15, 6, -14], '#E8503A', 8);
      this.line([10, 15, -6, -14], '#E8503A', 8);
      this.line([2, -4, 7, -15], '#DDE6EE', 6);
      this.line([-2, -4, -7, -15], '#DDE6EE', 6);
      this.disc(0, -1, 4, INK);
    }
    c.restore();
  }

  private mouse(x: number, y: number, vx: number, bite: number): void {
    const c = this.c;
    c.save();
    c.translate(x, y);
    if (vx < 0) c.scale(-1, 1);
    const j = bite > 0 ? Math.sin(this.time * 40) * 2 : 0;
    this.line([-14, 2, -26, -3 + Math.sin(this.time * 8) * 4, -34, 2], '#E9A6A6', 3);
    c.beginPath();
    c.ellipse(0, j, 17, 11, 0, 0, TAU);
    c.fillStyle = '#A9A3B0';
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.stroke();
    this.disc(4, -11 + j, 6.5, '#E9B7B7', INK, 2.5);
    this.disc(12, -2 + j, 2.4, INK);
    this.disc(18, 2 + j, 3, '#E9828B');
    c.restore();
  }
}
