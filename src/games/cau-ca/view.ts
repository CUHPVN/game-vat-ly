import { vn } from '../../core/types';
import { View } from '../../shell/view';
import { type CauCaSim, type Fish, KINDS, TIP } from './sim';

const INK = '#1F2C44';

export class CauCaView extends View<CauCaSim> {
  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const want = Math.max(-250, s.y - (s.phase2 === 'keo' ? 300 : 230));
    this.camY += (want - this.camY) * (dt ? Math.min(1, dt * 5) : 1);
    this.camX = 0;
    c.fillStyle = '#FFD9A0';
    c.fillRect(-20, -20, 1000, 580);
    c.save();
    c.translate(0, -this.camY);
    this.disc(180, -150, 46, '#FFF3D0');
    for (let i = 0; i < 5; i++) this.poly([i * 230 - 120, 4, i * 230 + 20, -70 - (i % 2) * 34, i * 230 + 170, 4], i % 2 ? '#E9A66F' : '#DD9562');
    // Nước đậm dần theo độ sâu
    const g = c.createLinearGradient(0, 0, 0, 1800);
    g.addColorStop(0, '#4DB6C6');
    g.addColorStop(0.35, '#22779F');
    g.addColorStop(1, '#152A5A');
    c.fillStyle = g;
    c.fillRect(-20, 0, 1000, 2600);
    const p: number[] = [];
    for (let x = -20; x <= 980; x += 28) p.push(x, Math.sin(x * 0.03 + this.time * 2) * 4);
    this.line(p, '#D8F6F4', 5);
    for (let d = 100; d <= 1800; d += 100) if (d > this.camY - 20 && d < this.camY + 560) { this.line([0, d, 16, d], 'rgba(255,255,255,.5)', 3); this.text(`${d / 10} m`, 22, d, 14, 'rgba(255,255,255,.75)', 'left', 700); }
    const y1 = s.depth;
    c.setLineDash([16, 12]);
    this.line([0, y1 + 24, 960, y1 + 24], 'rgba(255,255,255,.35)', 3);
    c.setLineDash([]);
    for (let i = 0; i < 26; i++) { const x = (i * 137) % 960; const y = (((i * 211 - this.time * 26) % 1900) + 1900) % 1900; this.disc(x, y, 3 + (i % 3), 'rgba(255,255,255,.22)'); }
    this.boat();
    for (const f of s.fish) if (f !== s.hooked) this.fish(f);
    this.rod();
    if (s.hooked) this.fish(s.hooked);
    c.restore();
    this.gauge();
    if (s.caught < 2) this.text(s.phase2 === 'keo' ? (s.rage ? 'Cá đang vùng: NHẢ tay ra!' : 'Cá mệt rồi: GIỮ để cuộn dây') : 'Rê ngang để lái lưỡi câu, giữ để kéo nó lên một chút', 480, 518, 23, '#fff', 'center', 800, INK);
  }

  private boat(): void {
    const y = Math.sin(this.time * 2) * 3;
    this.poly([250, y - 26, 452, y - 26, 420, y + 18, 284, y + 18], '#C4553B');
    this.line([250, y - 26, 452, y - 26, 420, y + 18, 284, y + 18], INK, 5, true);
    this.line([262, y - 8, 442, y - 8], '#F2D3A0', 5);
    // Mèo đội nón lá
    this.box(330, y - 72, 44, 48, 16, '#F6C16B', INK, 4);
    this.disc(352, y - 88, 23, '#F6C16B', INK, 4);
    this.poly([318, y - 98, 352, y - 126, 386, y - 98], '#F5E3B0');
    this.line([318, y - 98, 352, y - 126, 386, y - 98], INK, 4, true);
    this.disc(346, y - 88, 3, INK);
    this.disc(362, y - 88, 3, INK);
    this.line([350, y - 79, 356, y - 76, 362, y - 79], INK, 2.5);
  }

  /** Cần cong xuống theo độ giãn, đúng bằng F/K. */
  private rod(): void {
    const s = this.sim;
    const c = this.c;
    const bend = Math.min(70, s.F / 0.5 * 0.7);
    const tx = TIP.x - bend * 0.12;
    const ty = TIP.y + bend;
    c.beginPath(); c.moveTo(368, -56); c.quadraticCurveTo(430, -128, tx, ty);
    c.strokeStyle = INK; c.lineWidth = 10; c.stroke();
    c.strokeStyle = '#8A5A34'; c.lineWidth = 5; c.stroke();
    const hot = s.F / s.limit;
    const jig = hot > 0.9 ? Math.sin(this.time * 90) * 2 : 0;
    this.line([tx, ty, (tx + s.x) / 2 + jig, (ty + s.y) / 2, s.x, s.y], hot > 1 ? '#FF5A3C' : hot > 0.75 ? '#FFD25A' : '#fff', 2.5);
    if (s.phase2 !== 'keo') { this.line([s.x, s.y, s.x, s.y + 13, s.x + 7, s.y + 18, s.x + 12, s.y + 10], INK, 6); this.line([s.x, s.y, s.x, s.y + 13, s.x + 7, s.y + 18, s.x + 12, s.y + 10], '#E9EEF2', 3); this.disc(s.x, s.y - 4, 6, '#E8604C', INK, 3); }
  }

  private fish(f: Fish): void {
    const q = KINDS[f.k];
    if (f.y < this.camY - 60 || f.y > this.camY + 600) return;
    const s = this.sim;
    const c = this.c;
    const w = q.w;
    const mine = f === s.hooked;
    c.save();
    c.translate(f.x, f.y);
    if (mine) c.rotate(-Math.PI / 2 + Math.sin(this.time * (s.rage ? 26 : 7)) * (s.rage ? 0.3 : 0.1));
    else c.scale(f.dir, 1);
    const tail = Math.sin(f.ph * 7) * w * 0.12;
    this.poly([-w * 0.42, 0, -w * 0.78, -w * 0.26 + tail, -w * 0.78, w * 0.26 + tail], q.col);
    this.line([-w * 0.42, 0, -w * 0.78, -w * 0.26 + tail, -w * 0.78, w * 0.26 + tail], INK, 4, true);
    if (f.k === 4) { this.line([w * 0.4, 0, w * 0.95, 0], INK, 8); this.line([w * 0.4, 0, w * 0.95, 0], '#C9D6E8', 4); }
    c.beginPath(); c.ellipse(0, 0, w * 0.5, w * 0.29, 0, 0, Math.PI * 2); c.fillStyle = q.col; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.ellipse(0, w * 0.1, w * 0.34, w * 0.13, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
    this.poly([-w * 0.12, -w * 0.26, w * 0.02, -w * 0.45, w * 0.14, -w * 0.26], q.col);
    this.line([-w * 0.12, -w * 0.26, w * 0.02, -w * 0.45, w * 0.14, -w * 0.26], INK, 4);
    if (f.k === 2) for (const d of [-1, 1]) this.line([w * 0.44, d * 4, w * 0.66, d * 11], INK, 3);
    this.disc(w * 0.27, -w * 0.06, Math.max(4, w * 0.09), '#fff', INK, 3);
    this.disc(w * 0.29, -w * 0.06, Math.max(2, w * 0.045), INK);
    c.restore();
    if (mine && s.rage) for (let i = 0; i < 3; i++) this.text('!', f.x + 44 + i * 10, f.y - 30 + Math.sin(this.time * 20 + i) * 4, 26, '#FFD25A', 'center', 800, INK);
  }

  /** Lực kế lò xo: độ giãn và số niutơn chạy song song nhau. */
  private gauge(): void {
    const s = this.sim;
    const c = this.c;
    if (s.phase2 !== 'keo') return;
    const x = 842;
    this.box(x - 44, 66, 146, 366, 14, '#FFF9EC', INK, 4);
    const y0 = 104;
    const top = Math.max(s.limit * 1.25, 40);
    const Y = (F: number): number => y0 + 34 + (F / top) * 262;
    this.box(x + 26, Y(3), 14, Y(s.limit * 0.35) - Y(3), 3, '#CFE8F4');
    this.box(x + 26, Y(s.limit * 0.35), 14, Y(s.limit * 0.85) - Y(s.limit * 0.35), 3, '#63C27A');
    this.box(x + 26, Y(s.limit * 0.85), 14, Y(top) - Y(s.limit * 0.85), 3, '#E8604C');
    for (let F = 0; F <= top; F += 10) { this.line([x + 40, Y(F), x + 52, Y(F)], INK, 3); this.text(String(F), x + 58, Y(F), 15, INK, 'left', 700); }
    this.box(x - 26, y0 - 14, 48, 12, 4, '#8C97A6', INK, 3);
    const y = Y(s.F);
    const p: number[] = [x - 2, y0 - 2];
    for (let i = 0; i <= 14; i++) p.push(x - 2 + (i % 2 ? 15 : -15), y0 + 4 + ((y - y0 - 10) * i) / 14);
    p.push(x - 2, y);
    this.line(p, INK, 6);
    this.line(p, s.F > s.limit ? '#E8604C' : '#9FB2C8', 3);
    this.poly([x + 24, y, x + 6, y - 10, x + 6, y + 10], '#1F2C44');
    c.globalAlpha = 1;
    this.text(`${vn(s.F, 0)} N`, x + 28, 412, 23, s.F > s.limit * 0.85 ? '#C8321F' : INK, 'center', 800);
    this.text(`giãn ${vn(s.stretch, 0)} cm`, x + 28, 82, 16, INK, 'center', 700);
    if (s.strain > 0) this.bar(x - 30, 440, 118, 11, s.strain, '#E8604C', INK);
  }
}
