import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { CRANK, DAY, home, HOUSES, ITEMS, type LangSangSim, ROW } from './sim';

const INK = '#2B2440';
const mix = (a: number[], b: number[], u: number): string => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(',')})`;

export class LangSangView extends View<LangSangSim> {
  private turn = 0;
  private blades = 0;
  private wheel = 0;

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    this.turn += s.spin * dt;
    this.blades += s.wind * dt * 3.4;
    this.wheel += dt * (s.boost?.kind === 'nuoc' ? 4 : 1.6);
    const day = Math.min(1, s.sun * 2.4);
    c.fillStyle = mix([38, 34, 78], [142, 205, 232], day);
    c.fillRect(-20, -20, 1000, 580);
    if (day < 0.7) for (let i = 0; i < 34; i++) this.disc((i * 97) % 636, 58 + ((i * 53) % 130), 1.8, `rgba(255,255,255,${(0.7 - day) * (0.6 + 0.4 * Math.sin(this.time * 3 + i))})`);
    const a = (s.clock / DAY) * TAU;
    this.disc(320 - Math.cos(a) * 260, 250 - Math.sin(a) * 170, 27 + (s.boost?.kind === 'nang' ? 7 : 0), '#FFD95A', s.sun > 0 ? '#F2A53A' : '', 4);
    this.disc(320 + Math.cos(a) * 260, 250 + Math.sin(a) * 170, 21, '#F3F0DC');
    // Đồi, sông, ruộng
    this.poly([-20, 262, 90, 196, 230, 232, 380, 190, 520, 236, 660, 200, 660, 560, -20, 560], mix([46, 66, 74], [134, 190, 120], day));
    this.poly([-20, 286, 200, 262, 420, 276, 660, 258, 660, 560, -20, 560], mix([40, 58, 60], [168, 206, 126], day));
    this.poly([-20, 332, 130, 318, 168, 560, -20, 560], mix([30, 62, 104], [90, 172, 210], day));
    for (let i = 0; i < 6; i++) { const y = 340 + ((i * 37 + this.time * 50) % 210); this.line([10 + i * 18, y, 34 + i * 18, y + 3], 'rgba(255,255,255,.45)', 3); }
    this.mills();
    this.solar();
    this.wheels();
    for (let i = 0; i < HOUSES; i++) this.house(i, i < s.has.nha, day);
    if (s.has.tram) for (let i = 0; i < 3; i++) this.pylon(166 + i * 6, 262 + i * 88);
    this.crank();
    this.bubble();
    this.tank();
    this.shop();
    if (s.has.nuoc === 0 && s.phase === 'playing') this.text('Bấm vào tay quay để phát điện', 250, 516, 21, '#fff', 'center', 800, INK);
  }

  private mills(): void {
    const n = Math.min(9, this.sim.has.gio);
    for (let i = 0; i < n; i++) {
      const x = 96 + i * 58;
      const y = 176 - (i % 2) * 26;
      this.line([x, 252, x, y], INK, 9);
      this.line([x, 252, x, y], '#F6F2EA', 5);
      for (let k = 0; k < 3; k++) { const a = this.blades + (k * TAU) / 3 + i; this.line([x, y, x + Math.cos(a) * 29, y + Math.sin(a) * 29], INK, 8); this.line([x, y, x + Math.cos(a) * 28, y + Math.sin(a) * 28], '#fff', 4.5); }
      this.disc(x, y, 5, '#E8604C', INK, 3);
    }
  }

  private solar(): void {
    const n = Math.min(10, this.sim.has.nang);
    for (let i = 0; i < n; i++) { const x = 214 + (i % 10) * 41; const y = 262; this.poly([x - 16, y + 8, x - 8, y - 9, x + 17, y - 9, x + 9, y + 8], this.sim.sun > 0.15 ? '#3D7FD6' : '#2C3F70'); this.line([x - 16, y + 8, x - 8, y - 9, x + 17, y - 9, x + 9, y + 8], INK, 3, true); this.line([x - 12, y, x + 13, y], 'rgba(255,255,255,.6)', 2); }
  }

  private wheels(): void {
    const n = Math.min(8, this.sim.has.nuoc);
    for (let i = 0; i < n; i++) {
      const x = 26 + (i % 4) * 32;
      const y = 340 + Math.floor(i / 4) * 34;
      this.disc(x, y, 14, 'rgba(255,255,255,.12)', INK, 7);
      this.disc(x, y, 14, 'rgba(0,0,0,0)', '#B9793F', 4);
      for (let k = 0; k < 3; k++) { const a = this.wheel + (k * Math.PI) / 3; this.line([x - Math.cos(a) * 15, y - Math.sin(a) * 15, x + Math.cos(a) * 15, y + Math.sin(a) * 15], '#B9793F', 3.5); }
    }
  }

  private house(i: number, on: boolean, day: number): void {
    const { x, y } = home(i);
    if (on) this.disc(x, y + 2, 25, `rgba(255,224,120,${0.34 * (1 - day * 0.75)})`);
    this.box(x - 14, y - 6, 28, 20, 3, on ? '#FFF3D6' : mix([92, 88, 110], [196, 188, 176], day), INK, 3);
    this.poly([x - 19, y - 5, x, y - 21, x + 19, y - 5], on ? ['#E8604C', '#F0A33E', '#C96FB0', '#4FA3C9'][i % 4] : mix([70, 66, 90], [150, 142, 138], day));
    this.line([x - 19, y - 5, x, y - 21, x + 19, y - 5], INK, 3, true);
    this.box(x - 5, y - 1, 10, 10, 2, on ? '#FFD23A' : '#4A4560', INK, 2.5);
  }

  private pylon(x: number, y: number): void { this.line([x - 9, y + 26, x, y - 22, x + 9, y + 26], INK, 3.5); this.line([x - 13, y - 10, x + 13, y - 10], INK, 3.5); this.line([x - 6, y + 10, x + 6, y + 10], INK, 3); }

  private crank(): void {
    const s = this.sim;
    const { x, y, r } = CRANK;
    this.disc(x, y, r, '#F4E3C3', INK, 6);
    this.disc(x, y, r - 14, '#E8604C', INK, 4);
    for (let k = 0; k < 4; k++) { const a = this.turn + (k * Math.PI) / 2; this.line([x, y, x + Math.cos(a) * (r - 17), y + Math.sin(a) * (r - 17)], INK, 4); }
    const hx = x + Math.cos(this.turn) * (r - 8);
    const hy = y + Math.sin(this.turn) * (r - 8);
    this.line([x, y, hx, hy], INK, 14);
    this.line([x, y, hx, hy], '#D9B25A', 8);
    this.disc(hx, hy, 13, '#8A5A3C', INK, 4);
    this.disc(x, y, 9, s.spin > 3 ? '#FFE27A' : '#fff', INK, 4);
    this.text(`quay: +${vn(s.turn, s.turn < 10 ? 1 : 0)}`, x, y + r + 13, 16, '#fff', 'center', 800, INK);
  }

  private bubble(): void {
    const b = this.sim.bub;
    if (!b) return;
    const y = b.y + Math.sin(this.time * 3) * 6;
    this.disc(b.x, y, 36 + Math.sin(this.time * 7) * 2, 'rgba(255,255,255,.88)', INK, 5);
    this.text(b.kind === 'nuoc' ? '💧' : b.kind === 'gio' ? '🌀' : '☀️', b.x, y + 2, 32, INK, 'center', 800);
    this.text('x3', b.x + 28, y - 26, 21, '#FFD23A', 'center', 800, INK);
  }

  /** Bình trữ và dòng điện vào, phần hao phí hiện rõ. */
  private tank(): void {
    const s = this.sim;
    this.box(14, 60, 300, 46, 12, '#FFF9EC', INK, 4);
    const u = Math.min(1, s.e / s.cap);
    this.box(20, 66, 288 * u, 34, 8, u > 0.98 ? '#F08A4B' : '#FFD95A');
    this.text(`${Math.floor(s.e)} / ${s.cap} kWh`, 164, 84, 21, INK, 'center', 800);
    this.box(324, 60, 300, 46, 12, '#FFF9EC', INK, 4);
    this.text(`+${vn(s.net, s.net < 10 ? 1 : 0)} mỗi giây`, 400, 84, 18, '#2C8A4B', 'center', 800);
    this.text(`hao −${vn(s.gross * s.loss, s.gross < 20 ? 1 : 0)}`, 556, 84, 17, '#C8402F', 'center', 700);
    if (s.boost) { this.box(324, 112, 300, 14, 7, 'rgba(43,36,64,.6)'); this.box(326, 114, 296 * (s.boost.t / s.bubLong), 10, 5, '#FFD23A'); }
  }

  private shop(): void {
    const s = this.sim;
    this.box(ROW.x - 8, ROW.y - 6, ROW.w + 14, ROW.h * ITEMS.length + 8, 14, 'rgba(43,36,64,.75)');
    ITEMS.forEach((q, i) => {
      const y = ROW.y + i * ROW.h;
      const p = s.cost(i);
      const full = s.full(i);
      const can = !full && s.e >= p;
      this.box(ROW.x, y, ROW.w, ROW.h - 7, 11, full ? '#A9A3B5' : can ? (i === 0 ? '#FFE27A' : '#FFF9EC') : '#C9C2CF', s.sel === i && this.sim.t > 0 ? '#E8604C' : INK, 4);
      if (!full && !can) this.box(ROW.x + 3, y + ROW.h - 15, (ROW.w - 6) * Math.min(1, s.e / p), 6, 3, '#F0B53E');
      this.text(q.icon, ROW.x + 30, y + 31, 29, INK, 'center', 700);
      this.text(q.name, ROW.x + 58, y + 20, 19, INK, 'left', 800);
      this.text(this.note(i), ROW.x + 58, y + 43, 14.5, '#4C4560', 'left', 700);
      this.text(full ? 'đủ' : String(p), ROW.x + ROW.w - 14, y + 21, 22, p > s.cap ? '#B23A2A' : INK, 'right', 800);
      if (s.has[q.id] && q.id !== 'nha') this.text(`×${s.has[q.id]}`, ROW.x + ROW.w - 14, y + 45, 15, '#4C4560', 'right', 800);
    });
    this.text('↑ ↓ chọn, E mua', ROW.x + 90, ROW.y + ROW.h * ITEMS.length + 20, 15, '#fff', 'center', 700, INK);
  }

  private note(i: number): string {
    const s = this.sim;
    switch (ITEMS[i].id) {
      case 'nha': return `còn ${HOUSES - s.has.nha} nhà tối`;
      case 'nuoc': return 'đều đặn ngày đêm, +1,3';
      case 'gio': return s.wind < 0.5 ? 'đang lặng gió, ì ạch' : s.wind > 1.4 ? 'gió đang mạnh!' : 'lúc mạnh lúc yếu, tới +9';
      case 'nang': return s.sun > 0.15 ? 'trưa tới +17, đêm bằng 0' : 'trời tối, đang nghỉ';
      case 'binh': return `chứa được ${Math.round(s.cap * 2.1)} kWh`;
      case 'tram': return `hao dây ${Math.round(s.loss * 100)}%, mua để giảm`;
    }
  }
}
