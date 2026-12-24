import { TAU, View } from '../../shell/view';
import { BOT, type Gate, GW, NAMES, PX, TOP, type VuotAiSim } from './sim';

const INK = '#141233';
const COL = { L: '#4F8CFF', C: '#37C98B', nt: '#FFC23A', ss: '#FF6A5C' };

export class VuotAiView extends View<VuotAiSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const g = c.createLinearGradient(0, TOP, 0, BOT);
    g.addColorStop(0, '#5B2A86');
    g.addColorStop(0.5, '#332A78');
    g.addColorStop(1, '#17405F');
    c.fillStyle = g;
    c.fillRect(-20, -20, 1000, 580);
    // Nền: các vạch tần số thưa dần, trôi chậm hơn đường đi
    for (let i = 0; i <= 6; i++) { const y = BOT - (i / 6) * (BOT - TOP); this.line([0, y, 960, y], 'rgba(255,255,255,.08)', 2); }
    for (let i = 0; i < 15; i++) {
      const x = ((i * 190 - s.x * 0.35) % 1100 + 1100) % 1100 - 70;
      const p: number[] = [];
      for (let q = 0; q <= 14; q++) p.push(x + q * 6, 130 + ((i * 97) % 300) + Math.sin(q * (1.7 - ((i * 97) % 300) / 230)) * 10);
      this.line(p, 'rgba(255,255,255,.07)', 5);
    }
    this.box(-20, -20, 1000, TOP + 14, 0, INK);
    this.box(-20, BOT + 6, 1000, 80, 0, INK);
    this.text('tần số cao', 14, TOP + 12, 14, '#C9B8F2', 'left', 700);
    this.text('tần số thấp', 14, BOT - 10, 14, '#A9D0E8', 'left', 700);
    for (const q of s.gates) this.gate(q);
    for (const q of s.coins) {
      const x = q.x - s.x + PX;
      if (q.kind === 'pin') { this.disc(x, q.y, 18, '#FF7A9A', INK, 4); this.text('♥', x, q.y + 2, 20, '#fff'); continue; }
      const r = 11 + Math.sin(this.time * 6 + q.x) * 1.5;
      const p: number[] = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * TAU) / 10; const z = i % 2 ? r * 0.5 : r; p.push(x + Math.cos(a) * z, q.y + Math.sin(a) * z); }
      this.poly(p, '#FFE27A');
      this.line(p, INK, 2.5, true);
    }
    this.wave();
    const next = s.gates.find((q) => !q.done && q.x > s.x);
    if (next && s.passed < 9) {
      const how = { L: 'L cho tần số thấp qua: nhả ra để xuống', C: 'C cho tần số cao qua: giữ để lên', nt: 'LC nối tiếp chỉ cho đúng f₀ qua: chui vào khe', ss: 'LC song song chặn đúng f₀: tránh khúc giữa' }[next.k];
      this.text(how, 480, BOT + 30, 20, COL[next.k], 'center', 800);
    } else this.text(`Cửa kế: ${next ? NAMES[next.k] : ''}`, 480, BOT + 30, 19, next ? COL[next.k] : '#fff', 'center', 800);
  }

  private gate(g: Gate): void {
    const s = this.sim;
    const c = this.c;
    const x = g.x - s.x + PX;
    if (x < -90 || x > 1050) return;
    const [lo, hi] = s.span(g);
    const col = COL[g.k];
    const wall = (y0: number, y1: number): void => {
      if (y1 - y0 < 3) return;
      this.box(x - GW / 2, y0, GW, y1 - y0, 12, g.hit > 0 ? '#fff' : col, INK, 5);
      c.save();
      c.beginPath();
      c.roundRect(x - GW / 2 + 3, y0 + 3, GW - 6, y1 - y0 - 6, 9);
      c.clip();
      for (let q = Math.floor(y0 / 26) * 26; q < y1; q += 26) this.line([x - GW / 2, q + 20, x + GW / 2, q], 'rgba(20,18,51,.2)', 8);
      c.restore();
    };
    if (g.k === 'L') wall(TOP - 6, lo);
    else if (g.k === 'C') wall(hi, BOT + 8);
    else if (g.k === 'nt') { wall(TOP - 6, lo); wall(hi, BOT + 8); } else wall(lo, hi);
    // Kí hiệu linh kiện nằm trên phần chắn
    const y = g.k === 'L' ? Math.max(TOP + 34, lo - 44) : g.k === 'C' ? Math.min(BOT - 34, hi + 44) : g.k === 'ss' ? (lo + hi) / 2 : lo - 38;
    this.symbol(g.k === 'nt' ? 'L' : g.k, x, y);
    if (g.k === 'nt') this.symbol('C', x, hi + 38);
  }

  private symbol(k: Gate['k'], x: number, y: number): void {
    const c = this.c;
    const coil = (cx: number, cy: number): void => { c.beginPath(); for (let i = 0; i < 3; i++) c.arc(cx - 16 + i * 16, cy, 8, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); };
    const plate = (cx: number, cy: number): void => { this.line([cx - 6, cy - 14, cx - 6, cy + 14], INK, 5); this.line([cx + 6, cy - 14, cx + 6, cy + 14], INK, 5); this.line([cx - 24, cy, cx - 6, cy], INK, 4); this.line([cx + 6, cy, cx + 24, cy], INK, 4); };
    if (k === 'L') coil(x, y + 4);
    else if (k === 'C') plate(x, y);
    else { coil(x, y - 10); plate(x, y + 18); }
  }

  /** Vệt sóng: chỗ nào bay cao thì vẽ dày, chỗ nào bay thấp thì vẽ thưa. */
  private wave(): void {
    const s = this.sim;
    const c = this.c;
    const p: number[] = [];
    for (const q of s.trail) { const x = q.x - s.x + PX; if (x < -30) continue; const k = Math.min(1, (PX - x + 8) / 60); p.push(x, q.y + Math.sin(q.ph) * 15 * k); }
    if (p.length > 3) { this.line(p, INK, 11); this.line(p, s.safe > 0 && Math.floor(this.time * 14) % 2 ? '#FF9A8C' : '#7CF3FF', 5); }
    c.save();
    c.translate(PX, s.y);
    c.rotate(Math.max(-0.5, Math.min(0.5, s.vy / 700)));
    this.poly([26, 0, 2, -17, -18, -12, -18, 12, 2, 17], '#fff');
    this.line([26, 0, 2, -17, -18, -12, -18, 12, 2, 17], INK, 4, true);
    this.disc(6, -3, 5, INK);
    this.disc(7.5, -4.5, 1.8, '#fff');
    c.restore();
  }
}
