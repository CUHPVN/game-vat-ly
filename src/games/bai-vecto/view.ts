import { vn } from '../../core/types';
import { View } from '../../shell/view';
import { BTN, type BaiVectoSim, type Card, type CK, HANDS, type Hand } from './sim';

const INK = '#2A1B2E';
const COL: Record<CK, string> = { R: '#E2553D', L: '#3D7FE2', C: '#2FA36B' };
const NAME: Record<CK, string> = { R: 'điện trở', L: 'cuộn dây', C: 'tụ điện' };
const num = (v: number): string => vn(v, Number.isInteger(v) ? 0 : 1);

export class BaiVectoView extends View<BaiVectoSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#3B5D4A';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) this.disc(30 + i * 62 + (j % 2) * 31, 20 + j * 62, 3, 'rgba(255,255,255,.05)');
    this.table();
    this.board();
    this.buttons();
    this.jokers();
    s.hand.forEach((k, i) => this.card(k, k.x, k.y, 1, s.picked.includes(k.id), !s.busy && i === s.cursor));
    if (s.round === 1 && !s.last && !s.picked.length) this.text('Chọn tối đa 5 lá rồi bấm Đánh. Các mũi tên nối đuôi nhau, mũi tên vàng là kết quả.', 480, 538 - 10, 17, '#E7F2DC', 'center', 700, INK);
  }

  private table(): void {
    // Bảng kiểu bài, sáng dòng đang có
    const s = this.sim;
    const now = s.last && s.busy > 0 ? s.last : s.evaluate(s.chosen);
    this.box(12, 62, 196, 236, 12, '#2C4637', INK, 3);
    (Object.keys(HANDS) as Hand[]).forEach((k, i) => {
      const y = 84 + i * 44;
      const on = now?.kind === k;
      if (on) this.box(18, y - 17, 184, 40, 8, '#FFD84D');
      const ink = on ? INK : '#E7F2DC';
      this.text(HANDS[k].name, 26, y - 3, 18, ink, 'left', 800);
      const extra = (k === 'cong' && s.has('q')) || (k === 'dep' && s.has('pyt')) ? 2 : k === 'thang' && s.has('pha') ? 1.5 : 0;
      this.text(`×${num(HANDS[k].mult + extra)}`, 196, y - 3, 19, ink, 'right', 800);
      this.text(HANDS[k].how, 26, y + 13, 12.5, on ? INK : '#B9D0BC', 'left', 600);
    });
    const f = Math.min(1, s.got / s.goal);
    this.box(12, 308, 196, 62, 12, '#2C4637', INK, 3);
    this.text(`${s.got} / ${s.goal}`, 110, 328, 23, '#fff', 'center', 800);
    this.bar(26, 346, 168, 12, f, f >= 1 ? '#8FE36B' : '#FFD84D', '#1B2C22');
  }

  private board(): void {
    const s = this.sim;
    const c = this.c;
    this.box(222, 62, 512, 308, 14, '#FBF4E2', INK, 4);
    c.save();
    c.beginPath();
    c.roundRect(224, 64, 508, 304, 12);
    c.clip();
    for (let x = 222; x < 740; x += 26) this.line([x, 62, x, 370], '#EADFC4', 1.5);
    for (let y = 62; y < 372; y += 26) this.line([222, y, 736, y], '#EADFC4', 1.5);
    const live = s.busy > 0 && s.last;
    const cards = [...(live ? s.shown : s.chosen)].sort((a, b) => 'RLC'.indexOf(a.k) - 'RLC'.indexOf(b.k));
    const r = live ? s.last : s.evaluate(cards);
    if (!r) {
      const [x, y] = [330, 216];
      this.arrow(x, y, x + 120, y, COL.R, 7); this.text('R', x + 140, y, 24, COL.R, 'center', 800);
      this.arrow(x, y, x, y - 84, COL.L, 7); this.text('L', x, y - 104, 24, COL.L, 'center', 800);
      this.arrow(x, y, x, y + 84, COL.C, 7); this.text('C', x, y + 106, 24, COL.C, 'center', 800);
      this.text(s.last ? 'Chọn tiếp đi' : 'Bàn mũi tên', 590, 200, 26, INK, 'center', 800);
      this.text('L lên, C xuống: ngược chiều', 600, 230, 15, '#6B5560', 'center', 700);
      c.restore();
      return;
    }
    // Co giãn cho vừa bảng
    const pts = [[0, 0]];
    for (const k of cards) { const [x, y] = pts[pts.length - 1]; const v = s.val(k); pts.push(k.k === 'R' ? [x + v, y] : [x, y + (k.k === 'L' ? -v : v)]); }
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const w = Math.max(6, Math.max(...xs) - Math.min(...xs));
    const h = Math.max(6, Math.max(...ys) - Math.min(...ys));
    const z = Math.min(26, 330 / w, 200 / h);
    const ox = 396 - ((Math.max(...xs) + Math.min(...xs)) / 2) * z;
    const oy = 216 - ((Math.max(...ys) + Math.min(...ys)) / 2) * z;
    const at = (p: number[], o = 0): [number, number] => [ox + p[0] * z + o, oy + p[1] * z];
    // L và C nằm chồng lên nhau nên đẩy lệch ngang một chút cho thấy cả hai
    cards.forEach((k, i) => {
      const o = k.k === 'C' ? 9 : k.k === 'L' ? -4 : 0;
      const a = at(pts[i], o);
      const b = at(pts[i + 1], o);
      this.arrow(a[0], a[1], b[0], b[1], COL[k.k], 6);
      this.text(num(s.val(k)), (a[0] + b[0]) / 2 + (k.k === 'R' ? 0 : k.k === 'L' && cards.some((o) => o.k === 'C') ? -17 : 17), (a[1] + b[1]) / 2 + (k.k === 'R' ? 17 : 0), 16, COL[k.k], 'center', 800, '#FBF4E2');
    });
    const e = at(pts[pts.length - 1]);
    if (r.len > 0.01) this.arrow(ox, oy, e[0], e[1], '#F2A516', 11);
    this.disc(ox, oy, 6, INK);
    this.text(r.name, 640, 96, 25, INK, 'center', 800);
    this.text(num(Math.round(r.len * 10) / 10), 600, 200, 44, '#C47A00', 'center', 800);
    this.text('dài', 600, 232, 15, '#6B5560', 'center', 700);
    this.text(`×${num(r.mult)}`, 684, 200, 34, INK, 'center', 800);
    this.text(`= ${r.pts}`, 646, 288, 46, live ? '#C47A00' : INK, 'center', 800);
    if (r.X > 0 && Math.abs(r.Y) > 0.01) this.text(`√(${num(r.X)}² + ${num(Math.abs(r.Y))}²)`, 640, 134, 18, '#6B5560', 'center', 700);
    c.restore();
  }

  private arrow(x0: number, y0: number, x1: number, y1: number, col: string, w: number): void {
    const a = Math.atan2(y1 - y0, x1 - x0);
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (d < 2) return;
    const h = Math.min(d, w * 2.4);
    const bx = x1 - Math.cos(a) * h * 0.8;
    const by = y1 - Math.sin(a) * h * 0.8;
    this.line([x0, y0, bx, by], INK, w + 5);
    const tip = [x1, y1, x1 - Math.cos(a - 0.5) * h * 1.2, y1 - Math.sin(a - 0.5) * h * 1.2, x1 - Math.cos(a + 0.5) * h * 1.2, y1 - Math.sin(a + 0.5) * h * 1.2];
    this.line(tip, INK, 5, true);
    this.line([x0, y0, bx, by], col, w);
    this.poly(tip, col);
  }

  private buttons(): void {
    const s = this.sim;
    const go = s.picked.length > 0 && s.busy <= 0;
    const p = BTN.play;
    this.box(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 14, go ? '#FFD84D' : '#7C9483', INK, 4);
    this.text('Đánh', p.x, p.y - 7, 28, INK, 'center', 800);
    this.text(`còn ${s.plays} lượt`, p.x, p.y + 18, 14, INK, 'center', 700);
    const q = BTN.swap;
    this.box(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, 14, go && s.swaps > 0 ? '#F4EBD6' : '#7C9483', INK, 4);
    this.text(`Đổi lá, còn ${s.swaps}`, q.x, q.y + 1, 19, INK, 'center', 800);
  }

  private jokers(): void {
    const s = this.sim;
    this.text(s.owned.length ? 'Linh kiện' : 'Qua vòng được gắn linh kiện', 838, 76, 15, '#E7F2DC', 'center', 700);
    s.owned.slice(-12).forEach((j, i) => {
      const x = 770 + (i % 4) * 45;
      const y = 112 + Math.floor(i / 4) * 46;
      this.box(x - 20, y - 20, 40, 40, 9, '#FBF4E2', INK, 3);
      this.text(j.icon, x, y + 2, 23, INK);
    });
  }

  private card(k: Card, x: number, y: number, z: number, on: boolean, hot: boolean): void {
    const s = this.sim;
    const v = s.val(k);
    const w = 82 * z;
    const h = 118 * z;
    this.box(x - w / 2 + 3, y - h / 2 + 5, w, h, 11, 'rgba(20,12,24,.35)');
    this.box(x - w / 2, y - h / 2, w, h, 11, '#FFFCF3', on ? '#FFD84D' : hot ? '#fff' : INK, on ? 6 : 4);
    this.text(num(v), x - 22, y - 38, num(v).length > 1 ? 21 : 27, COL[k.k], 'center', 800);
    this.text(k.k, x + 26, y - 38, 20, COL[k.k], 'center', 800);
    const l = 14 + Math.min(12, v) * 1.9;
    if (k.k === 'R') this.arrow(x - l, y + 6, x + l, y + 6, COL.R, 7);
    else this.arrow(x, y + 6 + (k.k === 'L' ? l : -l), x, y + 6 - (k.k === 'L' ? l : -l), COL[k.k], 7);
    this.text(NAME[k.k], x, y + 46, 13, '#6B5560', 'center', 700);
  }
}
