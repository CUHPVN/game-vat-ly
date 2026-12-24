import { TAU, View } from '../../shell/view';
import { type VuonDuSim, WATER } from './sim';

const INK = '#23331F';

export class VuonDuView extends View<VuonDuSim> {
  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const want = s.x - 330 + (s.on ? 0 : 30);
    this.camX += (want - this.camX) * (dt ? Math.min(1, dt * 7) : 0);
    if (Math.abs(want - this.camX) > 700) this.camX = want;
    this.camY = 0;
    const g = c.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, '#FFE7A6');
    g.addColorStop(1, '#F7B98A');
    c.fillStyle = g;
    c.fillRect(-20, -20, 1000, 580);
    this.disc(760, 150, 56, '#FFF6D8');
    this.trees(0.25, '#E8A77C', 150, 240);
    this.trees(0.5, '#C98563', 210, 190);
    c.save();
    c.translate(-this.camX, 0);
    this.water();
    this.canopy();
    for (const f of s.fruits) { const b = Math.sin(this.time * 4 + f.x) * 3; c.beginPath(); c.arc(f.x, f.y - 12 + b, 15, 0.25, Math.PI - 0.25); c.strokeStyle = INK; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#FFD93A'; c.lineWidth = 7; c.stroke(); }
    for (const h of s.hives) this.hive(h.x, h.y, h.hit, h.ph);
    if (s.aim) { this.c.setLineDash([9, 9]); this.line([s.x, s.y, s.aim.x, s.aim.y], 'rgba(255,255,255,.75)', 4); this.c.setLineDash([]); this.disc(s.aim.x, s.aim.y, 21 + Math.sin(this.time * 9) * 3, 'rgba(0,0,0,0)', '#fff', 4); }
    if (s.dive <= 0) this.ape();
    c.restore();
    if (s.on && s.phase === 'playing') this.text(`dây ${(s.len / 100).toFixed(1).replace('.', ',')} m, T = ${s.T.toFixed(1).replace('.', ',')} s`, s.on.x - this.camX + 54, s.on.y + 26, 17, '#fff', 'left', 800, INK);
    if (s.dist < 900) this.text(s.swings === 0 ? 'Giữ để bám dây, nhả lúc đang vút lên để bay' : 'Thấy vòng trắng thì giữ để bám cành kế', 480, 520, 22, '#fff', 'center', 800, INK);
  }

  private trees(k: number, col: string, y: number, step: number): void {
    const off = (this.camX * k) % step;
    for (let i = -1; i < 960 / step + 2; i++) {
      const x = i * step - off;
      this.box(x - 9, y, 18, 400, 0, col);
      this.disc(x, y, 62, col);
      this.disc(x - 40, y + 24, 40, col);
      this.disc(x + 42, y + 20, 44, col);
    }
  }

  private water(): void {
    const x0 = this.camX - 30;
    const p: number[] = [];
    for (let i = 0; i <= 34; i++) { const x = x0 + i * 30; p.push(x, WATER + 14 + Math.sin(x * 0.02 + this.time * 2) * 5); }
    this.poly([...p, x0 + 1020, 570, x0, 570], '#3FA6A0');
    this.line(p, '#C8F2E4', 4);
    for (let i = Math.floor(x0 / 420); i < x0 / 420 + 4; i++) { const x = i * 420 + 210; this.box(x - 36, WATER + 12 + Math.sin(this.time * 2 + i) * 3, 72, 13, 6, '#5C8A3C', INK, 3); this.disc(x + 18, WATER + 9 + Math.sin(this.time * 2 + i) * 3, 7, '#5C8A3C', INK, 3); this.disc(x + 19, WATER + 8 + Math.sin(this.time * 2 + i) * 3, 2.5, '#fff'); }
  }

  private canopy(): void {
    const x0 = this.camX - 60;
    for (let i = Math.floor(x0 / 84); i < x0 / 84 + 14; i++) this.disc(i * 84, 18 + ((i * 37) % 17), 56, i % 2 ? '#4E8F45' : '#5DA34F', INK, 4);
    for (const h of this.sim.hooks) {
      const s = this.sim;
      this.line([h.x, 30, h.x, h.y], INK, 13);
      this.line([h.x, 30, h.x, h.y], h.rot ? '#B8A07A' : '#8A5A34', 7);
      this.box(h.x - 40, h.y - 9, 80, 18, 9, h.rot ? '#B8A07A' : '#8A5A34', INK, 4);
      if (h.rot) for (const q of [-20, 2, 22]) this.line([h.x + q, h.y - 6, h.x + q + 7, h.y + 6], INK, 3);
      this.disc(h.x, h.y, 11, h === s.on ? '#FFD93A' : h.used ? '#A9A08C' : '#F2F2E2', INK, 4);
    }
  }

  private hive(x: number, y: number, hit: number, ph: number): void {
    this.line([x, y > 250 ? y - 30 : 20, x, y], INK, 4);
    for (const [q, w] of [[-14, 30], [0, 42], [14, 32]]) this.box(x - w / 2, y + q - 8, w, 17, 8, '#E9A93A', INK, 3);
    this.disc(x, y + 4, 6, INK);
    for (let i = 0; i < 4; i++) { const a = this.time * (hit ? 9 : 4) + ph + (i * TAU) / 4; this.disc(x + Math.cos(a) * 34, y + Math.sin(a * 1.3) * 22, 4, '#FFD93A', INK, 2); }
  }

  private ape(): void {
    const s = this.sim;
    const c = this.c;
    if (s.on) { this.line([s.on.x, s.on.y, s.x, s.y], INK, 9); this.line([s.on.x, s.on.y, s.x, s.y], '#6FBF5A', 4.5); }
    if (s.safe > 0 && Math.floor(this.time * 16) % 2) return;
    c.save();
    c.translate(s.x, s.y);
    c.rotate(s.on ? Math.atan2(s.x - s.on.x, s.y - s.on.y) * -1 : s.spin);
    const limb = (p: number[]): void => { this.line(p, INK, 13); this.line(p, '#B5683C', 7); };
    if (s.on) { limb([0, 0, 2, 22]); limb([-10, 34, -26, 24]); } else { limb([-10, 28, -28, 14]); limb([10, 28, 28, 14]); }
    limb([-6, 50, -14, 68, -4, 74]);
    limb([8, 50, 16, 66, 28, 66]);
    this.disc(0, 42, 19, '#B5683C', INK, 4);
    this.disc(0, 46, 11, '#F0C79A');
    this.disc(4, 20, 17, '#B5683C', INK, 4);
    this.disc(-11, 20, 6, '#F0C79A', INK, 3);
    this.disc(8, 21, 11, '#F0C79A');
    this.disc(6, 18, 2.6, INK);
    this.disc(13, 18, 2.6, INK);
    this.line([6, 26, 12, 26], INK, 2.5);
    c.restore();
  }
}
