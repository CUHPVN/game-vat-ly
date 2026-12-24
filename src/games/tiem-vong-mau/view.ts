import { View } from '../../shell/view';
import { COLORS, type Guest, JAR_Y, jarX, OPT, SEATS, show, type TiemVongMauSim } from './sim';

const INK = '#2E2436';
const SKIN = ['#F2C29B', '#E3A778', '#F6D2B0', '#C98A5E', '#EFB98C', '#D99A6C'];
const SHIRT = ['#E8705A', '#4FA3C7', '#7CB86A', '#D98AB8', '#E8B23C', '#8A7BD0'];

export class TiemVongMauView extends View<TiemVongMauSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#F3DDB3';
    c.fillRect(-20, -20, 1000, 580);
    // Vách tiệm treo dây đèn và ngăn linh kiện
    for (let i = 0; i < 11; i++) this.box(i * 90 - 10, 56, 80, 48, 5, i % 2 ? '#E2BE86' : '#D9B178', '#B98B52', 3);
    for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) this.resistor(i * 90 + 30, 68 + j * 13, 0.32, [(i * 3 + j) % 10, (i + j * 4) % 10, (i + j) % 4]);
    this.box(-20, 292, 1000, 26, 0, '#A9713F', INK, 4);
    for (const g of s.guests) this.guest(g);
    this.box(-20, 306, 1000, 260, 0, '#C98F55', INK, 4);
    this.bench();
    this.jars();
  }

  private guest(g: Guest): void {
    const c = this.c;
    const x = SEATS[g.seat] + (g.bad > 0 ? Math.sin(this.time * 50) * 5 : 0);
    const y = 236 + (g.gone ? g.gone * 90 : 0);
    c.globalAlpha = g.gone ? Math.max(0, 1 - g.gone * 1.4) : 1;
    const mood = g.wait / g.max;
    this.box(x - 78, y - 22, 52, 90, 20, SHIRT[g.look], INK, 4);
    this.disc(x - 52, y - 46, 27, SKIN[g.look], INK, 4);
    this.poly([x - 80, y - 50, x - 74, y - 74, x - 50, y - 80, x - 28, y - 70, x - 25, y - 52, x - 40, y - 62, x - 64, y - 62], g.look % 2 ? '#4A3328' : INK);
    this.disc(x - 60, y - 44, 3.2, INK);
    this.disc(x - 44, y - 44, 3.2, INK);
    c.beginPath();
    if (g.ok || mood > 0.35) c.arc(x - 52, y - 38, 7, 0.2, Math.PI - 0.2); else c.arc(x - 52, y - 27, 7, Math.PI + 0.3, -0.3);
    c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    // Phiếu yêu cầu
    const px = x - 14;
    this.box(px, y - 104, 116, 74, 10, '#fff', INK, 4);
    this.poly([px + 2, y - 74, px - 12, y - 62, px + 2, y - 58], '#fff');
    if (g.kind === 'doc') {
      this.text('Mấy ôm đây?', px + 58, y - 88, 15, INK, 'center', 700);
      this.resistor(px + 58, y - 58, 1, g.bands);
    } else if (g.kind === 'noi') {
      this.text('Hai con giống nhau', px + 58, y - 91, 12, INK, 'center', 700);
      this.text(show(g.ohm), px + 58, y - 70, 24, '#B3341E', 'center', 800);
      this.text(g.part ? 'nối tiếp, còn 1' : 'nối tiếp', px + 58, y - 46, 14, INK, 'center', 700);
    } else {
      this.text('Sơn giúp', px + 58, y - 88, 15, INK, 'center', 700);
      this.text(show(g.ohm), px + 58, y - 58, 27, '#B3341E', 'center', 800);
    }
    if (!g.gone) {
      this.bar(px + 4, y - 22, 108, 9, mood, mood < 0.3 ? '#E8412E' : '#4FB36A', 'rgba(46,36,54,.35)');
      if (g.kind === 'doc') for (let i = 0; i < 3; i++) {
        const p = OPT(g.seat, i);
        this.box(p.x - 31, p.y - 17, 62, 34, 9, '#FFF6DC', INK, 3.5);
        this.text(show(g.opts[i]), p.x, p.y + 1, 15, INK, 'center', 800);
      }
    }
    c.globalAlpha = 1;
  }

  private resistor(x: number, y: number, z: number, bands: readonly number[]): void {
    this.line([x - 44 * z, y, x + 44 * z, y], '#8C8F98', 4 * z);
    this.box(x - 30 * z, y - 12 * z, 60 * z, 24 * z, 10 * z, '#F0D9A8', INK, Math.max(1.2, 3 * z));
    bands.forEach((b, i) => this.box(x + (-21 + i * 13) * z, y - 11 * z, 8 * z, 22 * z, 0, COLORS[b].hex, z > 0.6 ? INK : undefined, z));
    this.box(x + 20 * z, y - 11 * z, 4 * z, 22 * z, 0, '#C9A227');
  }

  private bench(): void {
    const s = this.sim;
    const x = 480;
    const y = 366;
    this.box(x - 200, y - 42, 400, 88, 16, s.flash > 0 ? '#F2A08C' : '#EBD0A0', INK, 4);
    this.line([x - 170, y, x + 130, y], '#8C8F98', 9);
    this.box(x - 128, y - 29, 226, 58, 24, '#F7E6C0', INK, 4);
    for (let i = 0; i < 3; i++) {
      const b = s.paint[i];
      const bx = x - 98 + i * 52;
      if (b === undefined) { this.box(bx, y - 27, 28, 54, 3, 'rgba(46,36,54,.10)', i === s.paint.length ? '#B3341E' : 'rgba(46,36,54,.35)', 3); continue; }
      this.box(bx, y - 27, 28, 54, 0, COLORS[b].hex, INK, 3);
    }
    this.box(x + 66, y - 27, 11, 54, 0, '#C9A227');
    this.text(['số thứ nhất', 'số thứ hai', 'mấy số 0'][Math.min(2, s.paint.length)], x - 84 + Math.min(2, s.paint.length) * 52, y + 58, 14, INK, 'center', 800);
    this.disc(668, y, 25, s.paint.length ? '#fff' : '#D9B98A', INK, 4);
    this.text('Xoá', 668, y + 1, 15, INK, 'center', 800);
    if (s.sent) {
      const u = Math.min(1, s.sent.t);
      this.resistor(x + (SEATS[s.sent.seat] + 40 - x) * u, y + (180 - y) * u - Math.sin(u * Math.PI) * 40, 1.6 - u * 0.6, s.sent.bands);
    }
    if (s.served === 0 && s.phase === 'playing') {
      const g = s.guests.find((q) => !q.gone);
      this.text(g ? `${show(g.ohm)} là ${g.bands[0]}, ${g.bands[1]} rồi thêm ${g.bands[2]} số 0` : 'Khách sắp tới', 150, 352, 15, INK, 'center', 800);
      this.text('Chấm lần lượt ba lọ màu', 150, 376, 15, INK, 'center', 700);
    }
    this.text('47 × 10² = 4700 Ω', 830, 352, 16, INK, 'center', 800);
    this.text('hai chữ số, rồi mấy số 0', 830, 376, 14, INK, 'center', 700);
  }

  private jars(): void {
    const s = this.sim;
    COLORS.forEach((k, i) => {
      const x = jarX(i);
      const y = JAR_Y;
      const hot = i === s.cursor;
      this.box(x - 38, y - 40, 76, 82, 14, k.hex, hot ? '#fff' : INK, hot ? 6 : 4);
      this.box(x - 30, y - 50, 60, 16, 5, '#EDE6D6', INK, 3);
      if (s.label[i]) {
        this.box(x - 22, y - 26, 44, 40, 8, '#FFFDF5', INK, 3);
        this.text(String(i), x, y - 4, 29, INK, 'center', 800);
      } else {
        this.poly([x - 20, y - 24, x - 4, y - 26, x - 12, y - 14, x - 20, y - 12], '#FFFDF5');
        this.text('?', x, y - 2, 26, k.ink, 'center', 800);
      }
      this.text(k.name, x, y + 29, 16, k.ink, 'center', 800);
    });
  }
}
