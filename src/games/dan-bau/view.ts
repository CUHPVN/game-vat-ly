import { TAU, View } from '../../shell/view';
import { type Bug, type DanBauSim, LEN, SY, X0, X1 } from './sim';

const INK = '#33170F';

export class DanBauView extends View<DanBauSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#F0B04A';
    c.fillRect(-20, -20, 1000, 580);
    // Hoạ tiết đồng tâm như mặt trống
    for (let i = 7; i > 0; i--) this.disc(495, 300, i * 82, i % 2 ? '#F0B04A' : '#EAA43B');
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU + this.time * 0.03;
      this.poly([495 + Math.cos(a) * 335, 300 + Math.sin(a) * 335, 495 + Math.cos(a + 0.09) * 372, 300 + Math.sin(a + 0.09) * 372, 495 + Math.cos(a - 0.09) * 372, 300 + Math.sin(a - 0.09) * 372], '#E2932C');
    }
    this.instrument();
    this.marks();
    this.string();
    for (const b of s.bugs) this.bug(b);
    this.hand();
    if (s.t < 8 && s.tick > 0) {
      this.text('Rê tới vạch chia rồi bấm để gảy', 495, 96, 28, '#fff', 'center', 800, INK);
      this.text('Hất sâu ở chỗ dây rung mạnh, chừa bọ rùa ở nút', 495, 128, 21, '#fff', 'center', 700, INK);
    }
  }

  private instrument(): void {
    this.box(60, 400, 860, 84, 26, '#8E3B22', INK, 6);
    this.box(74, 412, 832, 22, 11, '#B25634');
    for (let i = 0; i < 9; i++) this.disc(150 + i * 84, 458, 9, '#F0C36A', INK, 3);
    // Cần đàn và quả bầu
    const c = this.c;
    c.beginPath();
    c.moveTo(906, 410);
    c.quadraticCurveTo(918, 250, 870, 170);
    c.strokeStyle = INK;
    c.lineWidth = 17;
    c.stroke();
    c.strokeStyle = '#C97B3D';
    c.lineWidth = 9;
    c.stroke();
    this.disc(X1 + 8, SY + 6, 30, '#E8C25C', INK, 5);
    this.disc(X1 + 8, SY - 26, 18, '#E8C25C', INK, 5);
    this.box(X0 - 34, SY - 12, 30, 100, 8, '#5E2616', INK, 5);
  }

  private marks(): void {
    const s = this.sim;
    for (let n = 1; n <= s.maxN; n++) {
      const x = s.touch(n);
      const on = s.n === n;
      this.line([x, SY + 44, x, SY + 66], INK, on ? 8 : 5);
      this.box(x - 21, SY + 66, 42, 34, 10, on ? '#FFE27A' : '#F7E6C6', INK, on ? 4 : 3);
      this.text(n === 1 ? 'buông' : n % 2 || n === 2 ? `1/${n}` : `${n - 1}/${n}`, x, SY + 84, n === 1 ? 13 : 19, INK, 'center', 800);
    }
  }

  private string(): void {
    const s = this.sim;
    const c = this.c;
    // Bóng mờ cho thấy trước hình sóng nếu gảy lúc này
    if (s.amp < 0.25) {
      c.globalAlpha = 0.34;
      for (const d of [-1, 1]) {
        const p: number[] = [];
        for (let x = X0; x <= X1; x += 8) p.push(x, SY + d * Math.sin((s.n * Math.PI * (x - X0)) / LEN) * 34);
        this.line(p, '#fff', 4);
      }
      c.globalAlpha = 1;
      for (let k = 0; k <= s.n; k++) this.disc(X0 + (LEN * k) / s.n, SY, 6, '#fff', INK, 2);
    }
    const a = s.amp * 46;
    for (let q = 0; q < 3; q++) {
      const p: number[] = [];
      const ph = Math.cos(this.time * 60 + q * 2.1);
      for (let x = X0; x <= X1; x += 6) p.push(x, SY + Math.sin((s.ring * Math.PI * (x - X0)) / LEN) * a * ph);
      c.globalAlpha = q ? 0.35 : 1;
      if (!q) this.line(p, INK, 8);
      this.line(p, s.string < 30 ? '#FF6B4A' : '#FFF6DC', q ? 3 : 4);
    }
    c.globalAlpha = 1;
  }

  private bug(b: Bug): void {
    const s = this.sim;
    const c = this.c;
    if (b.kind === 'rua' && b.age > 13) return;
    const drop = Math.max(0, 1 - b.age * 3) * -160;
    const wob = b.out ? 0 : Math.sin(((s.ring * (b.x - X0)) / LEN) * Math.PI) * s.amp * 46 * Math.cos(this.time * 60);
    const y = SY - 14 + b.y + drop + wob + (b.shook > 0 ? Math.sin(this.time * 60) * 3 : 0);
    c.save();
    c.translate(b.x, y);
    c.rotate(b.rot);
    if (b.kind === 'rua') {
      this.disc(0, 0, 16, '#E8402F', INK, 3.5);
      this.line([0, -15, 0, 15], INK, 3);
      for (const [dx, dy] of [[-7, -5], [7, -5], [-7, 6], [7, 6]]) this.disc(dx, dy, 3.2, INK);
      this.disc(0, -17, 8, INK);
      for (const d of [-3, 3]) this.disc(d, -18, 2, '#fff');
    } else {
      const col = b.kind === 'vang' ? '#FFE14D' : b.kind === 'sung' ? '#7A5BC7' : '#6FBF4A';
      const crawl = Math.sin(this.time * 7 + b.x) * 3;
      const r = b.kind === 'sung' ? 12 : 10;
      for (let i = 3; i > 0; i--) this.disc(-i * 11 + 8, 2 - Math.abs(Math.sin(this.time * 7 + i)) * 4, r - 1, col, INK, 3);
      this.disc(10, -2 + crawl * 0.3, r + 2, col, INK, 3.5);
      for (const d of [-4, 4]) this.disc(10 + d, -4, 3, b.out ? '#fff' : INK);
      if (b.out) for (const d of [-4, 4]) this.disc(10 + d, -4, 1.4, INK);
      if (b.kind === 'sung') this.poly([4, -13, 10, -27, 16, -13], '#F2C94C');
      else for (const d of [-4, 5]) this.line([10 + d, -13, 11 + d * 1.6, -21], INK, 2.5);
      if (!b.out && b.bite > 4.6) this.line([5, 5, 9, 8, 12, 4, 16, 8], INK, 2.5);
    }
    c.restore();
    if (!b.out && b.kind !== 'rua' && b.bite > 2) this.bar(b.x - 18, y - 40, 40, 7, b.bite / 7.5, '#FF6B4A', 'rgba(51,23,15,.5)');
  }

  private hand(): void {
    const s = this.sim;
    const x = s.touch(s.n);
    const y = SY + 26 - (s.cool > 0.3 ? 10 : 0);
    this.text(`${s.n} bụng`, x, SY + 118, 18, '#FFE27A', 'center', 800, INK);
    this.poly([x, SY + 4, x - 9, y + 4, x + 9, y + 4], '#F6CFA3');
    this.disc(x, y + 8, 12, '#F6CFA3', INK, 3.5);
  }
}
