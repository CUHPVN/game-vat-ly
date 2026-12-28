import { type Fx, H, vn, W } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { isTouch } from '../../shell/words';
import { LAP, type Noise, ratio, shown, swing } from './physics';
import { ROOM_NAMES, reckon, type VetSangSim } from './sim';

/** Màn hình: 10 × 8 ô, tâm ở (CX, CY), mỗi ô D điểm ảnh. */
const CX = 326;
const CY = 292;
const D = 55;
const PHOS = '#8CFFC1';
const RED = '#FF5468';
const X = (x: number): number => CX + x * D;
const Y = (y: number): number => CY - y * D;

export class VetSangView extends View<VetSangSim> {
  private trail: { x: number; y: number; a: number }[] = [];
  private last = -1;
  private flare = 0;

  protected override onFx(e: Fx): void {
    const x = X(e.x); const y = Y(e.y);
    if (e.kind === 'spark') { this.burst(x, y, '#FFD24A', 14, 170, 0); this.ring(x, y, 34, '#FFD24A'); }
    if (e.kind === 'crash') { this.burst(x, y, RED, 26, 260, 0); this.shake(9); this.flash(RED, 0.16); }
    if (e.kind === 'clear') { this.flare = 1; for (let i = 1; i < 4; i++) this.ring(X(0), Y(0), 70 * i, PHOS); }
  }

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    this.flare = Math.max(0, this.flare - dt * 1.2);
    // Vỏ máy
    c.fillStyle = '#2C2A28'; c.fillRect(0, 0, W, H);
    this.box(18, 50, W - 36, H - 62, 26, '#CDBE9E', '#17140F', 4);
    this.box(28, 60, W - 56, H - 82, 20, '#DCCFB2');
    for (const [x, y] of [[40, 72], [W - 40, 72], [40, H - 34], [W - 40, H - 34]]) { this.disc(x, y, 6, '#9A8D70', '#5E543F', 2); this.line([x - 3, y - 3, x + 3, y + 3], '#5E543F', 2); }
    this.screen(c, dt);
    this.panel(c);
    if (s.part === 4) return;
    const say = s.sayT > 0 ? s.say : s.part < 3 && s.wait > 0 && !s.hits && !s.got ? ROOM_NAMES[s.part] : s.level === 0 && s.part === 0 && s.phase === 'playing' && !this.guided ? isTouch() ? 'Kéo ngón tay lên cho vạch dài ra tới hai tia' : 'Giữ W cho vạch dài ra tới hai tia' : '';
    if (say) { c.font = '700 19px "Baloo 2 Variable", sans-serif'; const w = c.measureText(say).width + 44; this.box(CX - w / 2, H - 62, w, 34, 12, '#F1E7D2', '#17140F', 3); this.text(say, CX, H - 44, 19, '#26221E'); }
  }

  private screen(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const w = 10 * D; const h = 8 * D;
    this.box(CX - w / 2 - 14, CY - h / 2 - 14, w + 28, h + 28, 34, '#1E1B18', '#17140F', 4);
    c.save();
    c.beginPath(); c.roundRect(CX - w / 2, CY - h / 2, w, h, 22); c.clip();
    c.fillStyle = '#0C2420'; c.fillRect(CX - w / 2, CY - h / 2, w, h);
    const glow = c.createRadialGradient(CX, CY, 20, CX, CY, 330);
    glow.addColorStop(0, `rgba(60,170,130,${0.2 + this.flare * 0.3})`); glow.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = glow; c.fillRect(CX - w / 2, CY - h / 2, w, h);
    c.strokeStyle = 'rgba(140,255,193,.13)'; c.lineWidth = 1;
    for (let i = -4; i <= 4; i++) { this.line([X(i), Y(4), X(i), Y(-4)], 'rgba(140,255,193,.12)', 1); if (Math.abs(i) < 4) this.line([X(-5), Y(i), X(5), Y(i)], 'rgba(140,255,193,.12)', 1); }
    this.line([X(-5), Y(0), X(5), Y(0)], 'rgba(140,255,193,.3)', 1.5);
    this.line([X(0), Y(4), X(0), Y(-4)], 'rgba(140,255,193,.3)', 1.5);
    for (let i = -24; i <= 24; i++) { this.line([X(i / 5), Y(0) - 3, X(i / 5), Y(0) + 3], 'rgba(140,255,193,.25)', 1); if (Math.abs(i) < 20) this.line([X(0) - 3, Y(i / 5), X(0) + 3, Y(i / 5)], 'rgba(140,255,193,.25)', 1); }
    if (s.part === 4) this.song(c);
    else if (s.part === 3) this.gauge(c);
    else this.play(c, dt);
    // Mặt kính
    c.fillStyle = 'rgba(255,255,255,.045)';
    c.beginPath(); c.moveTo(CX - w / 2, CY - h / 2); c.lineTo(CX - w / 2 + 210, CY - h / 2); c.lineTo(CX - w / 2 + 40, CY + h / 2); c.lineTo(CX - w / 2, CY + h / 2); c.fill();
    c.restore();
  }

  /** Đường đốm sắp đi nếu giữ yên tay: đậm ở phần tư vòng kế tiếp, nhạt dần về sau. */
  private path(c: CanvasRenderingContext2D, bold: boolean): void {
    const s = this.sim;
    const [a, b0] = s.shape();
    const sg = s.inv ? -1 : 1;
    const ph0 = (s.clock / 60 / LAP) * TAU;
    const at = (ph: number): [number, number] => [a * Math.cos(ph), sg * (s.straight ? -b0 * Math.cos(ph) : b0 * Math.sin(ph))];
    for (let k = 0; k < 60; k++) {
      const [x0, y0] = at(ph0 + (k / 60) * TAU); const [x1, y1] = at(ph0 + ((k + 1) / 60) * TAU);
      const near = k < 22 ? 1 - k / 22 : 0;
      this.line([X(x0), Y(y0), X(x1), Y(y1)], `rgba(140,255,193,${bold ? 0.85 : 0.16 + near * 0.42})`, bold ? 4 : 2 + near * 1.6);
    }
    if (bold) return;
    // Mũi tên nhỏ cho biết chiều chạy
    for (const k of [0.16, 0.41, 0.66, 0.91]) {
      const [x, y] = at(ph0 + k * TAU); const [x2, y2] = at(ph0 + k * TAU + 0.05);
      const an = Math.atan2(Y(y2) - Y(y), X(x2) - X(x));
      if (Math.hypot(x2 - x, y2 - y) < 0.012) continue;
      c.save(); c.translate(X(x), Y(y)); c.rotate(an); c.globalAlpha = 0.6;
      this.line([-5, -5, 1, 0, -5, 5], PHOS, 2.5); c.restore(); c.globalAlpha = 1;
    }
  }

  private play(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const time = s.clock / 60;
    for (const v of s.room.valves ?? []) this.valve(c, v);
    this.path(c, false);
    s.room.noise.forEach((h) => this.noise(c, h, time));
    s.room.stars.forEach((q, i) => {
      if ((s.got >> i) & 1) return;
      const on = shown(s.room, i, s.got);
      this.star(c, X(q.x), Y(q.y), on ? 13 + Math.sin(this.time * 5 + i) * 1.6 : 8, on);
    });
    if (s.clock !== this.last) {
      if (s.clock < this.last) this.trail = [];
      this.last = s.clock;
      if (!s.dead) this.trail.push({ x: s.x, y: s.y, a: 1 });
    }
    for (const p of this.trail) p.a -= dt * 1.5;
    this.trail = this.trail.filter((p) => p.a > 0);
    for (let i = 1; i < this.trail.length; i++) {
      const p = this.trail[i - 1]; const q = this.trail[i];
      if (Math.hypot(p.x - q.x, p.y - q.y) > 1.2) continue;
      this.line([X(p.x), Y(p.y), X(q.x), Y(q.y)], `rgba(140,255,193,${q.a * 0.75})`, 2 + q.a * 4);
    }
    if (s.dead > 0) return;
    const wake = s.wait > 0 ? 0.6 + 0.4 * Math.sin(this.time * 16) : 1;
    c.globalAlpha = 0.28 * wake; this.disc(X(s.x), Y(s.y), 20 + s.flip * 16, PHOS); c.globalAlpha = 1;
    this.disc(X(s.x), Y(s.y), 9, '#EFFFF6');
    // Chấm có hai con mắt nhìn về phía sắp tới
    const n = this.trail.length; const back = n > 3 ? this.trail[n - 3] : { x: s.x - 0.1, y: s.y };
    const an = Math.atan2(-(s.y - back.y), s.x - back.x);
    for (const e of [-1, 1]) this.disc(X(s.x) + Math.cos(an) * 3 - Math.sin(an) * e * 3, Y(s.y) + Math.sin(an) * 3 + Math.cos(an) * e * 3, 1.7, '#0C2420');
  }
  private star(c: CanvasRenderingContext2D, x: number, y: number, r: number, on: boolean): void {
    c.beginPath();
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + (on ? Math.sin(this.time * 1.4) * 0.12 : 0); const q = k % 2 ? r * 0.42 : r; const px = x + Math.sin(a) * q; const py = y - Math.cos(a) * q; if (k) c.lineTo(px, py); else c.moveTo(px, py); }
    c.closePath();
    if (on) { c.globalAlpha = 0.22; this.disc(x, y, r * 1.5, '#FFD24A'); c.globalAlpha = 1; c.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; const q = k % 2 ? r * 0.42 : r; const px = x + Math.sin(a) * q; const py = y - Math.cos(a) * q; if (k) c.lineTo(px, py); else c.moveTo(px, py); } c.closePath(); c.fillStyle = '#FFD24A'; c.fill(); } else { c.strokeStyle = 'rgba(255,210,74,.45)'; c.lineWidth = 2; c.stroke(); }
  }
  /** Mảng nhiễu: gai lởm chởm rung nhẹ, để không lẫn với tia sáng dù không phân biệt màu. */
  private blob(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
    const n = Math.max(10, Math.round(r / 3));
    c.beginPath();
    for (let k = 0; k < n * 2; k++) { const a = (k / (n * 2)) * TAU; const q = k % 2 ? r * 0.84 : r * (1 + 0.05 * Math.sin(this.time * 17 + k * 2.3)); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); c.fillStyle = RED; c.fill();
    c.globalAlpha = 0.45; this.disc(x, y, r * 0.6, '#7E1F3A'); c.globalAlpha = 1;
  }
  private noise(c: CanvasRenderingContext2D, h: Noise, time: number): void {
    if (h.k === 'o') this.blob(c, X(h.x), Y(h.y), h.r * D);
    else if (h.k === 'r') {
      const x = X(h.x - h.w); const y = Y(h.y + h.h); const w = h.w * 2 * D; const g = h.h * 2 * D;
      c.save(); c.beginPath(); c.rect(x, y, w, g); c.clip();
      c.fillStyle = '#7E1F3A'; c.fillRect(x, y, w, g);
      for (let k = -g; k < w + g; k += 15) this.line([x + k + ((this.time * 22) % 15), y + g, x + k + g + ((this.time * 22) % 15), y], RED, 6);
      c.restore(); c.strokeStyle = RED; c.lineWidth = 3; c.strokeRect(x, y, w, g);
    } else if (h.k === 'v') {
      const p = swing(h, time);
      const far = 5.2; const hole = h.half ?? 0; const g = h.gap ?? 0;
      const seg = (from: number, to: number): void => { const pts = h.axis === 'x' ? [X(p), Y(from), X(p), Y(to)] : [X(from), Y(p), X(to), Y(p)]; this.line(pts, '#7E1F3A', 13); c.setLineDash([9, 7]); this.line(pts, RED, 8); c.setLineDash([]); };
      if (h.half === undefined) seg(-far, far); else { seg(-far, g - hole - 0.1); seg(g + hole + 0.1, far); }
    } else {
      const an = (h.a0 + h.w * time) * TAU;
      if (h.k === 'q') {
        c.beginPath(); c.arc(X(0), Y(0), h.R * D, -an, -an + Math.sign(h.w) * 0.7, h.w < 0); c.strokeStyle = 'rgba(255,84,104,.4)'; c.lineWidth = 5; c.stroke();
        this.blob(c, X(h.R * Math.cos(an)), Y(h.R * Math.sin(an)), h.r * D);
      } else {
        const p = [X(h.r0 * Math.cos(an)), Y(h.r0 * Math.sin(an)), X(h.r1 * Math.cos(an)), Y(h.r1 * Math.sin(an))];
        this.line(p, '#7E1F3A', 13); c.setLineDash([9, 7]); this.line(p, RED, 8); c.setLineDash([]);
      }
    }
  }
  private valve(c: CanvasRenderingContext2D, v: { x1: number; y1: number; x2: number; y2: number }): void {
    const len = Math.hypot(v.x2 - v.x1, v.y2 - v.y1);
    const ex = (v.x2 - v.x1) / len; const ey = (v.y2 - v.y1) / len;
    this.line([X(v.x1), Y(v.y1), X(v.x2), Y(v.y2)], 'rgba(112,184,255,.55)', 5);
    // Được đi từ bên phải đoạn thẳng sang bên trái: mũi tên chỉ phía đó
    for (let k = 0.45; k < len; k += 0.8) {
      const x = X(v.x1 + ex * k); const y = Y(v.y1 + ey * k);
      c.save(); c.translate(x, y); c.rotate(Math.atan2(-ex, -ey));
      const m = Math.sin(this.time * 4) * 2;
      this.poly([-7, -9, 9 + m, 0, -7, 9], '#70B8FF'); c.restore();
    }
  }

  private gauge(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const m = s.m;
    if (m.help === 3 && !s.fixed) {
      c.setLineDash([8, 9]);
      if (m.part === 'R') this.line([X(-3), Y(3), X(3), Y(-3)], 'rgba(255,210,74,.7)', 2.5);
      else if (m.part === 'nt') this.line([X(-4), Y(0), X(4), Y(0)], 'rgba(255,210,74,.7)', 2.5);
      else if (m.part === 'ss') this.line([X(0), Y(3.6), X(0), Y(-3.6)], 'rgba(255,210,74,.7)', 2.5);
      else { c.beginPath(); c.arc(X(0), Y(0), 3.4 * Math.SQRT1_2 * D, 0, TAU); c.strokeStyle = 'rgba(255,210,74,.7)'; c.lineWidth = 2.5; c.stroke(); }
      c.setLineDash([]);
    }
    this.path(c, true);
    if (s.fixed > 0) { const r = reckon(m, s.dial); this.text(r.value, CX, CY - 150, 40, '#FFD24A', 'center', 800, 'rgba(12,36,32,.9)'); }
  }
  private song(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const f = s.singing;
    const x1 = -5 + ((s.song * 3.2) % 10);
    c.beginPath();
    for (let i = 0; i <= 200; i++) {
      const x = -5 + (i / 200) * 10;
      const a = (f ? 1.6 : 0.12) * (0.65 + 0.35 * Math.sin(x * 1.7 + s.song * 2));
      const y = a * (Math.sin(x * (f || 300) * 0.021 + s.song * 9) + 0.35 * Math.sin(x * (f || 300) * 0.042 + s.song * 5));
      if (i) c.lineTo(X(x), Y(y)); else c.moveTo(X(x), Y(y));
    }
    c.strokeStyle = 'rgba(140,255,193,.8)'; c.lineWidth = 4; c.stroke();
    this.disc(X(x1), Y(0), 9, '#EFFFF6');
    const say = s.song < 1 ? '' : s.song < 4.4 ? 'Chấm: Ông ơi, cháu đang vẽ gì thế này?' : s.song < 8.4 ? 'Ông Núm: Cháu hỏi tiếng ấy trông thế nào còn gì.' : 'Chấm: Đẹp quá ông ạ.';
    if (say) this.text(say, CX, CY + 176, 22, '#FFD24A', 'center', 700);
  }

  /** Mặt máy bên phải: sơ đồ mạch, hai núm, đèn đảo kênh. */
  private panel(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const px = 636; const ink = '#26221E';
    this.box(px, 76, 290, 112, 12, '#F6EFDD', '#8D7F60', 2);
    this.circuit(c, px + 145, 122, s.scope.part);
    const meas = s.part >= 3;
    const isR = s.scope.part === 'R' || (meas && (s.m.part === 'C' || s.m.part === 'L'));
    const t = meas ? s.off : s.knob;
    this.knob(c, px + 84, 314, 56, t, isR ? 'R₀' : 'Tần số');
    this.knob(c, px + 222, 314, 38, meas ? 0.8 : ((s.amp - 0.1) / 0.9) * 2 - 1, 'Biên độ');
    // Hai núm vặn bằng gì: ghi ngay dưới núm, vì ai cũng thử nắm vào núm trước
    const by = (keys: string, way: string): string => (isTouch() ? way : `${keys}, ${way}`);
    this.text(by('A D', 'kéo ngang'), px + 84, 386, 16, '#5E543F', 'center', 600);
    if (!meas) this.text(by('W S', 'kéo dọc'), px + 222, 370, 16, '#5E543F', 'center', 600);
    if (meas) {
      const v = s.dial;
      const label = isR ? (v >= 1000 ? `${vn(v / 1000, 3)} kΩ` : `${vn(v, 1)} Ω`) : v >= 1000 ? `${vn(v / 1000, 3)} kHz` : `${vn(v, 0)} Hz`;
      this.box(px + 6, 402, 278, 56, 10, '#1E2B22', '#17140F', 3);
      this.text(label, px + 145, 431, 32, PHOS, 'center', 800);
      if (s.m.fix) this.text(`Máy phát giữ f = ${vn(s.m.fix / 1000, 1)} kHz`, px + 145, 478, 17, ink, 'center', 600);
      return;
    }
    const f = s.scope.part === 'R' ? '' : ratio(t) < 0.985 ? 'dưới f₀' : ratio(t) > 1.015 ? 'trên f₀' : 'đúng f₀';
    if (s.scope.part === 'nt' || s.scope.part === 'ss') this.text(f, px + 84, 404, 18, ink, 'center', 700);
    if (s.room.inv) {
      this.box(px + 181, 402, 82, 46, 10, s.inv ? '#E8622C' : '#F1E7D2', ink, 3);
      this.text('INV', px + 222, 426 + (s.inv ? 1 : -1), 22, s.inv ? '#FFFFFF' : ink, 'center', 800);
    }
    for (let k = 0; k < 4; k++) { const on = k < s.part; const now = k === s.part; this.box(px + 6 + k * 71, 466, 64, 10, 5, on ? '#4F9A6B' : now ? '#E8622C' : '#B7A886'); }
  }
  private knob(c: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, name: string): void {
    for (let k = -5; k <= 5; k++) { const a = -Math.PI / 2 + k * 0.27; this.line([x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7), x + Math.cos(a) * (r + (k ? 12 : 17)), y + Math.sin(a) * (r + (k ? 12 : 17))], '#5E543F', k ? 2 : 4); }
    this.disc(x, y + 4, r, 'rgba(38,34,30,.35)');
    this.disc(x, y, r, '#3A3530', '#17140F', 4);
    this.disc(x, y, r * 0.72, '#4D463F');
    const a = -Math.PI / 2 + t * 1.35;
    this.line([x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.25, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86], '#E8622C', 7);
    this.text(name, x, y - r - 31, 19, '#26221E', 'center', 700);
    void c;
  }
  private circuit(c: CanvasRenderingContext2D, x: number, y: number, part: string): void {
    const ink = '#26221E';
    const res = (px: number, py: number, label: string): void => { this.box(px - 26, py - 10, 52, 20, 3, '#F6EFDD', ink, 3); this.text(label, px, py + 28, 17, ink, 'center', 700); };
    const cap = (px: number, py: number): void => { this.box(px - 6, py - 4, 12, 8, 0, '#F6EFDD'); this.line([px - 6, py - 15, px - 6, py + 15], ink, 4); this.line([px + 6, py - 15, px + 6, py + 15], ink, 4); };
    const coil = (px: number, py: number): void => { this.box(px - 26, py - 4, 52, 8, 0, '#F6EFDD'); c.beginPath(); for (let k = 0; k < 4; k++) c.arc(px - 19.5 + k * 13, py, 6.5, Math.PI, 0); c.strokeStyle = ink; c.lineWidth = 3.5; c.stroke(); };
    this.line([x - 130, y, x + 130, y], ink, 3);
    this.disc(x - 130, y, 5, ink); this.disc(x + 130, y, 5, ink); this.disc(x + 22, y, 4, ink);
    res(x + 82, y, 'R₀  (kênh X)');
    const zx = x - 58;
    if (part === 'R') res(zx, y, 'Rx  (kênh Y)');
    else if (part === 'C') { cap(zx, y); this.text('C  (kênh Y)', zx, y + 30, 17, ink, 'center', 700); }
    else if (part === 'L') { coil(zx, y); this.text('L  (kênh Y)', zx, y + 28, 17, ink, 'center', 700); }
    else if (part === 'nt') { coil(zx - 26, y); cap(zx + 28, y); this.text('L nối tiếp C  (kênh Y)', zx, y + 30, 17, ink, 'center', 700); }
    else {
      this.box(zx - 44, y - 22, 88, 44, 2, '#F6EFDD', ink, 3);
      coil(zx, y - 22); cap(zx, y + 22);
      this.text('L song song C  (kênh Y)', zx + 20, y + 51, 17, ink, 'center', 700);
    }
  }
}
