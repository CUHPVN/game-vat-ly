import { clamp, vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type Bug, COLS, CW, cx, cy, DEV, type Dev, type DK, HOME, PAL, palX, RH, ROWS, type VuonDienSim, X0, Y0 } from './sim';

const INK = '#26331F';
const COL: Record<DK, string> = { bep: '#F0683C', den: '#FFD84D', binh: '#59C3B0', rao: '#8E7BE8', pin: '#F4F1E4' };

export class VuonDienView extends View<VuonDienSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#7FB65A';
    c.fillRect(-20, -20, 1000, 580);
    for (let r = 0; r < ROWS; r++) this.lane(r);
    this.house();
    if (s.hover.r >= 0 && s.phase === 'playing') this.ghost();
    for (const d of s.devs) this.dev(d);
    for (const q of s.shots) this.shot(q);
    for (const b of [...s.bugs].sort((a, b) => a.row - b.row)) this.bug(b);
    this.palette();
    if (s.rest > 0) {
      this.text(s.wave === 0 ? `Sâu tới sau ${Math.ceil(s.rest)} giây` : `Đợt ${s.wave + 1} sau ${Math.ceil(s.rest)} giây`, 860, 64, 18, '#fff', 'center', 800, INK);
      if (s.wave === 0) this.text(s.devs.length === 0 ? 'Chọn Bếp ở dưới rồi bấm vào một luống' : 'Mỗi luống một máy trước, có xu thì thêm pin', 500, 64, 21, '#fff', 'center', 800, INK);
    }
  }

  private lane(r: number): void {
    const s = this.sim;
    const y = Y0 + r * RH;
    this.box(X0 - 10, y + 3, 800, RH - 6, 10, r % 2 ? '#8A5F3C' : '#946843');
    for (let i = 0; i < 9; i++) this.line([X0 + 6 + i * 92, y + 14 + ((i * 7) % 9), X0 + 40 + i * 92, y + 14 + ((i * 7) % 9)], 'rgba(60,34,18,.25)', 4);
    for (let q = 0; q < COLS; q++) this.box(X0 + q * CW + 4, y + 7, CW - 8, RH - 14, 9, 'rgba(255,235,200,.09)');
    // Dây đồng nối tiếp cả luống, dòng chạy nhanh chậm theo I
    const I = s.I(r);
    const wy = y + RH - 13;
    this.line([HOME, wy, X0 + COLS * CW, wy], INK, 7);
    this.line([HOME, wy, X0 + COLS * CW, wy], I > 0 ? '#FFB45C' : '#6D5A48', 3.5);
    if (I > 0) for (let i = 0; i < 9; i++) this.disc(HOME + ((i * 82 + this.time * 40 * I) % (COLS * CW + 20)), wy, 3.6, '#FFF3B0');
    // Bảng số của luống
    const over = s.blown[r] > 0;
    const cut = s.row(r).some((d) => d.hp <= 0);
    this.box(4, y + 14, 124, 58, 10, over || cut ? '#5B3A34' : '#26331F', INK, 3);
    if (over) this.text(`Nổ cầu chì ${Math.ceil(s.blown[r])}s`, 66, y + 43, 15, '#FFB3A0', 'center', 800);
    else if (cut) this.text('Đứt mạch', 66, y + 43, 18, '#FFB3A0', 'center', 800);
    else {
      this.text(`${s.U(r)} V : ${s.R(r)} Ω`, 66, y + 30, 14, '#CFE3BE', 'center', 700);
      this.text(`${vn(I, 1)} A`, 66, y + 52, 22, I > s.fuse * 0.85 ? '#FFD84D' : '#fff', 'center', 800);
    }
  }

  private house(): void {
    for (let r = 0; r < ROWS; r++) for (let i = 0; i < 2; i++) {
      const y = cy(r) + (i ? 16 : -14) - 4;
      const x = 144 + i * 5;
      this.disc(x, y, 11, '#4F9B45', INK, 3);
      this.disc(x + 3, y - 3, 6, '#A9DB7C');
    }
  }

  private ghost(): void {
    const s = this.sim;
    const { r, c } = s.hover;
    const old = s.at(r, c);
    this.line([X0 + c * CW + 5, Y0 + r * RH + 7, X0 + (c + 1) * CW - 5, Y0 + r * RH + 7, X0 + (c + 1) * CW - 5, Y0 + (r + 1) * RH - 7, X0 + c * CW + 5, Y0 + (r + 1) * RH - 7], '#fff', 3, true);
    if (old) {
      const up = s.upCost(old);
      this.text(old.hp <= 0 ? 'Bấm để nối: 15 xu' : up ? `Nâng bậc: ${up} xu` : 'E: bán', cx(c), Y0 + r * RH + 2, 15, '#fff', 'center', 800, INK);
      return;
    }
    const I = s.preview(s.sel, r);
    const bad = I > s.fuse;
    this.c.globalAlpha = 0.5;
    this.dev({ kind: s.sel, row: r, col: c, hp: 100, cd: 1, act: 0, lv: 1 });
    this.c.globalAlpha = 1;
    this.text(s.R(r) + DEV[s.sel].R === 0 ? 'cần có máy' : `luống thành ${vn(I, 1)} A${bad ? ', nổ!' : ''}`, clamp(cx(c), 200, 850), Y0 + r * RH + 2, 16, bad ? '#FFB3A0' : '#fff', 'center', 800, INK);
  }

  private dev(d: Dev): void {
    const x = cx(d.col);
    const y = cy(d.row) - 4;
    const s = this.sim;
    const c = this.c;
    const on = d.hp > 0 && s.I(d.row) > 0;
    const pop = d.act > 0 ? 3 : 0;
    this.icon(d.kind, x, y - pop, 1, on ? clamp(s.I(d.row) / 4, 0.3, 1.2) : 0);
    for (let i = 1; i < d.lv; i++) this.disc(x - 22 + (i - 1) * 11, y + 27, 4.5, '#FFD84D', INK, 2);
    if (d.hp <= 0) {
      c.globalAlpha = 0.9;
      this.line([x - 18, y - 18, x + 18, y + 18], '#E8412E', 7);
      this.line([x + 18, y - 18, x - 18, y + 18], '#E8412E', 7);
      c.globalAlpha = 1;
    } else if (d.hp < 100) this.bar(x - 26, y - 36, 52, 7, d.hp / 100, '#8FE36B', 'rgba(20,30,15,.7)');
  }

  private icon(k: DK, x: number, y: number, z: number, glow: number): void {
    const f = COL[k];
    if (glow > 0 && k !== 'pin') this.disc(x, y - 4, (26 + glow * 12) * z, `${f}44`);
    if (k === 'pin') {
      this.box(x - 24 * z, y - 14 * z, 44 * z, 30 * z, 5 * z, '#3C4A5C', INK, 3);
      this.box(x + 2 * z, y - 14 * z, 18 * z, 30 * z, 5 * z, '#E8A13C', INK, 3);
      this.box(x + 20 * z, y - 6 * z, 7 * z, 13 * z, 2, '#D8DEE6', INK, 2.5);
      this.text('+', x + 11 * z, y + 2 * z, 22 * z, INK, 'center', 800);
    } else if (k === 'bep') {
      this.box(x - 24 * z, y - 2 * z, 48 * z, 24 * z, 6 * z, '#5B5550', INK, 3);
      const w: number[] = [];
      for (let i = 0; i <= 14; i++) w.push(x - 18 * z + (i * 36 * z) / 14, y + 8 * z + Math.sin(i * 1.8) * 6 * z);
      this.line(w, glow ? '#FF8A3C' : '#8C7F76', 4 * z);
      if (glow) for (let i = -1; i <= 1; i++) { const h = (16 + Math.sin(this.time * 14 + i * 2) * 5) * z * (0.6 + glow * 0.5); this.poly([x + i * 13 * z - 7 * z, y - 2 * z, x + i * 13 * z, y - 2 * z - h, x + i * 13 * z + 7 * z, y - 2 * z], i ? '#FF9A3C' : '#FFD84D'); }
    } else if (k === 'den') {
      this.box(x - 8 * z, y + 8 * z, 16 * z, 14 * z, 3, '#8C97A6', INK, 3);
      this.disc(x, y - 6 * z, 18 * z, glow ? '#FFE98A' : '#C9CFC4', INK, 3);
      this.line([x - 6 * z, y + 4 * z, x - 5 * z, y - 7 * z, x, y - 2 * z, x + 5 * z, y - 7 * z, x + 6 * z, y + 4 * z], glow ? '#E8803C' : '#7A7F78', 2.5 * z);
    } else if (k === 'binh') {
      this.box(x - 20 * z, y - 16 * z, 40 * z, 38 * z, 5 * z, '#E4F4F0', INK, 3);
      this.box(x - 17 * z, y - 4 * z, 34 * z, 23 * z, 3 * z, glow ? '#3FC7AE' : '#8FB8AE');
      this.line([x - 9 * z, y - 24 * z, x - 9 * z, y + 12 * z], '#4A5563', 5 * z);
      this.line([x + 9 * z, y - 24 * z, x + 9 * z, y + 12 * z], '#C97A3C', 5 * z);
      if (glow) for (let i = 0; i < 4; i++) this.disc(x - 9 * z + (i % 2) * 18 * z, y + 12 * z - ((this.time * 22 + i * 7) % 18) * z, 2.6 * z, '#fff');
    } else {
      for (const q of [-18, 0, 18]) this.box(x + q * z - 4 * z, y - 22 * z, 8 * z, 44 * z, 3, '#B9A5F0', INK, 2.5);
      for (const q of [-10, 6]) this.line([x - 22 * z, y + q * z, x + 22 * z, y + q * z], glow ? '#FFF3B0' : '#5A5470', 3 * z);
      if (glow) { const t = Math.floor(this.time * 12) % 3; this.line([x - 18 * z + t * 18 * z, y - 12 * z, x - 10 * z + t * 9 * z, y - 3 * z, x - 16 * z + t * 14 * z, y + 5 * z], '#fff', 2.5); }
    }
  }

  private shot(q: { x0: number; y0: number; x1: number; y1: number; kind: DK; life: number }): void {
    const c = this.c;
    if (q.kind === 'den') {
      c.globalAlpha = q.life * 2.2;
      this.poly([q.x0, q.y0 - 6, q.x1, q.y1 - 30, q.x1, q.y1 + 26, q.x0, q.y0 + 6], '#FFF3A0');
    } else if (q.kind === 'bep') {
      c.globalAlpha = Math.min(1, q.life * 6);
      const p: number[] = [];
      for (let i = 0; i <= 10; i++) p.push(q.x0 + ((q.x1 - q.x0) * i) / 10, q.y0 + Math.sin(i * 1.9 + this.time * 30) * 6);
      this.line(p, '#FF6A2C', 10);
      this.line(p, '#FFD27A', 4);
    } else if (q.kind === 'binh') {
      const u = 1 - q.life / 0.35;
      this.disc(q.x0 + (q.x1 - q.x0) * u, q.y0 - Math.sin(u * Math.PI) * 40, 9, '#3FC7AE', INK, 2.5);
      if (u > 0.7) { c.globalAlpha = 0.5; this.disc(q.x1, q.y1 + 10, 44 * u, '#3FC7AE'); }
    } else {
      c.globalAlpha = Math.min(1, q.life * 6);
      const p: number[] = [];
      for (let i = 0; i <= 6; i++) p.push(q.x0 + ((q.x1 - q.x0) * i) / 6 + (i % 2) * 8, q.y0 + ((i * 37) % 29) - 14);
      this.line(p, '#fff', 6);
      this.line(p, '#B69CFF', 3);
    }
    c.globalAlpha = 1;
  }

  private bug(b: Bug): void {
    const c = this.c;
    const fly = b.kind === 'buom' ? 20 : 0;
    const hop = b.kind === 'chau' && b.stun <= 0 ? Math.abs(Math.sin(b.ph)) * 14 : 0;
    const y = cy(b.row) + 6 - fly - hop;
    const z = b.boss ? 1.55 : 1;
    this.disc(b.x, cy(b.row) + 26, 18 * z, 'rgba(30,18,8,.25)');
    c.save();
    c.translate(b.x + (b.stun > 0 ? Math.sin(this.time * 60) * 2 : 0), y);
    c.scale(z, z);
    const hit = b.flash > 0;
    const eye = (x: number, yy: number): void => { this.disc(x, yy, 5, '#fff', INK, 2); this.disc(x - 1.5, yy, 2.2, INK); };
    if (b.kind === 'sau') {
      for (let i = 3; i >= 0; i--) this.disc(-12 + i * 11, 8 + Math.sin(b.ph + i) * 3, 11 - i * 0.8, hit ? '#fff' : i % 2 ? '#8FCB4A' : '#B7E06A', INK, 3);
      eye(-18, 4); eye(-9, 3);
    } else if (b.kind === 'giap') {
      for (let i = -1; i <= 1; i++) this.line([i * 10, 14, i * 12 - 4, 24 + Math.sin(b.ph + i) * 3], INK, 4);
      this.disc(-18, 6, 10, '#4A4038', INK, 3);
      this.disc(4, 2, 21, hit ? '#fff' : b.soft > 0 ? '#C98A6A' : '#4E6FA8', INK, 3);
      this.line([4, -18, 4, 22], INK, 3);
      if (b.soft <= 0) this.disc(-4, -7, 5, '#A9C4F0');
      eye(-21, 3);
      this.line([-24, -2, -34, -14, -28, -18], INK, 4);
    } else if (b.kind === 'buom') {
      const f = Math.abs(Math.sin(b.ph * 1.6)) * 0.8 + 0.25;
      for (const q of [-1, 1]) { this.poly([0, 0, q * 26 * f + 4, -22, q * 30 * f + 6, 4], hit ? '#fff' : '#9A86B8'); this.line([0, 0, q * 26 * f + 4, -22, q * 30 * f + 6, 4], INK, 3, true); }
      this.box(-5, -10, 11, 26, 5, '#6B5A86', INK, 3);
      eye(-3, -10);
    } else {
      this.line([10, 6, 24, -14, 30, 16], INK, 6);
      this.line([10, 6, 24, -14, 30, 16], '#5FA04A', 3);
      this.box(-20, -4, 38, 16, 8, hit ? '#fff' : '#7CC25A', INK, 3);
      eye(-16, -4);
      this.line([-18, -9, -30, -24], INK, 2.5);
    }
    c.restore();
    if (b.hp < b.max) this.bar(b.x - 20 * z, y - 34 * z, 40 * z, 6, b.hp / b.max, b.boss ? '#FF7A50' : '#FFE27A', 'rgba(30,20,10,.75)');
    if (b.slow > 0) this.disc(b.x + 16, y + 16, 4, '#3FC7AE', INK, 2);
    if (b.stun > 0) for (let i = 0; i < 3; i++) { const a = this.time * 6 + (i * TAU) / 3; this.disc(b.x + Math.cos(a) * 18, y - 26 * z + Math.sin(a) * 6, 3, '#FFF3B0'); }
  }

  private palette(): void {
    const s = this.sim;
    this.box(-20, 424, 1000, 140, 0, '#26331F');
    PAL.forEach((k, i) => {
      const x = palX(i);
      const d = DEV[k];
      const on = s.sel === k;
      const can = s.cash >= d.cost;
      this.box(x - 60, on ? 432 : 438, 120, 96, 12, on ? '#FFF6DC' : '#D9CFB4', on ? '#FFD84D' : INK, on ? 5 : 3);
      this.c.globalAlpha = can ? 1 : 0.4;
      this.icon(k, x - 28, 468, 0.8, 0.6);
      this.text(d.name, x + 26, 454, 16, INK, 'center', 800);
      this.text(k === 'pin' ? '+12 V' : `${d.R} Ω`, x + 26, 474, 16, '#7A4A1E', 'center', 800);
      this.text(d.fx, x, 497, 14, INK, 'center', 700);
      this.text(`${d.cost} xu`, x, 515, 17, can ? '#2F7A3A' : '#B03A2A', 'center', 800);
      this.c.globalAlpha = 1;
    });
    this.text(`Cầu chì ${s.fuse} A`, 704, 448, 17, '#FFD84D', 'left', 800);
    this.text('I = U : R cả luống', 704, 470, 15, '#CFE3BE', 'left', 700);
    this.text('I càng lớn càng mạnh', 704, 490, 15, '#CFE3BE', 'left', 700);
  }
}
