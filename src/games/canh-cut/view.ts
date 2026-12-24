import { clamp } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type CanhCutSim, G, PX } from './sim';

const INK = '#1D2B4F';

export class CanhCutView extends View<CanhCutSim> {
  private lift = 0;
  private rot = 0;

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    // Bay cao thì khung nhìn ngước theo
    const want = Math.min(0, s.y - 130);
    this.lift += (want - this.lift) * Math.min(1, dt * 6);
    this.camX = s.x - PX;
    this.camY = this.lift;
    const sky = c.createLinearGradient(0, 0, 0, 540);
    const hue = (s.x / 60) % 360;
    sky.addColorStop(0, `hsl(${215 + Math.sin(hue / 57) * 26},70%,48%)`);
    sky.addColorStop(1, `hsl(${28 + Math.sin(hue / 57) * 14},90%,80%)`);
    c.fillStyle = sky;
    c.fillRect(-20, -20, 1000, 580);
    this.disc(760, 128 - this.camY * 0.1, 46, '#FFF6D6');
    this.range(0.12, 250, 90, '#8FB4E8', 0.004);
    this.range(0.28, 330, 70, '#B7CFF2', 0.007);
    c.save();
    c.translate(-this.camX, -this.camY);
    this.land();
    for (const g of s.gems) if (!g.got) this.gem(g.x, g.y);
    for (const f of s.fish) if (!f.got) this.fish(f.x, f.y);
    this.avalanche();
    this.penguin(dt);
    c.restore();
    this.energy();
    if (s.t < 7 && s.tick > 0) this.text(s.slope(s.x) > 0.1 ? 'Xuống dốc: GIỮ' : 'Lên dốc: THẢ', 480, 96, 34, s.slope(s.x) > 0.1 ? '#FFE15A' : '#fff', 'center', 800, INK);
  }

  private range(k: number, base: number, amp: number, col: string, f: number): void {
    const c = this.c;
    c.beginPath();
    c.moveTo(-20, 580);
    for (let x = -20; x <= 980; x += 20) {
      const q = x + this.camX * k;
      c.lineTo(x, base - this.camY * k + Math.sin(q * f) * amp + Math.sin(q * f * 2.7) * amp * 0.35);
    }
    c.lineTo(980, 580);
    c.fillStyle = col;
    c.fill();
  }

  private land(): void {
    const c = this.c;
    const s = this.sim;
    const a = this.camX - 20;
    c.beginPath();
    c.moveTo(a, 1400);
    for (let x = a; x <= a + 1000; x += 8) c.lineTo(x, s.ground(x));
    c.lineTo(a + 1000, 1400);
    c.closePath();
    c.fillStyle = '#E8F2FF';
    c.fill();
    c.save();
    c.clip();
    // Vân tuyết chạy theo dáng đồi để thấy rõ dốc
    for (let q = 1; q < 7; q++) {
      c.beginPath();
      for (let x = a; x <= a + 1000; x += 12) {
        const y = s.ground(x) + q * 38 + 6;
        if (x === a) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.strokeStyle = ['#A9C4F5', '#C9A8EE', '#F3B0CF', '#FBD3A0', '#F4EBA2', '#A8E3C8'][q - 1];
      c.lineWidth = 17;
      c.stroke();
    }
    c.restore();
    c.beginPath();
    for (let x = a; x <= a + 1000; x += 8) {
      const y = s.ground(x);
      if (x === a) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.strokeStyle = '#fff';
    c.lineWidth = 9;
    c.stroke();
  }

  private gem(x: number, y: number): void {
    const p = 1 + Math.sin(this.time * 6 + x) * 0.1;
    const q = [x, y - 20 * p, x + 14 * p, y - 4, x, y + 14 * p, x - 14 * p, y - 4];
    this.disc(x, y - 3, 26 * p, 'rgba(150,90,240,.28)');
    this.poly(q, '#9A5BF0');
    this.line(q, INK, 3, true);
    this.line([x - 13, y - 4, x + 13, y - 4], '#D9BBFF', 3);
  }

  private fish(x: number, y: number): void {
    const c = this.c;
    c.save();
    c.translate(x, y + Math.sin(this.time * 4 + x) * 4);
    this.poly([-9, 0, -20, -8, -20, 8], '#FF9A3C');
    c.beginPath();
    c.ellipse(0, 0, 13, 8, 0, 0, TAU);
    c.fillStyle = '#FF9A3C';
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 2.5;
    c.stroke();
    this.disc(6, -2, 2.2, INK);
    c.restore();
  }

  private avalanche(): void {
    const s = this.sim;
    if (s.chase < this.camX - 160) {
      if (s.x - s.chase < 900) this.text('Tuyết lở phía sau!', this.camX + 24, this.camY + 500, 22, '#fff', 'left', 800, INK);
      return;
    }
    for (let i = 0; i < 26; i++) {
      const x = s.chase - 20 - ((i * 53) % 230);
      const y = s.ground(x) - ((i * 71) % 170) * (0.4 + ((s.chase - x) / 230) * 0.9);
      this.disc(x + Math.sin(this.time * 9 + i) * 7, y + Math.cos(this.time * 11 + i) * 7, 34 + (i % 4) * 11, i % 3 ? '#fff' : '#D5E4FB');
    }
  }

  private penguin(dt: number): void {
    const s = this.sim;
    const c = this.c;
    const target = s.air ? Math.atan2(s.vy, s.vx) * 0.8 : Math.atan(s.slope(s.x));
    this.rot += (target - this.rot) * Math.min(1, dt * 14);
    if (!s.air && s.speed > 250 && dt > 0) this.burst(s.x - 14, s.y, '#fff', 1, 90, 300);
    if (s.fever > 0 && dt > 0) this.burst(s.x - 20, s.y - 16, '#FFD84D', 1, 70, 0);
    c.save();
    c.translate(s.x, s.y - 15);
    c.rotate(this.rot);
    // Nằm sấp trượt bụng
    c.beginPath();
    c.ellipse(0, 0, 27, 17, 0, 0, TAU);
    c.fillStyle = INK;
    c.fill();
    c.beginPath();
    c.ellipse(5, 7, 20, 9, 0, 0, TAU);
    c.fillStyle = '#fff';
    c.fill();
    this.disc(20, -9, 13, INK);
    this.disc(24, -7, 8, '#fff');
    this.disc(26, -9, 2.8, INK);
    this.poly([32, -8, 43, -4, 31, -1], '#FFA62B');
    if (s.air && !s.held) this.poly([0, -8, -20, -30 + Math.sin(this.time * 30) * 7, -13, -2], '#2F447A');
    else this.poly([2, -6, -20, -13, -10, 2], '#2F447A');
    this.poly([-24, 2, -37, -3, -35, 8], '#FFA62B');
    c.beginPath();
    c.arc(18, -13, 13, Math.PI * 1.1, Math.PI * 1.9);
    c.strokeStyle = '#E8503A';
    c.lineWidth = 6;
    c.stroke();
    c.restore();
  }

  private energy(): void {
    const s = this.sim;
    const max = 330000 + G * 400;
    const k = clamp(s.kinetic / max, 0, 1);
    const p = clamp(s.potential / max, 0, 1);
    const x = 24;
    this.box(x, 490, 380, 34, 12, 'rgba(29,43,79,.82)');
    this.box(x + 8, 498, Math.max(1, 364 * Math.min(1, k)), 18, 6, '#FFD84D');
    this.box(x + 8 + 364 * Math.min(1, k), 498, Math.max(1, Math.min(364 * p, 364 - 364 * Math.min(1, k))), 18, 6, '#6FB7FF');
    this.text('Động năng', x + 16, 508, 15, INK, 'left', 800);
    this.text('Thế năng', x + 364, 508, 15, '#fff', 'right', 800);
  }
}
