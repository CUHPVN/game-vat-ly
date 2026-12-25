import { View } from '../../shell/view';
import { CARS, ChayTauSim, G, HALF, KIND, LANE, PITCH, PPS, RAIL, TOL, type Train } from './sim';

const INK = '#22303A';
const COL = ['#7A5BC2', '#1F86C7', '#E0532F'];
/** Miệng hầm ở hai đầu tuyến. */
const HOLE = [G.y0 - 27, G.y1 + 27];

export class ChayTauView extends View<ChayTauSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#8FC08A';
    c.fillRect(-20, -20, 1000, 600);
    this.land();
    this.box(G.x0 - 14, 60, 760, 442, 12, '#FFFBEF', INK, 5);
    // Lưới giấy: mỗi vạch đứng là một phút trong game (một giây thật)
    const off = (s.t % 1) * PPS;
    for (let i = 0; i <= G.sec; i++) { const x = G.x0 + i * PPS - off; if (x > G.x0) this.line([x, 70, x, 478], (i + Math.floor(s.t)) % 5 ? '#EFE7D0' : '#D9CDAE', (i + Math.floor(s.t)) % 5 ? 2 : 3); }
    for (const q of s.stations) {
      this.box(G.x0 - 8, q.y - TOL - 2.5, 748, TOL * 2 + 5, 5, 'rgba(95,160,90,.3)');
      this.line([G.x0 - 8, q.y, G.x1 - 6, q.y], '#8DB487', 2);
    }
    this.track();
    c.save();
    c.beginPath(); c.rect(G.x0 - 1, 64, 743, 422); c.clip();
    for (const q of s.trains) this.graph(q);
    for (const q of s.clash) this.cross(q.t, q.y);
    c.restore();
    this.line([G.x0, 66, G.x0, 480], '#D93A2B', 4);
    this.text('lúc này', G.x0 + 32, 490, 14.5, '#D93A2B', 'center', 800);
    this.text('thời gian (phút) →', s.board ? 700 : 868, 490, 14.5, INK, 'center', 700);
    for (const p of s.live()) this.cars(p.q, p.y, 0);
    if (s.wreck) {
      c.globalAlpha = Math.min(1, s.wreck.life);
      for (const p of s.wreck.cars) this.cars(p.q, p.y, 0.55);
      c.globalAlpha = 1;
    }
    this.hills();
    for (const q of s.trains) {
      const y = ChayTauSim.place(s.nodes(q), s.t);
      if (y === null) continue;
      this.line([s.railX(q.id, y) + 9, y, G.x0, y], COL[q.kind], 2);
      this.disc(G.x0, y, 7, COL[q.kind], '#fff', 3);
    }
    if (s.wreck) for (let i = 0; i < 4; i++) this.disc(RAIL + Math.sin(this.time * 7 + i * 2) * 20, s.wreck.y - 10 - ((this.time * 40 + i * 14) % 50), 12, 'rgba(60,50,50,.4)');
    if (s.phase === 'playing' && !s.hold && s.cx > G.x0) this.disc(s.cx, s.cy, 5, 'rgba(34,48,58,.5)');
    if (s.board) { if (s.phase === 'playing' && s.plan) this.text(s.hold ? 'Tàu sẽ chờ ở ga đúng bằng đoạn nằm ngang' : s.hint ? s.hint : s.clash.length ? 'Kéo các đường cho hết dấu ✕, chờ càng ít càng nhiều sao' : 'Hết chỗ vướng rồi, bấm Chạy', 520, 521, 21, '#fff', 'center', 800, INK); } else if (s.arrived < 5 && s.phase === 'playing') this.text(s.hold ? 'Tàu sẽ chờ ở ga đúng bằng đoạn nằm ngang' : s.clash.length ? 'Kéo một đường tàu sang phải cho hai đường cắt nhau ở ga' : 'Tốt! Không còn chỗ nào đâm nhau', 575, 521, 21, '#fff', 'center', 800, INK);
  }

  private land(): void {
    for (let i = 0; i < 22; i++) { const x = 14 + ((i * 71) % 178); const y = 70 + ((i * 131) % 450); if (Math.abs(x - RAIL) < 46) continue; this.poly([x - 13, y + 12, x, y - 18, x + 13, y + 12], i % 3 ? '#5E9A5B' : '#73AE64'); }
    this.box(-20, 500, 1000, 60, 0, '#6FA56C');
  }

  /** Vẽ một đường ray theo tim đường cho sẵn: nền đá, tà vẹt rồi hai thanh ray song song. */
  private rails(paths: readonly number[][]): void {
    const side = (p: readonly number[], d: number): number[] => {
      const out: number[] = [];
      for (let i = 0; i < p.length; i += 2) {
        const a = Math.max(0, i - 2); const b = Math.min(p.length - 2, i + 2);
        const dx = p[b] - p[a]; const dy = p[b + 1] - p[a + 1]; const l = Math.hypot(dx, dy) || 1;
        out.push(p[i] - (dy / l) * d, p[i + 1] + (dx / l) * d);
      }
      return out;
    };
    for (const p of paths) this.line([...p], '#D8C89C', 19);
    for (const p of paths) {
      const l = side(p, 7); const r = side(p, -7);
      let run = 0;
      for (let i = 2; i < p.length; i += 2) { run += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (run >= 8) { run -= 8; this.line([l[i], l[i + 1], r[i], r[i + 1]], '#8A664C', 3.4); } }
    }
    for (const p of paths) for (const d of [4.2, -4.2]) this.line(side(p, d), INK, 2);
  }

  private track(): void {
    const s = this.sim;
    const paths: number[][] = [[]];
    for (let y = HOLE[0] - 12; y <= HOLE[1] + 12; y += 4) paths[0].push(RAIL, y);
    s.stations.forEach((q, k) => {
      if (q.closed) return;
      const from = Math.max(HOLE[0] - 12, q.y - s.reach(k, -1));
      const to = Math.min(HOLE[1] + 12, q.y + s.reach(k, 1));
      for (const lane of [-1, 1]) { const p: number[] = []; for (let i = 0; i <= 30; i++) { const y = from + ((to - from) * i) / 30; p.push(s.laneX(k, lane, y), y); } paths.push(p); }
    });
    this.rails(paths);
    for (const q of s.stations) {
      if (q.closed) { this.box(12, q.y - 14, 76, 30, 7, '#C9C5BC', INK, 3); this.poly([6, q.y - 12, 50, q.y - 27, 94, q.y - 12], '#8C8880'); this.text('đang sửa', 50, q.y + 2, 14, '#7A1F10', 'center', 800); this.box(RAIL - 30, q.y - 5, 14, 10, 2, '#FFC928', INK, 2); this.box(RAIL + 16, q.y - 5, 14, 10, 2, '#FFC928', INK, 2); continue; }
      this.box(98, q.y - HALF, RAIL - LANE - 109, HALF * 2, 3, '#C8C2B4', INK, 2);
      this.box(12, q.y - 14, 76, 30, 7, '#F5E3BE', INK, 3);
      this.poly([6, q.y - 12, 50, q.y - 27, 94, q.y - 12], '#C9573B');
      this.text(q.name, 50, q.y + 2, 14.5, INK, 'center', 800);
      this.line([RAIL + LANE + 11, q.y, G.x0 - 14, q.y], 'rgba(34,48,58,.35)', 2);
    }
  }

  /** Hai quả đồi có hầm: tàu chui ra từ đây và về tới nơi thì chui vào. */
  private hills(): void {
    this.box(RAIL - 42, HOLE[0] - 40, 84, 40, 12, '#77906F', INK, 3);
    this.box(RAIL - 30, HOLE[0] - 7, 60, 7, 3, '#2B3A38');
    this.box(RAIL - 42, HOLE[1], 84, 60, 12, '#77906F', INK, 3);
    this.box(RAIL - 30, HOLE[1], 60, 7, 3, '#2B3A38');
  }

  private graph(q: Train): void {
    const s = this.sim;
    const n = s.nodes(q);
    const pts: number[] = [];
    for (const p of n) pts.push(s.xOf(p.at), p.y, s.xOf(p.go), p.y);
    const hot = s.hold ? s.hold.id === q.id : s.hover?.id === q.id;
    if (hot) this.line(pts, s.hold && s.stuck ? 'rgba(70,190,110,.7)' : 'rgba(255,196,40,.75)', 15);
    if (q.lock) this.line(pts, 'rgba(34,48,58,.35)', 13);
    this.line(pts, COL[q.kind], hot ? 7 : 5);
    n.forEach((p, i) => { const w = q.least?.[i] ?? 0; if (w > 0) { this.box(s.xOf(p.at) + (w * PPS) / 2 - 44, p.y - 33, 88, 18, 6, '#22303A'); this.text(`lấy hàng ${w} phút`, s.xOf(p.at) + (w * PPS) / 2, p.y - 23, 12, '#fff', 'center', 700); } });
    if (q.due !== undefined) {
      const x = s.xOf(q.due); const e = n[n.length - 1]; const late = e.at > q.due + 0.05; const up = q.dir > 0 ? -1 : 1;
      this.line([x, e.y, x, e.y + up * 30], late ? '#D93A2B' : INK, 3);
      this.poly([x, e.y + up * 30, x - 34, e.y + up * 23, x, e.y + up * 15], late ? '#D93A2B' : COL[q.kind]);
      this.text('hẹn', x - 6, e.y + up * 40, 12.5, late ? '#D93A2B' : INK, 'right', 800);
    }
    n.forEach((p, i) => {
      if (i < n.length - 1 && p.go - p.at > 0.05) { this.line([s.xOf(p.at), p.y, s.xOf(p.go), p.y], INK, 9); this.line([s.xOf(p.at), p.y, s.xOf(p.go), p.y], '#FFD25A', 5); }
      if (i < n.length - 1 && p.go > s.t) this.disc(s.xOf(p.go), p.y, hot && (s.hold ?? s.hover)?.k === i ? 11 : 6, '#fff', COL[q.kind], 4);
    });
    if (s.hold?.id === q.id) { const p = n[s.hold.k]; this.text(`chờ ${Math.round(p.go - p.at)} phút`, s.xOf(p.go) + 14, p.y - 22, 19, INK, 'left', 800, '#fff'); }
    // Nhãn loại tàu ở đầu đường
    const x = Math.max(G.x0 + 6, s.xOf(n[0].go));
    if (q.t0 >= s.t && x < G.x1 - 60) this.text(q.lock ? 'tốc hành, không chờ' : KIND[q.kind].name, x + 10, n[0].y + (q.dir > 0 ? -13 : 14), 14, COL[q.kind], 'left', 800, '#FFFBEF');
  }

  private cross(t: number, y: number): void {
    const x = this.sim.xOf(t);
    const r = 13 + Math.abs(Math.sin(this.time * 7)) * 6;
    this.disc(x, y, r + 6, 'rgba(217,58,43,.25)');
    this.line([x - r * 0.6, y - r * 0.6, x + r * 0.6, y + r * 0.6], '#D93A2B', 7);
    this.line([x + r * 0.6, y - r * 0.6, x - r * 0.6, y + r * 0.6], '#D93A2B', 7);
  }

  private cars(q: Train, mid: number, broken: number): void {
    const s = this.sim;
    const c = this.c;
    const spots = s.cars(q, mid);
    this.line(spots.flatMap((p) => [p.x, p.y]), INK, 4);
    for (let i = CARS - 1; i >= 0; i--) {
      const p = spots[i];
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.a + (broken ? Math.sin(q.id * 3 + i * 2.1) * broken * 1.6 : 0));
      this.box(-7, -PITCH / 2 + 0.4, 14, PITCH - 0.8, 2.6, i ? '#fff' : COL[q.kind], INK, 2);
      if (i) this.box(-6.4, -1.6, 12.8, 3.2, 0, COL[q.kind]);
      else { this.poly([-4.5, q.dir * 3.6, 0, q.dir * 8, 4.5, q.dir * 3.6], INK); this.box(-3, -1.5, 6, 3, 1, '#CFEAF5'); }
      c.restore();
    }
  }
}
