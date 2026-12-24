import { View } from '../../shell/view';
import { type DienBaoSim, laneY, LONG, MORSE, ORDER, REEF, type Ship } from './sim';

const INK = '#131C33';
const COL = ['#E86A4F', '#F0B53E', '#5FB7A6', '#C98BD8'];

export class DienBaoView extends View<DienBaoSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#28406E';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 36; i++) this.disc((i * 173) % 960, 56 + ((i * 47) % 52), 1.6 + (i % 3) * 0.6, `rgba(255,255,255,${0.35 + 0.35 * Math.sin(this.time * 2 + i)})`);
    this.disc(812, 86, 26, '#FFF1C4');
    this.disc(822, 80, 22, '#28406E');
    this.box(-20, 118, 1000, 300, 0, '#1E5A7E');
    for (let y = 134; y < 420; y += 22) { const p: number[] = []; for (let x = -20; x <= 980; x += 30) p.push(x, y + Math.sin(x * 0.04 + this.time * 1.6 + y) * 3.5); this.line(p, 'rgba(255,255,255,.13)', 3); }
    // Chùm sáng hải đăng quét ra khi đóng mạch
    if (s.down) { c.globalAlpha = 0.34; this.poly([104, 118, 980, 96, 980, 430], '#FFE98A'); c.globalAlpha = 1; }
    this.reef();
    for (const q of s.ships) this.ship(q);
    this.desk();
  }

  private reef(): void {
    const s = this.sim;
    this.poly([-20, 106, 60, 112, 150, 150, 190, 240, 206, 330, 170, 420, -20, 430], '#4C4560');
    this.line([60, 112, 150, 150, 190, 240, 206, 330, 170, 420], INK, 5);
    for (let i = 0; i < 6; i++) { const y = 138 + i * 48; const x = REEF - 26 + (i % 2) * 14; this.poly([x - 18, y + 14, x - 4, y - 14, x + 6, y - 2, x + 17, y + 14], '#6D6484'); this.line([x - 18, y + 14, x - 4, y - 14, x + 6, y - 2, x + 17, y + 14], INK, 4, true); }
    this.poly([78, 336, 88, 144, 120, 144, 130, 336], '#F3EBDD');
    for (let i = 0; i < 3; i++) this.poly([86 - i * 2.6, 180 + i * 56, 122 + i * 2.6, 180 + i * 56, 124 + i * 2.6, 206 + i * 56, 84 - i * 2.6, 206 + i * 56], '#D9503F');
    this.line([78, 336, 88, 144, 120, 144, 130, 336], INK, 5, true);
    this.box(82, 104, 44, 42, 6, s.down ? '#FFF3A8' : '#8C93A8', INK, 5);
    this.poly([74, 106, 104, 78, 134, 106], '#D9503F');
    this.line([74, 106, 104, 78, 134, 106], INK, 5, true);
    if (s.down) this.disc(104, 124, 26, 'rgba(255,243,168,.6)');
  }

  private code(x: number, y: number, code: string, k: number, col: string, done = 0): number {
    let w = 0;
    for (const ch of code) w += (ch === '-' ? 26 : 10) * k + 6 * k;
    let px = x - (w - 6 * k) / 2;
    [...code].forEach((ch, i) => { const n = (ch === '-' ? 26 : 10) * k; this.box(px, y - 5 * k, n, 10 * k, 5 * k, i < done ? '#FFE98A' : col); px += n + 6 * k; });
    return w;
  }

  private ship(q: Ship): void {
    const s = this.sim;
    const c = this.c;
    const y = laneY(q.lane) + Math.sin(this.time * 2 + q.lane * 2) * 3;
    c.save();
    c.translate(q.x, y);
    if (q.away) c.scale(-1, 1);
    else if (q.x < REEF + 130 && Math.sin(this.time * 14) > 0) this.disc(-8, -4, 46, 'rgba(232,80,63,.35)');
    this.poly([-46, 6, 40, 6, 30, 26, -32, 26], COL[q.col]);
    this.line([-46, 6, 40, 6, 30, 26, -32, 26], INK, 4, true);
    this.box(4, -10, 26, 16, 4, '#F3EBDD', INK, 4);
    this.box(12, -24, 10, 14, 2, INK);
    c.restore();
    if (q.away) { this.text('✓', q.x, y - 34, 26, '#8BF0A6', 'center', 800, INK); return; }
    const on = s.lock === q;
    const wide = Math.max(58, q.word.length * 30 + 22);
    const ch = q.word[q.at];
    this.box(q.x - wide / 2, y - 52, wide, 40, 10, on ? '#FFE98A' : '#FFFBEF', INK, 4);
    [...q.word].forEach((l, i) => this.text(l, q.x + (i - (q.word.length - 1) / 2) * 30, y - 31, 30, i < q.at ? '#B9B2A2' : INK, 'center', 800));
    const mine = !s.lock || on;
    const part = mine && s.code && MORSE[ch].startsWith(s.code) ? s.code.length : 0;
    if (!s.hidden(ch)) this.code(q.x - wide / 2 - 46, y - 32, MORSE[ch], 0.95, '#fff', part);
    else this.text('?', q.x - wide / 2 - 18, y - 31, 24, '#9CC8FF', 'center', 800);
  }

  /** Bàn điện báo: phím, rơ le và bảng mã chạy phía dưới. */
  private desk(): void {
    const s = this.sim;
    this.box(-20, 420, 1000, 140, 0, '#8A5A3C', INK, 5);
    this.box(24, 436, 210, 88, 12, '#5E3B27', INK, 5);
    const y = s.down ? 482 : 472;
    this.line([60, 500, 60, 478], INK, 10);
    this.line([60, 478, 176, y], '#D9B25A', 11);
    this.disc(180, y - 8, 19, '#1C2338', '#fff', 3);
    this.line([176, 510, 176, y + 10], s.down ? '#FFE98A' : '#99A', 5);
    this.box(262, 436, 432, 88, 12, '#F7EFDA', INK, 5);
    const code = s.code + (s.down ? (s.held >= LONG ? '-' : '.') : '');
    if (code) this.code(478, 470, code, 1.7, INK); else this.text(s.last.t > 0 ? s.last.text : 'chạm ngắn • , giữ dài ▬', 478, 470, s.last.t > 0 ? 44 : 23, s.last.t > 0 ? (s.last.ok ? '#2E9E57' : '#CF4632') : '#8B8270', 'center', 800);
    const u = s.down ? Math.min(1, s.held / (LONG * 2)) : 0;
    this.box(286, 500, 384, 13, 6, '#D9CCB0');
    this.box(286, 500, 384 * u, 13, 6, u >= 0.5 ? '#E0793C' : '#4C8FD0');
    this.line([478, 495, 478, 518], INK, 3);
    this.text('tích', 382, 506, 13, u > 0.3 ? '#fff' : INK, 'center', 700);
    this.text('tè', 574, 506, 13, INK, 'center', 700);
    // Sổ tay: ba chữ mới nhất của đợt này
    this.box(714, 436, 222, 88, 12, '#F7EFDA', INK, 5);
    ORDER.slice(Math.max(0, s.know - 3), s.know).forEach((l, i) => { this.text(l, 742, 456 + i * 25, 22, INK, 'center', 800); this.code(826, 456 + i * 25, MORSE[l], 0.95, '#5B4A3A'); if (s.hidden(l)) this.text('✓', 914, 456 + i * 25, 20, '#2E9E57', 'center', 800); });
  }
}
