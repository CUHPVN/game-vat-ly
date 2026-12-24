import { TAU, View } from '../../shell/view';
import type { Post, QuyDaoSim } from './sim';

const INK = '#2E1F1B';

export class QuyDaoView extends View<QuyDaoSim> {
  private follow = 0;

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const want = Math.max(0, (s.flying ? s.x : s.post.x) - 270);
    this.follow += (want - this.follow) * Math.min(1, dt * 5 + (Math.abs(want - this.follow) > 900 ? 1 : 0));
    this.camX = this.follow;
    const sky = c.createLinearGradient(0, 0, 0, 540);
    sky.addColorStop(0, '#F08A5B'); sky.addColorStop(1, '#FCD9A0');
    c.fillStyle = sky; c.fillRect(-20, -20, 1000, 600);
    this.disc(720, 170, 58, '#FFE9B8');
    for (let i = 0; i < 6; i++) { const x = ((((i * 250 - this.camX * 0.25) % 1500) + 1500) % 1500) - 250; this.poly([x - 150, 520, x - 110, 330 + (i % 3) * 34, x + 60, 330 + (i % 3) * 34, x + 110, 520], '#D9754E'); this.poly([x - 146, 505, x - 141, 480, x + 100, 480, x + 106, 505], '#C9643F'); }
    c.save();
    c.translate(-this.camX, 0);
    this.box(this.camX - 20, 500, 1000, 60, 0, '#E9B26B'); this.line([this.camX - 20, 500, this.camX + 980, 500], INK, 4);
    const tgt = s.flying ? -1 : s.target();
    s.posts.forEach((p, i) => { if (p.x > this.camX - 160 && p.x < this.camX + 1160 && i >= s.at - 2) this.post(p, i, i === tgt && s.hops < 14); });
    for (const q of s.stars) if (!q.got && q.x > this.camX - 40 && q.x < this.camX + 1000) this.star(q.x, q.y);
    this.shadow();
    for (let i = 0; i + 3 < s.trail.length; i += 2) this.line([s.trail[i], s.trail[i + 1], s.trail[i + 2], s.trail[i + 3]], `rgba(255,255,255,${i / s.trail.length})`, 3 + (i / s.trail.length) * 7);
    if (!s.flying) {
      const L = Math.hypot(s.vx, s.vy) || 1;
      this.line([s.post.x, s.post.y, s.x, s.y], '#7B4A2E', 5);
      c.setLineDash([10, 9]);
      this.line([s.x, s.y, s.x + (s.vx / L) * s.aimLen, s.y + (s.vy / L) * s.aimLen], tgt >= 0 ? '#1E8E5A' : 'rgba(255,255,255,.95)', 5);
      c.setLineDash([]);
    }
    this.hero();
    this.storm();
    c.restore();
    if (s.hops < 3 && s.phase === 'playing') this.text('Buông tay là bay thẳng theo vạch. Bấm khi vạch chĩa vào vòng kế', 480, 522, 21, '#fff', 'center', 800, INK);
    else if (s.hops < 7 && s.phase === 'playing') this.text('Nhìn cái bóng dưới đất: nó dao động điều hoà', 480, 522, 21, '#fff', 'center', 800, INK);
  }

  private post(p: Post, i: number, hot: boolean): void {
    const s = this.sim;
    const c = this.c;
    const mine = i === s.at && !s.flying;
    const col = p.kind === 'nho' ? '#E5484D' : p.kind === 'nut' ? '#9C7A5A' : p.kind === 'troi' ? '#2F9FA8' : '#7A56B8';
    if (hot) this.disc(p.x, p.y, p.r + 8, 'rgba(255,255,255,.4)');
    c.setLineDash(mine ? [] : [12, 9]);
    this.disc(p.x, p.y, p.r, 'rgba(255,255,255,.17)', hot ? '#1E8E5A' : col, mine ? 6 : 4.5);
    c.setLineDash([]);
    if (p.kind === 'troi') { this.line([p.x, p.y - 26, p.x, p.y - 42], col, 5); this.poly([p.x - 8, p.y - 38, p.x, p.y - 52, p.x + 8, p.y - 38], col); this.line([p.x, p.y + 26, p.x, p.y + 42], col, 5); this.poly([p.x - 8, p.y + 38, p.x, p.y + 52, p.x + 8, p.y + 38], col); }
    // Cọc gỗ có mặt thần
    this.box(p.x - 14, p.y - 20, 28, 40, 8, col, INK, 4);
    this.disc(p.x - 5, p.y - 6, 3.4, '#fff'); this.disc(p.x + 5, p.y - 6, 3.4, '#fff');
    this.box(p.x - 7, p.y + 4, 14, 6, 3, '#fff');
    if (p.kind === 'nut') {
      this.line([p.x - 10, p.y - 18, p.x - 2, p.y - 4, p.x - 9, p.y + 8, p.x + 4, p.y + 18], INK, 3);
      if (mine) { c.beginPath(); c.arc(p.x, p.y, p.r, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - p.crack)); c.strokeStyle = '#FFD25A'; c.lineWidth = 7; c.stroke(); }
    }
  }

  /** Bóng rọi thẳng xuống đất: hình chiếu của chuyển động tròn đều. */
  private shadow(): void {
    const s = this.sim;
    this.disc(s.x, 503, 11, 'rgba(46,31,27,.5)');
    if (s.flying || s.hops > 6) return;
    const p = s.post;
    this.line([p.x - p.r, 516, p.x + p.r, 516], INK, 3);
    this.line([p.x - p.r, 510, p.x - p.r, 522], INK, 3); this.line([p.x + p.r, 510, p.x + p.r, 522], INK, 3);
    this.c.setLineDash([3, 8]); this.line([s.x, s.y + 16, s.x, 498], 'rgba(46,31,27,.4)', 3); this.c.setLineDash([]);
  }

  private hero(): void {
    const s = this.sim;
    const c = this.c;
    c.save();
    c.translate(s.x, s.y);
    c.rotate(Math.atan2(s.vy, s.vx));
    // Khỉ con cưỡi gió
    this.line([-12, 4, -24, 10, -30, 2], '#7B4A2E', 6);
    this.disc(0, 0, 15, '#9C6238', INK, 4);
    this.disc(3, -13, 5, '#9C6238', INK, 3); this.disc(3, 13, 5, '#9C6238', INK, 3);
    this.disc(6, 0, 9, '#F3D2A6');
    this.disc(8, -4, 2.2, INK); this.disc(8, 4, 2.2, INK);
    c.restore();
  }

  private star(x: number, y: number): void {
    const p: number[] = [];
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2 + Math.sin(this.time * 3 + x) * 0.2; const r = i % 2 ? 7 : 15; p.push(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    this.poly(p, '#FFD93B'); this.line(p, INK, 3, true);
  }

  private storm(): void {
    const s = this.sim;
    const x = s.storm;
    if (x < this.camX - 120) { this.text('◀ bão', this.camX + 40, 270, 19, '#8A3F22', 'center', 800, '#fff'); return; }
    this.box(this.camX - 40, -20, Math.max(0, x - this.camX + 40), 600, 0, 'rgba(150,84,44,.88)');
    for (let i = 0; i < 9; i++) this.disc(x + Math.sin(this.time * 5 + i) * 12, i * 68 + ((this.time * 50) % 68) - 30, 40 + (i % 3) * 9, 'rgba(172,104,58,.85)');
  }
}
