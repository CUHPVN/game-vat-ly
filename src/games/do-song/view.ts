import { TAU, View } from '../../shell/view';
import { type DoSongSim, F0, F1, FX0, FX1 } from './sim';

const INK = '#0E1A1C';
const GREEN = '#7CF2B0';

export class DoSongView extends View<DoSongSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#16282B';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 14; i++) this.box(-20 + i * 74, 40, 66, 520, 4, i % 2 ? '#1A3034' : '#182C30');
    this.paper();
    this.screen();
    this.panel();
    if (s.level === 1 && s.t < 10 && s.tick > 0) {
      this.text('Rê ngang để vặn tụ, đưa vạch vào đài đang phát', 480, 210, 24, '#fff', 'center', 800, INK);
      this.text('Bám được rồi thì giữ nút: mạch nhọn, nghe rõ gấp bội', 480, 240, 19, GREEN, 'center', 700, INK);
    }
  }

  private paper(): void {
    const s = this.sim;
    this.box(230, 62, 500, 84, 6, '#F3E7C8', INK, 4);
    this.text(`Bản tin số ${s.level}`, 480, 80, 15, '#7A6A45', 'center', 700);
    const t = [...s.text];
    const w = Math.min(36, 460 / t.length);
    let k = 0;
    t.forEach((ch, i) => {
      const x = 480 + (i - (t.length - 1) / 2) * w;
      if (ch === ' ') return;
      const on = k < s.open;
      k += 1;
      this.line([x - w * 0.36, 134, x + w * 0.36, 134], '#7A6A45', 3);
      if (on) this.text(ch, x, 114, 27, INK, 'center', 800);
      else this.text('?', x, 114, 22, '#CDBE97', 'center', 700);
    });
  }

  private screen(): void {
    const s = this.sim;
    const c = this.c;
    const base = 372;
    this.box(FX0 - 34, 166, FX1 - FX0 + 68, 238, 20, '#C9B88E', INK, 5);
    this.box(FX0 - 18, 180, FX1 - FX0 + 36, 210, 12, '#0B1F1D', INK, 4);
    c.save();
    c.beginPath();
    c.rect(FX0 - 16, 182, FX1 - FX0 + 32, 206);
    c.clip();
    for (let f = F0; f <= F1; f += 2) this.line([s.px(f), 184, s.px(f), base], '#143632', 2);
    // Nhiễu nền
    const p: number[] = [];
    for (let x = FX0 - 16; x <= FX1 + 16; x += 7) p.push(x, base - 4 - Math.abs(Math.sin(x * 12.9 + Math.floor(this.time * 18) * 3.7)) * 9);
    this.line(p, '#24524B', 3);
    // Đài cần nghe
    const on = s.resp(s.sig);
    const sx = s.px(s.sig);
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(sx, base - 96, 10 + ((this.time * 26 + i * 16) % 48), 0, TAU);
      c.strokeStyle = `rgba(124,242,176,${0.45 * (1 - ((this.time * 26 + i * 16) % 48) / 48)})`;
      c.lineWidth = 3;
      c.stroke();
    }
    this.line([sx, base, sx, base - 92], on > 0.55 ? GREEN : '#4E9C7C', 7);
    this.disc(sx, base - 96, 11, on > 0.55 ? GREEN : '#4E9C7C', INK, 3);
    for (const j of s.jams) {
      const x = s.px(j.f);
      this.line([x, base, x, base - 74], '#FF6B5E', 7);
      this.poly([x - 13, base - 74, x, base - 98, x + 13, base - 74], '#FF6B5E');
      this.text('!', x, base - 82, 16, INK, 'center', 800);
    }
    // Đường cong cộng hưởng của mạch, cao và hẹp khi R nhỏ
    const top = 62 + 104 * Math.min(1, 0.42 / s.width);
    const q: number[] = [FX0 - 16, base];
    for (let x = FX0 - 16; x <= FX1 + 16; x += 3) q.push(x, base - top * s.resp(F0 + ((x - FX0) / (FX1 - FX0)) * (F1 - F0)));
    q.push(FX1 + 16, base);
    const bad = s.noise > 0.55;
    this.poly(q, bad ? 'rgba(255,107,94,.3)' : 'rgba(255,214,92,.28)');
    this.line(q, bad ? '#FF6B5E' : '#FFD65C', 4);
    c.restore();
    for (let f = F0; f <= F1; f += 4) this.text(String(f), s.px(f), 418, 16, '#F3E7C8', 'center', 700);
    this.line([s.px(s.f), 392, s.px(s.f), 408], '#FFD65C', 6);
  }

  private panel(): void {
    const s = this.sim;
    // Tụ xoay: bản động quay theo tần số
    const a = ((s.f - F0) / (F1 - F0)) * Math.PI;
    const c = this.c;
    this.box(112, 436, 250, 88, 14, '#C9B88E', INK, 4);
    for (const [r, col] of [[0, '#6F8F8A'], [1, '#F2C94C']] as const) {
      c.beginPath();
      c.arc(170, 486, 34, r ? -a : 0, r ? -a + Math.PI : Math.PI);
      c.closePath();
      c.fillStyle = col;
      c.globalAlpha = r ? 0.85 : 1;
      c.fill();
      c.globalAlpha = 1;
      c.strokeStyle = INK;
      c.lineWidth = 3;
      c.stroke();
    }
    this.text('Tụ xoay C', 286, 460, 18, INK, 'center', 800);
    this.text(a > Math.PI / 2 ? 'C nhỏ, f lớn' : 'C lớn, f nhỏ', 286, 490, 16, INK, 'center', 700);
    this.box(382, 436, 196, 88, 14, s.sharp ? '#FFD65C' : '#C9B88E', INK, 4);
    this.text(s.sharp ? 'Mạch nhọn' : 'Mạch tù', 480, 462, 23, INK, 'center', 800);
    this.text(s.sharp ? 'R nhỏ, nghe rất rõ' : 'giữ nút để nhọn lại', 480, 494, 16, INK, 'center', 700);
    this.box(598, 436, 250, 88, 14, '#C9B88E', INK, 4);
    this.text('Mức bị dò', 723, 460, 18, INK, 'center', 800);
    this.bar(622, 480, 202, 20, Math.min(1, s.trace / 100), s.trace > 70 ? '#FF6B5E' : '#F2A53A', '#8F8262');
    // Mắt điệp viên nhấp nháy khi sắp lộ
    if (s.trace > 75 && Math.sin(this.time * 9) > 0) this.text('SẮP LỘ!', 723, 512, 16, '#C22E20', 'center', 800);
    this.bar(140, 152, 680, 8, s.got, GREEN, '#24403F');
  }
}
