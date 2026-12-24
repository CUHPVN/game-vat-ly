import { TAU, View } from '../../shell/view';
import { type NamGiaySim, PARTS } from './sim';

const INK = '#1E2430';
const SCR = { x: 150, y: 104, w: 660, h: 350 };
const GLOW = '#6CF0A0';

export class NamGiayView extends View<NamGiaySim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const hue = ['#F2B84B', '#EF7F5B', '#7FB4E8', '#8FCB7D', '#C79BE0'][(s.n + (s.stage === 'xong' && s.ok ? 4 : 0)) % 5];
    c.fillStyle = hue;
    c.fillRect(-20, -20, 1000, 580);
    c.save();
    c.translate(480, 280);
    c.rotate(this.time * 0.12);
    for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); this.poly([0, 0, 800, -100, 800, 100], 'rgba(255,255,255,.13)'); }
    c.restore();
    // Vỏ dao động kí
    this.box(SCR.x - 34, SCR.y - 36, SCR.w + 68, SCR.h + 78, 26, '#F4F0E4', INK, 6);
    this.box(SCR.x, SCR.y, SCR.w, SCR.h, 14, '#12302B', INK, 5);
    c.save();
    c.beginPath(); c.rect(SCR.x + 3, SCR.y + 3, SCR.w - 6, SCR.h - 6); c.clip();
    for (let x = 0; x <= 10; x++) this.line([SCR.x + x * 66, SCR.y, SCR.x + x * 66, SCR.y + SCR.h], 'rgba(108,240,160,.13)', 2);
    for (let y = 0; y <= 6; y++) this.line([SCR.x, SCR.y + y * 58, SCR.x + SCR.w, SCR.y + y * 58], 'rgba(108,240,160,.13)', 2);
    if (s.stage !== 'hô') this.play();
    c.restore();
    for (let i = 0; i < 3; i++) this.disc(SCR.x + 28 + i * 44, SCR.y + SCR.h + 21, 11, ['#EF5B5B', '#FFCF4A', '#5BB8EF'][i], INK, 4);
    const u = Math.max(0, s.left / s.span);
    this.bar(330, SCR.y + SCR.h + 13, 460, 17, u, u < 0.3 ? '#EF5B5B' : '#4CB56A', INK);
    if (s.stage === 'hô') {
      const k = Math.min(1, Math.max(0, (1 - s.wait) * 3 + 0.4));
      this.text(s.name, 480, 262, 60 * k, '#fff', 'center', 800, INK);
      this.text(this.tip(), 480, 334, 24, GLOW, 'center', 700, INK);
    } else this.text(s.name, 480, 88, 26, INK, 'center', 800);
  }

  private tip(): string {
    return { dinh: 'bấm khi chấm sáng lên cao nhất', tu: 'giữ rồi nhả trong vùng xanh', khop: 'rê ngang để đổi tần số', chon: 'bấm đúng kí hiệu', dem: 'bấm đúng con số', du: 'bấm khi người đu tới biên trái', bat: 'rê ngang, né hạt dương', cong: 'rê ngang tìm chỗ vọt cao nhất', can: 'rê hai bên để kéo kim lại', nhieu: 'bấm hết các đốm đỏ' }[this.sim.mini];
  }

  private play(): void {
    const s = this.sim;
    const c = this.c;
    const cy = SCR.y + SCR.h / 2;
    const wave = (f: (x: number) => number, col: string, w = 4): void => { const p: number[] = []; for (let x = 0; x <= SCR.w; x += 5) p.push(SCR.x + x, cy - f(x)); this.line(p, col, w); };
    switch (s.mini) {
      case 'dinh': {
        const ph = s.a + s.clock * s.b;
        wave((x) => Math.sin(ph + (x - 330) * 0.013) * 120, 'rgba(108,240,160,.45)');
        this.line([SCR.x, cy - 104, SCR.x + SCR.w, cy - 104], '#FFCF4A', 3);
        this.disc(480, cy - s.spot() * 120, 17, s.spot() > 0.86 ? '#FFCF4A' : '#fff', GLOW, 5);
        break;
      }
      case 'tu': {
        const x = 390;
        const h = 270;
        const y0 = cy + 135;
        this.box(x, cy - 135, 180, h, 12, '#0B1F1C', '#fff', 5);
        this.box(x + 3, y0 - (s.goal + s.b) * h, 174, s.b * h, 0, 'rgba(94,227,120,.55)');
        this.box(x + 3, cy - 132, 174, (1 - s.goal - s.b) * h - 3, 6, 'rgba(239,91,91,.35)');
        const q = Math.min(1, s.a);
        this.box(x + 16, y0 - q * h, 148, q * h, 6, '#6CC8FF');
        const n = Math.floor(q * 12);
        for (let i = 0; i < n; i++) { this.text('+', x - 26, y0 - 14 - i * 21, 22, '#FF8A7A', 'center', 800); this.text('−', x + 206, y0 - 14 - i * 21, 22, '#7DC0FF', 'center', 800); }
        break;
      }
      case 'khop': {
        const f = (k: number) => (x: number): number => Math.sin(x * 0.0095 * k + this.time * 2) * 76;
        wave(f(s.goal), '#FFCF4A', 12);
        wave(f(s.a), s.k > 0 ? '#fff' : GLOW, 5);
        this.knob((s.a - 0.6) / 4.8);
        break;
      }
      case 'chon': for (const p of s.list) { const hot = Math.hypot(p.x - s.cx, p.y - s.cy) < 66; this.box(p.x - 62, p.y - 62, 124, 124, 16, s.stage === 'xong' && p.i === s.goal ? '#FFCF4A' : hot ? '#fff' : '#E4F2E6', INK, 5); this.part(p.i, p.x, p.y); if (s.stage === 'xong') this.text(PARTS[p.i], p.x, p.y + 84, 19, '#fff', 'center', 800, INK); } break;
      case 'dem': {
        const p: number[] = [];
        for (let x = 0; x <= SCR.w; x += 4) p.push(SCR.x + x, 232 - Math.sin((x / SCR.w) * TAU * s.goal) * 82);
        this.line(p, GLOW, 5);
        for (const q of s.list) { const hot = Math.hypot(q.x - s.cx, q.y - s.cy) < 66; this.box(q.x - 44, q.y - 64, 88, 76, 14, s.stage === 'xong' && q.i === s.goal ? '#FFCF4A' : hot ? '#fff' : '#E4F2E6', INK, 5); this.text(String(q.i), q.x, q.y - 25, 44, INK, 'center', 800); }
        break;
      }
      case 'du': {
        const th = Math.cos(s.clock * s.b) * (0.3 + s.a * 0.6);
        const x = 480 + Math.sin(th) * 230;
        const y = SCR.y + 24 + Math.cos(th) * 230;
        this.box(SCR.x + 60, SCR.y + 40, 130, 270, 10, 'rgba(255,207,74,.22)');
        this.text('đẩy ở đây', SCR.x + 125, SCR.y + 60, 20, '#FFCF4A', 'center', 800);
        this.line([480, SCR.y + 24, x, y], '#fff', 5);
        c.save(); c.translate(x, y); c.rotate(-th);
        this.box(-34, 0, 68, 12, 4, '#C98A4A', INK, 4);
        this.box(-14, -40, 28, 40, 10, '#6CC8FF', INK, 4); this.disc(0, -56, 19, '#FFD9B0', INK, 4); this.disc(-5, -58, 2.5, INK); this.disc(7, -58, 2.5, INK);
        c.restore();
        for (let i = 0; i < s.goal; i++) this.disc(720 + i * 32, SCR.y + 40, 11, i < s.k ? '#FFCF4A' : '#2D5148', INK, 4);
        break;
      }
      case 'bat': {
        for (const p of s.list) if (!p.on && p.y > 60) { this.disc(p.x, p.y, 22, p.i ? '#FF6B5E' : '#5BB0FF', '#fff', 4); this.text(p.i ? '+' : '−', p.x, p.y + 1, 32, '#fff', 'center', 800); }
        this.poly([s.a - 62, 414, s.a + 62, 414, s.a + 46, 450, s.a - 46, 450], '#FFCF4A');
        this.line([s.a - 62, 414, s.a - 46, 450, s.a + 46, 450, s.a + 62, 414], '#fff', 5);
        break;
      }
      case 'cong': {
        const h = s.peak(s.a) * 145;
        const p: number[] = [];
        for (let x = 0; x <= SCR.w; x += 3) p.push(SCR.x + x, cy + 4 - Math.sin(x * 0.11 + this.time * 9) * h);
        this.line(p, h > 120 ? '#FFCF4A' : GLOW, 4);
        this.knob((s.a - 170) / 620);
        break;
      }
      case 'can': {
        const a = Math.max(-1.1, Math.min(1.1, s.a)) * 0.95;
        c.beginPath(); c.arc(480, SCR.y + 316, 236, -Math.PI / 2 - 1, -Math.PI / 2 + 1); c.strokeStyle = '#EF5B5B'; c.lineWidth = 20; c.stroke();
        c.beginPath(); c.arc(480, SCR.y + 316, 236, -Math.PI / 2 - 0.62, -Math.PI / 2 + 0.62); c.strokeStyle = '#5EE378'; c.lineWidth = 20; c.stroke();
        this.line([480, SCR.y + 316, 480 + Math.sin(a) * 226, SCR.y + 316 - Math.cos(a) * 226], '#fff', 9);
        this.disc(480, SCR.y + 316, 22, '#FFCF4A', INK, 5);
        this.text('G', 480, SCR.y + 317, 24, INK, 'center', 800);
        break;
      }
      case 'nhieu': {
        const left = s.list.filter((p) => p.on);
        wave((x) => Math.sin(x * 0.03 + this.time * 5) * 60 + left.reduce((q, p) => q + (Math.abs(SCR.x + x - p.x) < 40 ? Math.sin(x * 2.3 + this.time * 60) * 46 : 0), 0), GLOW, 4);
        for (const p of left) { const r = 27 + Math.sin(this.time * 12 + p.i) * 3; const q: number[] = []; for (let i = 0; i < 16; i++) { const a = (i * TAU) / 16 + this.time * 3; const w = i % 2 ? r * 0.6 : r; q.push(p.x + Math.cos(a) * w, p.y + Math.sin(a) * w); } this.poly(q, '#FF6B5E'); this.line(q, '#fff', 3, true); }
        break;
      }
    }
    if (s.stage === 'làm' && !['chon', 'dem', 'dinh', 'tu', 'du'].includes(s.mini)) this.disc(s.cx, s.cy, 7, 'rgba(255,255,255,.85)', INK, 3);
  }

  private knob(u: number): void {
    const y = SCR.y + SCR.h - 26;
    this.line([170, y, 790, y], '#fff', 6);
    this.disc(170 + Math.max(0, Math.min(1, u)) * 620, y, 17, '#FFCF4A', INK, 5);
  }

  /** Kí hiệu mạch điện theo sách giáo khoa. */
  private part(i: number, x: number, y: number): void {
    const c = this.c;
    const w = 5;
    if (i === 0) { this.line([x - 50, y, x - 28, y], INK, w); this.line([x + 28, y, x + 50, y], INK, w); this.box(x - 28, y - 12, 56, 24, 2, '#fff', INK, w); }
    if (i === 1) { this.line([x - 50, y, x - 8, y], INK, w); this.line([x + 8, y, x + 50, y], INK, w); this.line([x - 8, y - 26, x - 8, y + 26], INK, w + 1); this.line([x + 8, y - 26, x + 8, y + 26], INK, w + 1); }
    if (i === 2) { this.line([x - 50, y, x - 32, y], INK, w); this.line([x + 32, y, x + 50, y], INK, w); c.beginPath(); for (let k = 0; k < 4; k++) c.arc(x - 24 + k * 16, y, 8, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = w; c.stroke(); }
    if (i === 3) { this.line([x - 50, y, x - 22, y], INK, w); this.line([x + 22, y, x + 50, y], INK, w); this.disc(x, y, 22, '#fff', INK, w); this.line([x - 15, y - 15, x + 15, y + 15], INK, w); this.line([x + 15, y - 15, x - 15, y + 15], INK, w); }
    if (i === 4) { this.line([x - 50, y, x - 7, y], INK, w); this.line([x + 7, y, x + 50, y], INK, w); this.line([x - 7, y - 28, x - 7, y + 28], INK, w); this.line([x + 7, y - 14, x + 7, y + 14], INK, w + 5); this.text('+', x - 24, y - 24, 22, INK, 'center', 800); this.text('−', x + 24, y - 24, 22, INK, 'center', 800); }
  }
}
