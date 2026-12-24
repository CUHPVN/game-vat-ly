import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { BAT, type BenhVienSim, type Kind, PART_NAME, type Seg, X0, X1 } from './sim';

const INK = '#20344A';

export class BenhVienView extends View<BenhVienSim> {
  private needle = 0;

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    // Phòng bệnh: tường gạch men, sàn, đèn mổ
    c.fillStyle = '#BFE3DE';
    c.fillRect(-20, -20, 1000, 580);
    for (let x = 0; x < 960; x += 60) this.line([x, 0, x, 440], '#AED6D0', 2);
    for (let y = 20; y < 440; y += 60) this.line([0, y, 960, y], '#AED6D0', 2);
    c.fillStyle = '#7FA8B5';
    c.fillRect(-20, 440, 1000, 120);
    c.fillStyle = '#6C95A3';
    c.fillRect(-20, 440, 1000, 8);
    this.patient(s.p.kind);
    // Bảng mạch
    this.box(216, 74, 724, 350, 24, '#F7FBF6', INK, 5);
    this.box(226, 84, 704, 330, 17, '#E4F0E6');
    this.circuit();
    this.meter(dt);
    this.text(s.p.cured ? 'Khoẻ re rồi, cảm ơn bác sĩ!' : `“${s.p.hurt}”`, 585, 104, 21, INK, 'center', 700);
    const h = s.hover;
    const tip = s.p.cured ? '' : h.node >= 0 ? 'Bấm để đo ở nút này (tốn 1,5 giây)' : h.seg >= 0 ? `Bấm để hàn lại ${PART_NAME[s.p.rows[h.row][h.seg].part]} này` : 'Nút tròn để đo, khúc giữa hai nút để hàn';
    this.text(tip, 585, 398, 19, INK, 'center', 700);
  }

  private circuit(): void {
    const s = this.sim;
    const n = s.p.rows.length;
    const y0 = s.rowY(0);
    const y1 = s.rowY(n - 1);
    // Thanh dương bên trái, thanh âm bên phải chạy vòng về pin
    const red = '#D94A3D';
    const blue = '#3568B8';
    this.line([BAT.x, BAT.y - 44, BAT.x, Math.min(y0, BAT.y - 60), X0, Math.min(y0, BAT.y - 60)], red, 7);
    this.line([X0, Math.min(y0, BAT.y - 60), X0, y1], red, 7);
    this.line([X1, y0, X1, 372, BAT.x, 372, BAT.x, BAT.y + 44], blue, 7);
    this.battery();
    s.p.rows.forEach((row, r) => {
      const y = s.rowY(r);
      const u = (X1 - X0) / row.length;
      const lit = s.lit(r);
      row.forEach((g, k) => this.seg(g, X0 + (k + 0.5) * u, y, u, lit, s.hover.row === r && s.hover.seg === k));
      if (lit) for (let k = 0; k < 7; k++) {
        const q = (this.time * 0.35 + k / 7) % 1;
        this.disc(X0 + q * (X1 - X0), y, 4, '#FFD23F');
      }
      for (let k = 0; k <= row.length; k++) {
        const x = X0 + k * u;
        const hot = s.hover.row === r && s.hover.node === k;
        const past = s.log.find((q) => q.row === r && q.node === k);
        this.disc(x, y, hot ? 16 : 13, past ? (past.v > 6 ? '#7BE0A0' : past.v > 1 ? '#FFD23F' : '#FF9C8A') : '#FFF6D6', INK, 4);
        if (past) this.text(String(past.v), x, y + 1, 14, INK, 'center', 800);
      }
    });
    const p = s.probe;
    if (p) {
      const x = s.nodeX(p.row, p.node);
      const y = s.rowY(p.row);
      this.line([x + 3, y - 14, x + 26, y - 50], INK, 13);
      this.line([x + 3, y - 14, x + 26, y - 50], '#E8503A', 8);
      this.line([x, y - 4, x + 5, y - 17], INK, 4);
    }
  }

  private battery(): void {
    const { x, y } = BAT;
    const weak = this.sim.p.volts < 12;
    this.box(x - 25, y - 45, 50, 90, 10, '#33465C', INK, 4);
    this.box(x - 25, y - 45, 50, 32, 10, '#F0A63A', INK, 4);
    this.box(x - 9, y - 54, 18, 11, 3, '#C9D3DC', INK, 3);
    this.text('+', x, y - 29, 26, INK, 'center', 800);
    this.text('−', x, y + 31, 26, '#fff', 'center', 800);
    for (const d of [-9, 9]) this.disc(x + d, y + 1, 4, '#fff');
    if (weak) this.line([x - 8, y + 15, x, y + 11, x + 8, y + 15], '#fff', 3);
    else this.line([x - 8, y + 11, x, y + 15, x + 8, y + 11], '#fff', 3);
  }

  private seg(g: Seg, x: number, y: number, u: number, lit: boolean, hot: boolean): void {
    const s = this.sim;
    const w = Math.min(54, u - 28);
    this.line([x - u / 2, y, x + u / 2, y], INK, 8);
    this.line([x - u / 2, y, x + u / 2, y], '#B9713F', 4);
    if (hot) this.box(x - w / 2 - 5, y - 27, w + 10, 54, 11, 'rgba(255,210,63,.6)');
    if (g.part === 'tai') {
      const f = lit ? (s.p.volts / 12) * (0.92 + 0.08 * Math.sin(this.time * 20)) : 0;
      if (f > 0) this.disc(x, y, 34, `rgba(255,222,90,${0.45 * f})`);
      this.disc(x, y, 20, f > 0.6 ? '#FFE15A' : f > 0 ? '#D9B95A' : '#C9D3D6', INK, 4);
      this.line([x - 9, y + 5, x - 4, y - 6, x, y + 5, x + 4, y - 6, x + 9, y + 5], f > 0.6 ? '#E8503A' : '#7C8B92', 3);
    } else if (g.part === 'congtac') {
      this.box(x - w / 2, y - 15, w, 30, 8, '#8EC5E8', INK, 3);
      this.box(x - 4, y - 11, w / 2, 22, 6, '#fff', INK, 2);
    } else if (g.part === 'cauchi') {
      this.box(x - w / 2, y - 11, w, 22, 11, '#F4E7C3', INK, 3);
      this.line([x - w / 2 + 8, y, x + w / 2 - 8, y], '#8C98A0', 3);
    } else if (g.part === 'giac') {
      this.box(x - w / 2, y - 14, w / 2, 28, 5, '#EFA7B8', INK, 3);
      this.box(x + 2, y - 14, w / 2 - 2, 28, 5, '#D87C94', INK, 3);
    } else this.line([x - w / 2, y, x - w / 4, y - 7, x, y, x + w / 4, y - 7, x + w / 2, y], '#B9713F', 5);
  }

  private meter(dt: number): void {
    const s = this.sim;
    const v = s.probe ? (s.wait > 0 ? 0 : s.volt(s.probe.row, s.probe.node)) : 0;
    this.needle += (v - this.needle) * Math.min(1, dt * 14);
    this.box(330, 432, 480, 98, 18, '#F2B632', INK, 5);
    this.box(346, 445, 300, 72, 10, '#FFFDF3', INK, 3);
    // Mặt kim: 0 bên trái, 12 V bên phải
    const cx = 496;
    const cy = 650;
    const ang = (v0: number): number => Math.PI * (1.3 + (v0 / 12) * 0.4);
    for (let k = 0; k <= 12; k += 2) {
      const a = ang(k);
      this.line([cx + Math.cos(a) * 184, cy + Math.sin(a) * 184, cx + Math.cos(a) * 196, cy + Math.sin(a) * 196], INK, 3);
      if (k % 4 === 0) this.text(String(k), cx + Math.cos(a) * 170, cy + Math.sin(a) * 170, 17, INK, 'center', 800);
    }
    const a = ang(this.needle);
    const low = (cy - 515) / Math.abs(Math.sin(a));
    this.line([cx + Math.cos(a) * low, cy + Math.sin(a) * low, cx + Math.cos(a) * 192, cy + Math.sin(a) * 192], '#E8503A', 4);
    this.text('V', 366, 500, 22, INK, 'center', 800);
    this.box(660, 452, 136, 58, 9, '#24402F', INK, 3);
    this.text(s.probe ? `${vn(this.needle, 1)} V` : '– – V', 728, 483, 30, '#8CF0A0', 'center', 800);
  }

  private patient(kind: Kind): void {
    const s = this.sim;
    const c = this.c;
    const ok = s.p.cured;
    const x = 112;
    const y = 300 + (ok ? -Math.abs(Math.sin(this.time * 9)) * 16 : s.shock > 0 ? Math.sin(this.time * 70) * 6 : Math.sin(this.time * 2) * 2);
    // Giường bệnh
    this.box(14, 388, 190, 22, 8, '#fff', INK, 4);
    this.line([30, 410, 30, 452], INK, 7);
    this.line([188, 410, 188, 452], INK, 7);
    c.save();
    c.translate(x, y);
    const face = (fy: number, k = 1): void => {
      const bad = !ok;
      for (const d of [-1, 1]) {
        if (s.shock > 0) this.line([d * 18 * k - 6, fy - 6, d * 18 * k + 6, fy + 6, d * 18 * k, fy, d * 18 * k + 6, fy - 6, d * 18 * k - 6, fy + 6], INK, 4);
        else {
          this.disc(d * 18 * k, fy, 7 * k, INK);
          this.disc(d * 18 * k + 2, fy - 2, 2.4 * k, '#fff');
        }
      }
      if (bad) {
        this.line([-9 * k, fy + 21 * k, 0, fy + 15 * k, 9 * k, fy + 21 * k], INK, 4);
        this.line([28 * k, fy + 5, 28 * k, fy + 13 + Math.sin(this.time * 5) * 3], '#4FA8E0', 6);
      } else {
        c.beginPath();
        c.arc(0, fy + 13 * k, 10 * k, 0, Math.PI);
        c.fillStyle = '#C23B4B';
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = 3;
        c.stroke();
      }
    };
    if (kind === 'quat') {
      this.line([0, 40, 0, 84], INK, 16);
      this.box(-38, 78, 76, 14, 7, '#4E90B8', INK, 4);
      this.disc(0, -10, 62, '#E8F4F8', INK, 5);
      for (let i = 0; i < 4; i++) {
        const a = (ok ? this.time * 18 : 0.4) + (i * TAU) / 4;
        this.line([0, -10, Math.cos(a) * 42, -10 + Math.sin(a) * 42], '#7FC0DD', 22);
      }
      this.disc(0, -10, 33, '#4E90B8', INK, 4);
      face(-15, 0.72);
    } else if (kind === 'den') {
      if (ok) this.disc(0, 0, 96, 'rgba(255,225,90,.45)');
      this.line([0, 26, 0, 78], INK, 12);
      this.box(-34, 76, 68, 15, 7, '#8C5A9E', INK, 4);
      this.poly([-38, -62, 38, -62, 66, 30, -66, 30], ok ? '#FFE27A' : '#D9B8E2');
      this.line([-38, -62, 38, -62, 66, 30, -66, 30], INK, 5, true);
      face(-14);
    } else if (kind === 'radio') {
      this.line([40, -36, 66, -84], INK, 5);
      this.disc(66, -84, 6, '#E8503A', INK, 3);
      this.box(-76, -38, 152, 122, 16, '#C9743F', INK, 5);
      this.box(-60, 38, 120, 32, 8, '#F4DDB5', INK, 3);
      for (let i = 0; i < 7; i++) this.line([-46 + i * 15, 46, -46 + i * 15, 62], INK, 3);
      if (ok) for (const [i, d] of [-80, 80].entries()) this.text('♪', d, -40 + Math.sin(this.time * 6 + i) * 10, 34, '#E8503A', 'center', 800);
      face(-8);
    } else if (kind === 'robot') {
      this.line([0, -58, 0, -80], INK, 5);
      this.disc(0, -84, 8, ok ? '#FFE15A' : '#9AA8B2', INK, 3);
      this.box(-52, -58, 104, 78, 20, '#9CD1C0', INK, 5);
      this.box(-38, 26, 76, 48, 12, '#6FB3A0', INK, 5);
      for (const d of [-1, 1]) {
        this.line([d * 44, 36, d * (68 + (ok ? 6 : 0)), ok ? 4 : 64], INK, 11);
        this.box(d * 20 - 13, 74, 26, 14, 5, '#4C7F72', INK, 4);
      }
      face(-24);
    } else {
      this.box(-20, 20, 40, 68, 14, '#D9506E', INK, 5);
      this.disc(0, -14, 54, '#F07C92', INK, 5);
      this.box(46, -36, 30, 44, 7, '#5B6B7A', INK, 4);
      if (ok) for (let i = 0; i < 3; i++) this.line([84 + ((this.time * 60 + i * 9) % 26), -28 + i * 14, 92 + ((this.time * 60 + i * 9) % 26), -28 + i * 14], '#fff', 5);
      face(-20, 0.9);
    }
    // Băng gạc
    if (!ok) {
      c.rotate(-0.25);
      this.box(-20, kind === 'quat' ? -64 : -58, 40, 14, 4, '#fff', INK, 2.5);
      this.text('+', 0, kind === 'quat' ? -56 : -50, 18, '#E8503A', 'center', 800);
    }
    c.restore();
    this.text(s.p.name, 109, 432, 22, INK, 'center', 800);
  }
}
