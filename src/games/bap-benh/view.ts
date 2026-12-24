import { TAU, View } from '../../shell/view';
import { type BapBenhSim, type Beast, BEASTS, CELLS, GAP } from './sim';

const INK = '#2B1A30';
const Y0 = 380;
const SIZE: Record<Beast, number> = { chuot: 15, meo: 19, cho: 22, lon: 25, gau: 29, voi: 34, bong: 22, da: 22 };

export class BapBenhView extends View<BapBenhSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const g = c.createRadialGradient(480, 160, 40, 480, 260, 620);
    g.addColorStop(0, '#C9445A'); g.addColorStop(1, '#5B1B3E');
    c.fillStyle = g; c.fillRect(-20, -20, 1000, 600);
    for (let i = 0; i < 9; i++) if (i % 2) this.poly([480, -60, i * 120 - 60, 420, i * 120 + 60, 420], 'rgba(255,255,255,.06)');
    this.poly([-20, 440, 980, 440, 980, 560, -20, 560], '#E7B25C');
    this.c.beginPath(); this.c.ellipse(480, 470, 440, 44, 0, 0, TAU); this.c.fillStyle = '#F6D08A'; this.c.fill();
    for (let i = 0; i < 24; i++) { const y = 424 + (i % 2) * 6 - (s.cheer > 0 ? Math.abs(Math.sin(this.time * 12 + i)) * 16 : 0); this.disc(20 + i * 40, y, 13, ['#7A2C52', '#8B3A5E', '#6B2448'][i % 3]); }
    this.beam();
    this.queue();
    this.scales();
    if (s.phase === 'playing' && s.bal < 2) this.text(s.riders.length ? 'Nặng nhân khoảng cách hai bên bằng nhau thì thăng bằng' : 'Rê để chọn chỗ, bấm để thú nhảy xuống', 480, 522, 20, '#fff', 'center', 800, INK);
  }

  private beam(): void {
    const s = this.sim;
    const c = this.c;
    const px = 480 + s.piv * GAP;
    this.poly([px, Y0 + 6, px - 42, Y0 + 88, px + 42, Y0 + 88], '#3E6FB0'); this.line([px, Y0 + 6, px - 42, Y0 + 88, px + 42, Y0 + 88], INK, 4, true);
    c.save();
    c.translate(px, Y0); c.rotate(s.tilt);
    const danger = s.risk > 0 && Math.floor(this.time * 12) % 2;
    const x0 = (-CELLS - 0.6 - s.piv) * GAP; const w = (CELLS * 2 + 1.2) * GAP;
    this.box(x0, -7, w, 15, 7, danger ? '#FF6B5E' : '#FFE0A3', INK, 4);
    for (let k = -CELLS; k <= CELLS; k++) {
      const d = s.dist(k); if (!d) continue;
      const x = d * GAP;
      this.disc(x, 0, 4, INK);
      this.text(String(Math.abs(d)), x, 24, 17, '#fff', 'center', 800, INK);
    }
    // Chỗ sắp nhảy xuống
    const top = new Map<number, number>();
    const up = (cell: number, h: number): number => { const y = top.get(cell) ?? 0; top.set(cell, y + h); return y; };
    for (const r of s.riders) {
      const x = s.dist(r.cell) * GAP;
      if (r.kind === 'bong') { const b = Math.sin(this.time * 2 + r.cell) * 4; this.line([x, -8, x, -64 + b], INK, 2.5); this.beast(r.kind, x, -84 + b + r.y, 1); this.tag(x, -84 + b + r.y, '−2'); continue; }
      const h = SIZE[r.kind] * 1.7;
      const y = -8 - up(Math.round(r.cell), h) - SIZE[r.kind] + r.y;
      this.beast(r.kind, x, y, 1);
      this.tag(x, y + SIZE[r.kind] * 0.55, String(r.w));
    }
    if (s.phase === 'playing' && s.falling <= 0) {
      const x = s.dist(s.hover) * GAP; const kind = s.line[0];
      const y = -8 - (top.get(s.hover) ?? 0) - SIZE[kind] - (kind === 'bong' ? 50 : 0);
      c.globalAlpha = 0.45; this.beast(kind, x, y, 1); c.globalAlpha = 1;
      this.c.setLineDash([6, 8]); this.line([x, y - 30, x, -260], 'rgba(255,255,255,.5)', 3); this.c.setLineDash([]);
    }
    c.restore();
    this.disc(px, Y0, 9, '#FFD25A', INK, 4);
  }

  private tag(x: number, y: number, t: string): void { this.text(t, x, y, 18, '#fff', 'center', 800, INK); }

  /** Hàng chờ và đồng hồ của con sắp nhảy. */
  private queue(): void {
    const s = this.sim;
    this.box(334, 62, 292, 78, 20, 'rgba(43,26,48,.55)');
    s.line.slice(0, 3).forEach((k, i) => {
      const x = 384 + i * 96;
      if (!i) this.box(342, 68, 84, 66, 14, '#FFF3DC', '#FFD25A', 4);
      const big = i ? 0.74 : 1;
      this.beast(k, x, 98 + (i ? 0 : Math.sin(this.time * 6) * 2), Math.min(1, 24 / SIZE[k]) * big);
      this.text(k === 'bong' ? '−2' : String(BEASTS[k].w), x + 26, 122, 19, '#fff', 'center', 800, INK);
    });
    this.bar(342, 142, 276, 9, s.left / s.turnTime, s.left < 2 ? '#FF6B5E' : '#FFD25A', 'rgba(43,26,48,.55)');
  }

  /** Hai cột moment trái và phải, kèm phần sẽ cộng thêm nếu thả ở đây. */
  private scales(): void {
    const s = this.sim;
    const L = s.side(-1); const R = s.side(1);
    const add = s.phase === 'playing' && s.falling <= 0 ? BEASTS[s.line[0]].w * s.dist(s.hover) : 0;
    const cell = (x: number, name: string, v: number, more: number, col: string): void => {
      this.box(x, 66, 200, 62, 14, 'rgba(43,26,48,.55)');
      this.text(name, x + 100, 82, 15, '#FFE3C2', 'center', 700);
      this.text(more ? `${v} + ${more} = ${v + more}` : String(v), x + 100, 107, 25, col, 'center', 800);
    };
    const same = L + Math.max(0, -add) === R + Math.max(0, add);
    const col = same && s.riders.length ? '#8CF0C1' : '#fff';
    cell(70, 'Moment trái', L, Math.max(0, -add), col); cell(690, 'Moment phải', R, Math.max(0, add), col);
    const over = Math.abs(s.moment + add) > s.limit;
    if (over) this.text('Lệch quá, sẽ lật!', 480, 172, 20, '#FFB3A8', 'center', 800, INK);
  }

  private beast(k: Beast, x: number, y: number, z: number): void {
    const c = this.c;
    const r = SIZE[k];
    c.save(); c.translate(x, y); c.scale(z, z);
    if (k === 'da') { const p = [-22, 20, -20, -6, -6, -18, 12, -15, 22, 2, 20, 20]; this.poly(p, '#8E8A96'); this.line(p, INK, 4, true); c.restore(); return; }
    if (k === 'bong') { c.beginPath(); c.ellipse(0, 0, 19, 23, 0, 0, TAU); c.fillStyle = '#FF7DB0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); this.disc(-6, -8, 4, 'rgba(255,255,255,.8)'); this.poly([-5, 27, 5, 27, 0, 21], '#FF7DB0'); c.restore(); return; }
    const col = { chuot: '#B9B4C4', meo: '#F3A74B', cho: '#C98F5C', lon: '#F6A5B5', gau: '#8A5B3D', voi: '#8FA6BE' }[k];
    if (k === 'chuot') { this.disc(-11, -11, 8, col, INK, 3); this.disc(11, -11, 8, col, INK, 3); }
    if (k === 'meo') { this.poly([-17, -6, -15, -25, -3, -15], col); this.poly([17, -6, 15, -25, 3, -15], col); this.line([-17, -6, -15, -25, -3, -15], INK, 3); this.line([17, -6, 15, -25, 3, -15], INK, 3); }
    if (k === 'cho') { this.box(-28, -14, 12, 26, 6, '#8E5E38', INK, 3); this.box(16, -14, 12, 26, 6, '#8E5E38', INK, 3); }
    if (k === 'lon') { this.poly([-20, -12, -22, -28, -6, -20], col); this.poly([20, -12, 22, -28, 6, -20], col); }
    if (k === 'gau') { this.disc(-19, -20, 9, col, INK, 3); this.disc(19, -20, 9, col, INK, 3); }
    if (k === 'voi') { this.disc(-30, -4, 17, '#7C93AB', INK, 3.5); this.disc(30, -4, 17, '#7C93AB', INK, 3.5); }
    this.disc(0, 0, r, col, INK, 4);
    this.disc(-r * 0.35, -r * 0.2, 3, INK); this.disc(r * 0.35, -r * 0.2, 3, INK);
    if (k === 'voi') this.line([0, 2, 0, 20, 7, 25], '#7C93AB', 11); else if (k === 'lon') { this.box(-9, 1, 18, 12, 6, '#E8798F', INK, 2.5); this.disc(-3.5, 7, 1.8, INK); this.disc(3.5, 7, 1.8, INK); } else this.disc(0, r * 0.22, 3.4, k === 'chuot' ? '#E8798F' : INK);
    c.restore();
  }
}
