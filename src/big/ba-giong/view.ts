import { TAU, View } from '../../shell/view';
import { type Fx, H, W } from '../../core/types';
import type { BaGiongSim } from './sim';
import { B, DX, DY, T, V } from './rules';

/** Ba giọng khác nhau cả màu lẫn bước sóng, nên không phân biệt được màu vẫn đọc được. */
const VOICE = [
  { bit: T, color: '#FF7A59', wave: 30, amp: 5.5, name: 'T' },
  { bit: V, color: '#FFD24A', wave: 15, amp: 4.5, name: 'V' },
  { bit: B, color: '#5FD6E8', wave: 7.5, amp: 3.2, name: 'B' },
];
const HAT = '#EAD7A4';
const ROOF = ['#B5523B', '#A8472F', '#C05F45'];

export class BaGiongView extends View<BaGiongSim> {
  private bob = 0;
  protected override onFx(e: Fx): void { super.onFx(e); }

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const { lv, cell: u, ox, oy } = s;
    this.bob += dt;
    c.fillStyle = '#1B2440';
    c.fillRect(0, 0, W, H);
    // Trời đêm và mấy ô cửa sổ xa xa
    for (let i = 0; i < 46; i++) {
      const x = (i * 173.3) % W; const y = (i * 97.7) % H;
      c.globalAlpha = 0.12 + 0.1 * Math.sin(this.time * 0.7 + i);
      c.fillStyle = i % 5 ? '#9FB2E8' : '#FFD98A';
      c.fillRect(x, y, i % 5 ? 2 : 5, i % 5 ? 2 : 6);
    }
    c.globalAlpha = 1;
    this.yard(c, u, ox, oy);
    this.waves(c, u, ox, oy);
    // Vẽ theo hàng để vật ở dưới che vật ở trên
    const k = s.stepT * (2 - s.stepT);
    const [fx, fy] = s.at(s.from); const [tx, ty] = s.at(s.s.me);
    const px = fx + (tx - fx) * k; const py = fy + (ty - fy) * k;
    const items: { y: number; f: () => void }[] = [{ y: py, f: () => this.person(c, px, py, u) }];
    s.s.at.forEach((cell, i) => {
      let [x, y] = s.at(cell);
      if (i === s.slid) { const [x0, y0] = s.at(s.slidFrom); x = x0 + (x - x0) * k; y = y0 + (y - y0) * k; }
      items.push({ y, f: () => this.crate(c, i, x, y, u) });
    });
    lv.speakers.forEach((sp, i) => { const [x, y] = s.at(sp.cell); items.push({ y, f: () => this.speaker(c, i, x, y, u) }); });
    lv.towers.forEach((t) => { const [x, y] = s.at(t.cell); items.push({ y, f: () => this.tower(c, t.dir, t.set, x, y, u) }); });
    items.sort((a, b) => a.y - b.y).forEach((q) => q.f());
    if (s.hint) this.arrow(c, u);
    if (s.sayT > 0) { const w = Math.min(760, 40 + s.say.length * 10.5); this.box((W - w) / 2, H - 46, w, 36, 12, 'rgba(255,244,223,.95)'); this.text(s.say, W / 2, H - 27, 18, '#1B2440'); }
    if (s.level === 0 && s.phase === 'playing' && !s.pushes) this.text('Đẩy hộp lên giữa đường sóng', W / 2, H - 27, 20, '#FFF4DF');
  }

  private yard(c: CanvasRenderingContext2D, u: number, ox: number, oy: number): void {
    const { lv } = this.sim;
    for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) {
      const i = y * lv.w + x;
      const X = ox + x * u; const Y = oy + y * u;
      if (lv.wall[i]) {
        // Mái ngói: nhà của xóm
        c.fillStyle = ROOF[(x * 7 + y * 13) % 3];
        c.fillRect(X, Y, u + 0.5, u + 0.5);
        c.strokeStyle = 'rgba(70,20,12,.35)';
        c.lineWidth = 1.5;
        for (let r = 0; r < 3; r++) {
          c.beginPath();
          for (let q = 0; q < 3; q++) c.arc(X + (q + 0.5) * (u / 3), Y + r * (u / 3), u / 6, 0, Math.PI);
          c.stroke();
        }
        const below = y + 1 < lv.h && !lv.wall[i + lv.w];
        if (below) { c.fillStyle = '#6E2C20'; c.fillRect(X, Y + u - 6, u + 0.5, 6); }
        continue;
      }
      // Sân gạch bông
      c.fillStyle = (x + y) % 2 ? '#41557F' : '#4A608D';
      c.fillRect(X, Y, u + 0.5, u + 0.5);
      c.strokeStyle = 'rgba(255,255,255,.07)';
      c.lineWidth = 2;
      c.beginPath(); c.arc(X + u / 2, Y + u / 2, u * 0.26, 0, TAU); c.stroke();
      if (y > 0 && lv.wall[i - lv.w]) { c.fillStyle = 'rgba(10,14,30,.28)'; c.fillRect(X, Y, u + 0.5, 9); }
      const m = lv.mirror[i];
      if (m) this.mirror(c, m, X + u / 2, Y + u / 2, u);
      if (lv.doorAt[i]) this.door(c, lv.doorAt[i] - 1, X, Y, u);
    }
  }
  private mirror(c: CanvasRenderingContext2D, m: number, x: number, y: number, u: number): void {
    const d = u * 0.34; const s = m === 1 || m === 3 ? 1 : -1;
    this.line([x - d, y + d * s, x + d, y - d * s], '#24304F', u * 0.2);
    if (m > 2) c.setLineDash([u * 0.12, u * 0.14]);
    this.line([x - d, y + d * s, x + d, y - d * s], '#DDF3FF', u * 0.1);
    c.setLineDash([]);
  }
  private door(c: CanvasRenderingContext2D, i: number, X: number, Y: number, u: number): void {
    const s = this.sim;
    const open = !!((s.s.open >> i) & 1);
    const side = s.lv.wall[s.lv.doors[i].cell - s.lv.w] && s.lv.wall[s.lv.doors[i].cell + s.lv.w];
    const w = open ? u * 0.16 : u * 0.5;
    c.fillStyle = open ? '#6FCF97' : '#C9A25B';
    if (side) { c.fillRect(X + u * 0.36, Y, u * 0.28, w); c.fillRect(X + u * 0.36, Y + u - w, u * 0.28, w); } else { c.fillRect(X, Y + u * 0.36, w, u * 0.28); c.fillRect(X + u - w, Y + u * 0.36, w, u * 0.28); }
    if (!open) this.disc(X + u / 2, Y + u / 2, u * 0.11, '#1B2440', '#FFF4DF', 2);
    // Sợi dây từ cửa tới loa giữ cửa
    for (const q of s.lv.doors[i].by) {
      const [x, y] = s.at(s.lv.speakers[q].cell);
      c.setLineDash([3, 7]);
      this.line([X + u / 2, Y + u / 2, x, y], open ? 'rgba(111,207,151,.65)' : 'rgba(255,244,223,.3)', 2.5);
      c.setLineDash([]);
    }
  }

  private waves(c: CanvasRenderingContext2D, u: number, _ox: number, _oy: number): void {
    const s = this.sim;
    for (const r of s.air.rays) {
      let [x0, y0] = s.at(r.from); let [x1, y1] = s.at(r.to);
      const dx = DX[r.dir]; const dy = DY[r.dir];
      const boxEnd = s.s.at.includes(r.to);
      const start = s.lv.towers.some((t) => t.cell === r.from) ? 0.3 : 0;
      x0 += dx * u * start; y0 += dy * u * start;
      const cut = boxEnd ? 0.3 : s.lv.mirror[r.to] ? 0 : s.lv.speakerAt[r.to] ? 0.3 : 0.5;
      x1 -= dx * u * cut; y1 -= dy * u * cut;
      const len = Math.abs(x1 - x0) + Math.abs(y1 - y0);
      if (len < 2) continue;
      const on = VOICE.filter((v) => r.set & v.bit);
      c.fillStyle = 'rgba(12,18,38,.35)';
      c.fillRect(Math.min(x0, x1) - (dx ? 0 : u * 0.22), Math.min(y0, y1) - (dy ? 0 : u * 0.22), dx ? len : u * 0.44, dy ? len : u * 0.44);
      on.forEach((v) => {
        const lane = (VOICE.indexOf(v) - 1) * u * 0.135;
        c.beginPath();
        for (let a = 0; a <= len; a += 2) {
          const w = Math.sin(((a - this.time * 60) / v.wave) * TAU) * v.amp * 0.72 + lane;
          const X = x0 + dx * a - dy * w; const Y = y0 + dy * a + dx * w;
          if (a) c.lineTo(X, Y); else c.moveTo(X, Y);
        }
        c.strokeStyle = v.color;
        c.lineWidth = 2.6;
        c.stroke();
      });
    }
  }

  private speaker(c: CanvasRenderingContext2D, i: number, x: number, y: number, u: number): void {
    const s = this.sim;
    const want = s.lv.speakers[i].want;
    const heard = s.air.heard[i];
    const lit = s.air.lit[i];
    const q = u * 0.42;
    const hop = lit ? Math.abs(Math.sin(this.time * 6 + i)) * 3 : 0;
    this.box(x - q, y - q - hop, q * 2, q * 2, 10, lit ? '#FFF4DF' : '#8D93A8', '#1B2440', 3);
    // Ba đèn: viền là giọng cần, ruột là giọng đang nghe
    VOICE.forEach((v, k) => {
      const X = x + (k - 1) * u * 0.25; const Y = y + u * 0.02 - hop;
      const need = !!(want & v.bit); const has = !!(heard & v.bit);
      if (need) this.disc(X, Y, u * 0.125, '#1B2440');
      this.disc(X, Y, need ? u * 0.088 : u * 0.05, has ? v.color : need ? '#454E6B' : '#6B7288');
      if (need) { c.beginPath(); c.arc(X, Y, u * 0.12, 0, TAU); c.strokeStyle = v.color; c.lineWidth = 3; c.stroke(); }
      if (has && !need) { const d = u * 0.09; this.line([X - d, Y - d, X + d, Y + d], '#E5383B', 3); this.line([X + d, Y - d, X - d, Y + d], '#E5383B', 3); }
      this.text(v.name, X, Y - u * 0.235, u * 0.2, need ? '#1B2440' : 'rgba(27,36,64,.45)', 'center', 800);
    });
    if (lit) this.line([x - u * 0.1, y + u * 0.26 - hop, x - u * 0.02, y + u * 0.33 - hop, x + u * 0.13, y + u * 0.19 - hop], '#2E8B57', u * 0.07);
  }

  private tower(c: CanvasRenderingContext2D, dir: number, set: number, x: number, y: number, u: number): void {
    const q = u * 0.4;
    this.box(x - q, y - q, q * 2, q * 2, 8, '#F2B632', '#1B2440', 3);
    c.save();
    c.translate(x, y);
    c.rotate((dir * Math.PI) / 2);
    this.poly([-q * 0.45, -q * 0.3, q * 0.15, -q * 0.75, q * 0.15, q * 0.75, -q * 0.45, q * 0.3], '#1B2440');
    c.strokeStyle = '#1B2440'; c.lineWidth = 3;
    for (let k = 0; k < 2; k++) { c.beginPath(); c.arc(0, 0, q * (0.52 + k * 0.26), -0.55, 0.55); c.stroke(); }
    c.restore();
    if (set !== 7) VOICE.forEach((v, k) => this.disc(x + (k - 1) * u * 0.2, y + q * 0.72, u * 0.07, set & v.bit ? v.color : '#8A6A1C'));
  }

  private crate(c: CanvasRenderingContext2D, i: number, x: number, y: number, u: number): void {
    const s = this.sim;
    const kind = s.lv.boxes[i].kind;
    const q = u * 0.39;
    const tank = s.air.tank.includes(i);
    const face = kind === 'C' ? '#F7F3E8' : kind === 'L' ? '#D98E4A' : '#C9CED8';
    this.box(x - q, y - q + 4, q * 2, q * 2, 9, '#0F1630');
    this.box(x - q, y - q, q * 2, q * 2, 9, face, s.hint?.box === i ? '#FFD24A' : '#1B2440', s.hint?.box === i ? 5 : 3);
    c.strokeStyle = '#1B2440'; c.lineWidth = Math.max(3, u * 0.07);
    if (kind === 'C') { this.line([x - q * 0.72, y, x - q * 0.16, y], '#1B2440', u * 0.06); this.line([x + q * 0.16, y, x + q * 0.72, y], '#1B2440', u * 0.06); this.line([x - q * 0.16, y - q * 0.5, x - q * 0.16, y + q * 0.5], '#1B2440', u * 0.08); this.line([x + q * 0.16, y - q * 0.5, x + q * 0.16, y + q * 0.5], '#1B2440', u * 0.08); }
    if (kind === 'L') {
      c.beginPath(); c.moveTo(x - q * 0.78, y + q * 0.12);
      for (let k = 0; k < 4; k++) c.arc(x - q * 0.48 + k * q * 0.32, y + q * 0.12, q * 0.16, Math.PI, 0);
      c.lineTo(x + q * 0.78, y + q * 0.12); c.stroke();
    }
    if (kind === 'S') { this.disc(x, y, q * 0.55, '#8A93A6', '#1B2440', 3); this.disc(x, y, q * 0.22, '#C9CED8', '#1B2440', 3); }
    if (kind !== 'S') this.text(kind, x - q * 0.62, y - q * 0.6, u * 0.24, '#1B2440', 'center', 800);
    // Cặp song song: vòng dao động chạy quanh hai hộp
    if (tank && kind === 'C') {
      const j = s.air.tank.find((k) => s.lv.boxes[k].kind === 'L' && Math.abs(s.at(s.s.at[k])[0] - s.at(s.s.at[i])[0]) + Math.abs(s.at(s.s.at[k])[1] - s.at(s.s.at[i])[1]) < u * 1.2);
      if (j !== undefined) {
        const [x2, y2] = s.at(s.s.at[j]);
        const mx = (x + x2) / 2; const my = (y + y2) / 2;
        const sw = Math.sin(this.time * 5);
        c.save(); c.translate(mx, my); c.rotate(Math.abs(y2 - y) > 1 ? 0 : Math.PI / 2);
        c.beginPath(); c.ellipse(0, 0, u * 0.24, u * 0.62, 0, 0, TAU); c.strokeStyle = '#FFD24A'; c.lineWidth = 3; c.setLineDash([7, 6]); c.lineDashOffset = sw * 16; c.stroke(); c.setLineDash([]);
        c.restore();
        this.disc(mx + Math.cos(sw * 1.4) * u * 0.24, my + Math.sin(sw * 1.4) * u * 0.6, 5, '#FFD24A', '#1B2440', 2);
      }
    }
  }

  private person(c: CanvasRenderingContext2D, x: number, y: number, u: number): void {
    const s = this.sim;
    const walk = s.stepT < 1 ? Math.sin(s.stepT * Math.PI) * u * 0.06 : Math.sin(this.bob * 3) * 1;
    const lean = s.bump * 3;
    const fx = DX[s.face]; const fy = DY[s.face];
    c.fillStyle = 'rgba(10,14,30,.35)';
    c.beginPath(); c.ellipse(x, y + u * 0.3, u * 0.24, u * 0.09, 0, 0, TAU); c.fill();
    const X = x + fx * lean; const Y = y - walk + fy * lean;
    this.box(X - u * 0.19, Y - u * 0.06, u * 0.38, u * 0.34, 8, '#3FA37A', '#1B2440', 3);
    this.disc(X + fx * u * 0.2, Y + u * 0.1 + fy * u * 0.05, u * 0.07, '#F1C9A0', '#1B2440', 2);
    this.disc(X, Y - u * 0.12, u * 0.17, '#F1C9A0', '#1B2440', 3);
    if (fy >= 0) for (const e of [-1, 1]) this.disc(X + fx * u * 0.06 + e * u * 0.065, Y - u * 0.08, 2.2, '#1B2440');
    // Nón lá
    this.poly([X - u * 0.32, Y - u * 0.14, X, Y - u * 0.46, X + u * 0.32, Y - u * 0.14], HAT, '#1B2440', 3);
    this.line([X - u * 0.16, Y - u * 0.18, X, Y - u * 0.4, X + u * 0.16, Y - u * 0.18], 'rgba(27,36,64,.25)', 1.5);
  }

  private arrow(c: CanvasRenderingContext2D, u: number): void {
    const h = this.sim.hint;
    if (!h) return;
    const [x, y] = this.sim.at(this.sim.s.at[h.box]);
    const k = u * (0.62 + Math.sin(this.time * 7) * 0.08);
    c.save(); c.translate(x + DX[h.dir] * k, y + DY[h.dir] * k); c.rotate((h.dir * Math.PI) / 2);
    this.poly([-u * 0.12, -u * 0.2, u * 0.2, 0, -u * 0.12, u * 0.2], '#FFD24A', '#1B2440', 3);
    c.restore();
  }
}
