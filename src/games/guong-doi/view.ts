import { TAU, View } from '../../shell/view';
import { C, type Gem, type Ghost, type GuongDoiSim, RAD, type Spot } from './sim';

const INK = '#1A1330';

export class GuongDoiView extends View<GuongDoiSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const bg = c.createRadialGradient(480, 290, 60, 480, 290, 560);
    bg.addColorStop(0, '#5A3F86'); bg.addColorStop(1, '#1E1538');
    c.fillStyle = bg; c.fillRect(-20, -20, 1000, 600);
    for (let i = 0; i < 26; i++) this.disc((i * 173) % 960, (i * 97 + 40) % 540, 1.5 + (i % 3), `rgba(255,255,255,${0.12 + 0.1 * Math.sin(this.time * 2 + i)})`);
    this.disc(C.x, C.y, RAD + 12, '#C9A24B', INK, 5);
    // Nửa thật và nửa ảnh
    this.half(s.ang, '#F3E6CF'); this.half(s.ang + Math.PI, '#BFD9F2');
    this.tiles();
    const cx = Math.cos(s.ang); const sy = Math.sin(s.ang);
    this.line([C.x - sy * RAD, C.y + cx * RAD, C.x + sy * RAD, C.y - cx * RAD], '#fff', 12);
    this.line([C.x - sy * RAD, C.y + cx * RAD, C.x + sy * RAD, C.y - cx * RAD], '#7FB4E8', 6);
    const lab = (k: 1 | -1, t: string): void => { const x = C.x + cx * k * (RAD + 78); const y = C.y + sy * k * (RAD + 42); if (y > 60 && y < 530) this.text(t, x, y, 21, k > 0 ? '#FFE3A8' : '#BFE0FF', 'center', 800, INK); };
    lab(1, 'phía thật'); lab(-1, 'trong gương');
    for (const g of s.gems) { this.gem(g, true, 1); if (s.reveal > 0) this.gem(g, false, 0.75); }
    for (const g of s.ghosts) {
      this.ghost(g, true, 1);
      const d = Math.hypot(g.u - s.me.u, g.v - s.me.v);
      const a = s.reveal > 0 ? 0.8 : s.sense ? Math.max(0, 1 - d / (s.sense + 40)) * 0.6 : 0;
      if (a > 0.03) this.ghost(g, false, a);
    }
    this.guide();
    this.kid(s.me, true); this.kid(s.me, false);
    if (s.phase === 'playing' && s.got < 5) this.text(s.got < 2 ? 'Ngọc chỉ hiện trong gương. Hãy đi tới chỗ thật của nó ở phía bên kia' : 'Ma cũng vậy: nhìn gương mà né. Bấm để soi thấy hết trong chốc lát', 480, 527, 19, '#fff', 'center', 800, INK);
  }

  private half(a: number, fill: string): void {
    const c = this.c;
    c.beginPath(); c.arc(C.x, C.y, RAD, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); c.fillStyle = fill; c.fill();
  }

  /** Vân gạch đối xứng hai bên, để mắt dễ so khoảng cách. */
  private tiles(): void {
    const s = this.sim;
    const c = this.c;
    c.save(); c.beginPath(); c.arc(C.x, C.y, RAD, 0, TAU); c.clip();
    for (let k = 1; k < 5; k++) for (const im of [false, true]) {
      const a = s.world({ u: -RAD, v: k * 48 }, im); const b = s.world({ u: RAD, v: k * 48 }, im);
      this.line([a.x, a.y, b.x, b.y], 'rgba(60,40,90,.13)', 3);
    }
    for (let k = -4; k <= 4; k++) { const a = s.world({ u: k * 48, v: RAD }); const b = s.world({ u: k * 48, v: RAD }, true); this.line([a.x, a.y, b.x, b.y], 'rgba(60,40,90,.13)', 3); }
    c.restore();
  }

  private guide(): void {
    const s = this.sim;
    const a = s.world(s.me); const b = s.world(s.me, true);
    this.c.setLineDash([5, 7]); this.line([a.x, a.y, b.x, b.y], 'rgba(40,28,70,.42)', 3); this.c.setLineDash([]);
    const m = s.world({ u: s.me.u, v: 0 });
    this.disc(m.x, m.y, 5, '#fff', INK, 2);
  }

  private kid(p: Spot, image: boolean): void {
    const s = this.sim;
    const c = this.c;
    const q = s.world(p, image);
    if (!image && s.safe > 0 && Math.floor(this.time * 12) % 2) return;
    c.globalAlpha = image ? 0.75 : 1;
    this.disc(q.x, q.y + 3, 15, 'rgba(26,19,48,.25)');
    this.disc(q.x, q.y, 14, '#E8556D', INK, 4);
    // Tóc bím chỉ ở một bên: qua gương thì đổi bên
    const n = image ? -1 : 1;
    const ux = -Math.sin(s.ang); const uy = Math.cos(s.ang);
    this.disc(q.x + ux * 12, q.y + uy * 12, 5.5, '#4A2C24', INK, 2.5);
    this.disc(q.x, q.y, 9, '#FFD9B8');
    const ex = Math.cos(s.ang) * -4 * n; const ey = Math.sin(s.ang) * -4 * n;
    this.disc(q.x + ex + ux * 3.5, q.y + ey + uy * 3.5, 1.9, INK); this.disc(q.x + ex - ux * 3.5, q.y + ey - uy * 3.5, 1.9, INK);
    c.globalAlpha = 1;
  }

  private ghost(g: Ghost, image: boolean, alpha: number): void {
    const c = this.c;
    const q = this.sim.world(g, image);
    const shy = g.kind === 'vo' && g.wait > 0 && g.wait < 0.7 ? Math.sin(this.time * 60) * 3 : 0;
    const col = g.kind === 'duoi' ? '#D94A5C' : g.kind === 'vo' ? '#E08A2E' : '#6C63C9';
    c.globalAlpha = alpha * (g.show > 0 ? 0.45 : 1);
    const x = q.x + shy; const y = q.y;
    c.beginPath(); c.arc(x, y - 3, 14, Math.PI, 0); c.lineTo(x + 14, y + 12);
    for (let i = 0; i < 4; i++) c.lineTo(x + 14 - (i + 0.5) * 7, y + (i % 2 ? 12 : 6) + Math.sin(this.time * 8 + i) * 1.5);
    c.lineTo(x - 14, y + 12); c.closePath();
    c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    this.disc(x - 5, y - 4, 3.6, '#fff'); this.disc(x + 5, y - 4, 3.6, '#fff'); this.disc(x - 5, y - 3, 1.8, INK); this.disc(x + 5, y - 3, 1.8, INK);
    c.globalAlpha = 1;
  }

  private gem(g: Gem, image: boolean, alpha: number): void {
    const q = this.sim.world(g, image);
    const r = (g.big ? 16 : 11) + Math.sin(this.time * 5 + g.u) * 1.2;
    this.c.globalAlpha = alpha * (g.life < 2 && Math.floor(this.time * 8) % 2 ? 0.35 : 1);
    const p = [q.x, q.y - r, q.x + r * 0.85, q.y - r * 0.2, q.x, q.y + r, q.x - r * 0.85, q.y - r * 0.2];
    this.poly(p, g.big ? '#FFC42E' : '#25B7A8'); this.line(p, INK, 3, true);
    this.line([q.x - r * 0.4, q.y - r * 0.25, q.x, q.y - r * 0.7], '#fff', 2.5);
    this.c.globalAlpha = 1;
  }
}
