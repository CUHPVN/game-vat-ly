import { TAU, View } from '../../shell/view';
import { FREQ, type Home, LAND, type PhuSongSim, type Tower } from './sim';

const INK = '#24303A';
const CH = ['#E8743B', '#2F8FD8', '#8A56CC', '#D1A21A'];
const ROOF = ['#C85B4A', '#5B8C5A', '#C98B3C'];

export class PhuSongView extends View<PhuSongSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#A9CF8E';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 46; i++) { const x = (i * 211) % 960; const y = 60 + ((i * 97) % 400); this.disc(x, y, 5, '#97C07B'); }
    const p: number[] = [];
    for (let y = 30; y <= 480; y += 15) p.push(s.riverX(y), y);
    this.line(p, '#6E9E62', 62);
    this.line(p, '#7CC4DE', 50);
    for (let i = 0; i < 7; i++) { const y = 70 + ((i * 60 + this.time * 14) % 400); const x = s.riverX(y); this.line([x - 9, y, x - 2, y + 4, x + 6, y], '#C5E8F3', 3); }
    // Vùng phủ của từng trạm, chỗ cùng màu chồng nhau thì gạch chéo báo nhiễu
    for (const q of s.towers) this.zone(q.x, q.y, CH[q.ch], q.boot > 0 ? 0.08 : 0.2);
    for (let i = 0; i < s.towers.length; i++) for (let j = i + 1; j < s.towers.length; j++) if (s.towers[i].ch === s.towers[j].ch) this.clash(s.towers[i], s.towers[j]);
    for (const h of s.homes) this.home(h);
    s.towers.forEach((q, i) => { if (!(s.drag?.moved && s.drag.i === i)) this.tower(q.x, q.y, q); });
    if (s.drag && (s.drag.i < 0 || s.drag.moved)) {
      const ok = s.canPlace(s.cx, s.cy, s.drag.i);
      const old = s.towers[s.drag.i];
      this.zone(s.cx, s.cy, ok ? CH[old?.ch ?? 0] : '#D63A2A', 0.3);
      this.tower(s.cx, s.cy, { x: s.cx, y: s.cy, ch: old?.ch ?? 0, boot: 0, load: old?.load ?? 0 });
    } else if (s.phase === 'playing') this.disc(s.cx, s.cy, 6, 'rgba(0,0,0,0)', 'rgba(36,48,58,.5)', 3);
    this.desk();
  }

  private zone(x: number, y: number, col: string, a: number): void {
    const c = this.c;
    c.globalAlpha = a;
    this.disc(x, y, this.sim.radius, col);
    c.globalAlpha = 1;
    c.setLineDash([12, 9]);
    this.disc(x, y, this.sim.radius, 'rgba(0,0,0,0)', col, 3.5);
    c.setLineDash([]);
  }

  private clash(a: Tower, b: Tower): void {
    const r = this.sim.radius;
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d >= r * 2 || a.boot > 0 || b.boot > 0) return;
    const c = this.c;
    c.save();
    c.beginPath(); c.arc(a.x, a.y, r, 0, TAU); c.clip();
    c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.clip();
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    c.globalAlpha = 0.55;
    for (let i = -14; i <= 14; i++) this.line([mx + i * 18 - 130 + Math.sin(this.time * 14 + i) * 3, my + 130, mx + i * 18 + 130, my - 130], '#D63A2A', 4);
    c.restore();
  }

  private home(h: Home): void {
    const s = this.sim;
    const z = 1 + Math.sin(h.pop * Math.PI) * 0.3;
    const c = this.c;
    c.save();
    c.translate(h.x, h.y);
    c.scale(z, z);
    const ok = h.sig === 'tot';
    this.box(-13, -7, 26, 20, 3, ok ? '#FFF6DE' : '#D9D3C6', INK, 3);
    this.poly([-18, -5, 0, -20, 18, -5], ROOF[h.kind]);
    this.line([-18, -5, 0, -20, 18, -5], INK, 3, true);
    this.box(-5, 0, 10, 8, 2, ok ? '#FFCF4A' : '#6E7580', INK, 2);
    c.restore();
    if (ok) return;
    // Bóng thoại nói vì sao chưa có sóng, vòng chạy hết là khách bỏ mạng
    const u = Math.min(1, h.wait / s.patience);
    const y = h.y - 37 + (u > 0.7 ? Math.sin(this.time * 26) * 2 : 0);
    this.disc(h.x, y, 14, '#fff', INK, 3);
    c.beginPath(); c.arc(h.x, y, 14, -Math.PI / 2, -Math.PI / 2 + u * TAU); c.strokeStyle = u > 0.6 ? '#D63A2A' : '#F2A53A'; c.lineWidth = 5; c.stroke();
    if (h.sig === 'xa') { for (let i = 0; i < 3; i++) this.box(h.x - 8 + i * 6, y + 5 - i * 4, 4, 3 + i * 4, 1, '#C3C8CC'); this.line([h.x - 8, y - 7, h.x + 8, y + 8], '#D63A2A', 3); } else if (h.sig === 'nhieu') this.line([h.x - 9, y, h.x - 5, y - 6, h.x - 2, y + 6, h.x + 2, y - 7, h.x + 5, y + 5, h.x + 9, y], '#D63A2A', 3);
    else this.text('…', h.x, y - 3, 22, '#D63A2A', 'center', 800);
  }

  private tower(x: number, y: number, q: Tower): void {
    const s = this.sim;
    const col = CH[q.ch];
    if (q.boot <= 0) for (let i = 0; i < 2; i++) { const t = (this.time * 0.9 + i / 2) % 1; this.c.globalAlpha = (1 - t) * 0.7; this.disc(x, y - 34, 8 + t * 22, 'rgba(0,0,0,0)', col, 4); }
    this.c.globalAlpha = 1;
    this.line([x - 13, y + 10, x, y - 32, x + 13, y + 10], INK, 8);
    this.line([x - 13, y + 10, x, y - 32, x + 13, y + 10], '#F4F1E8', 4);
    this.line([x - 8, y - 5, x + 8, y - 5], INK, 3);
    this.disc(x, y - 34, 9, col, INK, 4);
    const full = q.load > s.cap;
    this.box(x - 19, y + 9, 38, 19, 7, full ? '#D63A2A' : col, INK, 3);
    this.text(`${Math.min(q.load, 99)}/${s.cap}`, x, y + 19, 14, '#fff', 'center', 800);
  }

  private desk(): void {
    const s = this.sim;
    this.box(-20, LAND.y1 + 10, 1000, 100, 0, '#2E3E4A', INK, 5);
    this.text('Kênh', 26, 506, 17, '#C7D6DF', 'left', 700);
    for (let i = 0; i < s.channels; i++) { this.box(78 + i * 92, 488, 84, 34, 9, CH[i], INK, 3); this.text(`${FREQ[i]} MHz`, 120 + i * 92, 506, 16, '#fff', 'center', 800); }
    const x = 470;
    for (let i = 0; i < Math.min(8, s.stock); i++) { this.line([x + i * 24, 518, x + 8 + i * 24, 490, x + 16 + i * 24, 518], '#F4F1E8', 4); this.disc(x + 8 + i * 24, 488, 5, '#FFCF4A'); }
    this.text(s.stock ? `${s.stock} trạm chưa dựng` : 'hết trạm', x + Math.min(8, s.stock) * 24 + 10, 506, 16, '#C7D6DF', 'left', 700);
    this.bar(702, 499, 160, 13, s.clock / s.weekLen, '#FFCF4A', '#1D2A33');
    if (s.week < 3) this.text(s.towers.length < 2 ? 'Bấm vào đất trống để dựng trạm che được nhiều nhà' : 'Bấm vào trạm để đổi kênh, kéo trạm để dời chỗ', 480, 84, 20, '#fff', 'center', 800, INK);
  }
}
