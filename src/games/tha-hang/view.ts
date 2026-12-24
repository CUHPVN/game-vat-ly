import { TAU, View } from '../../shell/view';
import { G, SEA, type Site, type ThaHangSim } from './sim';

const INK = '#1D2B3A';

export class ThaHangView extends View<ThaHangSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    this.camX = s.x - 210;
    const sky = c.createLinearGradient(0, 0, 0, 470);
    sky.addColorStop(0, '#7FA9C6'); sky.addColorStop(1, '#DCE9EC');
    c.fillStyle = sky; c.fillRect(-20, -20, 1000, 600);
    this.heights();
    const wrap = (v: number, w: number): number => ((v % w) + w) % w;
    for (let i = 0; i < 5; i++) this.cloud(wrap(i * 280 - this.camX * 0.12, 1300) - 140, 96 + (i % 3) * 38, 0.8 + (i % 2) * 0.4);
    for (let i = 0; i < 7; i++) { const x = wrap(i * 230 - this.camX * 0.3, 1610) - 230; this.poly([x - 150, 474, x, 372 + (i % 3) * 22, x + 160, 474], '#9DBFB4'); }
    c.save(); c.translate(-this.camX, 0);
    for (const p of s.poles) this.pole(p.x, p.h);
    for (const q of s.sites) this.site(q);
    this.sea();
    for (const q of s.crates) if (!q.got) this.balloon(q.x, q.y + Math.sin(this.time * 2 + q.x) * 5);
    for (const b of s.birds) this.bird(b.x, b.y, b.ph);
    this.path();
    for (const p of s.packs) this.pack(p.x, p.y);
    this.plane();
    c.restore();
    if (s.phase === 'playing' && s.helped < 4) this.text(s.helped < 2 ? 'Bấm để thả. Thùng hàng vẫn lao tới trước, nên thả sớm một chút' : 'Rê lên cao được nhân điểm, xuống thấp thì dễ trúng', 480, 520, 20, '#fff', 'center', 800, INK);
  }

  private heights(): void {
    const s = this.sim;
    const rows: [number, number, string][] = [[62, 170, '×3'], [170, 270, '×2'], [270, 392, '×1']];
    rows.forEach(([a, b, t], i) => { const on = s.highOf(s.y) === 3 - i; this.box(-20, a, 1000, b - a, 0, on ? 'rgba(255,255,255,.17)' : i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,0)'); this.text(t, 930, (a + b) / 2, on ? 27 : 20, on ? '#E8703A' : 'rgba(29,43,58,.4)', 'center', 800); });
  }

  private cloud(x: number, y: number, z: number): void { for (const [dx, dy, r] of [[0, 0, 24], [26, 5, 18], [-26, 6, 17], [10, -11, 18]]) this.disc(x + dx * z, y + dy * z, r * z, 'rgba(255,255,255,.75)'); }

  private sea(): void {
    const a = this.camX - 20;
    const p = [a, 580]; for (let x = 0; x <= 1000; x += 25) p.push(a + x, SEA + Math.sin((a + x) * 0.03 + this.time * 2.2) * 4); p.push(a + 1000, 580);
    this.poly(p, '#8A7A58');
    for (let i = 0; i < 9; i++) { const x = Math.floor(a / 120) * 120 + i * 120; this.line([x, SEA + 24, x + 34, SEA + 24], '#A3926B', 4); this.line([x + 60, SEA + 48, x + 84, SEA + 48], '#A3926B', 4); }
  }

  private site(q: Site): void {
    const { x } = q;
    const y = q.top;
    const bob = q.kind === 'nha' ? 0 : Math.sin(this.time * 2.4 + q.ph) * 3;
    if (q.kind === 'nha') {
      this.box(x - 34, y + 26, 68, 60, 3, '#E9D8B4', INK, 4);
      this.poly([x - 54, y + 30, x - 30, y, x + 30, y, x + 54, y + 30], '#C4553B'); this.line([x - 54, y + 30, x - 30, y, x + 30, y, x + 54, y + 30], INK, 4, true);
      if (!q.done) { this.folk(x - 13, y - 13, '#4E86C6', 0); this.folk(x + 13, y - 13, '#E2A23B', 1); }
    } else if (q.kind === 'be') {
      for (let i = -2; i <= 2; i++) this.box(x + i * 15 - 8, y + 4 + bob, 16, 13, 5, '#B98A4E', INK, 3);
      if (!q.done) this.folk(x, y - 9 + bob, '#5EA06A', 0);
    } else {
      this.poly([x - 44, y + bob, x + 44, y + bob, x + 28, y + 20 + bob, x - 28, y + 20 + bob], '#7B5236'); this.line([x - 44, y + bob, x + 44, y + bob, x + 28, y + 20 + bob, x - 28, y + 20 + bob], INK, 4, true);
      if (!q.done) { this.folk(x - 10, y - 12 + bob, '#C6558B', 0); this.folk(x + 14, y - 12 + bob, '#4E86C6', 1); }
      const k = Math.sign(q.v); this.line([x + k * 56, y - 8, x + k * 72, y - 8], '#fff', 4); this.poly([x + k * 70, y - 15, x + k * 82, y - 8, x + k * 70, y - 1], '#fff');
    }
    if (q.done) { this.pack(x, y - 10 + bob); this.text('✓', x, y - 42, 28, '#1E9E5A', 'center', 800, '#fff'); } else if (!q.missed) { const b = Math.sin(this.time * 6) * 4; this.poly([x - 9, y - 60 + b, x + 9, y - 60 + b, x, y - 46 + b], '#E8703A'); }
  }

  private folk(x: number, y: number, col: string, i: number): void {
    const w = Math.sin(this.time * 9 + i * 2) * 6;
    this.box(x - 7, y - 2, 14, 16, 5, col, INK, 3); this.line([x - 6, y + 2, x - 13, y - 9 + w], INK, 4); this.line([x + 6, y + 2, x + 13, y - 9 - w], INK, 4); this.disc(x, y - 9, 7.5, '#F6CFA6', INK, 3);
  }

  private pole(x: number, h: number): void {
    this.line([x, SEA + 10, x, SEA - h], INK, 11); this.line([x, SEA + 10, x, SEA - h], '#8C6A48', 6);
    for (const k of [0, 22]) { this.line([x - 26, SEA - h + 10 + k, x + 26, SEA - h + 10 + k], INK, 7); this.disc(x - 24, SEA - h + 4 + k, 4, '#CDE7F0', INK, 2); this.disc(x + 24, SEA - h + 4 + k, 4, '#CDE7F0', INK, 2); }
  }

  private bird(x: number, y: number, ph: number): void { const w = Math.sin(this.time * 8 + ph) * 11; this.line([x - 18, y - w, x, y, x + 18, y - w], INK, 7); this.line([x - 18, y - w, x, y, x + 18, y - w], '#fff', 4); this.line([x, y, x - 10, y + 2], '#F2A03B', 4); }

  private balloon(x: number, y: number): void { this.line([x, y, x, y + 26], INK, 2.5); this.disc(x, y - 8, 17, '#F06A8A', INK, 4); this.disc(x - 6, y - 14, 4, 'rgba(255,255,255,.7)'); this.pack(x, y + 32); }

  private pack(x: number, y: number): void { this.box(x - 12, y - 10, 24, 20, 4, '#D9A45B', INK, 3.5); this.line([x, y - 10, x, y + 10], '#E5484D', 5); this.line([x - 12, y, x + 12, y], '#E5484D', 5); }

  /** Đường rơi tính trước: nửa parabol. */
  private path(): void {
    const s = this.sim;
    const t = s.fallTime(s.y + 22, SEA);
    const show = s.helped < 3 ? 1 : s.sight;
    for (let i = 1; i <= 16; i++) { const k = (i / 16) * t; if (i / 16 > show) break; this.disc(s.x + s.v * k, s.y + 22 + 0.5 * G * k * k, 4, 'rgba(255,255,255,.95)', 'rgba(29,43,58,.5)', 1.5); }
  }

  private plane(): void {
    const s = this.sim;
    const c = this.c;
    if (s.safe > 0 && Math.floor(this.time * 12) % 2) return;
    c.save(); c.translate(s.x, s.y + Math.sin(this.time * 5) * 2);
    this.poly([-46, -4, -62, -30, -46, -30, -28, -6], '#E8703A'); this.line([-46, -4, -62, -30, -46, -30, -28, -6], INK, 4, true);
    c.beginPath(); c.ellipse(0, 0, 46, 17, 0, 0, TAU); c.fillStyle = '#FFF6E2'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    this.box(-34, 2, 66, 6, 3, '#E8703A');
    this.box(12, -18, 20, 14, 6, '#8FD3F0', INK, 3.5);
    this.box(-20, -30, 44, 8, 4, '#E8703A', INK, 3.5); this.line([-10, -23, -10, -12], INK, 3); this.line([14, -23, 14, -14], INK, 3);
    const r = Math.sin(this.time * 50) * 20; this.line([48, -r, 48, r], INK, 5); this.disc(48, 0, 5, '#E8703A', INK, 3);
    c.restore();
  }
}
