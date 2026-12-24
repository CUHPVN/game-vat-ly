import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type City, type DongDatSim, MAP, SLOW, type Station, VP, VS } from './sim';

const INK = '#22303C';
const COL = ['#E8603C', '#2F86D6', '#8D55C9', '#1E9E7A', '#C98A1E'];

export class DongDatView extends View<DongDatSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#6FB6C9';
    c.fillRect(-20, -20, 1000, 580);
    this.land();
    c.save();
    c.beginPath(); c.rect(-20, 50, 1000, MAP.y1 - 36); c.clip();
    if (s.guess) {
      // Đã báo động: vẽ thật hai mặt sóng lan ra
      c.setLineDash([4, 10]);
      this.ring2(s.q * VP, 'rgba(34,48,60,.5)', 4);
      c.setLineDash([]);
      this.ring2(s.q * VS, 'rgba(208,58,42,.75)', 7);
    }
    for (const q of s.stations) this.circle(q);
    c.restore();
    for (const q of s.cities) this.city(q);
    for (const q of s.stations) this.station(q);
    if (s.guess) { this.disc(s.src.x, s.src.y, 11 + Math.abs(Math.sin(this.time * 6)) * 6, '#D03A2A', '#fff', 4); this.line([s.guess.x - 14, s.guess.y, s.guess.x + 14, s.guess.y], INK, 4); this.line([s.guess.x, s.guess.y - 14, s.guess.x, s.guess.y + 14], INK, 4); if (!s.guess.ok) { c.setLineDash([7, 7]); this.line([s.guess.x, s.guess.y, s.src.x, s.src.y], INK, 3); c.setLineDash([]); } } else if (s.cy < MAP.y1 + 8 && s.phase === 'playing') {
      this.disc(s.cx, s.cy, s.tol, 'rgba(255,255,255,.16)', 'rgba(255,255,255,.9)', 3);
      this.line([s.cx - 9, s.cy, s.cx + 9, s.cy], '#fff', 3);
      this.line([s.cx, s.cy - 9, s.cx, s.cy + 9], '#fff', 3);
    }
    this.strips();
    if (s.round < 3 && !s.guess) this.text(s.q < 0 ? 'Mặt đất đang yên...' : s.known === 0 ? 'Vòng tròn lớn dần cho tới khi sóng S tới trạm' : s.known < 3 ? 'Tâm chấn nằm trên vòng tròn. Chờ các vòng cắt nhau' : 'Bấm vào chỗ ba vòng cắt nhau!', 480, 406, 22, '#fff', 'center', 800, INK);
  }

  private ring2(r: number, col: string, w: number): void { if (r > 1) this.disc(this.sim.src.x, this.sim.src.y, r, 'rgba(0,0,0,0)', col, w); }

  private land(): void {
    const c = this.c;
    const blob = (dx: number, col: string, stroke = ''): void => {
      c.beginPath();
      for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU; const r = 1 + Math.sin(a * 3 + 1) * 0.05 + Math.sin(a * 5) * 0.035; const x = 480 + Math.cos(a) * (440 + dx) * r; const y = 236 + Math.sin(a) * (180 + dx) * r; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
      c.closePath(); c.fillStyle = col; c.fill();
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = 5; c.stroke(); }
    };
    blob(16, '#8CCAD6');
    blob(0, '#DCD79A', INK);
    for (const [x, y] of [[240, 170], [286, 188], [700, 300], [744, 284], [520, 140]]) { this.poly([x - 24, y + 14, x, y - 20, x + 24, y + 14], '#B9A96E'); this.poly([x - 8, y - 9, x, y - 20, x + 8, y - 9], '#fff'); }
    for (let i = 0; i < 16; i++) this.disc(150 + ((i * 197) % 660), 120 + ((i * 83) % 230), 9, '#B4C77A');
  }

  /** Vòng tròn quanh trạm: bán kính bằng khoảng trễ nhân 8,4 km/s. */
  private circle(q: Station): void {
    const s = this.sim;
    const r = s.radius(q);
    if (r <= 0) return;
    const done = s.sure(q);
    if (!done) this.c.setLineDash([12, 10]);
    this.disc(q.x, q.y, r, 'rgba(0,0,0,0)', 'rgba(255,255,255,.75)', done ? 11 : 6);
    this.disc(q.x, q.y, r, 'rgba(0,0,0,0)', COL[q.col], done ? 6 : 3);
    this.c.setLineDash([]);
  }

  private station(q: Station): void {
    const s = this.sim;
    const d = s.dist(q);
    const p = s.q > d / VP && s.q < d / VS;
    const x = q.x + (p ? Math.sin(this.time * 70) * 2.5 : 0);
    const y = q.y + (s.sure(q) && s.q < d / VS + 1.2 ? Math.sin(this.time * 34) * 5 : 0);
    this.poly([x - 17, y + 13, x, y - 19, x + 17, y + 13], COL[q.col]);
    this.line([x - 17, y + 13, x, y - 19, x + 17, y + 13], INK, 4, true);
    this.text(String(q.col + 1), x, y + 3, 17, '#fff', 'center', 800);
  }

  private city(q: City): void {
    const bad = q.state === 'do';
    const x = q.x + (bad ? Math.sin(this.time * 50) * 1.5 : 0);
    const col = q.state === 'cuu' ? '#7BD88A' : bad ? '#A8877E' : '#F7F1E1';
    this.box(x - 17, q.y - 6, 13, 19, 2, col, INK, 3);
    this.box(x - 5, q.y - 17, 12, 30, 2, col, INK, 3);
    this.box(x + 6, q.y - 2, 12, 15, 2, col, INK, 3);
    this.text(q.name, x, q.y + 27, 14, INK, 'center', 700);
    if (q.state === 'cuu') this.text('✓', x + 1, q.y - 31, 24, '#1E8E4B', 'center', 800, '#fff');
  }

  /** Băng ghi địa chấn: P rung nhẹ, S rung mạnh. */
  private strips(): void {
    const s = this.sim;
    this.box(-20, 432, 1000, 130, 0, '#2A3A46', INK, 5);
    const n = s.stations.length;
    const w = 924 / n;
    s.stations.forEach((q, i) => {
      const x = 18 + i * w;
      const W = w - 12;
      this.box(x, 442, W, 60, 7, '#FFF8E8', COL[q.col], 4);
      const d = s.dist(q);
      const p: number[] = [];
      const span = 7;
      for (let k = 0; k <= W - 16; k += 3) {
        const t = s.q - span + (k / (W - 16)) * span;
        let a = 0.8 * Math.sin(k * 3.1);
        if (t > d / VP) a += 7 * Math.sin(t * 46) * Math.exp(-(t - d / VP) * 0.5);
        if (t > d / VS) a += 21 * Math.sin(t * 21) * Math.exp(-(t - d / VS) * 0.7);
        p.push(x + 8 + k, 472 + a);
      }
      this.line(p, INK, 2.5);
      const lag = s.lag(q) * SLOW;
      this.text(lag <= 0 ? `Trạm ${q.col + 1}: chưa thấy gì` : `trễ ${vn(lag, 0)} s, cách ${s.sure(q) ? '' : 'hơn '}${Math.round(s.radius(q))} km`, x + W / 2, 519, n > 3 ? 14 : 17, '#fff', 'center', 800);
    });
  }
}
