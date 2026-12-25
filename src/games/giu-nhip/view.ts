import { clamp, vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type GiuNhipSim, LX, LY0, LY1, PLANTS } from './sim';

const INK = '#1C2440';
const COL = ['#D9663C', '#3E9ED6', '#E9B23A'];

export class GiuNhipView extends View<GiuNhipSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = s.shift?.tint ?? '#E9E2D0';
    c.fillRect(-20, -20, 1000, 580);
    if (s.shift) { const h = s.clock(); const dark = clamp(Math.abs(h - 12) - 5.5, 0, 1.5) / 1.5; c.fillStyle = `rgba(24,30,66,${dark * 0.5})`; c.fillRect(-20, -20, 1000, 580); }
    this.forecast();
    this.levers();
    this.rotor();
  }

  /** Dải dự báo: đường tải trôi sang trái, cột màu là công suất đang phát. */
  private forecast(): void {
    const s = this.sim;
    const c = this.c;
    const [x0, y0, w, h] = [20, 62, 570, 212];
    this.box(x0, y0, w, h, 14, '#232E52', INK, 4);
    c.save();
    c.beginPath();
    c.roundRect(x0 + 2, y0 + 2, w - 4, h - 4, 12);
    c.clip();
    const X = (t: number): number => x0 + 112 + ((t - s.t) / s.ahead) * (w - 112);
    const top = s.shift ? Math.max(760, s.shift.peak * 1.22) : 760;
    const Y = (p: number): number => y0 + h - 14 - (clamp(p, 0, top * 1.18) / top) * (h - 34);
    for (let q = 0; q <= top - 60; q += 100) this.line([x0, Y(q), x0 + w, Y(q)], 'rgba(255,255,255,.08)', 2);
    const pts: number[] = [];
    for (let i = -20; i <= 100; i++) { const t = s.t + (i / 100) * s.ahead; pts.push(X(t), Y(s.net(Math.max(0, t)))); }
    this.poly([...pts, x0 + w + 20, y0 + h, x0 - 20, y0 + h], '#46548A');
    if (s.shift) {
      // Vạch giờ trong ngày, giờ cao điểm tô vàng
      const q = s.shift.hour;
      for (let k = Math.floor(s.clock()); k <= Math.min(24, s.clock(s.t + s.ahead)); k++) {
        const x = X(k * q);
        if (k >= 17 && k < 20) this.box(x, y0 + h - 22, q * (w - 112) / s.ahead, 22, 0, 'rgba(255,216,77,.5)');
        this.line([x, y0 + h - 22, x, y0 + h], 'rgba(255,255,255,.45)', 2);
        if (k % (s.ahead / q > 5 ? 2 : 1) === 0 && x > x0 + 90) this.text(`${k}h`, x + 5, y0 + h - 11, 14, '#fff', 'left', 700, INK);
      }
      const free = s.sunAt(s.t) + s.windAt(s.t);
      const kho = s.storeAt(s.t);
      if (Math.abs(kho) > 5) this.text(kho > 0 ? `Kho pin đang nạp ${Math.round(kho)} MW` : `Kho pin đang xả ${Math.round(-kho)} MW`, x0 + w - 12, y0 + 62, 14, '#9BD8FF', 'right', 700, INK);
      if (free > 8) this.text(`Nắng và gió đang gánh ${Math.round(free)} MW`, x0 + w - 12, y0 + 44, 14, '#8FF0B0', 'right', 700, INK);
    }
    // Khung giờ có biến động
    for (const e of s.events) {
      const a = X(e.at);
      const b = X(e.end);
      c.globalAlpha = 0.22;
      this.box(a, y0, b - a, h, 0, e.dem + e.sun * -1 > 0 ? '#FF7A50' : '#6FD3F2');
      c.globalAlpha = 1;
      if (b > x0 + 118 && a < x0 + w - 60) this.text(e.name, clamp((a + b) / 2, x0 + 230, x0 + w - 110), y0 + 22, 16, '#fff', 'center', 800, INK);
    }
    this.line(pts, '#fff', 4);
    // Nốt cần bắt: khớp thì sáng vàng rồi nổ tan, hụt thì xám
    for (const n of s.notes) {
      const age = s.t - n.at; const x = X(n.at); const y = Y(s.net(n.at));
      if (n.got === 1) { if (age < 0.5) { c.globalAlpha = 1 - age * 2; this.disc(x, y, 11 + age * 50, 'rgba(0,0,0,0)', n.big ? '#FFD84D' : '#8FF0B0', 5); c.globalAlpha = 1; } continue; }
      const near = n.got === 0 && n.at - s.t < 1.2;
      this.disc(x, y, near ? 12 + Math.sin(this.time * 18) * 1.5 : 10, n.got === 2 ? '#7C86A8' : '#FFD84D', INK, 3);
      this.text('♪', x, y + 1, 14, INK, 'center', 800);
    }
    // Cột nguồn phát hiện tại
    let q = 0;
    s.out.forEach((p, i) => {
      if (p > 1) this.box(x0 + 86, Y(q + p), 52, Y(q) - Y(q + p), 3, COL[i], INK, 2.5);
      q += p;
    });
    const ok = Math.abs(s.gap) < s.gov + 12;
    this.line([x0 + 78, Y(q), x0 + 148, Y(q)], ok ? '#8FF0B0' : '#FFD84D', 6);
    this.disc(X(s.t), Y(s.net(s.t)), 8, '#fff', INK, 3);
    this.box(x0 - 4, y0 - 4, 82, h + 8, 0, '#232E52');
    c.restore();
    this.text('Cần', x0 + 40, y0 + 60, 15, '#C9D3F2', 'center', 700);
    this.text(String(Math.round(s.net(s.t))), x0 + 40, y0 + 82, 24, '#fff', 'center', 800);
    this.text('Phát', x0 + 40, y0 + 122, 15, '#C9D3F2', 'center', 700);
    this.text(String(Math.round(s.supply)), x0 + 40, y0 + 144, 24, ok ? '#8FF0B0' : '#FFD84D', 'center', 800);
    this.text('MW', x0 + 40, y0 + 172, 14, '#C9D3F2', 'center', 700);
  }

  private levers(): void {
    const s = this.sim;
    PLANTS.forEach((p, i) => {
      const x = LX[i];
      const on = s.sel === i;
      this.box(x - 90, 286, 180, 244, 14, on ? '#FFFBEF' : '#DDD4BC', on ? COL[i] : INK, on ? 5 : 3);
      this.text(p.name, x, 306, 18, INK, 'center', 800);
      this.box(x - 7, LY0, 14, LY1 - LY0, 7, '#9A9280', INK, 3);
      const y = (v: number): number => LY1 - (v / s.tops[i]) * (LY1 - LY0);
      this.box(x - 7, y(s.out[i]), 14, LY1 - y(s.out[i]), 5, COL[i], INK, 3);
      this.line([x - 22, y(s.out[i]), x + 22, y(s.out[i])], COL[i], 5);
      if (s.fault?.i === i) {
        // Phần công suất không dùng được trong lúc sửa
        const top = y(s.cap(i));
        this.box(x - 12, LY0, 24, top - LY0, 5, Math.sin(this.time * 14) > 0 ? '#E8503A' : '#B3341E', INK, 3);
      }
      if (on && s.stuck) this.box(x - 39, y(s.want[i]) - 19, 78, 38, 13, '#8FF0B0', INK, 3);
      this.box(x - 32, y(s.want[i]) - 12, 64, 24, 9, COL[i], INK, 4);
      this.text(String(Math.round(s.want[i])), x, y(s.want[i]) + 1, 17, i === 2 ? INK : '#fff', 'center', 800);
      if (p.k === 'nuoc') {
        this.box(x + 40, LY0, 16, LY1 - LY0, 5, '#C9C0A8', INK, 2.5);
        const h = (s.lake / 100) * (LY1 - LY0);
        this.box(x + 40, LY1 - h, 16, h, 5, s.lake < 20 ? '#E8503A' : '#3E9ED6', INK, 2.5);
      }
      if (s.fault?.i === i) {
        for (let k = 0; k < 4; k++) { const a = (this.time * 0.9 + k / 4) % 1; this.disc(x - 46 + Math.sin(k * 5 + this.time * 2) * 8, 372 - a * 52, 7 + a * 9, `rgba(70,66,80,${0.55 * (1 - a)})`); }
        this.text(`Đang sửa, còn ${Math.ceil(s.fault.left)} s`, x, 513, 15, '#B3341E', 'center', 800);
      } else this.text(p.note, x, 513, 14, '#5B5648', 'center', 700);
    });
  }

  /** Rôto quay thật nhanh chậm theo f, kèm kim tần số lớn. */
  private rotor(): void {
    const s = this.sim;
    const c = this.c;
    const x = 770;
    const y = 206;
    const off = Math.abs(s.f - 50);
    const good = off < s.band;
    this.box(606, 62, 336, 468, 16, good ? '#CFE8D2' : s.f > 50 ? '#F6D3B8' : '#C6D3EE', INK, 4);
    this.disc(x, y, 118, '#7F889E', INK, 5);
    this.disc(x, y, 92, '#E9E2D0', INK, 4);
    for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; this.disc(x + Math.cos(a) * 105, y + Math.sin(a) * 105, 11, '#D98A4A', INK, 3); }
    c.save();
    c.translate(x, y);
    c.rotate(s.ang);
    for (const q of [0, 1]) {
      c.rotate(Math.PI);
      c.beginPath();
      c.moveTo(-26, 0); c.lineTo(-30, -70); c.quadraticCurveTo(0, -92, 30, -70); c.lineTo(26, 0);
      c.closePath();
      c.fillStyle = q ? '#E8503A' : '#3B6FD9';
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 4;
      c.stroke();
      this.text(q ? 'N' : 'S', 0, -48, 30, '#fff', 'center', 800);
    }
    c.restore();
    this.disc(x, y, 17, '#C9CEDC', INK, 4);
    // Thước tần số
    const X = (f: number): number => 774 + (f - 50) * 60;
    this.box(620, 398, 308, 34, 10, '#F7F2E4', INK, 4);
    this.box(X(50 - s.band), 401, X(50 + s.band) - X(50 - s.band), 28, 5, '#8FD9A0');
    this.box(X(49.82), 401, X(50.18) - X(49.82), 28, 4, '#3FA463');
    for (let f = 48; f <= 52; f++) { this.line([X(f), 436, X(f), 444], INK, 3); this.text(String(f), X(f), 456, 15, INK, 'center', 700); }
    const px = clamp(X(s.f), 630, 918);
    this.poly([px, 408, px - 13, 386, px + 13, 386], '#E8503A');
    this.line([px, 408, px - 13, 386, px + 13, 386], INK, 3.5, true);
    this.text(`${vn(s.f, 2)} Hz`, x, 358, 42, good ? '#21693B' : '#B3341E', 'center', 800);
    if (s.warn > 0.2) {
      this.bar(640, 474, 268, 14, s.warn / 6, '#E8503A', '#fff');
      this.text(s.f > 50 ? 'Phát thừa, giảm bớt!' : 'Phát thiếu, tăng lên!', x, 508, 21, '#B3341E', 'center', 800);
    } else if (s.shift && s.t < 5) { this.text(s.shift.season, x, 496, 19, INK, 'center', 800); } else if (s.day === 1 && s.t < 16) { this.text('Kéo cần gạt cho cột màu chạm', x, 486, 18, INK, 'center', 800); this.text('đường trắng, bắt lấy nốt vàng', x, 509, 18, INK, 'center', 800); } else this.text(off < 0.18 ? 'Quay đều tăm tắp' : 'Trong vùng xanh', x, 496, 19, INK, 'center', 800);
  }
}
