import { View } from '../../shell/view';
import { BASE, type Feature, GRAV, MS, STEP, type TauLuonSim } from './sim';

const INK = '#2A2140';

export class TauLuonView extends View<TauLuonSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    this.camX = s.x - 190;
    const sky = c.createLinearGradient(0, 0, 0, 540);
    sky.addColorStop(0, '#5FB7E5'); sky.addColorStop(1, '#FFE7B8');
    c.fillStyle = sky; c.fillRect(-20, -20, 1000, 600);
    this.far();
    c.save();
    c.translate(-this.camX, 0);
    const L = this.camX - 20; const Rr = this.camX + 980;
    this.box(L, BASE, 1040, 80, 0, '#6DB45F');
    this.line([L, BASE, Rr, BASE], INK, 4);
    for (const f of s.feats) if (f.x > L - 160 && f.x < Rr + 160) this.feature(f);
    this.rails(L);
    this.energyLine(Rr);
    this.train();
    c.restore();
    this.gauge();
    if (s.x < 2600 && s.phase === 'playing') this.text(s.x < 1100 ? 'Rê chuột lên xuống để vẽ đường ray' : 'Vạch cam là cơ năng: ray không leo quá vạch đó được', 400, 520, 20, '#fff', 'center', 800, INK);
  }

  private far(): void {
    const k = this.sim.x;
    for (let i = 0; i < 8; i++) { const x = (((i * 260 - k * 0.15) % 2080) + 2080) % 2080 - 200; this.disc(x, 120 + (i % 3) * 40, 26, 'rgba(255,255,255,.75)'); this.disc(x + 28, 126 + (i % 3) * 40, 20, 'rgba(255,255,255,.75)'); this.disc(x - 26, 128 + (i % 3) * 40, 18, 'rgba(255,255,255,.75)'); }
    for (let i = 0; i < 7; i++) { const x = (((i * 240 - k * 0.3) % 1680) + 1680) % 1680 - 260; this.poly([x - 170, BASE, x, 340 + (i % 3) * 30, x + 170, BASE], '#A9CFA0'); }
    // Đu quay ở xa
    const wx = ((((900 - k * 0.3) % 1700) + 1700) % 1700) - 200;
    this.disc(wx, 380, 74, 'rgba(0,0,0,0)', '#E98A6A', 6);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + this.time * 0.2; this.line([wx, 380, wx + Math.cos(a) * 74, 380 + Math.sin(a) * 74], '#E98A6A', 3); this.disc(wx + Math.cos(a) * 74, 380 + Math.sin(a) * 74, 9, i % 2 ? '#F6C94C' : '#F27C8A'); }
    this.line([wx, 380, wx - 36, BASE], '#E98A6A', 7); this.line([wx, 380, wx + 36, BASE], '#E98A6A', 7);
  }

  private rails(L: number): void {
    const s = this.sim;
    const a = Math.max(0, Math.floor(L / STEP));
    const top: number[] = []; const low: number[] = [];
    for (let i = a; i < s.track.length; i++) {
      const x = i * STEP; const y = BASE - s.track[i];
      if (i % 9 === 0) { this.line([x, y + 8, x, BASE], 'rgba(255,255,255,.75)', 5); if (i % 18 === 0 && s.track[i] > 60) this.line([x, y + 26, x + 72, Math.min(BASE, y + 90)], 'rgba(255,255,255,.4)', 3); }
      if (i % 2 === 0) this.line([x, y - 2, x, y + 9], '#8B5E3C', 4);
      top.push(x, y); low.push(x, y + 9);
    }
    this.line(low, INK, 6); this.line(low, '#C24D6A', 3);
    this.line(top, INK, 8); this.line(top, '#FF6F7D', 4.5);
    const fx = s.front; const fy = BASE - s.track[s.track.length - 1];
    // Bút vẽ ray và nét dự định
    this.c.setLineDash([5, 9]); this.line([fx, fy, fx + 60, BASE - s.pen, fx + 130, BASE - s.pen], 'rgba(42,33,64,.55)', 4); this.c.setLineDash([]);
    this.disc(fx + 60, BASE - s.pen, 13, '#FFD25A', INK, 4);
    this.poly([fx + 56, BASE - s.pen - 5, fx + 66, BASE - s.pen, fx + 56, BASE - s.pen + 5], INK);
  }

  /** Vạch cơ năng thấp dần vì ma sát. */
  private energyLine(R: number): void {
    const s = this.sim;
    this.c.setLineDash([16, 10]);
    this.line([s.x - 190, BASE - s.energy, s.x, BASE - s.energy, R, BASE - s.energyAt(R)], '#F0761D', 5);
    this.c.setLineDash([]);
    this.text('cơ năng', s.x + 720, BASE - s.energyAt(s.x + 720) - 16, 17, '#C24F00', 'center', 800, '#fff');
    const y = BASE - s.h;
    // Phần dưới tàu là thế năng, phần từ tàu tới vạch là động năng
    this.line([s.x - 150, BASE, s.x - 150, y], '#4C8FE0', 11);
    this.line([s.x - 150, y, s.x - 150, BASE - s.energy], '#2FB57A', 11);
    this.text('thế', s.x - 132, Math.min(BASE - 14, (BASE + y) / 2), 16, '#1F5FAF', 'left', 800, '#fff');
    this.text('động', s.x - 132, (y + BASE - s.energy) / 2, 16, '#137A4C', 'left', 800, '#fff');
  }

  private train(): void {
    const s = this.sim;
    const c = this.c;
    if (s.safe > 0 && Math.floor(this.time * 14) % 2) return;
    const col = ['#F6C94C', '#4CB7A5', '#7D6BD6'];
    for (let i = 2; i >= 0; i--) {
      const x = s.x - i * 37;
      if (x < 0) continue;
      const g = (s.heightAt(x + 9) - s.heightAt(x - 9)) / 18;
      c.save();
      c.translate(x, BASE - s.heightAt(x));
      c.rotate(-Math.atan(g));
      const up = s.v > 330 || g < -0.4;
      this.disc(0, -28, 9, ['#F6C9A0', '#E9AE7E', '#FBD8B8'][i], INK, 3);
      if (up) { this.line([-6, -18, -12, -40], INK, 5); this.line([6, -18, 12, -40], INK, 5); }
      this.box(-17, -21, 34, 17, 6, col[i], INK, 3.5);
      if (i === 0) this.poly([15, -20, 27, -10, 15, -5], '#FF6F7D');
      this.disc(-9, -3, 5, INK); this.disc(9, -3, 5, INK);
      c.restore();
    }
    if (s.tow > 0) for (let k = 0; k < 7; k++) this.line([s.x + 20 + k * 16, BASE - s.heightAt(s.x + 20 + k * 16) + 4, s.x + 28 + k * 16, BASE - s.heightAt(s.x + 28 + k * 16) + 4], '#FFD25A', 7);
  }

  private feature(f: Feature): void {
    const s = this.sim;
    const y = BASE - f.h;
    if (f.kind === 'sao') { if (!f.done) this.star(f.x, y, 14); return; }
    if (f.kind === 'pin') {
      if (f.done) return;
      const k = Math.sin(this.time * 5 + f.x) * 4;
      this.disc(f.x, y + k, 27, 'rgba(94,227,161,.35)');
      this.box(f.x - 13, y - 17 + k, 26, 35, 5, '#2FB57A', INK, 4); this.box(f.x - 6, y - 23 + k, 12, 7, 2, '#fff', INK, 3);
      this.text('+', f.x, y + 2 + k, 27, '#fff', 'center', 800);
      return;
    }
    if (f.kind === 'nui') {
      this.poly([f.x - f.w, BASE, f.x, y, f.x + f.w, BASE], '#8D7F9E');
      this.poly([f.x - f.w * 0.24, y + f.h * 0.24, f.x, y, f.x + f.w * 0.24, y + f.h * 0.24, f.x + 8, y + f.h * 0.19, f.x - 7, y + f.h * 0.27], '#fff');
      this.line([f.x - f.w, BASE, f.x, y, f.x + f.w, BASE], INK, 4);
      return;
    }
    if (f.kind === 'dam') {
      this.box(f.x - f.w, -30, f.w * 2, y + 30, 0, '#B9875A', INK, 4);
      for (let k = 56; k < y - 8; k += 34) this.line([f.x - f.w, k, f.x + f.w, k + 24], '#8B5E3C', 4);
      this.box(f.x - f.w - 6, y - 20, f.w * 2 + 12, 20, 3, '#E5B93C', INK, 4);
      for (let k = 0; k < 5; k++) this.poly([f.x - f.w + k * 21, y - 18, f.x - f.w + 9 + k * 21, y - 18, f.x - f.w + 3 + k * 21, y - 2, f.x - f.w - 6 + k * 21, y - 2], INK);
      return;
    }
    // Cổng tốc độ: phần xanh là chỗ đủ nhanh
    const lim = Math.max(10, s.energyAt(f.x) - (f.need * MS) ** 2 / (2 * GRAV));
    this.box(f.x - 9, BASE - lim, 18, lim, 6, 'rgba(47,181,122,.55)', '#137A4C', 3);
    this.box(f.x - 9, 62, 18, BASE - lim - 62, 6, 'rgba(240,80,70,.28)', 'rgba(200,50,40,.55)', 3);
    this.box(f.x - 48, 60, 96, 34, 9, '#fff', INK, 4);
    this.text(`≥ ${f.need} m/s`, f.x, 78, 19, INK, 'center', 800);
  }

  private star(x: number, y: number, r: number): void {
    const p: number[] = [];
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 - Math.PI / 2 + Math.sin(this.time * 3 + x) * 0.15; const q = i % 2 ? r * 0.48 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    this.poly(p, '#FFD25A'); this.line(p, INK, 3, true);
  }

  private gauge(): void {
    const s = this.sim;
    this.bar(740, 508, 190, 14, s.v / 560, '#2FB57A', 'rgba(42,33,64,.35)');
    this.text('tốc độ', 735, 515, 15, INK, 'right', 800);
  }
}
