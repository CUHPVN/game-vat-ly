import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

export const WL = 250;
export const WR = 710;
export const PPM = 26;
/** Nhãn đoạn giếng: đá không phanh được, đồng và nhôm có dòng Foucault. */
export type Mat = 'da' | 'dong' | 'nhom';
export interface Seg { y0: number; y1: number; mat: Mat }
export interface Rock { y: number; x0: number; x1: number; hit: boolean; drift: number; ph: number }
export interface Gem { x: number; y: number; got: boolean; big: boolean }
const DRAG: Record<Mat, number> = { da: 0, dong: 5.4, nhom: 3.1 };
export const NAME: Record<Mat, string> = { da: 'Đá', dong: 'Đồng', nhom: 'Nhôm' };

/** Nam châm rơi trong giếng kim loại: dòng Foucault cản lại với lực tỉ lệ tốc độ, F = k·v. */
export class PhanhTuSim extends Sim {
  x = 480;
  y = 0;
  v = 0;
  hull = 5;
  maxHull = 5;
  braking = false;
  /** Pin nuôi nam châm điện của phanh. */
  juice = 100;
  segs: Seg[] = [];
  rocks: Rock[] = [];
  gems: Gem[] = [];
  floor = 0;
  station = 0;
  landed = 0;
  top = 0;
  inv = 0;
  combo = 0;
  magnet = 1;
  drain = 1;
  value = 1;
  private hint = 0;

  protected init(): void {
    this.x = 480;
    this.y = this.v = this.station = this.landed = this.top = this.inv = this.combo = this.hint = 0;
    this.hull = this.maxHull = 5;
    this.juice = 100;
    this.magnet = this.drain = this.value = 1;
    this.braking = false;
    this.newShaft();
    this.hud('hull', '♥♥♥♥♥');
  }

  /** Một chặng giếng: từ mặt sàn cũ tới bệ đáp kế tiếp. */
  private newShaft(): void {
    const lvl = Math.min(1, this.station / 9);
    this.segs = [];
    this.rocks = [];
    this.gems = [];
    this.top = this.y;
    const len = 2100 + this.station * 190;
    this.floor = this.y + len;
    const last = 620 - lvl * 230;
    let y = this.y;
    let stone = true;
    while (y < this.floor - last - 150) {
      const h = Math.min(this.floor - last - y, this.rng.range(280, 460));
      this.segs.push({ y0: y, y1: y + h, mat: stone ? 'da' : this.rng.next() < 0.6 ? 'dong' : 'nhom' });
      y += h;
      stone = !stone;
    }
    this.segs.push({ y0: y, y1: this.floor - last, mat: 'da' }, { y0: this.floor - last, y1: this.floor + 40, mat: lvl > 0.4 && this.rng.next() < 0.4 ? 'nhom' : 'dong' });
    // Mỏm đá chỉ mọc cuối đoạn kim loại hoặc đầu đoạn đá, để kịp hãm trước khi lách
    let side = this.rng.next() < 0.5;
    const easy = Math.max(0, 3 - this.station) / 3;
    for (let q = this.y + 640 + easy * 260; q < this.floor - last - 40; q += this.rng.range(450, 620) + easy * 230 - lvl * 130) {
      const w = this.rng.range(180, 262 + lvl * 34) - easy * 50;
      const mid = this.station > 1 && this.rng.next() < 0.25;
      if (mid) {
        const c = this.rng.range(WL + 190, WR - 190);
        this.rocks.push({ y: q, x0: c - 70, x1: c + 70, hit: false, drift: lvl > 0.2 ? this.rng.range(20, 60) : 0, ph: this.rng.range(0, 6) });
      } else this.rocks.push({ y: q, x0: side ? WL : WR - w, x1: side ? WL + w : WR, hit: false, drift: 0, ph: 0 });
      side = !side;
      const gx = mid ? (this.rng.next() < 0.5 ? WL + 60 : WR - 60) : side ? WL + 90 : WR - 90;
      for (let i = 0; i < 3; i++) this.gems.push({ x: gx, y: q - 60 + i * 60, got: false, big: false });
    }
    for (let i = 0; i < 4; i++) this.gems.push({ x: this.rng.range(WL + 60, WR - 60), y: this.rng.range(this.y + 350, this.floor - 260), got: false, big: this.rng.next() < 0.4 });
    this.hud('station', this.station + 1);
  }

  matAt(y: number): Mat { return this.segs.find((s) => y < s.y1)?.mat ?? 'dong'; }
  /** Tốc độ rơi đều khi giữ phanh trong đoạn này. */
  terminal(m: Mat): number { return 620 / (DRAG[m] * this.magnet + 0.5); }
  /** Lực cản của dòng Foucault lúc này, để vẽ vòng sáng. */
  get eddy(): number { return this.braking ? DRAG[this.matAt(this.y)] * this.magnet * this.v : 0; }

