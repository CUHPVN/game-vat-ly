import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { BASE, type Cap, FLIP, HINT, level, type SanDienSim, TOP, UNDO } from './sim';

const INK = '#1F2B45';
const num = (v: number): string => vn(v, Math.abs(v - Math.round(v)) < 0.02 ? 0 : 1);

export class SanDienView extends View<SanDienSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#F4E9DA';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 7; i++) { const y = level(i * 2); this.line([70, y, 890, y], i ? '#E3D3BC' : '#CDB898', 2); this.text(`${i * 2} V`, 54, y, 14, '#8C7A62', 'center', 700); }
    this.box(-20, BASE + 36, 1000, 130, 0, '#D8C3A2');
    this.line([-20, BASE + 36, 980, BASE + 36], INK, 4);
    s.caps.forEach((k, i) => this.cap(k, i));
    this.cable();
    this.pointer();
    this.buttons();
    for (const [gi, want] of s.goals) {
      const g = s.caps[gi];
      if (!g) continue;
      const y = level(want);
      const pulse = 1 + Math.sin(this.time * 4) * 0.06;
      this.c.setLineDash([12, 9]);
      this.line([g.x - g.w / 2 - 18, y, g.x + g.w / 2 + 14, y], '#D63A2A', 5);
      this.c.setLineDash([]);
      this.poly([g.x + g.w / 2 + 14, y, g.x + g.w / 2 + 28, y - 10, g.x + g.w / 2 + 28, y + 10], '#D63A2A');
      this.text(`${num(want)} V`, g.x + g.w / 2 + 31, y + 1, 20 * pulse, '#D63A2A', 'left', 800, '#F4E9DA');
    }
    if (s.puzzle) this.coach(); else if (s.n === 1 && s.phase === 'playing') this.text(s.sel < 0 ? 'Đưa tụ có cờ đỏ tới đúng vạch. Bấm một tụ trước đã' : 'Giờ bấm tụ kia để nối hai tụ', 480, 78, 21, INK, 'center', 800);
    else if (s.lv.flip && s.used === 0) this.text('Câu này phải nối ngược cực: điện tích trừ nhau', 480, 78, 19, '#7A3AA8', 'center', 800);
  }

  private cap(k: Cap, i: number): void {
    const s = this.sim;
    const c = this.c;
    const x = k.x - k.w / 2;
    const goal = s.goals.some(([q]) => q === i);
    const src = s.fix.includes(i);
    const on = s.sel === i || (s.tip && (s.tip.a === i || s.tip.b === i));
    const u = k.shown;
    if (on) this.box(x - 12, TOP - 20, k.w + 24, BASE - TOP + 44, 16, s.sel === i ? 'rgba(255,190,60,.45)' : 'rgba(90,190,120,.4)');
    this.line([k.x, TOP - 4, k.x, TOP - 26], INK, 8);
    this.disc(k.x, TOP - 28, 9, s.flip && s.sel >= 0 ? '#9A5BD0' : '#E8503A', INK, 3);
    this.box(x, TOP - 8, k.w, BASE - TOP + 24, 12, src ? '#D9DEE8' : '#FFFDF7', INK, 5);
    c.save();
    c.beginPath();
    c.roundRect(x + 4, TOP - 4, k.w - 8, BASE - TOP + 16, 9);
    c.clip();
    // Mực điện: cao theo U, rộng theo C, nên diện tích chính là điện tích
    const y = level(u);
    const p: number[] = [];
    const wob = s.spark && (s.spark.a === i || s.spark.b === i) ? 8 : 2.5;
    for (let q = 0; q <= 16; q++) p.push(x + (q / 16) * k.w, y + Math.sin(q * 0.9 + this.time * 5 + i) * wob * Math.min(1, u));
    if (u > 0.03) {
      this.poly([...p, x + k.w, BASE + 20, x, BASE + 20], src ? '#58B368' : goal ? '#F2A33A' : '#4FA9D9');
      this.line(p, '#fff', 3);
      for (let q = 0; q < k.C * 3; q++) { const yy = BASE - ((q * 53 + this.time * 26) % Math.max(20, BASE - y - 8)); this.disc(x + 18 + ((q * 41) % (k.w - 34)), yy, 4, 'rgba(255,255,255,.55)'); }
    }
    c.restore();
    this.text(`${num(u)} V`, k.x, Math.min(BASE - 14, Math.max(TOP + 18, y + (u > 2 ? 26 : -18))), 25, u > 2 ? '#fff' : INK, 'center', 800, u > 2 ? INK : undefined);
    this.text(src ? (k.U > 0 ? 'Ổ pin' : 'Đất') : `C = ${k.C}`, k.x, BASE + 53, 20, INK, 'center', 800);
    if (goal) { this.line([x - 8, TOP - 8, x - 8, TOP - 48], INK, 4); this.poly([x - 6, TOP - 48, x + 20, TOP - 39, x - 6, TOP - 30], '#D63A2A'); }
  }

  /** Dây nối sẵn giữa các tụ, và câu nhắc của màn thiết kế tay. */
  private coach(): void {
    const s = this.sim;
    for (const [a, b] of s.puzzle?.wires ?? []) {
      const p = s.caps[a]; const q = s.caps[b];
      if (!p || !q) continue;
      const pts: number[] = [];
      for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(p.x + (q.x - p.x) * u, TOP - 28 - Math.sin(u * Math.PI) * (12 + Math.abs(a - b) * 9)); }
      const on = s.sel === a || s.sel === b;
      this.line(pts, INK, on ? 7 : 5);
      this.line(pts, on ? '#FFC23A' : '#B9A88C', on ? 4 : 2);
    }
  }

  private pointer(): void {
    const k = this.sim.caps[this.sim.cursor];
    if (this.sim.kb && k) this.poly([k.x, TOP - 46, k.x - 12, TOP - 64, k.x + 12, TOP - 64], INK);
  }

  private cable(): void {
    const s = this.sim;
    const q = s.spark;
    if (!q) return;
    const a = s.caps[q.a];
    const b = s.caps[q.b];
    const p: number[] = [];
    for (let i = 0; i <= 20; i++) { const u = i / 20; p.push(a.x + (b.x - a.x) * u, TOP - 28 - Math.sin(u * Math.PI) * 34); }
    this.line(p, INK, 11);
    this.line(p, q.flip ? '#9A5BD0' : '#E8503A', 6);
    for (let i = 0; i < 5; i++) {
      const u0 = (q.t * 2 + i / 5) % 1;
      const u = a.U < b.U ? u0 : 1 - u0;
      this.disc(a.x + (b.x - a.x) * u, TOP - 28 - Math.sin(u * Math.PI) * 34, 6, '#FFE98A', INK, 2);
    }
    if (q.t < 0.25) for (let i = 0; i < 7; i++) { const t = (i / 7) * TAU; this.line([b.x + Math.cos(t) * 10, TOP - 28 + Math.sin(t) * 10, b.x + Math.cos(t) * 26, TOP - 28 + Math.sin(t) * 26], '#FFC23A', 5); }
    this.text(`toả nhiệt ${num(Math.round(q.heat))}`, (a.x + b.x) / 2, TOP - 28 + 26, 16, '#B3341E', 'center', 800, '#F4E9DA');
  }

  private buttons(): void {
    const s = this.sim;
    const btn = (p: { x: number; y: number }, label: string, sub: string, on: boolean, col: string): void => {
      this.box(p.x - 66, p.y - 28, 132, 56, 14, on ? col : '#C9B493', INK, 4);
      this.text(label, p.x, p.y - 7, 20, INK, 'center', 800);
      this.text(sub, p.x, p.y + 14, 13, INK, 'center', 700);
    };
    btn(UNDO, 'Lùi lại', 'phím Z', s.history.length > 0, '#fff');
    if (s.lv.flip) btn(FLIP, 'Ngược cực', s.flip ? 'đang bật' : 'phím E', true, s.flip ? '#C79AF0' : '#fff');
    btn(HINT, 'Gợi ý', `còn ${s.hints}, phím H`, s.hints > 0, '#FFE08A');
    this.text(`Còn ${s.left} lần nối`, 480, 496, 25, s.left <= 1 ? '#D63A2A' : INK, 'center', 800);
    this.text(`làm được trong ${s.lv.par}`, 480, 520, 16, '#6B5B45', 'center', 700);
  }
}
