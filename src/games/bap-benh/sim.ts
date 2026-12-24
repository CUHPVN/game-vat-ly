import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type Beast = 'chuot' | 'meo' | 'cho' | 'lon' | 'gau' | 'voi' | 'bong' | 'da';
export const BEASTS: Record<Beast, { name: string; w: number }> = {
  chuot: { name: 'Chuột', w: 1 }, meo: { name: 'Mèo', w: 2 }, cho: { name: 'Chó', w: 3 }, lon: { name: 'Lợn', w: 4 },
  gau: { name: 'Gấu', w: 6 }, voi: { name: 'Voi', w: 8 }, bong: { name: 'Bóng bay', w: -2 }, da: { name: 'Tảng đá', w: 3 },
};
/** `cell` là ô trên thanh, từ −6 tới 6, tính từ giữa màn hình. */
export interface Rider { kind: Beast; w: number; cell: number; y: number; vy: number; on: boolean }
export const GAP = 58;
export const CELLS = 6;

/** Xiếc Bập Bênh: nặng nhẹ chưa đủ, còn phải xem ngồi cách trục bao xa. */
export class BapBenhSim extends Sim {
  riders: Rider[] = [];
  line: Beast[] = [];
  /** Trục quay nằm ở ô nào. */
  piv = 0;
  hover = 3;
  hearts = 3;
  bal = 0;
  streak = 0;
  left = 8;
  limit = 17;
  extra = 0;
  /** Thăng bằng đủ chừng này lần thì lên màn. */
  nextAt = 5;
  level = 1;
  tilt = 0;
  risk = 0;
  falling = 0;
  cheer = 0;
  private busy = 0;

  protected init(): void {
    this.riders = [];
    this.piv = 0;
    this.hearts = 3;
    this.bal = this.streak = this.extra = 0;
    this.limit = 17;
    this.level = 1;
    this.nextAt = 5;
    this.tilt = this.risk = this.falling = this.cheer = this.busy = 0;
    this.line = [];
    while (this.line.length < 4) this.line.push(this.draw());
    this.left = this.turnTime;
    this.hud('hearts', '♥♥♥');
    this.hud('bal', 0);
    this.hud('combo', 'x1');
    this.hud('moment', 0);
  }

  get turnTime(): number { return Math.max(2.5, 8 - this.level * 0.65) + this.extra; }
  get mult(): number { return 1 + Math.min(4, this.streak); }
  dist(cell: number): number { return cell - this.piv; }
  /** Tổng moment: trọng lượng nhân cánh tay đòn, bên phải dương, bên trái âm. */
  get moment(): number { return this.riders.reduce((a, r) => a + (r.on ? r.w * this.dist(r.cell) : 0), 0); }
  side(k: 1 | -1): number { return this.riders.reduce((a, r) => a + (r.on ? Math.max(0, k * r.w * this.dist(r.cell)) : 0), 0); }
  stackAt(cell: number): number { return this.riders.filter((r) => r.cell === cell && r.kind !== 'bong').length; }

  private draw(): Beast {
    const lv = this.level;
    const r = this.rng.next();
    if (lv >= 3 && r > 0.92) return 'bong';
    const pool: Beast[] = lv < 2 ? ['chuot', 'meo', 'meo', 'cho'] : lv < 4 ? ['chuot', 'meo', 'cho', 'lon', 'gau'] : ['chuot', 'meo', 'cho', 'lon', 'gau', 'voi'];
    return pool[this.rng.int(0, pool.length)];
  }

  cellAt(x: number): number {
    let c = clamp(Math.round((x - 480) / GAP), -CELLS, CELLS);
    if (c === this.piv) c += x - (480 + this.piv * GAP) < 0 && c > -CELLS ? -1 : c < CELLS ? 1 : -1;
    return c;
  }

  protected step(dt: number, input: Input): void {
    const M = this.moment;
    const want = clamp(M / this.limit, -1.15, 1.15) * 0.2;
    this.tilt += (want - this.tilt) * Math.min(1, dt * 5);
    this.cheer = Math.max(0, this.cheer - dt);
    if (this.falling > 0) { this.crash(dt); return; }
    for (const r of this.riders) if (!r.on) {
      r.vy += 1500 * dt;
      r.y += r.vy * dt;
      if (r.y >= 0) this.land(r);
    }
    if (this.phase !== 'playing' || this.choice || this.falling > 0) return;
    this.risk = Math.abs(M) > this.limit ? this.risk + dt : 0;
    if (this.risk > 0 && Math.floor(this.risk * 6) !== Math.floor((this.risk - dt) * 6)) this.sfx('tick', 0.8 + this.risk);
    if (this.risk > 1.5) { this.falling = 1.1; this.risk = 0; this.sfx('boom'); this.fx('shake', 0, 0, { n: 14 }); return; }
    if (input.usingPointer) this.hover = this.cellAt(input.x);
    if (input.keys.length) for (const k of input.keys) if (k === 'ArrowLeft' || k === 'ArrowRight') { let c = this.hover + (k === 'ArrowLeft' ? -1 : 1); if (c === this.piv) c += k === 'ArrowLeft' ? -1 : 1; if (Math.abs(c) <= CELLS) this.hover = c; }
    if (this.hover === this.piv) this.hover += this.piv < CELLS ? 1 : -1;
    this.busy -= dt;
    if (this.busy > 0) return;
    if (input.altPressed) { [this.line[0], this.line[1]] = [this.line[1], this.line[0]]; this.sfx('click'); }
    this.left -= dt;
    if (input.btnPressed) this.drop(this.hover);
    else if (this.left <= 0) {
      // Chờ lâu quá thì nó tự nhảy bừa
      const c = this.moment > 0 ? CELLS : this.moment < 0 ? -CELLS : this.rng.next() < 0.5 ? -CELLS : CELLS;
      this.fx('float', 480, 130, { text: 'Chờ lâu quá, nhảy đại!', tone: 'bad', size: 24 });
      this.drop(c);
    }
  }

