import { TAU, View } from '../../shell/view';
import { BOX, type Foe, type SungGiatSim } from './sim';

const INK = '#0C1026';

export class SungGiatView extends View<SungGiatSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const bg = c.createRadialGradient(480, 270, 60, 480, 270, 620); bg.addColorStop(0, '#2B2F6B'); bg.addColorStop(1, '#12132F');
    c.fillStyle = bg; c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 90; i++) this.disc((i * 173) % 960, (i * 97) % 540, 1 + (i % 3) * 0.6, `rgba(255,255,255,${0.35 + 0.35 * Math.sin(this.time * 2 + i)})`);
    this.disc(800, 420, 120, '#2F6FB5'); this.disc(770, 390, 46, '#4FA36E'); this.disc(850, 450, 30, '#4FA36E'); this.disc(832, 398, 118, 'rgba(18,19,47,.35)');
    // Vách trạm
    c.beginPath(); c.roundRect(BOX.l, BOX.t, BOX.r - BOX.l, BOX.b - BOX.t, 22); c.strokeStyle = INK; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#7C86C9'; c.lineWidth = 8; c.stroke();
    for (let i = 0; i < 12; i++) { const x = BOX.l + 40 + i * 76; this.box(x, BOX.t - 3, 22, 6, 2, i % 2 ? '#FFD25A' : '#4A5299'); this.box(x, BOX.b - 3, 22, 6, 2, i % 2 ? '#4A5299' : '#FFD25A'); }
    for (const q of s.cells) if (q.left > 2 || Math.floor(this.time * 9) % 2) this.battery(q.x, q.y + Math.sin(this.time * 4 + q.x) * 3);
    for (const f of s.foes) this.foe(f);
    for (const o of s.orbs) { this.disc(o.x, o.y, 11, 'rgba(255,110,90,.35)'); this.disc(o.x, o.y, 7, '#FF7A5A', '#fff', 2.5); }
    for (const q of s.shots) { const v = Math.hypot(q.vx, q.vy); this.line([q.x - (q.vx / v) * 22, q.y - (q.vy / v) * 22, q.x, q.y], 'rgba(255,215,110,.6)', q.r * 1.3); this.disc(q.x, q.y, q.r, '#FFE08A', INK, 2.5); }
    this.astronaut();
    if (s.phase === 'playing' && s.level === 1) this.text(s.got < 2 ? 'Bấm là bắn về phía chuột, và bạn bị giật lùi về phía ngược lại' : 'Giữ rồi thả để bắn phát nặng, giật mạnh gấp ba', 480, 494, 20, '#fff', 'center', 800, INK);
  }

  private battery(x: number, y: number): void { this.disc(x, y, 22, 'rgba(94,227,161,.22)'); this.box(x - 9, y - 13, 18, 26, 4, '#5EE3A1', INK, 3); this.box(x - 4, y - 17, 8, 5, 1.5, '#E8F0FF', INK, 2.5); this.poly([x + 1, y - 8, x - 5, y + 2, x, y + 2, x - 1, y + 9, x + 5, y - 1, x, y - 1], INK); }

  private foe(f: Foe): void {
    const c = this.c; const { x, y, r } = f;
    if (f.kind === 'da') {
      const p: number[] = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + f.ph * 0.5; const q = r * (0.86 + 0.18 * Math.sin(i * 2.7 + f.max)); p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      this.poly(p, '#8D8496'); this.line(p, INK, 4, true); this.disc(x - r * 0.25, y - r * 0.2, r * 0.2, '#6F6779'); this.disc(x + r * 0.3, y + r * 0.25, r * 0.14, '#6F6779'); return;
    }
    const k = Math.sin(f.ph * 6) * 2; const col = f.kind === 'nhay' ? '#B45CE0' : '#F2784B';
    for (let i = -2; i <= 2; i++) this.line([x + i * 6, y + r * 0.5, x + i * 8 + k, y + r + 10 - Math.abs(i) * 2], INK, 7); for (let i = -2; i <= 2; i++) this.line([x + i * 6, y + r * 0.5, x + i * 8 + k, y + r + 10 - Math.abs(i) * 2], col, 3.5);
    c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.quadraticCurveTo(x + r, y + r * 0.9, x, y + r * 0.7); c.quadraticCurveTo(x - r, y + r * 0.9, x - r, y); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    const s = this.sim; const a = Math.atan2(s.y - y, s.x - x); const ex = Math.cos(a) * 3; const ey = Math.sin(a) * 3;
    if (f.kind === 'nhay') { this.disc(x, y - 2, 8, '#fff', INK, 2.5); this.disc(x + ex, y - 2 + ey, 4, INK); } else { for (const d of [-6, 6]) { this.disc(x + d, y - 3, 5, '#fff', INK, 2); this.disc(x + d + ex * 0.6, y - 3 + ey * 0.6, 2.4, INK); } this.disc(x + Math.cos(a) * r, y + Math.sin(a) * r, 6, f.wait < 0.5 ? '#FF4B3E' : INK); }
    if (f.max > 1) for (let i = 0; i < f.hp; i++) this.disc(x - 5 + i * 10, y - r - 9, 3.5, '#FF7A70', INK, 2);
  }

  private astronaut(): void {
    const s = this.sim; const c = this.c; const v = Math.hypot(s.vx, s.vy);
    // Vạch dự báo: không có lực thì cứ trôi thẳng đều
    for (let i = 1; i <= 7; i++) this.disc(s.x + s.vx * i * 0.16, s.y + s.vy * i * 0.16, 3.4 - i * 0.3, 'rgba(255,255,255,.55)');
    if (s.level < 3 && v > 25) { const ux = s.vx / v; const uy = s.vy / v; const l = 24 + v * 0.22; const x = s.x + ux * l; const y = s.y + uy * l; this.line([s.x + ux * 20, s.y + uy * 20, x, y], '#5EE3A1', 5); this.poly([x + ux * 13, y + uy * 13, x - uy * 8, y + ux * 8, x + uy * 8, y - ux * 8], '#5EE3A1'); }
    // Tâm ngắm
    const ax = Math.cos(s.aim); const ay = Math.sin(s.aim);
    for (let i = 3; i < 9; i++) this.disc(s.x + ax * i * 20, s.y + ay * i * 20, 2.2, 'rgba(255,215,110,.55)');
    if (s.safe > 0 && Math.floor(this.time * 12) % 2) return;
    c.save(); c.translate(s.x, s.y);
    const lag = -Math.max(-1, Math.min(1, s.vx / 200)) * 6; const lagY = -Math.max(-1, Math.min(1, s.vy / 200)) * 5;
    this.box(-19 + lag * 0.3, -11, 38, 26, 7, '#8E9BD0', INK, 3.5);
    for (const k of [-7, 7]) { this.line([k, 12, k + lag, 27 + lagY], INK, 12); this.line([k, 12, k + lag, 27 + lagY], '#E8EDFB', 7); }
    this.box(-13, -6, 26, 24, 9, '#E8EDFB', INK, 3.5); this.box(-6, 3, 12, 7, 2, '#F26B4E');
    this.disc(0, -14, 15, '#E8EDFB', INK, 3.5); this.disc(ax * 3, -14 + ay * 2, 10, '#35406F', INK, 2.5); this.disc(ax * 3 - 3, -17 + ay * 2, 3, 'rgba(255,255,255,.8)');
    c.rotate(s.aim); const b = -s.kick * 55; const h = s.charge > 0.12 ? s.charge : 0;
    this.box(4 + b, -6, 28, 12, 4, '#59649E', INK, 3.5); this.box(26 + b, -8, 9, 16, 3, h > 0.45 ? '#FF7A5A' : '#FFD25A', INK, 3);
    if (s.kick > 0.08) this.poly([36, -10, 60, 0, 36, 10], '#FFE08A');
    if (h) this.disc(44, 0, 4 + h * 11, `rgba(255,${200 - h * 90},90,.75)`, '#fff', 2);
    c.restore();
    // Băng đạn quanh người
    for (let i = 0; i < s.max; i++) { const a = -Math.PI / 2 + (i - (s.max - 1) / 2) * 0.27; this.disc(s.x + Math.cos(a) * 45, s.y + Math.sin(a) * 45, 3.6, i < s.ammo ? '#FFD25A' : 'rgba(255,255,255,.2)', INK, 1.5); }
  }
}