  protected step(dt: number, input: Input): void {
    this.inv = Math.max(0, this.inv - dt);
    if (this.landed > 0) {
      this.landed -= dt;
      if (this.landed <= 0) this.shop();
      return;
    }
    const m = this.matAt(this.y);
    this.braking = input.btnDown && this.juice > 0;
    if (this.braking) this.juice = Math.max(0, this.juice - 15 * this.drain * dt);
    else this.juice = Math.min(100, this.juice + 9 * dt);
    const k = (this.braking ? DRAG[m] * this.magnet : 0) + 0.5;
    this.v += (620 - k * this.v) * dt;
    if (this.braking && m === 'da' && this.t - this.hint > 1.6) {
      this.hint = this.t;
      this.fx('float', this.x, this.y - 40, { text: 'Vách đá, phanh không ăn!', tone: 'info', size: 22 });
      this.sfx('tick', 0.6);
    }
    this.tone(this.eddy > 60 ? 70 + this.v * 0.35 : 0, Math.min(0.16, this.eddy / 9000));
    const tx = input.usingPointer ? clamp(input.x, WL + 26, WR - 26) : clamp(this.x + input.moveX * 90, WL + 26, WR - 26);
    this.x += clamp(tx - this.x, -430 * dt, 430 * dt);
    this.y += this.v * dt;
    for (const g of this.gems) if (!g.got && Math.abs(g.y - this.y) < 34 && Math.abs(g.x - this.x) < 40) {
      g.got = true;
      const p = (g.big ? 50 : 10) * this.value;
      this.addScore(p);
      this.fx('float', g.x, g.y - 10, { text: `+${p}`, tone: 'gold', size: g.big ? 26 : 20 });
      this.sfx(g.big ? 'good' : 'coin', 1.1);
    }
    for (const r of this.rocks) {
      const o = r.drift * Math.sin(this.t * 1.6 + r.ph);
      if (r.hit || Math.abs(r.y - this.y) > 26 + 14 || this.x + 22 < r.x0 + o || this.x - 22 > r.x1 + o) continue;
      r.hit = true;
      if (this.v < 210) {
        this.addScore(15);
        this.fx('float', this.x, this.y - 30, { text: 'Chạm nhẹ, gạt đá +15', tone: 'good', size: 22 });
        this.sfx('land');
        continue;
      }
      this.v *= 0.35;
      this.damage(1, 'Va đá!');
      if (this.phase !== 'playing') return;
    }
    this.hud('v', `${vn(this.v / PPM, 0)} m/s`);
    this.hud('depth', `${Math.max(0, Math.round((this.floor - this.y) / PPM))} m`);
    this.hud('juice', `${Math.round(this.juice)}%`);
    if (this.y >= this.floor - 24) this.land();
  }

  private damage(n: number, text: string): void {
    this.hull -= n;
    this.combo = 0;
    this.hud('hull', '♥'.repeat(Math.max(0, this.hull)));
    this.fx('float', this.x, this.y - 40, { text, tone: 'bad', size: 30 });
    this.fx('boom', this.x, this.y, { tone: 'bad', n: 24, size: 80 });
    this.sfx('hit');
    this.hitStop(5);
    if (this.hull <= 0) this.end('Khoang vỡ mất rồi', [`Tới trạm ${this.station}, sâu ${Math.round(this.y / PPM)} m`, 'Mẹo: phanh từ chỉ mạnh khi rơi nhanh, đừng phanh dè sẻn từ đầu giếng'], this.station >= 5);
  }

  private land(): void {
    const v = this.v;
    this.y = this.floor - 24;
    this.v = 0;
    this.tone(0, 0);
    this.station += 1;
    const ms = Math.round(v / PPM);
    if (v > 430) this.damage(2, `Rơi rầm ${ms} m/s!`);
    else if (v > 235) this.damage(1, `Đáp mạnh ${ms} m/s`);
    else {
      const soft = v < 135;
      this.combo += 1;
      const pts = (soft ? 200 : 100) * this.value + this.combo * 20;
      this.addScore(pts);
      this.fx('float', this.x, this.y - 50, { text: soft ? `Êm như lông! +${pts}` : `Đáp ổn +${pts}`, tone: soft ? 'gold' : 'good', size: 32 });
      this.fx('ring', this.x, this.y + 20, { tone: soft ? 'gold' : 'good', n: 130 });
      this.sfx(soft ? 'perfect' : 'land');
    }
    if (this.phase === 'playing') this.landed = 0.9;
  }

  private shop(): void {
    const pool = [
      { icon: '🧲', title: 'Nam châm khoẻ', desc: 'Phanh mạnh hơn 18%', run: () => { this.magnet *= 1.18; } },
      { icon: '🔋', title: 'Pin tiết kiệm', desc: 'Giữ phanh được lâu hơn', run: () => { this.drain *= 0.75; } },
      { icon: '💎', title: 'Túi rộng', desc: `Đá quý và đáp êm tính điểm gấp ${this.value + 1}`, run: () => { this.value += 1; } },
      { icon: '🛠️', title: 'Vá vỏ khoang', desc: 'Hồi hai tim', run: () => { this.hull = Math.min(this.maxHull, this.hull + 2); this.hud('hull', '♥'.repeat(this.hull)); } },
    ];
    pool.splice(this.hull < 3 ? this.rng.int(0, 3) : this.rng.int(0, 4), 1);
    this.ask(`Trạm ${this.station}`, 'Chọn một món rồi rơi tiếp', pool.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => {
      pool[i].run();
      this.juice = 100;
      this.y = this.floor + 60;
      this.newShaft();
    });
  }

  debug(): Record<string, unknown> {
    return { station: this.station, hull: this.hull, v: Math.round(this.v), left: Math.round(this.floor - this.y), mat: this.matAt(this.y), juice: Math.round(this.juice) };
  }
}
