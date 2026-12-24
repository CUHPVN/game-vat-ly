import { TAU, View } from '../../shell/view';
import { type ChemMauSim, type Fruit, NAMES } from './sim';

const INK = '#120E1C';
/** Màu nhìn thấy ứng với ba bit đỏ, lục, lam. */
const HUE = ['#1B1722', '#3D6BFF', '#2FC65B', '#35D6E0', '#F0403C', '#F24FC0', '#FFD426', '#FBF7EE'];

export class ChemMauView extends View<ChemMauSim> {
  private bg = [40, 30, 60];

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const l = s.light;
    const goal = [l & 4 ? 120 : 26, l & 2 ? 104 : 24, l & 1 ? 128 : 34];
    this.bg = this.bg.map((v, i) => v + (goal[i] - v) * Math.min(1, dt * 9));
    const [r, g, b] = this.bg.map(Math.round);
    const sky = c.createRadialGradient(480, 210, 40, 480, 260, 620);
    sky.addColorStop(0, `rgb(${r},${g},${b})`); sky.addColorStop(1, `rgb(${Math.round(r * 0.32)},${Math.round(g * 0.32)},${Math.round(b * 0.36)})`);
    c.fillStyle = sky; c.fillRect(-20, -20, 1000, 600);
    this.stage();
    for (const h of s.halves) this.half(h.x, h.y, h.a, h.col, h.life);
    for (const f of s.fruits) if (!f.cut) this.fruit(f);
    this.blade();
    this.orders();
    if (s.phase === 'playing' && s.cut < 8) this.text(s.cut < 2 ? 'Giữ chuột rồi vung ngang qua quả' : 'Đổi đèn là đổi màu. Quả trông đen chưa chắc là quả mực', 480, 516, 20, '#fff', 'center', 800, INK);
  }

  private stage(): void {
    const s = this.sim;
    const c = this.c;
    const col = HUE[s.light];
    c.globalAlpha = 0.16;
    for (const [x, k] of [[150, 1], [810, -1]]) this.poly([x - 12, 66, x + 12, 66, x + 430 * k + 130, 560, x + 430 * k - 170, 560], col);
    c.globalAlpha = 1;
    for (const x of [150, 810]) { this.box(x - 24, 52, 48, 22, 8, '#2A2438', INK, 4); this.box(x - 16, 70, 32, 9, 4, col, INK, 3); }
    // Màn nhung hai bên
    for (const k of [0, 1]) for (let i = 0; i < 3; i++) this.box(k ? 914 + i * 18 : -8 + i * 18, 0, 22, 540, 8, ['#4A1530', '#5E1B3C', '#4A1530'][i]);
    this.box(-20, 528, 1000, 30, 0, '#241B33');
  }

  /** Vật chỉ trả lại phần màu có trong ánh sáng chiếu tới. */
  private fruit(f: Fruit): void {
    const c = this.c;
    const m = this.sim.seen(f.col);
    c.save(); c.translate(f.x, f.y); c.rotate(Math.sin(f.rot) * 0.4);
    this.disc(0, 0, f.r, HUE[m], INK, 5);
    if (m) { this.disc(-10, -11, 7, 'rgba(255,255,255,.5)'); this.disc(8, 10, 12, 'rgba(0,0,0,.1)'); } else this.disc(-10, -11, 6, 'rgba(255,255,255,.13)');
    this.line([0, -f.r + 2, 3, -f.r - 9], m ? '#5A3B24' : '#2B2436', 5);
    c.beginPath(); c.ellipse(13, -f.r - 7, 11, 5, -0.4, 0, TAU); c.fillStyle = m ? HUE[this.sim.seen(2) || 0] : '#1B1722'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.restore();
  }

  private half(x: number, y: number, a: number, col: number, life: number): void {
    const c = this.c;
    c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = Math.min(1, life * 1.6);
    c.beginPath(); c.arc(0, 0, 30, 0, Math.PI); c.closePath(); c.fillStyle = HUE[col]; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    this.line([-24, 3, 24, 3], 'rgba(255,255,255,.75)', 6);
    c.restore(); c.globalAlpha = 1;
  }

  private blade(): void {
    const p = this.sim.trail;
    for (let i = 0; i + 3 < p.length; i += 2) { const k = i / p.length; this.line([p[i], p[i + 1], p[i + 2], p[i + 3]], `rgba(255,255,255,${0.2 + k * 0.8})`, 2 + k * 9); }
  }

  /** Bảng: màu khách thích, màu đèn hiện tại và đèn sắp tới. */
  private orders(): void {
    const s = this.sim;
    this.box(64, 62, 176, 58, 14, 'rgba(18,14,28,.72)');
    this.disc(94, 91, 17, HUE[s.want], '#fff', 3);
    this.text('Khách thích', 120, 80, 14, '#D9CFF0', 'left', 700);
    this.text(`quả ${NAMES[s.want]}`, 120, 101, 20, '#fff', 'left', 800);
    this.bar(74, 122, 156, 6, s.wantLeft / 13, '#FFD25A', 'rgba(18,14,28,.6)');
    this.box(720, 62, 176, 58, 14, 'rgba(18,14,28,.72)');
    this.disc(750, 91, 17, HUE[s.light], '#fff', 3);
    this.text(`Đèn ${NAMES[s.light]}`, 776, 80, 17, '#fff', 'left', 800);
    this.text('sắp tới', 776, 103, 14, '#D9CFF0', 'left', 700);
    const hot = s.lampLeft < 1.2 && Math.floor(this.time * 10) % 2;
    this.disc(840, 103, hot ? 11 : 8, HUE[s.nextLamp], '#fff', 2.5);
    this.bar(730, 122, 156, 6, s.lampLeft / 6, HUE[s.light], 'rgba(18,14,28,.6)');
  }
}
