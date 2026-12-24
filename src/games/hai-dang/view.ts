import { View } from '../../shell/view';
import { DAZZLE, type Foe, type HaiDangSim, RAILX, RAILY, TOWER } from './sim';

const RED = '#FF5A4E';
const YEL = '#FFC93C';

export class HaiDangView extends View<HaiDangSim> {
  private readonly stars = Array.from({ length: 70 }, (_, i) => [(i * 137.5) % 960, (i * 71.3) % 300, 0.6 + (i % 5) * 0.35]);

  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const g = c.createLinearGradient(0, 0, 0, 430);
    g.addColorStop(0, '#0C1830');
    g.addColorStop(1, '#23405F');
    c.fillStyle = g;
    c.fillRect(-20, -20, 1000, 580);
    c.fillStyle = '#DCE8F5';
    for (const [x, y, r] of this.stars) {
      c.globalAlpha = 0.35 + 0.35 * Math.sin(this.time * 1.5 + x);
      c.fillRect(x, y, r * 1.6, r * 1.6);
    }
    c.globalAlpha = 1;
    this.beam(1, RED);
    this.beam(-1, YEL);
    this.waves('#14304D', 372, 9, 0.7);
    for (const b of s.boats) this.boat(TOWER.x + b.side * b.d, b.y, b.side, b.dazzle);
    this.waves('#0F2540', 398, 7, 1.1);
    this.tower();
    for (const f of s.foes) this.foe(f);
    this.bench();
  }

  private waves(color: string, y: number, amp: number, speed: number): void {
    const c = this.c;
    c.beginPath();
    c.moveTo(-20, 560);
    for (let x = -20; x <= 980; x += 20) c.lineTo(x, y + Math.sin(x * 0.02 + this.time * speed) * amp);
    c.lineTo(980, 560);
    c.fillStyle = color;
    c.fill();
  }

  private beam(side: 1 | -1, color: string): void {
    const s = this.sim;
    const c = this.c;
    if (Math.sign(s.light) !== side) return;
    const p = Math.min(1.3, Math.abs(s.light));
    if (p < 0.04) return;
    const reach = s.reach();
    const x0 = TOWER.x + side * 16;
    const x1 = TOWER.x + side * reach;
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalAlpha = 0.2 + p * 0.55;
    c.beginPath();
    c.moveTo(x0, TOWER.y - 12);
    c.lineTo(x1, 118);
    c.lineTo(x1, 420);
    c.lineTo(x0, TOWER.y + 12);
    c.fillStyle = g;
    c.fill();
    c.globalAlpha = 1;
  }

  private tower(): void {
    const s = this.sim;
    this.poly([396, 430, 430, 372, 530, 372, 564, 430], '#1B2B3C');
    this.poly([448, 380, 460, 200, 500, 200, 512, 380], '#E9E2D3');
    for (let i = 0; i < 3; i++) this.poly([452 + i * 2.6, 340 - i * 48, 454.6 + i * 2.6, 316 - i * 48, 505.4 - i * 2.6, 316 - i * 48, 508 - i * 2.6, 340 - i * 48], '#B9402F');
    this.box(450, 190, 60, 12, 3, '#33475C');
    this.box(460, 150, 40, 40, 4, '#12202F', '#33475C', 3);
    this.poly([452, 150, 480, 122, 508, 150], '#B9402F');
    const on = Math.abs(s.light);
    this.disc(470, TOWER.y, 8, s.light < 0 && on > 0.05 ? YEL : '#5C4A22');
    this.disc(490, TOWER.y, 8, s.light > 0 && on > 0.05 ? RED : '#5A2622');
    if (s.burnt > 0) this.text('Thay bóng…', 480, 108, 20, '#FFB3AB', 'center', 800);
    else if (s.heat > 0.02) this.bar(440, 100, 80, 9, s.heat, s.heat > 0.65 ? RED : YEL, 'rgba(255,255,255,.2)');
  }

  private foe(f: Foe): void {
    const c = this.c;
    const x = TOWER.x + f.side * f.d;
    const y = f.y + Math.sin(this.time * 3 + f.id) * 6;
    const r = f.r;
    c.globalAlpha = f.hit > 0 ? 1 : 0.62;
    c.beginPath();
    c.arc(x, y - r * 0.2, r, Math.PI, 0);
    for (let i = 0; i <= 6; i++) c.lineTo(x + r - (i * r) / 3, y + r * (i % 2 ? 0.75 : 1.15) + Math.sin(this.time * 7 + i + f.id) * 2);
    c.closePath();
    c.fillStyle = f.hit > 0 ? '#fff' : f.kind === 'giap' ? '#7E93B5' : f.kind === 'nhanh' ? '#8FE0D2' : '#A9BEDC';
    c.fill();
    if (f.kind === 'giap') {
      c.strokeStyle = '#E3ECF8';
      c.lineWidth = 4;
      c.stroke();
    }
    c.globalAlpha = 1;
    const look = -f.side * r * 0.12;
    for (const k of [-1, 1]) this.disc(x + k * r * 0.36 + look, y - r * 0.2, r * 0.17, '#0C1830');
    if (f.hp < f.max) this.bar(x - r, y - r * 1.55, r * 2, 5, f.hp / f.max, '#FF8C82', 'rgba(255,255,255,.25)');
  }

  private boat(x: number, y: number, side: number, dazzle: number): void {
    const c = this.c;
    const yy = y + Math.sin(this.time * 2 + x * 0.01) * 4;
    c.save();
    c.translate(x, yy);
    c.scale(-side, 1);
    this.poly([-40, 0, 44, 0, 28, 20, -28, 20], '#8C5A3A');
    this.poly([-2, -6, -2, -52, 34, -10], '#F2E6CC');
    this.poly([-8, -6, -8, -40, -30, -10], '#E3D2AE');
    this.disc(-20, -10, 6, '#FFE0A6');
    c.restore();
    this.text(dazzle > 0.1 ? 'Chói quá!' : 'Thuyền chài', x, yy - 66, 17, dazzle > 0.1 ? '#FFB3AB' : '#9BE3C0', 'center', 800);
    if (dazzle > 0.02) this.bar(x - 30, yy - 52, 60, 6, dazzle, RED, 'rgba(255,255,255,.25)');
  }

  private bench(): void {
    const s = this.sim;
    const c = this.c;
    c.fillStyle = '#0A1524';
    c.fillRect(-20, 430, 1000, 130);
    this.box(RAILX[0] - 60, RAILY + 26, RAILX[1] - RAILX[0] + 160, 10, 5, '#33475C');
    // Nam châm trượt vào trong cuộn dây
    const mx = RAILX[0] + s.s * (RAILX[1] - RAILX[0]);
    const cx = RAILX[1] + 26;
    for (let i = 0; i < 6; i++) this.ellipse(cx - 50 + i * 20, RAILY, 12, 34, '#7A4A21', 6, Math.PI / 2, Math.PI * 1.5);
    this.box(mx - 92, RAILY - 16, 62, 32, 5, '#3C6CC4');
    this.box(mx - 30, RAILY - 16, 62, 32, 5, '#D8443A');
    this.text('S', mx - 62, RAILY + 1, 22, '#fff', 'center', 800);
    this.text('N', mx, RAILY + 1, 22, '#fff', 'center', 800);
    const hot = Math.min(1, Math.abs(s.light));
    const wire = hot < 0.08 ? '#C98A3A' : s.light > 0 ? RED : YEL;
    for (let i = 0; i < 6; i++) this.ellipse(cx - 50 + i * 20, RAILY, 12, 34, wire, 6, -Math.PI / 2, Math.PI / 2);
    this.text('Đẩy vào: đèn đỏ, rọi phải', 830, 462, 18, RED, 'center', 700);
    this.text('Rút ra: đèn vàng, rọi trái', 830, 488, 18, YEL, 'center', 700);
    this.text('Đứng yên: không có điện', 830, 514, 18, '#B7C7DA', 'center', 700);
    // Đồ thị dòng điện: lắc đều tay sẽ thành hình sin
    const gx = 24;
    const gy = 474;
    this.box(gx, gy - 36, 236, 76, 10, '#13263C');
    for (const k of [DAZZLE, -DAZZLE]) this.line([gx + 6, gy - k * 20, gx + 230, gy - k * 20], 'rgba(155,227,192,.35)', 1.5);
    this.line([gx + 6, gy, gx + 230, gy], 'rgba(255,255,255,.25)', 1.5);
    for (let i = 1; i < s.trace.length; i++) {
      const a = s.trace[i - 1];
      const b = s.trace[i];
      this.line([gx + 6 + (i - 1) * 1.5, gy - Math.max(-1.7, Math.min(1.7, a)) * 20, gx + 6 + i * 1.5, gy - Math.max(-1.7, Math.min(1.7, b)) * 20], b > 0 ? RED : YEL, 3);
    }
    this.text('Dòng điện cảm ứng', gx + 118, gy + 52, 15, '#B7C7DA', 'center', 600);
    if (s.t < 6 && s.wave === 1) this.text('Di chuột qua lại để lắc nam châm', 400, 436, 21, '#fff', 'center', 800);
  }

  private ellipse(x: number, y: number, rx: number, ry: number, color: string, lw: number, a0: number, a1: number): void {
    const c = this.c;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, a0, a1);
    c.strokeStyle = color;
    c.lineWidth = lw;
    c.stroke();
  }
}
