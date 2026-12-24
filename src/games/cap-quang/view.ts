import { TAU, View } from '../../shell/view';
import { BASE, type Cable, type CapQuangSim, type House, NEED } from './sim';

const INK = '#12263A';

export class CapQuangView extends View<CapQuangSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#1F6E63'; c.fillRect(-20, -20, 1000, 600);
    for (let i = 0; i < 60; i++) { const x = (i * 191) % 980; const y = 60 + ((i * 83) % 480); this.line([x, y, x + 5, y - 8], '#2A8375', 3); this.line([x + 6, y, x + 9, y - 6], '#2A8375', 3); }
    for (const q of s.rocks) {
      this.disc(q.x, q.y + 3, q.r + 4, '#16564E'); this.disc(q.x, q.y, q.r, '#3BA7D6', '#CBEFFF', 4);
      const w = Math.sin(this.time * 1.5 + q.x) * 4;
      this.line([q.x - q.r * 0.45 + w, q.y - 6, q.x + w, q.y - 6], 'rgba(255,255,255,.55)', 3); this.line([q.x + w, q.y + 9, q.x + q.r * 0.5 + w, q.y + 9], 'rgba(255,255,255,.55)', 3);
    }
    for (const k of s.cables) this.fibre(k, Math.min(1, k.life / 1.2));
    if (s.drawing) this.fibre({ pts: s.pts, leak: s.leak, sig: s.sig, life: 9, to: s.houses[0] }, 1);
    this.station();
    for (const h of s.houses) this.house(h);
    for (const d of s.diggers) this.digger(d.x, d.y, d.v);
    this.panel();
    if (s.phase === 'playing' && s.linked < 2) this.text(s.drawing ? (s.sig < 0.9 ? 'Bẻ gắt quá, ánh sáng lọt ra ngoài mất rồi' : 'Lượn thật êm tới căn nhà đang chờ') : 'Giữ chuột ở trạm phát rồi kéo sợi cáp tới nhà khách', 480, 522, 20, '#fff', 'center', 800, INK);
  }

  private fibre(k: Cable, a: number): void {
    const c = this.c;
    const p = k.pts;
    if (p.length < 4) return;
    c.globalAlpha = a;
    this.line(p, INK, 15); this.line(p, '#DDF3FF', 11); this.line(p, '#9FD8F2', 7);
    for (let i = 1; i < k.leak.length; i++) if (k.leak[i] > 0) {
      const x = p[i * 2]; const y = p[i * 2 + 1];
      this.line([p[i * 2 - 2], p[i * 2 - 1], x, y], '#FF5B52', 10);
      const dx = x - p[i * 2 - 2]; const dy = y - p[i * 2 - 1]; const L = Math.hypot(dx, dy) || 1;
      const r = 14 + k.leak[i] * 26 + Math.sin(this.time * 20 + i) * 4;
      this.line([x, y, x + (dx / L) * r, y + (dy / L) * r], 'rgba(255,214,110,.85)', 3);
    }
    // Tia sáng nảy qua nảy lại bên trong lõi
    const z: number[] = [];
    for (let i = 0; i * 2 + 3 < p.length; i += 2) {
      const dx = p[i * 2 + 2] - p[i * 2]; const dy = p[i * 2 + 3] - p[i * 2 + 1]; const L = Math.hypot(dx, dy) || 1;
      const o = (i / 2) % 2 ? 3 : -3;
      z.push(p[i * 2] - (dy / L) * o, p[i * 2 + 1] + (dx / L) * o);
    }
    this.line(z, '#F6B21B', 2.2);
    const n = p.length / 2;
    for (let j = 0; j < 3; j++) { const i = Math.floor((this.time * 46 + (j * n) / 3) % n); c.globalAlpha = a * (0.3 + k.sig * 0.7); this.disc(p[i * 2], p[i * 2 + 1], 7, '#FFF3B0'); }
    c.globalAlpha = 1;
  }

  private station(): void {
    const { x, y } = BASE;
    const on = !this.sim.drawing;
    if (on) { this.c.globalAlpha = 0.5 + Math.sin(this.time * 5) * 0.3; this.disc(x, y, 50, 'rgba(255,255,255,.1)', '#FFD25A', 4); this.c.globalAlpha = 1; }
    this.box(x - 30, y - 22, 60, 50, 9, '#F4F7FB', INK, 4); this.box(x - 30, y - 34, 60, 17, 6, '#E5593B', INK, 4);
    this.line([x, y - 34, x, y - 66], INK, 5); this.disc(x, y - 70, 7, '#FFD25A', INK, 3);
    for (let i = 0; i < 3; i++) this.disc(x - 15 + i * 15, y + 2, 4, Math.floor(this.time * 4 + i) % 3 ? '#5EE3A1' : '#1F6E63');
  }

  private house(h: House): void {
    const { x, y } = h;
    const c = this.c;
    const on = h.state === 'noi';
    if (on) this.disc(x, y, 46, 'rgba(255,214,110,.28)');
    const wall = h.kind === 'vien' ? '#FDFDFD' : '#F7DDB0';
    this.box(x - 22, y - 12, 44, 34, 5, wall, INK, 4);
    this.poly([x - 30, y - 10, x, y - 34, x + 30, y - 10], h.kind === 'vien' ? '#D94A5C' : '#B4623B'); this.line([x - 30, y - 10, x, y - 34, x + 30, y - 10], INK, 4, true);
    if (h.kind === 'vien') { this.box(x - 3, y - 4, 7, 20, 1, '#D94A5C'); this.box(x - 9, y + 2, 19, 7, 1, '#D94A5C'); } else { this.box(x - 14, y - 2, 11, 11, 2, on ? '#FFE27A' : '#5D7C8C', INK, 2); this.box(x + 3, y - 2, 11, 11, 2, on ? '#FFE27A' : '#5D7C8C', INK, 2); }
    if (on) return;
    const k = h.left / h.max;
    c.beginPath(); c.arc(x, y - 2, 40, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.strokeStyle = k < 0.3 ? '#FF5B52' : k < 0.6 ? '#FFC24A' : '#8CF0C1'; c.lineWidth = 6; c.stroke();
    if (h.kind === 'vien') this.text(`cần ${Math.round(NEED.vien * 100)}%`, x, y + 38, 16, '#fff', 'center', 800, INK);
  }

  private digger(x: number, y: number, v: number): void {
    const c = this.c;
    c.save(); c.translate(x, y); c.scale(v < 0 ? -1 : 1, 1);
    this.box(-22, 6, 40, 13, 6, '#3A3F4B', INK, 3); this.box(-18, -10, 26, 18, 4, '#FFB52E', INK, 4); this.box(-4, -20, 14, 13, 3, '#CFF2FF', INK, 3);
    const b = Math.sin(this.time * 5) * 5; this.line([8, -4, 22, -16 + b, 30, 2 + b], INK, 7); this.line([8, -4, 22, -16 + b, 30, 2 + b], '#FFB52E', 4); this.poly([24, 2 + b, 38, 2 + b, 33, 13 + b], '#3A3F4B');
    c.restore();
  }

  /** Góc phải: hình cắt sợi quang với góc tới hạn hiện tại. */
  private panel(): void {
    const s = this.sim;
    const c = this.c;
    this.box(20, 62, 178, 74, 12, 'rgba(18,38,58,.78)');
    this.text('Góc cong nhỏ nhất', 109, 77, 14, '#CFEAFF', 'center', 700);
    c.beginPath(); c.arc(62, 132, s.minR * 0.62, Math.PI, Math.PI * 1.5); c.strokeStyle = '#9FD8F2'; c.lineWidth = 7; c.stroke();
    this.text(`i ≥ ${Math.round((s.critical * 180) / Math.PI)}°`, 136, 101, 21, '#FFE27A', 'center', 800);
    this.text(`vỏ n = ${s.n2.toFixed(2).replace('.', ',')}`, 136, 121, 14, '#CFEAFF', 'center', 700);
    if (!s.drawing) return;
    this.bar(330, 70, 300, 15, s.sig, s.sig < NEED.nha ? '#FF5B52' : s.sig < 0.97 ? '#FFC24A' : '#8CF0C1', 'rgba(18,38,58,.7)');
    this.text('ánh sáng còn lại', 480, 97, 15, '#fff', 'center', 800, INK);
    this.bar(330, 110, 300, 7, 1 - s.used / s.reel, '#CFEAFF', 'rgba(18,38,58,.5)');
  }
}
