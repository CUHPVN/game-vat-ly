import { clamp, lerp } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type DuSim, PIVOT, PX_PER_M, type Thing } from './sim';

const INK = '#2B2A33';
const ZONES: [number, string, string, string, string][] = [
  [0, 'Sân đình', '#8FD3F0', '#E9F7E4', '#79B84F'],
  [150, 'Đồng lúa', '#86CFEF', '#F4F6D0', '#A6C14A'],
  [400, 'Triền đê', '#7CC0EA', '#FBE9C6', '#8DB554'],
  [800, 'Bờ biển', '#6FB6EC', '#FDE3C0', '#E6CC8C'],
  [1400, 'Đảo xa', '#6A9BE0', '#FCD0C0', '#D9B878'],
];

export class DuView extends View<DuSim> {
  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const p = s.p;
    const swinging = s.mode === 'swing';
    const tx = swinging ? -400 : p.x - 300;
    const ty = swinging ? -475 : Math.min(-475, p.y - 210);
    const k = dt === 0 ? 0 : Math.min(1, dt * (swinging ? 5 : 9));
    this.camX = lerp(this.camX, tx, k);
    this.camY = lerp(this.camY, ty, k);
    if (s.tick < 2) {
      this.camX = tx;
      this.camY = ty;
    }
    let zi = 0;
    ZONES.forEach((z, i) => { if ((this.camX + 300) / PX_PER_M >= z[0]) zi = i; });
    const z = ZONES[zi];
    const sky = c.createLinearGradient(0, 0, 0, 500);
    sky.addColorStop(0, z[2]);
    sky.addColorStop(1, z[3]);
    c.fillStyle = sky;
    c.fillRect(-20, -20, 1000, 580);
    this.disc(820, 90, 40, '#FFF6D0');
    this.hills(0.15, 400, 70, 'rgba(120,170,150,.45)');
    this.hills(0.32, 440, 46, 'rgba(100,155,110,.55)');
    for (let i = 0; i < 7; i++) {
      const x = ((((i * 233 - this.camX * 0.22) % 1300) + 1300) % 1300) - 150;
      const y = 70 + ((i * 67) % 150) - (this.camY + 475) * 0.2;
      this.c.globalAlpha = 0.85;
      this.disc(x, y, 22, '#fff');
      this.disc(x + 24, y - 8, 28, '#fff');
      this.disc(x + 52, y, 20, '#fff');
      this.c.globalAlpha = 1;
    }
    c.save();
    c.translate(-this.camX, -this.camY);
    c.fillStyle = z[4];
    c.fillRect(this.camX - 20, 0, 1000, 900);
    c.fillStyle = 'rgba(0,0,0,.12)';
    c.fillRect(this.camX - 20, 0, 1000, 7);
    const m0 = Math.max(0, Math.floor(this.camX / PX_PER_M / 25) * 25);
    for (let m = s.mode === 'swing' ? 50 : m0; m < m0 + 175; m += 25) {
      const x = m * PX_PER_M;
      this.line([x, 0, x, m % 100 ? 10 : 18], INK, 3);
      this.text(`${m} m`, x, 34, m % 100 ? 16 : 22, INK, 'center', 700);
    }
    ZONES.forEach((q) => { if (q[0]) this.sign(q[0] * PX_PER_M, q[1]); });
    if (s.bestJump > 0) this.flag(s.bestJump * PX_PER_M);
    for (const t of s.things) if (t.x > this.camX - 120 && t.x < this.camX + 1080) this.thing(t);
    this.frame();
    this.person();
    c.restore();
    this.gauges();
  }

  private hills(par: number, y: number, amp: number, color: string): void {
    const c = this.c;
    const yy = y - (this.camY + 475) * par * 0.6;
    c.beginPath();
    c.moveTo(-20, 560);
    for (let x = -20; x <= 980; x += 20) {
      const w = x + this.camX * par;
      c.lineTo(x, yy - Math.sin(w * 0.006) * amp * 0.6 - Math.sin(w * 0.013 + 2) * amp * 0.4);
    }
    c.lineTo(980, 560);
    c.fillStyle = color;
    c.fill();
  }

  private sign(x: number, name: string): void {
    this.line([x, 0, x, -70], '#7A5320', 7);
    this.box(x - 60, -108, 120, 42, 8, '#F7E3B5', '#7A5320', 4);
    this.text(name, x, -86, 21, INK, 'center', 800);
  }

  private flag(x: number): void {
    this.line([x, 0, x, -90], '#fff', 5);
    this.poly([x, -90, x + 44, -76, x, -60], '#E5484D');
  }

  private frame(): void {
    const { x, y } = PIVOT;
    for (const k of [-1, 1]) this.line([x + k * 150, 0, x + k * 10, y - 12], '#8F7A2E', 13);
    for (const k of [-1, 1]) this.line([x + k * 116, 0, x - k * 6, y - 4], '#B39A3C', 11);
    this.line([x - 40, y - 8, x + 40, y - 8], '#8F7A2E', 13);
    for (const k of [-1, 1]) this.poly([x + k * 16, y - 16, x + k * 44, y - 46, x + k * 40, y - 12], '#E5484D');
  }

  private person(): void {
    const s = this.sim;
    const c = this.c;
    const p = s.p;
    if (s.mode === 'swing') {
      const a = -s.th;
      this.line([PIVOT.x - 8, PIVOT.y, p.x - Math.cos(a) * 9, p.y - Math.sin(a) * 9 + 14], '#D8C27A', 4);
      this.line([PIVOT.x + 8, PIVOT.y, p.x + Math.cos(a) * 9, p.y + Math.sin(a) * 9 + 14], '#D8C27A', 4);
    }
    c.save();
    c.translate(p.x, p.y);
    c.rotate(s.mode === 'swing' ? -s.th : s.mode === 'fly' ? clamp(p.vy / 700, -0.7, 0.9) : 0);
    if (s.open) {
      c.beginPath();
      c.arc(0, -52, 50, Math.PI, 0);
      c.closePath();
      c.fillStyle = '#E5484D';
      c.fill();
      for (const k of [-1, 0, 1]) this.line([k * 46, -52, 0, -8], INK, 2);
      this.poly([-16, -52, 0, -102, 16, -52], '#F7C948');
    }
    const crouch = s.mode === 'swing' && s.pumped ? 6 : 0;
    this.line([-6, 6 + crouch, -8, 26], '#31456B', 8);
    this.line([6, 6 + crouch, 9, 26], '#31456B', 8);
    this.box(-12, -18 + crouch, 24, 28, 8, '#E8833A', INK, 2.5);
    this.line([-9, -10 + crouch, -16, -34], '#F2C39B', 6);
    this.line([9, -10 + crouch, 16, -34], '#F2C39B', 6);
    this.disc(0, -30 + crouch, 12, '#F2C39B', INK, 2.5);
    this.poly([-22, -36 + crouch, 0, -56 + crouch, 22, -36 + crouch], '#EAD08B');
    this.line([-22, -36 + crouch, 0, -56 + crouch, 22, -36 + crouch], INK, 2.5, true);
    if (s.mode === 'swing') this.box(-22, 26, 44, 7, 3, '#7A5320');
    c.restore();
  }

  private thing(t: Thing): void {
    const c = this.c;
    const { x } = t;
    const y = t.y + (t.y ? Math.sin(this.time * 2 + x) * 6 : 0);
    if (t.used && t.kind !== 'rom' && t.kind !== 'trau' && t.kind !== 'ao') return;
    if (t.kind === 'xu') {
      this.disc(x, y, 13, '#F7C948', '#B9851A', 3);
      c.fillStyle = '#B9851A';
      c.fillRect(x - 4, y - 4, 8, 8);
    } else if (t.kind === 'dieu') {
      this.poly([x, y - 42, x + 34, y, x, y + 34, x - 34, y], '#3FA796');
      this.poly([x, y - 42, x + 34, y, x, y], '#F7C948');
      this.line([x, y + 34, x - 12, y + 52, x + 8, y + 68, x - 6, y + 86], '#E5484D', 4);
    } else if (t.kind === 'chim') {
      const f = Math.sin(this.time * 14 + x) * 14;
      this.line([x - 24, y - f, x, y, x + 24, y - f], INK, 5);
      this.disc(x, y + 2, 9, '#fff', INK, 2.5);
    } else if (t.kind === 'bong') {
      this.line([x, y + 24, x + 4, y + 58], INK, 2);
      this.disc(x, y, 25, '#B06BD6', INK, 2.5);
      this.disc(x - 8, y - 9, 6, 'rgba(255,255,255,.6)');
    } else if (t.kind === 'rom') {
      this.poly([x - 56, 0, x - 34, -44, x, -66, x + 34, -44, x + 56, 0], '#E2B84C');
      for (let i = -2; i < 3; i++) this.line([x + i * 18, -8, x + i * 10, -44], '#C2952F', 3);
    } else if (t.kind === 'trau') {
      this.box(x - 44, -52, 78, 36, 14, '#5A5560', INK, 3);
      for (const k of [-34, -16, 10, 24]) this.line([x + k, -20, x + k, -2], '#5A5560', 9);
      this.box(x + 24, -62, 32, 26, 9, '#5A5560', INK, 3);
      this.line([x + 30, -60, x + 22, -80, x + 40, -84], '#E9DCC6', 6);
      this.disc(x + 44, -52, 3, '#fff');
    } else {
      c.beginPath();
      c.ellipse(x, 6, 66, 12, 0, 0, TAU);
      c.fillStyle = '#4C9AC9';
      c.fill();
    }
  }

  private gauges(): void {
    const s = this.sim;
    if (s.mode === 'swing') {
      // Thước nhịp: vạch vàng ở hai đầu là lúc đu đổi chiều
      const cx = 480;
      const y = 506;
      const half = 190;
      this.box(cx - half - 14, y - 15, half * 2 + 28, 30, 15, 'rgba(43,42,51,.75)');
      this.box(cx - half - 8, y - 9, 58, 18, 9, '#F7C948');
      this.box(cx + half - 50, y - 9, 58, 18, 9, '#F7C948');
      const f = s.amp > 0.02 ? clamp(s.th / s.amp, -1, 1) : 0;
      this.disc(cx + f * half, y, 12, s.pumped ? '#8A8792' : '#fff', INK, 3);
      this.box(cx - 158, y - 48, 316, 30, 10, '#FFF9E8');
      this.text('Nhún khi bi trắng vào ô vàng', cx, y - 32, 20, INK, 'center', 800);
      this.box(12, 462, 172, 64, 12, '#FFF9E8');
      this.text(`Còn ${s.pumps} lần nhún`, 24, 506, 22, s.pumps > 3 ? INK : '#C8372D', 'left', 800);
      this.text(`Biên độ ${Math.round((s.amp * 180) / Math.PI)}°`, 24, 480, 20, INK, 'left', 700);
    } else if (s.mode === 'fly') {
      this.box(12, 464, 224, 62, 12, '#FFF9E8');
      this.bar(24, 498, 200, 18, s.glide / s.glideMax, '#E5484D', 'rgba(43,42,51,.25)');
      this.text('Giữ để bung dù', 24, 480, 20, INK, 'left', 800);
      if (this.sim.p.y < this.camY - 10) this.text('▲', this.sim.p.x - this.camX, 70, 26, INK);
    }
  }
}
