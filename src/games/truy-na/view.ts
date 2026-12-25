import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { AREA, COLS, HATS, KINDS, type Look, type TruyNaSim } from './sim';

const INK = '#3A2A1E';
const PAINT = ['#E5484D', '#3E8EDE', '#F2B632', '#8B5CD6', '#F08CB4'];

export class TruyNaView extends View<TruyNaSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#7A5638'; c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 9; i++) this.line([-20, i * 66 + 12, 980, i * 66 + 18], 'rgba(0,0,0,.08)', 3);
    this.sheet();
    for (const b of s.bugs) this.bug(b, b.x, b.y, 0.44, b.a, b.ph, b.caught > 0);
    if (s.hinting) { c.setLineDash([10, 9]); c.beginPath(); c.arc(s.hint.x, s.hint.y, s.hint.r * 0.75, 0, TAU); c.strokeStyle = 'rgba(229,72,77,.8)'; c.lineWidth = 4; c.stroke(); c.setLineDash([]); this.text('có người thấy quanh đây', s.hint.x, s.hint.y - s.hint.r * 0.75 - 12, 17, '#C7363B', 'center', 800, '#fff'); }
    this.lens();
    this.poster();
    if (s.phase === 'playing' && s.got < 3) this.text(s.got < 1 ? 'Rê kính chậm lại thì hình mới to. Đúng mặt thì bấm' : 'Phím E đổi kính: 3× nhìn rộng, 6× nhìn kĩ', 560, 494, 20, INK, 'center', 800, '#FBF3DE');
  }

  private sheet(): void {
    this.box(AREA.l - 12, AREA.t - 12, AREA.r - AREA.l + 24, AREA.b - AREA.t + 24, 6, '#FBF3DE', INK, 4);
    for (let y = AREA.t + 16; y < AREA.b; y += 26) this.line([AREA.l, y, AREA.r, y], 'rgba(90,140,200,.18)', 1.6);
    this.disc(330, 420, 46, 'rgba(160,100,50,.10)'); this.disc(330, 420, 38, '#FBF3DE');
    this.box(730, 120, 130, 16, 5, 'rgba(242,182,50,.35)'); this.box(720, 150, 90, 8, 4, 'rgba(60,60,60,.08)');
  }

  /** Vẽ một con ở tỉ lệ `k`; cùng một nét vẽ cho cả hình nhỏ, hình trong kính và tranh truy nã. */
  private bug(b: Look, x: number, y: number, k: number, a: number, ph: number, caught = false): void {
    const c = this.c; const col = PAINT[b.col];
    c.save(); c.translate(x, y); c.scale(k, k); if (Math.cos(a) < 0) c.scale(-1, 1);
    const w = Math.sin(ph) * 3;
    if (b.kind === 0) {
      for (const [i, q] of [[-8, 1], [0, -1], [8, 1]]) { this.line([i, 4, i - 5 + w * q, 15], INK, 2.2); this.line([i, 4, i + 5 - w * q, 15], INK, 2.2); }
      this.disc(-15, 2, 9, col, INK, 2.2); this.disc(-3, 3, 6, col, INK, 2.2); this.disc(10, -1, 9.5, col, INK, 2.2);
      this.line([13, -9, 19, -17], INK, 2); this.line([9, -10, 11, -19], INK, 2);
    } else if (b.kind === 1) {
      for (const i of [-10, 0, 8]) this.line([i, 6, i + w, 15], INK, 2.4);
      c.beginPath(); c.arc(-4, 6, 16, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
      this.line([-4, -10, -4, 6], INK, 2); this.disc(-11, -1, 2.8, INK); this.disc(3, -2, 2.8, INK); this.disc(10, -1, 9.5, '#5A4636', INK, 2.2);
    } else if (b.kind === 2) {
      this.poly([-22, 13, 18, 13, 18, 5, -10, 5], '#E9D2A6'); this.line([-22, 13, 18, 13], INK, 2.2); this.disc(-6, 0, 13, col, INK, 2.2); c.beginPath(); c.arc(-6, 0, 7, 0, 4.6); c.stroke();
      this.box(6, -8, 12, 20, 6, '#E9D2A6', INK, 2.2); this.disc(11, -2, 9, '#E9D2A6', INK, 2.2); this.line([14, -10, 18, -18], INK, 2);
    } else {
      for (const i of [-1, 1]) for (const q of [0, 1, 2]) this.line([-4 + i * 5, 2, -4 + i * (13 + q * 4), -8 + q * 6 + w * 0.5, -4 + i * (18 + q * 4), 13], INK, 2);
      this.disc(-7, 0, 12, col, INK, 2.2); this.disc(10, 0, 9.5, col, INK, 2.2);
    }
    const hx = b.kind === 2 ? 11 : 10; const hy = b.kind === 2 ? -2 : -1;
    this.disc(hx + 3, hy - 1, 2.7, '#fff'); this.disc(hx + 4, hy - 1, 1.5, INK); this.disc(hx - 3, hy - 1, 2.7, '#fff'); this.disc(hx - 2, hy - 1, 1.5, INK);
    if (b.glass) { this.c.lineWidth = 1.8; for (const d of [-3.4, 4]) { c.beginPath(); c.arc(hx + d, hy - 1, 4, 0, TAU); c.fillStyle = 'rgba(120,220,255,.45)'; c.fill(); c.strokeStyle = '#111'; c.stroke(); } this.line([hx - 0.2, hy - 1, hx + 0.8, hy - 1], '#111', 1.6); }
    if (b.ria) this.line([hx - 5, hy + 6.5, hx - 2, hy + 4, hx + 1, hy + 5.4, hx + 4, hy + 4, hx + 7, hy + 6.5], '#111', 2.8);
    if (b.hat === 1) { this.box(hx - 6, hy - 22, 12, 14, 1.5, '#222B3A', '#111', 1.5); this.box(hx - 10, hy - 10, 20, 3.5, 1.5, '#222B3A'); this.box(hx - 6, hy - 13, 12, 2.5, 0, '#E5484D'); }
    else if (b.hat === 2) { c.beginPath(); c.arc(hx, hy - 7, 8, Math.PI, 0); c.closePath(); c.fillStyle = '#2FAE74'; c.fill(); c.strokeStyle = '#111'; c.lineWidth = 1.6; c.stroke(); this.box(hx + 4, hy - 8.5, 12, 3, 1.5, '#1F8A5A', '#111', 1.2); }
    else if (b.hat === 3) { for (let i = 0; i < 5; i++) { const q = (i / 5) * TAU; this.disc(hx - 5 + Math.cos(q) * 4, hy - 11 + Math.sin(q) * 4, 3, '#fff', '#C46', 1); } this.disc(hx - 5, hy - 11, 2.6, '#F2B632'); }
    if (caught) { this.line([-28, -24, 26, -24, 26, 20, -28, 20], INK, 2.5, true); for (let i = -20; i < 26; i += 9) this.line([i, -24, i, 20], INK, 2); }
    c.restore();
  }

  private lens(): void {
    const s = this.sim; const c = this.c; const z = s.zoom; const r = s.lens;
    this.line([s.x + r * 0.72, s.y + r * 0.72, s.x + r * 1.32, s.y + r * 1.32], INK, 24); this.line([s.x + r * 0.74, s.y + r * 0.74, s.x + r * 1.32, s.y + r * 1.32], '#B5702F', 15);
    c.save(); c.beginPath(); c.arc(s.x, s.y, r, 0, TAU); c.clip();
    c.fillStyle = '#FFF9EA'; c.fillRect(s.x - r, s.y - r, r * 2, r * 2);
    for (let y = AREA.t + 16; y < AREA.b; y += 26) { const yy = s.y + (y - s.y) * z; if (Math.abs(yy - s.y) < r) this.line([s.x - r, yy, s.x + r, yy], 'rgba(90,140,200,.22)', 1.6 * z * 0.6); }
    const f = s.field + 18;
    for (const b of s.bugs) if (Math.hypot(b.x - s.x, b.y - s.y) < f) this.bug(b, s.x + (b.x - s.x) * z, s.y + (b.y - s.y) * z, 0.44 * z, b.a, b.ph, b.caught > 0);
    const g = c.createRadialGradient(s.x, s.y, r * 0.7, s.x, s.y, r); g.addColorStop(0, 'rgba(160,200,230,0)'); g.addColorStop(1, 'rgba(110,160,200,.4)'); c.fillStyle = g; c.fillRect(s.x - r, s.y - r, r * 2, r * 2);
    c.beginPath(); c.arc(s.x - r * 0.25, s.y - r * 0.25, r * 0.6, Math.PI * 1.05, Math.PI * 1.4); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 7; c.stroke();
    c.restore();
    c.beginPath(); c.arc(s.x, s.y, r, 0, TAU); c.strokeStyle = INK; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#E3B04B'; c.lineWidth = 7; c.stroke();
    const on = s.aimed(); if (on && s.lift > 0.5 && !on.caught) { const x = s.x + (on.x - s.x) * z; const y = s.y + (on.y - s.y) * z; if (Math.hypot(x - s.x, y - s.y) < r) { c.beginPath(); c.arc(x, y, 15 * z * 0.75, 0, TAU); c.strokeStyle = 'rgba(229,72,77,.7)'; c.lineWidth = 3; c.stroke(); } }
    this.text(`${vn(z, 1)}×`, s.x, s.y + r + 18, 19, '#fff', 'center', 800, INK);
  }

  private poster(): void {
    const s = this.sim; const w = s.want;
    this.box(14, 72, 164, 300, 6, '#F6E2B3', INK, 4); this.disc(96, 80, 6, '#E5484D', INK, 2.5);
    this.text('TRUY NÃ', 96, 104, 26, '#B32A2F', 'center', 800);
    this.box(28, 122, 136, 112, 4, '#FFFBEF', INK, 3); this.bug(w, 92, 188, 2.35, 0, this.time * 2);
    const rows = [`${KINDS[w.kind]} ${COLS[w.col]}`, HATS[w.hat], w.glass ? 'đeo kính' : 'không đeo kính', w.ria ? 'có ria mép' : 'không có ria'];
    rows.forEach((t, i) => this.text(t, 96, 254 + i * 23, 17, INK, 'center', i ? 700 : 800));
    this.bar(26, 346, 140, 14, s.left / s.max, s.left < 6 ? '#E5484D' : '#2FAE74', 'rgba(58,42,30,.25)');
    this.box(14, 386, 164, 74, 10, 'rgba(255,255,255,.9)', INK, 3.5);
    this.text(`Kính ${s.glasses[s.use]}×`, 96, 406, 20, INK, 'center', 800); this.text(`25 : ${s.glasses[s.use]} = ${vn(s.f, 1)} cm`, 96, 430, 17, '#7A5638', 'center', 700); this.text('là tiêu cự', 96, 449, 14, '#7A5638', 'center', 700);
  }
}
