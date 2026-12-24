import { View } from '../../shell/view';
import { cell, COLS, ROWS, S, type Tile, type TrungHoaSim, X0, Y0 } from './sim';

const INK = '#2A1F3D';

export class TrungHoaView extends View<TrungHoaSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#F3C9A8';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 9; i++) this.disc(60 + ((i * 263) % 900), 90 + ((i * 151) % 420), 34 + (i % 3) * 16, 'rgba(255,255,255,.16)');
    this.box(X0 - 12, Y0 - 12, COLS * S + 24, ROWS * S + 24, 20, '#5A4478', INK, 5);
    c.save();
    c.beginPath(); c.rect(X0 - 6, Y0 - 6, COLS * S + 12, ROWS * S + 12); c.clip();
    for (let i = 0; i < COLS * ROWS; i++) { const p = cell(i); this.box(p.x - S / 2 + 3, p.y - S / 2 + 3, S - 6, S - 6, 12, 'rgba(255,255,255,.08)'); }
    const on = new Set(s.path);
    const tip = new Set(s.tip);
    if (s.path.length > 1) { const p = s.path.flatMap((i) => { const q = cell(i); return [q.x, q.y]; }); this.line(p, INK, 22); this.line(p, s.sum === 0 ? '#7BE08A' : '#FFE08A', 13); }
    s.tiles.forEach((t, i) => this.tile(t, i, on.has(i), tip.has(i)));
    c.restore();
    if (s.kb) { const p = cell(s.cursor); this.box(p.x - S / 2 + 2, p.y - S / 2 + 2, S - 4, S - 4, 13, 'rgba(0,0,0,0)', '#fff', 5); }
    this.left();
    this.right();
  }

  private tile(t: Tile, i: number, on: boolean, tip: boolean): void {
    const p = cell(i);
    const y = p.y - t.y;
    const n = Math.abs(t.q);
    const r = 21 + n * 2.4 + t.pop * 4;
    const pos = t.q > 0;
    if (on || tip) this.disc(p.x, y, r + 7 + (tip ? Math.sin(this.time * 8) * 2 : 0), tip && !on ? 'rgba(255,224,138,.6)' : 'rgba(255,255,255,.55)');
    if (t.bolt) for (let k = 0; k < 6; k++) { const a = this.time * 3 + k * 1.047; this.line([p.x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), p.x + Math.cos(a + 0.2) * (r + 9), y + Math.sin(a + 0.2) * (r + 9)], '#FFE45A', 4); }
    this.disc(p.x, y, r, pos ? '#F0644B' : '#4A93E6', INK, 4);
    this.disc(p.x - r * 0.35, y - r * 0.4, r * 0.2, 'rgba(255,255,255,.55)');
    this.text(`${pos ? '+' : '−'}${n > 1 ? n : ''}`, p.x, y + 1, n > 1 ? 26 : 34, '#fff', 'center', 800);
    if (t.fuse) { const hot = t.fuse <= 2; this.disc(p.x + 20, y - 20, 13 + (hot ? Math.sin(this.time * 14) * 2 : 0), hot ? '#FFE45A' : '#fff', INK, 3); this.text(String(t.fuse), p.x + 20, y - 19, 17, INK, 'center', 800); }
  }

  /** Cân điện tích: dương kéo một bên, âm kéo bên kia, thăng bằng là nối được. */
  private left(): void {
    const s = this.sim;
    this.box(16, 66, 166, 400, 14, '#FFF7E8', INK, 4);
    this.text('Tổng', 99, 92, 20, INK, 'center', 800);
    const v = s.path.length ? s.sum : 0;
    this.text(v === 0 ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v)}`, 99, 136, 52, !s.path.length ? '#B9AEBE' : v === 0 ? '#2C9A4B' : v > 0 ? '#E0492F' : '#2F74C8', 'center', 800);
    const a = Math.max(-0.42, Math.min(0.42, v * -0.09));
    const y = 218;
    const dx = Math.cos(a) * 54;
    const dy = Math.sin(a) * 54;
    this.poly([99, y, 84, y + 50, 114, y + 50], '#8C7FA0');
    this.line([99, y, 84, y + 50, 114, y + 50], INK, 4, true);
    this.line([99 - dx, y - dy, 99 + dx, y + dy], INK, 9);
    this.disc(99 - dx, y - dy + 12, 15, '#F0644B', INK, 4);
    this.text('+', 99 - dx, y - dy + 13, 22, '#fff', 'center', 800);
    this.disc(99 + dx, y + dy + 12, 15, '#4A93E6', INK, 4);
    this.text('−', 99 + dx, y + dy + 13, 22, '#fff', 'center', 800);
    this.text(s.path.length ? `${s.path.length} ô` : 'kéo để nối', 99, 300, 18, INK, 'center', 700);
    this.text(s.path.length > 1 && v === 0 ? 'Thả tay!' : 'tổng phải bằng 0', 99, 326, 18, s.path.length > 1 && v === 0 ? '#2C9A4B' : INK, 'center', 800);
    this.text('dài hơn', 99, 398, 16, INK, 'center', 700);
    this.text('lãi hơn nhiều', 99, 420, 16, INK, 'center', 700);
  }

  private right(): void {
    const s = this.sim;
    this.box(778, 66, 166, 290, 14, '#FFF7E8', INK, 4);
    this.text('Bàn', 861, 92, 18, INK, 'center', 700);
    this.text(String(s.level), 861, 122, 36, INK, 'center', 800);
    const h = 150;
    this.box(838, 160, 46, h, 12, '#E6DCCB', INK, 4);
    const u = Math.min(1, s.done / s.goal);
    if (u > 0.02) this.box(841, 163 + (h - 6) * (1 - u), 40, (h - 6) * u, 9, u >= 1 ? '#7BE08A' : '#FFC23A');
    this.text(`${s.done} / ${s.goal}`, 861, 334, 20, INK, 'center', 800);
    this.box(778, 372, 166, 68, 14, s.hints ? '#FFE08A' : '#CDBFB4', INK, 4);
    this.text('Gợi ý', 861, 396, 21, INK, 'center', 800);
    this.text(`còn ${s.hints}, phím E`, 861, 420, 15, INK, 'center', 700);
    if (s.level < 3) this.text(s.level < 2 ? 'Kéo qua các ô cạnh nhau, kể cả chéo, sao cho cộng bằng trừ' : 'Ô có số nhỏ ở góc: còn ngần ấy lượt nữa là phóng điện', 480, 514, 21, '#fff', 'center', 800, INK);
  }
}
