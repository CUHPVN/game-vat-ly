import { TAU, View } from '../../shell/view';
import { type BayNhieuSim, type Mob, RING } from './sim';

const INK = '#2B1A3D';

/** Nền, rãnh mạch, linh kiện của từng bo mạch. */
const SKINS = [['#3FA08A', '#55B79F', '#2F7A68'], ['#7FB6D9', '#A5D2EC', '#5A8DB3'], ['#C9785A', '#DE946F', '#9A5440'], ['#8A86B8', '#A6A2D0', '#625E92'], ['#46506B', '#5E6A8A', '#2F374D']];

export class BayNhieuView extends View<BayNhieuSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    this.camX = s.x - 480;
    this.camY = s.y - 285;
    // Nền bo mạch: rãnh đồng và mối hàn trôi theo camera
    const P = SKINS[s.trip ? s.trip.ice ? (s.trip.heat ? 4 : 1) : s.trip.heat ? 2 : s.trip.wind ? 3 : 0 : 0];
    c.fillStyle = P[0];
    c.fillRect(-20, -20, 1000, 580);
    c.save();
    c.translate(-this.camX, -this.camY);
    const gx = Math.floor(this.camX / 120);
    const gy = Math.floor(this.camY / 120);
    for (let i = gx - 1; i < gx + 10; i++) for (let j = gy - 1; j < gy + 7; j++) {
      const h = Math.abs((i * 7349 + j * 9151) % 11);
      const x = i * 120;
      const y = j * 120;
      if (h < 4) { this.line([x, y, x + 50, y, x + 90, y + 40, x + 90, y + 120], P[1], 7); this.disc(x, y, 9, '#E5C46A', P[2], 4); } else if (h < 6) { this.line([x + 20, y + 60, x + 120, y + 60], P[1], 7); this.disc(x + 20, y + 60, 7, '#E5C46A', P[2], 3); } else if (h === 7) { this.box(x + 20, y + 30, 66, 40, 4, P[2]); for (let q = 0; q < 4; q++) { this.line([x + 30 + q * 15, y + 30, x + 30 + q * 15, y + 20], '#C9D6D0', 5); this.line([x + 30 + q * 15, y + 70, x + 30 + q * 15, y + 80], '#C9D6D0', 5); } }
    }
    if (s.trip?.wind) { const w = s.wind; const a = Math.atan2(w.y, w.x); for (let i = 0; i < 16; i++) { const u = ((i * 137 + this.time * 90) % 1100) - 550; const o = ((i * 211) % 620) - 310; const x = s.x + Math.cos(a) * u - Math.sin(a) * o; const y = s.y + Math.sin(a) * u + Math.cos(a) * o; this.line([x, y, x + Math.cos(a) * 46, y + Math.sin(a) * 46], 'rgba(255,255,255,.35)', 4); } }
    for (const h of s.hot) { const k = 1 - h.left / 1.5; this.disc(h.x, h.y, h.r, 'rgba(255,75,62,.25)', '#FF4B3E', 4); this.disc(h.x, h.y, h.r * k, 'rgba(255,190,60,.55)'); }
    if (s.beam) { const b = s.beam; const x2 = b.x + b.ux * b.len; const y2 = b.y + b.uy * b.len; this.line([b.x, b.y, x2, y2], 'rgba(255,90,120,.45)', b.w * 2); this.line([b.x, b.y, x2, y2], '#FFD6DE', b.w * 0.8); }
    for (const g of s.gems) { const r = g.n > 3 ? 9 : 6; this.poly([g.x, g.y - r * 1.3, g.x + r, g.y, g.x, g.y + r * 1.3, g.x - r, g.y], g.n > 3 ? '#FFD84D' : '#A8F4FF'); this.line([g.x, g.y - r * 1.3, g.x + r, g.y, g.x, g.y + r * 1.3, g.x - r, g.y], INK, 2.5, true); }
    if (s.aura) { this.disc(s.x, s.y, s.aura, 'rgba(255,120,60,.25)'); this.disc(s.x, s.y, s.aura - 4 + Math.sin(this.time * 9) * 4, 'rgba(0,0,0,0)', 'rgba(255,170,80,.75)', 4); }
    for (const w of s.waves) { c.globalAlpha = Math.max(0, 1 - w.r / w.to); this.disc(w.x, w.y, w.r, 'rgba(0,0,0,0)', '#fff', 13); this.disc(w.x, w.y, w.r, 'rgba(0,0,0,0)', '#FFD84D', 7); c.globalAlpha = 1; }
    if (s.drop) this.capacitor(s.drop.x, s.drop.y, s.drop.left);
    for (const m of [...s.mobs].sort((a, b) => a.y - b.y)) if (Math.abs(m.x - s.x) < 560 && Math.abs(m.y - s.y) < 370) this.mob(m);
    for (let i = 0; i < s.orbits; i++) this.coil(s.orbit(i));
    this.hero();
    for (const b of s.shots) { this.disc(b.x, b.y, 9, '#FF4B3E', INK, 3); this.disc(b.x - 2, b.y - 2, 3, '#fff'); }
    for (const b of s.bolts) this.bolt(b.pts, b.life);
    this.scene();
    c.restore();
    this.bar(14, 522, 932, 10, s.xp / s.need, '#A8F4FF', 'rgba(43,26,61,.7)');
    if (s.osc) this.meter();
    if (s.t < 6) this.text('Rê chuột để chạy, vũ khí tự đánh. Nhặt hạt sáng để lên cấp', 480, 492, 21, '#fff', 'center', 800, INK);
  }

  /** Báo trước cảnh sắp tới, và mũi tên chỉ về thứ đáng chạy tới khi nó ở ngoài màn hình. */
  private scene(): void {
    const s = this.sim;
    const c = this.c;
    const on = Math.sin(this.time * 16) > -0.2;
    if (s.cue?.kind === 'tuong') {
      const ux = Math.cos(s.cue.a); const uy = Math.sin(s.cue.a); const flat = Math.abs(ux) < 0.5;
      const x = s.x + ux * 440; const y = s.y + uy * (uy > 0 ? 190 : 200);
      c.globalAlpha = on ? 0.42 : 0.2;
      if (flat) this.box(s.x - 480, y - 34, 960, 68, 0, '#FF4B3E'); else this.box(x - 40, s.y - 285, 80, 540, 0, '#FF4B3E');
      c.globalAlpha = 1;
      for (const o of [-170, 0, 170]) { const px = x - uy * o; const py = y + ux * o; const p = [px - ux * 24, py - uy * 24, px + ux * 12 - uy * 24, py + uy * 12 + ux * 24, px + ux * 12 + uy * 24, py + uy * 12 - ux * 24]; this.poly(p, on ? '#FF4B3E' : '#fff'); this.line(p, INK, 4, true); }
    }
    if (s.cue?.kind === 'vay') {
      c.save(); c.translate(s.x, s.y); c.scale(1, 0.75); c.beginPath(); c.arc(0, 0, RING, s.cue.a + Math.PI * 0.2, s.cue.a + Math.PI * 1.8); c.restore();
      c.setLineDash([26, 18]); c.strokeStyle = on ? '#FF4B3E' : '#fff'; c.lineWidth = 9; c.stroke(); c.setLineDash([]);
      this.arrow(s.x + Math.cos(s.cue.a) * 130, s.y + Math.sin(s.cue.a) * 100, s.cue.a, '#8FE36B');
    }
    if (s.drop) this.guide(s.drop.x, s.drop.y, '#9BE8FF');
    for (const m of s.mobs) if (m.k === 'vang') this.guide(m.x, m.y, '#FFD84D');
  }
  private guide(x: number, y: number, col: string): void {
    const s = this.sim; const dx = x - s.x; const dy = y - s.y;
    if (Math.abs(dx) < 440 && dy > -210 && dy < 220) return;
    const k = Math.min(430 / (Math.abs(dx) || 1), (dy < 0 ? 200 : 205) / (Math.abs(dy) || 1));
    this.arrow(s.x + dx * k, s.y + dy * k, Math.atan2(dy, dx), col);
  }
  private arrow(x: number, y: number, a: number, col: string): void {
    const k = 1 + Math.sin(this.time * 10) * 0.12; const ux = Math.cos(a) * 20 * k; const uy = Math.sin(a) * 20 * k;
    const p = [x + ux, y + uy, x - ux * 0.8 - uy, y - uy * 0.8 + ux, x - ux * 0.3, y - uy * 0.3, x - ux * 0.8 + uy, y - uy * 0.8 - ux];
    this.poly(p, col); this.line(p, INK, 4, true);
  }
  private capacitor(x: number, y: number, left: number): void {
    if (left < 3 && Math.floor(this.time * 9) % 2) return;
    const b = Math.sin(this.time * 6) * 3;
    this.disc(x, y, 34 + b, 'rgba(155,232,255,.35)', '#fff', 3);
    this.box(x - 13, y - 20 + b, 26, 34, 5, '#3FA7E8', INK, 4); this.box(x + 4, y - 18 + b, 6, 30, 2, '#C8F6FF');
    this.line([x - 6, y + 14 + b, x - 6, y + 24 + b], INK, 4); this.line([x + 6, y + 14 + b, x + 6, y + 24 + b], INK, 4);
  }

  private hero(): void {
    const s = this.sim;
    const c = this.c;
    if (s.hurt > 0 && Math.floor(this.time * 20) % 2) c.globalAlpha = 0.5;
    this.disc(s.x, s.y + 20, 15, 'rgba(20,40,34,.3)');
    const b = Math.sin(this.time * 10) * 1.5;
    this.disc(s.x, s.y + b, 20, '#FFE27A', INK, 4);
    this.poly([s.x - 4, s.y - 16 + b, s.x + 10, s.y - 36 + b, s.x + 4, s.y - 22 + b, s.x + 14, s.y - 24 + b, s.x + 2, s.y - 12 + b], '#FFB13A');
    this.line([s.x - 4, s.y - 16 + b, s.x + 10, s.y - 36 + b, s.x + 4, s.y - 22 + b, s.x + 14, s.y - 24 + b, s.x + 2, s.y - 12 + b], INK, 3, true);
    for (const q of [-6, 6]) this.disc(s.x + q + s.face * 4, s.y - 2 + b, 3.4, INK);
    c.beginPath(); c.arc(s.x + s.face * 4, s.y + 4 + b, 5, 0.2, Math.PI - 0.2); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.globalAlpha = 1;
    this.bar(s.x - 24, s.y + 28, 48, 7, s.hp / s.maxHp, s.hp < s.maxHp * 0.35 ? '#FF6A4D' : '#8FE36B', INK);
    if (s.gear.C) { c.beginPath(); c.arc(s.x, s.y + b, 27, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, s.charge)); c.strokeStyle = '#9BE8FF'; c.lineWidth = 4; c.stroke(); }
  }

  private coil(o: { x: number; y: number }): void {
    this.disc(o.x, o.y, 17, '#D98A4A', INK, 4);
    this.disc(o.x, o.y, 10, '#F2B87A', INK, 3);
    this.disc(o.x, o.y, 4, INK);
  }

  private bolt(pts: number[], life: number): void {
    const p: number[] = [];
    for (let i = 0; i < pts.length - 2; i += 2) for (let q = 0; q < 6; q++) { const u = q / 6; const j = q ? Math.sin(i * 9 + q * 12.9 + Math.floor(this.time * 40)) * 11 : 0; p.push(pts[i] + (pts[i + 2] - pts[i]) * u + j, pts[i + 1] + (pts[i + 3] - pts[i + 1]) * u - j); }
    p.push(pts[pts.length - 2], pts[pts.length - 1]);
    this.c.globalAlpha = Math.min(1, life * 8);
    this.line(p, INK, 10);
    this.line(p, '#C8F6FF', 5);
    this.c.globalAlpha = 1;
  }

  private mob(m: Mob): void {
    // Con nhiễu là một cục răng cưa: càng nhanh răng càng nhọn
    const n = m.k === 'nhanh' ? 7 : m.k === 'nho' ? 9 : m.k === 'to' ? 11 : 15;
    const col = m.flash > 0 ? '#fff' : { nho: '#B56BE0', nhanh: '#FF6F91', to: '#5A6FE0', trum: m.last ? '#F4F4F8' : '#E8412E', vang: '#FFD23A', ban: '#3FC7D9', no: Math.sin(m.ph * 3) > 0 ? '#FF9A3D' : '#FF5A2D' }[m.k];
    const p: number[] = [];
    for (let i = 0; i < n * 2; i++) { const a = (i * TAU) / (n * 2) + m.ph * 0.14; const r = m.r * (i % 2 ? 0.78 : 1.18 + Math.sin(m.ph + i * 1.7) * 0.1); p.push(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r); }
    this.disc(m.x, m.y + m.r * 0.9, m.r * 0.8, 'rgba(20,40,34,.25)');
    this.poly(p, col);
    this.line(p, INK, m.k === 'trum' ? 5 : 3, true);
    const e = m.r * 0.32;
    const f = Math.sign(this.sim.x - m.x) * m.r * 0.12;
    for (const q of [-1, 1]) { this.disc(m.x + q * e + f, m.y - m.r * 0.1, m.r * 0.2, '#fff', INK, 2); this.disc(m.x + q * e + f * 1.8, m.y - m.r * 0.08, m.r * 0.09, INK); }
    if (m.k === 'trum' || (m.k === 'to' && m.hp < m.max)) this.bar(m.x - m.r, m.y - m.r * 1.5, m.r * 2, 7, m.hp / m.max, '#FFD84D', INK);
  }

  /** Đồng hồ dao động: kim chạy hình sin, chạm đỉnh là phát sóng. */
  private meter(): void {
    const s = this.sim;
    const [x, y] = [826, 72];
    this.box(x, y, 122, 62, 12, '#FFF8E6', INK, 4);
    const p: number[] = [];
    for (let i = 0; i <= 40; i++) p.push(x + 10 + (i / 40) * 102, y + 25 - Math.cos((i / 40) * TAU) * 12);
    this.line(p, '#D9C7A0', 4);
    const u = s.beat % 1;
    this.disc(x + 10 + u * 102, y + 25 - Math.cos(u * TAU) * 12, 6, '#E8503A', INK, 2.5);
    this.text(`T = ${s.T.toFixed(1).replace('.', ',')} s`, x + 61, y + 50, 15, INK, 'center', 800);
  }
}
