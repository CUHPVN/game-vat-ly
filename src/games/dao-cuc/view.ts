import { View } from '../../shell/view';
import { BOT, type DaoCucSim, SHIP_X, TOP } from './sim';

const N = '#E8503A';
const S = '#2F6FD0';
const INK = '#1A1530';

export class DaoCucView extends View<DaoCucSim> {
  private dots = Array.from({ length: 70 }, (_, i) => [(i * 137) % 1000, 80 + ((i * 71) % 400), 0.15 + (i % 5) * 0.09]);

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    this.camX = s.x;
    c.fillStyle = '#251C46';
    c.fillRect(-20, -20, 1000, 580);
    for (const d of this.dots) {
      const x = (((d[0] - s.x * d[2]) % 1000) + 1000) % 1000 - 10;
      c.fillStyle = `rgba(240,220,255,${0.2 + d[2]})`;
      c.fillRect(x, d[1], 2 + d[2] * 26, 2);
    }
    c.save();
    c.translate(-s.x, 0);
    s.zones.forEach((z, i) => {
      const x1 = s.zones[i + 1]?.x ?? s.x + 1400;
      const a = Math.max(z.x, s.x - 40);
      const b = Math.min(x1, s.x + 1000);
      if (b <= a) return;
      this.rail(a, b, z.x, z.up, true);
      this.rail(a, b, z.x, z.up === 1 ? -1 : 1, false);
      // Cổng báo trước chỗ ray đổi cực
      if (i > 0 && z.x > s.x - 40) for (let k = 0; k < 9; k++) this.line([z.x, TOP + 12 + k * 46, z.x, TOP + 32 + k * 46], 'rgba(255,214,90,.75)', 5);
    });
    for (const st of s.stars) if (!st.got) this.star(st.x, st.y + Math.sin(this.time * 4 + st.x) * 3);
    for (const r of s.rocks) this.rock(r.x, s.rockY(r), r.r, r.x);
    this.ship(dt);
    c.restore();
    if (s.flip === 0) {
      this.text('Bấm để đổi cực', 480, 200, 34, '#fff', 'center', 800, INK);
      this.text('Cùng màu với ray thì bị đẩy, khác màu thì bị hút', 480, 240, 22, '#F3E9FF', 'center', 700, INK);
    }
  }

  private rail(a: number, b: number, x0: number, pole: number, top: boolean): void {
    const c = this.c;
    const y = top ? -20 : BOT;
    c.fillStyle = pole === 1 ? N : S;
    c.fillRect(a, y, b - a, top ? TOP + 20 : 80);
    c.fillStyle = 'rgba(0,0,0,.18)';
    c.fillRect(a, top ? TOP - 9 : BOT, b - a, 9);
    const first = Math.ceil((a - x0) / 110) * 110 + x0 + 50;
    for (let x = first; x < b; x += 110) this.text(pole === 1 ? 'N' : 'S', x, top ? TOP - 27 : BOT + 28, 25, 'rgba(255,255,255,.9)', 'center', 800);
    // Đường sức từ hắt ra từ ray
    c.globalAlpha = 0.25;
    for (let x = Math.ceil(a / 55) * 55; x < b; x += 55) {
      const h = 22 + Math.sin(this.time * 5 + x) * 6;
      this.line([x, top ? TOP + 4 : BOT - 4, x, top ? TOP + h : BOT - h], pole === 1 ? '#FF9A86' : '#8FB8FF', 3);
    }
    c.globalAlpha = 1;
  }

  private rock(x: number, y: number, r: number, id: number): void {
    const pts: number[] = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + id;
      const q = r * (0.9 + 0.16 * Math.sin(id * 3 + i * 2.4));
      pts.push(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    this.poly(pts, '#8C7FA8');
    this.line(pts, INK, 4, true);
    this.disc(x - r * 0.3, y - r * 0.25, r * 0.2, '#6F638C');
    this.disc(x + r * 0.32, y + r * 0.2, r * 0.13, '#6F638C');
  }

  private star(x: number, y: number): void {
    const p: number[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 6 : 14;
      p.push(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    this.poly(p, '#FFD65A');
    this.line(p, INK, 2.5, true);
  }

  private ship(dt: number): void {
    const s = this.sim;
    const c = this.c;
    if (s.safe > 0 && Math.floor(this.time * 14) % 2) return;
    const col = s.pole === 1 ? N : S;
    const x = s.x + SHIP_X;
    if (dt > 0 && Math.random() < 0.8) this.burst(x - 26, s.y, '#FFB35A', 1, 60, 0);
    c.save();
    c.translate(x, s.y);
    c.rotate(Math.max(-0.5, Math.min(0.5, s.vy / 700)));
    this.poly([-30, -9, -42 - Math.random() * 12, 0, -30, 9], '#FFB35A');
    this.box(-28, -15, 50, 30, 13, col, INK, 3.5);
    this.poly([20, -13, 36, 0, 20, 13], '#F4EEFF');
    this.line([20, -13, 36, 0, 20, 13], INK, 3.5);
    this.text(s.pole === 1 ? 'N' : 'S', -5, 1, 23, '#fff', 'center', 800);
    this.poly([-20, -14, -30, -27, -8, -15], '#F4EEFF');
    this.poly([-20, 14, -30, 27, -8, 15], '#F4EEFF');
    c.restore();
  }
}
