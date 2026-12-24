import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type DanhLuaSim, RED } from './sim';

const INK = '#26202E';
const BIKES = ['#4C9BD8', '#63B45C', '#B36BD1', '#E0A32E', '#6E7C8C'];

export class DanhLuaView extends View<DanhLuaSim> {
  private roll = 0;

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    this.roll += (dt * s.v) / 2.2;
    c.fillStyle = '#F6B26B';
    c.fillRect(-20, -20, 1000, 580);
    this.disc(720, 130, 44, '#FFE9B8');
    this.hills(0.6, 190, 46, '#D98556', 330);
    this.hills(1.5, 224, 30, '#B9674A', 210);
    this.road();
    this.engine();
  }

  private hills(k: number, y: number, h: number, col: string, w: number): void {
    const off = (this.sim.dist * k) % w;
    for (let i = -1; i < 960 / w + 2; i++) this.poly([i * w - off, y + 80, i * w - off + w * 0.5, y - h, i * w - off + w * 1.05, y + 80], col);
  }

  private y(d: number): number {
    const s = this.sim;
    if (s.leg < 1) return 236;
    const u = (q: number): number => -Math.cos(q * 0.0052) * 1 - Math.cos(q * 0.0052 * 2.3 + 1) / 2.3;
    return 236 - (u(d) - u(s.dist)) * 105 * Math.min(0.6, 0.2 + s.leg * 0.06);
  }

  private road(): void {
    const s = this.sim;
    const X = (d: number): number => 300 + (d - s.dist) * 9;
    const D = (x: number): number => s.dist + (x - 300) / 9;
    const p: number[] = [];
    for (let x = -20; x <= 980; x += 25) p.push(x, this.y(D(x)));
    this.poly([...p, 980, 330, -20, 330], '#5B4A55');
    this.line(p, INK, 6);
    for (let i = Math.floor(D(-20) / 8); i * 8 < D(980); i++) { const x = X(i * 8); this.line([x, this.y(i * 8) + 24, x + 32, this.y(i * 8 + 3.5) + 24], '#F3D27A', 5); }
    for (let i = Math.floor(D(-60) / 26); i * 26 < D(980); i++) { const x = X(i * 26); const y = this.y(i * 26); this.line([x, y, x, y - 44], INK, 6); this.disc(x, y - 58, 21, '#7E9A4E', INK, 4); }
    const gx = X(s.legTo);
    if (gx < 1100) { const y = this.y(s.legTo); this.line([gx, y, gx, y - 118], INK, 9); this.box(gx - 2, y - 126, 112, 36, 5, '#fff', INK, 4); this.text(`TRẠM ${s.leg + 1}`, gx + 54, y - 107, 22, INK, 'center', 800); }
    for (const r of s.rivals) { const x = X(r.d); if (x > -80 && x < 1040) this.bike(x, this.y(r.d), BIKES[r.hue], this.tilt(r.d), 0); }
    this.bike(300, this.y(s.dist), '#E0493A', this.tilt(s.dist), s.fire);
  }

  private tilt(d: number): number { return Math.atan2(this.y(d + 3) - this.y(d - 3), 54); }

  private bike(x: number, y: number, col: string, a: number, fire: number): void {
    const c = this.c;
    c.save();
    c.translate(x, y - 3);
    c.rotate(a - fire * 0.1);
    if (fire > 0.05) for (let i = 0; i < 3; i++) this.disc(-48 - i * 15 * fire, -16 + Math.sin(this.time * 40 + i) * 3, 11 * fire - i * 2, i ? '#FFD95A' : '#FF8A3A');
    for (const q of [-26, 27]) { this.disc(q, -14, 15, '#3A3340', INK, 4); this.disc(q, -14, 7, '#C9C2CE'); this.line([q, -14, q + Math.cos(this.roll * 3) * 12, -14 + Math.sin(this.roll * 3) * 12], '#C9C2CE', 3); }
    this.line([-46, -20, -10, -20], '#8C8794', 7);
    this.poly([-32, -30, 20, -36, 27, -22, 6, -16, -20, -18], col);
    this.line([-32, -30, 20, -36, 27, -22, 6, -16, -20, -18], INK, 4, true);
    this.line([27, -14, 18, -42, 10, -46], INK, 5);
    // Người lái cúi rạp theo tốc độ
    this.line([-14, -32, -6, -55, 14, -44], INK, 14);
    this.line([-14, -32, -6, -55, 14, -44], '#F2EBDD', 8);
    this.disc(3, -65, 12, col, INK, 4);
    this.box(3, -70, 11, 8, 3, '#BFE9FF', INK, 2.5);
    c.restore();
  }

  private engine(): void {
    const s = this.sim;
    const c = this.c;
    this.box(-20, 296, 1000, 270, 0, '#EFE3CF', INK, 6);
    // Xi lanh cắt đôi, pít-tông chạy theo trục khuỷu
    const a = s.ph * TAU;
    const px = 190;
    const cy = 472;
    const top = cy - 88 - Math.cos(a) * 30;
    this.box(px - 58, 330, 116, 122, 10, '#B9B3C2', INK, 5);
    this.box(px - 44, 342, 88, 116, 5, '#FBF4E6', INK, 4);
    const squeeze = Math.max(0, Math.cos(a));
    this.box(px - 42, 344, 84, Math.max(3, top - 346), 3, s.fire > 0 ? `rgba(255,${s.fireOk ? 170 : 120},50,${0.35 + s.fire * 0.6})` : `rgba(120,190,120,${0.2 + squeeze * 0.4})`);
    this.box(px - 42, top, 84, 30, 5, '#8C95A6', INK, 4);
    this.line([px - 42, top + 9, px + 42, top + 9], INK, 3);
    this.line([px, top + 22, px + Math.sin(a) * 30, cy - Math.cos(a) * 30], INK, 13);
    this.line([px, top + 22, px + Math.sin(a) * 30, cy - Math.cos(a) * 30], '#D7DCE6', 6);
    c.globalAlpha = 0.9;
    this.disc(px, cy, 44, 'rgba(0,0,0,0)', INK, 5);
    c.globalAlpha = 1;
    this.disc(px + Math.sin(a) * 30, cy - Math.cos(a) * 30, 9, '#E0493A', INK, 4);
    this.disc(px, cy, 8, INK);
    this.box(px - 9, 312, 18, 26, 4, '#fff', INK, 4);
    this.line([px, 336, px, 346], INK, 5);
    if (s.fire > 0.55) for (let i = 0; i < 5; i++) { const q = (i * TAU) / 5 + this.time * 9; this.line([px, 350, px + Math.cos(q) * 22, 354 + Math.abs(Math.sin(q)) * 14], '#FFE45A', 5); }

    // Đồng hồ thời điểm: kim quay một vòng là một vòng máy, vùng xanh là lúc nhả
    const x = 480;
    const y = 418;
    const r = 78;
    const A = (ph: number): number => ph * TAU - Math.PI / 2;
    this.disc(x, y, r + 12, '#FBF7EE', INK, 5);
    const arc = (from: number, to: number, col: string, w: number): void => { c.beginPath(); c.arc(x, y, r - 6, A(from), A(to)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    const w1 = s.zone * 2.8 * s.rps;
    const w0 = s.zone * s.rps;
    arc(0, 1, '#DDD2C0', 22);
    arc(s.aim - w1, s.aim + w1, '#F2C45A', 22);
    arc(s.aim - w0, s.aim + w0, '#4DB860', 26);
    // Lời nhắc nạp: phải bắt đầu giữ trước vùng xanh ngần này thì dòng mới đủ
    const lead = -Math.log(1 - 0.84 / s.Imax) * s.tau * s.rps;
    arc(s.aim - lead - 0.02, s.aim - lead + 0.02, '#4C9BD8', 22);
    this.line([x, y, x + Math.cos(A(s.ph)) * (r + 2), y + Math.sin(A(s.ph)) * (r + 2)], INK, 11);
    this.line([x, y, x + Math.cos(A(s.ph)) * (r + 2), y + Math.sin(A(s.ph)) * (r + 2)], '#E0493A', 5);
    this.disc(x, y, 34, '#FBF7EE', INK, 4);
    this.text(vn(s.rps, 1), x, y - 5, 24, INK, 'center', 800);
    this.text('vòng/s', x, y + 14, 13, INK, 'center', 700);

    // Cuộn dây: dòng điện dâng lên theo đường cong bão hoà
    const gx = 676;
    this.box(gx, 326, 264, 176, 12, '#2F2A3B', INK, 4);
    const Y = (i: number): number => 478 - i * 92;
    this.line([gx + 16, Y(s.need), gx + 168, Y(s.need)], '#FF9A6A', 3);
    this.text('đủ để nhảy tia', gx + 92, Y(s.need) + 14, 14, '#FF9A6A', 'center', 700);
    const pts: number[] = [];
    for (let i = 0; i <= 30; i++) pts.push(gx + 16 + i * 5, Y(s.Imax * (1 - Math.exp((-i / 30) * (0.72 / s.tau)))));
    this.line(pts, 'rgba(156,200,255,.55)', 4);
    const tt = s.I >= s.Imax * 0.999 ? 0.72 : -Math.log(1 - s.I / s.Imax) * s.tau;
    this.disc(gx + 16 + Math.min(150, (tt / 0.72) * 150), Y(s.I), 9, s.I > 0.86 ? '#FF6A4A' : s.I > s.need ? '#5EE3A1' : '#9CC8FF', '#fff', 3);
    for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(gx + 214, 356 + i * 22, 26, 13, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.strokeStyle = s.burnt > 0 ? '#6A5F6A' : `rgb(${200 + s.heat * 55},${130 - s.heat * 70},70)`; c.lineWidth = 6; c.stroke(); }
    this.text(s.burnt > 0 ? 'nguội đã...' : `I = ${vn(s.I, 2)}`, gx + 92, 344, 18, '#fff', 'center', 800);
    if (s.heat > 0.05) this.bar(gx + 184, 484, 60, 9, s.heat, '#FF6A4A', '#1B1824');

    this.bar(300, 521, 360, 10, (s.dist - s.legFrom) / (s.legTo - s.legFrom), '#E0493A', '#CDBFA9');
    this.bar(24, 521, 130, 10, s.rps / RED, s.rps > 1.85 ? '#E0493A' : '#4C9BD8', '#CDBFA9');
    if (s.good < 3) this.text(s.hold0 ? 'Nhả khi kim chạm vùng xanh' : 'Giữ từ vạch xanh dương để nạp cuộn dây', 480, 313, 19, INK, 'center', 800);
  }
}
