import { View } from '../../shell/view';
import { BOT, type Bottle, type ChaiHatSim, DEG, freqOf, HMAX } from './sim';

const INK = '#3A2233';
const GLASS = ['#BFE6E0', '#F2D3B8', '#D6CDF0', '#F6C9D3'];
const WATER = ['#2FA7A0', '#E8793C', '#7B63CF', '#DB4F74'];

export class ChaiHatView extends View<ChaiHatSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#F9D98C';
    c.fillRect(-20, -20, 1000, 580);
    // Sân khấu: rèm hai bên và đèn rọi
    this.poly([330, 40, 630, 40, 760, 470, 200, 470], '#FCE8B4');
    for (const q of [0, 1]) for (let i = 0; i < 4; i++) this.box(q ? 960 - 40 - i * 34 : i * 34, -20, 40, 470, 18, i % 2 ? '#C23B52' : '#A92E46', INK, 3);
    this.box(-20, BOT + 8, 1000, 130, 0, '#B0633C', INK, 5);
    for (let i = 0; i < 9; i++) this.line([i * 120, BOT + 12, i * 120 - 40, 560], '#96502F', 4);
    if (s.playing >= 0) { this.choir(); return; }
    const b = s.cur;
    if (b) {
      const off = s.slide > 0 ? (s.slide / 0.7) ** 2 * 560 : 0;
      this.bottle(480 + off, b, s.fill, 1, true);
      if (off < 5) this.tuner(b);
      if (s.pouring) { this.box(474, 74, 12, BOT - s.fill - 78, 5, WATER[b.shape]); this.disc(480, BOT - s.fill, 14 + Math.sin(this.time * 30) * 3, 'rgba(255,255,255,.7)'); }
      this.poly([454, 56, 506, 56, 494, 82, 466, 82], '#8C97A6');
      this.line([454, 56, 506, 56, 494, 82, 466, 82], INK, 4, true);
    }
    this.score();
    if (s.loop === 0 && s.i < 2 && s.slide <= 0) this.text(s.pouring ? 'Nhả khi nước chạm vạch' : 'Giữ để rót nước, nghe tiếng cao dần', 480, 496, 24, '#fff', 'center', 800, INK);
  }

  /** Nửa bề rộng chai theo độ cao. */
  private half(shape: number, h: number): number {
    const u = h / HMAX;
    if (u > 1) return 24;
    if (shape === 0) return 62;
    if (shape === 1) return u < 0.62 ? 68 : 68 - Math.min(1, (u - 0.62) / 0.1) * 24;
    if (shape === 2) return 50 + 27 * Math.sin(u * Math.PI);
    return 46 + 27 * Math.abs(Math.sin(u * Math.PI * 2));
  }

  private bottle(x: number, b: Bottle, fill: number, z: number, big: boolean): void {
    const c = this.c;
    const edge = (h0: number, h1: number, pad: number): number[] => {
      const L: number[] = [];
      const R: number[] = [];
      for (let i = 0; i <= 24; i++) { const h = h0 + ((h1 - h0) * i) / 24; const w = (this.half(b.shape, h) - pad) * z; L.push(x - w, BOT - h * z); R.unshift(x + w, BOT - h * z); }
      const out = [...L];
      for (let i = 0; i < R.length; i += 2) out.push(R[i], R[i + 1]);
      return out;
    };
    const body = edge(0, HMAX, 0);
    this.poly(body, GLASS[b.shape]);
    if (fill > 1) this.poly(edge(0, Math.min(HMAX, fill), 5), WATER[b.shape]);
    if (big && this.sim.pouring) for (let i = 0; i < 6; i++) this.disc(x + Math.sin(i * 2.4) * 30, BOT - ((this.time * 120 + i * 47) % Math.max(20, fill)), 5, 'rgba(255,255,255,.45)');
    this.line(body, INK, 5 * Math.max(0.7, z), true);
    this.box(x - 32 * z, BOT - (HMAX + 14) * z, 64 * z, 16 * z, 6 * z, GLASS[b.shape], INK, 4 * Math.max(0.7, z));
    // Mặt chai: miệng há to dần khi hát
    const fy = BOT - 236 * z;
    const sing = this.sim.pouring && big ? 11 : b.got !== 'cho' && this.sim.playing >= 0 && this.sim.bottles[this.sim.playing] === b ? 13 : 5;
    this.disc(x - 17 * z, fy - 14 * z, 6 * z, INK);
    this.disc(x + 17 * z, fy - 14 * z, 6 * z, INK);
    this.disc(x - 15 * z, fy - 16 * z, 2 * z, '#fff');
    this.disc(x + 19 * z, fy - 16 * z, 2 * z, '#fff');
    c.beginPath();
    c.ellipse(x, fy + 8 * z, 10 * z, sing * z, 0, 0, Math.PI * 2);
    c.fillStyle = INK;
    c.fill();
    if (!big) return;
    // Vạch mẫu: hai bài đầu vẽ đầy đủ, về sau mờ dần thành gạch ngắn ở mép
    const s = this.sim;
    const y = BOT - b.goal;
    const w = this.half(b.shape, b.goal);
    const full = Math.max(0, 1 - s.loop * 0.28);
    this.box(x - w - 26, y - s.tol, 20, s.tol * 2, 4, '#5FBF6A', INK, 3);
    this.box(x + w + 6, y - s.tol, 20, s.tol * 2, 4, '#5FBF6A', INK, 3);
    if (full > 0) { c.globalAlpha = full; c.setLineDash([9, 8]); this.line([x - w, y, x + w, y], '#D8333F', 5); c.setLineDash([]); c.globalAlpha = 1; }
    this.line([x + w + 46, BOT - HMAX, x + w + 46, BOT - Math.min(HMAX, fill)], INK, 3);
    this.text('cột khí', x + w + 54, BOT - HMAX + 24, 16, INK, 'left', 700);
    this.text(`${Math.round((HMAX - fill) / 10)} cm`, x + w + 54, BOT - HMAX + 46, 22, INK, 'left', 800);
  }

  /** Kim so giọng: xem được khi chơi không bật tiếng. */
  private tuner(b: Bottle): void {
    const s = this.sim;
    const want = freqOf(HMAX - b.goal);
    const x = 150;
    this.box(x + 2, 132, 170, 236, 16, '#FFF9EC', INK, 4);
    const Y = (f: number): number => 346 - ((Math.log2(f / 240) / Math.log2(640 / 240)) * 190);
    this.box(x + 98, 152, 18, 200, 8, '#E9DCC4', INK, 3);
    const y = Y(want);
    this.box(x + 88, y - 9, 38, 18, 6, '#5FBF6A', INK, 3);
    this.text(DEG[b.semi] ?? '', x + 48, y, 27, '#2E7D3C', 'center', 800);
    const f = Math.min(640, s.freq);
    if (s.pouring) { const q = Y(f); this.poly([x + 122, q, x + 146, q - 11, x + 146, q + 11], '#D8333F'); this.line([x + 122, q, x + 146, q - 11, x + 146, q + 11], INK, 3, true); }
    this.text(s.pouring ? `${Math.round(f)} Hz` : `cần ${Math.round(want)} Hz`, x + 88, 118, 19, INK, 'center', 800);
  }

  /** Khuông nhỏ ghi những nốt đã rót. */
  private score(): void {
    const s = this.sim;
    const n = s.bottles.length;
    const x0 = 810 - n * 11;
    this.text(s.tune.name, 806, 78, 18, '#fff', 'center', 800, INK);
    s.bottles.forEach((b, i) => {
      const x = x0 + i * 22 + 6;
      const y = 126 - b.semi * 2.4;
      this.disc(x, y, 8, { cho: i === s.i ? '#fff' : 'rgba(255,255,255,.45)', chuan: '#FFD23A', duoc: '#6FD07A', hong: '#8A5A5A' }[b.got], INK, 3);
    });
  }

  private choir(): void {
    const s = this.sim;
    const n = s.bottles.length;
    s.bottles.forEach((b, i) => {
      const x = 480 + (i - (n - 1) / 2) * 74;
      const up = i === s.playing && s.playT > 0;
      this.c.save();
      this.c.translate(0, up ? -18 : 0);
      this.bottle(x, b, b.h, 0.52, false);
      this.c.restore();
      if (up) this.text('♪', x + 20, 230 - s.playT * 40, 40, '#D8333F', 'center', 800, '#fff');
    });
    this.text(s.tune.name, 480, 110, 38, INK, 'center', 800);
  }
}
