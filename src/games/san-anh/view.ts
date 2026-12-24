import { TAU, View } from '../../shell/view';
import { type Animal, FILM_MAX, FILM_MIN, FILM_Y0, FILM_Y1, imageDist, type SanAnhSim, type Subject, yOfFilm } from './sim';

const INK = '#2A2118';

export class SanAnhView extends View<SanAnhSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const sky = c.createLinearGradient(0, 0, 0, 230);
    sky.addColorStop(0, '#F6B65C'); sky.addColorStop(1, '#FBE6B4');
    c.fillStyle = sky; c.fillRect(-20, -20, 1000, 260);
    this.disc(690, 150, 40, '#FFF3C9');
    this.poly([-20, 212, 120, 172, 300, 206, 470, 168, 640, 208, 830, 176, 980, 210, 980, 240, -20, 240], '#D99B57');
    const land = c.createLinearGradient(0, 210, 0, 540); land.addColorStop(0, '#E3BE6A'); land.addColorStop(1, '#B98A3E');
    c.fillStyle = land; c.fillRect(-20, 212, 1000, 340);
    for (const [x, z] of [[96, 1], [866, 0.8], [560, 0.55]]) this.tree(x, 212, z);
    for (let i = 0; i < 46; i++) { const y = 226 + ((i * 47) % 300); const k = (y - 200) / 260; const x = (i * 211) % 970; this.line([x, y, x - 4 * k, y - 15 * k], '#A9803A', 3 * k + 1); this.line([x, y, x + 5 * k, y - 13 * k], '#A9803A', 3 * k + 1); }
    for (const q of [...s.subjects].sort((a, b) => b.d - a.d)) this.subject(q);
    this.finder();
    this.lens();
    this.strip();
    if (s.snap > 0) { c.globalAlpha = s.snap * 4; c.fillStyle = '#fff'; c.fillRect(-20, -20, 1000, 600); c.globalAlpha = 1; }
    if (s.phase === 'playing' && s.photos < 3) this.text('Rê ngang để ngắm, rê lên xuống để lấy nét. Hết nhoè thì bấm', 520, 520, 20, '#fff', 'center', 800, INK);
  }

  private tree(x: number, y: number, z: number): void {
    this.line([x, y, x, y - 52 * z], '#6B4A2B', 9 * z);
    this.c.beginPath(); this.c.ellipse(x, y - 60 * z, 58 * z, 18 * z, 0, 0, TAU); this.c.fillStyle = '#8A9A3F'; this.c.fill();
  }

  /** Mặt đất phối cảnh: càng gần càng thấp và càng to. */
  private place(q: Subject): { y: number; z: number } { return { y: 214 + 268 / (q.d + 0.1), z: 1.32 / q.d ** 0.8 }; }

  private subject(q: Subject): void {
    const c = this.c;
    const { y, z } = this.place(q);
    const near = Math.abs(q.x - this.sim.x) < 200;
    // Độ nhoè thật: tỉ lệ với độ lệch giữa phim và chỗ ảnh rõ nét
    const off = Math.abs(imageDist(q.d) - this.sim.film) / this.sim.depth;
    const r = Math.min(26, Math.max(0, off - 0.35) * 7) * Math.min(1.3, z + 0.35);
    const hop = q.kind === 'tho' ? Math.abs(Math.sin(q.ph * 6)) * 20 * z : q.kind === 'chim' ? Math.sin(q.ph * 3) * 5 * z : Math.abs(Math.sin(q.ph * 7)) * 5 * z;
    const a = q.gone ? Math.max(0, 1 - q.gone) : 1;
    c.globalAlpha = 0.22 * a; c.beginPath(); c.ellipse(q.x, y, 44 * z, 10 * z, 0, 0, TAU); c.fillStyle = INK; c.fill();
    const n = r < 1 ? 1 : near ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU; const m = i % 2 ? r : r * 0.55;
      c.globalAlpha = a * (n === 1 ? 1 : 0.26);
      this.animal(q.kind, q.x + (n > 1 ? Math.cos(t) * m : 0), y - hop + (n > 1 ? Math.sin(t) * m : 0), z, q);
    }
    c.globalAlpha = 1;
  }

  private animal(k: Animal, x: number, y: number, z: number, q: Subject): void {
    const c = this.c;
    c.save(); c.translate(x, y); c.scale(z, z);
    if (k === 'te') {
      this.box(-30, -30, 14, 30, 5, '#7B8292', INK, 4); this.box(16, -30, 14, 30, 5, '#7B8292', INK, 4);
      this.disc(0, -52, 38, '#8D95A6', INK, 5);
      this.poly([-30, -80, -34, -100, -18, -86], '#8D95A6'); this.poly([30, -80, 34, -100, 18, -86], '#8D95A6');
      this.box(-22, -60, 44, 40, 16, '#A3ABBB', INK, 4);
      this.poly([-8, -52, 0, -92, 8, -52], '#F4EBD6'); this.line([-8, -52, 0, -92, 8, -52], INK, 4);
      this.disc(-19, -66, 4.5, INK); this.disc(19, -66, 4.5, INK); this.disc(-8, -30, 3, INK); this.disc(8, -30, 3, INK);
    } else if (k === 'ho') {
      this.box(-27, -26, 13, 26, 5, '#E8892E', INK, 4); this.box(14, -26, 13, 26, 5, '#E8892E', INK, 4);
      this.disc(-25, -80, 11, '#E8892E', INK, 4); this.disc(25, -80, 11, '#E8892E', INK, 4);
      this.disc(0, -52, 36, '#F39A3A', INK, 5); this.disc(0, -40, 19, '#FFF1DA');
      for (const m of [-1, 1]) { this.line([m * 34, -58, m * 20, -56], INK, 5); this.line([m * 33, -44, m * 21, -45], INK, 5); this.line([m * 8, -86, m * 6, -74], INK, 5); }
      this.disc(-13, -60, 4.6, INK); this.disc(13, -60, 4.6, INK); this.poly([-6, -47, 6, -47, 0, -40], '#D9577A');
      if (q.dash) { this.poly([-9, -34, -3, -34, -6, -24], '#fff'); this.poly([9, -34, 3, -34, 6, -24], '#fff'); }
    } else if (k === 'tho') {
      this.box(-17, -86, 13, 42, 7, '#F4EEE6', INK, 4); this.box(4, -86, 13, 42, 7, '#F4EEE6', INK, 4); this.box(-13, -80, 5, 28, 3, '#F0A9B6'); this.box(8, -80, 5, 28, 3, '#F0A9B6');
      this.disc(0, -26, 26, '#F4EEE6', INK, 5); this.disc(-9, -30, 4, INK); this.disc(9, -30, 4, INK); this.disc(0, -21, 3.4, '#E8798F');
    } else {
      this.line([-6, 0, -6, -16], '#D98A2B', 4); this.line([6, 0, 6, -16], '#D98A2B', 4);
      for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.34; this.line([0, -34, Math.cos(a) * 62, -34 + Math.sin(a) * 62], '#1E9E8A', 11); this.disc(Math.cos(a) * 62, -34 + Math.sin(a) * 62, 8, '#3BC7E0', INK, 3); }
      this.disc(0, -34, 20, '#2F66C9', INK, 4.5); this.disc(-7, -39, 4, '#fff'); this.disc(7, -39, 4, '#fff'); this.disc(-7, -39, 2.2, INK); this.disc(7, -39, 2.2, INK); this.poly([-5, -33, 5, -33, 0, -24], '#FFC24A');
    }
    c.restore();
  }

  private finder(): void {
    const s = this.sim;
    const q = s.aimed();
    const k = q ? s.sharp(q) : 0;
    const col = k > 0.9 ? '#3FE08A' : k > 0.55 ? '#FFE04A' : '#fff';
    const y = q ? this.place(q).y - 48 * this.place(q).z : 300;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x0 = s.x + sx * 74; const y0 = Math.min(410, y) + sy * 66;
      this.line([x0 - sx * 24, y0, x0, y0, x0, y0 - sy * 24], INK, 9); this.line([x0 - sx * 24, y0, x0, y0, x0, y0 - sy * 24], col, 5);
    }
    if (s.reload > 0) this.bar(s.x - 40, Math.min(410, y) + 74, 80, 7, 1 - s.reload / s.reloadMax, '#fff', 'rgba(42,33,24,.5)');
  }

  /** Cột bên phải: vị trí phim. Vạch của từng con thú là chỗ ảnh nó rõ nét. */
  private strip(): void {
    const s = this.sim;
    this.box(908, FILM_Y0 - 14, 40, FILM_Y1 - FILM_Y0 + 28, 14, 'rgba(42,33,24,.72)');
    this.text('xa', 928, FILM_Y0 - 28, 16, '#fff', 'center', 800, INK); this.text('gần', 928, FILM_Y1 + 28, 16, '#fff', 'center', 800, INK);
    if (s.photos < 6) { const q = s.aimed(); if (q) this.disc(928, yOfFilm(Math.max(FILM_MIN, Math.min(FILM_MAX, imageDist(q.d)))), 9, 'rgba(255,224,74,.9)'); }
    const y = yOfFilm(s.film);
    this.box(904, y - 5, 48, 10, 4, '#fff', INK, 3);
  }

  /** Sơ đồ thấu kính: tia sáng gặp nhau ở đâu, phim đang ở đâu. */
  private lens(): void {
    const s = this.sim;
    const c = this.c;
    const q = s.aimed();
    const x0 = 24; const y0 = 432;
    this.box(x0, y0, 236, 92, 14, 'rgba(42,33,24,.78)');
    const cy = y0 + 46; const lx = x0 + 88;
    this.line([x0 + 12, cy, x0 + 224, cy], 'rgba(255,255,255,.25)', 2);
    const put = (mm: number): number => lx + 62 + (mm - 51.1) * 30;
    const film = put(s.film);
    if (q) {
      const hit = put(imageDist(q.d));
      for (const k of [-1, 1]) {
        this.line([x0 + 18, cy, lx, cy + k * 28], '#FFD25A', 2.5);
        const e = film + 20; const at = (x: number): number => cy + k * 28 * (1 - (x - lx) / (hit - lx));
        this.line([lx, cy + k * 28, e, at(e)], '#FFD25A', 2.5);
      }
      this.disc(hit, cy, 4.5, '#FF7A70');
    }
    c.beginPath(); c.ellipse(lx, cy, 7, 33, 0, 0, TAU); c.fillStyle = 'rgba(160,220,255,.75)'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    this.line([film, cy - 32, film, cy + 32], '#fff', 5);
    this.text('phim', film + 6, y0 + 13, 13, '#fff', 'left', 700);
    this.text(q ? `d = ${q.d.toFixed(1).replace('.', ',')} m` : 'ngắm vào một con', x0 + 12, y0 + 13, 13, '#FFE9B8', 'left', 700);
    s.album.forEach((p, i) => { c.save(); c.translate(296 + i * 52, 468); c.rotate((i % 2 ? 1 : -1) * 0.06); this.box(-22, -26, 44, 52, 3, '#fff', INK, 2.5); this.box(-17, -21, 34, 32, 2, '#F6C66C'); c.save(); c.beginPath(); c.rect(-17, -21, 34, 32); c.clip(); this.animal(p.kind, 0, 13, 0.34, { kind: p.kind, x: 0, x0: 0, d: 1, v: 0, ph: 0, life: 1, gone: 0, dash: false }); c.restore(); if (p.s > 0.9) this.text('★', 0, 19, 13, '#E8A21C'); c.restore(); });
  }
}
