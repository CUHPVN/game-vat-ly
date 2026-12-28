import type { Sim } from '../core/sim';
import { say } from './words';
import { type Fx, H, type Tone, W } from '../core/types';

interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; color: string; g: number }
interface Float { x: number; y: number; text: string; life: number; max: number; color: string; size: number }
interface Ring { x: number; y: number; r: number; to: number; life: number; max: number; color: string }

export const FONT = '"Baloo 2 Variable", "Segoe UI", system-ui, sans-serif';
export const TAU = Math.PI * 2;

/** Chữ nhỏ hơn chừng này điểm ảnh trên màn hình thì khó đọc, nên màn hình nhỏ được phóng chữ lên, tối đa BIGGER lần. */
const READABLE = 11;
const BIGGER = 1.45;

/** Lớp vẽ nền: canvas 960×540 co giãn, hạt, chữ nổi, rung màn hình. Chỉ đọc mô phỏng, không sửa. */
export abstract class View<S extends Sim> {
  readonly canvas = document.createElement('canvas');
  protected readonly c: CanvasRenderingContext2D;
  protected time = 0;
  /** Bàn tay đang chỉ cách chơi. */
  guided = false;
  protected camX = 0;
  protected camY = 0;
  protected tones: Record<Tone, string> = { good: '#5EE3A1', bad: '#FF7A70', gold: '#FFD25A', info: '#9CC8FF' };
  private parts: Particle[] = [];
  private floats: Float[] = [];
  private rings: Ring[] = [];
  private shakeAmt = 0;
  private flashAlpha = 0;
  private flashColor = '#fff';
  private scale = 1;
  private dpr = 1;
  /** Các khung vừa vẽ trong hình này, để chữ phóng lên không tràn khỏi khung chứa nó. */
  private boxes: { x: number; y: number; w: number; h: number }[] = [];
  /** Trang đang được vẽ nghiêng 90 độ, xem turn.ts. */
  tilted = false;

  constructor(protected readonly sim: S) {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('Trình duyệt không hỗ trợ Canvas 2D');
    this.c = ctx;
    sim.bus.on('fx', (e) => this.onFx(e));
  }

  /** `dt` = 0 khi tạm dừng, để hoạt cảnh đứng yên theo. */
  protected abstract draw(c: CanvasRenderingContext2D, dt: number): void;

  /** Game con ghi đè để thêm hiệu ứng riêng, rồi gọi lại super cho phần chung. */
  protected onFx(e: Fx): void {
    const color = this.tones[e.tone ?? 'good'];
    // Với 'boom' thì size là bán kính vòng nổ, không phải cỡ chữ
    if (e.text) this.float(e.x, e.y, e.text, color, e.kind === 'boom' ? 34 : e.size ?? 26);
    if (e.kind === 'burst') this.burst(e.x, e.y, color, e.n ?? 14);
    else if (e.kind === 'ring') this.ring(e.x, e.y, e.n ?? 60, color);
    else if (e.kind === 'shake') this.shake(e.n ?? 8);
    else if (e.kind === 'flash') this.flash(color, 0.35);
    else if (e.kind === 'boom') {
      this.burst(e.x, e.y, color, e.n ?? 30, 380);
      this.ring(e.x, e.y, e.size ?? 110, color);
      this.shake(12);
    }
  }

