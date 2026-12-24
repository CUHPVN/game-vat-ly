import { TAU, View } from '../../shell/view';
import { type Bug, type CaBanSim, DEEP, WY } from './sim';

const INK = '#1C2B3A';

export class CaBanView extends View<CaBanSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const sky = c.createLinearGradient(0, 0, 0, WY);
    sky.addColorStop(0, '#F7C98B'); sky.addColorStop(1, '#FBE9C0');
    c.fillStyle = sky; c.fillRect(-20, -20, 1000, 600);
    this.disc(770, 150, 44, '#FFF3C9');
    this.bank();
    const water = c.createLinearGradient(0, WY, 0, 540);
    water.addColorStop(0, '#3FA7A0'); water.addColorStop(1, '#17545F');
    c.fillStyle = water; c.fillRect(-20, WY, 1000, 220);
    for (let i = 0; i < 9; i++) { const x = ((i * 119 + this.time * 9) % 1040) - 40; this.poly([x, WY, x + 34, WY, x - 46, 560, x - 96, 560], 'rgba(255,255,255,.05)'); }
    this.weeds();
    const r = s.replay;
    if (r) {
      // Tia sáng thật gãy ở mặt nước, còn mắt cá cứ tưởng nó đi thẳng
      c.globalAlpha = Math.min(1, r.life * 2.5);
      this.line([r.bx, r.by, r.px, WY, r.ex, WY + DEEP], '#FFF6B0', 4);
      const k = (r.px - r.ex) / DEEP;
      c.setLineDash([7, 8]); this.line([r.px, WY, r.ex + k * (DEEP + WY - r.by), r.by], 'rgba(28,43,58,.6)', 3);
      c.setLineDash([4, 7]); this.line([r.px, WY - 50, r.px, WY + 50], 'rgba(255,255,255,.8)', 3); c.setLineDash([]);
      this.disc(r.bx, r.by, 26, 'rgba(255,255,255,0)', '#E5484D', 4);
      c.globalAlpha = 1;
    }
    for (const b of s.bugs) {
      const p = s.seen(b);
      if (s.goggles > 0) { c.globalAlpha = 0.45; this.disc(b.x, b.y, b.r + 4, 'rgba(255,255,255,.3)', '#E5484D', 3); this.line([p.x, p.y, b.x, b.y], '#E5484D', 2); c.globalAlpha = 1; }
      this.bug(b, p.x, p.y);
    }
    const wave: number[] = [];
    for (let x = -20; x <= 980; x += 20) wave.push(x, WY + Math.sin(x * 0.04 + this.time * 2) * 3);
    this.line(wave, '#E9FFFB', 5);
    for (const j of s.jets) { this.line([j.x - j.vx * 0.045, j.y - j.vy * 0.045, j.x, j.y], '#D9F6FF', 9); this.line([j.x - j.vx * 0.03, j.y - j.vy * 0.03, j.x, j.y], '#5BB9E8', 5); this.disc(j.x, j.y, 6, '#fff'); }
    this.heron();
    this.fish();
    if (s.phase === 'playing') this.sight();
    this.panel();
  }

  private bank(): void {
    for (let i = 0; i < 9; i++) { const x = i * 128 - 20; this.disc(x, WY + 12, 58 + (i % 3) * 14, i % 2 ? '#B7C77A' : '#A3BA70'); }
    for (const [x, h] of [[60, 210], [90, 160], [880, 190], [912, 230], [850, 140]]) { this.line([x, WY, x + Math.sin(this.time + x) * 4, WY - h], '#6B8A45', 6); this.box(x - 7 + Math.sin(this.time + x) * 4, WY - h - 24, 14, 46, 7, '#7A4A2A', INK, 3); }
  }

  private weeds(): void {
    for (let i = 0; i < 13; i++) { const x = 30 + i * 76; const p: number[] = []; for (let k = 0; k < 6; k++) p.push(x + Math.sin(this.time * 1.4 + k * 0.7 + i) * k * 2.6, 545 - k * (9 + (i % 3) * 4)); this.line(p, i % 2 ? '#1F7A6B' : '#2A8F73', 9); }
    this.box(-20, 530, 1000, 40, 0, '#C9A86A');
  }

  private bug(b: Bug, x: number, y: number): void {
    const f = Math.sin(this.time * 32 + b.ph) * 7;
    const d = Math.sign(b.vx) || 1;
    if (b.kind === 'buom') {
      for (const k of [-1, 1]) { this.c.beginPath(); this.c.ellipse(x + k * 11, y - 5, 12 - Math.abs(f) * 0.8, 15, k * 0.4, 0, TAU); this.c.fillStyle = '#F27CA5'; this.c.fill(); this.c.strokeStyle = INK; this.c.lineWidth = 3; this.c.stroke(); this.disc(x + k * 9, y + 9, 7, '#FFC24D', INK, 3); }
      this.line([x, y - 12, x, y + 13], INK, 6);
    } else if (b.kind === 'chuon') {
      for (const k of [-1, 1]) this.line([x, y - 2, x + k * 6 + 3 * d, y - 22 + f], 'rgba(255,255,255,.9)', 8);
      this.line([x + d * 9, y, x - d * 25, y + 3], INK, 9); this.line([x + d * 8, y, x - d * 24, y + 3], '#3E8FD8', 5);
      this.disc(x + d * 12, y - 1, 8, '#E5484D', INK, 3);
    } else if (b.kind === 'ong') {
      for (const k of [-1, 1]) this.disc(x + k * 6, y - 14 + f * 0.4, 8, 'rgba(255,255,255,.85)', INK, 2);
      this.box(x - 17, y - 10, 34, 21, 10, '#F9C52E', INK, 3.5);
      this.line([x - 5, y - 8, x - 5, y + 9], INK, 5); this.line([x + 5, y - 8, x + 5, y + 9], INK, 5);
      this.poly([x - d * 17, y - 3, x - d * 27, y, x - d * 17, y + 4], INK);
      this.line([x + d * 9, y - 8, x + d * 15, y - 4], INK, 3);
    } else {
      const gold = b.kind === 'vang';
      if (gold) this.disc(x, y, 27 + Math.sin(this.time * 6) * 2, 'rgba(255,240,150,.6)');
      for (const k of [-1, 1]) this.poly([x, y - 4, x + k * 17, y - 18 + f, x + k * 6, y - 2], 'rgba(255,255,255,.85)');
      this.disc(x, y, gold ? 13 : 10, gold ? '#F3B51F' : '#5A6472', INK, 3.5);
      this.disc(x + d * 7, y - 3, 4, '#E5484D');
    }
  }

  private fish(): void {
    const s = this.sim;
    const c = this.c;
    const e = s.eye;
    c.save();
    c.translate(e.x, e.y + 6 + Math.sin(this.time * 3) * 3);
    c.scale(s.face, 1);
    const w = Math.sin(this.time * 10) * 7;
    this.poly([-34, 0, -58, -18 + w, -52, 2, -58, 20 + w], '#F28C3B');
    this.poly([-12, -18, 6, -34, 14, -17], '#F28C3B');
    c.beginPath(); c.ellipse(0, 0, 38, 23, 0, 0, TAU); c.fillStyle = '#F6D36B'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    for (const x of [-20, -6, 8]) this.line([x, -15, x - 3, -2], INK, 7);
    this.disc(22, -7, 8, '#fff', INK, 3); this.disc(24, -9, 4, INK);
    this.poly([34, -6, 47, -12, 40, 4], '#F28C3B');
    c.restore();
  }

  /** Tia nước đi thẳng: vẽ đường ngắm ngắn từ miệng cá. */
  private sight(): void {
    const s = this.sim;
    const e = s.eye;
    const a = Math.atan2(Math.min(-20, s.aim.y - e.y), s.aim.x - e.x);
    this.c.setLineDash([5, 11]);
    this.line([e.x + Math.cos(a) * 50, e.y + Math.sin(a) * 50, s.aim.x, s.aim.y], 'rgba(255,255,255,.75)', 4);
    this.c.setLineDash([]);
    this.disc(s.aim.x, s.aim.y, 15, 'rgba(255,255,255,0)', '#fff', 4);
    this.disc(s.aim.x, s.aim.y, 3, '#fff');
  }

  private heron(): void {
    const b = this.sim.bird;
    if (!b) return;
    if (b.t > 0) {
      const k = 1 - b.t / 1.5;
      this.c.globalAlpha = 0.25 + k * 0.4;
      this.box(b.x - 52, WY, 104, 190, 0, '#E5484D');
      this.c.globalAlpha = 1;
      this.text('Cò! Bơi ra!', b.x, WY + 30, 23, '#fff', 'center', 800, INK);
    }
    const y = b.t > 0.18 ? -120 + (1.5 - b.t) * 60 : b.t > 0 ? -40 + (0.18 - b.t) * 1500 : WY + 100 + b.t * 900;
    this.line([b.x + 6, y - 260, b.x, y - 60], INK, 26); this.line([b.x + 6, y - 260, b.x, y - 60], '#fff', 18);
    this.disc(b.x, y - 52, 20, '#fff', INK, 4); this.disc(b.x + 8, y - 56, 4, INK);
    this.poly([b.x - 11, y - 40, b.x + 11, y - 40, b.x, y + 22], '#F2A53A'); this.line([b.x - 11, y - 40, b.x, y + 22, b.x + 11, y - 40], INK, 3);
  }

  private panel(): void {
    const s = this.sim;
    for (let i = 0; i < s.ammoMax; i++) { const x = 32 + i * 25; this.poly([x, 484, x - 8, 500, x + 8, 500], i < s.ammo ? '#8FDCFF' : 'rgba(255,255,255,.2)'); this.disc(x, 502, 9, i < s.ammo ? '#8FDCFF' : 'rgba(255,255,255,.2)'); }
    this.bar(330, 512, 300, 14, s.food / 100, s.food < 30 ? '#FF6A4D' : '#F9C52E', 'rgba(10,30,40,.55)');
    this.text('no bụng', 320, 519, 16, '#fff', 'right', 800, INK);
    if (s.goggles > 0) this.text(`Vòng đỏ là chỗ thật: ${Math.ceil(s.goggles)} giây`, 480, 84, 20, '#fff', 'center', 800, INK);
    else if (s.level === 1) this.text('Ngắm xa hơn hình một chút, hoặc bơi tới ngay bên dưới', 480, 488, 20, '#fff', 'center', 800, INK);
  }
}
