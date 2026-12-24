import { TAU, View } from '../../shell/view';
import type { DongCoSim } from './sim';

const INK = '#1E2B45';
const N = '#E8503A';
const S = '#3673D6';

export class DongCoView extends View<DongCoSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const g = c.createLinearGradient(0, 0, 0, 240);
    g.addColorStop(0, '#FFB88A');
    g.addColorStop(1, '#FFE3B8');
    c.fillStyle = g;
    c.fillRect(-20, -20, 1000, 580);
    const cam = s.x * 26;
    for (let i = 0; i < 9; i++) {
      const x = ((((i * 160 - cam * 0.25) % 1440) + 1440) % 1440) - 200;
      this.poly([x, 150, x + 100, 66 + (i % 3) * 18, x + 210, 150], i % 2 ? '#8AA886' : '#9DB996');
    }
    c.fillStyle = '#59B5CF';
    c.fillRect(-20, 142, 1000, 130);
    for (let i = 0; i < 22; i++) {
      const x = ((((i * 97 - cam) % 1100) + 1100) % 1100) - 70;
      this.line([x, 156 + (i % 6) * 19, x + 34, 156 + (i % 6) * 19], '#8FD3E4', 4);
    }
    // Vạch đích
    const fx = 300 + (s.goal - s.x) * 26;
    if (fx < 1000) for (let i = 0; i < 8; i++) this.box(fx + (i % 2) * 12, 142 + i * 16, 12, 16, 0, '#fff');
    this.boat(300 + Math.max(-14, Math.min(26, s.rx - s.x)) * 26, 186, '#7A5BC7', s.rival, s.rv);
    this.boat(300, 240, '#E8503A', 'Bạn', s.v);
    this.progress();
    c.fillStyle = '#F4E6CF';
    c.fillRect(-20, 272, 1000, 300);
    c.fillStyle = INK;
    c.fillRect(-20, 270, 1000, 5);
    this.motor();
    this.graph();
    if (s.count > 0) this.text(String(Math.ceil(s.count)), 480, 200, 100, '#fff', 'center', 800, INK);
    else if (s.duel === 1 && s.t < 10) this.text('Bấm đúng lúc khung dây dựng đứng!', 480, 100, 28, '#fff', 'center', 800, INK);
  }

  private boat(x: number, y: number, col: string, name: string, v: number): void {
    const b = Math.sin(this.time * 5 + y) * 3;
    y += b;
    for (let i = 0; i < 5; i++) this.disc(x - 64 - i * 15 - ((this.time * 60) % 15), y + 6 + (i % 2) * 5, Math.max(1, v * 0.9 - i * 1.2), 'rgba(255,255,255,.75)');
    this.poly([x - 56, y - 12, x + 62, y - 12, x + 38, y + 14, x - 42, y + 14], col);
    this.line([x - 56, y - 12, x + 62, y - 12, x + 38, y + 14, x - 42, y + 14], INK, 4, true);
    this.disc(x + 6, y - 24, 11, '#F6CFA3', INK, 3.5);
    this.poly([x - 8, y - 28, x + 6, y - 46, x + 20, y - 28], '#E8C25C');
    this.line([x - 8, y - 28, x + 6, y - 46, x + 20, y - 28], INK, 3, true);
    this.text(name, x - 24, y - 24, 14, INK, 'right', 800, '#fff');
  }

  private progress(): void {
    const s = this.sim;
    this.box(240, 62, 480, 10, 5, 'rgba(30,43,69,.35)');
    this.disc(240 + 480 * Math.min(1, s.rx / s.goal), 67, 9, '#7A5BC7', INK, 3);
    this.disc(240 + 480 * Math.min(1, s.x / s.goal), 67, 11, '#E8503A', INK, 3);
  }

  private motor(): void {
    const s = this.sim;
    const c = this.c;
    const x = 300;
    const y = 398;
    this.box(x - 210, y - 74, 92, 148, 16, N, INK, 5);
    this.box(x + 118, y - 74, 92, 148, 16, S, INK, 5);
    this.text('N', x - 164, y, 48, '#fff', 'center', 800);
    this.text('S', x + 164, y, 48, '#fff', 'center', 800);
    for (let i = 0; i < 5; i++) {
      const q = ((this.time * 40 + i * 45) % 210) - 105;
      this.line([x - 112, y - 56 + i * 28, x + 112, y - 56 + i * 28], 'rgba(30,43,69,.13)', 3);
      this.poly([x + q, y - 62 + i * 28, x + q + 10, y - 56 + i * 28, x + q, y - 50 + i * 28], 'rgba(30,43,69,.25)');
    }
    // Vùng bấm: khung gần thẳng đứng
    const z = (16 * s.steady * Math.PI) / 180;
    for (const d of [-Math.PI / 2, Math.PI / 2]) {
      c.beginPath();
      c.moveTo(x, y);
      c.arc(x, y, 104, d - z, d + z);
      c.closePath();
      c.fillStyle = Math.abs(s.err) < 16 * s.steady ? 'rgba(255,206,64,.75)' : 'rgba(255,206,64,.32)';
      c.fill();
    }
    // θ = 0: khung đứng. Hai cạnh khung nhìn từ đầu trục
    const a = s.th - Math.PI / 2;
    const ax = Math.cos(a) * 82;
    const ay = Math.sin(a) * 82;
    this.line([x - ax, y - ay, x + ax, y + ay], INK, 19);
    this.line([x - ax, y - ay, x + ax, y + ay], '#D98A4B', 11);
    for (const [k, cur] of [[1, s.dir], [-1, -s.dir]]) {
      this.disc(x + ax * k, y + ay * k, 19, cur > 0 ? '#FFD23F' : '#6FE0C2', INK, 4);
      if (cur > 0) this.disc(x + ax * k, y + ay * k, 5, INK);
      else for (const w of [0.785, 2.356]) this.line([x + ax * k - Math.cos(w) * 8, y + ay * k - Math.sin(w) * 8, x + ax * k + Math.cos(w) * 8, y + ay * k + Math.sin(w) * 8], INK, 4);
      // Lực từ lên từng cạnh, luôn dọc theo phương đứng
      const f = cur * 40;
      this.line([x + ax * k, y + ay * k, x + ax * k, y + ay * k + f], s.torque >= 0 ? '#2FA866' : N, 6);
      this.poly([x + ax * k - 8, y + ay * k + f, x + ax * k + 8, y + ay * k + f, x + ax * k, y + ay * k + f * 1.35], s.torque >= 0 ? '#2FA866' : N);
    }
    this.disc(x, y, 17, s.torque >= 0 ? '#2FA866' : N, INK, 4);
    this.text(s.torque >= 0 ? 'Đẩy' : 'Hãm!', x, y + 118, 22, s.torque >= 0 ? '#23814E' : '#C93A27', 'center', 800);
  }

  private graph(): void {
    const s = this.sim;
    // Vạch nhịp: các mốc cần bấm trôi về ô nhận
    const x = 575;
    const y = 372;
    this.box(x - 30, y - 62, 400, 124, 16, '#fff', INK, 4);
    this.text('Nhịp đảo dòng kế tiếp', x + 170, y - 44, 16, INK, 'center', 700);
    this.line([x - 10, y + 6, x + 350, y + 6], '#D9CDB6', 6);
    const z = (16 * s.steady) / 180;
    const k = s.th / Math.PI;
    this.box(x + 20 - z * 120, y - 22, z * 240, 56, 6, 'rgba(255,206,64,.65)');
    this.line([x + 20, y - 26, x + 20, y + 38], INK, 4);
    for (let i = 0; i < 4; i++) {
      const d = Math.ceil(k - 0.25) + i - k;
      const px = x + 20 + d * 120;
      if (px > x + 356 || px < x - 24) continue;
      this.disc(px, y + 6, 15, (Math.ceil(k - 0.25) + i) % 2 ? '#6FE0C2' : '#FFD23F', INK, 4);
    }
    this.text('Đảo chiều dòng điện thì lực từ cũng đảo chiều', x + 170, y + 94, 17, INK, 'center', 600);
    const w = Math.max(0, s.om) / TAU;
    this.bar(x + 20, y + 112, 300, 16, Math.min(1, w / 2.45), '#2FA866', '#DCCFB6');
    this.text('tốc độ quay', x + 170, y + 120, 12, INK, 'center', 800);
    if (s.lastT < 0.5) {
      const q = x + 20 + (s.lastErr / 180) * 120;
      this.line([q, y - 18, q, y + 30], Math.abs(s.lastErr) < 16 ? '#2FA866' : N, 5);
    }
  }
}
