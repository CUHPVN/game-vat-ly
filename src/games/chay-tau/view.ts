import { View } from '../../shell/view';
import { ChayTauSim, G, KIND, PPS, type Train } from './sim';

const INK = '#22303A';
const COL = ['#7A5BC2', '#1F86C7', '#E0532F'];
const RAIL = 122;

export class ChayTauView extends View<ChayTauSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#8FC08A';
    c.fillRect(-20, -20, 1000, 600);
    this.land();
    this.box(G.x0 - 14, 62, 760, 436, 12, '#FFFBEF', INK, 5);
    // Lưới giấy: mỗi vạch đứng là một phút trong game (một giây thật)
    const off = (s.t % 1) * PPS;
    for (let i = 0; i <= G.sec; i++) { const x = G.x0 + i * PPS - off; if (x > G.x0) this.line([x, 70, x, 470], (i + Math.floor(s.t)) % 5 ? '#EFE7D0' : '#D9CDAE', (i + Math.floor(s.t)) % 5 ? 2 : 3); }
    for (const q of s.stations) {
      this.box(G.x0 - 8, q.y - 11, 748, 22, 6, 'rgba(95,160,90,.24)');
      this.line([G.x0 - 8, q.y, G.x1 - 6, q.y], '#8DB487', 2);
    }
    this.track();
    c.save();
    c.beginPath(); c.rect(G.x0 - 8, 66, 750, 412); c.clip();
    for (const q of s.trains) this.graph(q);
    for (const q of s.clash) this.cross(q.t, q.y);
    c.restore();
    this.line([G.x0, 66, G.x0, 474], '#D93A2B', 4);
    this.text('lúc này', G.x0 + 34, 486, 15, '#D93A2B', 'center', 800);
    this.text('thời gian (phút) →', 860, 486, 15, INK, 'center', 700);
    for (const q of s.trains) { const y = ChayTauSim.place(s.nodes(q), s.t); if (y !== null) this.train(q, y); }
    if (s.wreck) for (let i = 0; i < 4; i++) this.disc(RAIL + Math.sin(this.time * 7 + i * 2) * 20, s.wreck.y - 10 - ((this.time * 40 + i * 14) % 50), 12, 'rgba(60,50,50,.4)');
    if (s.phase === 'playing' && !s.hold && s.cx > G.x0) this.disc(s.cx, s.cy, 5, 'rgba(34,48,58,.5)');
    if (s.arrived < 5 && s.phase === 'playing') this.text(s.hold ? 'Tàu sẽ chờ ở ga đúng bằng đoạn nằm ngang' : s.clash.length ? 'Kéo một đường tàu sang phải cho hai đường cắt nhau ở ga' : 'Tốt! Không còn chỗ nào đâm nhau', 575, 518, 21, '#fff', 'center', 800, INK);
  }

  private land(): void {
    for (let i = 0; i < 22; i++) { const x = 14 + ((i * 71) % 178); const y = 70 + ((i * 131) % 450); if (Math.abs(x - RAIL) < 32) continue; this.poly([x - 13, y + 12, x, y - 18, x + 13, y + 12], i % 3 ? '#5E9A5B' : '#73AE64'); }
    this.box(-20, 500, 1000, 60, 0, '#6FA56C');
  }

  private track(): void {
    const s = this.sim;
    for (let y = G.y0 - 18; y < G.y1 + 22; y += 13) this.line([RAIL - 13, y, RAIL + 13, y], '#7B5B45', 5);
    this.line([RAIL - 7, G.y0 - 24, RAIL - 7, G.y1 + 24], INK, 3);
    this.line([RAIL + 7, G.y0 - 24, RAIL + 7, G.y1 + 24], INK, 3);
    for (const q of s.stations) {
      // Ga có đường tránh nên hai tàu qua mặt nhau được
      this.line([RAIL, q.y - 24, RAIL + 22, q.y - 10, RAIL + 22, q.y + 10, RAIL, q.y + 24], INK, 4);
      this.box(14, q.y - 16, 76, 32, 7, '#F5E3BE', INK, 3);
      this.poly([8, q.y - 14, 52, q.y - 30, 96, q.y - 14], '#C9573B');
      this.text(q.name, 52, q.y + 1, 14.5, INK, 'center', 800);
      this.line([RAIL + 26, q.y, G.x0 - 14, q.y], 'rgba(34,48,58,.35)', 2);
    }
  }

  private graph(q: Train): void {
    const s = this.sim;
    const n = s.nodes(q);
    const pts: number[] = [];
    for (const p of n) pts.push(s.xOf(p.at), p.y, s.xOf(p.go), p.y);
    const hot = s.hold ? s.hold.id === q.id : s.hover?.id === q.id;
    if (hot) this.line(pts, 'rgba(255,196,40,.75)', 15);
    this.line(pts, COL[q.kind], hot ? 7 : 5);
    n.forEach((p, i) => {
      if (i < n.length - 1 && p.go - p.at > 0.05) { this.line([s.xOf(p.at), p.y, s.xOf(p.go), p.y], INK, 9); this.line([s.xOf(p.at), p.y, s.xOf(p.go), p.y], '#FFD25A', 5); }
      if (i < n.length - 1 && p.go > s.t) this.disc(s.xOf(p.go), p.y, hot && (s.hold ?? s.hover)?.k === i ? 11 : 6, '#fff', COL[q.kind], 4);
    });
    if (s.hold?.id === q.id) { const p = n[s.hold.k]; this.text(`chờ ${Math.round(p.go - p.at)} phút`, s.xOf(p.go) + 14, p.y - 22, 19, INK, 'left', 800, '#fff'); }
    // Nhãn loại tàu ở đầu đường
    const x = Math.max(G.x0 + 6, s.xOf(n[0].go));
    if (q.t0 > s.t && x < G.x1 - 60) this.text(KIND[q.kind].name, x + 10, n[0].y + (q.dir > 0 ? -17 : 19), 14, COL[q.kind], 'left', 800, '#FFFBEF');
  }

  private cross(t: number, y: number): void {
    const x = this.sim.xOf(t);
    const r = 13 + Math.abs(Math.sin(this.time * 7)) * 6;
    this.disc(x, y, r + 6, 'rgba(217,58,43,.25)');
    this.line([x - r * 0.6, y - r * 0.6, x + r * 0.6, y + r * 0.6], '#D93A2B', 7);
    this.line([x + r * 0.6, y - r * 0.6, x - r * 0.6, y + r * 0.6], '#D93A2B', 7);
  }

  private train(q: Train, y: number): void {
    const wait = this.sim.atStation(y) && this.sim.nodes(q).some((p) => p.at <= this.sim.t && p.go >= this.sim.t && p.go - p.at > 0.05);
    const x = RAIL + (wait ? 22 : 0);
    for (let i = 2; i >= 0; i--) {
      const cy = y - q.dir * i * 15;
      this.box(x - 10, cy - 7, 20, 14, 4, i ? '#fff' : COL[q.kind], INK, 3);
      if (i) this.box(x - 10, cy - 2, 20, 4, 0, COL[q.kind]);
    }
    this.poly([x - 6, y + q.dir * 7, x, y + q.dir * 15, x + 6, y + q.dir * 7], INK);
    this.line([RAIL + 30, y, G.x0, y], COL[q.kind], 2);
    this.disc(G.x0, y, 7, COL[q.kind], '#fff', 3);
  }
}
