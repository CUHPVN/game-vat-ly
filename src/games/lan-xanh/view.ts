import { vn } from '../../core/types';
import { View } from '../../shell/view';
import { type Car, type LanXanhSim, LANE, PX, VMAX, VMIN } from './sim';

const INK = '#22303C';
const CAR = 400;

export class LanXanhView extends View<LanXanhSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#8CC66F'; c.fillRect(-20, -20, 1000, 580);
    const y = (m: number): number => CAR - (m - s.s) * PX;
    for (let i = Math.floor(s.s / 12) - 2; i < s.s / 12 + 6; i++) {
      const yy = y(i * 12); const k = ((i * 7919) % 97 + 97) % 97;
      this.box(-20, yy, 1000, 48, 0, i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.03)');
      if (k % 3 === 0) this.house(255 - (k % 2) * 6, yy, ['#F4C9A8', '#CFE3F2', '#F7E1A0'][Math.floor(k / 3) % 3]); else this.tree(262 - (k % 5) * 7, yy + 10);
      if (k % 4 === 0) this.house(706, yy + 8, ['#E7B7C3', '#D9E8C4', '#F4C9A8'][k % 3]); else this.tree(700 + (k % 5) * 7, yy + 20);
    }
    // Mặt đường ba làn
    this.box(480 - LANE * 1.62, -20, LANE * 3.24, 580, 0, '#5B6670');
    this.box(480 - LANE * 1.62 - 14, -20, 14, 580, 0, '#D9D3C5'); this.box(480 + LANE * 1.62, -20, 14, 580, 0, '#D9D3C5');
    for (const k of [-0.5, 0.5]) for (let i = Math.floor(s.s / 6) - 4; i < s.s / 6 + 11; i++) this.box(480 + k * LANE - 3, y(i * 6), 6, 24, 2, 'rgba(255,255,255,.75)');
    for (const l of s.lights) this.cross(y(l.at), s.isGreen(l), l.done);
    for (const m of s.meals) if (!m.got) this.meal(480 + m.lane * LANE, y(m.s) + Math.sin(this.time * 5) * 3);
    for (const q of s.cars) this.car(q, y(q.s));
    if (!(s.safe > 0 && Math.floor(this.time * 12) % 2)) this.rider(480 + s.lane * LANE, CAR);
    this.gauge(); this.board();
    if (s.phase === 'playing' && s.passed < 4) this.text(s.passed < 2 ? 'Rê lên là đi nhanh, xuống là đi chậm. Giữ kim trong vạch xanh' : 'Lách sang làn trống để vượt xe', 480, 520, 20, '#fff', 'center', 800, INK);
  }

  private house(x: number, y: number, col: string): void { this.box(x - 42, y - 26, 84, 56, 6, col, INK, 3); this.poly([x - 48, y - 24, x, y - 50, x + 48, y - 24], '#C9604C'); this.line([x - 48, y - 24, x, y - 50, x + 48, y - 24], INK, 3, true); this.box(x - 24, y - 10, 16, 16, 3, '#FFF6D8', INK, 2.5); this.box(x + 8, y - 10, 16, 16, 3, '#FFF6D8', INK, 2.5); }
  private tree(x: number, y: number): void { this.disc(x, y, 21, '#4E9A55', INK, 3); this.disc(x - 6, y - 6, 9, '#6FB86C'); }

  private cross(y: number, green: boolean, done: boolean): void {
    if (y < -140 || y > 640) return;
    this.box(-20, y - 78, 1000, 66, 0, '#5B6670');
    for (let i = 0; i < 9; i++) this.box(480 - LANE * 1.5 + i * 32, y - 8, 18, 22, 2, '#F4F4EE');
    this.box(480 - LANE * 1.62, y + 18, LANE * 3.24, 7, 2, '#fff');
    if (!green) for (let i = 0; i < 4; i++) { const x = ((this.time * 230 + i * 260) % 1100) - 70; this.box(x - 32, y - 62, 64, 30, 9, ['#E8B23A', '#7FB2DD', '#D86F6F', '#93C47D'][i], INK, 3); this.box(x - 12, y - 58, 26, 22, 5, '#DCEBF5', INK, 2); }
    if (done) return;
    // Giàn đèn
    this.line([480 - LANE * 1.72, y - 90, 480 + LANE * 1.72, y - 90], INK, 9);
    for (const k of [-1, 0, 1]) { this.box(480 + k * LANE - 30, y - 106, 60, 30, 12, INK); this.disc(480 + k * LANE - 14, y - 91, 10, green ? '#5a2a2a' : '#FF4B3E'); this.disc(480 + k * LANE + 14, y - 91, 10, green ? '#3BE07A' : '#1f4a30'); }
  }

  private meal(x: number, y: number): void { this.disc(x, y, 20, 'rgba(255,240,170,.5)'); this.box(x - 14, y - 11, 28, 22, 5, '#fff', INK, 3); this.box(x - 14, y - 11, 28, 8, 3, '#F26B4E', INK, 3); }

  private car(q: Car, y: number): void {
    const x = 480 + q.lane * LANE;
    if (y < -80 || y > 620) return;
    if (q.kind === 'oto') { this.box(x - 24, y - 42, 48, 84, 12, '#5E97D0', INK, 4); this.box(x - 18, y - 24, 36, 18, 5, '#D6ECF8', INK, 2.5); this.box(x - 18, y + 16, 36, 12, 4, '#D6ECF8', INK, 2.5); this.box(x - 20, y + 36, 11, 6, 2, '#FF5A50'); this.box(x + 9, y + 36, 11, 6, 2, '#FF5A50'); } else {
      const bike = q.kind === 'xedap';
      this.box(x - 4, y - 34, 8, 20, 4, INK); this.box(x - 4, y + 14, 8, 20, 4, INK);
      this.box(x - (bike ? 4 : 11), y - 20, bike ? 8 : 22, 44, 7, bike ? '#E7E2D5' : '#D8574B', INK, 3); this.line([x - 18, y - 15, x + 18, y - 15], INK, 5);
      this.box(x - 15, y - 8, 30, 22, 9, bike ? '#F2C14E' : '#6BA368', INK, 3); this.disc(x, y - 4, 10, bike ? '#F6CFA6' : '#fff', INK, 3);
    }
    if (this.sim.level < 3) this.text(`${Math.round(q.v)} m/s`, x, y + 54, 14, '#fff', 'center', 800, INK);
  }

  private rider(x: number, y: number): void {
    const s = this.sim; const lean = Math.sin(this.time * 14) * 0.8;
    if (s.v > 20) for (const k of [-16, 0, 16]) this.line([x + k, y + 46, x + k, y + 46 + (s.v - 18) * 4], 'rgba(255,255,255,.5)', 3);
    this.box(x - 5, y - 42, 10, 24, 5, INK); this.box(x - 5, y + 18, 10, 24, 5, INK);
    this.box(x - 12, y - 28, 24, 56, 9, '#F26B4E', INK, 4); this.line([x - 21, y - 20, x + 21, y - 20], INK, 6);
    this.box(x - 17, y - 12 + lean, 34, 24, 10, '#2E9C8E', INK, 3.5); this.disc(x, y - 7 + lean, 12, '#FFD25A', INK, 3.5); this.box(x - 8, y - 17 + lean, 16, 6, 3, INK);
    this.box(x - 17, y + 12, 34, 28, 6, '#fff', INK, 3.5); this.text('CƠM', x, y + 27, 13, '#F26B4E', 'center', 800);
    this.box(x - 14, y + 42, 28, 6, 3, s.want < s.v - 1.5 ? '#FF3B30' : '#8f3a30');
  }

  /** Thước tốc độ: vạch xanh là khoảng tốc độ tới nơi đúng lúc đèn xanh. */
  private gauge(): void {
    const s = this.sim; const x = 60; const t = 96; const h = 380;
    const at = (v: number): number => t + h - ((v - VMIN) / (VMAX - VMIN)) * h;
    this.box(x - 34, t - 34, 150, h + 66, 16, 'rgba(255,255,255,.93)', INK, 4);
    this.text('m/s', x + 18, t - 16, 16, INK, 'center', 800);
    this.box(x, t, 34, h, 8, '#F3B1A8', INK, 3);
    for (const [a, b] of s.windows()) this.box(x, at(b), 34, Math.max(5, at(a) - at(b)), 4, '#35C56E', INK, 2.5);
    for (let v = 4; v <= 28; v += 4) this.text(String(v), x - 14, at(v), 15, INK, 'center', 700);
    const y = at(s.want); this.line([x - 2, y, x + 36, y], 'rgba(34,48,60,.35)', 5);
    const n = at(s.v); this.poly([x + 36, n, x + 56, n - 13, x + 56, n + 13], '#F26B4E'); this.line([x + 36, n, x + 56, n - 13, x + 56, n + 13], INK, 3, true);
    this.text(vn(s.v, 0), x + 82, n, 28, INK, 'center', 800);
  }

  private board(): void {
    const s = this.sim; const l = s.light; const g = s.isGreen(l); const x = 770;
    this.box(x, 74, 176, 208, 16, 'rgba(255,255,255,.93)', INK, 4);
    this.text('Đèn tới', x + 88, 98, 17, '#5b6670', 'center', 700);
    this.text(`${Math.max(0, Math.round(s.dist))} m`, x + 88, 130, 34, INK, 'center', 800);
    this.disc(x + 34, 176, 17, g ? '#35C56E' : '#FF4B3E', INK, 3.5);
    this.text(g ? 'còn xanh' : 'còn đỏ', x + 60, 166, 16, '#5b6670', 'left', 700); this.text(`${vn(s.turnIn(l), 1)} s`, x + 60, 187, 22, INK, 'left', 800);
    // Phép chia v = s : t: lượt xanh này còn kịp thì tính lượt này, không thì tính tới giữa lượt xanh gần nhất mà xe chạy kịp
    const now = g && s.dist / Math.max(0.1, s.turnIn(l)) <= VMAX;
    let t = now ? s.turnIn(l) : s.turnIn(l) + (g ? l.T - l.on : 0) + l.on / 2;
    while (s.dist / t > VMAX) t += l.T;
    this.box(x + 12, 210, 152, 60, 10, '#E8F6EC');
    this.text(now ? 'Kịp xanh này thì cần' : g ? 'Chờ lượt xanh sau' : 'Tới giữa đèn xanh', x + 88, 225, 13, '#3f6b50', 'center', 700);
    this.text(`${Math.round(s.dist)} : ${vn(t, 1)} = ${vn(Math.round(s.dist) / Number(t.toFixed(1)), 1)} m/s`, x + 88, 250, 17, '#1E8A4C', 'center', 800);
    const f = s.left / 45; this.text('Giờ giao cơm', x + 88, 304, 15, '#fff', 'center', 800, INK); this.bar(x + 8, 316, 160, 15, f, s.left < 8 ? '#FF5A50' : '#FFD25A', 'rgba(34,48,60,.55)');
  }
}
