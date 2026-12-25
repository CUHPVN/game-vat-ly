import { View } from '../../shell/view';
import { BX, BY, CELL, N, type Piece, TRAY_X, type XepMachSim } from './sim';

const INK = '#1F2A44';
const HUES = ['#F2784B', '#38A3A5', '#8E6BD1', '#E0567F', '#5B9E48'];

export class XepMachView extends View<XepMachSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#EFE2C6';
    c.fillRect(-20, -20, 1000, 580);
    // Bàn thợ kẻ ô như giấy vẽ mạch
    for (let x = 0; x < 960; x += 24) this.line([x, 0, x, 540], '#E5D5B2', 1.5);
    for (let y = 0; y < 540; y += 24) this.line([0, y, 960, y], '#E5D5B2', 1.5);
    const size = N * CELL;
    this.box(BX - 14, BY - 14, size + 28, size + 28, 18, INK);
    for (let i = 0; i < N * N; i++) this.box(BX + (i % N) * CELL + 2, BY + Math.floor(i / N) * CELL + 2, CELL - 4, CELL - 4, 9, '#2E3B5C');
    this.rails();
    const a = s.aim();
    const pre = a?.ok ? s.preview(a.p, a.cx, a.cy) : null;
    for (let i = 0; i < N * N; i++) {
      const x = BX + (i % N) * CELL;
      const y = BY + Math.floor(i / N) * CELL;
      const g = s.grid[i];
      if (pre?.current[i]) this.box(x + 1, y + 1, CELL - 2, CELL - 2, 11, 'rgba(255,221,87,.5)');
      if (g) this.cell(x, y, CELL, g, HUES[s.hue[i]], Boolean(pre?.current[i]));
    }
    if (a?.ok) for (const [k, [x, y]] of a.p.cells.entries()) {
      c.globalAlpha = 0.6;
      this.cell(BX + (a.cx + x) * CELL, BY + (a.cy + y) * CELL, CELL, k === a.p.lamp ? 2 : 1, HUES[a.p.hue], Boolean(pre));
      c.globalAlpha = 1;
    }
    if (s.flow) this.electric();
    this.side();
    for (const [i, p] of s.tray.entries()) {
      this.box(TRAY_X - 98, s.trayY(i) - 60, 196, 120, 16, '#FBF4E3', INK, 3);
      if (p && s.drag?.i !== i) this.piece(p, TRAY_X, s.trayY(i), Math.min(34, 104 / p.h, 172 / p.w), s.fitsAnywhere(p) ? 1 : 0.35);
    }
    const p = s.drag && s.tray[s.drag.i];
    if (p && s.drag) this.piece(p, s.drag.x, s.drag.y, CELL, a?.ok ? 0.35 : 0.95);
  }

  private rails(): void {
    const s = this.sim;
    const size = N * CELL;
    for (let r = 0; r < N; r++) {
      const y = BY + (r + 0.5) * CELL;
      if (s.left.includes(r)) {
        this.line([BX - 44, y, BX - 8, y], INK, 15);
        this.line([BX - 44, y, BX - 8, y], '#F05A3C', 9);
      }
      if (s.right.includes(r)) {
        this.line([BX + size + 8, y, BX + size + 34, y], INK, 15);
        this.line([BX + size + 8, y, BX + size + 34, y], '#3E7BE0', 9);
      }
    }
    this.box(BX - 62, BY + 8, 22, size - 16, 10, '#F05A3C', INK, 3);
    this.box(BX + size + 30, BY + 8, 14, size - 16, 7, '#3E7BE0', INK, 3);
    this.text('+', BX - 51, BY + size / 2, 28, '#fff', 'center', 800);
  }

  private cell(x: number, y: number, u: number, g: number, hue: string, hot: boolean): void {
    if (g === 3) {
      this.box(x + 4, y + 4, u - 8, u - 8, 8, '#8A5A3B', '#4B2E1E', 3);
      this.disc(x + u * 0.35, y + u * 0.4, u * 0.09, '#5F3B25');
      this.disc(x + u * 0.62, y + u * 0.6, u * 0.12, '#5F3B25');
      this.disc(x + u * 0.66, y + u * 0.3, u * 0.06, '#5F3B25');
      return;
    }
    const k = u / CELL;
    this.box(x + 3 * k, y + 3 * k, u - 6 * k, u - 6 * k, 10 * k, hue, INK, 3 * k);
    this.line([x + u * 0.2, y + u * 0.5, x + u * 0.8, y + u * 0.5], hot ? '#FFF3B0' : 'rgba(255,255,255,.55)', 6 * k);
    this.line([x + u * 0.5, y + u * 0.2, x + u * 0.5, y + u * 0.8], hot ? '#FFF3B0' : 'rgba(255,255,255,.55)', 6 * k);
    if (g === 2) {
      this.disc(x + u / 2, y + u / 2, u * 0.29, hot ? '#FFE45C' : '#FFF8E6', INK, 3 * k);
      this.line([x + u * 0.4, y + u * 0.56, x + u * 0.45, y + u * 0.42, x + u * 0.5, y + u * 0.56, x + u * 0.55, y + u * 0.42, x + u * 0.6, y + u * 0.56], hot ? '#E8553A' : '#9A8C74', 2.5 * k);
    }
  }

  private piece(p: Piece, cx: number, cy: number, u: number, alpha: number): void {
    this.c.globalAlpha = alpha;
    for (const [k, [x, y]] of p.cells.entries()) this.cell(cx - (p.w * u) / 2 + x * u, cy - (p.h * u) / 2 + y * u, u, k === p.lamp ? 2 : 1, HUES[p.hue], false);
    this.c.globalAlpha = 1;
  }

  private electric(): void {
    const f = this.sim.flow;
    if (!f) return;
    const max = Math.max(...f.current);
    f.current.forEach((i, k) => {
      if (i <= 0) return;
      const x = BX + ((k % N) + 0.5) * CELL;
      const y = BY + (Math.floor(k / N) + 0.5) * CELL;
      const q = i / max;
      this.c.globalAlpha = 0.35 + 0.65 * q;
      this.box(x - CELL / 2 + 3, y - CELL / 2 + 3, CELL - 6, CELL - 6, 10, '#FFE872');
      this.c.globalAlpha = 1;
      const r = (): number => (Math.random() - 0.5) * 22;
      this.line([x - 24, y + r(), x + r(), y + r(), x + 24, y + r()], '#fff', 1.5 + q * 4.5);
    });
  }

  private side(): void {
    const s = this.sim;
    this.box(24, BY - 8, 168, 200, 16, '#FBF4E3', INK, 3);
    this.text('Đèn cần sáng', 108, BY + 20, 20, INK, 'center', 800);
    const n = s.target;
    if (!n) return;
    const per = Math.min(6, Math.ceil(Math.sqrt(n * 1.2)));
    const g = Math.min(28, 140 / per);
    for (let i = 0; i < n; i++) {
      const x = 108 + ((i % per) - (per - 1) / 2) * g;
      const y = BY + 52 + Math.floor(i / per) * Math.min(g, 128 / Math.ceil(n / per));
      this.disc(x, y, g * 0.34, i < s.lamps ? '#FFD84D' : '#E2D3B0', INK, 2);
    }
    this.box(24, BY + 212, 168, 212, 16, '#FBF4E3', INK, 3);
    this.text('Chỉ ô có dòng', 108, BY + 238, 18, INK, 'center', 800);
    this.text('chạy qua mới nổ', 108, BY + 260, 18, INK, 'center', 800);
    // Hình mẫu: đường chính sáng, nhánh cụt tối
    const u = 26;
    for (let i = 0; i < 5; i++) this.cell(43 + i * u, BY + 282, u, i === 2 ? 2 : 1, HUES[0], true);
    this.cell(43 + 3 * u, BY + 282 + u, u, 1, HUES[1], false);
    this.cell(43 + 3 * u, BY + 282 + u * 2, u, 1, HUES[1], false);
    this.text('nhánh cụt', 80, BY + 282 + u * 2, 16, INK, 'center', 700);
    this.text('ở lại', 80, BY + 300 + u * 2, 16, INK, 'center', 700);
    if (s.combo > 1) this.text(`Liền tay x${s.combo}`, 108, BY + 404, 22, '#D8432B', 'center', 800);
    if (s.job && s.store.length) this.text(`Trong kho còn ${s.store.length} khối`, TRAY_X, 68, 17, INK, 'center', 700);
    else if (s.moves === 0 && s.tick > 0 && !s.drag) this.text('Kéo khối vào bàn', TRAY_X, s.job ? 68 : 72, 19, INK, 'center', 800);
  }
}
