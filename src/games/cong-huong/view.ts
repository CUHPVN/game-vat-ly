import type { Fx } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { BANDS, CongHuongSim, type Crystal, RING0, RING1, toHz, TX, TY } from './sim';

const INK = '#23222B';
const PAPER = '#F3EFE6';
/** Năm dải tần: mỗi dải một màu VÀ một số cạnh, để không phụ thuộc vào màu. */
const COLORS = ['#D8423B', '#E08A1E', '#2E9E5B', '#2B7BD6', '#8A45C4'];
const SIDES = [3, 4, 5, 6, 8];

const mix = (u: number): string => {
  let i = 0;
  while (i < 3 && u > BANDS[i + 1]) i++;
  const t = Math.max(0, Math.min(1, (u - BANDS[i]) / (BANDS[i + 1] - BANDS[i])));
  const h = (s: string, k: number): number => Number.parseInt(s.slice(k, k + 2), 16);
  const a = COLORS[i];
  const b = COLORS[i + 1];
  return `rgb(${[1, 3, 5].map((k) => Math.round(h(a, k) + (h(b, k) - h(a, k)) * t)).join(',')})`;
};

export class CongHuongView extends View<CongHuongSim> {
  protected override onFx(e: Fx): void {
    const m = /^vo(\d)$/.exec(e.kind);
    if (m) {
      const color = COLORS[Number(m[1])];
      this.burst(e.x, e.y, color, e.n ?? 16, 260, 60);
      this.ring(e.x, e.y, e.size ?? 80, color);
      if (e.text) this.float(e.x, e.y - 24, e.text, '#FFD255', 24);
      return;
    }
    super.onFx(e);
  }

  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = PAPER;
    c.fillRect(-20, -20, 1000, 580);
    c.strokeStyle = 'rgba(35,34,43,.05)';
    c.lineWidth = 1;
    c.beginPath();
    for (let x = 0; x <= 960; x += 40) { c.moveTo(x, 0); c.lineTo(x, 540); }
    for (let y = 0; y <= 540; y += 40) { c.moveTo(0, y); c.lineTo(960, y); }
    c.stroke();
    if (!s.shield) this.beam();
    this.dial();
    this.curve();
    for (const k of s.crystals) this.crystal(k);
    for (const w of s.waves) this.packet(w.x, w.y, Math.atan2(w.vy, w.vx), COLORS[w.band], w.band);
    this.tower();
  }

  private dial(): void {
    const c = this.c;
    const s = this.sim;
    BANDS.forEach((u, i) => {
      const r = RING0 + u * (RING1 - RING0);
      const near = Math.abs(u - s.u) < 0.055;
      c.globalAlpha = near ? 0.95 : 0.34;
      c.beginPath();
      c.arc(TX, TY, r, 0, TAU);
      c.strokeStyle = COLORS[i];
      c.lineWidth = near ? 7 : 4;
      c.stroke();
      c.globalAlpha = 1;
      // Hình trên vòng trùng với hình pha lê, để không phải phân biệt chỉ bằng màu
      const pts: number[] = [];
      for (let k = 0; k < SIDES[i]; k++) {
        const a = (k / SIDES[i]) * TAU - Math.PI / 2;
        pts.push(TX + Math.cos(a) * 10, TY - r + Math.sin(a) * 10);
      }
      this.poly(pts, COLORS[i]);
      this.line(pts, INK, 2, true);
    });
    // Sóng địch đang tới: vòng cần chỉnh tới nhấp nháy
    const w = s.threat;
    if (w) {
      c.globalAlpha = 0.45 + Math.sin(this.time * 14) * 0.35;
      c.beginPath();
      c.arc(TX, TY, RING0 + w.u * (RING1 - RING0), 0, TAU);
      c.strokeStyle = COLORS[w.band];
      c.lineWidth = 11;
      c.stroke();
      c.globalAlpha = 1;
    }
    const r = RING0 + s.u * (RING1 - RING0);
    const x = TX + Math.cos(s.angle) * r;
    const y = TY + Math.sin(s.angle) * r;
    this.disc(x, y, 12, mix(s.u), '#fff', 4);
    // Nhãn đặt phía ngoài vòng để không đè lên tháp
    this.text(`${Math.round(toHz(s.u))} Hz`, x + Math.cos(s.angle) * 48, y + Math.sin(s.angle) * 30, 19, INK, 'center', 800, PAPER);
  }

  private beam(): void {
    const s = this.sim;
    const c = this.c;
    const color = mix(s.u);
    const cone = s.omni > 0 ? Math.PI : s.cone;
    c.globalAlpha = s.omni > 0 && (s.omni > 1.2 || Math.sin(this.time * 20) > 0) ? 0.24 : 0.13;
    c.beginPath();
    c.moveTo(TX, TY);
    c.arc(TX, TY, s.range, s.angle - cone, s.angle + cone);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    // Mặt sóng: f càng cao, các vạch càng sít
    const gap = 74 - s.u * 48;
    c.globalAlpha = 0.5;
    c.strokeStyle = color;
    c.lineWidth = 3;
    for (let d = (this.time * 260) % gap; d < s.range; d += gap) {
      if (d < 40) continue;
      c.beginPath();
      c.arc(TX, TY, d, s.angle - cone, s.angle + cone);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  private crystal(k: Crystal): void {
    const c = this.c;
    const f = Math.min(1, k.vib / k.hp);
    const amp = f * 9 + k.resp * 3;
    const w = this.time * (22 + k.u * 30) + k.id;
    const x = k.x + Math.sin(w) * amp;
    const y = k.y + Math.cos(w * 1.3) * amp * 0.5;
    const gold = k.kind === 'vang';
    const color = k.kind === 'trum' || gold ? mix(k.u) : COLORS[k.band];
    if (gold) {
      this.disc(x, y, k.r + 11 + Math.sin(this.time * 7) * 2, '#FFD255', INK, 3);
      for (let i = 0; i < 6; i++) { const a = this.time * 2 + (i / 6) * TAU; this.line([x + Math.cos(a) * (k.r + 16), y + Math.sin(a) * (k.r + 16), x + Math.cos(a) * (k.r + 23), y + Math.sin(a) * (k.r + 23)], '#E0A21E', 4); }
    }
    const n = k.kind === 'trum' ? 10 : SIDES[k.band];
    const pts: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU - Math.PI / 2;
      const rr = k.r * (1 + Math.sin(w + i * 2) * f * 0.16);
      pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    if (k.kind === 'cao-su') this.disc(x, y, k.r + 8, 'rgba(35,34,43,.22)', INK, 2.5);
    this.poly(pts, color);
    this.line(pts, INK, 3, true);
    for (let i = 0; i < Math.ceil(f * 4 - 0.2); i++) {
      const a = i * 1.7 + k.id;
      this.line([x, y, x + Math.cos(a) * k.r * 0.55, y + Math.sin(a) * k.r * 0.5, x + Math.cos(a + 0.35) * k.r * 0.9, y + Math.sin(a + 0.35) * k.r * 0.9], '#fff', 2.5);
    }
    if (k.kind === 'phat-song') {
      this.line([x, y - k.r, x, y - k.r - 16], INK, 3);
      this.disc(x, y - k.r - 18, 5, k.shot < 0.8 ? '#D8423B' : '#fff', INK, 2.5);
    }
    if (f > 0.02) {
      c.beginPath();
      c.arc(x, y, k.r + 13, -Math.PI / 2, -Math.PI / 2 + f * TAU);
      c.strokeStyle = INK;
      c.lineWidth = 4;
      c.stroke();
    }
  }

  private packet(x: number, y: number, a: number, color: string, band: number): void {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const pts: number[] = [];
    for (let i = -30; i <= 30; i += 2) pts.push(i, Math.sin(i * (0.25 + band * 0.12) - this.time * 20) * 13 * Math.cos((i / 60) * Math.PI));
    this.line(pts, INK, 9);
    this.line(pts, color, 5);
    c.restore();
  }

  private tower(): void {
    const s = this.sim;
    const c = this.c;
    this.disc(TX, TY, 30, '#fff', INK, 4);
    if (s.shield) {
      const color = mix(s.u);
      c.globalAlpha = 0.28;
      this.disc(TX, TY, 47, color);
      c.globalAlpha = 1;
      c.beginPath();
      c.arc(TX, TY, 47, 0, TAU);
      c.setLineDash([12, 7]);
      c.lineDashOffset = -this.time * 40;
      c.strokeStyle = color;
      c.lineWidth = 6;
      c.stroke();
      c.setLineDash([]);
      this.text('LC', TX, TY + 1, 24, INK, 'center', 800);
      return;
    }
    c.save();
    c.translate(TX, TY);
    c.rotate(s.angle);
    this.box(6, -6, 34, 12, 4, INK);
    c.beginPath();
    c.arc(44, 0, 15, Math.PI * 0.62, Math.PI * 1.38);
    c.strokeStyle = INK;
    c.lineWidth = 5;
    c.stroke();
    c.restore();
    this.disc(TX, TY, 13, mix(s.u), INK, 3);
  }

  /** Đường cong cộng hưởng của mục tiêu trong chùm sóng, kèm vạch tần số đang phát. */
  private curve(): void {
    const s = this.sim;
    const x = 20;
    const y = 412;
    const w = 220;
    const h = 108;
    this.box(x, y, w, h, 14, 'rgba(255,255,255,.93)', INK, 3);
    const t = s.target;
    const px = (u: number): number => x + 14 + u * (w - 28);
    if (t) {
      const pts: number[] = [];
      for (let i = 0; i <= 44; i++) pts.push(px(i / 44), y + h - 18 - CongHuongSim.response(i / 44, t.u, t.q) * (h - 44));
      this.line(pts, t.kind === 'trum' || t.kind === 'vang' ? mix(t.u) : COLORS[t.band], 4);
      this.disc(px(s.u), y + h - 18 - CongHuongSim.response(s.u, t.u, t.q) * (h - 44), 7, '#fff', INK, 3);
      this.text(t.resp > 0.9 ? 'Cộng hưởng!' : `Dòng điện ${Math.round(t.resp * 100)}%`, x + w / 2, y + 14, 16, t.resp > 0.9 ? '#1E8A5B' : INK, 'center', 800);
    } else this.text(s.shield ? 'Bẫy LC đang bật' : 'Chưa có gì trong chùm sóng', x + w / 2, y + 46, 17, INK, 'center', 700);
    this.line([x + 14, y + h - 18, x + w - 14, y + h - 18], 'rgba(35,34,43,.35)', 2);
    if (!t) this.line([px(s.u), y + 66, px(s.u), y + h - 18], INK, 2.5);
    this.text('200 Hz', x + 14, y + h - 8, 12, INK, 'left', 600);
    this.text('850 Hz', x + w - 14, y + h - 8, 12, INK, 'right', 600);
  }
}
