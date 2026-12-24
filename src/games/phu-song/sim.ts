import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

export const LAND = { x0: 20, y0: 62, x1: 940, y1: 462 };
export interface Tower { x: number; y: number; ch: number; boot: number; load: number }
/** Trạng thái sóng ở một nhà: có sóng, ngoài vùng, bị nhiễu, trạm nghẽn. */
export type Sig = 'tot' | 'xa' | 'nhieu' | 'nghen';
export interface Home { x: number; y: number; sig: Sig; wait: number; pop: number; kind: number; by: number }

export const FREQ = [90, 100, 110, 120];

/** Phủ Sóng: đặt trạm phát và chọn tần số sao cho hai trạm chồng lên nhau không cùng tần số. */
export class PhuSongSim extends Sim {
  towers: Tower[] = [];
  homes: Home[] = [];
  river: number[] = [];
  stock = 3;
  radius = 128;
  cap = 5;
  channels = 2;
  hearts = 5;
  week = 1;
  clock = 0;
  gone = 0;
  drag: { i: number; x0: number; y0: number; moved: boolean } | null = null;
  cx = 480;
  cy = 250;
  bank = 0;
  paid = 0;
  private spawn = 0;
  private centers: { x: number; y: number }[] = [];

  protected init(): void {
    this.towers = [];
    this.homes = [];
    this.stock = 3;
    this.radius = 128;
    this.cap = 5;
    this.channels = 2;
    this.hearts = 5;
    this.week = 1;
    this.clock = this.gone = this.bank = this.paid = 0;
    this.drag = null;
    this.spawn = 0.3;
    // Sông uốn từ trên xuống, chia đôi bản đồ
    const x0 = this.rng.range(380, 580);
    const a = this.rng.range(50, 90) * (this.rng.next() < 0.5 ? -1 : 1);
    this.river = Array.from({ length: 11 }, (_, i) => x0 + Math.sin(i * 0.62) * a);
    this.centers = [{ x: x0 - 190, y: this.rng.range(180, 330) }, { x: x0 + 190, y: this.rng.range(180, 330) }];
    for (let i = 0; i < 4; i++) this.build();
    this.hud('hearts', '♥♥♥♥♥');
    this.hud('stock', this.stock);
    this.hud('week', 1);
    this.hud('homes', '0/4');
  }

  riverX(y: number): number {
    const u = Math.max(0, Math.min(9.999, ((y - LAND.y0) / (LAND.y1 - LAND.y0)) * 10));
    const i = Math.floor(u);
    return this.river[i] + (this.river[i + 1] - this.river[i]) * (u - i);
  }
  wet(x: number, y: number, pad = 0): boolean { return Math.abs(x - this.riverX(y)) < 26 + pad; }

  /** Nhà mới mọc quanh vài khu đông dân, lâu lâu mở khu mới. */
  private build(): void {
    if (this.rng.next() < 0.1 + this.week * 0.015 && this.centers.length < 8) this.centers.push({ x: this.rng.range(90, 870), y: this.rng.range(120, 410) });
    for (let i = 0; i < 60; i++) {
      const c = this.centers[this.rng.int(0, this.centers.length)];
      const r = 40 + i * 3 + this.homes.length * 1.4;
      const x = c.x + this.rng.range(-r, r);
      const y = c.y + this.rng.range(-r, r) * 0.8;
      if (x < 50 || x > 910 || y < 98 || y > 436 || this.wet(x, y, 20)) continue;
      if (this.homes.some((h) => Math.hypot(h.x - x, h.y - y) < 42) || this.towers.some((h) => Math.hypot(h.x - x, h.y - y) < 36)) continue;
      this.homes.push({ x, y, sig: 'xa', wait: 0, pop: 1, kind: this.rng.int(0, 3), by: -1 });
      this.sfx('land', 1.4);
      return;
    }
  }

  get patience(): number { return Math.max(17, 30 - this.week * 0.9); }
  get weekLen(): number { return 24; }

