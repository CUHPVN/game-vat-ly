import { TAU, View } from '../../shell/view';
import { type BiBangSim, BRAKE, HOG, HOUSE, R, RINK, START, type Stone, VMAX, VMIN } from './sim';

const INK = '#1C2B45';
const RED = '#E5484D';
const YEL = '#F2B632';

export class BiBangView extends View<BiBangSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#2C5C86';
    c.fillRect(-20, -20, 1000, 600);
    this.crowd();
    // Mặt băng
    this.box(RINK.x0 - 12, RINK.y0 - 12, RINK.x1 - RINK.x0 + 24, RINK.y1 - RINK.y0 + 24, 30, '#F7FBFF', INK, 5);
    this.box(RINK.x0, RINK.y0, RINK.x1 - RINK.x0, RINK.y1 - RINK.y0, 22, '#DCEFFA');
    for (let i = 0; i < 9; i++) this.line([70 + i * 104, 176 + ((i * 53) % 200), 116 + i * 104, 166 + ((i * 53) % 200)], '#F7FBFF', 5);
    for (const p of s.patches) this.patch(p.x, p.y, p.w, p.h, p.mu);
    this.disc(HOUSE.x, HOUSE.y, HOUSE.r[0], '#6FB3E8', INK, 3);
    this.disc(HOUSE.x, HOUSE.y, HOUSE.r[1], '#FFFFFF');
    this.disc(HOUSE.x, HOUSE.y, HOUSE.r[2], '#F3868A');
    this.disc(HOUSE.x, HOUSE.y, 9, '#fff', INK, 3);
    this.line([HOG, RINK.y0, HOG, RINK.y1], 'rgba(229,72,77,.75)', 6);
    this.line([START.x + 26, HOUSE.y, HOUSE.x - HOUSE.r[0], HOUSE.y], 'rgba(28,43,69,.12)', 3);
    if (s.mode === 'ngam' && s.phase === 'playing') this.aim();
    if (s.mode === 'dem' && s.outcome && s.outcome.who >= 0) {
      this.disc(HOUSE.x, HOUSE.y, s.outcome.d, 'rgba(255,255,255,0)', s.outcome.who ? YEL : RED, 4 + Math.sin(this.time * 9) * 2);
    }
    for (const q of s.stones) if (q.on) this.stone(q);
    const me = s.cur;
    if (s.mode === 'truot' && me?.on && me.who === 0) {
      const v = Math.hypot(me.vx, me.vy);
      if (v > 8) this.sweeper(me, s.sweeping);
    }
    if (s.mode === 'ngam') { this.stone({ x: START.x, y: START.y, vx: 0, vy: 0, who: 0, spin: s.spin, m: s.heavy, on: true }); this.penguin(START.x - 42, START.y - 4, 0); }
    if (s.mode === 'may') { this.stone({ x: START.x, y: START.y, vx: 0, vy: 0, who: 1, spin: 1, m: 1, on: true }); this.penguin(START.x - 42, START.y - 4, 1); }
    this.footer();
  }

  private crowd(): void {
    const s = this.sim;
    this.box(-20, 60, 1000, 60, 0, '#234A6E');
    for (let i = 0; i < 25; i++) {
      const cheer = s.mode === 'dem' && s.outcome?.who === i % 2;
      const y = 104 - (cheer ? Math.abs(Math.sin(this.time * 9 + i)) * 12 : Math.sin(this.time * 2 + i) * 1.5);
      const x = 22 + i * 39;
      this.disc(x, y, 14, '#1C2B45');
      this.disc(x, y + 4, 9, '#F7FBFF');
      this.box(x - 13, y + 11, 26, 8, 4, i % 2 ? YEL : RED);
      this.disc(x - 4, y - 3, 1.8, '#fff'); this.disc(x + 4, y - 3, 1.8, '#fff');
    }
    this.box(-20, 122, 1000, 12, 0, '#1C2B45');
  }

  private patch(x: number, y: number, w: number, h: number, mu: number): void {
    const slick = mu < 1;
    this.box(x, y, w, h, 26, slick ? '#A9DCF7' : '#C2CBD6');
    if (slick) for (let i = 0; i < 3; i++) this.line([x + 18 + i * 24, y + h - 20, x + 34 + i * 24, y + 20], '#fff', 5);
    else for (let i = 0; i < 16; i++) this.disc(x + 14 + ((i * 37) % (w - 26)), y + 12 + ((i * 23) % (h - 22)), 3, '#8794A6');
    this.text(slick ? 'băng bóng' : 'băng nhám', x + w / 2, y + h / 2, 15, INK, 'center', 800, '#fff');
  }

  private aim(): void {
    const s = this.sim;
    const c = this.c;
    const d = s.charging ? s.reach : 640;
    const ex = START.x + Math.cos(s.ang) * d;
    const ey = START.y + Math.sin(s.ang) * d;
    c.setLineDash([10, 12]);
    this.line([START.x + 24, START.y + Math.tan(s.ang) * 24, ex, ey], 'rgba(229,72,77,.65)', 4);
    c.setLineDash([]);
    if (s.charging) { this.disc(ex, ey, R, 'rgba(229,72,77,.22)', RED, 3); }
    // Chiều xoáy: bi sẽ cong dần về phía này
    this.text(s.spin > 0 ? '↻ cong xuống' : '↺ cong lên', START.x + 70, START.y + (s.spin > 0 ? 44 : -44), 17, INK, 'center', 800, '#fff');
    this.box(44, 446, 250, 26, 13, '#17263F', '#fff', 3);
    this.box(47, 449, Math.max(20, 244 * s.power), 20, 10, s.power > 0.8 ? '#E5484D' : '#5EC3F0');
    const mid = (Math.sqrt(2 * BRAKE * (HOUSE.x - START.x)) - VMIN) / (VMAX - VMIN);
    this.line([47 + 244 * mid, 441, 47 + 244 * mid, 477], '#FFD25A', 5);
    if (s.clock < 5) this.text(String(Math.ceil(s.clock)), START.x, START.y - 46, 30, RED, 'center', 800, '#fff');
  }

  private stone(q: Stone): void {
    this.disc(q.x + 2, q.y + 5, R, 'rgba(28,43,69,.22)');
    this.disc(q.x, q.y, R, '#8C97A6', INK, 3.5);
    this.disc(q.x, q.y, 11, q.who ? YEL : RED, INK, 2);
    const a = (q.vx || q.vy ? this.time * 2.4 * q.spin : 0) + 0.5;
    this.line([q.x - Math.cos(a) * 8, q.y - Math.sin(a) * 8, q.x + Math.cos(a) * 8, q.y + Math.sin(a) * 8], '#fff', 5);
  }

  /** Chim cánh cụt cầm chổi chạy trước viên bi. */
  private sweeper(q: Stone, busy: boolean): void {
    const v = Math.hypot(q.vx, q.vy) || 1;
    const x = q.x + (q.vx / v) * 42;
    const y = q.y + (q.vy / v) * 42;
    const k = busy ? Math.sin(this.time * 34) * 13 : 0;
    this.line([x + 26, y - 34, x, y + k], '#A9713C', 5);
    this.box(x - 6, y + k - 13, 12, 26, 4, '#F2D9A0', INK, 2.5);
    if (busy) for (let i = 0; i < 4; i++) this.disc(x - 12 - i * 8, y + Math.sin(this.time * 20 + i) * 12, 4 - i * 0.6, 'rgba(255,255,255,.9)');
    this.penguin(x + 32, y - 40, 0);
    this.bar(q.x - 30, q.y + 26, 60, 9, this.sim.breath / this.sim.breathMax, '#4FC47F', 'rgba(28,43,69,.4)');
  }

  private penguin(x: number, y: number, who: number): void {
    const c = this.c;
    c.save();
    c.translate(x, y + Math.abs(Math.sin(this.time * 6)) * -3);
    this.poly([-8, 17, -15, 22, -2, 21], '#F2953A');
    this.poly([8, 17, 15, 22, 2, 21], '#F2953A');
    c.beginPath(); c.ellipse(0, 0, 15, 20, 0, 0, TAU); c.fillStyle = '#22304A'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.ellipse(2, 4, 10, 14, 0, 0, TAU); c.fillStyle = '#fff'; c.fill();
    this.disc(5, -8, 2.4, INK);
    this.poly([9, -6, 19, -3, 9, 0], '#F2953A');
    this.box(-14, -20, 28, 8, 4, who ? YEL : RED, INK, 2);
    c.restore();
  }

  /** Ai đang gần tâm nhất, để nhìn là biết nên đặt bi hay đánh bật. */
  private board(): void {
    const s = this.sim;
    const best = [0, 1].map((w) => Math.min(...s.stones.filter((q) => q.on && q.who === w).map((q) => Math.hypot(q.x - HOUSE.x, q.y - HOUSE.y)), 999));
    this.box(604, 446, 212, 66, 14, '#17263F', '#fff', 3);
    this.text('Cách tâm', 710, 461, 14, '#CFE4FF', 'center', 700);
    [RED, YEL].forEach((col, i) => {
      const x = 622 + i * 100;
      this.disc(x + 10, 489, 11, col, '#fff', 3);
      const d = best[i];
      this.text(d > HOUSE.r[0] + R ? '–' : `${Math.round(d)} cm`, x + 27, 490, 19, best[i] < best[1 - i] && d <= HOUSE.r[0] + R ? '#FFD25A' : '#fff', 'left', 800);
    });
  }

  private footer(): void {
    const s = this.sim;
    this.board();
    const me = s.cur;
    let hint = '';
    if (s.mode === 'ngam') hint = s.charging ? 'Vòng đỏ là chỗ bi sẽ dừng nếu không quét. Nhả tay để ném' : 'Lượt của bạn: rê để ngắm, giữ để lấy lực';
    else if (s.mode === 'truot' && me?.who === 0) hint = s.breath > 0 ? 'Bấm giữ để quét băng: bớt ma sát, bi đi xa và thẳng hơn' : 'Hết hơi rồi!';
    else if (s.mode === 'truot' || s.mode === 'may') hint = 'Đội vàng đang ném';
    if (s.round < 4 || s.mode === 'ngam') this.text(hint, s.mode === 'ngam' ? 330 : 370, s.mode === 'ngam' ? 500 : 480, s.mode === 'ngam' ? 19 : 21, '#fff', 'center', 800, INK);
  }
}
