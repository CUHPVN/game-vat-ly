import { TAU, View } from '../../shell/view';
import { type Leak, type Mole, type VoDapSim, WALL } from './sim';

const INK = '#1C2733';

export class VoDapView extends View<VoDapSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const sky = c.createLinearGradient(0, 0, 0, 540); sky.addColorStop(0, '#31405C'); sky.addColorStop(1, '#4E6078');
    c.fillStyle = sky; c.fillRect(-20, -20, 1000, 580);
    // Thân đập
    this.box(WALL.l - 30, WALL.t - 16, WALL.r - WALL.l + 60, WALL.b - WALL.t + 40, 6, '#A7A29A', INK, 5);
    for (let r = 0; r < 9; r++) for (let k = 0; k < 9; k++) { const x = WALL.l - 24 + k * 98 + (r % 2) * 40; const y = WALL.t - 8 + r * 42; if (x + 90 < WALL.r + 28) this.box(x, y, 90, 36, 4, (r + k) % 3 ? '#B2ADA4' : '#BDB8AF'); }
    // Phần tường có nước phía sau, càng sâu càng sẫm
    const wet = c.createLinearGradient(0, s.water, 0, WALL.b); wet.addColorStop(0, 'rgba(60,130,190,.12)'); wet.addColorStop(1, 'rgba(20,50,110,.55)');
    c.fillStyle = wet; c.fillRect(WALL.l - 28, s.water, WALL.r - WALL.l + 56, WALL.b + 22 - s.water);
    const w: number[] = []; for (let x = WALL.l - 28; x <= WALL.r + 28; x += 20) w.push(x, s.water + Math.sin(x * 0.04 + this.time * 3) * 3); this.line(w, '#8FD3F7', 4);
    this.text('mực nước hồ', WALL.l + 30, s.water - 14, 16, '#17466B', 'left', 800, 'rgba(255,255,255,.7)');
    this.ruler();
    for (const l of s.leaks) if (l.state === 'bit') this.plug(l);
    for (const l of s.leaks) if (l.state !== 'bit') this.leak(l);
    for (const m of s.moles) this.mole(m);
    this.village();
    this.beaver();
    for (let i = 0; i < 60; i++) { const x = ((i * 97 + this.time * 130) % 1020) - 30; const y = ((i * 61 + this.time * 620) % 580) - 20; this.line([x, y, x + 4, y + 17], 'rgba(200,225,245,.35)', 2); }
    if (s.phase === 'playing' && s.night === 1 && s.fixed < 6) this.text(s.fixed < 3 ? 'Rê hải ly tới lỗ thủng rồi giữ chuột để đóng nút' : 'Lỗ sâu phun mạnh hơn, bịt trước. Chuột đục đập thì gõ cho nó một cái', 480, 500, 20, '#fff', 'center', 800, INK);
  }

  private ruler(): void {
    const s = this.sim;
    for (let y = s.water; y <= WALL.b + 4; y += 50) { const h = (y - s.water) / 10; this.line([WALL.r + 6, y, WALL.r + 26, y], '#fff', 3); if (h > 0 && Math.abs(y - 414) > 20) this.text(`${Math.round(h)} m`, WALL.r + 2, y, 15, '#fff', 'right', 800, INK); }
    this.text(`chân đập ${Math.round(s.press(WALL.b))} kPa`, WALL.r + 20, WALL.t + 2, 17, '#17466B', 'right', 800, 'rgba(255,255,255,.7)');
  }

  private leak(l: Leak): void {
    const s = this.sim; const j = s.jet(l);
    const r = 9 * l.size;
    if (l.state === 'nut') { const k = Math.sin(this.time * 14) * 2; this.line([l.x - 15, l.y - 9, l.x - 4, l.y, l.x + 3, l.y - 7, l.x + 15, l.y + 7], INK, 3.5); this.line([l.x - 4, l.y, l.x - 7, l.y + 13], INK, 3); this.disc(l.x, l.y, 22 + k, 'rgba(255,210,90,.25)', '#FFD25A', 2.5); } else {
      // Tia nước: loe rộng và dài theo tốc độ phun
      if (j > 0) {
        const len = 16 + j * 13;
        for (let i = 0; i < 9; i++) { const a = -0.95 + (i / 8) * 1.9 + Math.sin(this.time * 9 + i) * 0.05; const p = ((this.time * 3 + i * 0.37) % 1); this.line([l.x, l.y, l.x + Math.sin(a) * len * 0.6, l.y + 10 + len * (0.6 + 0.4 * Math.cos(a))], 'rgba(170,222,250,.55)', 5 + l.size * 3); this.disc(l.x + Math.sin(a) * len * p, l.y + 8 + len * p * 1.25, 3 + p * 3, 'rgba(235,248,255,.9)'); }
        this.disc(l.x, l.y + 4, r + 5, '#E8F7FF');
      }
      this.disc(l.x, l.y, r, '#132235', INK, 3.5);
      if (j > 0 && s.night < 3) this.text(`${Math.round(s.press(l.y))} kPa`, l.x, l.y - 26, 16, '#fff', 'center', 800, INK);
    }
    this.ringOf(l);
  }

  private ringOf(l: Leak): void { if (l.fix <= 0.02) return; const c = this.c; c.beginPath(); c.arc(l.x, l.y, 27, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, l.fix)); c.strokeStyle = '#5EE3A1'; c.lineWidth = 8; c.stroke(); }

  private plug(l: Leak): void {
    const s = this.sim; const k = s.press(l.y) / Math.max(1, l.hold);
    const shake = k > 0.9 ? Math.sin(this.time * 40) * 2 : 0;
    this.disc(l.x + shake, l.y, 13 * l.size, k > 0.9 ? '#E8562E' : '#C68A4E', INK, 3.5); this.line([l.x - 6 + shake, l.y - 6, l.x + 6 + shake, l.y + 6], '#7A4F27', 3); this.line([l.x + 6 + shake, l.y - 6, l.x - 6 + shake, l.y + 6], '#7A4F27', 3);
    if (k > 0.9) this.text('!', l.x, l.y - 26, 24, '#FFD25A', 'center', 800, INK);
    this.ringOf(l);
  }

  private mole(m: Mole): void {
    const d = m.hit ? 0 : Math.sin(this.time * 40) * 2; const y = m.y + (m.hit ? 14 : 0);
    this.disc(m.x, m.y, 30, '#2B2622', INK, 4);
    this.disc(m.x + d, y, 20, '#7A5A4A', INK, 3.5); this.disc(m.x + d, y + 5, 7, '#F2A2A8', INK, 2.5);
    if (m.hit) { this.text('× ×', m.x, y - 7, 17, '#fff', 'center', 800); return; }
    this.disc(m.x - 7 + d, y - 6, 3, '#fff'); this.disc(m.x + 7 + d, y - 6, 3, '#fff'); this.box(m.x - 21 + d, y - 25, 42, 11, 5, '#FFC93C', INK, 3);
    this.poly([m.x - 5, y + 18, m.x + 5, y + 18, m.x + Math.sin(this.time * 50) * 4, y + 34], '#D5DAE0');
    this.c.beginPath(); this.c.arc(m.x, m.y, 37, -Math.PI / 2, -Math.PI / 2 + TAU * (m.t / 3.4)); this.c.strokeStyle = '#FF7A70'; this.c.lineWidth = 6; this.c.stroke();
  }

  private village(): void {
    const s = this.sim; const t = 448;
    this.box(-20, t, 1000, 120, 0, '#5F7F55');
    for (let i = 0; i < 8; i++) { const x = 66 + i * 104; const y = t + 34; this.box(x - 26, y - 8, 52, 44, 3, ['#F2D3A0', '#E8B7A0', '#C9DCE8'][i % 3], INK, 3.5); this.poly([x - 34, y - 6, x, y - 32, x + 34, y - 6], '#B4513C'); this.line([x - 34, y - 6, x, y - 32, x + 34, y - 6], INK, 3.5, true); this.box(x - 8, y + 6, 15, 15, 2, '#FFE08A', INK, 2.5); }
    const h = (s.flood / 100) * 74; const top = 534 - h;
    if (h > 2) { const p = [-20, 580]; for (let x = -20; x <= 980; x += 25) p.push(x, top + Math.sin(x * 0.05 + this.time * 3) * 3); p.push(980, 580); this.poly(p, s.flood > 70 ? 'rgba(60,110,170,.86)' : 'rgba(80,150,205,.78)'); }
    // Cửa xả
    if (s.gate > 0.02) { for (let i = 0; i < 7; i++) this.line([858 + i * 9, 424, 852 + i * 11, 424 + 60 * s.gate + Math.sin(this.time * 20 + i) * 5], 'rgba(200,235,252,.85)', 9); }
    this.box(846, 402, 74, 24, 6, s.gate > 0.1 ? '#5EC8F2' : '#59636E', INK, 4); this.text('cửa xả', 883, 415, 15, '#fff', 'center', 800, INK);
    this.text(`Nước vào làng ${Math.round(s.flood)}%`, 20, 526, 18, s.flood > 70 ? '#FFB0A8' : '#fff', 'left', 800, INK);
  }

  private beaver(): void {
    const s = this.sim; const c = this.c; const hit = s.busy ? Math.abs(Math.sin(this.time * 22)) : 0;
    c.save(); c.translate(s.x + 26, s.y + 18);
    this.box(10, 2, 30, 17, 8, '#6B4630', INK, 3.5); for (let i = 0; i < 3; i++) this.line([16 + i * 8, 4, 16 + i * 8, 17], '#4A2F1F', 2);
    this.disc(0, 6, 19, '#9A6A45', INK, 4); this.disc(-2, -16, 15, '#9A6A45', INK, 4); this.disc(-12, -27, 5, '#9A6A45', INK, 3); this.disc(8, -27, 5, '#9A6A45', INK, 3);
    this.disc(-7, -18, 2.6, INK); this.disc(4, -18, 2.6, INK); this.disc(-2, -12, 3.4, INK); this.box(-5, -8, 7, 8, 2, '#fff', INK, 2);
    this.box(-17, -34, 30, 9, 5, '#FFC93C', INK, 3);
    c.translate(-13, 2); c.rotate(-0.2 - hit * 1.1); this.line([0, 0, -20, -14], INK, 8); this.line([0, 0, -20, -14], '#D6A35B', 4); this.box(-33, -26, 20, 15, 4, '#8D98A5', INK, 3.5);
    c.restore();
  }
}
