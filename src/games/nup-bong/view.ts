import { TAU, View } from '../../shell/view';
import { DOOR, type Lamp, type NupBongSim, ROOM } from './sim';

const INK = '#141022';

export class NupBongView extends View<NupBongSim> {
  private face = 0;

  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#17122A'; c.fillRect(-20, -20, 1000, 600);
    this.box(ROOM.x0 - 10, ROOM.y0 - 10, ROOM.x1 - ROOM.x0 + 20, ROOM.y1 - ROOM.y0 + 20, 14, '#2C2550', '#57498C', 6);
    c.save();
    c.beginPath(); c.rect(ROOM.x0 - 6, ROOM.y0 - 6, ROOM.x1 - ROOM.x0 + 12, ROOM.y1 - ROOM.y0 + 12); c.clip();
    for (let i = 0; i < 15; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) this.box(ROOM.x0 + i * 60, ROOM.y0 + j * 60, 60, 60, 0, 'rgba(255,255,255,.028)');
    for (const l of s.lamps) this.glow(l);
    c.restore();
    this.door();
    for (const f of s.fish) if (!f.got) this.fish(f.x, f.y + Math.sin(this.time * 3 + f.x) * 3);
    for (const q of s.crates) {
      const x = q.x - q.w / 2; const y = q.y - q.h / 2;
      this.box(x, y, q.w, q.h, 7, '#8A5A3B', INK, 4);
      this.box(x + 7, y + 7, q.w - 14, q.h - 14, 4, '#A97048');
      this.line([x + 10, y + 10, x + q.w - 10, y + q.h - 10], '#8A5A3B', 5);
    }
    for (const l of s.lamps) this.lamp(l);
    this.cat();
    if (s.phase === 'playing' && s.room === 1) this.text(s.lit > 0.05 ? 'Đang bị soi! Nấp ra sau thùng' : s.open ? 'Đủ cá rồi, chạy ra cửa bên phải' : 'Đi trong vùng tối. Bí quá thì giữ chuột để chui vào hộp', 480, 524, 19, '#fff', 'center', 800, INK);
  }

  /** Vùng nhìn thấy đèn: quét tia tới từng góc thùng. */
  private glow(l: Lamp): void {
    const c = this.c;
    const pts = this.sim.points(l);
    c.globalCompositeOperation = 'lighter';
    for (const [px, py] of pts) {
      const poly = this.sweep(px, py, l.r);
      const g = c.createRadialGradient(l.x, l.y, 8, l.x, l.y, l.r);
      const a = 0.5 / pts.length;
      g.addColorStop(0, `rgba(255,222,130,${a})`); g.addColorStop(0.75, `rgba(255,190,90,${a * 0.5})`); g.addColorStop(1, `rgba(255,180,80,${a * 0.26})`);
      c.beginPath();
      for (let i = 0; i < poly.length; i += 2) if (i) c.lineTo(poly[i], poly[i + 1]); else c.moveTo(poly[0], poly[1]);
      c.closePath(); c.fillStyle = g; c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  }

  private sweep(px: number, py: number, r: number): number[] {
    const as: number[] = [];
    for (let i = 0; i < 44; i++) as.push((i / 44) * TAU - Math.PI);
    for (const q of this.sim.crates) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = Math.atan2(q.y + (sy * q.h) / 2 - py, q.x + (sx * q.w) / 2 - px);
      as.push(a - 0.0006, a, a + 0.0006);
    }
    as.sort((p, q) => p - q);
    const out: number[] = [];
    for (const a of as) {
      const ux = Math.cos(a); const uy = Math.sin(a);
      let k = r;
      for (const q of this.sim.crates) {
        const tx1 = (q.x - q.w / 2 - px) / ux; const tx2 = (q.x + q.w / 2 - px) / ux;
        const ty1 = (q.y - q.h / 2 - py) / uy; const ty2 = (q.y + q.h / 2 - py) / uy;
        const lo = Math.max(Math.min(tx1, tx2), Math.min(ty1, ty2)); const hi = Math.min(Math.max(tx1, tx2), Math.max(ty1, ty2));
        if (hi >= lo && lo > 0) k = Math.min(k, lo);
      }
      out.push(px + ux * k, py + uy * k);
    }
    return out;
  }

  private lamp(l: Lamp): void {
    const c = this.c;
    if (l.wide) {
      const flat = l.ay === l.by;
      const w = flat ? l.wide * 2 + 14 : 16; const h = flat ? 16 : l.wide * 2 + 14;
      this.box(l.x - w / 2, l.y - h / 2, w, h, 8, '#FFF6D0', INK, 4);
      return;
    }
    // Chú chó gác đội đèn pin
    const a = l.ay === l.by ? (l.way > 0 ? 0 : Math.PI) : l.way * (Math.PI / 2);
    c.save(); c.translate(l.x, l.y); c.rotate(a);
    this.disc(-6, -13, 6, '#6D4A33', INK, 3); this.disc(-6, 13, 6, '#6D4A33', INK, 3);
    this.disc(0, 0, 15, '#B98254', INK, 4);
    this.disc(13, 0, 6, '#F1D7B5', INK, 3);
    this.disc(0, 0, 8, '#FFF2B0', INK, 3);
    c.restore();
  }

  private door(): void {
    const on = this.sim.open;
    this.box(DOOR.x + 6, DOOR.y - 42, 20, 84, 6, on ? '#5EE3A1' : '#6B4B3A', INK, 4);
    if (on) { const k = Math.sin(this.time * 6) * 5; this.poly([DOOR.x - 40 + k, DOOR.y - 12, DOOR.x - 14 + k, DOOR.y, DOOR.x - 40 + k, DOOR.y + 12], '#5EE3A1'); } else this.disc(DOOR.x + 11, DOOR.y, 4, '#FFD25A');
    this.box(ROOM.x0 - 8, 245, 14, 80, 5, '#6B4B3A', INK, 3);
  }

  private fish(x: number, y: number): void {
    const c = this.c;
    c.save(); c.translate(x, y); c.rotate(-0.35);
    this.poly([10, 0, 24, -10, 24, 10], '#4FB6D8');
    c.beginPath(); c.ellipse(0, 0, 16, 9, 0, 0, TAU); c.fillStyle = '#7AD3EE'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    this.disc(-8, -2, 2.4, INK);
    c.restore();
    this.c.globalAlpha = 0.35 + Math.sin(this.time * 4) * 0.15; this.disc(x, y, 25, 'rgba(0,0,0,0)', '#FFD25A', 3); this.c.globalAlpha = 1;
  }

  private cat(): void {
    const s = this.sim;
    const c = this.c;
    if (Math.hypot(s.vx, s.vy) > 20) this.face = Math.atan2(s.vy, s.vx);
    if (s.hidden) {
      this.box(s.x - 20, s.y - 18, 40, 36, 5, '#C99B66', INK, 4);
      this.line([s.x - 20, s.y - 4, s.x + 20, s.y - 4], '#A77C4B', 4);
      this.disc(s.x - 7, s.y + 5, 3, '#C8F26A'); this.disc(s.x + 7, s.y + 5, 3, '#C8F26A');
    } else {
      const wag = Math.sin(this.time * 9) * (Math.hypot(s.vx, s.vy) > 20 ? 6 : 2);
      c.save(); c.translate(s.x, s.y); c.rotate(this.face);
      this.line([-14, 0, -24, wag, -32, wag * 1.6], '#2B2440', 7); this.line([-14, 0, -24, wag, -32, wag * 1.6], '#5B4F86', 4);
      c.beginPath(); c.ellipse(-3, 0, 15, 10, 0, 0, TAU); c.fillStyle = '#5B4F86'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      this.poly([6, -11, 14, -18, 17, -7], '#5B4F86'); this.poly([6, 11, 14, 18, 17, 7], '#5B4F86');
      this.disc(12, 0, 10, '#5B4F86', INK, 3);
      this.disc(16, -4, 2.8, '#C8F26A'); this.disc(16, 4, 2.8, '#C8F26A');
      c.restore();
    }
    // Con mắt báo động
    if (s.alarm > 0.02) {
      const x = s.x; const y = s.y - 36;
      this.bar(x - 26, y - 5, 52, 10, s.alarm, s.alarm > 0.6 ? '#FF5B52' : '#FFC24A', 'rgba(20,16,34,.8)');
    }
    this.bar(66, 516, 120, 12, s.cover, '#C99B66', 'rgba(255,255,255,.16)');
    this.text('hộp giấy', 194, 522, 15, '#E9DFFF', 'left', 700);
  }
}