  /** Sóng tại một điểm: máy bắt trạm gần nhất, trạm khác cùng tần số chồng vào là nhiễu. */
  signal(x: number, y: number, list: readonly Tower[] = this.towers): { by: number; sig: Sig } {
    let by = -1;
    let d0 = this.radius;
    list.forEach((q, i) => { const d = Math.hypot(q.x - x, q.y - y); if (q.boot <= 0 && d < d0) { d0 = d; by = i; } });
    if (by < 0) return { by, sig: 'xa' };
    const jam = list.some((q, i) => i !== by && q.boot <= 0 && q.ch === list[by].ch && Math.hypot(q.x - x, q.y - y) < this.radius);
    return { by, sig: jam ? 'nhieu' : 'tot' };
  }

  canPlace(x: number, y: number, skip = -1): boolean {
    if (x < LAND.x0 + 16 || x > LAND.x1 - 16 || y < LAND.y0 + 28 || y > LAND.y1 - 10 || this.wet(x, y, 4)) return false;
    return !this.homes.some((h) => Math.hypot(h.x - x, h.y - y) < 33) && !this.towers.some((q, i) => i !== skip && Math.hypot(q.x - x, q.y - y) < 44);
  }

  protected step(dt: number, input: Input): void {
    this.hands(dt, input);
    for (const q of this.towers) q.boot = Math.max(0, q.boot - dt);
    this.serve(dt);
    this.spawn -= dt;
    if (this.spawn <= 0) { this.build(); this.spawn = Math.max(1.5, 5 - this.week * 0.34) * this.rng.range(0.7, 1.3); }
    this.clock += dt;
    if (this.clock >= this.weekLen) this.newWeek();
  }

  private hands(dt: number, input: Input): void {
    if (input.usingPointer) { this.cx = input.x; this.cy = input.y; } else {
      this.cx = Math.max(LAND.x0, Math.min(LAND.x1, this.cx + input.moveX * 340 * dt));
      this.cy = Math.max(LAND.y0, Math.min(LAND.y1, this.cy + input.moveY * 340 * dt));
    }
    const near = this.towers.findIndex((q) => Math.hypot(q.x - this.cx, q.y - 14 - this.cy) < 30);
    if (input.altPressed && near >= 0 && !this.drag) { this.towers.splice(near, 1); this.stock += 1; this.hud('stock', this.stock); this.sfx('pickup'); return; }
    if (input.btnPressed && this.cy > LAND.y0 - 4 && this.cy < LAND.y1 + 8) {
      if (near >= 0) this.drag = { i: near, x0: this.cx, y0: this.cy, moved: false };
      else if (this.stock > 0) this.drag = { i: -1, x0: this.cx, y0: this.cy, moved: false };
      else { this.fx('float', this.cx, this.cy - 20, { text: 'Hết trạm, chờ tuần sau', tone: 'info', size: 20 }); this.sfx('error'); }
    }
    const d = this.drag;
    if (!d) return;
    if (Math.hypot(this.cx - d.x0, this.cy - d.y0) > 14) d.moved = true;
    if (!input.btnReleased && input.btnDown) return;
    this.drag = null;
    if (d.i >= 0 && !d.moved) {
      const q = this.towers[d.i];
      if (!q) return;
      q.ch = (q.ch + 1) % this.channels;
      this.sfx('click', 0.9 + q.ch * 0.18);
      return;
    }
    if (!this.canPlace(this.cx, this.cy, d.i)) { this.fx('float', this.cx, this.cy - 20, { text: 'Chỗ này không dựng được', tone: 'bad', size: 20 }); this.sfx('error'); return; }
    if (d.i >= 0) { const q = this.towers[d.i]; q.x = this.cx; q.y = this.cy; q.boot = 1.2; this.sfx('land'); return; }
    // Trạm mới tự lấy tần số ít bị chồng nhất
    let ch = 0;
    let top = 1e9;
    for (let k = 0; k < this.channels; k++) { const n = this.towers.filter((q) => q.ch === k && Math.hypot(q.x - this.cx, q.y - this.cy) < this.radius * 2).length; if (n < top) { top = n; ch = k; } }
    this.towers.push({ x: this.cx, y: this.cy, ch: this.week < 2 ? 0 : ch, boot: 0.6, load: 0 });
    this.stock -= 1;
    this.hud('stock', this.stock);
    this.sfx('power');
  }

