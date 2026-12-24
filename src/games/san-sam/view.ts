import { TAU, View } from '../../shell/view';
import { HX, HY, RING, type SanSamSim, type Storm, V } from './sim';

const INK = '#111633';

export class SanSamView extends View<SanSamSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#1C2454';
    c.fillRect(-20, -20, 1000, 580);
    // Ruộng nhìn từ trên xuống, mỗi vòng là một giây âm truyền
    for (let k = 7; k >= 1; k--) {
      this.disc(HX, HY, k * RING, k % 2 ? '#26326B' : '#2C3A78');
      c.beginPath();
      c.arc(HX, HY, k * RING, Math.PI, TAU);
      c.strokeStyle = '#5B6DB8';
      c.lineWidth = 2;
      c.stroke();
    }
    for (let i = 0; i < 26; i++) {
      const a = Math.PI + ((i * 0.618) % 1) * Math.PI;
      const r = RING * (1.4 + ((i * 0.37) % 1) * 5);
      const x = HX + Math.cos(a) * r;
      const y = HY + Math.sin(a) * r;
      if (i % 3) { this.poly([x - 9, y + 8, x, y - 12, x + 9, y + 8], '#1F4B4A'); this.poly([x - 7, y, x, y - 17, x + 7, y], '#286058'); } else this.box(x - 14, y - 8, 28, 16, 4, '#37477F');
    }
    for (const q of s.storms) this.storm(q);
    for (let k = 1; k <= 6; k++) this.text(`${k} s`, HX + k * RING - 2, HY + 20, 17, '#B9C6F5', 'center', 700);
    c.fillStyle = 'rgba(12,16,40,.75)';
    c.fillRect(-20, HY + 34, 1000, 40);
    this.hut();
    if (s.flash > 0) {
      c.fillStyle = `rgba(235,240,255,${s.flash * 1.7})`;
      c.fillRect(-20, -20, 1000, 580);
    }
    this.guide();
  }

  private guide(): void {
    const s = this.sim;
    const im = s.storms.find((q) => q.state === 'im');
    const ng = s.storms.find((q) => q.state === 'ngam');
    if (s.helper && im) {
      // Bộ đếm hiện số giây trong vài lượt đầu
      this.text(`${Math.floor(im.t)}`, 118, 122, 66, '#fff', 'center', 800, INK);
      this.text('Đang đếm giây,', 118, 172, 20, '#fff', 'center', 700, INK);
      this.text('chờ tiếng sấm...', 118, 198, 20, '#fff', 'center', 700, INK);
    } else if (s.helper && ng) {
      this.text('Sấm tới!', 118, 110, 30, '#FFE27A', 'center', 800, INK);
      this.text('Bấm vào dải sáng,', 118, 146, 20, '#fff', 'center', 700, INK);
      this.text('đúng vòng vừa đếm', 118, 172, 20, '#fff', 'center', 700, INK);
    }
    else if (im && s.caught < 7) this.text('Tự đếm nhé!', 118, 110, 26, '#fff', 'center', 800, INK);
  }

  private storm(q: Storm): void {
    const s = this.sim;
    const c = this.c;
    if (q.state === 'im' || q.state === 'ngam') {
      // Chỉ biết hướng: cả một dải trời sáng lên
      const g = c.createRadialGradient(HX, HY, 30, HX, HY, RING * 7);
      const k = q.state === 'ngam' ? 0.34 + Math.sin(this.time * 8) * 0.08 : 0.24;
      g.addColorStop(0, `rgba(255,236,140,${k * 0.6})`);
      g.addColorStop(1, `rgba(255,236,140,${k})`);
      c.beginPath();
      c.moveTo(HX, HY);
      c.arc(HX, HY, RING * 7, q.a - 0.13, q.a + 0.13);
      c.closePath();
      c.fillStyle = g;
      c.fill();
      const px = HX + Math.cos(q.a) * RING * 6.6;
      const py = Math.max(76, HY + Math.sin(q.a) * RING * 6.6);
      this.cloud(HX + (px - HX) * ((HY - py) / Math.max(1, HY - (HY + Math.sin(q.a) * RING * 6.6))), py, 0.8, q);
      return;
    }
    if (q.state !== 'xong') return;
    const p = s.pos(q);
    // Hé lộ chỗ sét thật và vòng âm đã lan
    const k = Math.min(1, q.shown * 1.6);
    c.beginPath();
    c.arc(p.x, p.y, k * q.r * RING, 0, TAU);
    c.strokeStyle = `rgba(160,190,255,${0.7 * (1 - k * 0.6)})`;
    c.lineWidth = 4;
    c.stroke();
    this.cloud(p.x, p.y - 44, 1, q);
    this.poly([p.x + 5, p.y - 30, p.x - 12, p.y - 4, p.x - 1, p.y - 4, p.x - 8, p.y + 20, p.x + 14, p.y - 12, p.x + 3, p.y - 12], '#FFE14D');
    this.text(`${Math.round(q.r * V)} m`, p.x, p.y + 32, 19, '#FFE14D', 'center', 800, INK);
    if (q.guess) {
      this.line([q.guess.x, q.guess.y + 12, q.guess.x, q.guess.y - 26], INK, 8);
      this.line([q.guess.x, q.guess.y + 12, q.guess.x, q.guess.y - 26], '#E8EDFF', 4);
      this.disc(q.guess.x, q.guess.y - 28, 6, '#F2A53A', INK, 3);
    }
  }

  private cloud(x: number, y: number, k: number, q: Storm): void {
    const col = q.hp > 1 ? '#6A5CA8' : '#8A94C4';
    for (const [dx, dy, r] of [[-24, 4, 17], [22, 5, 18], [0, -7, 24]]) this.disc(x + dx * k, y + dy * k, r * k + 3, INK);
    for (const [dx, dy, r] of [[-24, 4, 17], [22, 5, 18], [0, -7, 24], [0, 8, 14]]) this.disc(x + dx * k, y + dy * k, r * k, col);
    for (const d of [-9, 9]) this.disc(x + d * k, y - 2 * k, 3.4 * k, INK);
    this.line([x - 14 * k, y - 11 * k, x - 5 * k, y - 7 * k], INK, 3 * k);
    this.line([x + 14 * k, y - 11 * k, x + 5 * k, y - 7 * k], INK, 3 * k);
  }

  private hut(): void {
    const s = this.sim;
    const y = HY;
    this.box(HX - 30, y - 22, 60, 40, 5, '#C98A4B', INK, 4);
    this.poly([HX - 44, y - 20, HX, y - 56, HX + 44, y - 20], '#E8C25C');
    this.line([HX - 44, y - 20, HX, y - 56, HX + 44, y - 20], INK, 4, true);
    this.box(HX - 11, y - 8, 22, 26, 3, '#FFE27A', INK, 3);
    // Người ngồi nghe, tay khum bên tai
    this.disc(HX, y + 2, 8, '#F6CFA3', INK, 2.5);
    const hear = s.storms.some((q) => q.state === 'im');
    if (hear) for (let i = 0; i < 2; i++) {
      this.c.beginPath();
      this.c.arc(HX, y - 20, 48 + i * 11, -Math.PI * 0.7, -Math.PI * 0.3);
      this.c.strokeStyle = `rgba(255,255,255,${0.35 + 0.35 * Math.sin(this.time * 6 - i)})`;
      this.c.lineWidth = 3;
      this.c.stroke();
    }
  }
}
