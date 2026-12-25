import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { BOX, type Core, type DayChuyenSim } from './sim';

const INK = '#0B1A1F';

export class DayChuyenView extends View<DayChuyenSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim; const f = s.plant ? Math.min(1, s.heat) : Math.min(1, s.split / s.need);
    c.fillStyle = '#0F2A30'; c.fillRect(-20, -20, 1000, 580);
    this.city(f);
    const g = c.createRadialGradient(480, 265, 40, 480, 265, 520); g.addColorStop(0, '#1E5F66'); g.addColorStop(1, '#143E46');
    c.beginPath(); c.roundRect(BOX.l - 14, BOX.t - 10, BOX.r - BOX.l + 28, BOX.b - BOX.t + 20, 26); c.fillStyle = g; c.fill(); c.strokeStyle = '#7FD6C9'; c.lineWidth = 5; c.stroke();
    if (s.scram > 0) { c.fillStyle = 'rgba(40,120,220,.22)'; c.beginPath(); c.roundRect(BOX.l - 14, BOX.t - 10, BOX.r - BOX.l + 28, BOX.b - BOX.t + 20, 26); c.fill(); }
    if (s.slow > 1) for (let i = 0; i < 24; i++) this.disc(60 + ((i * 131) % 840), BOX.b - 10 - ((i * 47 + this.time * 26) % 370), 3 + (i % 3), 'rgba(160,230,255,.22)');
    if (s.mode === 'gom') {
      c.beginPath(); c.arc(s.x, s.y, s.reach, 0, TAU); c.fillStyle = s.pulling ? 'rgba(255,214,90,.10)' : 'rgba(255,255,255,.04)'; c.fill(); c.setLineDash([8, 10]); c.strokeStyle = 'rgba(255,214,90,.5)'; c.lineWidth = 2.5; c.stroke(); c.setLineDash([]);
    }
    if (s.pulling) for (let i = 0; i < 3; i++) { const k = 1 - ((this.time * 1.6 + i / 3) % 1); c.beginPath(); c.arc(s.x, s.y, s.reach * k, 0, TAU); c.strokeStyle = `rgba(255,214,90,${0.55 * (1 - k)})`; c.lineWidth = 4; c.stroke(); }
    for (const q of s.cores) this.core(q);
    for (const r of s.rods) { this.disc(r.x, r.y, r.r, '#3B4A66', INK, 3.5); this.disc(r.x, r.y, r.r - 6, '#566A92'); this.text('Cd', r.x, r.y + 1, 14, '#fff', 'center', 800); }
    for (const n of s.neutrons) { this.line([n.x - n.vx * 0.05, n.y - n.vy * 0.05, n.x, n.y], 'rgba(255,255,255,.55)', 4); this.disc(n.x, n.y, 4.5, '#fff', '#FFD25A', 2); }
    this.disc(s.x, s.y, 7, '#FFD25A', INK, 3);
    if (s.mode === 'gom') { c.beginPath(); c.arc(s.x, s.y, 20, -Math.PI / 2, -Math.PI / 2 + TAU * (s.trap / s.trapMax)); c.strokeStyle = '#FFD25A'; c.lineWidth = 6; c.stroke(); }
    if (s.plant) { this.shift(); return; }
    this.panel(f);
    if (s.phase === 'playing' && s.round < 4) this.text(s.round < 3 ? 'Giữ chuột để gom hạt nhân lại, thả ra là bắn neutron' : 'Quả Cd nuốt neutron. Đừng gom gần nó', 480, 434, 21, '#fff', 'center', 800, INK);
  }

  private shift(): void {
    const s = this.sim;
    this.box(300, 470, 360, 54, 14, 'rgba(11,26,31,.88)', '#7FD6C9', 3);
    this.text('nhiệt lò', 318, 487, 15, '#fff', 'left', 700);
    this.bar(384, 480, 260, 14, s.heat, s.heat > 0.8 ? '#FF6A4D' : s.heat > 0.5 ? '#FFB03B' : '#5EE3A1', 'rgba(255,255,255,.18)');
    this.text(s.scram > 0 ? `Lò tự dập, còn ${vn(s.scram, 1)} s` : s.t < 6 ? 'Giữ để gom hạt, thả ra là mồi. Mồi tới hết ca' : `k = ${vn(s.k, 1)}, đã tách ${s.total} hạt`, 480, 511, 16, '#fff', 'center', 700);
  }

  private core(q: Core): void {
    if (q.dead && q.xe && q.t > 0.25) { this.disc(q.x, q.y, 11, '#6B4C8A', INK, 2.5); this.text('Xe', q.x, q.y + 1, 11, '#fff', 'center', 800); return; }
    if (q.dead) {
      // Vỡ thành hai mảnh bay ra hai phía
      const d = Math.min(26, q.t * 160); const a = q.a + Math.PI / 2; const o = Math.max(0.16, 1 - q.t * 0.8);
      this.c.globalAlpha = o; if (q.t < 0.18) this.disc(q.x, q.y, 24 * (1 - q.t * 4), 'rgba(255,240,170,.9)');
      this.disc(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, 7, '#7FA8B0', INK, 2); this.disc(q.x - Math.cos(a) * d, q.y - Math.sin(a) * d, 6, '#A0BFC4', INK, 2);
      this.c.globalAlpha = 1; return;
    }
    if (q.gold) this.disc(q.x, q.y, 18, 'rgba(255,214,90,.45)');
    this.disc(q.x, q.y, 13, q.fert ? '#8FA3A8' : q.gold ? '#FFD25A' : '#5EDB8F', INK, 3);
    for (let i = 0; i < 5; i++) { const a = q.a + (i / 5) * TAU + this.time * 0.5; this.disc(q.x + Math.cos(a) * 5.6, q.y + Math.sin(a) * 5.6, 3.7, i % 2 ? '#FF9E7A' : '#C9F7DA', INK, 1.2); }
    this.disc(q.x, q.y, 3.5, '#FF9E7A', INK, 1.2);
  }

  private city(f: number): void {
    for (let i = 0; i < 24; i++) {
      const x = -10 + i * 41; const h = 24 + ((i * 37) % 42); const on = i / 24 < f;
      this.box(x, 540 - h, 37, h + 20, 2, on ? '#37545C' : '#1A343A', INK, 2.5);
      for (let k = 0; k < 6; k++) { const yy = 540 - h + 8 + Math.floor(k / 2) * 14; if (yy < 536) this.box(x + 7 + (k % 2) * 14, yy, 9, 8, 1, on ? '#FFE08A' : '#0F2328'); }
    }
  }

  private panel(f: number): void {
    const s = this.sim;
    this.box(330, 470, 300, 54, 14, 'rgba(11,26,31,.88)', '#7FD6C9', 3);
    this.bar(346, 480, 268, 14, f, f >= 1 ? '#5EE3A1' : '#FFD25A', 'rgba(255,255,255,.18)');
    const k = s.k; this.text(s.mode === 'gom' ? `cần tách ${s.need} trong ${s.cores.length} hạt, còn ${vn(s.left, 0)} s` : `k = ${vn(k, 1)}: ${f >= 1 ? 'đủ điện cho thành phố' : k >= 1 ? 'phản ứng tự chạy' : s.gens.length > 1 ? 'đang tắt dần' : 'vừa mồi'}`, 480, 510, 17, '#fff', 'center', 700);
  }
}
