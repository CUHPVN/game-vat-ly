import { TAU, View } from '../../shell/view';
import { type DoKimLoaiSim, type ItemKind, SAND } from './sim';

const INK = '#23303B';

export class DoKimLoaiView extends View<DoKimLoaiSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#F2D79B';
    c.fillRect(-20, -20, 1000, 600);
    for (let i = 0; i < 90; i++) this.disc((i * 173) % 960, 70 + ((i * 97) % 340), 2 + (i % 3), i % 2 ? '#E3C27E' : '#FBE8BC');
    for (const [x, y, k] of [[150, 340, 0], [760, 356, 1], [430, 210, 2], [880, 190, 0], [250, 160, 1]]) this.decor(x, y, k);
    for (const h of s.holes) { this.c.beginPath(); this.c.ellipse(h.x, h.y + 6, 21, 11, 0, 0, TAU); this.c.fillStyle = '#B98F52'; this.c.fill(); this.c.strokeStyle = '#8A6636'; this.c.lineWidth = 3; this.c.stroke(); }
    this.sea();
    for (const q of s.crabs) this.crab(q.x, q.y, q.vx !== 0);
    this.sweep();
    this.hero();
    this.panel();
  }

  private decor(x: number, y: number, k: number): void {
    if (k === 0) { this.line([x, y, x + 26, y - 6, x + 48, y + 3], '#A97B4C', 10); this.line([x + 26, y - 6, x + 34, y - 20], '#A97B4C', 6); } else if (k === 1) { this.disc(x, y, 13, '#F6B7A3', INK, 3); for (let i = -2; i <= 2; i++) this.line([x, y + 9, x + i * 5, y - 9], INK, 2); } else { this.disc(x, y, 20, '#B7A98F', INK, 3); this.disc(x + 22, y + 7, 13, '#C9BDA6', INK, 3); }
  }

  private sea(): void {
    const s = this.sim;
    const c = this.c;
    const edge = (off: number): number[] => { const p: number[] = []; for (let x = -20; x <= 980; x += 24) p.push(x, s.tide + off + Math.sin(x * 0.02 + this.time * 1.3) * 7 + Math.sin(this.time * 0.9) * 5); return p; };
    this.poly([-20, -20, ...edge(16), 980, -20], 'rgba(196,160,98,.55)');
    this.poly([-20, -20, ...edge(4), 980, -20], '#FFFFFF');
    this.poly([-20, -20, ...edge(-5), 980, -20], '#4FC0CF');
    this.poly([-20, -20, ...edge(-36), 980, -20], '#2C9DB8');
    c.globalAlpha = 0.5;
    for (let i = 0; i < 9; i++) { const y = 60 + i * 38; if (y < s.tide - 30) this.line([60 + ((i * 211) % 800), y, 110 + ((i * 211) % 800), y], '#fff', 4); }
    c.globalAlpha = 1;
  }

  private crab(x: number, y: number, run: boolean): void {
    const k = run ? Math.sin(this.time * 24) * 3 : 0;
    for (const d of [-1, 1]) { this.line([x + d * 9, y + 5, x + d * 19, y + 11 + k], INK, 4); this.line([x + d * 9, y + 1, x + d * 20, y + 3 - k], INK, 4); this.line([x + d * 9, y - 5, x + d * 18, y - 14], '#D9452F', 5); this.disc(x + d * 19, y - 17, 6, '#F0603E', INK, 2.5); }
    this.c.beginPath(); this.c.ellipse(x, y, 14, 10, 0, 0, TAU); this.c.fillStyle = '#F0603E'; this.c.fill(); this.c.strokeStyle = INK; this.c.lineWidth = 3; this.c.stroke();
    this.disc(x - 4, y - 10, 3, '#fff', INK, 2); this.disc(x + 4, y - 10, 3, '#fff', INK, 2);
  }

  /** Cuộn dây và vùng nghe: đỏ gỉ là sắt, vàng là vàng bạc. */
  private sweep(): void {
    const s = this.sim;
    const k = Math.min(1, Math.abs(s.signal));
    const col = s.signal > 0.05 ? '255,196,32' : s.signal < -0.05 ? '196,72,40' : '90,130,150';
    this.disc(s.x, s.y, s.coil * 0.62, `rgba(${col},${0.12 + k * 0.25})`, `rgba(${col},.75)`, 3);
    for (let i = 0; i < 3; i++) { const u = (this.time * (0.6 + k * 2) + i / 3) % 1; this.disc(s.x, s.y, 14 + u * s.coil * 0.6, 'rgba(0,0,0,0)', `rgba(${col},${(1 - u) * (0.25 + k)})`, 3); }
    this.c.beginPath(); this.c.ellipse(s.x, s.y + 3, 18, 10, 0, 0, TAU); this.c.strokeStyle = INK; this.c.lineWidth = 9; this.c.stroke(); this.c.strokeStyle = '#E8752E'; this.c.lineWidth = 4.5; this.c.stroke();
    if (s.dig > 0) { this.c.beginPath(); this.c.arc(s.x, s.y, 32, -Math.PI / 2, -Math.PI / 2 + TAU * s.dig); this.c.strokeStyle = '#2FAE6B'; this.c.lineWidth = 8; this.c.stroke(); }
  }

  private hero(): void {
    const s = this.sim;
    const x = s.x + 34; const y = s.y - 26 + (s.digging ? Math.sin(this.time * 24) * 3 : 0);
    this.line([s.x + 4, s.y, x - 4, y + 2], INK, 6); this.line([s.x + 4, s.y, x - 4, y + 2], '#8C98A4', 3);
    this.box(x - 12, y + 14, 10, 15, 4, '#F6C9A0', INK, 3); this.box(x + 3, y + 14, 10, 15, 4, '#F6C9A0', INK, 3);
    this.box(x - 14, y - 5, 28, 24, 9, '#2F86C9', INK, 3.5);
    this.disc(x, y - 17, 14, '#F6C9A0', INK, 3.5);
    this.box(x - 19, y - 27, 38, 8, 4, '#F2C14E', INK, 3); this.box(x - 11, y - 38, 22, 13, 5, '#F2C14E', INK, 3);
    this.disc(x - 5, y - 15, 2, INK); this.disc(x + 4, y - 15, 2, INK);
    this.line([x - 14, y - 18, x - 16, y - 8], '#23303B', 5);
    if (s.stun > 0) this.text('✶ ✶', x, y - 50 + Math.sin(this.time * 14) * 3, 22, '#F0603E', 'center', 800, '#fff');
    if (s.found) { const k = Math.min(1, (1.3 - s.found.life) * 5); this.item(s.found.kind, s.x - 4, s.y - 40 * k - 4, 1.2); }
  }

  private item(kind: ItemKind, x: number, y: number, k: number): void {
    const c = this.c;
    c.save(); c.translate(x, y); c.scale(k, k);
    if (kind === 'bac') { this.disc(0, 0, 15, '#D8DEE6', INK, 3); this.text('★', 0, 1, 17, '#8C98A4'); } else if (kind === 'nhan') { this.disc(0, 4, 12, 'rgba(0,0,0,0)', INK, 10); this.disc(0, 4, 12, 'rgba(0,0,0,0)', '#F7C531', 5); this.poly([-8, -10, 0, -20, 8, -10, 0, -3], '#7FE0F5'); } else if (kind === 'dongho') { this.box(-6, -26, 12, 52, 3, '#A9713C', INK, 3); this.disc(0, 0, 15, '#F7C531', INK, 3); this.disc(0, 0, 10, '#fff'); this.line([0, -6, 0, 0, 5, 2], INK, 3); } else if (kind === 'vuong') { this.poly([-24, 12, -28, -14, -12, -1, 0, -20, 12, -1, 28, -14, 24, 12], '#F7C531'); this.line([-24, 12, -28, -14, -12, -1, 0, -20, 12, -1, 28, -14, 24, 12], INK, 3.5, true); this.disc(0, 4, 4, '#E5484D'); } else if (kind === 'lon') { this.box(-9, -16, 18, 32, 4, '#C8D2DB', INK, 3); this.box(-9, -6, 18, 12, 0, '#E5484D'); } else if (kind === 'dinh') { this.line([-12, 12, 10, -10], INK, 8); this.line([-12, 12, 10, -10], '#9B5A3C', 4); this.line([4, -16, 16, -4], INK, 7); } else if (kind === 'nap') this.disc(0, 0, 13, '#9B5A3C', INK, 4); else { this.line([0, -22, 0, 18], INK, 9); this.line([-20, 4, -10, 18, 0, 21, 10, 18, 20, 4], INK, 9); this.line([-11, -12, 11, -12], INK, 7); this.line([0, -20, 0, 17], '#9B5A3C', 4); }
    c.restore();
  }

  private panel(): void {
    const s = this.sim;
    this.box(-20, 422, 1000, 140, 0, '#2C3A47', INK, 5);
    // Dao động kí: nét nhạt là lúc không có kim loại, nét sáng là lúc này
    this.box(22, 434, 400, 92, 10, '#0F2A24', '#0A1712', 4);
    const wave = (k: number, ph: number): number[] => { const p: number[] = []; for (let x = 0; x <= 384; x += 4) p.push(30 + x, 480 + Math.sin(x * 0.075 * k + ph) * 30); return p; };
    this.line(wave(1, 0), 'rgba(120,200,170,.4)', 3);
    this.line(wave(1 + s.signal * 0.42, 0), s.signal < -0.05 ? '#FF9A6B' : s.signal > 0.05 ? '#FFD84A' : '#5EF0B4', 4);
    // Đồng hồ kim: trái là sắt, phải là vàng bạc
    const cx = 610; const cy = 518;
    this.disc(cx, cy, 86, '#F6EFDC', INK, 5);
    this.box(cx - 100, cy + 8, 200, 60, 0, '#2C3A47');
    const c = this.c;
    c.beginPath(); c.arc(cx, cy, 68, Math.PI * 1.08, Math.PI * 1.44); c.strokeStyle = '#C4482A'; c.lineWidth = 15; c.stroke();
    c.beginPath(); c.arc(cx, cy, 68, Math.PI * 1.56, Math.PI * 1.92); c.strokeStyle = '#F2B51F'; c.lineWidth = 15; c.stroke();
    const a = -Math.PI / 2 + Math.max(-1.25, Math.min(1.25, s.signal * 1.3)) + Math.sin(this.time * 30) * 0.02;
    this.line([cx, cy, cx + Math.cos(a) * 70, cy + Math.sin(a) * 70], INK, 6);
    this.disc(cx, cy, 9, INK);
    this.text('sắt', cx - 104, 470, 18, '#FFB59A', 'right', 800);
    this.text('vàng, bạc, nhôm', cx + 100, 470, 18, '#FFE08A', 'left', 800);
    this.text(`${s.shift > 0 ? '+' : ''}${s.shift} Hz`, cx + 100, 500, 24, '#fff', 'left', 800);
    if (s.day === 1 && s.bag < 2 && s.phase === 'playing') this.text(s.signal > 0.45 ? 'Đứng yên và GIỮ để đào!' : s.signal > 0.06 ? 'Tiếng cao, kim lệch phải: vào gần nữa' : s.signal < -0.06 ? 'Tiếng trầm, kim lệch trái: sắt vụn, bỏ qua' : 'Rê đi khắp bãi mà nghe', 480, SAND.y1 - 4, 22, '#fff', 'center', 800, INK);
  }
}
