import { TAU, View } from '../../shell/view';
import { type Bot, type Car, CELL, type CoNamChamSim, COLS, DIRS, OX, OY, push, reach, ROWS, targets } from './sim';

const INK = '#262038';
const POLE = { N: '#E5533F', S: '#3F7FE0' };
const X = (x: number): number => OX + (x + 0.5) * CELL;
const Y = (y: number): number => OY + (y + 0.5) * CELL;

export class CoNamChamView extends View<CoNamChamSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const b = s.board;
    c.fillStyle = '#4B6A78';
    c.fillRect(-20, -20, 1000, 580);
    this.box(OX - 9, OY - 9, COLS * CELL + 18, ROWS * CELL + 24, 14, '#6B5140', INK, 5);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) this.box(OX + x * CELL + 1.5, OY + y * CELL + 1.5, CELL - 3, CELL - 3, 7, (x + y) % 2 ? '#E3D9BC' : '#EEE6CD');
    for (const q of b.holes) { this.box(OX + q.x * CELL + 4, OY + q.y * CELL + 4, CELL - 8, CELL - 8, 10, '#2A2238', INK, 4); this.box(OX + q.x * CELL + 13, OY + q.y * CELL + 18, CELL - 26, CELL - 27, 8, '#171123'); }
    const car = b.cars[s.sel];
    const mine = s.stage === 'ban' && s.phase === 'playing';
    if (mine && car && !car.moved && !car.shot && !car.stun) for (const p of reach(b, car, s.walk)) this.box(OX + p.x * CELL + 8, OY + p.y * CELL + 8, CELL - 16, CELL - 16, 9, 'rgba(88,190,120,.42)', '#3E9A5B', 2.5);
    if (mine) this.box(OX + s.cx * CELL + 3, OY + s.cy * CELL + 3, CELL - 6, CELL - 6, 9, 'rgba(255,255,255,.16)', s.kb ? '#FFCB3A' : 'rgba(38,32,56,.45)', s.kb ? 5 : 3);
    for (const q of b.bots) this.threat(q);
    for (const q of b.rocks) { this.poly([X(q.x) - 25, Y(q.y) + 22, X(q.x) - 20, Y(q.y) - 12, X(q.x) - 2, Y(q.y) - 25, X(q.x) + 20, Y(q.y) - 14, X(q.x) + 26, Y(q.y) + 22], '#9AA0A6'); this.line([X(q.x) - 25, Y(q.y) + 22, X(q.x) - 20, Y(q.y) - 12, X(q.x) - 2, Y(q.y) - 25, X(q.x) + 20, Y(q.y) - 14, X(q.x) + 26, Y(q.y) + 22], INK, 4, true); this.line([X(q.x) - 8, Y(q.y) - 8, X(q.x) + 6, Y(q.y) - 12], '#C9CED2', 4); }
    for (const h of b.houses) this.house(X(h.x), Y(h.y), h.on);
    for (const q of b.bots) this.robot(q);
    b.cars.forEach((q, i) => this.car(q, mine && i === s.sel));
    if (mine && car && !car.shot && !car.stun) for (const t of targets(b, car, s.range)) this.arrow(car, t);
    if (mine && s.tip) { const p = s.tip; this.disc(X(p.x), Y(p.y), 22 + Math.sin(this.time * 8) * 4, 'rgba(255,203,58,.25)', '#FFCB3A', 5); const t = b.bots.find((q) => q.id === p.bot); if (t) this.disc(X(t.x), Y(t.y), 32 + Math.sin(this.time * 8) * 3, 'rgba(0,0,0,0)', '#FFCB3A', 5); }
    if (s.shot) this.beam();
    this.side();
  }

  private house(x: number, y: number, on: boolean): void {
    if (on) this.disc(x, y, 33, 'rgba(255,214,90,.4)');
    this.box(x - 21, y - 9, 42, 33, 3, on ? '#FFF3D1' : '#7B7588', INK, 4);
    this.poly([x - 28, y - 7, x, y - 29, x + 28, y - 7], on ? '#D9683C' : '#5A5468');
    this.line([x - 28, y - 7, x, y - 29, x + 28, y - 7], INK, 4, true);
    this.box(x - 12, y + 1, 10, 11, 2, on ? '#FFC93A' : '#3D374A', INK, 2.5);
    this.box(x + 3, y + 1, 10, 11, 2, on ? '#FFC93A' : '#3D374A', INK, 2.5);
  }

  /** Ô sắp bị đánh: gạch chéo đỏ. */
  private threat(q: Bot): void {
    const s = this.sim;
    if (s.stage === 'di' || q.dir < 0) return;
    const x = q.x + DIRS[q.dir][0];
    const y = q.y + DIRS[q.dir][1];
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
    const u = 0.55 + Math.sin(this.time * 6) * 0.2;
    const x0 = OX + x * CELL + 4;
    const y0 = OY + y * CELL + 4;
    this.box(x0, y0, CELL - 8, CELL - 8, 8, `rgba(229,83,63,${u * 0.55})`, `rgba(180,40,30,${u + 0.2})`, 4);
    for (let i = 0; i < 3; i++) this.line([x0 + 8 + i * 18, y0 + CELL - 14, x0 + 20 + i * 18, y0 + 8], `rgba(180,40,30,${u * 0.7})`, 4);
  }

  private robot(q: Bot): void {
    const x = X(q.px);
    const y = Y(q.py);
    const z = q.big ? 1.18 : 1;
    const [dx, dy] = q.dir >= 0 ? DIRS[q.dir] : [0, 0];
    const col = POLE[q.pole];
    this.line([x, y, x + dx * 33, y + dy * 33], INK, 13);
    this.line([x, y, x + dx * 33, y + dy * 33], '#C9CED2', 6);
    this.disc(x + dx * 33, y + dy * 33, 8, '#C9CED2', INK, 4);
    this.box(x - 20 * z, y + 12 * z, 40 * z, 11 * z, 5, '#4A4458', INK, 3);
    this.box(x - 21 * z, y - 20 * z, 42 * z, 36 * z, 9, col, INK, 4.5);
    this.box(x - 14 * z, y - 14 * z, 28 * z, 12 * z, 5, '#1E1830');
    this.disc(x - 6 * z + dx * 3, y - 8 * z + dy * 2, 3.4, '#FFE45A');
    this.disc(x + 6 * z + dx * 3, y - 8 * z + dy * 2, 3.4, '#FFE45A');
    this.text(q.pole, x, y + 8 * z, 17 * z, '#fff', 'center', 800);
    for (let i = 0; i < q.hp; i++) this.disc(x - (q.hp - 1) * 6 + i * 12, y - 28 * z, 4.6, '#7BE08A', INK, 2.5);
  }

  private car(q: Car, on: boolean): void {
    const x = X(q.px);
    const y = Y(q.py);
    const c = this.c;
    if (on) this.disc(x, y, 31 + Math.sin(this.time * 6) * 2, 'rgba(255,255,255,.35)', '#fff', 4);
    c.globalAlpha = q.shot || q.stun ? 0.55 : 1;
    this.disc(x - 15, y + 17, 9, '#3A3448', INK, 3);
    this.disc(x + 15, y + 17, 9, '#3A3448', INK, 3);
    this.box(x - 25, y - 2, 50, 18, 7, '#F5F1E4', INK, 4);
    // Nam châm chữ U trên nóc xe
    c.beginPath(); c.arc(x, y - 10, 14, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 16; c.stroke(); c.strokeStyle = POLE[q.pole]; c.lineWidth = 9; c.stroke();
    this.text(q.pole, x, y + 8, 16, POLE[q.pole], 'center', 800);
    c.globalAlpha = 1;
    if (q.stun) for (let i = 0; i < 3; i++) { const a = this.time * 5 + (i * TAU) / 3; this.disc(x + Math.cos(a) * 22, y - 28 + Math.sin(a) * 6, 5, '#FFCB3A', INK, 2); }
  }

  /** Mũi tên cho thấy trước robot sẽ bị xô về đâu. */
  private arrow(car: Car, t: Bot): void {
    const [dx, dy] = push(car, t);
    const n = this.sim.force;
    const x = X(t.x) + dx * 24;
    const y = Y(t.y) + dy * 24;
    const l = CELL * n - 10;
    const hot = this.sim.cx === t.x && this.sim.cy === t.y;
    const col = car.pole === t.pole ? '#FF9B2E' : '#36C08A';
    const ex = x + dx * l;
    const ey = y + dy * l;
    const p = [ex + dx * 15, ey + dy * 15, ex - dy * 14, ey + dx * 14, ex + dy * 14, ey - dx * 14];
    this.line([x, y, ex, ey], INK, hot ? 15 : 12);
    this.line([...p], INK, 7, true);
    this.line([x, y, ex, ey], col, hot ? 8 : 6);
    this.poly(p, col);
  }

  private beam(): void {
    const q = this.sim.shot;
    if (!q) return;
    const pts: number[] = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14; const w = Math.sin(u * 14 + this.time * 40) * 9 * Math.sin(u * Math.PI); const dx = q.x1 - q.x0; const dy = q.y1 - q.y0; const l = Math.hypot(dx, dy) || 1; pts.push(X(q.x0 + dx * u) - (dy / l) * w, Y(q.y0 + dy * u) + (dx / l) * w); }
    this.line(pts, INK, 11);
    this.line(pts, q.push ? '#FFB347' : '#7BE8BE', 6);
  }

  private side(): void {
    const s = this.sim;
    const b = s.board;
    const mine = s.stage === 'ban';
    this.box(600, 66, 340, 258, 14, '#F7F1E1', INK, 4);
    this.text(mine ? 'Lượt của bạn' : s.stage === 'danh' ? 'Robot đang đánh' : 'Robot đang đi', 770, 90, 24, mine ? '#2C8B57' : '#C23B2B', 'center', 800);
    b.cars.forEach((q, i) => {
      const y = 112 + i * 66;
      this.box(616, y, 308, 58, 10, i === s.sel && mine ? '#FFF' : '#E9E0CB', i === s.sel && mine ? POLE[q.pole] : INK, i === s.sel && mine ? 5 : 2.5);
      this.text(`Xe cực ${q.pole}`, 632, y + 20, 19, POLE[q.pole], 'left', 800);
      this.text(q.stun ? 'đang choáng, nghỉ lượt này' : q.shot ? 'xong rồi' : q.moved ? 'bấm robot thẳng hàng để bắn' : 'đi tới ô xanh, rồi bắn', 632, y + 42, 16, INK, 'left', 700);
    });
    this.line([618, 268, 646, 268], '#FF9B2E', 8);
    this.text('cùng cực: đẩy ra xa', 656, 268, 17, INK, 'left', 700);
    this.line([618, 298, 646, 298], '#36C08A', 8);
    this.text('khác cực: hút lại gần', 656, 298, 17, INK, 'left', 700);
    this.box(600, 336, 340, 54, 12, s.hints ? '#FFE49A' : '#CFC8B8', INK, 4);
    this.text(`Gợi ý, còn ${s.hints}`, 770, 364, 21, INK, 'center', 800);
    this.box(600, 402, 340, 64, 12, mine ? '#FFCB3A' : '#CFC8B8', INK, 5);
    this.text('Kết thúc lượt', 770, 435, 26, INK, 'center', 800);
    this.text(s.round === 1 && s.turn === 1 ? 'Ô gạch đỏ sắp bị đánh. Xô robot lệch đi để cứu nhà!' : 'Phím E kết thúc lượt, phím H xem gợi ý', 480, 516, s.round === 1 && s.turn === 1 ? 22 : 17, '#fff', 'center', 800, INK);
  }
}
