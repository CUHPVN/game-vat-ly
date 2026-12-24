import { TAU, View } from '../../shell/view';
import { type Croc, type Duck, S1, S2, type VitSim } from './sim';

const INK = '#173B45';
const GW = 160;
const GH = 90;

export class VitView extends View<VitSim> {
  private field = document.createElement('canvas');
  private fc: CanvasRenderingContext2D;
  private img: ImageData;
  private d1 = new Float32Array(GW * GH);
  private d2 = new Float32Array(GW * GH);

  constructor(sim: VitSim) {
    super(sim);
    this.field.width = GW;
    this.field.height = GH;
    const f = this.field.getContext('2d');
    if (!f) throw new Error('Trình duyệt không hỗ trợ Canvas 2D');
    this.fc = f;
    this.img = f.createImageData(GW, GH);
    for (let i = 0; i < GW * GH; i++) {
      const x = ((i % GW) + 0.5) * 6;
      const y = (Math.floor(i / GW) + 0.5) * 6;
      this.d1[i] = Math.hypot(x - S1.x, y - S1.y);
      this.d2[i] = Math.hypot(x - S2.x, y - S2.y);
    }
  }

  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    this.water();
    c.imageSmoothingEnabled = true;
    c.drawImage(this.field, 0, 0, 960, 540);
    // Bờ trái có tổ, hai máy tạo sóng
    c.beginPath();
    c.moveTo(-20, -20);
    c.lineTo(96, -20);
    for (let y = 0; y <= 560; y += 40) c.lineTo(100 + Math.sin(y * 0.05) * 9, y);
    c.lineTo(-20, 560);
    c.fillStyle = '#8CC063';
    c.fill();
    c.strokeStyle = '#E9D9A6';
    c.lineWidth = 9;
    c.stroke();
    for (let i = 0; i < 9; i++) this.reed(112 + (i % 3) * 9, 60 + i * 58, i);
    this.nest(48, 295);
    this.machine(S1.x, S1.y, 0);
    this.machine(S2.x, S2.y, s.phi);
    // Đường dẫn tới con trỏ: dải lặng đi qua đây
    c.setLineDash([3, 12]);
    c.beginPath();
    let on = false;
    for (let x = 150; x <= 950; x += 14) {
      let y = this.follow(x);
      if (Number.isNaN(y)) { on = false; continue; }
      y = Math.max(-40, Math.min(580, y));
      if (on) c.lineTo(x, y);
      else c.moveTo(x, y);
      on = true;
    }
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.lineWidth = 4;
    c.stroke();
    c.setLineDash([]);
    this.disc(s.px, s.py, 9, 'rgba(255,255,255,.35)', '#fff', 3);
    for (const k of s.crocs) this.croc(k);
    for (const u of s.ducks) if (!u.done) this.duck(u);
    if (s.t < 9 && s.tick > 0) {
      this.text('Dải nước lặng luôn đi qua con trỏ: đặt nó lên đàn vịt', 520, 84, 26, '#fff', 'center', 800, INK);
      this.text('Bấm để đổi tần số, các dải sẽ thưa ra hay dày lại', 520, 116, 21, '#fff', 'center', 700, INK);
    }
  }

  /** Lần theo hyperbol đi qua con trỏ tại hoành độ x. */
  private follow(x: number): number {
    const s = this.sim;
    const target = s.path(s.px, s.py);
    let lo = -200;
    let hi = 760;
    if ((s.path(x, lo) - target) * (s.path(x, hi) - target) > 0) return NaN;
    for (let i = 0; i < 16; i++) {
      const m = (lo + hi) / 2;
      // d₂ − d₁ giảm dần khi đi xuống
      if (s.path(x, m) > target) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  }

  private water(): void {
    const s = this.sim;
    const k = TAU / s.lambda;
    const w = this.time * 7;
    const p = this.img.data;
    for (let i = 0; i < GW * GH; i++) {
      const v = (Math.sin(k * this.d1[i] - w) + Math.sin(k * this.d2[i] - w + s.phi)) * 0.5;
      const a = Math.abs(Math.cos((k * (this.d2[i] - this.d1[i]) + s.phi) / 2));
      const j = i * 4;
      const up = v > 0 ? v : 0;
      p[j] = 38 + up * 150 + (1 - a) * 58 + v * 16;
      p[j + 1] = 138 + v * 58 + (1 - a) * 44;
      p[j + 2] = 172 + v * 52 + (1 - a) * 22;
      p[j + 3] = 255;
    }
    this.fc.putImageData(this.img, 0, 0);
  }

  private machine(x: number, y: number, ph: number): void {
    const k = Math.sin(this.time * 7 - ph) * 7;
    this.line([x - 26, y, x + 8, y], INK, 9);
    this.box(x - 44, y - 20, 30, 40, 8, '#F2A53A', INK, 4);
    this.disc(x + 8 + k * 0.5, y, 15, '#E8503A', INK, 4);
    this.disc(x + 4 + k * 0.5, y - 5, 4, 'rgba(255,255,255,.7)');
  }

  private nest(x: number, y: number): void {
    this.disc(x, y, 34, '#B98A4B', INK, 4);
    this.disc(x, y, 23, '#E5C083');
    for (const [dx, dy] of [[-8, 3], [7, -4], [6, 9]]) this.disc(x + dx, y + dy, 7, '#FFF8E8', INK, 2);
  }

  private reed(x: number, y: number, i: number): void {
    const b = Math.sin(this.time * 2 + i) * 4;
    this.line([x, y + 20, x + b, y - 14], '#4F8A45', 5);
    this.line([x + b, y - 14, x + b * 1.3, y - 28], '#8A5A33', 8);
  }

  private duck(u: Duck): void {
    const s = this.sim;
    const c = this.c;
    const a = s.amp(u.x, u.y);
    const bob = Math.sin(this.time * 7 + u.ph) * a * 9;
    const col = u.gold ? '#FFD23F' : '#fff';
    for (let i = u.babies; i > 0; i--) {
      const x = u.x + 20 + i * 19;
      const y = u.y + Math.sin(this.time * 7 + u.ph - i * 0.9) * a * 9 + 4;
      this.disc(x, y, 8, '#FFE45C', INK, 2.5);
      this.disc(x - 6, y - 6, 5.5, '#FFE45C', INK, 2.5);
      this.poly([x - 11, y - 7, x - 16, y - 5, x - 11, y - 3], '#F2832C');
    }
    c.save();
    c.translate(u.x, u.y + bob);
    c.rotate(Math.sin(this.time * 7 + u.ph) * a * 0.4 + (1 - u.hp) * 0.7 * Math.sin(this.time * 9));
    c.beginPath();
    c.ellipse(4, 2, 23, 14, 0, 0, TAU);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 3.5;
    c.stroke();
    this.poly([24, -4, 36, -13, 27, 6], col);
    this.disc(-14, -14, 11, col, INK, 3.5);
    this.poly([-23, -16, -36, -12, -23, -8], '#F2832C');
    this.disc(-17, -17, u.hp < 0.4 ? 3.6 : 2.4, INK);
    this.line([2, 1, 12, 5, 18, -1], INK, 3);
    c.restore();
    if (u.hp < 0.98) this.bar(u.x - 26, u.y - 44, 56, 9, u.hp, u.hp > 0.5 ? '#6FE08A' : '#FF6B4A', 'rgba(23,59,69,.75)');
  }

  private croc(k: Croc): void {
    const c = this.c;
    c.save();
    c.translate(k.x, k.y);
    if (k.dizzy > 0.3) c.rotate(Math.sin(this.time * 10) * 0.25);
    this.poly([20, -9, 62, 0, 20, 10], '#4E8A3E');
    this.box(-26, -13, 54, 27, 12, '#4E8A3E', INK, 3.5);
    const jaw = Math.abs(Math.sin(this.time * 4)) * 5;
    this.box(-62, -9 - jaw, 40, 11, 5, '#5FA04C', INK, 3);
    this.box(-62, 1 + jaw * 0.5, 40, 9, 4, '#5FA04C', INK, 3);
    for (let i = 0; i < 4; i++) this.poly([-58 + i * 9, 1 - jaw, -54 + i * 9, 6 - jaw, -50 + i * 9, 1 - jaw], '#fff');
    for (let i = 0; i < 4; i++) this.poly([-14 + i * 12, -13, -8 + i * 12, -21, -2 + i * 12, -13], '#3C6E30');
    this.disc(-20, -15, 7, '#FFE45C', INK, 2.5);
    this.disc(-21, -15, 2.6, INK);
    c.restore();
    if (k.dizzy > 0) {
      this.bar(k.x - 28, k.y - 42, 56, 9, k.dizzy / 2.2, '#FFD23F', 'rgba(23,59,69,.75)');
      this.text('say sóng', k.x, k.y - 54, 15, '#fff', 'center', 800, INK);
    }
  }
}
