import { clamp } from '../../core/types';
import { View } from '../../shell/view';
import { type Car, type DuaPinSim, E0, LANES, N } from './sim';

const INK = '#26243A';

export class DuaPinView extends View<DuaPinSim> {
  private skid: { x: number; y: number; a: number }[] = [];

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    c.fillStyle = '#7CC7A0';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 40; i++) this.disc((i * 173.7) % 960, (i * 311) % 540, 9 + (i % 4) * 6, '#74BE98');
    this.road();
    this.trees();
    for (const k of this.skid) { c.globalAlpha = k.a; this.disc(k.x, k.y, 3, INK); k.a -= dt * 0.12; }
    c.globalAlpha = 1;
    this.skid = this.skid.filter((k) => k.a > 0);
    if (s.slip > 0.05 && dt > 0) { const p = s.at(s.me.s, s.me.lane); this.skid.push({ x: p.x, y: p.y, a: 0.5 }); }
    this.start();
    for (const k of s.cars) this.car(k, false);
    this.car(s.me, true);
    this.dash();
    if (s.count > 0) this.text(String(Math.ceil(s.count)), 480, 232, 100, '#fff', 'center', 800, INK);
    else if (s.t < 7 && s.round === 1) this.text('Giữ để bóp ga, nhả ra trước khúc cua đỏ', 480, 262, 23, '#fff', 'center', 800, INK);
  }

  /** Cây chỉ mọc chỗ không có đường. */
  private trees(): void {
    const s = this.sim;
    for (let i = 0; i < 46; i++) {
      const h = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      const x = 20 + ((i * 0.618034) % 1) * 920;
      const y = 76 + h * 450;
      if (Math.abs(x - 480) < 190 && Math.abs(y - 300) < 90) continue;
      let near = false;
      for (let j = 0; j < N; j += 7) if (Math.hypot(s.track[j].x - x, s.track[j].y - y) < 66) { near = true; break; }
      if (near) continue;
      this.disc(x + 3, y + 5, 15, 'rgba(38,36,58,.18)');
      this.disc(x, y, 15, i % 3 ? '#3F9A6B' : '#57B37F', INK, 3);
      this.disc(x - 4, y - 5, 5, 'rgba(255,255,255,.3)');
    }
  }

  private road(): void {
    const s = this.sim;
    const c = this.c;
    const path = (o: number): void => {
      c.beginPath();
      for (let i = 0; i <= N; i += 2) {
        const p = s.track[i % N];
        if (i) c.lineTo(p.x + p.nx * o, p.y + p.ny * o);
        else c.moveTo(p.x + p.nx * o, p.y + p.ny * o);
      }
      c.closePath();
    };
    path(0);
    c.strokeStyle = INK;
    c.lineWidth = 90;
    c.stroke();
    c.strokeStyle = '#F6EFE2';
    c.lineWidth = 82;
    c.stroke();
    c.strokeStyle = '#5E5B78';
    c.lineWidth = 74;
    c.stroke();
    // Khúc cua gắt tô đỏ dần theo tốc độ xe có thể vào
    for (let i = 0; i < N; i += 3) {
      const a = s.track[i];
      const v = s.safe((i / N) * s.len);
      if (v > 330) continue;
      const b = s.track[(i + 3) % N];
      this.line([a.x, a.y, b.x, b.y], `rgba(239,90,69,${clamp((330 - v) / 150, 0.1, 0.62)})`, 73);
    }
    for (let l = 0; l < 4; l++) {
      path(LANES[l]);
      c.strokeStyle = '#2B2940';
      c.lineWidth = 3;
      c.stroke();
    }
  }

  private start(): void {
    const p = this.sim.track[0];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) {
      const o = -36 + i * 8;
      this.disc(p.x + p.nx * o + p.ny * (j * 8 - 4), p.y + p.ny * o - p.nx * (j * 8 - 4), 4, (i + j) % 2 ? '#fff' : INK);
    }
  }

  private car(k: Car, me: boolean): void {
    const s = this.sim;
    const c = this.c;
    const p = s.at(k.s, k.lane);
    c.save();
    c.translate(p.x, p.y);
    if (k.out > 0) { const q = 1 - k.out; c.translate(Math.cos(p.a) * Math.min(40, q * 160), Math.sin(p.a) * Math.min(40, q * 160)); c.rotate(q * 9); }
    c.rotate(p.a + (me ? s.slip * 0.5 * Math.sin(this.time * 40) : 0));
    const f = me ? 1.12 : 0.95;
    c.scale(f, f);
    for (const [x, y] of [[-9, -8], [9, -8], [-9, 8], [9, 8]]) this.box(x - 5, y - 3, 10, 6, 2, INK);
    this.box(-17, -8, 34, 16, 6, k.col, INK, 3);
    this.box(-5, -6, 11, 12, 3, '#fff', INK, 2);
    if (me) this.poly([10, -4, 16, 0, 10, 4], '#FFE14D');
    c.restore();
    if (me) this.poly([p.x - 8, p.y - 34, p.x + 8, p.y - 34, p.x, p.y - 23], '#FFE14D');
  }

  private dash(): void {
    const s = this.sim;
    // Bảng pin đặt giữa lòng đường đua
    const x = 480;
    const y = 330;
    this.box(x - 160, y - 34, 320, 72, 14, 'rgba(255,250,240,.95)', INK, 4);
    this.text('Điện áp', x - 118, y - 16, 15, INK, 'center', 700);
    this.text(`${s.U.toFixed(1).replace('.', ',')} V`, x - 118, y + 12, 27, s.U < 6 ? '#D8402C' : INK, 'center', 800);
    this.bar(x - 72, y - 22, 216, 16, s.U / E0, s.U < 6 ? '#EF5A45' : '#3FBF7F', '#DAD3C4');
    this.bar(x - 72, y + 6, 216, 16, Math.min(1, s.heat), s.heat > 0.7 ? '#EF5A45' : '#F2A53A', '#DAD3C4');
    this.text(s.cut > 0 ? 'NGẮT VÌ NÓNG' : 'Pin nóng', x + 36, y + 14, 13, INK, 'center', 800);
  }
}
