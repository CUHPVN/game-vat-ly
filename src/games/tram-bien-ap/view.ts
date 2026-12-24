import { clamp } from '../../core/types';
import { View } from '../../shell/view';
import { type House, KINDS, N1, SLOTS, SLX0, SLX1, type TramBienApSim } from './sim';

const INK = '#22304A';

export class TramBienApView extends View<TramBienApSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const g = c.createLinearGradient(0, 0, 0, 300);
    g.addColorStop(0, '#33406F');
    g.addColorStop(1, '#8A6FA8');
    c.fillStyle = g;
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 30; i++) this.disc((i * 211) % 960, 60 + ((i * 53) % 120), 1.6 + Math.sin(this.time * 2 + i) * 0.7, '#FFF3C4');
    this.poly([-20, 268, 120, 150, 260, 262, 420, 172, 600, 268, 780, 160, 980, 266, 980, 300, -20, 300], '#54497E');
    c.fillStyle = '#3E7A5E';
    c.fillRect(-20, 258, 1000, 90);
    this.wires();
    SLOTS.forEach((x, i) => { if (!s.houses.some((h) => h.slot === i)) this.box(x - 34, 246, 68, 16, 6, '#35694F'); });
    for (const h of s.houses) this.house(h);
    this.station();
    if (s.served === 0 && s.tick > 0) {
      this.text('Rê ở thanh dưới để đổi số vòng dây cho kim vào vùng xanh', 480, 88, 23, '#fff', 'center', 800, INK);
      this.text('Bấm vào nhà để chuyển đường dây', 480, 116, 18, '#FFE9A8', 'center', 700, INK);
    }
  }

  private wires(): void {
    const s = this.sim;
    const h = s.target;
    if (!h) return;
    const x = SLOTS[h.slot];
    const live = Math.abs(s.arrive(h) / h.need - 1) < s.tol;
    const p: number[] = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      p.push(480 + (x - 480) * u, 372 + (262 - 372) * u + Math.sin(u * Math.PI) * 22);
    }
    this.line(p, INK, s.high ? 13 : 9);
    this.line(p, live ? '#FFD84D' : '#C9D2E4', s.high ? 7 : 4);
    if (live) for (let i = 0; i < 4; i++) {
      const u = (this.time * 1.6 + i / 4) % 1;
      this.disc(480 + (x - 480) * u, 372 - 110 * u + Math.sin(u * Math.PI) * 22, 6, '#fff', INK, 2);
    }
  }

  private house(h: House): void {
    const s = this.sim;
    const c = this.c;
    const x = SLOTS[h.slot];
    const y = 258 - (h.far ? 26 : 0);
    const on = h.ok || (h.slot === s.sel && h.fill > 0);
    const glow = h.ok ? 1 : h.slot === s.sel ? clamp(s.arrive(h) / h.need, 0, 1.4) : 0;
    c.globalAlpha = h.gone ? Math.max(0, 1 - h.gone * 1.2) : 1;
    if (h.far) this.poly([x - 82, 262, x, 196, x + 82, 262], '#6E5F9A');
    if (glow > 0.3) this.disc(x, y - 30, 40 + glow * 26, `rgba(255,220,110,${glow * 0.28})`);
    const lit = on ? '#FFE27A' : '#4A5578';
    if (h.kind === 'den') {
      this.line([x, y, x, y - 74], INK, 7);
      this.box(x - 20, y - 78, 40, 46, 15, h.ok || glow > 0.6 ? '#FF7A4D' : '#8C4A4A', INK, 4);
      this.box(x - 12, y - 84, 24, 9, 4, '#F2C94C', INK, 3);
      this.box(x - 12, y - 34, 24, 9, 4, '#F2C94C', INK, 3);
    } else {
      const wall = { den: '', nha: '#F6E2C0', quan: '#F9C6B8', xuong: '#B9C3D6', xa: '#E8D3F0' }[h.kind];
      const roof = { den: '', nha: '#D9573F', quan: '#E88BA6', xuong: '#6B7A99', xa: '#7A5BC7' }[h.kind];
      this.box(x - 36, y - 46, 72, 48, 4, wall, INK, 4);
      if (h.kind === 'xuong') for (let i = 0; i < 3; i++) { this.poly([x - 40 + i * 27, y - 44, x - 40 + i * 27, y - 72, x - 13 + i * 27, y - 44], roof); this.line([x - 40 + i * 27, y - 44, x - 40 + i * 27, y - 72, x - 13 + i * 27, y - 44], INK, 4, true); } else {
        this.poly([x - 48, y - 44, x, y - 80, x + 48, y - 44], roof);
        this.line([x - 48, y - 44, x, y - 80, x + 48, y - 44], INK, 4, true);
      }
      this.box(x - 26, y - 34, 20, 18, 3, lit, INK, 3);
      this.box(x + 6, y - 34, 20, 18, 3, lit, INK, 3);
      this.box(x - 8, y - 12, 16, 14, 2, '#8A5A3C', INK, 3);
    }
    if (!h.gone) {
      const sel = h.slot === s.sel;
      const ty = y - 122;
      this.box(x - 48, ty - 19, 96, 40, 12, sel ? '#FFE27A' : '#fff', INK, sel ? 5 : 3);
      this.poly([x - 8, ty + 21, x + 8, ty + 21, x, ty + 31], sel ? '#FFE27A' : '#fff');
      this.text(`${h.need} V`, x, ty + 2, 25, INK, 'center', 800);
      if (h.far) this.text('đường xa', x, y - 90, 15, '#fff', 'center', 800, INK);
      this.bar(x - 38, 270, 76, 9, h.wait / h.max, h.wait / h.max < 0.3 ? '#FF6B4A' : '#8FE0B0', 'rgba(34,48,74,.7)');
      if (h.fill > 0) this.bar(x - 38, 284, 76, 11, h.fill, '#FFD84D', 'rgba(34,48,74,.7)');
      if (h.hot > 0.1) this.text('Quá áp!', x, y - 154, 20, '#FF7A6B', 'center', 800, INK);
    }
    c.globalAlpha = 1;
  }

  private station(): void {
    const s = this.sim;
    this.box(-30, 330, 1020, 240, 0, '#EFE3CB', INK, 6);
    // Lõi thép và hai cuộn dây
    this.box(398, 342, 164, 92, 10, '#7D889E', INK, 5);
    this.box(428, 366, 104, 44, 5, '#EFE3CB', INK, 4);
    for (let i = 0; i < 6; i++) this.box(392, 350 + i * 13, 44, 9, 4, '#E8804A', INK, 2.5);
    const n = Math.round(2 + (s.n2 / 400) * 13);
    for (let i = 0; i < n; i++) this.box(524, 349 + (i * 78) / n, 44, Math.min(9, 60 / n), 3, '#3FA7D6', INK, 2);
    this.box(214, 352, 158, 70, 12, '#fff', INK, 4);
    this.text('Lưới vào U₁', 293, 368, 15, INK, 'center', 700);
    this.text(`${Math.round(s.U1)} V`, 293, 397, 31, '#C9551E', 'center', 800);
    this.box(588, 352, 158, 70, 12, '#fff', INK, 4);
    this.text('Ra U₂', 667, 368, 15, INK, 'center', 700);
    this.text(`${Math.round(s.U2)} V`, 667, 397, 31, '#2479A8', 'center', 800);
    this.line([372, 388, 392, 388], INK, 6);
    this.line([568, 388, 588, 388], INK, 6);
    this.box(780, 352, 168, 70, 12, s.high ? '#FFD84D' : '#D8CDB4', INK, 4);
    this.text('Cao thế', 864, 372, 21, INK, 'center', 800);
    this.text(s.high ? 'đang bật: ít hao' : 'E / chuột phải', 864, 399, 15, INK, 'center', 700);
    this.slider();
  }

  private slider(): void {
    const s = this.sim;
    const at = (n: number): number => SLX0 + (n / 400) * (SLX1 - SLX0);
    this.box(SLX0 - 10, 466, SLX1 - SLX0 + 20, 22, 11, '#D3C5A6', INK, 4);
    const h = s.target;
    if (h) {
      // Vùng xanh: số vòng cho điện áp đúng mức nhà cần
      const k = s.arrive(h) / Math.max(1, s.n2);
      const a = clamp((h.need * (1 - s.tol)) / k, 0, 400);
      const b = clamp((h.need * (1 + s.tol)) / k, 0, 400);
      if (s.served < 6 || s.tol > 0.1) this.box(at(a), 468, Math.max(8, at(b) - at(a)), 18, 4, '#6FCF8E');
      const u = s.arrive(h);
      const e = u / h.need - 1;
      this.text(`Tới nhà: ${Math.round(u)} V, cần ${h.need} V`, 480, 448, 19, Math.abs(e) < s.tol ? '#23814E' : e > 0.3 ? '#C93A27' : INK, 'center', 800);
    }
    for (let q = 0; q <= 400; q += 50) {
      this.line([at(q), 490, at(q), q % 100 ? 496 : 502], INK, 3);
      if (q % 100 === 0) this.text(String(q), at(q), 516, 16, INK, 'center', 700);
    }
    this.disc(at(s.n2), 477, 19, '#3FA7D6', INK, 5);
    this.text(String(Math.round(s.n2)), at(s.n2), 478, 15, '#fff', 'center', 800);
    this.text('N₁', 60, 466, 17, INK, 'center', 800);
    this.text(`${N1} vòng`, 60, 488, 18, INK, 'center', 700);
    this.text('N₂', 890, 466, 17, INK, 'center', 800);
    this.text(`${Math.round(s.n2)} vòng`, 890, 488, 18, INK, 'center', 700);
    if (h && !h.gone && KINDS[h.kind]) this.text(KINDS[h.kind].name, SLOTS[h.slot], 306, 16, '#fff', 'center', 800, INK);
  }
}
