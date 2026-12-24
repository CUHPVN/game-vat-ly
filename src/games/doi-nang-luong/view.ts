import { TAU, View } from '../../shell/view';
import { type DoiNangLuongSim, EN, type En, type Guest, GX, type Machine, MR, SX } from './sim';

const INK = '#2B2233';
const SKIN = ['#F6C9A0', '#E9AE7E', '#FBD8B8', '#C98A5C'];
const HAIR = ['#3A2A3F', '#7A4A2A', '#1F1B2B', '#B5482F'];

export class DoiNangLuongView extends View<DoiNangLuongSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const h = Math.min(1, s.heat / 100);
    c.fillStyle = `rgb(${Math.round(243 - h * 8)},${Math.round(224 - h * 92)},${Math.round(196 - h * 96)})`;
    c.fillRect(-20, -20, 1000, 600);
    for (let x = 160; x < 740; x += 58) for (let y = 70; y < 500; y += 58) if (((x + y) / 58) % 2 < 1) this.box(x, y, 58, 58, 0, 'rgba(120,70,40,.05)');
    // Quầy bên trái và bên phải
    this.box(-20, 50, 160, 510, 0, '#7C5A7E');
    this.box(136, 50, 9, 510, 0, INK);
    this.box(764, 50, 9, 510, 0, INK);
    this.box(773, 50, 220, 510, 0, '#8FB6A6');
    for (const q of s.sources) this.source(q.en, q.name, q.y, q.cool);
    this.heatBar();
    if (s.orb) {
      c.globalAlpha = 0.5;
      this.line(s.orb.trail, EN[s.orb.en].col, 13);
      c.globalAlpha = 1;
    }
    for (const m of s.machines) this.machine(m);
    s.guests.forEach((g) => { if (g) this.guest(g); });
    if (s.orb) this.orb(s.orb.en, s.orb.x, s.orb.y, 13 + s.orb.j * 0.13, `${Math.round(s.orb.j)}`);
    else if (s.phase === 'playing') this.disc(s.cx, s.cy, 9, 'rgba(255,255,255,.7)', INK, 3);
    if (s.wave === 1 && s.total < 2 && s.phase === 'playing') this.guide();
  }

  /** Mấy khách đầu: vẽ sẵn nét mẫu. */
  private guide(): void {
    const s = this.sim;
    const g = s.guests.find((q) => q && !q.glad);
    if (!g || s.orb) return;
    const b = s.route(s.sources[0].en, g.want);
    if (!b) return;
    const pts = [SX, s.sources[0].y, ...b.path.flatMap((m) => [m.x, m.y]), GX, g.y];
    this.c.setLineDash([4, 16]);
    this.c.lineDashOffset = -this.time * 60;
    this.line(pts, 'rgba(43,34,51,.6)', 7);
    this.c.setLineDash([]);
    this.text('Kéo một nét từ thác nước, qua các máy, tới khách', 455, 490, 22, '#fff', 'center', 800, INK);
  }

  private orb(en: En, x: number, y: number, r: number, t: string): void {
    this.disc(x, y, r + 6, 'rgba(255,255,255,.45)');
    this.disc(x, y, r, EN[en].col, INK, 4);
    this.disc(x - r * 0.35, y - r * 0.4, r * 0.22, '#fff');
    this.text(t, x, y + 1, Math.max(13, r * 0.72), INK, 'center', 800);
  }

  private source(en: En, name: string, y: number, cool: number): void {
    const c = this.c;
    this.box(14, y - 52, 106, 104, 16, '#F8EBD8', INK, 4);
    if (en === 'the') {
      this.box(20, y - 46, 94, 74, 10, '#A7D8F2');
      this.poly([20, y - 34, 56, y - 34, 62, y + 28, 20, y + 28], '#8A7A66');
      for (let i = 0; i < 3; i++) this.line([62 + i * 9, y - 32, 66 + i * 10, y + 24], i % 2 ? '#fff' : '#4C8FE0', 7);
      const k = (this.time * 60) % 54;
      this.disc(70, y - 28 + k, 4, '#fff');
    } else if (en === 'quang') {
      this.box(20, y - 46, 94, 74, 10, '#8CCBF0');
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + this.time * 0.4; this.line([67 + Math.cos(a) * 25, y - 9 + Math.sin(a) * 25, 67 + Math.cos(a) * 33, y - 9 + Math.sin(a) * 33], '#FFE27A', 5); }
      this.disc(67, y - 9, 20, '#FFD23A', INK, 3);
    } else {
      this.box(20, y - 46, 94, 74, 10, '#DDE6C8');
      this.box(44, y - 36, 44, 60, 8, '#8DBB45', INK, 3.5);
      this.box(56, y - 44, 20, 10, 3, '#5E7F2B', INK, 3);
      this.text('⬢', 66, y - 6, 28, '#fff');
    }
    this.text(name, 67, y + 40, 16, INK, 'center', 800);
    if (cool > 0) { c.fillStyle = 'rgba(43,34,51,.45)'; c.fillRect(14, y - 52, 106, 104 * (cool / 0.7)); }
  }

  private machine(m: Machine): void {
    const o = this.sim.orb;
    const fit = o?.en === m.k.from;
    const a = EN[m.k.from]; const b = EN[m.k.to];
    const k = m.flash > 0 ? Math.sin(m.flash * 20) * 3 : 0;
    this.disc(m.x + 3, m.y + 6, MR + 4, 'rgba(43,34,51,.2)');
    if (fit) this.disc(m.x, m.y, MR + 9 + Math.sin(this.time * 9) * 3, 'rgba(255,255,255,.5)');
    const c = this.c;
    // Nửa trái là dạng vào, nửa phải là dạng ra
    c.beginPath(); c.arc(m.x + k, m.y, MR, Math.PI / 2, -Math.PI / 2); c.fillStyle = a.col; c.fill();
    c.beginPath(); c.arc(m.x + k, m.y, MR, -Math.PI / 2, Math.PI / 2); c.fillStyle = b.col; c.fill();
    this.disc(m.x + k, m.y, MR, 'rgba(0,0,0,0)', INK, 5);
    this.poly([m.x + k - 6, m.y - 10, m.x + k + 9, m.y, m.x + k - 6, m.y + 10], INK);
    this.text(a.icon, m.x + k - 21, m.y + 1, 19, INK);
    this.text(b.icon, m.x + k + 23, m.y + 1, 19, INK);
    this.box(m.x - 58, m.y + MR + 3, 116, 23, 8, '#FFF9EE', INK, 3);
    this.text(m.k.name, m.x, m.y + MR + 15.5, m.k.name.length > 13 ? 12.5 : 15, INK, 'center', 800);
    this.text(`${Math.round(this.sim.effOf(m.k) * 100)}%`, m.x + 32, m.y - 34, 15, '#fff', 'center', 800, INK);
  }

  private guest(g: Guest): void {
    const x = GX + 34; const y = g.y + (g.glad > 0 ? -Math.abs(Math.sin(this.time * 14)) * 12 : 0);
    const w = EN[g.want];
    const f = Math.max(0, g.left / g.max);
    const near = this.sim.orb && Math.hypot(this.sim.orb.x - GX, this.sim.orb.y - g.y) < 72;
    if (near) this.disc(GX, g.y, 78, 'rgba(255,255,255,.35)');
    this.box(x - 26, y + 14, 52, 46, 14, ['#E5715B', '#4C8FE0', '#8D6BC7', '#E0A12E'][g.face], INK, 4);
    this.disc(x, y - 6, 24, SKIN[g.face], INK, 4);
    const c = this.c;
    c.beginPath(); c.arc(x, y - 10, 24, Math.PI, 0); c.fillStyle = HAIR[g.face]; c.fill();
    const sad = f < 0.3 || g.mood > 0;
    this.disc(x - 8, y - 4, 3, INK); this.disc(x + 8, y - 4, 3, INK);
    c.beginPath();
    if (g.glad > 0) c.arc(x, y + 3, 8, 0, Math.PI); else if (sad) c.arc(x, y + 13, 7, Math.PI * 1.15, Math.PI * 1.85); else c.arc(x, y + 1, 7, 0.3, Math.PI - 0.3);
    c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    // Bong bóng: cần dạng gì, còn thiếu bao nhiêu
    this.box(GX - 82, g.y - 40, 84, 74, 14, '#FFF9EE', f < 0.3 ? '#D93A2B' : INK, 4);
    this.poly([GX + 1, g.y - 10, GX + 13, g.y, GX + 1, g.y + 8], '#FFF9EE');
    this.disc(GX - 40, g.y - 14, 19, w.col, INK, 3.5);
    this.text(w.icon, GX - 40, g.y - 13, 21, INK, 'center', 800);
    this.text(`${Math.min(g.need, Math.round(g.got))}/${g.need} J`, GX - 40, g.y + 18, 16, INK, 'center', 800);
    this.bar(GX - 82, g.y + 42, 84, 9, f, f < 0.3 ? '#D93A2B' : '#3FAE6B', 'rgba(43,34,51,.3)');
  }

  private heatBar(): void {
    const h = Math.min(1, this.sim.heat / 100);
    this.text('Nhiệt hao phí', 67, 478, 15, '#fff', 'center', 800);
    this.bar(18, 490, 98, 14, h, h > 0.7 ? '#FF4B32' : '#F59A3E', 'rgba(20,12,24,.55)');
  }
}