  protected burst(x: number, y: number, color: string, n: number, speed = 220, g = 400): void {
    for (let i = 0; i < n && this.parts.length < 500; i++) {
      const a = Math.random() * TAU;
      const v = speed * (0.3 + Math.random() * 0.7);
      const max = 0.35 + Math.random() * 0.45;
      this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: max, max, r: 2 + Math.random() * 4, color, g });
    }
  }

  protected ring(x: number, y: number, to: number, color: string): void {
    this.rings.push({ x, y, r: 6, to, life: 0.45, max: 0.45, color });
  }

  protected float(x: number, y: number, text: string, color: string, size: number): void {
    // Chữ mới xếp chồng lên trên chữ vừa hiện, không đè nhau
    for (let i = 0; i < 6; i++) {
      const hit = this.floats.find((f) => f.life > 0.55 && Math.abs(f.y - y) < (f.size + size) * 0.45 && Math.abs(f.x - x) < (f.text.length * f.size + text.length * size) * 0.27);
      if (!hit) break;
      y = hit.y - (hit.size + size) * 0.5;
    }
    this.floats.push({ x, y, text, life: 1.1, max: 1.1, color, size });
    if (this.floats.length > 24) this.floats.shift();
  }

  protected shake(amount: number): void {
    this.shakeAmt = Math.max(this.shakeAmt, amount);
  }

  protected flash(color: string, alpha: number): void {
    this.flashColor = color;
    this.flashAlpha = alpha;
  }

  resize(): void {
    const box = this.canvas.parentElement;
    const bw = box?.clientWidth || window.innerWidth;
    const bh = box?.clientHeight || window.innerHeight;
    this.scale = Math.min(bw / W, bh / H);
    const dpr = this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.style.width = `${W * this.scale}px`;
    this.canvas.style.height = `${H * this.scale}px`;
    this.canvas.width = Math.round(W * this.scale * dpr);
    this.canvas.height = Math.round(H * this.scale * dpr);
  }

  toWorld = (cx: number, cy: number): { x: number; y: number } => {
    const r = this.canvas.getBoundingClientRect();
    if (this.tilted) return { x: ((cy - r.top) / Math.max(1, r.height)) * W, y: ((r.right - cx) / Math.max(1, r.width)) * H };
    return { x: ((cx - r.left) / Math.max(1, r.width)) * W, y: ((cy - r.top) / Math.max(1, r.height)) * H };
  };

  render(delta: number): void {
    const c = this.c;
    const dt = this.sim.phase === 'paused' || this.sim.choice ? 0 : delta;
    this.time += dt;
    const k = this.canvas.width / W;
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 40);
    const sx = (Math.random() - 0.5) * this.shakeAmt;
    const sy = (Math.random() - 0.5) * this.shakeAmt;
    c.setTransform(k, 0, 0, k, sx * k, sy * k);
    c.globalAlpha = 1;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.textBaseline = 'middle';
    this.boxes = [];
    this.draw(c, dt);
    this.drawFx(c, dt);
    if (this.flashAlpha > 0) {
      c.globalAlpha = this.flashAlpha;
      c.fillStyle = this.flashColor;
      c.fillRect(-20, -20, W + 40, H + 40);
      c.globalAlpha = 1;
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.6);
    }
  }

  private drawFx(c: CanvasRenderingContext2D, dt: number): void {
    c.save();
    c.translate(-this.camX, -this.camY);
    for (const p of this.parts) {
      p.life -= dt;
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      c.globalAlpha = Math.max(0, p.life / p.max);
      c.fillStyle = p.color;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, TAU);
      c.fill();
    }
    this.parts = this.parts.filter((p) => p.life > 0);
    for (const r of this.rings) {
      r.life -= dt;
      const k = 1 - Math.max(0, r.life / r.max);
      c.globalAlpha = 1 - k;
      c.strokeStyle = r.color;
      c.lineWidth = 6 * (1 - k) + 1;
      c.beginPath();
      c.arc(r.x, r.y, r.r + (r.to - r.r) * (1 - (1 - k) ** 2), 0, TAU);
      c.stroke();
    }
    this.rings = this.rings.filter((r) => r.life > 0);
    for (const f of this.floats) {
      f.life -= dt;
      f.y -= 38 * dt;
      const age = f.max - f.life;
      const pop = age < 0.12 ? 0.6 + (age / 0.12) * 0.55 : Math.max(1, 1.15 - (age - 0.12));
      c.globalAlpha = Math.min(1, Math.max(0, f.life / 0.35));
      // Không để chữ tràn ra ngoài mép khung nhìn
      c.font = `800 ${f.size}px ${FONT}`;
      const half = c.measureText(f.text).width / 2 + 14;
      const x = Math.max(this.camX + half, Math.min(this.camX + W - half, f.x));
      this.text(f.text, x, Math.max(this.camY + 56, f.y), f.size * pop, f.color, 'center', 800, 'rgba(24,20,30,.92)');
    }
    this.floats = this.floats.filter((f) => f.life > 0);
    c.restore();
    c.globalAlpha = 1;
  }

  /** Cỡ chữ thật sự sẽ vẽ. Màn hình đủ lớn thì giữ nguyên cỡ của game. */
  private legible(s: string, x: number, y: number, size: number, align: CanvasTextAlign, weight: number): number {
    if (this.scale >= 1) return size;
    const m = this.c.getTransform();
    const k = Math.hypot(m.a, m.b);
    const want = Math.min(BIGGER, (READABLE * this.dpr) / Math.max(0.01, size * k));
    if (want <= 1) return size;
    this.c.font = `${weight} ${size}px ${FONT}`;
    const wide = this.c.measureText(s).width * k;
    const px = m.a * x + m.c * y + m.e;
    const py = m.b * x + m.d * y + m.f;
    let most = want;
    for (let i = this.boxes.length - 1; i >= 0; i--) {
      const b = this.boxes[i];
      if (px < b.x || px > b.x + b.w || py < b.y || py > b.y + b.h) continue;
      const pad = 3 * k;
      const room = align === 'center' ? 2 * Math.min(px - b.x, b.x + b.w - px) - 2 * pad : align === 'right' || align === 'end' ? px - b.x - pad : b.x + b.w - px - pad;
      most = Math.min(want, room / Math.max(1, wide), (2 * Math.min(py - b.y, b.y + b.h - py)) / (size * k * 0.8));
      break;
    }
    return size * Math.max(1, most);
  }

  /** Dòng gợi ý cách chơi trong cảnh. Đang có bàn tay chỉ thì nhường chỗ, để không nói hai lần. */
  protected cue(...a: Parameters<View<S>['text']>): void { if (!this.guided) this.text(...a); }

  protected text(
    s: string, x: number, y: number, size: number, color: string,
    align: CanvasTextAlign = 'center', weight = 700, outline?: string,
  ): void {
    const c = this.c;
    s = say(s, this.sim.meta.altButton);
    if (!s) return;
    size = this.legible(s, x, y, size, align, weight);
    c.font = `${weight} ${size}px ${FONT}`;
    c.textAlign = align;
    if (outline) {
      c.strokeStyle = outline;
      c.lineWidth = Math.max(3, size * 0.16);
      c.strokeText(s, x, y);
    }
    c.fillStyle = color;
    c.fillText(s, x, y);
  }

  protected box(x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string, lw = 3): void {
    const c = this.c;
    if (this.scale < 1) {
      const m = c.getTransform();
      this.boxes.push({ x: m.a * x + m.e, y: m.d * y + m.f, w: m.a * w, h: m.d * h });
    }
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.stroke();
    }
  }

  protected disc(x: number, y: number, r: number, fill: string, stroke?: string, lw = 3): void {
    const c = this.c;
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, TAU);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.stroke();
    }
  }

  protected line(pts: readonly number[], color: string, width: number, close = false): void {
    const c = this.c;
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) {
      if (i === 0) c.moveTo(pts[0], pts[1]);
      else c.lineTo(pts[i], pts[i + 1]);
    }
    if (close) c.closePath();
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  protected poly(pts: readonly number[], fill: string, stroke = '', w = 3): void {
    const c = this.c;
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) {
      if (i === 0) c.moveTo(pts[0], pts[1]);
      else c.lineTo(pts[i], pts[i + 1]);
    }
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (stroke) { this.c.strokeStyle = stroke; this.c.lineWidth = w; this.c.lineJoin = 'round'; this.c.stroke(); }
  }

  protected bar(x: number, y: number, w: number, h: number, frac: number, fill: string, back: string): void {
    this.box(x, y, w, h, h / 2, back);
    const f = Math.max(0, Math.min(1, frac));
    if (f > 0.01) this.box(x, y, Math.max(h, w * f), h, h / 2, fill);
  }
}
