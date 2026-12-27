import { vn } from '../../core/types';
import { View } from '../../shell/view';
import { BATTERY, CELL, COLS, HINT, type KhuPhoSim, OX, OY, ports, ROWS, SWITCH, type Tile } from './sim';

const CREAM = '#F3E9D2';
const DARK = '#1C2B4A';
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

export class KhuPhoView extends View<KhuPhoSim> {
  private readonly angles = new Map<number, number>();

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const g = c.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, '#26375F');
    g.addColorStop(1, '#4B4A7A');
    c.fillStyle = g;
    c.fillRect(-20, -20, 1000, 580);
    this.box(OX - 10, OY - 10, COLS * CELL + 20, ROWS * CELL + 20, 18, '#16223D');
    const onPath = new Set(s.path);
    const hint = new Set(s.hint);
    s.grid.forEach((t, i) => this.tile(t, i, onPath.has(i), hint.has(i), dt));
    this.panel();
  }

  private tile(t: Tile, i: number, onPath: boolean, hinted: boolean, dt: number): void {
    const c = this.c;
    const s = this.sim;
    const x = OX + (i % COLS) * CELL + CELL / 2;
    const y = OY + Math.floor(i / COLS) * CELL + CELL / 2 - t.drop ** 2 * 60;
    // Góc hiển thị đuổi theo góc thật để ô quay mượt.
    const target = (t.rot * Math.PI) / 2;
    let a = this.angles.get(t.id) ?? target;
    const diff = Math.atan2(Math.sin(target - a), Math.cos(target - a));
    a += diff * Math.min(1, dt * 18);
    this.angles.set(t.id, a);
    if (this.angles.size > 400) this.angles.clear();

    c.globalAlpha = 1 - t.drop;
    const lit = t.lit > 0;
    const live = onPath && s.closed;
    this.box(x - CELL / 2 + 3, y - CELL / 2 + 3, CELL - 6, CELL - 6, 12, lit ? '#6B5A3A' : live ? '#3D4A66' : onPath ? '#33456B' : '#263657');
    if (hinted && Math.sin(this.time * 6) > -0.2) this.box(x - CELL / 2 + 4, y - CELL / 2 + 4, CELL - 8, CELL - 8, 11, 'rgba(0,0,0,0)', '#7CE0B0', 3);
    const wire = lit ? '#FFE28A' : live ? '#FFC94D' : onPath ? '#E8A93C' : '#8FA0C2';
    const h = CELL / 2 - 2;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.beginPath();
    if (t.type === 'L') {
      // Ô cong ở rot 0 nối Bắc và Đông.
      c.moveTo(0, -h);
      c.quadraticCurveTo(0, 0, h, 0);
    } else {
      c.moveTo(-h, 0);
      c.lineTo(h, 0);
    }
    c.strokeStyle = 'rgba(0,0,0,.35)';
    c.lineWidth = 15;
    c.stroke();
    c.strokeStyle = wire;
    c.lineWidth = 9;
    c.stroke();
    if (t.type === 'B' || t.type === 'P') {
      const w = t.type === 'B' ? 27 : 20;
      this.box(-w, -15, w * 2, 30, 6, t.type === 'B' ? '#D9503F' : '#3FA796', CREAM, 3);
      this.box(w, -7, 6, 14, 2, CREAM);
      // Chữ luôn đọc xuôi; đầu lồi là cực dương, pin mắc ngược thì hiện dấu trừ
      c.rotate(-a);
      const flipped = t.type === 'P' && this.sim.reversed.has(i);
      this.text(t.type === 'B' ? '6 V' : flipped ? '−3 V' : '3 V', 0, 1, flipped ? 15 : 17, flipped ? '#FFD9A8' : '#fff', 'center', 800);
    }
    c.restore();
    if (lit && t.type !== 'B' && t.type !== 'P') this.flow(i, x, y);
    if (t.house) this.house(x, y, t.house.ttl / t.house.max, lit, i);
    c.globalAlpha = 1;
  }

  /** Dòng điện chạy đồng thời ở mọi ô trong mạch, không phải chạy lần lượt. */
  private flow(i: number, x: number, y: number): void {
    const [a, b] = ports(this.sim.grid[i]);
    for (let k = 0; k < 2; k++) {
      const p = (this.time * 2.6 + k * 0.5) % 1;
      const d = p < 0.5 ? DIRS[a] : DIRS[b];
      const m = (p < 0.5 ? 0.5 - p : p - 0.5) * CELL;
      this.disc(x + d[0] * m, y + d[1] * m, 4.5, '#fff');
    }
  }

  private house(x: number, y: number, life: number, lit: boolean, i: number): void {
    const urgent = life < 0.3;
    const wob = urgent && !lit ? Math.sin(this.time * 22) * 2 : 0;
    const X = x + wob;
    if (lit) {
      this.c.globalAlpha = 0.35;
      this.disc(X, y, 42, '#FFE28A');
      this.c.globalAlpha = 1;
    }
    this.box(X - 19, y - 9, 38, 28, 3, lit ? '#FFF3CF' : ['#D9C9A8', '#C9D2C0', '#E0BFA9'][i % 3], DARK, 2.5);
    this.poly([X - 25, y - 8, X, y - 29, X + 25, y - 8], ['#B5473B', '#3C6E71', '#7D5A9B'][i % 3]);
    this.box(X - 12, y - 3, 10, 10, 2, lit ? '#FFC21F' : '#33405E');
    this.box(X + 3, y - 3, 10, 10, 2, lit ? '#FFC21F' : '#33405E');
    const c = this.c;
    c.beginPath();
    c.arc(x, y, 37, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, life));
    c.strokeStyle = urgent ? '#FF6B5E' : '#7CE0B0';
    c.lineWidth = 4;
    c.stroke();
  }

  private panel(): void {
    const s = this.sim;
    const c = this.c;
    const x = SWITCH.x;
    this.box(x, OY - 10, SWITCH.w, 290, 18, CREAM);
    // Ampe kế: cùng một số chỉ ở mọi vị trí của mạch nối tiếp
    const cx = x + SWITCH.w / 2;
    const cy = OY + 96;
    c.beginPath();
    c.arc(cx, cy, 74, Math.PI, 0);
    c.closePath();
    c.fillStyle = '#fff';
    c.fill();
    c.strokeStyle = DARK;
    c.lineWidth = 4;
    c.stroke();
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      this.line([cx + Math.cos(a) * 58, cy + Math.sin(a) * 58, cx + Math.cos(a) * 68, cy + Math.sin(a) * 68], DARK, 3);
    }
    const amps = !s.closed ? 0 : s.houses === 0 ? 6 : s.volts / (s.houses * 6);
    const f = s.status === 'short' ? 1 : Math.min(1, amps / 1.2);
    const a = Math.PI + f * Math.PI + (s.busy > 0 ? Math.sin(this.time * 30) * 0.02 : 0);
    this.line([cx, cy, cx + Math.cos(a) * 60, cy + Math.sin(a) * 60], '#C8372D', 4);
    this.disc(cx, cy, 8, DARK);
    this.text('A', cx, cy - 26, 20, DARK, 'center', 800);
    const label = { open: 'Mạch hở', short: 'Đoản mạch!', weak: 'Điện yếu', ok: 'Mạch kín' }[s.status];
    const color = { open: '#5B647A', short: '#C8372D', weak: '#B9721A', ok: '#1E8A5B' }[s.status];
    this.text(label, cx, cy + 32, 28, color, 'center', 800);
    const lines = {
      open: ['Xoay dây để nối cực', 'này về cực kia'],
      short: ['Chưa qua nhà nào,', 'đóng là nổ cầu chì'],
      weak: [`${s.volts} V chia ${s.houses} nhà`, 'cần từ 1,5 V mỗi nhà'],
      ok: [`${s.volts} V qua ${s.houses} nhà`, `I = ${vn(amps, 2)} A ở mọi chỗ`],
    }[s.status];
    this.text(lines[0], cx, cy + 66, 18, DARK, 'center', 600);
    this.text(lines[1], cx, cy + 90, 18, DARK, 'center', 600);
    this.box(HINT.x, HINT.y, HINT.w, HINT.h, 10, '#fff', DARK, 3);
    this.text('Gợi ý (phím H)', cx, HINT.y + HINT.h / 2, 16, DARK, 'center', 700);

    const ready = s.status === 'ok';
    const pulse = ready ? Math.sin(this.time * 7) * 3 : 0;
    this.box(x - pulse, SWITCH.y - pulse, SWITCH.w + pulse * 2, SWITCH.h + pulse * 2, 18, ready ? '#FFC21F' : '#5B647A');
    this.text('Đóng công tắc', cx, SWITCH.y + 36, 25, ready ? DARK : CREAM, 'center', 800);
    this.text('phím Space', cx, SWITCH.y + 66, 17, ready ? DARK : CREAM, 'center', 600);
    if (s.t < 8 && s.served === 0) {
      const bx = OX + (BATTERY.c + 0.5) * CELL;
      this.text('Bắt đầu từ nguồn điện', bx, OY + (BATTERY.r + 0.5) * CELL - 32, 17, '#FFE28A', 'center', 800, DARK);
    }
  }
}
