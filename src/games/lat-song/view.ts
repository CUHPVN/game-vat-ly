import { View } from '../../shell/view';
import { AMP, AXIS, type LatSongSim, PX } from './sim';

const INK = '#1A1033';

export class LatSongView extends View<LatSongSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const hue = 268 + s.stage * 34;
    c.fillStyle = `hsl(${hue},58%,24%)`;
    c.fillRect(-20, -20, 1000, 580);
    const beat = Math.abs(s.out);
    for (let i = 0; i < 12; i++) {
      const x = ((((i * 118 - s.x * 0.35) % 1300) + 1300) % 1300) - 150;
      const h = 90 + ((i * 61) % 130) + beat * 26;
      c.fillStyle = `hsl(${hue},55%,${28 + (i % 3) * 2}%)`;
      c.fillRect(x, 540 - h, 92, h);
    }
    // Trên trục là vùng nạp, dưới trục là gai
    c.fillStyle = 'rgba(94,227,161,.10)';
    c.fillRect(-20, AXIS - AMP - 26, 1000, AMP + 26);
    c.fillStyle = 'rgba(255,90,110,.13)';
    c.fillRect(-20, AXIS, 1000, AMP + 26);
    this.spikes();
    this.line([-20, AXIS, 980, AXIS], '#fff', 4);
    this.incoming();
    this.runner();
    this.side();
    if (s.x < 1300 && s.tick > 0 && s.stage === 1) {
      this.text('Sóng xuống dưới vạch thì GIỮ để lật lên', 540, 92, 27, '#fff', 'center', 800, INK);
      this.text('sóng lên trên thì thả ra', 540, 122, 20, '#FFE27A', 'center', 700, INK);
    }
    const gx = PX + s.gateX - s.x;
    if (gx < 1000) { this.box(gx, AXIS - AMP - 40, 14, AMP * 2 + 80, 6, '#FFE27A', INK, 4); this.text('TRẠM', gx + 7, AXIS - AMP - 56, 20, '#FFE27A', 'center', 800, INK); }
  }

  private spikes(): void {
    const s = this.sim;
    const off = s.x % 32;
    for (let i = -1; i < 32; i++) {
      const x = i * 32 - off;
      this.poly([x, AXIS + AMP + 28, x + 16, AXIS + AMP + 4, x + 32, AXIS + AMP + 28], '#FF5A6E');
    }
    this.c.fillStyle = '#FF5A6E';
    this.c.fillRect(-20, AXIS + AMP + 26, 1000, 10);
  }

  private incoming(): void {
    const s = this.sim;
    const raw: number[] = [];
    const up: number[] = [];
    for (let x = PX; x <= 990; x += 5) {
      const v = s.wave(s.x + x - PX);
      raw.push(x, AXIS - v * AMP);
      up.push(x, AXIS - Math.abs(v) * AMP);
    }
    if (s.part === 'lat') {
      // Tô từng nửa sóng: xanh là để yên, hồng là phải giữ
      for (const h of s.halves) {
        const a = Math.max(PX, PX + h.x0 - s.x);
        const b = Math.min(990, PX + h.x0 + h.w - s.x);
        if (!h.sign || b <= a) continue;
        const p: number[] = [a, AXIS];
        for (let x = a; x < b; x += 5) p.push(x, AXIS - s.wave(s.x + x - PX) * AMP);
        p.push(b, AXIS);
        this.poly(p, h.sign > 0 ? 'rgba(94,227,161,.38)' : 'rgba(255,110,170,.42)');
        const m = PX + h.x0 + h.w / 2 - s.x;
        if (h.sign < 0 && m > PX + 20) this.text('GIỮ', m, AXIS + h.h * AMP * 0.48, 20, '#fff', 'center', 800, INK);
        if (h.star && !h.taken && m > PX - 10) this.star(m, AXIS - h.h * AMP);
      }
      this.line(raw, '#fff', 5);
    } else {
      this.c.setLineDash([4, 12]);
      this.line([PX, AXIS - 0.55 * AMP, 990, AXIS - 0.55 * AMP], '#FFE27A', 4);
      this.c.setLineDash([]);
      this.line(up, '#7FE0FF', 5);
    }
  }

  private star(x: number, y: number): void {
    const p: number[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 6 : 14;
      const a = (i / 10) * 6.283 - 1.57 + this.time;
      p.push(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    this.poly(p, '#FFD84D');
    this.line(p, INK, 2.5, true);
  }

  private runner(): void {
    const s = this.sim;
    const y = AXIS - s.out * AMP;
    const p: number[] = [];
    for (const q of s.trail) p.push(PX + q.x - s.x, AXIS - q.v * AMP);
    if (p.length > 3) {
      this.line(p, 'rgba(255,226,122,.3)', 20);
      this.line(p, '#FFE27A', 8);
    }
    const c = this.c;
    c.save();
    c.translate(PX, y);
    c.scale(1, s.flip && s.part === 'lat' ? -1 : 1);
    this.disc(0, 0, 25, s.out < -0.05 ? '#FF5A6E' : '#FFE27A', INK, 5);
    this.poly([4, -40, -14, -12, 0, -14, -5, 6, 14, -20, 1, -18], '#fff');
    this.line([4, -40, -14, -12, 0, -14, -5, 6, 14, -20, 1, -18], INK, 3, true);
    for (const d of [2, 13]) this.disc(d, 2, 3.6, INK);
    if (s.out >= -0.05) this.line([1, 11, 7, 15, 14, 10], INK, 3);
    else this.line([1, 14, 7, 10, 14, 14], INK, 3);
    c.restore();
  }

  private side(): void {
    const s = this.sim;
    // Pin sạc
    this.box(40, 176, 78, 250, 14, '#F4EEFF', INK, 5);
    this.box(60, 164, 38, 16, 5, '#F4EEFF', INK, 4);
    const h = (234 * s.charge) / 100;
    if (h > 3) this.box(48, 418 - h, 62, h, 8, s.charge < 25 ? '#FF5A6E' : '#5EE3A1');
    this.text(`${Math.ceil(s.charge)}%`, 79, 300, 25, INK, 'center', 800);
    // Bốn điốt trong cầu chỉnh lưu
    for (let i = 0; i < 4; i++) {
      const x = 46 + i * 24;
      const on = i < s.diodes || s.part === 'tu';
      this.poly([x - 9, 446, x + 9, 446, x, 462], on ? '#FFE27A' : 'rgba(255,255,255,.22)');
      this.line([x - 9, 465, x + 9, 465], on ? '#FFE27A' : 'rgba(255,255,255,.22)', 4);
    }
    if (s.part === 'tu') {
      this.box(144, 176, 40, 250, 10, '#F4EEFF', INK, 4);
      const k = 238 * s.vc;
      if (k > 3) this.box(149, 420 - k, 30, k, 6, '#7FE0FF');
      this.text('tụ C', 164, 446, 18, '#fff', 'center', 800, INK);
    }
  }
}
