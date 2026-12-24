import { TAU, View } from '../../shell/view';
import { BED, type Foe, type Loot, SALT, type TauNgamSim } from './sim';

const INK = '#0F2238';

export class TauNgamView extends View<TauNgamSim> {
  private look = -130;

  protected draw(c: CanvasRenderingContext2D, dt: number): void {
    const s = this.sim;
    const want = Math.max(-170, Math.min(BED - 480, s.y - 230));
    this.look += (want - this.look) * Math.min(1, dt * 5 + (Math.abs(want - this.look) > 700 ? 1 : 0));
    this.camY = this.look;
    const at = (y: number): string => { const k = Math.max(0, Math.min(1, y / BED)); return `rgb(${Math.round(46 - 36 * k)},${Math.round(150 - 122 * k)},${Math.round(196 - 128 * k)})`; };
    const g = c.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, at(this.camY)); g.addColorStop(1, at(this.camY + 540));
    c.fillStyle = g; c.fillRect(-20, -20, 1000, 600);
    c.save();
    c.translate(0, -this.camY);
    this.surface();
    if (SALT > this.camY - 40 && SALT < this.camY + 580) {
      this.box(-20, SALT, 1000, 700, 0, 'rgba(120,70,160,.16)');
      const p: number[] = []; for (let x = -20; x <= 980; x += 30) p.push(x, SALT + Math.sin(x * 0.02 + this.time) * 5);
      this.line(p, 'rgba(255,255,255,.35)', 3);
      this.text('nước mặn hơn, lực đẩy mạnh hơn', 480, SALT - 16, 18, 'rgba(255,255,255,.75)', 'center', 700);
    }
    for (let i = 0; i < 40; i++) { const y = (i * 211) % BED; if (y > this.camY - 20 && y < this.camY + 560 && y > 60) this.disc(((i * 137) % 960) + Math.sin(this.time + i) * 8, y - ((this.time * 14) % 60), 2 + (i % 3), 'rgba(255,255,255,.22)'); }
    this.bed();
    this.lampBeam();
    for (const q of s.loot) if (!q.got && Math.abs(q.y - this.camY - 270) < 330) this.loot(q);
    for (const f of s.foes) if (!f.dead && Math.abs(f.y - this.camY - 270) < 340) this.foe(f);
    this.sub();
    c.restore();
    this.dials();
  }

  private surface(): void {
    if (this.camY > 40) return;
    const c = this.c;
    c.fillStyle = '#BFE8F7'; c.fillRect(-20, -400, 1000, 400);
    this.disc(800, -90, 34, '#FFE07A');
    const p = [-20, 14]; for (let x = -20; x <= 980; x += 24) p.push(x, Math.sin(x * 0.03 + this.time * 2) * 5); p.push(980, 14);
    this.poly(p, '#2E96C4');
    // Tàu mẹ chờ mua đồ
    this.poly([120, -26, 300, -26, 276, 8, 144, 8], '#C8553D'); this.line([120, -26, 300, -26], INK, 5);
    this.box(170, -62, 74, 36, 6, '#FFF3DC', INK, 4); this.box(182, -52, 16, 14, 3, '#7AC7E3'); this.box(208, -52, 16, 14, 3, '#7AC7E3');
    this.line([258, -26, 258, -92], INK, 5); this.poly([258, -92, 296, -80, 258, -68], '#FFD25A');
  }

  private bed(): void {
    if (this.camY < BED - 620) return;
    const p = [-20, BED + 90]; for (let x = -20; x <= 980; x += 40) p.push(x, BED + Math.sin(x * 0.013) * 10); p.push(980, BED + 90);
    this.poly(p, '#C9A46A');
    for (let i = 0; i < 9; i++) { const x = 60 + i * 108; const w = Math.sin(this.time * 1.3 + i) * 9; this.line([x, BED, x + w * 0.4, BED - 26, x + w, BED - 54], i % 2 ? '#2F8F6B' : '#3FA97F', 7); }
  }

  private lampBeam(): void {
    const s = this.sim;
    if (s.y < 260) return;
    const c = this.c;
    const g = c.createRadialGradient(s.x, s.y, 20, s.x, s.y, 300);
    g.addColorStop(0, 'rgba(255,244,190,.3)'); g.addColorStop(1, 'rgba(255,244,190,0)');
    c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, 300, 0, TAU); c.fill();
  }

  private sub(): void {
    const s = this.sim;
    const c = this.c;
    const k = Math.sqrt(s.vol);
    if (!(s.safe > 0 && Math.floor(this.time * 12) % 2)) {
      c.save(); c.translate(s.x, s.y); c.rotate(Math.max(-0.3, Math.min(0.3, s.vx * 0.0009))); c.scale(k * (s.vx < -8 ? -1 : 1), k);
      this.box(-46, -9, 14, 18, 4, '#D98A2B', INK, 3); this.line([-46, -14 + Math.sin(this.time * 30) * 6, -46, 14 - Math.sin(this.time * 30) * 6], INK, 4);
      this.box(-10, -36, 22, 20, 5, '#F2B53C', INK, 4);
      c.beginPath(); c.ellipse(0, 0, 38, 23, 0, 0, TAU); c.fillStyle = '#F7C948'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      // Khoang dằn: mực nước lên xuống theo nút bấm
      c.save(); c.beginPath(); c.ellipse(0, 0, 34, 19, 0, 0, TAU); c.clip(); c.fillStyle = 'rgba(46,130,196,.75)'; c.fillRect(-40, 20 - 32 * s.tank, 80, 60); c.restore();
      this.disc(16, -2, 10, '#CFF2FF', INK, 3.5); this.disc(16, -1, 5, '#F3B98A'); this.disc(-9, -2, 6.5, '#CFF2FF', INK, 3);
      c.restore();
      if (s.blowing && s.tank > 0) for (let i = 0; i < 4; i++) this.disc(s.x + Math.sin(this.time * 20 + i * 2) * 26, s.y + 28 + ((this.time * 90 + i * 14) % 44), 4 + (i % 2) * 2, 'rgba(255,255,255,.7)');
    }
    // Mũi tên hai lực, dài đúng tỉ lệ
    const x = s.x + (s.x > 820 ? -78 : 62); const up = s.lift * 62; const dn = s.weight * 62;
    this.arrow(x, s.y, -up, '#8CF0C1'); this.arrow(x + 16, s.y, dn, '#FF9A8A');
    if (s.trip < 3) { this.text('Fᴀ', x - 4, s.y - up - 12, 16, '#8CF0C1', 'center', 800, INK); this.text('P', x + 20, s.y + dn + 12, 16, '#FF9A8A', 'center', 800, INK); }
  }

  private arrow(x: number, y: number, d: number, col: string): void {
    const k = Math.sign(d);
    this.line([x, y, x, y + d], INK, 8); this.line([x, y, x, y + d], col, 5);
    this.poly([x - 8, y + d - k * 6, x, y + d + k * 6, x + 8, y + d - k * 6], col);
  }

  private loot(q: Loot): void {
    const y = q.y + Math.sin(this.time * 2 + q.x) * 3; const x = q.x;
    if (q.kind === 'khi') { this.disc(x, y, 17, 'rgba(200,240,255,.35)', '#D8F6FF', 3); this.disc(x - 5, y - 6, 4, '#fff'); return; }
    if (q.kind === 'so') { this.poly([x, y + 9, x - 14, y - 2, x - 9, y - 11, x, y - 13, x + 9, y - 11, x + 14, y - 2], '#F4A6B7'); this.line([x, y + 7, x, y - 10], '#C96D83', 2.5); this.line([x - 1, y + 7, x - 8, y - 7], '#C96D83', 2.5); this.line([x + 1, y + 7, x + 8, y - 7], '#C96D83', 2.5); return; }
    if (q.kind === 'ngoc') { this.disc(x, y, 9, '#FBF6FF', INK, 3); this.disc(x - 3, y - 3, 2.5, '#fff'); this.c.globalAlpha = 0.4; this.disc(x, y, 16, 'rgba(255,255,255,.4)'); this.c.globalAlpha = 1; return; }
    if (q.kind === 'binh') { this.poly([x - 6, y - 16, x + 6, y - 16, x + 13, y, x + 6, y + 15, x - 6, y + 15, x - 13, y], '#C46A3C'); this.line([x - 6, y - 16, x + 6, y - 16, x + 13, y, x + 6, y + 15, x - 6, y + 15, x - 13, y], INK, 3, true); this.line([x - 11, y, x + 11, y], '#F3D9A8', 3); return; }
    if (q.kind === 'vang') { this.poly([x - 18, y + 9, x - 12, y - 9, x + 12, y - 9, x + 18, y + 9], '#FFCF3A'); this.line([x - 18, y + 9, x - 12, y - 9, x + 12, y - 9, x + 18, y + 9], INK, 3, true); this.line([x - 8, y - 3, x + 4, y - 3], '#fff', 3); return; }
    this.box(x - 22, y - 14, 44, 30, 6, '#8B5A33', INK, 4); this.box(x - 22, y - 14, 44, 11, 5, '#A96F41', INK, 3); this.box(x - 5, y - 7, 10, 11, 2, '#FFD25A', INK, 2.5);
  }

  private foe(f: Foe): void {
    const { x, y } = f;
    if (f.kind === 'sua') {
      this.c.globalAlpha = 0.9;
      for (let i = -2; i <= 2; i++) this.line([x + i * 7, y, x + i * 7 + Math.sin(this.time * 4 + i) * 5, y + 16, x + i * 7, y + 30], '#F7A8E0', 3);
      this.c.beginPath(); this.c.arc(x, y, 20, Math.PI, 0); this.c.closePath(); this.c.fillStyle = '#F07BCB'; this.c.fill(); this.c.strokeStyle = INK; this.c.lineWidth = 3; this.c.stroke();
      this.disc(x - 6, y - 7, 2.5, INK); this.disc(x + 6, y - 7, 2.5, INK); this.c.globalAlpha = 1; return;
    }
    if (f.kind === 'min') {
      this.line([x, y + 16, x, Math.min(BED, y + 300)], 'rgba(15,34,56,.6)', 3);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; this.line([x + Math.cos(a) * 14, y + Math.sin(a) * 14, x + Math.cos(a) * 23, y + Math.sin(a) * 23], INK, 6); }
      this.disc(x, y, 17, '#3B4657', INK, 4); this.disc(x, y, 5, Math.floor(this.time * 3) % 2 ? '#FF5B52' : '#7E2A28'); return;
    }
    const c = this.c; const k = f.vx < 0 ? -1 : 1;
    c.save(); c.translate(x, y); c.scale(k, 1);
    this.poly([-30, 0, -50, -16, -44, 0, -50, 16], '#6E8296'); this.poly([-6, -12, 2, -32, 12, -12], '#6E8296');
    c.beginPath(); c.ellipse(0, 0, 36, 15, 0, 0, TAU); c.fillStyle = '#7F95AB'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    this.poly([-24, 5, 28, 5, 14, 13, -12, 13], '#E3EDF5'); this.disc(20, -4, 3, INK); this.line([16, 7, 20, 10, 24, 6, 28, 9], INK, 2.5);
    c.restore();
  }

  private dials(): void {
    const s = this.sim;
    const c = this.c;
    c.save(); c.globalAlpha = 0.94;
    this.box(14, 66, 20, 330, 10, 'rgba(8,20,36,.55)');
    const yOf = (d: number): number => 74 + (d / BED) * 314;
    this.box(14, yOf(SALT), 20, 396 - yOf(SALT), 8, 'rgba(160,110,210,.55)');
    this.disc(24, yOf(Math.max(0, s.y)), 8, '#F7C948', INK, 3);
    this.text(`${Math.max(0, Math.round(s.y / 10))} m`, 42, yOf(Math.max(0, s.y)), 17, '#fff', 'left', 800, INK);
    c.restore();
    const low = s.air < 10;
    this.bar(330, 512, 300, 16, s.air / s.airMax, low ? '#FF6B5E' : '#8CE3FF', 'rgba(8,20,36,.6)');
    this.text('dưỡng khí', 322, 520, 16, '#fff', 'right', 800, INK);
    if (s.phase === 'playing' && s.trip === 1) this.text(s.air < 14 ? 'Sắp hết khí: giữ chuột để nổi lên bán đồ' : s.y < 200 ? 'Thả tay là tàu lấy nước vào và chìm. Giữ là xả nước, tàu nổi' : 'Đồ nặng nằm sâu. Chở quá sức nổi thì không lên được', 480, 488, 19, '#fff', 'center', 800, INK);
  }
}
