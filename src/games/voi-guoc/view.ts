import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { CELL, type Cell, HARD, LEFT, SOFT, type VoiGuocSim } from './sim';

const INK = '#2A1B33';
const NAME = { go: 'gỗ', gach: 'gạch', betong: 'bê tông', goi: 'gối', ho: '' };

export class VoiGuocView extends View<VoiGuocSim> {
  private legs = 0;

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    this.camY = s.y - 190;
    const bg = c.createLinearGradient(0, 0, 0, 540); bg.addColorStop(0, '#F7B267'); bg.addColorStop(1, '#F4845F');
    c.fillStyle = bg; c.fillRect(-20, -20, 1000, 580);
    const wrap = (v: number, w: number): number => ((v % w) + w) % w;
    for (let i = 0; i < 6; i++) { const y = wrap(i * 150 - this.camY * 0.25, 900) - 160; for (const x of [40, 760]) { this.box(x, y, 160, 118, 8, 'rgba(255,255,255,.13)'); this.box(x + 18, y + 20, 34, 40, 4, 'rgba(255,240,190,.35)'); this.box(x + 100, y + 20, 34, 40, 4, 'rgba(255,240,190,.2)'); } }
    this.box(LEFT - 26, -20, CELL * 6 + 52, 600, 0, '#7D4E7A');
    this.box(LEFT, -20, CELL * 6, 600, 0, '#4B2F55');
    for (let i = 0; i < 14; i++) for (let k = 0; k < 6; k++) { const y = wrap(i * 44 - this.camY * 0.8, 616) - 40; this.box(LEFT + 6 + k * CELL + (i % 2 ? 20 : 0), y, 46, 14, 3, 'rgba(255,255,255,.035)'); }
    c.save(); c.translate(0, -this.camY);
    for (const f of s.floors) f.cells.forEach((q, i) => this.tile(q, LEFT + i * CELL, f.y));
    for (const q of s.nuts) if (!q.got) this.nut(q.x, q.y + Math.sin(this.time * 4 + q.x) * 4, q.heart);
    if (!(s.safe > 0 && Math.floor(this.time * 12) % 2)) this.elephant(s.x, s.y, dt);
    this.spikes(s.ceil);
    c.restore();
    this.meter();
    if (s.phase === 'playing' && s.deep < 16) this.text(s.deep < 6 ? 'Giữ chuột: đi guốc nhọn, chọc thủng sàn' : 'Tầng gối bông thì thả chuột ra, đi ván cho êm', 480, 518, 21, '#fff', 'center', 800, INK);
  }

  private tile(q: Cell, x: number, y: number): void {
    if (q.kind === 'ho') { this.line([x + 4, y + 4, x + 4, y + 20], 'rgba(255,255,255,.2)', 3); return; }
    if (q.broken) { this.poly([x, y, x + 16, y, x + 6, y + 20, x, y + 20], '#8a6a55'); this.poly([x + CELL, y, x + CELL - 18, y, x + CELL - 5, y + 20, x + CELL, y + 20], '#8a6a55'); return; }
    if (q.kind === 'goi') {
      this.box(x + 3, y - 6, CELL - 6, 30, 14, '#BFE6F7', INK, 3.5); this.line([x + 14, y + 4, x + 30, y + 2], '#fff', 4);
      this.text('z', x + 52, y + 8 + Math.sin(this.time * 3 + x) * 2, 17, '#4C89A8', 'center', 800);
      return;
    }
    const col = q.kind === 'go' ? '#D69A55' : q.kind === 'gach' ? '#C4553B' : '#9AA3AD';
    this.box(x + 1, y, CELL - 2, 24, 3, col, INK, 3.5);
    if (q.kind === 'go') { this.line([x + 10, y + 8, x + 46, y + 8], '#A86F33', 2.5); this.line([x + 30, y + 16, x + 70, y + 16], '#A86F33', 2.5); }
    else if (q.kind === 'gach') { this.line([x + 2, y + 12, x + CELL - 2, y + 12], '#F0B59E', 2.5); for (const k of [20, 56]) this.line([x + k, y + 2, x + k, y + 11], '#F0B59E', 2.5); this.line([x + 38, y + 13, x + 38, y + 22], '#F0B59E', 2.5); }
    else { for (let i = 0; i < 4; i++) this.disc(x + 12 + i * 19, y + 8 + (i % 2) * 8, 3, '#747E89'); }
    if (q.crack > 0) this.line([x + 40, y, x + 34, y + 9, x + 44, y + 14], INK, 2.5);
  }

  private nut(x: number, y: number, heart: boolean): void {
    if (heart) { this.disc(x, y, 19, 'rgba(255,255,255,.3)'); this.text('♥', x, y + 2, 32, '#FF5A6E', 'center', 800, INK); return; }
    this.disc(x, y, 20, 'rgba(255,230,150,.25)'); this.disc(x - 7, y, 9, '#E8B565', INK, 3); this.disc(x + 7, y, 9, '#E8B565', INK, 3); this.box(x - 7, y - 6, 14, 12, 4, '#E8B565'); this.line([x - 9, y - 3, x - 5, y + 3], '#A8752F', 2); this.line([x + 5, y - 3, x + 9, y + 3], '#A8752F', 2);
  }

  private elephant(x: number, y: number, dt: number): void {
    const s = this.sim; const c = this.c;
    this.legs += dt * 5;
    const fall = s.standing ? 0 : Math.min(1, s.v / 300);
    c.save(); c.translate(x, y);
    // Bốn chân, mỗi chân một chiếc guốc hoặc cả bốn đứng chung ván
    for (const k of [-24, -9, 9, 24]) this.box(k - 7, -26, 14, 20, 4, '#8E9BB5', INK, 3);
    if (s.heel) for (const k of [-24, -9, 9, 24]) { this.poly([k - 9, -9, k + 9, -9, k + 3, -4, k, 1, k - 3, -4], '#E8365D'); this.line([k - 9, -9, k + 9, -9, k + 3, -4, k, 1, k - 3, -4], INK, 2.5, true); } else { const w = 40 + s.ski * 10; this.box(-w, -7, w * 2, 8, 4, '#3FB8A8', INK, 3); this.line([w - 2, -5, w + 9, -14], INK, 7); this.line([w - 2, -5, w + 9, -14], '#3FB8A8', 3.5); }
    const big = 1 + (s.P - 30) * 0.006;
    c.scale(big, big);
    c.beginPath(); c.ellipse(-3, -44, 38, 27, 0, 0, TAU); c.fillStyle = '#A9B5CC'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    this.line([-40, -48, -50, -58 + Math.sin(this.time * 9) * 5], INK, 4);
    this.disc(28, -58, 20, '#A9B5CC', INK, 4);
    const up = -fall * 26 + Math.sin(this.time * 6) * 2;
    this.line([42, -52, 56, -44, 60, -50 + up], INK, 14); this.line([42, -52, 56, -44, 60, -50 + up], '#A9B5CC', 8);
    c.beginPath(); c.ellipse(15, -60 - fall * 8, 13, 18 + fall * 3, -0.3 - fall * 0.7, 0, TAU); c.fillStyle = '#D9B7C9'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    this.disc(34, -62, 4.5, '#fff', INK, 2.5); this.disc(35.5, -61, 2.2, INK);
    this.poly([38, -46, 50, -40, 40, -40], '#fff');
    c.restore();
  }

  private spikes(y: number): void {
    this.box(LEFT, y - 620, CELL * 6, 600, 0, '#33203B');
    for (let i = 0; i < 16; i++) { const x = LEFT + i * 30; this.poly([x, y - 22, x + 30, y - 22, x + 15, y + 10], '#E3E7EE'); this.line([x, y - 22, x + 15, y + 10, x + 30, y - 22], INK, 3); }
  }

  /** Bảng áp suất: thang chia theo luỹ thừa của 10 vì guốc với ván lệch nhau cả trăm lần. */
  private meter(): void {
    const s = this.sim; const x = 752; const t = 96; const h = 330;
    const at = (p: number): number => t + h - ((Math.log10(p) - 1.3) / 2.9) * h;
    this.box(x - 8, t - 32, 200, h + 104, 16, '#FFF6EC', INK, 4);
    this.text('Áp suất (kPa)', x + 92, t - 12, 16, '#7a5a6a', 'center', 700);
    this.box(x + 12, t + 8, 26, h, 8, '#EADBD2', INK, 3);
    for (const k of ['go', 'gach', 'betong'] as const) { const y = at(HARD[k]); this.line([x + 10, y, x + 46, y], INK, 3); this.text(`${NAME[k]} vỡ`, x + 54, y, 16, INK, 'left', 700); }
    const y0 = at(SOFT); this.box(x + 14, y0, 22, t + h + 6 - y0, 4, '#BFE6F7'); this.line([x + 10, y0, x + 46, y0], '#2F88B0', 4); this.text('gối thủng', x + 54, y0, 16, '#2F6F90', 'left', 700);
    const p = s.press(); const y = Math.max(t + 10, Math.min(t + h + 4, at(p)));
    this.disc(x + 25, y, 12, s.heel ? '#E8365D' : '#3FB8A8', INK, 3.5);
    this.text(`${vn(s.force(s.v), 0)} kN : ${s.heel ? '0,01' : vn(s.ski, 1)} m²`, x + 92, t + h + 30, 17, '#7a5a6a', 'center', 700);
    this.text(`= ${Math.round(p).toLocaleString('vi-VN')}`, x + 92, t + h + 54, 24, s.heel ? '#C71F47' : '#1F8A7B', 'center', 800);
    // Thẻ giày
    for (const [i, on] of [[0, s.heel], [1, !s.heel]] as [number, boolean][]) { const yy = 130 + i * 118; this.box(40, yy, 160, 100, 16, on ? '#FFF6EC' : 'rgba(255,246,236,.4)', INK, on ? 5 : 3); this.text(i ? 'Ván trượt' : 'Guốc nhọn', 120, yy + 24, 19, INK, 'center', 800); this.text(i ? `${vn(s.ski, 1)} m²` : '0,01 m²', 120, yy + 50, 18, i ? '#1F8A7B' : '#C71F47', 'center', 800); this.text(i ? 'thả tay' : 'giữ chuột', 120, yy + 76, 15, '#7a5a6a', 'center', 700); }
  }
}