  private serve(dt: number): void {
    for (const q of this.towers) q.load = 0;
    let ok = 0;
    for (const h of this.homes) {
      h.pop = Math.max(0, h.pop - dt * 3);
      const r = this.signal(h.x, h.y);
      const was = h.sig;
      h.by = r.by;
      h.sig = r.sig;
      if (r.by >= 0 && r.sig === 'tot') { const q = this.towers[r.by]; q.load += 1; if (q.load > this.cap) h.sig = 'nghen'; }
      if (h.sig === 'tot' && was !== 'tot') { h.pop = 1; this.sfx('coin', 0.9 + (ok % 6) * 0.08); }
      if (h.sig === 'tot') { ok += 1; h.wait = Math.max(0, h.wait - dt * 4); } else h.wait += dt;
    }
    this.hud('homes', `${ok}/${this.homes.length}`);
    this.bank += ok * dt * 0.9;
    if (this.bank >= 10) {
      this.bank -= 10;
      this.paid += 10;
      this.addScore(10);
      // Tiền cước nổi lên từ một nhà đang có sóng, để thấy thành phố đang sống
      const happy = this.homes.filter((h) => h.sig === 'tot');
      const h = happy[this.paid / 10 % happy.length];
      if (h) this.fx('float', h.x, h.y - 18, { text: '+10', tone: 'good', size: 18 });
    }
    const mad = this.homes.find((h) => h.wait > this.patience);
    if (!mad) return;
    this.homes = this.homes.filter((h) => h !== mad);
    this.hearts -= 1;
    this.gone += 1;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', mad.x, mad.y - 20, { text: { xa: 'Mất sóng lâu quá!', nhieu: 'Rè quá, đổi mạng!', nghen: 'Nghẽn mạng, bỏ!', tot: '' }[mad.sig], tone: 'bad', size: 25 });
    this.fx('shake', 0, 0, { n: 7 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Nhà mạng phá sản', [`Phủ sóng được ${this.week - 1} tuần cho ${this.homes.length} nhà`, 'Mẹo: hai vòng tròn cùng màu mà chồng lên nhau thì mọi nhà ở giữa đều bị nhiễu'], this.week > 6);
  }

  private newWeek(): void {
    this.clock = 0;
    this.week += 1;
    this.hud('week', this.week);
    const all = this.homes.every((h) => h.sig === 'tot');
    const pts = 40 + this.week * 10 + (all ? 80 : 0);
    this.addScore(pts);
    this.sfx('win');
    this.stock += 1;
    this.drag = null;
    this.hud('stock', this.stock);
    this.ask(`Sang tuần ${this.week}`, `${all ? 'Nhà nào cũng có sóng!' : 'Được phát thêm một trạm.'} Thưởng ${pts} điểm`, [
      { icon: '📡', title: 'Thêm trạm', desc: 'Nhận thêm một trạm nữa' },
      { icon: '🎚️', title: 'Tần số mới', desc: `Mở kênh ${FREQ[this.channels] ?? ''} MHz`, disabled: this.channels >= 4 },
      { icon: '👨‍👩‍👧', title: 'Trạm to', desc: 'Mỗi trạm phục vụ thêm 2 nhà' },
    ], (i) => {
      if (i === 0) this.stock += 1;
      else if (i === 1) this.channels += 1;
      else this.cap += 2;
      this.hud('stock', this.stock);
    });
  }

  debug(): Record<string, unknown> {
    return { week: this.week, homes: this.homes.length, ok: this.homes.filter((h) => h.sig === 'tot').length, hearts: this.hearts, stock: this.stock, towers: this.towers.length };
  }
}
