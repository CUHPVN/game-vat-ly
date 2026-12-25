import { TAU, View } from '../../shell/view';
import { BED, type CaNocSim, type Foe, type Net, TOP } from './sim';

const INK = '#0E2A3A';

export class CaNocView extends View<CaNocSim> {
  private face = 1;
  private size = 16;

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const sea = c.createLinearGradient(0, 0, 0, 540);
    sea.addColorStop(0, '#3FB8C4'); sea.addColorStop(0.6, '#1F7F9E'); sea.addColorStop(1, '#155A7C');
    c.fillStyle = sea; c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 5; i++) { const x = 90 + i * 210 + Math.sin(this.time * 0.4 + i) * 24; this.poly([x, -20, x + 70, -20, x - 60, 480, x - 190, 480], 'rgba(255,255,255,.055)'); }
    this.floor();
    if (s.stream) this.current(s.stream.y, s.stream.h, s.stream.v, Math.min(1, s.stream.left));
    for (const q of s.shrimps) this.shrimp(q.x, q.y, q.vx, q.ph, q.big);
    for (const n of s.nets) this.net(n);
    for (const f of s.foes) this.foe(f);
    this.puffer(dt);
    if (s.phase === 'playing' && s.level === 1) this.text(s.poked < 1 ? 'Kẻ săn mồi lao tới thì giữ chuột để phồng to. Thả ra mới ăn được tép' : 'Phồng sát lúc bị đớp thì gấp đôi điểm. Gặp lưới thì thon người lại', 480, 524, 19, '#fff', 'center', 800, INK);
  }

  private floor(): void {
    const p = [-20, 560]; for (let x = -20; x <= 980; x += 40) p.push(x, BED + 14 + Math.sin(x * 0.02) * 7); p.push(980, 560);
    this.poly(p, '#D9B777');
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 112; const h = 40 + (i % 3) * 22;
      const w: number[] = []; for (let k = 0; k <= 6; k++) w.push(x + Math.sin(this.time * 1.5 + k * 0.7 + i) * k * 2.4, BED + 16 - (h * k) / 6);
      this.line(w, i % 2 ? '#2F8F6B' : '#3FA878', 9); 
      if (i % 3 === 1) { this.disc(x + 44, BED + 12, 13, '#E77B6B'); this.disc(x + 60, BED + 15, 10, '#F2A08A'); }
    }
  }

  private current(y: number, h: number, v: number, a: number): void {
    const c = this.c; c.globalAlpha = a;
    this.box(-20, y - h / 2, 1000, h, 0, 'rgba(190,240,255,.14)');
    for (let i = 0; i < 26; i++) { const x = ((((i * 137 + this.time * v) % 1040) + 1040) % 1040) - 40; const yy = y - h / 2 + 10 + ((i * 53) % (h - 20)); this.line([x, yy, x + Math.sign(v) * 34, yy], 'rgba(255,255,255,.4)', 3); }
    c.globalAlpha = 1;
  }

  private shrimp(x: number, y: number, vx: number, ph: number, big: boolean): void {
    const c = this.c; c.save(); c.translate(x, y + Math.sin(ph) * 3); c.scale(vx < 0 ? -1 : 1, 1); if (big) c.scale(1.5, 1.5);
    c.beginPath(); c.arc(0, 3, 9, Math.PI * 1.05, TAU * 0.98); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = big ? '#FFD25A' : '#FF9E8A'; c.lineWidth = 5.5; c.stroke();
    this.line([8, 1, 17, -5], big ? '#FFD25A' : '#FF9E8A', 2); this.line([8, 2, 18, 0], big ? '#FFD25A' : '#FF9E8A', 2); this.disc(8, -1, 1.8, INK);
    this.poly([-9, 3, -16, 7, -13, -1], big ? '#F2A93B' : '#E8705E');
    c.restore();
  }

  private net(n: Net): void {
    const x = n.x; const w = 15;
    for (let y = TOP; y < BED; y += 22) { this.line([x - w, y, x + w, y + 22], 'rgba(255,248,220,.85)', 2.5); this.line([x + w, y, x - w, y + 22], 'rgba(255,248,220,.85)', 2.5); }
    this.line([x - w, TOP, x - w, BED], '#F2E3B5', 4); this.line([x + w, TOP, x + w, BED], '#F2E3B5', 4);
    for (let i = 0; i < 3; i++) this.disc(x - w + i * w, TOP - 2, 9, '#F26B4E', INK, 3);
    const k = Math.sign(n.v); this.poly([x + k * 30, 278, x + k * 48, 290, x + k * 30, 302], '#fff');
  }

  private foe(f: Foe): void {
    const c = this.c;
    if (f.kind === 'nhong' && f.wait > 0) {
      const a = Math.atan2(f.ty - f.y, f.tx - f.x);
      this.line([f.x, f.y, f.x + Math.cos(a) * 1200, f.y + Math.sin(a) * 1200], `rgba(255,90,80,${f.wait < 0.35 ? 0.5 : 0.2})`, f.wait < 0.35 ? 7 : 3);
      const ex = Math.max(34, Math.min(926, f.x + Math.cos(a) * 60)); const ey = Math.max(TOP + 24, Math.min(BED - 14, f.y + Math.sin(a) * 60));
      this.disc(ex, ey, 17 + Math.sin(this.time * 18) * 2, '#FF5A50', '#fff', 3); this.text('!', ex, ey + 1, 24, '#fff', 'center', 800);
      return;
    }
    c.save(); c.translate(f.x, f.y);
    const a = Math.atan2(f.vy, f.vx); const flip = Math.cos(a) < 0;
    if (f.dead) c.rotate(this.time * 7); else { c.rotate(flip ? a + Math.PI : a); if (flip) c.scale(-1, 1); }
    const wag = Math.sin(this.time * 16 + f.x * 0.01) * 6;
    if (f.kind === 'nhong') {
      this.poly([-34, 0, -52, -13 + wag, -46, 0, -52, 13 + wag], '#7E95A6'); this.line([-34, 0, -52, -13 + wag, -46, 0, -52, 13 + wag], INK, 3, true);
      c.beginPath(); c.ellipse(0, 0, 40, 11, 0, 0, TAU); c.fillStyle = '#B8C9D3'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
      this.poly([-6, -10, 6, -20, 14, -9], '#7E95A6'); this.line([22, 4, 40, 1], INK, 3); for (let i = 0; i < 4; i++) this.poly([24 + i * 4, 3, 28 + i * 4, 3, 26 + i * 4, 8], '#fff');
    } else {
      this.poly([-50, 0, -82, -28 + wag, -70, 0, -82, 28 + wag], '#4F6B80'); this.line([-50, 0, -82, -28 + wag, -70, 0, -82, 28 + wag], INK, 4, true);
      this.poly([-12, -26, 6, -56, 22, -24], '#4F6B80'); this.line([-12, -26, 6, -56, 22, -24], INK, 4);
      c.beginPath(); c.ellipse(0, 0, 62, 29, 0, 0, TAU); c.fillStyle = '#5F7E95'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      c.beginPath(); c.ellipse(8, 11, 46, 14, 0, 0, Math.PI); c.fillStyle = '#E3EDF2'; c.fill();
      for (let i = 0; i < 6; i++) this.poly([26 + i * 5, 10, 31 + i * 5, 10, 28 + i * 5, 18], '#fff');
      for (let i = 0; i < f.hp; i++) this.disc(-12 + i * 12, -44, 5, '#FF7A70', INK, 2.5);
    }
    const ex = f.kind === 'map' ? 38 : 24; const ey = f.kind === 'map' ? -8 : -3;
    if (f.stun > 0 || f.dead) { this.line([ex - 4, ey - 4, ex + 4, ey + 4], INK, 3); this.line([ex + 4, ey - 4, ex - 4, ey + 4], INK, 3); } else { this.disc(ex, ey, 5, '#fff', INK, 2); this.disc(ex + 1.5, ey, 2.4, '#D22'); this.line([ex - 7, ey - 8, ex + 5, ey - 4], INK, 3); }
    c.restore();
  }

  private puffer(dt: number): void {
    const s = this.sim; const c = this.c;
    this.size += ((s.puff ? s.spike - 6 : 15) - this.size) * Math.min(1, dt * 18);
    if (Math.abs(s.vx) > 20) this.face = Math.sign(s.vx);
    const r = this.size; const fat = Math.min(1, Math.max(0, (r - 15) / 14));
    // Mũi tên lực cản, ngược chiều chuyển động
    const v = Math.hypot(s.vx, s.vy);
    if (v > 70 && s.level < 3) {
      const f = Math.min(120, s.area * v * v * 0.0007 + 8); const ux = -s.vx / v; const uy = -s.vy / v; const o = r + 10;
      const x = s.x + ux * (o + f); const y = s.y + uy * (o + f);
      this.line([s.x + ux * o, s.y + uy * o, x, y], '#FFD25A', 5); this.poly([x + ux * 13, y + uy * 13, x - uy * 8, y + ux * 8, x + uy * 8, y - ux * 8], '#FFD25A');
      if (f > 40) this.text('lực cản', x + ux * 34, y + uy * 26, 15, '#FFD25A', 'center', 800, INK);
    }
    if (s.safe > 0 && Math.floor(this.time * 12) % 2) return;
    c.save(); c.translate(s.x, s.y); c.scale(this.face, 1); c.rotate(Math.max(-0.7, Math.min(0.7, (s.vy / 420) * (1 - fat))));
    const wag = Math.sin(this.time * (8 + v * 0.03)) * 6;
    this.poly([-r * 1.2, 0, -r * 1.2 - 15, -9 + wag, -r * 1.2 - 15, 9 + wag], '#F2A93B'); this.line([-r * 1.2, 0, -r * 1.2 - 15, -9 + wag, -r * 1.2 - 15, 9 + wag], INK, 3, true);
    if (fat > 0.15) for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; const l = r + 9 * fat + (i % 2) * 3; this.poly([Math.cos(a - 0.13) * r, Math.sin(a - 0.13) * r, Math.cos(a) * l, Math.sin(a) * l, Math.cos(a + 0.13) * r, Math.sin(a + 0.13) * r], INK); }
    const w = r * (1.45 - 0.45 * fat); const h = r * (0.78 + 0.22 * fat);
    c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, TAU); c.fillStyle = '#FFC94A'; c.fill();
    c.save(); c.clip(); c.beginPath(); c.ellipse(0, h * 0.75, w, h * 0.7, 0, 0, TAU); c.fillStyle = '#FFF3D0'; c.fill(); for (const [x, y] of [[-0.5, -0.5], [-0.1, -0.65], [-0.7, -0.05], [0.25, -0.6]]) this.disc(x * w, y * h, r * 0.13, '#C8791F'); c.restore();
    c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    this.disc(w * 0.5, -h * 0.25, 5 + fat * 2.5, '#fff', INK, 2.5); this.disc(w * 0.5 + 1.5, -h * 0.25, 2.6, INK);
    if (fat > 0.5) { this.disc(w * 0.86, h * 0.22, 4.5, '#E8705E', INK, 2.5); this.disc(w * 0.55, h * 0.3, 4, 'rgba(240,110,90,.5)'); } else this.line([w * 0.72, h * 0.3, w * 0.95, h * 0.22], INK, 2.5);
    this.poly([-2, 4, -14, 12 + wag * 0.5, 4, 13], '#F2A93B');
    c.restore();
    const a = s.air / s.airMax;
    if (a < 0.99) { c.beginPath(); c.arc(s.x, s.y, r + 20, -Math.PI / 2, -Math.PI / 2 + TAU * a); c.strokeStyle = a < 0.3 ? '#FF7A70' : '#C9F6FF'; c.lineWidth = 5; c.stroke(); }
  }
}