  private drop(cell: number): void {
    const kind = this.line.shift() as Beast;
    this.line.push(this.draw());
    this.riders.push({ kind, w: BEASTS[kind].w, cell, y: -210, vy: 0, on: false });
    this.busy = 0.62;
    this.left = this.turnTime;
    this.sfx('jump', kind === 'voi' ? 0.6 : kind === 'chuot' ? 1.5 : 1);
  }

  private land(r: Rider): void {
    r.y = 0;
    r.on = true;
    const x = 480 + r.cell * GAP;
    const M = this.moment;
    this.hud('moment', M === 0 ? '0' : `${Math.abs(M)} ${M < 0 ? 'trái' : 'phải'}`);
    this.sfx('land', clamp(1.4 - Math.abs(r.w) * 0.1, 0.5, 1.5));
    this.fx('float', x, 300, { text: `${Math.abs(r.w)} × ${Math.abs(this.dist(r.cell))} = ${Math.abs(r.w * this.dist(r.cell))}`, tone: 'info', size: 20 });
    if (Math.abs(r.w) >= 6) this.fx('shake', 0, 0, { n: 6 });
    if (M === 0 && this.riders.filter((q) => q.kind !== 'da').length >= 2) this.balanced();
    else { this.addScore(2); }
  }

  private balanced(): void {
    const n = this.riders.length;
    const kg = this.riders.reduce((a, r) => a + Math.abs(r.w), 0);
    this.bal += 1;
    const pts = (kg * 5 + (n - 2) * 30) * this.mult;
    this.streak += 1;
    this.addScore(pts);
    this.hud('bal', this.bal);
    this.hud('combo', `x${this.mult}`);
    this.fx('float', 480, 190, { text: n >= 5 ? `Cả đoàn thăng bằng! +${pts}` : `Thăng bằng! +${pts}`, tone: 'gold', size: 34 });
    for (const r of this.riders) this.fx('burst', 480 + r.cell * GAP, 340, { tone: 'gold', n: 10 });
    this.sfx('perfect', 0.9 + Math.min(0.6, this.streak * 0.06));
    this.riders = [];
    this.cheer = 1;
    this.busy = 0.8;
    this.hud('moment', 0);
    const up = this.bal >= this.nextAt;
    if (up) { this.level += 1; this.nextAt += 5 + this.level * 2; }
    this.setStage();
    if (!up) return;
    this.ask(`Thăng bằng ${this.bal} lần`, 'Khán giả đòi khó hơn. Lấy một món', [
      { icon: '🪢', title: 'Dây chằng', desc: 'Thanh chịu lệch thêm 4 mới đổ' },
      { icon: '⏳', title: 'Thú ngoan', desc: 'Mỗi con chờ lâu thêm 0,8 giây' },
      { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa năm mạng', disabled: this.hearts >= 5 },
    ], (i) => { if (i === 0) this.limit += 4; else if (i === 1) { this.extra += 0.8; this.left += 0.8; } else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); } });
  }

  /** Màn càng cao: có sẵn tảng đá, rồi trục quay lệch khỏi giữa. */
  private setStage(): void {
    const lv = this.level;
    this.piv = lv >= 4 ? this.rng.int(-2, 3) : 0;
    if (lv < 2 || this.rng.next() < 0.35) return;
    let c = this.rng.int(-CELLS, CELLS + 1);
    if (c === this.piv) c += c < CELLS ? 1 : -1;
    const w = this.rng.int(2, 3 + Math.min(3, lv));
    if (Math.abs(w * this.dist(c)) >= this.limit - 2) return;
    this.riders.push({ kind: 'da', w, cell: c, y: 0, vy: 0, on: true });
    const M = this.moment;
    this.hud('moment', `${Math.abs(M)} ${M < 0 ? 'trái' : 'phải'}`);
  }

  private crash(dt: number): void {
    this.falling -= dt;
    this.tilt += Math.sign(this.tilt || 1) * dt * 0.5;
    const side = Math.sign(this.tilt);
    for (const r of this.riders) { r.vy += 900 * dt; r.y += r.vy * dt; r.cell += side * dt * 7; }
    if (this.falling > 0) return;
    this.riders = [];
    this.falling = 0;
    this.hearts -= 1;
    this.streak = 0;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.hud('combo', 'x1');
    this.hud('moment', 0);
    this.fx('float', 480, 220, { text: 'Lật thanh rồi!', tone: 'bad', size: 30 });
    this.sfx('hit');
    if (this.hearts <= 0) { this.end('Gánh xiếc giải tán', [`Thăng bằng ${this.bal} lần`, 'Mẹo: con nhẹ ngồi xa cân được con nặng ngồi gần'], this.bal >= 12); return; }
    this.setStage();
    this.left = this.turnTime;
  }

  debug(): Record<string, unknown> {
    return { bal: this.bal, hearts: this.hearts, M: this.moment, n: this.riders.length, piv: this.piv, left: +this.left.toFixed(1) };
  }
}
