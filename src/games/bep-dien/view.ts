import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type BepDienSim, type Pot, POWERS, SX } from './sim';

const INK = '#33221F';
const HOT = ['#C9BDB0', '#F2B457', '#F0813A', '#E0402F'];

export class BepDienView extends View<BepDienSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#BFE0D6';
    c.fillRect(-20, -20, 1000, 580);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) this.box(x * 80 - 20 + (y % 2) * 40, 40 + y * 54, 76, 50, 4, (x + y) % 3 ? '#CBE8DF' : '#D6EFE7');
    this.rail();
    this.box(-20, 352, 1000, 210, 0, '#F1E4CF', INK, 5);
    s.pots.forEach((q, i) => this.stove(q, SX[i], i));
    this.meter();
    if (s.dark > 0) { c.fillStyle = 'rgba(25,18,35,.62)'; c.fillRect(-20, -20, 1000, 580); this.text(`Đang đóng lại aptomat, ${Math.ceil(s.dark)}`, 480, 300, 30, '#fff', 'center', 800, INK); }
  }

  /** Thanh treo phiếu gọi món: phiếu bên trái là món kế tiếp. */
  private rail(): void {
    const s = this.sim;
    this.box(20, 56, 740, 10, 5, '#8E979E', INK, 3);
    s.orders.forEach((o, i) => {
      const x = 28 + i * 146;
      const u = o.wait / o.max;
      const y = 62 + (u < 0.25 ? Math.sin(this.time * 30) * 2 : 0);
      this.box(x, y, 136, 84, 5, i === 0 ? '#FFF9E3' : '#F4EFE2', INK, i === 0 ? 5 : 3);
      this.food(o.dish.key, x + 28, y + 34, 0.62);
      this.text(o.dish.name, x + 92, y + 20, 15, INK, 'center', 800);
      this.text(`${o.dish.E} Wh`, x + 92, y + 40, 18, '#B8441F', 'center', 800);
      this.text(`≤ ${o.dish.max} W`, x + 92, y + 58, 14, INK, 'center', 700);
      this.bar(x + 10, y + 70, 116, 8, u, u < 0.3 ? '#E0402F' : '#58B368', '#DCD2BE');
    });
    if (!s.orders.length) this.text(s.left ? 'Đang chờ khách gọi món' : 'Hết khách, nấu nốt là xong ngày', 390, 104, 20, INK, 'center', 700);
  }

  private meter(): void {
    const s = this.sim;
    const over = s.load > s.limit;
    this.box(782, 58, 164, 92, 10, '#3B4650', INK, 4);
    this.text(`${vn(s.load / 1000, 1)} / ${vn(s.limit / 1000, 1)} kW`, 864, 78, 20, over ? '#FF8A70' : '#fff', 'center', 800);
    this.bar(796, 94, 136, 14, s.load / s.limit, over ? '#FF5A3C' : '#6FD39A', '#222A31');
    this.text(over ? 'QUÁ TẢI' : 'aptomat', 838, 130, 15, over ? '#FF8A70' : '#B9C6D0', 'center', 800);
    this.bar(882, 123, 50, 10, s.trip, '#FF5A3C', '#222A31');
  }

  private stove(q: Pot, x: number, i: number): void {
    const s = this.sim;
    const c = this.c;
    const k = POWERS.indexOf(q.p);
    if (s.kb && s.sel === i) this.box(x - 104, 160, 208, 368, 18, 'rgba(255,255,255,.35)', '#fff', 4);
    // Mặt bếp đỏ dần theo công suất
    this.box(x - 88, 346, 176, 38, 12, '#4A4350', INK, 5);
    c.beginPath(); c.ellipse(x, 352, 66, 10, 0, 0, TAU); c.fillStyle = HOT[k]; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    if (k) for (let j = -1; j <= 1; j++) this.line([x + j * 40, 340, x + j * 40 + Math.sin(this.time * 9 + j) * 5, 340 - k * 5], HOT[k], 5);
    if (q.dish) this.pot(q, x);
    else {
      c.setLineDash([10, 8]);
      this.line([x - 56, 338, x - 56, 262, x + 56, 262, x + 56, 338], 'rgba(51,34,31,.35)', 4);
      c.setLineDash([]);
      this.text(s.orders.length ? 'Bấm để đặt món' : 'Bếp trống', x, 300, 17, INK, 'center', 700);
      if (q.flash > 0) this.disc(x, 280, 60 * (1 - q.flash) + 20, `rgba(255,226,120,${q.flash * 0.7})`);
    }
    POWERS.forEach((w, j) => {
      const bx = x - 92 + j * 46;
      const bad = q.dish && w > q.dish.max;
      this.box(bx + 2, 400, 42, 62, 8, j === k ? HOT[j] : '#FFFBF0', INK, j === k ? 5 : 3);
      this.text(j === 0 ? 'tắt' : vn(w / 1000, w % 1000 ? 1 : 0), bx + 23, 425, j === 0 ? 17 : 21, j === k && j > 1 ? '#fff' : INK, 'center', 800);
      if (j) this.text(bad ? 'cháy' : 'kW', bx + 23, 446, 13, bad ? '#C8321F' : j === k && j > 1 ? '#fff' : INK, 'center', 700);
    });
    if (q.dish) {
      const left = Math.max(0, q.dish.E - q.e);
      this.text(q.p && left ? `còn ${Math.round(left)} Wh, ${vn(left / (q.p / 60), 0)} phút` : `${Math.round(q.e)} / ${q.dish.E} Wh`, x, 486, 17, INK, 'center', 800);
      this.text(`${q.dish.name}, tối đa ${q.dish.max} W`, x, 510, 15, INK, 'center', 700);
    }
  }

  private pot(q: Pot, x: number): void {
    const s = this.sim;
    const d = q.dish;
    if (!d) return;
    const u = q.e / d.E;
    const st = s.ripe(q);
    const hop = st === 'chin' ? Math.abs(Math.sin(this.time * 9)) * 5 : 0;
    const y = 338 - hop;
    const flat = d.key === 'trung' || d.key === 'thit';
    if (flat) {
      this.line([x + 50, y - 16, x + 92, y - 26], INK, 13);
      this.poly([x - 58, y - 24, x + 58, y - 24, x + 44, y, x - 44, y], '#5F6B78');
      this.line([x - 58, y - 24, x + 58, y - 24, x + 44, y, x - 44, y], INK, 5, true);
    } else {
      this.box(x - 54, y - 62, 108, 62, 12, '#C7D3DC', INK, 5);
      this.box(x - 72, y - 46, 18, 12, 5, '#8E979E', INK, 4);
      this.box(x + 54, y - 46, 18, 12, 5, '#8E979E', INK, 4);
    }
    this.food(d.key, x, y - (flat ? 34 : 70), 1, u);
    if (q.p) for (let i = 0; i < 3; i++) { const t = (this.time * 0.8 + i / 3) % 1; this.disc(x - 26 + i * 26, y - 92 - t * 34, 6 + t * 7, `rgba(255,255,255,${0.5 * (1 - t)})`); }
    if (q.smoke > 0.05 || st === 'khet') for (let i = 0; i < 4; i++) { const t = (this.time * 1.2 + i / 4) % 1; this.disc(x - 30 + i * 20, y - 60 - t * 60, 10 + t * 12, `rgba(50,40,45,${0.75 * (1 - t)})`); }
    // Vòng đo: cung xanh là vùng chín tới
    const gy = 216;
    const A = (v: number): number => -Math.PI * 1.25 + (v / 1.5) * Math.PI * 1.5;
    const c = this.c;
    const arc = (a: number, b: number, col: string, w: number): void => { c.beginPath(); c.arc(x, gy, 32, A(a), A(b)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    this.disc(x, gy, 43, '#fff', INK, 4);
    arc(0, 1.5, '#E4DACA', 12);
    arc(1 + s.tol, 1.5, '#E98A7A', 12);
    arc(1, 1 + s.tol, '#4DB860', 14);
    const a = A(Math.min(1.5, u));
    this.line([x, gy, x + Math.cos(a) * 34, gy + Math.sin(a) * 34], INK, 6);
    this.disc(x, gy, 7, INK);
    if (st === 'chin') this.text('Dọn!', x, gy + 58, 23, '#2C8B3E', 'center', 800, '#fff');
    else if (q.smoke > 0.05) this.text('Lửa to quá', x, gy + 58, 20, '#C8321F', 'center', 800, '#fff');
  }

  private food(k: string, x: number, y: number, z: number, u = 1): void {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.scale(z, z);
    const done = Math.min(1, u);
    if (k === 'trung') { c.beginPath(); c.ellipse(0, 6, 38, 13, 0, 0, TAU); c.fillStyle = u > 1.2 ? '#C99A5A' : '#FFFDF5'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); this.disc(2, 2, 12, '#FFB52E', INK, 3); }
    else if (k === 'thit') { this.box(-34, -8, 68, 24, 12, done < 0.6 ? '#E88A86' : u > 1.2 ? '#5A3A2E' : '#A65B3A', INK, 4); for (const q of [-16, 0, 16]) this.line([q - 5, -4, q + 5, 12], INK, 4); }
    else if (k === 'canh') { c.beginPath(); c.ellipse(0, 8, 46, 11, 0, 0, TAU); c.fillStyle = '#9CD67A'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); for (const q of [-22, 0, 22]) this.disc(q, 5 + Math.sin(this.time * 6 + q) * 2, 7, q ? '#4E9E45' : '#F0813A', INK, 3); }
    else if (k === 'com') { c.beginPath(); c.arc(0, 14, 38, Math.PI, 0); c.closePath(); c.fillStyle = u > 1.2 ? '#D8B98A' : '#FFFEF8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); for (const q of [-16, 0, 16]) this.line([q, -2 + Math.abs(q) / 4, q + 5, 2 + Math.abs(q) / 4], '#C9BDB0', 3); }
    else { c.beginPath(); c.ellipse(0, 8, 46, 11, 0, 0, TAU); c.fillStyle = '#D9A05A'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); this.line([-24, 4, -8, 10, 8, 3, 24, 9], '#FFF6DE', 5); this.box(-8, -16, 34, 11, 5, '#F6EAD2', INK, 3); }
    c.restore();
  }
}
